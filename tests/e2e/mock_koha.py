#!/usr/bin/env python3
"""Stand-in for Koha's Plack server on a unix socket. Echoes what it received."""
import json, os, socketserver, sys
from http.server import BaseHTTPRequestHandler

class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def address_string(self): return "unix"
    def do_GET(self):
        if self.path.startswith("/opac/redirect"):
            self.send_response(302)
            self.send_header("Location", "http://localhost/opac/opac-user.pl")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        if self.path.startswith("/opac/opac-form.pl"):
            body = ("<!DOCTYPE html><title>Form</title><form method=post action='/cgi-bin/koha/opac-suggestions.pl'>"
                    "<input name=title><textarea name=note></textarea><button name=submit value=go>Send</button></form>").encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path.startswith("/opac/opac-html.pl"):
            body = b"<!DOCTYPE html><html><head><title>Koha</title></head><body><p>Record</p></body></html>"
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        body = json.dumps({"path": self.path, "method": self.command, "headers": dict(self.headers)}).encode()
        missing = self.path.startswith("/cgi-bin/koha/errors/404.pl") or "biblionumber=999999" in self.path or "nothere" in self.path
        self.send_response(404 if missing else 200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0))
        data = self.rfile.read(n)
        body = json.dumps({"path": self.path, "method": "POST", "body": data.decode()}).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

class S(socketserver.ThreadingMixIn, socketserver.UnixStreamServer):
    daemon_threads = True

path = sys.argv[1]
if os.path.exists(path): os.unlink(path)
S(path, H).serve_forever()
