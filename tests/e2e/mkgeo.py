#!/usr/bin/env python3
"""Writes a small DB-IP style country file (gzip CSV) for the e2e test."""
import gzip,sys
rows=[]
for i in range(1,224):
    rows.append(f"{i}.0.0.0,{i}.255.255.255,{'BR' if i==203 else 'US'}")
rows.append("2001:db8::,2001:db8:ffff:ffff:ffff:ffff:ffff:ffff,DE")
data=("\n".join(rows)+"\n")*6
open(sys.argv[1],"wb").write(gzip.compress(data.encode()))
