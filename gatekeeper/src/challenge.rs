//! Stateless proof-of-work challenges and signed pass cookies.
//!
//! Challenge string:  `c1.<issued>.<difficulty>.<rand>.<mac>`
//! The browser finds a decimal nonce such that
//! `SHA-256(challenge ":" nonce)` starts with `difficulty` zero bits.
//!
//! Pass cookie:       `p1.<expires>.<mac>`
//!
//! Both MACs are HMAC-SHA-256 over the fields plus a "bind key" derived from
//! the client address, so a pass cannot be farmed on one machine and replayed
//! from a whole botnet.

use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD as B64};
use dashmap::DashMap;
use hmac::{Hmac, KeyInit, Mac};
use sha2::{Digest, Sha256};
use std::path::Path;
use subtle::ConstantTimeEq;

type HmacSha256 = Hmac<Sha256>;

#[derive(Debug, PartialEq, Eq)]
pub enum VerifyError {
    Malformed,
    BadSignature,
    Expired,
    Replayed,
    WrongAnswer,
}

impl VerifyError {
    pub fn as_str(&self) -> &'static str {
        match self {
            VerifyError::Malformed => "malformed",
            VerifyError::BadSignature => "bad_signature",
            VerifyError::Expired => "expired",
            VerifyError::Replayed => "replayed",
            VerifyError::WrongAnswer => "wrong_answer",
        }
    }
}

pub struct Challenger {
    secret: [u8; 32],
    /// Challenges already redeemed (rand -> expiry), to stop replays.
    used: DashMap<String, u64>,
}

impl Challenger {
    pub fn new(secret: [u8; 32]) -> Self {
        Self { secret, used: DashMap::new() }
    }

    /// Loads the secret from `path`, creating it (0600) when missing.
    pub fn from_file(path: &Path) -> std::io::Result<Self> {
        Ok(Self::new(load_or_create_secret(path)?))
    }

    fn mac(&self, parts: &[&[u8]]) -> String {
        let mut m = HmacSha256::new_from_slice(&self.secret).expect("hmac key");
        for p in parts {
            m.update(&(p.len() as u32).to_be_bytes());
            m.update(p);
        }
        B64.encode(m.finalize().into_bytes())
    }

    pub fn issue(&self, bind: &str, user_agent: &str, difficulty: u8, now: u64) -> String {
        let mut rnd = [0u8; 12];
        getrandom::fill(&mut rnd).expect("os rng");
        let rnd = B64.encode(rnd);
        let head = format!("c1.{now}.{difficulty}.{rnd}");
        let mac = self.mac(&[b"chal", head.as_bytes(), bind.as_bytes(), user_agent.as_bytes()]);
        format!("{head}.{mac}")
    }

    /// Checks a solved challenge. On success the challenge is burned.
    pub fn verify(
        &self,
        challenge: &str,
        nonce: &str,
        bind: &str,
        user_agent: &str,
        ttl_secs: u64,
        now: u64,
    ) -> Result<u8, VerifyError> {
        let (head, mac) = challenge.rsplit_once('.').ok_or(VerifyError::Malformed)?;
        let mut it = head.split('.');
        let (Some("c1"), Some(issued), Some(diff), Some(rnd), None) =
            (it.next(), it.next(), it.next(), it.next(), it.next())
        else {
            return Err(VerifyError::Malformed);
        };
        let issued: u64 = issued.parse().map_err(|_| VerifyError::Malformed)?;
        let difficulty: u8 = diff.parse().map_err(|_| VerifyError::Malformed)?;
        if nonce.is_empty() || nonce.len() > 20 || !nonce.bytes().all(|b| b.is_ascii_digit()) {
            return Err(VerifyError::Malformed);
        }
        let expect = self.mac(&[b"chal", head.as_bytes(), bind.as_bytes(), user_agent.as_bytes()]);
        if expect.as_bytes().ct_eq(mac.as_bytes()).unwrap_u8() != 1 {
            return Err(VerifyError::BadSignature);
        }
        if now > issued.saturating_add(ttl_secs) || issued > now.saturating_add(60) {
            return Err(VerifyError::Expired);
        }
        if !pow_ok(challenge, nonce, difficulty) {
            return Err(VerifyError::WrongAnswer);
        }
        // Burn it. `insert` returning Some means someone already redeemed it.
        if self.used.insert(rnd.to_string(), issued + ttl_secs + 60).is_some() {
            return Err(VerifyError::Replayed);
        }
        Ok(difficulty)
    }

    pub fn issue_pass(&self, bind: &str, expires: u64) -> String {
        let head = format!("p1.{expires}");
        let mac = self.mac(&[b"pass", head.as_bytes(), bind.as_bytes()]);
        format!("{head}.{mac}")
    }

    pub fn verify_pass(&self, cookie: &str, bind: &str, now: u64) -> bool {
        let Some((head, mac)) = cookie.rsplit_once('.') else { return false };
        let Some(exp) = head.strip_prefix("p1.").and_then(|e| e.parse::<u64>().ok()) else {
            return false;
        };
        if exp <= now {
            return false;
        }
        let expect = self.mac(&[b"pass", head.as_bytes(), bind.as_bytes()]);
        expect.as_bytes().ct_eq(mac.as_bytes()).unwrap_u8() == 1
    }

    pub fn prune(&self, now: u64) {
        self.used.retain(|_, exp| *exp > now);
    }
}

/// True when SHA-256(`challenge` ":" `nonce`) has at least `bits` leading zero bits.
pub fn pow_ok(challenge: &str, nonce: &str, bits: u8) -> bool {
    let mut h = Sha256::new();
    h.update(challenge.as_bytes());
    h.update(b":");
    h.update(nonce.as_bytes());
    leading_zero_bits(&h.finalize()) >= bits as u32
}

pub fn leading_zero_bits(hash: &[u8]) -> u32 {
    let mut n = 0;
    for &b in hash {
        if b == 0 {
            n += 8;
        } else {
            n += b.leading_zeros();
            break;
        }
    }
    n
}

pub fn load_or_create_secret(path: &Path) -> std::io::Result<[u8; 32]> {
    use std::io::Write;
    use std::os::unix::fs::OpenOptionsExt;
    if let Ok(text) = std::fs::read_to_string(path) {
        if let Ok(bytes) = hex::decode(text.trim()) {
            if let Ok(arr) = <[u8; 32]>::try_from(bytes.as_slice()) {
                return Ok(arr);
            }
        }
        return Err(std::io::Error::other(format!(
            "{} does not hold a 64-character hex secret",
            path.display()
        )));
    }
    let mut secret = [0u8; 32];
    getrandom::fill(&mut secret).map_err(|e| std::io::Error::other(e.to_string()))?;
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir)?;
    }
    let mut f = std::fs::OpenOptions::new().write(true).create_new(true).mode(0o600).open(path)?;
    writeln!(f, "{}", hex::encode(secret))?;
    Ok(secret)
}

/// Reads a token file, creating a random one (0640) when missing.
pub fn load_or_create_token(path: &Path) -> std::io::Result<String> {
    use std::io::Write;
    use std::os::unix::fs::OpenOptionsExt;
    if let Ok(text) = std::fs::read_to_string(path) {
        let t = text.trim().to_string();
        if t.len() >= 16 {
            return Ok(t);
        }
        return Err(std::io::Error::other(format!("{} holds a token that is too short", path.display())));
    }
    let mut raw = [0u8; 32];
    getrandom::fill(&mut raw).map_err(|e| std::io::Error::other(e.to_string()))?;
    let token = hex::encode(raw);
    if let Some(dir) = path.parent() {
        std::fs::create_dir_all(dir)?;
    }
    let mut f = std::fs::OpenOptions::new().write(true).create_new(true).mode(0o640).open(path)?;
    writeln!(f, "{token}")?;
    Ok(token)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn solve(challenge: &str, bits: u8) -> String {
        (0u64..).map(|n| n.to_string()).find(|n| pow_ok(challenge, n, bits)).unwrap()
    }

    #[test]
    fn round_trip() {
        let c = Challenger::new([7; 32]);
        let ch = c.issue("203.0.113.0", "UA", 8, 1000);
        let nonce = solve(&ch, 8);
        assert_eq!(c.verify(&ch, &nonce, "203.0.113.0", "UA", 600, 1010), Ok(8));
        // Second use is a replay.
        assert_eq!(c.verify(&ch, &nonce, "203.0.113.0", "UA", 600, 1011), Err(VerifyError::Replayed));
    }

    #[test]
    fn rejects_tampering() {
        let c = Challenger::new([7; 32]);
        let ch = c.issue("a", "UA", 8, 1000);
        let nonce = solve(&ch, 8);
        assert_eq!(c.verify(&ch, &nonce, "b", "UA", 600, 1001), Err(VerifyError::BadSignature));
        assert_eq!(c.verify(&ch, &nonce, "a", "other", 600, 1001), Err(VerifyError::BadSignature));
        assert_eq!(c.verify(&ch, &nonce, "a", "UA", 600, 5000), Err(VerifyError::Expired));
        // Lowering the difficulty in the string breaks the signature.
        let easy = ch.replacen(".8.", ".1.", 1);
        assert_eq!(c.verify(&easy, "0", "a", "UA", 600, 1001), Err(VerifyError::BadSignature));
        assert_eq!(c.verify(&ch, "abc", "a", "UA", 600, 1001), Err(VerifyError::Malformed));
        let wrong = (0u64..).map(|n| n.to_string()).find(|n| !pow_ok(&ch, n, 8)).unwrap();
        assert_eq!(c.verify(&ch, &wrong, "a", "UA", 600, 1001), Err(VerifyError::WrongAnswer));
    }

    #[test]
    fn pass_cookie() {
        let c = Challenger::new([7; 32]);
        let p = c.issue_pass("net", 2000);
        assert!(c.verify_pass(&p, "net", 1999));
        assert!(!c.verify_pass(&p, "net", 2000));
        assert!(!c.verify_pass(&p, "other", 1999));
        assert!(!c.verify_pass(&p.replace("2000", "9000"), "net", 1999));
        assert!(!Challenger::new([8; 32]).verify_pass(&p, "net", 1999));
        assert!(!c.verify_pass("garbage", "net", 1));
    }

    #[test]
    fn zero_bits() {
        assert_eq!(leading_zero_bits(&[0, 0, 0x10, 0xff]), 19);
        assert_eq!(leading_zero_bits(&[0xff]), 0);
    }
}
