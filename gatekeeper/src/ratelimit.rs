//! Token-bucket rate limiting, keyed by (limit, client IP or subnet).

use dashmap::DashMap;
use std::net::IpAddr;

#[derive(Debug, Clone, Copy)]
pub struct LimitSpec {
    /// Tokens added per millisecond.
    pub refill_per_ms: f64,
    /// Bucket size.
    pub capacity: f64,
}

impl LimitSpec {
    pub fn new(requests: u32, per_secs: u32, burst: u32) -> Self {
        let per_ms = requests.max(1) as f64 / (per_secs.max(1) as f64 * 1000.0);
        // Capacity: the burst allowance, or at least one request.
        let capacity = (burst as f64).max(1.0);
        Self { refill_per_ms: per_ms, capacity }
    }
    pub fn scaled(self, mult: u32) -> Self {
        let m = mult.max(1) as f64;
        Self { refill_per_ms: self.refill_per_ms * m, capacity: self.capacity * m }
    }
}

#[derive(Debug, Clone, Copy)]
struct Bucket {
    tokens: f64,
    last_ms: u64,
}

pub struct RateLimiter {
    buckets: DashMap<(u16, IpAddr), Bucket, ahash_like::Build>,
    max_entries: usize,
}

impl Default for RateLimiter {
    fn default() -> Self {
        Self::new(500_000)
    }
}

impl RateLimiter {
    pub fn new(max_entries: usize) -> Self {
        Self { buckets: DashMap::with_hasher(ahash_like::Build::default()), max_entries }
    }

    /// Takes one token. Returns false when the client is over the limit.
    pub fn check(&self, limit_id: u16, key: IpAddr, spec: LimitSpec, now_ms: u64) -> bool {
        let mut entry = self
            .buckets
            .entry((limit_id, key))
            .or_insert(Bucket { tokens: spec.capacity, last_ms: now_ms });
        let b = entry.value_mut();
        let elapsed = now_ms.saturating_sub(b.last_ms) as f64;
        b.tokens = (b.tokens + elapsed * spec.refill_per_ms).min(spec.capacity);
        b.last_ms = now_ms;
        if b.tokens >= 1.0 {
            b.tokens -= 1.0;
            true
        } else {
            false
        }
    }

    /// Drops buckets idle for `idle_ms`; if still too big, drops everything
    /// (an attacker cycling addresses should not grow memory without bound).
    pub fn prune(&self, now_ms: u64, idle_ms: u64) {
        self.buckets.retain(|_, b| now_ms.saturating_sub(b.last_ms) < idle_ms);
        if self.buckets.len() > self.max_entries {
            self.buckets.clear();
        }
    }

    pub fn len(&self) -> usize {
        self.buckets.len()
    }
}

/// A fast, DoS-resistant-enough hasher seeded per process (FxHash-style mix
/// with a random seed), avoiding SipHash cost on the hot path.
pub mod ahash_like {
    use std::hash::{BuildHasher, Hasher};

    #[derive(Clone)]
    pub struct Build(u64);
    impl Default for Build {
        fn default() -> Self {
            let mut b = [0u8; 8];
            let _ = getrandom::fill(&mut b);
            Build(u64::from_le_bytes(b) | 1)
        }
    }
    impl BuildHasher for Build {
        type Hasher = H;
        fn build_hasher(&self) -> H {
            H(self.0)
        }
    }
    pub struct H(u64);
    impl Hasher for H {
        #[inline]
        fn write(&mut self, bytes: &[u8]) {
            for chunk in bytes.chunks(8) {
                let mut buf = [0u8; 8];
                buf[..chunk.len()].copy_from_slice(chunk);
                self.0 = (self.0.rotate_left(5) ^ u64::from_le_bytes(buf))
                    .wrapping_mul(0x9E37_79B9_7F4A_7C15);
            }
        }
        #[inline]
        fn finish(&self) -> u64 {
            let mut x = self.0;
            x ^= x >> 32;
            x = x.wrapping_mul(0xD6E8_FEB8_6659_FD93);
            x ^ (x >> 32)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn burst_then_refill() {
        let rl = RateLimiter::new(1000);
        let spec = LimitSpec::new(60, 60, 5); // 1/s, burst 5
        let ip: IpAddr = "203.0.113.1".parse().unwrap();
        let t0 = 1_000_000;
        for _ in 0..5 {
            assert!(rl.check(0, ip, spec, t0));
        }
        assert!(!rl.check(0, ip, spec, t0));
        assert!(rl.check(0, ip, spec, t0 + 1000));
        assert!(!rl.check(0, ip, spec, t0 + 1000));
        // Other clients and other limits are independent.
        assert!(rl.check(0, "203.0.113.2".parse().unwrap(), spec, t0));
        assert!(rl.check(1, ip, spec, t0));
    }

    #[test]
    fn prune_idle() {
        let rl = RateLimiter::new(1000);
        let spec = LimitSpec::new(1, 1, 1);
        rl.check(0, "10.0.0.1".parse().unwrap(), spec, 0);
        rl.prune(100_000, 60_000);
        assert_eq!(rl.len(), 0);
    }
}
