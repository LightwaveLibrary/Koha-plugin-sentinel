#!/usr/bin/env python3
"""Writes small network and region tables for the dashboard demo."""
import os, subprocess, sys, tempfile
bin_, out = sys.argv[1], sys.argv[2]
tmp = tempfile.mkdtemp()
filler = [f"10.{i // 256}.{i % 256}.0,10.{i // 256}.{i % 256}.255" for i in range(600)]
asn = [f"{r},7922,Filler" for r in filler] + ["45.0.0.0,45.255.255.255,16509,Amazon", "47.0.0.0,47.255.255.255,14061,DigitalOcean"]
city = [f"{r},NA,US,Filler,Town,0,0" for r in filler] + [
    "198.51.100.0,198.51.100.127,NA,US,Texas,Austin,0,0", "198.51.100.128,198.51.100.255,NA,US,Ohio,Columbus,0,0",
    "203.0.113.0,203.0.113.255,NA,US,California,Fresno,0,0"]
for kind, rows in (("asn", asn), ("city", city)):
    src = os.path.join(tmp, kind + ".csv")
    open(src, "w").write("\n".join(rows) + "\n")
    subprocess.check_call([bin_, "geo-build", "--kind", kind, "--input", src, "--output", os.path.join(out, kind + ".bin")], stdout=subprocess.DEVNULL)
