//! Proof-of-work solver for Koha Sentinel.
//!
//! Finds a decimal nonce such that `SHA-256(prefix ++ nonce)` starts with a
//! given number of zero bits, where `prefix` is the challenge string followed
//! by ":". Built for `wasm32-unknown-unknown` with no imports, so the browser
//! can instantiate it with an empty import object.
#![cfg_attr(target_arch = "wasm32", no_std)]

use sha2::{Digest, Sha256};

#[cfg(target_arch = "wasm32")]
#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

const BUF_LEN: usize = 512;
static mut BUF: [u8; BUF_LEN] = [0; BUF_LEN];

/// Address of the input buffer; JavaScript writes the prefix bytes here.
#[unsafe(no_mangle)]
pub extern "C" fn buf() -> *mut u8 {
    &raw mut BUF as *mut u8
}

#[unsafe(no_mangle)]
pub extern "C" fn buf_len() -> u32 {
    BUF_LEN as u32
}

/// Tries `iters` nonces: `start`, `start + stride`, `start + 2*stride`, ...
/// Returns the winning nonce, or -1 when none of them works.
/// `start` and the result travel as f64 (exact up to 2^53).
#[unsafe(no_mangle)]
pub extern "C" fn solve(len: u32, bits: u32, start: f64, stride: u32, iters: u32) -> f64 {
    let len = (len as usize).min(BUF_LEN);
    // SAFETY: wasm is single-threaded per instance; each worker has its own.
    let prefix = unsafe { core::slice::from_raw_parts(&raw const BUF as *const u8, len) };
    match search(prefix, bits, start as u64, stride.max(1) as u64, iters) {
        Some(n) => n as f64,
        None => -1.0,
    }
}

pub fn search(prefix: &[u8], bits: u32, start: u64, stride: u64, iters: u32) -> Option<u64> {
    let mut base = Sha256::new();
    base.update(prefix);
    let mut nonce = start;
    let mut digits = [0u8; 20];
    for _ in 0..iters {
        let d = fmt_u64(nonce, &mut digits);
        let mut h = base.clone();
        h.update(d);
        if leading_zero_bits(&h.finalize()) >= bits {
            return Some(nonce);
        }
        nonce = nonce.wrapping_add(stride);
    }
    None
}

#[inline]
fn fmt_u64(mut n: u64, out: &mut [u8; 20]) -> &[u8] {
    let mut i = 20;
    loop {
        i -= 1;
        out[i] = b'0' + (n % 10) as u8;
        n /= 10;
        if n == 0 {
            break;
        }
    }
    &out[i..]
}

#[inline]
fn leading_zero_bits(hash: &[u8]) -> u32 {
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_valid_nonce() {
        let prefix = b"c1.1000.12.abc.mac:";
        let n = search(prefix, 12, 0, 1, 1_000_000).expect("solution");
        let mut h = Sha256::new();
        h.update(prefix);
        h.update(n.to_string().as_bytes());
        assert!(leading_zero_bits(&h.finalize()) >= 12);
        // Striding from an offset only yields nonces in that residue class.
        let m = search(prefix, 8, 3, 4, 1_000_000).unwrap();
        assert_eq!(m % 4, 3);
    }

    #[test]
    fn formats() {
        let mut b = [0u8; 20];
        assert_eq!(fmt_u64(0, &mut b), b"0");
        assert_eq!(fmt_u64(18446744073709551615, &mut b), b"18446744073709551615");
    }
}
