#!/usr/bin/env python3
"""
pack_dir.py - pack a whole directory (files, subfolders, empty folders, binary
files, everything) into ONE self-extracting text file.

    python pack_dir.py <directory> [-o output.txt]

The output text file starts with the Python unpacker code, followed by the
compressed + base64-encoded contents of the directory (stored as Python
comments, so the whole .txt file is itself a valid Python script).

Anyone who has the text file can restore the directory with:

    python output.txt [destination_folder]        (extract)
    python output.txt --list                      (just list the contents)
"""

import argparse
import base64
import json
import os
import sys
import zlib

MARKER = "#=====PACKED-DATA-BELOW====="
LINE_WIDTH = 76  # base64 characters per line

# --------------------------------------------------------------------------
# The code below is copied verbatim to the top of every packed text file.
# --------------------------------------------------------------------------
UNPACKER_CODE = r'''#!/usr/bin/env python3
# ============================================================================
# SELF-EXTRACTING ARCHIVE
#
# This text file contains a whole directory (all files and subfolders).
# The Python code you are reading is the "decrypter": it restores everything.
#
# HOW TO UNPACK (needs Python 3.6+, nothing else to install):
#
#     python THIS_FILE.txt                 -> extracts into ./unpacked
#     python THIS_FILE.txt my_folder       -> extracts into ./my_folder
#     python THIS_FILE.txt --list          -> only lists what is inside
#
# Everything after the line "#=====PACKED-DATA-BELOW=====" is the data
# (zlib-compressed, base64-encoded). Do not edit it.
# ============================================================================
import base64
import json
import os
import sys
import time
import zlib

MARKER = "#=====PACKED-DATA-BELOW====="


def safe_join(root, rel):
    # refuse absolute paths and ".." so a bad archive cannot write outside root
    parts = [p for p in rel.replace("\\", "/").split("/") if p not in ("", ".")]
    if os.path.isabs(rel) or ".." in parts or (parts and ":" in parts[0]):
        raise ValueError("unsafe path in archive: " + repr(rel))
    return os.path.join(root, *parts)


def main():
    args = sys.argv[1:]
    list_only = "--list" in args
    args = [a for a in args if a != "--list"]
    dest = args[0] if args else "unpacked"

    with open(os.path.abspath(__file__), "r", encoding="ascii") as f:
        lines = f.read().splitlines()
    try:
        start = lines.index(MARKER) + 1
    except ValueError:
        sys.exit("error: data section not found (file damaged?)")

    root = os.path.abspath(dest)
    n_files = n_dirs = 0
    i = start
    while i < len(lines):
        line = lines[i].rstrip()
        i += 1
        if line.startswith("#D "):
            rel = json.loads(line[3:])
            n_dirs += 1
            if list_only:
                print(rel + "/")
            else:
                os.makedirs(safe_join(root, rel), exist_ok=True)
        elif line.startswith("#F "):
            rel, mtime, crc, size = json.loads(line[3:])
            chunks = []
            while i < len(lines) and lines[i].rstrip() != "#END":
                chunks.append(lines[i].strip()[2:])  # drop the leading "#|"
                i += 1
            i += 1  # skip #END
            n_files += 1
            if list_only:
                print("%s  (%d bytes)" % (rel, size))
                continue
            data = zlib.decompress(base64.b64decode("".join(chunks)))
            if len(data) != size or (zlib.crc32(data) & 0xFFFFFFFF) != crc:
                sys.exit("error: checksum mismatch for " + rel)
            path = safe_join(root, rel)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "wb") as out:
                out.write(data)
            os.utime(path, (time.time(), mtime))

    if list_only:
        print("\n%d files, %d empty folders" % (n_files, n_dirs))
    else:
        print("Extracted %d files (+%d empty folders) into %s" % (n_files, n_dirs, root))


if __name__ == "__main__":
    main()
'''
# --------------------------------------------------------------------------


def collect(root, skip_abs):
    """Return (dirs, files) as relative posix paths. Symlinks are skipped."""
    dirs, files = [], []
    for cur, dnames, fnames in os.walk(root):
        dnames.sort()
        fnames.sort()
        keep = []
        for d in dnames:
            full = os.path.join(cur, d)
            if os.path.islink(full):
                print("skipping symlink: " + full, file=sys.stderr)
                continue
            keep.append(d)
        dnames[:] = keep
        rel_cur = os.path.relpath(cur, root)
        if not fnames and not dnames and rel_cur != ".":
            dirs.append(rel_cur.replace(os.sep, "/"))  # empty folder
        for fn in fnames:
            full = os.path.join(cur, fn)
            if os.path.abspath(full) == skip_abs:
                continue
            if os.path.islink(full):
                print("skipping symlink: " + full, file=sys.stderr)
                continue
            files.append(os.path.relpath(full, root).replace(os.sep, "/"))
    return dirs, files


def pack(directory, output):
    root = os.path.abspath(directory)
    if not os.path.isdir(root):
        sys.exit("error: not a directory: " + directory)
    out_abs = os.path.abspath(output)
    dirs, files = collect(root, out_abs)

    with open(out_abs, "w", encoding="ascii", newline="\n") as out:
        out.write(UNPACKER_CODE.rstrip("\n") + "\n\n")
        out.write(MARKER + "\n")
        for rel in dirs:
            out.write("#D " + json.dumps(rel) + "\n")
        for n, rel in enumerate(files, 1):
            path = os.path.join(root, *rel.split("/"))
            with open(path, "rb") as f:
                data = f.read()
            meta = [rel, os.path.getmtime(path), zlib.crc32(data) & 0xFFFFFFFF, len(data)]
            out.write("#F " + json.dumps(meta) + "\n")
            b64 = base64.b64encode(zlib.compress(data, 9)).decode("ascii")
            for k in range(0, len(b64), LINE_WIDTH):
                out.write("#|" + b64[k:k + LINE_WIDTH] + "\n")
            out.write("#END\n")
            print("[%d/%d] %s" % (n, len(files), rel))

    print("\nPacked %d files (+%d empty folders) into %s (%d bytes)"
          % (len(files), len(dirs), out_abs, os.path.getsize(out_abs)))
    print("Unpack with:  python %s [destination_folder]" % os.path.basename(out_abs))


def main():
    ap = argparse.ArgumentParser(description="Pack a directory into one self-extracting text file.")
    ap.add_argument("directory", help="directory to pack")
    ap.add_argument("-o", "--output", help="output .txt file (default: <directory name>_packed.txt)")
    a = ap.parse_args()
    output = a.output or (os.path.basename(os.path.abspath(a.directory)) + "_packed.txt")
    pack(a.directory, output)


if __name__ == "__main__":
    main()
