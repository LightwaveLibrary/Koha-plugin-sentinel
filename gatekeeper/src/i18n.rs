//! Patron-facing text in the languages the staff interface ships (the same
//! set as the plugin's i18n/*.inc files). The language comes from Koha's own
//! OPAC language cookie first, so a reader who picked a language in the OPAC
//! sees the check page in it, then from the browser's Accept-Language.
//! Missing keys fall back to English.

use http::HeaderMap;
use http::header::{ACCEPT_LANGUAGE, COOKIE};
use std::collections::HashMap;
use std::sync::LazyLock;

const SOURCES: &[(&str, &str)] = &[
    ("en", include_str!("../assets/i18n/en.json")),
    ("es", include_str!("../assets/i18n/es.json")),
    ("fr", include_str!("../assets/i18n/fr.json")),
    ("cy", include_str!("../assets/i18n/cy.json")),
    ("gd", include_str!("../assets/i18n/gd.json")),
    ("ga", include_str!("../assets/i18n/ga.json")),
];

pub struct Lang {
    pub code: &'static str,
    strings: HashMap<String, String>,
    /// The strings as JSON for the page's script, safe inside <script>.
    pub json: String,
}

impl Lang {
    pub fn t<'a>(&'a self, key: &'a str) -> &'a str {
        self.strings.get(key).map(String::as_str).unwrap_or(key)
    }
}

static LANGS: LazyLock<Vec<Lang>> = LazyLock::new(|| {
    let parse = |src: &str| -> HashMap<String, String> { serde_json::from_str(src).expect("bundled language file is valid JSON") };
    let en = parse(SOURCES[0].1);
    SOURCES
        .iter()
        .map(|(code, src)| {
            let mut strings = en.clone();
            strings.extend(parse(src).into_iter().filter(|(_, v)| !v.is_empty()));
            let json = serde_json::to_string(&strings).unwrap().replace('<', "\\u003c");
            Lang { code, strings, json }
        })
        .collect()
});

pub fn english() -> &'static Lang {
    &LANGS[0]
}

fn find(tag: &str) -> Option<&'static Lang> {
    let base = tag.trim().split(['-', '_']).next()?.to_ascii_lowercase();
    LANGS.iter().find(|l| l.code == base)
}

/// Chooses the language for a request.
pub fn pick(headers: &HeaderMap) -> &'static Lang {
    for value in headers.get_all(COOKIE).iter().filter_map(|v| v.to_str().ok()) {
        for pair in value.split(';') {
            if let Some((name, lang)) = pair.trim().split_once('=') {
                if name == "KohaOpacLanguage" {
                    if let Some(l) = find(lang) {
                        return l;
                    }
                }
            }
        }
    }
    if let Some(accept) = headers.get(ACCEPT_LANGUAGE).and_then(|v| v.to_str().ok()) {
        let mut wanted: Vec<(f32, &str)> = accept
            .split(',')
            .filter_map(|part| {
                let mut it = part.split(';');
                let tag = it.next()?.trim();
                let q = it.find_map(|p| p.trim().strip_prefix("q=")).and_then(|q| q.parse().ok()).unwrap_or(1.0);
                (q > 0.0 && tag != "*").then_some((q, tag))
            })
            .collect();
        wanted.sort_by(|a, b| b.0.total_cmp(&a.0));
        if let Some(l) = wanted.iter().find_map(|(_, tag)| find(tag)) {
            return l;
        }
    }
    english()
}

#[cfg(test)]
mod tests {
    use super::*;
    use http::HeaderValue;

    fn h(pairs: &[(http::header::HeaderName, &str)]) -> HeaderMap {
        let mut m = HeaderMap::new();
        for (k, v) in pairs {
            m.append(k.clone(), HeaderValue::from_str(v).unwrap());
        }
        m
    }

    #[test]
    fn every_language_has_every_key_with_same_placeholders() {
        let en: HashMap<String, String> = serde_json::from_str(SOURCES[0].1).unwrap();
        let ph = |s: &str| {
            let mut v: Vec<String> = s.split('{').skip(1).filter_map(|p| p.split_once('}').map(|x| x.0.to_string())).collect();
            v.sort();
            v
        };
        for (code, src) in SOURCES {
            let m: HashMap<String, String> = serde_json::from_str(src).unwrap();
            for (k, v) in &en {
                let t = m.get(k).unwrap_or_else(|| panic!("{code}: missing {k}"));
                assert_eq!(ph(v), ph(t), "{code}: placeholders differ in {k}");
            }
            assert_eq!(m.len(), en.len(), "{code}: extra keys");
        }
    }

    #[test]
    fn picks_cookie_then_accept_language() {
        assert_eq!(pick(&h(&[])).code, "en");
        assert_eq!(pick(&h(&[(ACCEPT_LANGUAGE, "fr-CA,fr;q=0.9,en;q=0.5")])).code, "fr");
        assert_eq!(pick(&h(&[(ACCEPT_LANGUAGE, "de-DE,cy;q=0.8,en;q=0.9")])).code, "en");
        assert_eq!(pick(&h(&[(ACCEPT_LANGUAGE, "de-DE,cy;q=0.8")])).code, "cy");
        assert_eq!(pick(&h(&[(COOKIE, "a=b; KohaOpacLanguage=es-ES"), (ACCEPT_LANGUAGE, "fr")])).code, "es");
        assert_eq!(pick(&h(&[(COOKIE, "KohaOpacLanguage=xx"), (ACCEPT_LANGUAGE, "gd")])).code, "gd");
        assert_eq!(english().t("nope"), "nope");
        assert!(!english().json.contains('<'));
    }
}
