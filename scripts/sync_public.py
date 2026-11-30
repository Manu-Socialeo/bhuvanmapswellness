#!/usr/bin/env python3
"""
scripts/sync_public.py
Automated Dual-File & Component Synchronization & Integrity Verification
Enforces the Non-Negotiable Rule from AGENTS.md:
Root and public/ counterparts MUST ALWAYS REMAIN 100% BYTE-IDENTICAL.
"""

import os
import hashlib
import sys
import shutil

PAIRS = [
    ("index.html", "public/index.html"),
    ("_headers", "public/_headers"),
    ("sitemap.xml", "public/sitemap.xml"),
    ("robots.txt", "public/robots.txt"),
]

COMPONENT_DIRS = [
    ("js", "public/js"),
    ("js/components", "public/js/components")
]

def get_sha256(path):
    if not os.path.exists(path):
        return None
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()

def sync():
    print("=" * 65)
    print("RUNNING AUTOMATED DUAL-FILE & COMPONENT SYNCHRONIZATION")
    print("=" * 65)
    
    all_ok = True

    # 1. Sync Component Directories
    for root_dir, pub_dir in COMPONENT_DIRS:
        os.makedirs(root_dir, exist_ok=True)
        os.makedirs(pub_dir, exist_ok=True)
        
        all_files = set(os.listdir(root_dir)).union(set(os.listdir(pub_dir)))
        for f in all_files:
            rf = os.path.join(root_dir, f)
            pf = os.path.join(pub_dir, f)
            if (os.path.exists(rf) and os.path.isdir(rf)) or (os.path.exists(pf) and os.path.isdir(pf)):
                continue
            r_hash = get_sha256(rf)
            p_hash = get_sha256(pf)

            if r_hash == p_hash and r_hash is not None:
                print(f"  ✓ COMPONENT IN SYNC: {rf} == {pf}")
                continue

            r_mtime = os.path.getmtime(rf) if os.path.exists(rf) else 0
            p_mtime = os.path.getmtime(pf) if os.path.exists(pf) else 0

            if r_mtime >= p_mtime:
                shutil.copyfile(rf, pf)
                print(f"  -> SYNCED COMPONENT: {rf} (newer) -> {pf}")
            else:
                shutil.copyfile(pf, rf)
                print(f"  -> SYNCED COMPONENT: {pf} (newer) -> {rf}")

    # 2. Sync Core Dual-Files
    for root_file, public_file in PAIRS:
        if not os.path.exists(root_file) and not os.path.exists(public_file):
            print(f"  [ERROR] Neither {root_file} nor {public_file} exists!")
            all_ok = False
            continue

        root_hash = get_sha256(root_file)
        public_hash = get_sha256(public_file)

        if root_hash == public_hash and root_hash is not None:
            print(f"  ✓ IN SYNC: {root_file} == {public_file} ({root_hash[:12]}...)")
            continue

        root_mtime = os.path.getmtime(root_file) if os.path.exists(root_file) else 0
        pub_mtime = os.path.getmtime(public_file) if os.path.exists(public_file) else 0

        if root_mtime >= pub_mtime:
            source, dest = root_file, public_file
            print(f"  -> SYNCING: {root_file} (newer) -> {public_file}")
        else:
            source, dest = public_file, root_file
            print(f"  -> SYNCING: {public_file} (newer) -> {root_file}")

        with open(source, "rb") as src, open(dest, "wb") as dst:
            dst.write(src.read())

        new_root_hash = get_sha256(root_file)
        new_pub_hash = get_sha256(public_file)

        if new_root_hash == new_pub_hash:
            print(f"  ✓ VERIFIED: {root_file} == {public_file} ({new_root_hash[:12]}...)")
        else:
            print(f"  ✗ FAILED: Hashes still differ for {root_file} and {public_file}!")
            all_ok = False

    print("=" * 65)
    if all_ok:
        print("ALL DUAL-FILES & COMPONENTS ARE 100% BYTE-IDENTICAL AND SYNCHRONIZED.")
        return 0
    else:
        print("SYNCHRONIZATION ERROR OCCURRED.")
        return 1

if __name__ == "__main__":
    sys.exit(sync())
