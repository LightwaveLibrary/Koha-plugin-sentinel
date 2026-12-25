//! Recognizes attempts to log in to the catalog, so they can be limited.
//! Koha takes a login on any of its pages, so the page's name is not enough:
//! what tells is a user name and a password among the submitted fields.

use crate::proxy::{Body, BoxError};
use crate::util::url_decode;
use bytes::Bytes;
use http_body_util::BodyExt;
use hyper::body::{Body as HttpBody, Frame, SizeHint};
use std::pin::Pin;
use std::task::{Context, Poll};

/// How much of a submitted form is looked at. No login form comes close.
const MAX_LOOK: usize = 64 * 1024;

/// The fields' names, now and in older versions of Koha.
const USER: [&str; 2] = ["login_userid", "userid"];
const PASSWORD: [&str; 2] = ["login_password", "password"];

/// True when these URL-encoded fields hold a user name and a password.
pub fn in_fields(fields: &str) -> bool {
    let (mut user, mut password) = (false, false);
    for kv in fields.split(['&', ';']) {
        let name = url_decode(kv.split('=').next().unwrap_or(""));
        user |= USER.contains(&name.as_str());
        password |= PASSWORD.contains(&name.as_str());
    }
    user && password
}

/// The same for a form sent in parts (multipart/form-data).
fn in_parts(body: &str) -> bool {
    let has = |names: &[&str]| names.iter().any(|n| body.contains(&format!("name=\"{n}\"")) || body.contains(&format!("name={n}\r")) || body.contains(&format!("name={n};")));
    has(&USER) && has(&PASSWORD)
}

/// Reads the start of a submitted form and hands the body back whole. A form
/// too long to look through counts as an attempt, or padding would hide one.
pub async fn look(mut body: Body) -> Result<(bool, Body), BoxError> {
    let mut seen = Vec::new();
    while seen.len() <= MAX_LOOK {
        let Some(frame) = body.frame().await else {
            let text = String::from_utf8_lossy(&seen);
            let attempt = in_fields(&text) || in_parts(&text);
            return Ok((attempt, crate::proxy::full(seen)));
        };
        if let Ok(data) = frame?.into_data() {
            seen.extend_from_slice(&data);
        }
    }
    Ok((true, resume(seen, body)))
}

/// Puts what was already read back in front of the rest.
pub fn resume(start: Vec<u8>, rest: Body) -> Body {
    Resumed { start: Some(start.into()), rest }.boxed()
}

/// A body whose first part was already read.
struct Resumed {
    start: Option<Bytes>,
    rest: Body,
}

impl HttpBody for Resumed {
    type Data = Bytes;
    type Error = BoxError;
    fn poll_frame(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Option<Result<Frame<Bytes>, BoxError>>> {
        match self.start.take() {
            Some(b) => Poll::Ready(Some(Ok(Frame::data(b)))),
            None => Pin::new(&mut self.rest).poll_frame(cx),
        }
    }
    fn is_end_stream(&self) -> bool {
        self.start.is_none() && self.rest.is_end_stream()
    }
    fn size_hint(&self) -> SizeHint {
        let n = self.start.as_ref().map_or(0, |b| b.len() as u64);
        let rest = self.rest.size_hint();
        let mut h = SizeHint::new();
        h.set_lower(rest.lower() + n);
        if let Some(u) = rest.upper() {
            h.set_upper(u + n);
        }
        h
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn login_fields_are_recognized() {
        assert!(in_fields("op=cud-login&login_userid=ann&login_password=x"));
        assert!(in_fields("userid=ann&password=x"));
        assert!(in_fields("login%5Fuserid=ann&%6Cogin_password=x"));
        // Registering, changing a password, or only naming oneself is not a login.
        assert!(!in_fields("borrower_userid=ann&borrower_password=x"));
        assert!(!in_fields("userid=ann"));
        assert!(!in_fields("q=userid+password"));
        assert!(!in_fields(""));
        assert!(in_parts("--b\r\nContent-Disposition: form-data; name=\"login_userid\"\r\n\r\nann\r\n--b\r\nContent-Disposition: form-data; name=\"login_password\"\r\n\r\nx\r\n--b--"));
    }

    #[tokio::test]
    async fn the_form_is_handed_back_whole() {
        for (text, attempt) in [("a=1&b=2".to_string(), false), ("login_userid=a&login_password=b".to_string(), true), ("x".repeat(MAX_LOOK * 2), true)] {
            // Sent in small pieces, the way a slow browser would.
            let frames: Vec<Result<Frame<Bytes>, BoxError>> = text.as_bytes().chunks(5000).map(|c| Ok(Frame::data(Bytes::copy_from_slice(c)))).collect();
            let body = Pieces(frames.into()).boxed();
            let (got, back) = look(body).await.unwrap();
            assert_eq!(got, attempt);
            assert_eq!(back.collect().await.unwrap().to_bytes(), text.as_bytes());
        }
    }

    struct Pieces(std::collections::VecDeque<Result<Frame<Bytes>, BoxError>>);
    impl HttpBody for Pieces {
        type Data = Bytes;
        type Error = BoxError;
        fn poll_frame(mut self: Pin<&mut Self>, _: &mut Context<'_>) -> Poll<Option<Result<Frame<Bytes>, BoxError>>> {
            Poll::Ready(self.0.pop_front())
        }
    }
}
