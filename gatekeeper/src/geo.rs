//! Offline country lookup for visitors who do not come through Cloudflare.
//!
//! The plugin downloads DB-IP's free "IP to Country Lite" file (CC BY 4.0)
//! into `<state>/geo/incoming.csv.gz`. Housekeeping turns it into a compact
//! table (`country.bin`, neighbouring ranges of one country merged), removes
//! the download to save disk, and switches lookups over without a restart.

use std::fs;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::IpAddr;
use std::path::{Path, PathBuf};
use std::sync::Arc;

use arc_swap::ArcSwapOption;

const MAGIC: &[u8; 8] = b"KSGEO01\n";

#[derive(Default, Debug, PartialEq)]
pub struct Table {
    v4: Vec<(u32, u32, [u8; 2])>,
    v6: Vec<(u128, u128, [u8; 2])>,
}

impl Table {
    pub fn len(&self) -> usize {
        self.v4.len() + self.v6.len()
    }

    pub fn lookup(&self, ip: &IpAddr) -> Option<[u8; 2]> {
        fn find<T: Ord + Copy>(v: &[(T, T, [u8; 2])], x: T) -> Option<[u8; 2]> {
            let i = v.partition_point(|r| r.0 <= x);
            let r = v.get(i.checked_sub(1)?)?;
            (x <= r.1).then_some(r.2)
        }
        match ip {
            IpAddr::V4(a) => find(&self.v4, u32::from(*a)),
            IpAddr::V6(a) => match a.to_ipv4_mapped() {
                Some(v4) => find(&self.v4, u32::from(v4)),
                None => find(&self.v6, u128::from(*a)),
            },
        }
    }

    /// Reads DB-IP's CSV: `first,last,CC` per line, IPv4 and IPv6 mixed.
    pub fn from_csv(r: impl Read) -> Result<Table, String> {
        let mut t = Table::default();
        let mut rows = 0usize;
        for (n, line) in BufReader::new(r).lines().enumerate() {
            let line = line.map_err(|e| format!("line {}: {e}", n + 1))?;
            let mut f = line.trim().split(',').map(|s| s.trim().trim_matches('"'));
            let (Some(a), Some(b), Some(cc)) = (f.next(), f.next(), f.next()) else { continue };
            let cc = cc.as_bytes();
            if cc.len() != 2 || !cc.iter().all(u8::is_ascii_alphanumeric) || cc == b"ZZ" {
                continue;
            }
            let cc = [cc[0].to_ascii_uppercase(), cc[1].to_ascii_uppercase()];
            rows += 1;
            match (a.parse::<IpAddr>(), b.parse::<IpAddr>()) {
                (Ok(IpAddr::V4(a)), Ok(IpAddr::V4(b))) => push(&mut t.v4, u32::from(a), u32::from(b), cc),
                (Ok(IpAddr::V6(a)), Ok(IpAddr::V6(b))) => push(&mut t.v6, u128::from(a), u128::from(b), cc),
                _ if n == 0 => continue, // a header line
                _ => return Err(format!("line {} is not an address range", n + 1)),
            }
        }
        t.v4.sort_unstable();
        t.v6.sort_unstable();
        if rows < 1000 {
            return Err("the file has too few IPv4 ranges to be a country database".into());
        }
        Ok(t)
    }

    fn write(&self, path: &Path) -> std::io::Result<()> {
        let mut out = Vec::with_capacity(16 + self.v4.len() * 10 + self.v6.len() * 34);
        out.extend_from_slice(MAGIC);
        out.extend_from_slice(&(self.v4.len() as u32).to_le_bytes());
        for (a, b, c) in &self.v4 {
            out.extend_from_slice(&a.to_le_bytes());
            out.extend_from_slice(&b.to_le_bytes());
            out.extend_from_slice(c);
        }
        out.extend_from_slice(&(self.v6.len() as u32).to_le_bytes());
        for (a, b, c) in &self.v6 {
            out.extend_from_slice(&a.to_le_bytes());
            out.extend_from_slice(&b.to_le_bytes());
            out.extend_from_slice(c);
        }
        let tmp = path.with_extension("tmp");
        fs::File::create(&tmp)?.write_all(&out)?;
        fs::rename(tmp, path)
    }

    fn read(path: &Path) -> Result<Table, String> {
        let d = fs::read(path).map_err(|e| e.to_string())?;
        let bad = || "the country table is damaged".to_string();
        if d.len() < 16 || &d[..8] != MAGIC {
            return Err(bad());
        }
        let mut p = 8usize;
        let take = |p: &mut usize, n: usize| -> Result<&[u8], String> {
            let s = d.get(*p..*p + n).ok_or_else(bad)?;
            *p += n;
            Ok(s)
        };
        let mut t = Table::default();
        let n4 = u32::from_le_bytes(take(&mut p, 4)?.try_into().unwrap()) as usize;
        t.v4.reserve(n4);
        for _ in 0..n4 {
            let r = take(&mut p, 10)?;
            t.v4.push((u32::from_le_bytes(r[0..4].try_into().unwrap()), u32::from_le_bytes(r[4..8].try_into().unwrap()), [r[8], r[9]]));
        }
        let n6 = u32::from_le_bytes(take(&mut p, 4)?.try_into().unwrap()) as usize;
        t.v6.reserve(n6);
        for _ in 0..n6 {
            let r = take(&mut p, 34)?;
            t.v6.push((u128::from_le_bytes(r[0..16].try_into().unwrap()), u128::from_le_bytes(r[16..32].try_into().unwrap()), [r[32], r[33]]));
        }
        Ok(t)
    }
}

/// Appends a range, merging it into the previous one when they touch and
/// belong to the same country (the file is already in address order).
fn push<T: Copy + PartialEq + std::ops::Add<Output = T> + From<u8>>(v: &mut Vec<(T, T, [u8; 2])>, a: T, b: T, cc: [u8; 2]) {
    if let Some(last) = v.last_mut()
        && last.2 == cc
        && last.1 + T::from(1) == a
    {
        last.1 = b;
        return;
    }
    v.push((a, b, cc));
}

pub struct Geo {
    dir: PathBuf,
    table: ArcSwapOption<Table>,
    /// Unix time the table was built, 0 when none is loaded.
    pub built: std::sync::atomic::AtomicU64,
    pub last_error: std::sync::Mutex<Option<String>>,
    importing: std::sync::atomic::AtomicBool,
}

impl Geo {
    pub fn new(dir: PathBuf) -> Geo {
        let g = Geo { dir, table: ArcSwapOption::empty(), built: Default::default(), last_error: Default::default(), importing: Default::default() };
        g.load_existing();
        g
    }

    fn bin(&self) -> PathBuf {
        self.dir.join("country.bin")
    }
    pub fn incoming(&self) -> PathBuf {
        self.dir.join("incoming.csv.gz")
    }

    fn load_existing(&self) {
        let path = self.bin();
        if !path.exists() {
            return;
        }
        match Table::read(&path) {
            Ok(t) => {
                let built = fs::metadata(&path).and_then(|m| m.modified()).ok().and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map_or(0, |d| d.as_secs());
                self.built.store(built, std::sync::atomic::Ordering::Relaxed);
                self.table.store(Some(Arc::new(t)));
            }
            Err(e) => *self.last_error.lock().unwrap() = Some(e),
        }
    }

    pub fn loaded(&self) -> usize {
        self.table.load().as_ref().map_or(0, |t| t.len())
    }

    pub fn lookup(&self, ip: &IpAddr) -> Option<String> {
        let t = self.table.load();
        let cc = t.as_ref()?.lookup(ip)?;
        Some(String::from_utf8_lossy(&cc).into_owned())
    }

    /// Turns a fresh download into the table. Blocking: run it off the
    /// request path. Returns true when a new table was switched in.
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
        let result = fs::File::open(&src)
            .map_err(|e| e.to_string())
            .and_then(|f| Table::from_csv(flate2::read::MultiGzDecoder::new(f)))
            .and_then(|t| t.write(&self.bin()).map_err(|e| e.to_string()).map(|_| t));
        let _ = fs::remove_file(&src);
        match result {
            Ok(t) => {
                tracing::info!(ranges = t.len(), "country database updated");
                self.built.store(crate::util::now_secs(), std::sync::atomic::Ordering::Relaxed);
                self.table.store(Some(Arc::new(t)));
                *self.last_error.lock().unwrap() = None;
                true
            }
            Err(e) => {
                tracing::warn!("country database download was not usable: {e}");
                *self.last_error.lock().unwrap() = Some(e);
                false
            }
        }
    }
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

    #[test]
    fn parses_merges_and_looks_up() {
        let t = Table::from_csv(sample().as_bytes()).unwrap();
        // The first 600 US blocks merge into one range.
        assert_eq!(t.v4[0], (0, (600 << 8) - 1, *b"US"));
        assert_eq!(t.lookup(&"0.1.2.3".parse().unwrap()), Some(*b"US"));
        assert_eq!(t.lookup(&"0.2.88.1".parse().unwrap()), Some(*b"FR")); // block 600
        assert_eq!(t.lookup(&"0.2.89.1".parse().unwrap()), Some(*b"BR"));
        assert_eq!(t.lookup(&"9.9.9.9".parse().unwrap()), None);
        assert_eq!(t.lookup(&"2001:db8::42".parse().unwrap()), Some(*b"GB"));
        assert_eq!(t.lookup(&"2001:db9::1".parse().unwrap()), None, "ZZ means unknown");
        assert_eq!(t.lookup(&"::ffff:0.1.2.3".parse().unwrap()), Some(*b"US"));
    }

    #[test]
    fn round_trips_and_imports_a_download() {
        let dir = std::env::temp_dir().join(format!("ks-geo-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let g = Geo::new(dir.clone());
        assert_eq!(g.loaded(), 0);
        let mut gz = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::fast());
        gz.write_all(sample().as_bytes()).unwrap();
        fs::write(g.incoming(), gz.finish().unwrap()).unwrap();
        assert!(g.import_incoming());
        assert!(!g.incoming().exists(), "the download is removed to save disk");
        assert_eq!(g.lookup(&"0.1.2.3".parse().unwrap()).as_deref(), Some("US"));
        let again = Geo::new(dir.clone());
        assert_eq!(again.loaded(), g.loaded());
        fs::write(g.incoming(), b"not gzip").unwrap();
        assert!(!g.import_incoming());
        assert_eq!(g.loaded(), again.loaded(), "a bad download keeps the old table");
        assert!(g.last_error.lock().unwrap().is_some());
        let _ = fs::remove_dir_all(dir);
    }
}
