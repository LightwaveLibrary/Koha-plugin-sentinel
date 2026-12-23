use std::time::{SystemTime, UNIX_EPOCH};

#[inline]
pub fn now_secs() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0)
}

#[inline]
pub fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

/// Truncates on a char boundary.
pub fn truncate(s: &str, max: usize) -> &str {
    if s.len() <= max {
        return s;
    }
    let mut end = max;
    while end > 0 && !s.is_char_boundary(end) {
        end -= 1;
    }
    &s[..end]
}

pub fn html_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len() + 8);
    for c in s.chars() {
        match c {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&#39;"),
            _ => out.push(c),
        }
    }
    out
}

/// Percent-decodes a query component (`+` becomes space).
pub fn url_decode(s: &str) -> String {
    let b = s.as_bytes();
    let mut out = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        match b[i] {
            b'+' => out.push(b' '),
            b'%' => {
                let hi = b.get(i + 1).and_then(|c| (*c as char).to_digit(16));
                let lo = b.get(i + 2).and_then(|c| (*c as char).to_digit(16));
                match (hi, lo) {
                    (Some(h), Some(l)) => {
                        out.push((h * 16 + l) as u8);
                        i += 2;
                    }
                    _ => out.push(b'%'),
                }
            }
            c => out.push(c),
        }
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

/// The page a request really reaches, for matching rules against. Koha's web
/// server decodes the path, skips empty and "." parts, takes "\\" for "/" and
/// ignores anything after the script's name, so `/cgi-bin/koha/opac-search.pl/x`
/// and `/cgi-bin/koha/./opac-search%2Epl` are both the search page. Rules must
/// see that page, or an odd spelling would walk around them. API paths keep
/// what follows their script, because there it names the call.
pub fn page_path(path: &str) -> String {
    let b = path.as_bytes();
    let hex = |i: usize| b.get(i).and_then(|c| (*c as char).to_digit(16)).map(|d| d as u8);
    let mut raw = Vec::with_capacity(b.len());
    let mut i = 0;
    while i < b.len() {
        match (b[i], hex(i + 1), hex(i + 2)) {
            (b'%', Some(h), Some(l)) => {
                raw.push(h * 16 + l);
                i += 3;
            }
            (c, ..) => {
                raw.push(c);
                i += 1;
            }
        }
    }
    let decoded = String::from_utf8_lossy(&raw);
    let mut out = String::with_capacity(decoded.len());
    for part in decoded.split(['/', '\\']).filter(|p| !p.is_empty() && *p != ".") {
        out.push('/');
        out.push_str(part);
        if !out.starts_with("/api/") && (part.ends_with(".pl") || out == "/cgi-bin/koha/unapi") {
            return out;
        }
    }
    if out.is_empty() || decoded.ends_with('/') {
        out.push('/');
    }
    out
}

/// Finds one parameter in a raw query string.
pub fn query_param(query: &str, name: &str) -> Option<String> {
    query.split('&').find_map(|kv| {
        let (k, v) = kv.split_once('=').unwrap_or((kv, ""));
        (k == name).then(|| url_decode(v))
    })
}

/// Finds a cookie value in the Cookie header(s).
pub fn cookie<'a>(headers: &'a http::HeaderMap, name: &str) -> Option<&'a str> {
    for value in headers.get_all(http::header::COOKIE) {
        let Ok(s) = value.to_str() else { continue };
        for part in s.split(';') {
            if let Some((k, v)) = part.trim().split_once('=') {
                if k == name {
                    return Some(v);
                }
            }
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn page_path_sees_through_spellings() {
        let search = "/cgi-bin/koha/opac-search.pl";
        for p in [
            search,
            "/cgi-bin/koha/opac-search.pl/",
            "/cgi-bin/koha/opac-search.pl/x",
            "/cgi-bin/koha/opac-search.pl/x/y.png",
            "/cgi-bin/koha/opac-search.pl%2Fx",
            "/cgi-bin/koha/opac-search.pl%5cx",
            "/cgi-bin/koha/opac-search%2Epl",
            "/cgi-bin/koha/%6fpac-search.pl",
            "/cgi-bin/koha//opac-search.pl",
            "/cgi-bin/koha/./opac-search.pl",
            "/cgi-bin/koha/opac-search.pl/../..",
        ] {
            assert_eq!(page_path(p), search, "{p}");
        }
        assert_eq!(page_path("/cgi-bin/koha/unapi/x"), "/cgi-bin/koha/unapi");
        // Left alone.
        for p in ["/", "/search", "/api/v1/app.pl/api/v1/public/libraries", "/cgi-bin/koha/svc/report", "/cgi-bin/koha/", "/a%zz", "/a+b", "/opac-tmpl/x.png"] {
            assert_eq!(page_path(p), p);
        }
    }
    #[test]
    fn decode() {
        assert_eq!(url_decode("a%2Fb+c%"), "a/b c%");
        assert_eq!(url_decode("%zz"), "%zz");
        assert_eq!(query_param("a=1&r=%2Fcgi-bin%2Fkoha%2Fx.pl%3Fq%3D1", "r").unwrap(), "/cgi-bin/koha/x.pl?q=1");
    }
}
