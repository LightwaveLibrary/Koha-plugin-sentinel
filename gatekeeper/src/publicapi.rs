//! Koha's public API hands out items and records without a login. When the
//! library turns the protection on, reading them needs a passed browser check
//! and very large pages are refused.

use crate::util::url_decode;
use http::{HeaderMap, Method, header};

/// Most results one request may ask for. Koha itself sets no limit, and
/// `_per_page=-1` asks for everything at once.
const MAX_PER_PAGE: u32 = 100;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Need {
    /// Not a catalog read, or one that is always let through.
    Nothing,
    /// A passed browser check.
    Pass,
    /// Refused, pass or not.
    TooLarge,
}

/// What a request needs. `page` is the normalized path (`util::page_path`);
/// Apache sends API calls on as `/api/v1/app.pl/api/v1/public/...`.
pub fn need(method: &Method, page: &str, query: &str, headers: &HeaderMap) -> Need {
    if !page.starts_with("/api/") {
        return Need::Nothing;
    }
    let parts: Vec<&str> = page.split('/').filter(|p| !p.is_empty()).collect();
    let Some(at) = parts.windows(2).position(|w| w[0] == "public" && (w[1].starts_with("items") || w[1].starts_with("biblios"))) else {
        return Need::Nothing;
    };
    // Star ratings only accept a signed-in reader.
    if parts.last() == Some(&"ratings") {
        return Need::Nothing;
    }
    // Koha verifies these logins and refuses the request when they are wrong,
    // so a made-up one gains nothing. Koha matches the words exactly like this.
    if headers.get(header::AUTHORIZATION).is_some_and(|v| v.as_bytes().starts_with(b"Basic ") || v.as_bytes().starts_with(b"Bearer ")) {
        return Need::Nothing;
    }
    let params: Vec<(String, String)> = query
        .split(['&', ';'])
        .filter(|kv| !kv.is_empty())
        .map(|kv| {
            let (k, v) = kv.split_once('=').unwrap_or((kv, ""));
            (url_decode(k), url_decode(v))
        })
        .collect();
    if params.iter().any(|(k, v)| k == "_per_page" && !v.parse::<u32>().is_ok_and(|n| (1..=MAX_PER_PAGE).contains(&n))) {
        return Need::TooLarge;
    }
    // The catalog's own self-checkout window looks up one item by its exact
    // barcode, for signed-in readers who may never have met the check.
    let one = |name: &str| {
        let mut it = params.iter().filter(|(k, _)| k == name).map(|(_, v)| v.as_str());
        it.next().filter(|_| it.next().is_none())
    };
    let barcode_lookup = method == Method::GET
        && parts[at + 1] == "items"
        && parts.len() == at + 2
        && params.len() == 2
        && one("_match") == Some("exact")
        && one("external_id").is_some_and(|b| !b.trim().is_empty());
    if barcode_lookup { Need::Nothing } else { Need::Pass }
}

#[cfg(test)]
mod tests {
    use super::*;
    use http::HeaderValue;

    fn get(url: &str) -> Need {
        let (p, q) = url.split_once('?').unwrap_or((url, ""));
        need(&Method::GET, &crate::util::page_path(p), q, &HeaderMap::new())
    }

    #[test]
    fn catalog_reads_need_a_pass() {
        for u in [
            "/api/v1/public/items",
            "/api/v1/app.pl/api/v1/public/items?_per_page=20",
            "/api/v1/public/biblios/7",
            "/api/v1/public/biblios/7/items",
            "/api/v1//public/%69tems",
            "/api/v1/public/items/",
        ] {
            assert_eq!(get(u), Need::Pass, "{u}");
        }
        assert_eq!(need(&Method::POST, "/api/v1/public/items", "_method=GET", &HeaderMap::new()), Need::Pass);
    }

    #[test]
    fn everything_else_is_left_alone() {
        for u in [
            "/api/v1/public/libraries",
            "/api/v1/public/patrons/3/checkouts",
            "/api/v1/public/checkouts/availability?item_id=1&patron_id=2",
            "/api/v1/public/biblios/7/ratings",
            "/api/v1/items?_per_page=-1",
            "/cgi-bin/koha/opac-main.pl",
        ] {
            assert_eq!(get(u), Need::Nothing, "{u}");
        }
    }

    #[test]
    fn very_large_pages_are_refused() {
        for q in ["_per_page=-1", "%5Fper_page=-1", "_per_page=101", "_per_page=", "_per_page=20&_per_page=-1", "a=1;_per_page=5000"] {
            assert_eq!(get(&format!("/api/v1/public/items?{q}")), Need::TooLarge, "{q}");
        }
        assert_eq!(get("/api/v1/public/items?_per_page=100"), Need::Pass);
    }

    #[test]
    fn only_the_exact_barcode_lookup_is_exempt() {
        assert_eq!(get("/api/v1/app.pl/api/v1/public/items?_match=exact&external_id=39999000001"), Need::Nothing);
        for q in [
            "_match=contains&external_id=3",
            "external_id=3",
            "_match=exact&external_id=",
            "_match=exact&external_id=3&q=%7B%7D",
            "_match=exact&_match=contains&external_id=3",
            "_match=exact&external_id=3&external_id=4",
        ] {
            assert_eq!(get(&format!("/api/v1/public/items?{q}")), Need::Pass, "{q}");
        }
        assert_eq!(get("/api/v1/public/items?_match=exact&external_id=3&_per_page=-1"), Need::TooLarge);
    }

    #[test]
    fn programs_that_sign_in_are_left_to_koha() {
        let with = |v: &'static str| {
            let mut h = HeaderMap::new();
            h.insert(header::AUTHORIZATION, HeaderValue::from_static(v));
            need(&Method::GET, "/api/v1/public/items", "", &h)
        };
        assert_eq!(with("Basic eDp5"), Need::Nothing);
        assert_eq!(with("Bearer abc"), Need::Nothing);
        for v in ["basic eDp5", "Digest x", "Basic"] {
            assert_eq!(with(v), Need::Pass, "{v}");
        }
    }
}
