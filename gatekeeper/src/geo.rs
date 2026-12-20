//! Offline lookups for visitors: country, network (ASN) and region.
//!
//! Each table is a compact, sorted file of address ranges that is memory-mapped,
//! so several gatekeepers on one server share a single copy in memory. Files are
//! looked for first in the server-wide folder (`/var/lib/koha-sentinel/geo`,
//! filled once per server by the plugin from the project's "geodata" release),
//! then in this instance's own `<state>/geo`. The newest file wins, and a
//! replaced file is picked up within a minute without a restart.
//!
//! As a fallback the plugin can still download DB-IP's "IP to Country Lite"
//! CSV (CC BY 4.0) into `<state>/geo/incoming.csv.gz`; housekeeping turns it
//! into `country.bin` and removes the download.
//!
//! File layout (little-endian), version 2:
//!   magic[8] | names: u32 count, then (u16 len, bytes) each |
//!   n4: u32, n4 × (start u32, end u32, value[W]) |
//!   n6: u32, n6 × (start u64, end u64, value[W])      IPv6 keyed by its top 64 bits
//! The legacy country file (`KSGEO01`) has no names and full 128-bit IPv6 keys.

use std::collections::HashMap;
use std::fs;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::IpAddr;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::sync::atomic::{AtomicU64, Ordering::Relaxed};

use arc_swap::ArcSwapOption;

const LEGACY: &[u8; 8] = b"KSGEO01\n";

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Country,
    Asn,
    City,
}

impl Kind {
    pub const ALL: [Kind; 3] = [Kind::Country, Kind::Asn, Kind::City];
    pub fn file(self) -> &'static str {
        match self {
            Kind::Country => "country.bin",
            Kind::Asn => "asn.bin",
            Kind::City => "city.bin",
        }
    }
    pub fn name(self) -> &'static str {
        match self {
            Kind::Country => "country",
            Kind::Asn => "asn",
            Kind::City => "city",
        }
    }
    fn magic(self) -> &'static [u8; 8] {
        match self {
            Kind::Country => b"KSCTY02\n",
            Kind::Asn => b"KSASN02\n",
            Kind::City => b"KSCIT02\n",
        }
    }
    fn width(self) -> usize {
        match self {
            Kind::Country => 2,
            Kind::Asn | Kind::City => 4,
        }
    }
    fn index(self) -> usize {
        self as usize
    }
}

// ------------------------------------------------------------------ building --

/// Ranges with a fixed-width value, as written to a table file.
#[derive(Default, Debug)]
pub struct Builder {
    kind: Option<Kind>,
    names: Vec<String>,
    ids: HashMap<String, u32>,
    v4: Vec<(u32, u32, [u8; 4])>,
    v6: Vec<(u64, u64, [u8; 4])>,
    /// IPv4 rows read, before merging.
    rows: usize,
}

impl Builder {
    fn new(kind: Kind) -> Self {
        Self { kind: Some(kind), ..Default::default() }
    }

    fn name_id(&mut self, name: &str) -> u32 {
        if let Some(&id) = self.ids.get(name) {
            return id;
        }
        let id = self.names.len() as u32;
        self.names.push(name.to_string());
        self.ids.insert(name.to_string(), id);
        id
    }

    fn add(&mut self, a: IpAddr, b: IpAddr, v: [u8; 4]) -> bool {
        match (a, b) {
            (IpAddr::V4(a), IpAddr::V4(b)) => {
                self.rows += 1;
                push4(&mut self.v4, u32::from(a), u32::from(b), v)
            }
            (IpAddr::V6(a), IpAddr::V6(b)) => push6(&mut self.v6, (u128::from(a) >> 64) as u64, (u128::from(b) >> 64) as u64, v),
            _ => return false,
        }
        true
    }

    /// Reads a DB-IP CSV. Country: `first,last,CC`. ASN: `first,last,asn,org`.
    /// City: `first,last,continent,CC,region,city,lat,lon`.
    pub fn from_csv(kind: Kind, r: impl Read) -> Result<Builder, String> {
        let mut t = Builder::new(kind);
        let mut fields = Vec::with_capacity(8);
        for (n, line) in BufReader::with_capacity(1 << 20, r).lines().enumerate() {
            let line = line.map_err(|e| format!("line {}: {e}", n + 1))?;
            split_csv(&line, &mut fields);
            if fields.len() < 3 {
                continue;
            }
            let (Ok(a), Ok(b)) = (fields[0].parse::<IpAddr>(), fields[1].parse::<IpAddr>()) else {
                if n == 0 {
                    continue; // a header line
                }
                return Err(format!("line {} is not an address range", n + 1));
            };
            let value = match kind {
                Kind::Country => {
                    let Some(cc) = country_code(&fields[2]) else { continue };
                    [cc[0], cc[1], 0, 0]
                }
                Kind::Asn => match fields[2].trim_start_matches("AS").parse::<u32>() {
                    Ok(asn) if asn > 0 => asn.to_le_bytes(),
                    _ => continue,
                },
                Kind::City => {
                    let (Some(cc), Some(region)) = (fields.get(3).and_then(|c| country_code(c)), fields.get(4)) else { continue };
                    let clean = |s: &str| s.trim().replace('\t', " ");
                    let (region, city) = (clean(region), fields.get(5).map(|c| clean(c)).unwrap_or_default());
                    if region.is_empty() && city.is_empty() {
                        continue;
                    }
                    let key = format!("{}\t{region}\t{city}", String::from_utf8_lossy(&cc));
                    t.name_id(&key).to_le_bytes()
                }
            };
            t.add(a, b, value);
        }
        t.v4.sort_unstable_by_key(|r| r.0);
        t.v6.sort_unstable_by_key(|r| r.0);
        if t.rows < 500 {
            return Err(format!("the file has too few IPv4 ranges to be a {} database", kind.name()));
        }
        Ok(t)
    }

    pub fn to_bytes(&self) -> Vec<u8> {
        let kind = self.kind.unwrap_or(Kind::Country);
        let w = kind.width();
        let mut out = Vec::with_capacity(24 + self.v4.len() * (8 + w) + self.v6.len() * (16 + w));
        out.extend_from_slice(kind.magic());
        out.extend_from_slice(&(self.names.len() as u32).to_le_bytes());
        for n in &self.names {
            let b = &n.as_bytes()[..n.len().min(u16::MAX as usize)];
            out.extend_from_slice(&(b.len() as u16).to_le_bytes());
            out.extend_from_slice(b);
        }
        out.extend_from_slice(&(self.v4.len() as u32).to_le_bytes());
        for (a, b, v) in &self.v4 {
            out.extend_from_slice(&a.to_le_bytes());
            out.extend_from_slice(&b.to_le_bytes());
            out.extend_from_slice(&v[..w]);
        }
        out.extend_from_slice(&(self.v6.len() as u32).to_le_bytes());
        for (a, b, v) in &self.v6 {
            out.extend_from_slice(&a.to_le_bytes());
            out.extend_from_slice(&b.to_le_bytes());
            out.extend_from_slice(&v[..w]);
        }
        out
    }

    /// Writes the table atomically (temporary file, then rename).
    pub fn write(&self, path: &Path) -> std::io::Result<()> {
        let tmp = path.with_extension(format!("tmp.{}", std::process::id()));
        fs::File::create(&tmp)?.write_all(&self.to_bytes())?;
        fs::rename(tmp, path)
    }
}

fn country_code(s: &str) -> Option<[u8; 2]> {
    let cc = s.trim().as_bytes();
    if cc.len() != 2 || !cc.iter().all(u8::is_ascii_alphanumeric) || cc.eq_ignore_ascii_case(b"ZZ") {
        return None;
    }
    Some([cc[0].to_ascii_uppercase(), cc[1].to_ascii_uppercase()])
}

/// Splits one CSV line, honouring double quotes (city and network names can
/// hold commas).
fn split_csv(line: &str, out: &mut Vec<String>) {
    out.clear();
    let mut cur = String::new();
    let mut quoted = false;
    let mut chars = line.chars().peekable();
    while let Some(c) = chars.next() {
        match c {
            '"' if quoted && chars.peek() == Some(&'"') => {
                cur.push('"');
                chars.next();
            }
            '"' => quoted = !quoted,
            ',' if !quoted => out.push(std::mem::take(&mut cur).trim().to_string()),
            c => cur.push(c),
        }
    }
    out.push(cur.trim().to_string());
}

/// Appends a range, merging it into the previous one when they touch and hold
/// the same value (DB-IP files are already in address order).
fn push4(v: &mut Vec<(u32, u32, [u8; 4])>, a: u32, b: u32, val: [u8; 4]) {
    if let Some(last) = v.last_mut()
        && last.2 == val
        && last.1.checked_add(1) == Some(a)
    {
        last.1 = b;
        return;
    }
    v.push((a, b, val));
}

/// Like `push4` for IPv6 keyed by /64. Ranges smaller than a /64 collapse
/// onto it; the first one seen for a /64 keeps it.
fn push6(v: &mut Vec<(u64, u64, [u8; 4])>, mut a: u64, b: u64, val: [u8; 4]) {
    if let Some(last) = v.last_mut() {
        if a <= last.1 {
            if b <= last.1 {
                return;
            }
            a = last.1 + 1;
        }
        if last.2 == val && last.1.checked_add(1) == Some(a) {
            last.1 = b;
            return;
        }
    }
    v.push((a, b, val));
}

// ------------------------------------------------------------------- reading --

enum Bytes {
    Map(memmap2::Mmap),
    #[cfg(test)]
    Vec(Vec<u8>),
}

impl std::ops::Deref for Bytes {
    type Target = [u8];
    fn deref(&self) -> &[u8] {
        match self {
            Bytes::Map(m) => m,
            #[cfg(test)]
            Bytes::Vec(v) => v,
        }
    }
}

/// One table, read in place from its file.
pub struct Table {
    data: Bytes,
    names: Vec<String>,
    width: usize,
    v4_off: usize,
    n4: usize,
    v6_off: usize,
    n6: usize,
    /// Bytes per IPv6 key: 8 (version 2) or 16 (legacy).
    k6: usize,
    pub path: PathBuf,
    pub modified: u64,
}

impl Table {
    fn parse(data: Bytes, kind: Kind) -> Result<Table, String> {
        let bad = || format!("the {} table is damaged", kind.name());
        let d: &[u8] = &data;
        let legacy = kind == Kind::Country && d.get(..8) == Some(LEGACY.as_slice());
        if !legacy && d.get(..8) != Some(kind.magic().as_slice()) {
            return Err(bad());
        }
        let u32_at = |p: usize| d.get(p..p + 4).map(|s| u32::from_le_bytes(s.try_into().unwrap()) as usize).ok_or_else(bad);
        let mut p = 8usize;
        let mut names = Vec::new();
        if !legacy {
            let n = u32_at(p)?;
            p += 4;
            for _ in 0..n {
                let len = d.get(p..p + 2).map(|s| u16::from_le_bytes(s.try_into().unwrap()) as usize).ok_or_else(bad)?;
                let s = d.get(p + 2..p + 2 + len).ok_or_else(bad)?;
                names.push(String::from_utf8_lossy(s).into_owned());
                p += 2 + len;
            }
        }
        let (width, k6) = if legacy { (2, 16) } else { (kind.width(), 8) };
        let n4 = u32_at(p)?;
        let v4_off = p + 4;
        p = v4_off.checked_add(n4.checked_mul(8 + width).ok_or_else(bad)?).ok_or_else(bad)?;
        let n6 = u32_at(p)?;
        let v6_off = p + 4;
        let end = v6_off.checked_add(n6.checked_mul(2 * k6 + width).ok_or_else(bad)?).ok_or_else(bad)?;
        if end > d.len() || n4 == 0 {
            return Err(bad());
        }
        Ok(Table { data, names, width, v4_off, n4, v6_off, n6, k6, path: PathBuf::new(), modified: 0 })
    }

    fn open(path: &Path, kind: Kind) -> Result<Table, String> {
        let f = fs::File::open(path).map_err(|e| format!("{}: {e}", path.display()))?;
        // SAFETY: table files are only ever replaced by rename, never written
        // in place, so the mapped bytes stay as they were for this mapping.
        let map = unsafe { memmap2::Mmap::map(&f) }.map_err(|e| format!("{}: {e}", path.display()))?;
        let mut t = Table::parse(Bytes::Map(map), kind)?;
        t.path = path.to_path_buf();
        t.modified = mtime(path);
        Ok(t)
    }

    pub fn len(&self) -> usize {
        self.n4 + self.n6
    }

    fn value(&self, ip: &IpAddr) -> Option<&[u8]> {
        let d: &[u8] = &self.data;
        let w = self.width;
        let v4 = |x: u32| {
            let rec = 8 + w;
            let at = |i: usize| self.v4_off + i * rec;
            let start = |i: usize| u32::from_le_bytes(d[at(i)..at(i) + 4].try_into().unwrap());
            let i = partition(self.n4, |i| start(i) <= x).checked_sub(1)?;
            let end = u32::from_le_bytes(d[at(i) + 4..at(i) + 8].try_into().unwrap());
            (x <= end).then(|| &d[at(i) + 8..at(i) + 8 + w])
        };
        match ip {
            IpAddr::V4(a) => v4(u32::from(*a)),
            IpAddr::V6(a) => {
                if let Some(m) = a.to_ipv4_mapped() {
                    return v4(u32::from(m));
                }
                let x = u128::from(*a);
                let k = self.k6;
                let rec = 2 * k + w;
                let at = |i: usize| self.v6_off + i * rec;
                let key = |p: usize| -> u128 {
                    if k == 16 { u128::from_le_bytes(d[p..p + 16].try_into().unwrap()) } else { u64::from_le_bytes(d[p..p + 8].try_into().unwrap()) as u128 }
                };
                let x = if k == 16 { x } else { x >> 64 };
                let i = partition(self.n6, |i| key(at(i)) <= x).checked_sub(1)?;
                (x <= key(at(i) + k)).then(|| &d[at(i) + 2 * k..at(i) + 2 * k + w])
            }
        }
    }

    pub fn country(&self, ip: &IpAddr) -> Option<String> {
        self.value(ip).map(|v| String::from_utf8_lossy(&v[..2]).into_owned())
    }

    pub fn number(&self, ip: &IpAddr) -> Option<u32> {
        self.value(ip).map(|v| u32::from_le_bytes(v[..4].try_into().unwrap()))
    }

    pub fn name(&self, ip: &IpAddr) -> Option<&str> {
        self.names.get(self.number(ip)? as usize).map(String::as_str)
    }

    pub fn names(&self) -> &[String] {
        &self.names
    }
}

/// First index in 0..n for which `pred` is false (pred holds for a prefix).
fn partition(n: usize, pred: impl Fn(usize) -> bool) -> usize {
    let (mut lo, mut hi) = (0usize, n);
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        if pred(mid) { lo = mid + 1 } else { hi = mid }
    }
    lo
}

fn mtime(path: &Path) -> u64 {
    fs::metadata(path).and_then(|m| m.modified()).ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |d| d.as_secs())
}

// -------------------------------------------------------------------- tables --

pub struct Geo {
    /// Where tables are looked for, server-wide folder first.
    dirs: Vec<PathBuf>,
    local: PathBuf,
    tables: [ArcSwapOption<Table>; 3],
    /// Unix time the country table was built, 0 when none is loaded.
    pub built: AtomicU64,
    pub last_error: std::sync::Mutex<Option<String>>,
    importing: std::sync::atomic::AtomicBool,
}

impl Geo {
    pub fn new(local: PathBuf, shared: Option<PathBuf>) -> Geo {
        let mut dirs = Vec::new();
        if let Some(s) = shared.filter(|s| !s.as_os_str().is_empty()) {
            dirs.push(s);
        }
        dirs.push(local.clone());
        let g = Geo {
            dirs,
            local,
            tables: Default::default(),
            built: Default::default(),
            last_error: Default::default(),
            importing: Default::default(),
        };
        g.refresh();
        g
    }

    pub fn incoming(&self) -> PathBuf {
        self.local.join("incoming.csv.gz")
    }

    /// Switches to a newer table file where one has appeared. Cheap: a few
    /// `stat` calls; run it from housekeeping.
    pub fn refresh(&self) {
        for kind in Kind::ALL {
            let newest = self
                .dirs
                .iter()
                .map(|d| d.join(kind.file()))
                .filter(|p| p.is_file())
                .max_by_key(|p| mtime(p));
            let Some(path) = newest else { continue };
            let current = self.tables[kind.index()].load();
            if current.as_ref().is_some_and(|t| t.path == path && t.modified == mtime(&path)) {
                continue;
            }
            match Table::open(&path, kind) {
                Ok(t) => {
                    tracing::info!(file = %path.display(), ranges = t.len(), "{} table loaded", kind.name());
                    if kind == Kind::Country {
                        self.built.store(t.modified, Relaxed);
                        *self.last_error.lock().unwrap() = None;
                    }
                    self.tables[kind.index()].store(Some(Arc::new(t)));
                }
                Err(e) => {
                    tracing::warn!("{e}");
                    if kind == Kind::Country {
                        *self.last_error.lock().unwrap() = Some(e);
                    }
                }
            }
        }
    }

    pub fn table(&self, kind: Kind) -> Option<Arc<Table>> {
        self.tables[kind.index()].load_full()
    }

    pub fn loaded(&self) -> usize {
        self.table(Kind::Country).map_or(0, |t| t.len())
    }

    pub fn lookup(&self, ip: &IpAddr) -> Option<String> {
        self.table(Kind::Country)?.country(ip)
    }

    pub fn asn(&self, ip: &IpAddr) -> Option<u32> {
        self.table(Kind::Asn)?.number(ip)
    }

    /// The visitor's place: (`CC:Region`, city), each when known.
    pub fn place(&self, ip: &IpAddr) -> Option<(Option<String>, Option<String>)> {
        let t = self.table(Kind::City)?;
        let mut parts = t.name(ip)?.split('\t');
        let (cc, region, city) = (parts.next()?, parts.next().unwrap_or(""), parts.next().unwrap_or(""));
        Some(((!region.is_empty()).then(|| format!("{cc}:{region}")), (!city.is_empty()).then(|| city.to_string())))
    }

    /// Region names known for a country, sorted.
    pub fn region_names(&self, cc: &str) -> Vec<String> {
        let Some(t) = self.table(Kind::City) else { return Vec::new() };
        let prefix = format!("{}\t", cc.to_ascii_uppercase());
        let mut v: Vec<String> = t
            .names()
            .iter()
            .filter_map(|n| n.strip_prefix(&prefix))
            .filter_map(|n| n.split('\t').next())
            .filter(|r| !r.is_empty())
            .map(str::to_string)
            .collect();
        v.sort();
        v.dedup();
        v
    }

    /// What is loaded, for the status page.
    pub fn status(&self) -> serde_json::Value {
        let mut m = serde_json::Map::new();
        for kind in Kind::ALL {
            let t = self.table(kind);
            m.insert(
                kind.name().into(),
                serde_json::json!({
                    "ranges": t.as_ref().map_or(0, |t| t.len()),
                    "built": t.as_ref().map_or(0, |t| t.modified),
                    "shared": t.as_ref().is_some_and(|t| !t.path.starts_with(&self.local)),
                }),
            );
        }
        serde_json::Value::Object(m)
    }

    /// Turns a fresh country download into the local table. Blocking: run it
    /// off the request path. Returns true when a new table was switched in.
    pub fn import_incoming(&self) -> bool {
        use std::sync::atomic::Ordering::*;
        if self.importing.swap(true, AcqRel) {
            return false;
        }
        let done = self.import();
        self.importing.store(false, Release);
        done
    }

    fn import(&self) -> bool {
        let src = self.incoming();
        if !src.exists() {
            return false;
        }
        let dest = self.local.join(Kind::Country.file());
        let result = fs::File::open(&src)
            .map_err(|e| e.to_string())
            .and_then(|f| Builder::from_csv(Kind::Country, flate2::read::MultiGzDecoder::new(f)))
            .and_then(|t| t.write(&dest).map_err(|e| e.to_string()));
        let _ = fs::remove_file(&src);
        match result {
            Ok(()) => {
                // A table just built here is the newest; make sure it is used
                // even when an older shared one has a later timestamp.
                match Table::open(&dest, Kind::Country) {
                    Ok(t) => {
                        tracing::info!(ranges = t.len(), "country database updated");
                        self.built.store(crate::util::now_secs(), Relaxed);
                        self.tables[Kind::Country.index()].store(Some(Arc::new(t)));
                        *self.last_error.lock().unwrap() = None;
                        true
                    }
                    Err(e) => {
                        *self.last_error.lock().unwrap() = Some(e);
                        false
                    }
                }
            }
            Err(e) => {
                tracing::warn!("country database download was not usable: {e}");
                *self.last_error.lock().unwrap() = Some(e);
                false
            }
        }
    }
}

/// `koha-sentinel geo-build`: turns DB-IP CSV downloads into table files.
pub fn build_file(kind: Kind, src: &Path, dest: &Path) -> Result<usize, String> {
    let f = fs::File::open(src).map_err(|e| format!("{}: {e}", src.display()))?;
    let t = if src.extension().is_some_and(|e| e == "gz") {
        Builder::from_csv(kind, flate2::read::MultiGzDecoder::new(f))?
    } else {
        Builder::from_csv(kind, f)?
    };
    t.write(dest).map_err(|e| format!("{}: {e}", dest.display()))?;
    // Check that what was written reads back.
    let back = Table::open(dest, kind)?;
    Ok(back.len())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample() -> String {
        let mut s = String::from("ip_start,ip_end,country\n");
        for i in 0..1200u32 {
            let a = std::net::Ipv4Addr::from(i << 8);
            let b = std::net::Ipv4Addr::from((i << 8) | 255);
            let cc = if i < 600 { "US" } else if i % 2 == 0 { "FR" } else { "BR" };
            s += &format!("{a},{b},{cc}\n");
        }
        s += "2001:db8::,2001:db8::ffff,GB\n";
        s += "2001:db9::,2001:db9::ffff,ZZ\n";
        s
    }

    fn mem(b: &Builder, kind: Kind) -> Table {
        Table::parse(Bytes::Vec(b.to_bytes()), kind).unwrap()
    }

    #[test]
    fn parses_merges_and_looks_up() {
        let b = Builder::from_csv(Kind::Country, sample().as_bytes()).unwrap();
        // The first 600 US blocks merge into one range.
        assert_eq!((b.v4[0].0, b.v4[0].1), (0, (600 << 8) - 1));
        let t = mem(&b, Kind::Country);
        assert_eq!(t.country(&"0.1.2.3".parse().unwrap()).as_deref(), Some("US"));
        assert_eq!(t.country(&"0.2.88.1".parse().unwrap()).as_deref(), Some("FR")); // block 600
        assert_eq!(t.country(&"0.2.89.1".parse().unwrap()).as_deref(), Some("BR"));
        assert_eq!(t.country(&"9.9.9.9".parse().unwrap()), None);
        assert_eq!(t.country(&"2001:db8::42".parse().unwrap()).as_deref(), Some("GB"));
        assert_eq!(t.country(&"2001:db9::1".parse().unwrap()), None, "ZZ means unknown");
        assert_eq!(t.country(&"::ffff:0.1.2.3".parse().unwrap()).as_deref(), Some("US"));
    }

    #[test]
    fn reads_networks_and_regions_with_quoted_names() {
        let mut asn = String::new();
        let mut city = String::new();
        for i in 0..600u32 {
            let a = std::net::Ipv4Addr::from(i << 8);
            let b = std::net::Ipv4Addr::from((i << 8) | 255);
            asn += &format!("{a},{b},{},\"Example, Inc.\"\n", if i < 300 { 16509 } else { 7922 });
            city += &format!("{a},{b},NA,US,{},\"Austin, City\",30.2,-97.7\n", if i < 300 { "Texas" } else { "\"New York\"" });
        }
        asn += "2600:1f00::,2600:1fff:ffff:ffff:ffff:ffff:ffff:ffff,16509,Amazon\n";
        let a = mem(&Builder::from_csv(Kind::Asn, asn.as_bytes()).unwrap(), Kind::Asn);
        assert_eq!(a.number(&"0.0.1.1".parse().unwrap()), Some(16509));
        assert_eq!(a.number(&"0.2.0.1".parse().unwrap()), Some(7922));
        assert_eq!(a.number(&"2600:1f14::9".parse().unwrap()), Some(16509));
        let r = mem(&Builder::from_csv(Kind::City, city.as_bytes()).unwrap(), Kind::City);
        assert_eq!(r.name(&"0.0.1.1".parse().unwrap()), Some("US\tTexas\tAustin, City"));
        assert_eq!(r.name(&"0.2.0.1".parse().unwrap()), Some("US\tNew York\tAustin, City"));
        assert_eq!(r.names().len(), 2);
    }

    #[test]
    fn reads_the_legacy_country_file() {
        let b = Builder::from_csv(Kind::Country, sample().as_bytes()).unwrap();
        let mut out = LEGACY.to_vec();
        out.extend_from_slice(&(b.v4.len() as u32).to_le_bytes());
        for (a, e, v) in &b.v4 {
            out.extend_from_slice(&a.to_le_bytes());
            out.extend_from_slice(&e.to_le_bytes());
            out.extend_from_slice(&v[..2]);
        }
        out.extend_from_slice(&1u32.to_le_bytes());
        let (a, e): (u128, u128) = (u128::from("2001:db8::".parse::<std::net::Ipv6Addr>().unwrap()), u128::from("2001:db8::ffff".parse::<std::net::Ipv6Addr>().unwrap()));
        out.extend_from_slice(&a.to_le_bytes());
        out.extend_from_slice(&e.to_le_bytes());
        out.extend_from_slice(b"GB");
        let t = Table::parse(Bytes::Vec(out), Kind::Country).unwrap();
        assert_eq!(t.country(&"0.1.2.3".parse().unwrap()).as_deref(), Some("US"));
        assert_eq!(t.country(&"2001:db8::42".parse().unwrap()).as_deref(), Some("GB"));
        assert_eq!(t.country(&"2001:db8::1:0".parse().unwrap()), None);
    }

    #[test]
    fn round_trips_imports_and_prefers_the_newest_file() {
        let root = std::env::temp_dir().join(format!("ks-geo-{}", std::process::id()));
        let (local, shared) = (root.join("local"), root.join("shared"));
        fs::create_dir_all(&local).unwrap();
        fs::create_dir_all(&shared).unwrap();
        let g = Geo::new(local.clone(), Some(shared.clone()));
        assert_eq!(g.loaded(), 0);
        let mut gz = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::fast());
        gz.write_all(sample().as_bytes()).unwrap();
        fs::write(g.incoming(), gz.finish().unwrap()).unwrap();
        assert!(g.import_incoming());
        assert!(!g.incoming().exists(), "the download is removed to save disk");
        assert_eq!(g.lookup(&"0.1.2.3".parse().unwrap()).as_deref(), Some("US"));
        let again = Geo::new(local.clone(), Some(shared.clone()));
        assert_eq!(again.loaded(), g.loaded());
        fs::write(g.incoming(), b"not gzip").unwrap();
        assert!(!g.import_incoming());
        assert_eq!(g.loaded(), again.loaded(), "a bad download keeps the old table");
        assert!(g.last_error.lock().unwrap().is_some());

        // A newer shared table replaces the local one without a restart.
        std::thread::sleep(std::time::Duration::from_millis(1100));
        let s = sample().replace(",US\n", ",CA\n");
        fs::write(root.join("c.csv"), s).unwrap();
        build_file(Kind::Country, &root.join("c.csv"), &shared.join("country.bin")).unwrap();
        g.refresh();
        assert_eq!(g.lookup(&"0.1.2.3".parse().unwrap()).as_deref(), Some("CA"));
        assert_eq!(g.status()["country"]["shared"], true);
        let _ = fs::remove_dir_all(root);
    }
}
