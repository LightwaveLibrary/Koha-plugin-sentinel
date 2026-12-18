#!/usr/bin/env python3
"""Draws the Koha Sentinel mascot (an original hedgehog character) as SVG.

Slim build, three-quarter view facing right."""
import math, sys

DARK, TEAL, MID = "#123a33", "#1d6f5c", "#2a8a73"
CREAM, CREAM_SH = "#f7ecd6", "#e9d8b8"
AMBER, AMBER_D = "#e9a23b", "#b97514"
INK, PINK = "#14211f", "#e7a48f"

def spikes(cx, cy, rx, ry, a0, a1, n, depth, lean=0.0):
    """Zig-zag outline between angles a0..a1 (degrees; 0 = right, 90 = down, 270 = up)."""
    pts = []
    for i in range(n * 2 + 1):
        a = math.radians(a0 + (a1 - a0) * i / (n * 2))
        tip = i % 2 == 1
        k = 1 + (depth if tip else 0)
        aa = a + (math.radians(lean) if tip else 0)
        pts.append((cx + rx * k * math.cos(aa), cy + ry * k * math.sin(aa)))
    return pts

def poly(pts):
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + " Z"

out = []
A = out.append
A('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" role="img" aria-labelledby="t"><title id="t">The Koha Sentinel, a sly hedgehog with an S emblem on his chest</title>')
A(f'<ellipse cx="205" cy="478" rx="92" ry="10" fill="{INK}" opacity=".12"/>')

# Back quills run down his back (the left of the picture), swept backwards.
A(f'<path d="{poly(spikes(198, 236, 92, 158, 128, 292, 12, 0.30, -9))}" fill="{DARK}"/>')
A(f'<path d="{poly(spikes(202, 238, 78, 142, 132, 288, 10, 0.24, -7))}" fill="{TEAL}"/>')

# Scarf tails, blown back.
A(f'<path d="M170,268 C132,258 104,276 76,262 C90,286 84,300 66,314 C104,320 138,304 176,292 Z" fill="{AMBER_D}"/>')
A(f'<path d="M172,262 C136,246 112,258 84,240 C94,264 90,280 72,292 C110,300 142,286 178,284 Z" fill="{AMBER}"/>')

# Far arm (behind the body), hand raised to the chin.
A(f'<path d="M236,300 C262,304 282,286 286,258" stroke="{DARK}" stroke-width="20" stroke-linecap="round" fill="none"/>')

# Legs and boots, toes pointing right. Far leg first.
A(f'<path d="M222,388 L228,446" stroke="{DARK}" stroke-width="20" stroke-linecap="round"/>')
A(f'<path d="M210,452 C210,438 228,432 246,436 C264,440 276,452 274,464 C254,470 226,470 210,464 Z" fill="{DARK}"/>')
A(f'<path d="M214,440 C222,432 240,432 250,438 L246,448 C236,444 224,444 214,450 Z" fill="{AMBER_D}"/>')
A(f'<path d="M186,390 L180,448" stroke="{TEAL}" stroke-width="22" stroke-linecap="round"/>')
A(f'<path d="M160,456 C160,440 180,434 200,438 C220,442 234,456 232,470 C210,476 178,476 160,470 Z" fill="{INK}"/>')
A(f'<path d="M164,444 C174,434 194,434 206,440 L202,452 C190,448 176,448 164,454 Z" fill="{AMBER}"/>')

# Slim torso, leaning forward a touch; belly turned towards the right.
A(f'<path d="M204,262 C240,262 256,296 252,340 C250,376 236,402 206,404 C176,406 160,380 160,344 C160,300 172,262 204,262 Z" fill="{TEAL}"/>')
A(f'<path d="M216,280 C240,282 250,308 246,342 C244,372 232,392 212,394 C194,394 186,372 186,344 C186,310 196,280 216,280 Z" fill="{CREAM}"/>')

# Chest emblem: shield with an S, turned with the body.
A(f'<g transform="translate(219,334) skewY(-4)"><path d="M0,-36 L24,-27 C24,2 15,22 0,31 C-15,22 -24,2 -24,-27 Z" fill="{AMBER}" stroke="{AMBER_D}" stroke-width="3.5" stroke-linejoin="round"/>'
  f'<path d="M10,-15 C7,-22 -11,-22 -11,-12 C-11,-2 11,-5 11,6 C11,17 -9,16 -12,9" stroke="{DARK}" stroke-width="6.5" stroke-linecap="round" fill="none"/></g>')

# Near arm: hand on hip.
A(f'<path d="M176,292 C150,304 144,332 158,352" stroke="{DARK}" stroke-width="27" stroke-linecap="round" fill="none"/>')
A(f'<path d="M176,292 C150,304 144,332 158,352" stroke="{TEAL}" stroke-width="21" stroke-linecap="round" fill="none"/>')
A(f'<path d="M176,292 C150,304 144,332 158,352" stroke="{MID}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5" transform="translate(-6,-2)"/>')
A(f'<circle cx="162" cy="356" r="14" fill="{CREAM}"/>')

# Scarf around the neck.
A(f'<path d="M162,254 C186,276 236,278 262,256 C264,272 256,286 242,290 C218,298 190,296 172,288 C162,282 158,268 162,254 Z" fill="{AMBER}"/>')
A(f'<path d="M172,272 C196,286 230,286 252,272" stroke="{AMBER_D}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>')

# Far ear peeks over the head; near ear sits in front of the crown.
A(f'<g transform="translate(262,92) rotate(22)"><ellipse rx="15" ry="20" fill="{DARK}"/></g>')
A(f'<path d="{poly(spikes(208, 168, 88, 86, 150, 300, 8, 0.30, -10))}" fill="{MID}"/>')
A(f'<g transform="translate(160,104) rotate(-28)"><ellipse rx="21" ry="26" fill="{TEAL}"/><ellipse cx="2" cy="4" rx="11" ry="15" fill="{PINK}"/></g>')

# Head, then the face: turned right, with the muzzle pushing out past the head.
A(f'<ellipse cx="212" cy="172" rx="90" ry="82" fill="{TEAL}"/>')
A(f'<path d="M214,122 C236,104 280,112 296,150 C300,162 302,172 306,180 C322,186 334,196 332,208 C330,222 312,228 298,232 C286,252 262,264 236,264 C196,264 166,236 164,196 C162,158 186,128 214,122 Z" fill="{CREAM}"/>')
A(f'<path d="M176,226 C196,256 258,262 292,236 C280,256 258,266 236,266 C208,266 186,250 176,226 Z" fill="{CREAM_SH}"/>')

# Eyes: the near one larger, both half-closed and glancing forward.
A(f'<ellipse cx="226" cy="170" rx="24" ry="27" fill="#fff" stroke="{INK}" stroke-width="3"/>')
A(f'<circle cx="236" cy="176" r="12" fill="{INK}"/><circle cx="240" cy="171" r="3.6" fill="#fff"/>')
A(f'<ellipse cx="278" cy="168" rx="15" ry="23" fill="#fff" stroke="{INK}" stroke-width="3"/>')
A(f'<circle cx="284" cy="174" r="9" fill="{INK}"/><circle cx="287" cy="170" r="2.8" fill="#fff"/>')
A(f'<path d="M199,168 C201,138 251,138 253,168 C240,154 212,154 199,168 Z" fill="{CREAM}" stroke="{CREAM}" stroke-width="5"/>')
A(f'<path d="M200,168 C213,154 240,154 252,168" stroke="{INK}" stroke-width="5" fill="none" stroke-linecap="round"/>')
A(f'<path d="M261,162 C263,138 293,136 295,158 C286,148 270,150 261,162 Z" fill="{CREAM}" stroke="{CREAM}" stroke-width="5"/>')
A(f'<path d="M262,162 C270,150 286,148 294,158" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>')
# Brows: near one low and level, far one cocked.
A(f'<path d="M196,148 C212,138 236,140 254,152" stroke="{DARK}" stroke-width="7.5" fill="none" stroke-linecap="round"/>')
A(f'<path d="M264,136 C276,122 290,122 300,132" stroke="{DARK}" stroke-width="7" fill="none" stroke-linecap="round"/>')

# Nose at the tip of the muzzle, and a one-sided smirk.
A(f'<path d="M318,190 C328,188 338,196 336,206 C334,214 320,214 314,206 C310,200 312,192 318,190 Z" fill="{INK}"/><ellipse cx="324" cy="196" rx="4" ry="2.2" fill="#fff" opacity=".6"/>')
A(f'<path d="M238,238 C258,246 284,242 304,228" stroke="{INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>')
A(f'<path d="M236,230 C232,234 232,240 236,246" stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>')
A(f'<ellipse cx="204" cy="212" rx="12" ry="7" fill="{PINK}" opacity=".45"/>')

# Far hand at the chin, one finger up: thinking it over.
A(f'<circle cx="288" cy="256" r="13" fill="{CREAM}"/>')
A(f'<path d="M290,248 C294,242 298,238 304,236" stroke="{CREAM}" stroke-width="8" stroke-linecap="round" fill="none"/>')
A(f'<path d="M278,262 C284,268 294,268 300,260" stroke="{CREAM_SH}" stroke-width="2.5" stroke-linecap="round" fill="none"/>')
A('</svg>')
open(sys.argv[1] if len(sys.argv) > 1 else "sentinel-mascot.svg", "w").write("\n".join(out) + "\n")
