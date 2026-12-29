#!/usr/bin/env python3
"""Draws the site icon (a prompt chevron and a green cursor on an ink tile) and writes
assets/favicon.svg, assets/favicon.ico (16, 32, 48 px), and assets/apple-touch-icon.png (180 px).
Standard library only. Run from the project root:  python tools/make_icons.py
"""
import math
import struct
import zlib
from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent / "assets"
INK, PAPER, GREEN = (23, 25, 27), (250, 250, 247), (143, 214, 163)
HALF = 1.7  # half of the stroke width, in 32-unit icon space
CHEVRON = [((9, 10), (16.5, 16)), ((16.5, 16), (9, 22))]
CURSOR = [((18.5, 23), (25, 23))]

SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#17191B"/>
  <path d="M9 10l7.5 6L9 22" fill="none" stroke="#FAFAF7" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18.5 23H25" fill="none" stroke="#8FD6A3" stroke-width="3.4" stroke-linecap="round"/>
</svg>
"""


def dist(px, py, a, b):
    ax, ay = a
    bx, by = b
    dx, dy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def render(size, ss=6):
    rows = []
    for y in range(size):
        row = bytearray([0])  # PNG filter type: none
        for x in range(size):
            acc = [0, 0, 0]
            for sy in range(ss):
                for sx in range(ss):
                    ux = (x + (sx + 0.5) / ss) * 32 / size
                    uy = (y + (sy + 0.5) / ss) * 32 / size
                    col = INK
                    if any(dist(ux, uy, a, b) <= HALF for a, b in CHEVRON):
                        col = PAPER
                    if any(dist(ux, uy, a, b) <= HALF for a, b in CURSOR):
                        col = GREEN
                    for i in range(3):
                        acc[i] += col[i]
            n = ss * ss
            row += bytes(round(c / n) for c in acc)
        rows.append(bytes(row))
    return b"".join(rows)


def png(size):
    def chunk(tag, data):
        body = tag + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)  # 8-bit RGB
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(render(size), 9)) + chunk(b"IEND", b"")


def ico(sizes):
    images = [png(s) for s in sizes]
    head = struct.pack("<HHH", 0, 1, len(sizes))
    offset = 6 + 16 * len(sizes)
    entries, blobs = b"", b""
    for s, data in zip(sizes, images):
        entries += struct.pack("<BBBBHHII", s if s < 256 else 0, s if s < 256 else 0, 0, 0, 1, 32, len(data), offset)
        blobs += data
        offset += len(data)
    return head + entries + blobs


if __name__ == "__main__":
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8", newline="\n")
    (ASSETS / "favicon.ico").write_bytes(ico([16, 32, 48]))
    (ASSETS / "apple-touch-icon.png").write_bytes(png(180))
    print("wrote favicon.svg, favicon.ico, apple-touch-icon.png in", ASSETS)
