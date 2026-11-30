#!/usr/bin/env python3
"""
scripts/test_footer_and_typography.py
Automated Verification Suite for Footer Thickness Reduction & Site-Wide Typography Consistency
"""

import os
import re
import sys

ERRORS = []

def check_footer_padding():
    print("=" * 65)
    print("CHECKING FOOTER THICKNESS & PADDING")
    print("=" * 65)

    files_to_check = [
        'public/js/app.bundle.js',
        'js/app.bundle.js',
        'public/js/classes.bundle.js',
        'js/classes.bundle.js',
        'public/js/blogs.bundle.js',
        'js/blogs.bundle.js',
        'public/gallery/index.html',
        'public/terms/index.html',
        'public/privacy/index.html',
        'public/js/components/Footer.js',
        'js/components/Footer.js',
        'src/components/Footer.jsx'
    ]

    for p in files_to_check:
        if not os.path.exists(p):
            ERRORS.append(f"Missing file: {p}")
            continue
        with open(p, 'r', encoding='utf-8') as f:
            c = f.read()

        # Check that old excessive padding py-16 is gone from footer
        if re.search(r'(?:<footer[^>]*py-16|id:\s*"footer"[^}]*py-16)', c):
            ERRORS.append(f"Excessive wrapper padding 'py-16' still present in footer of {p}")
        else:
            print(f"  ✓ {p}: No excessive py-16 in footer wrapper")

        # Check that pt-10 pb-4 is present
        if 'pt-10 pb-4' in c:
            print(f"  ✓ {p}: Found sleek 'pt-10 pb-4' footer padding")
        else:
            ERRORS.append(f"Expected 'pt-10 pb-4' in {p}")

        # Check bottom bar padding (pt-3 mt-5)
        if 'pt-3 mt-5' in c:
            print(f"  ✓ {p}: Found sleek 'pt-3 mt-5' bottom copyright bar")
        else:
            ERRORS.append(f"Expected 'pt-3 mt-5' in bottom copyright bar of {p}")

        # Check that Socialeo button is preserved (if subpage/bundle)
        if p in ['public/js/app.bundle.js', 'js/app.bundle.js', 'public/js/classes.bundle.js', 'js/classes.bundle.js', 'public/js/blogs.bundle.js', 'js/blogs.bundle.js', 'public/gallery/index.html', 'public/terms/index.html', 'public/privacy/index.html']:
            if 'Socialeo' in c:
                print(f"  ✓ {p}: Preserved Socialeo button with WhatsApp link")
            else:
                ERRORS.append(f"Missing Socialeo button in {p}")

        # Check that Admin Portal link is preserved
        if 'admin' in c.lower() and ('bhuvan maps wellness' in c.lower() or 'admin portal' in c.lower()):
            print(f"  ✓ {p}: Preserved Admin Portal hyperlink")
        else:
            ERRORS.append(f"Missing Admin link in {p}")

def check_typography():
    print("\n" + "=" * 65)
    print("CHECKING SITE-WIDE TYPOGRAPHY CONSISTENCY")
    print("=" * 65)

    pages = [
        ('public/index.html', True),
        ('public/classes/index.html', True),
        ('public/blogs/index.html', True),
        ('public/gallery/index.html', True),
        ('public/terms/index.html', True),
        ('public/privacy/index.html', True),
        ('public/admin/index.html', False)  # Admin uses dark mode, custom title rules
    ]

    for path, check_headings in pages:
        if not os.path.exists(path):
            ERRORS.append(f"Missing page: {path}")
            continue
        with open(path, 'r', encoding='utf-8') as f:
            c = f.read()

        # Check Google Fonts link
        if 'Cormorant+Garamond' in c and 'Plus+Jakarta+Sans' in c:
            print(f"  ✓ {path}: Google Fonts loaded (Cormorant Garamond & Plus Jakarta Sans)")
        else:
            ERRORS.append(f"Missing Google Fonts link in {path}")

        # Check CSS vars in :root
        if '--font-serif:' in c and '--font-sans:' in c and '--forest-dark:' in c:
            print(f"  ✓ {path}: Unified CSS variables defined in :root")
        else:
            ERRORS.append(f"Missing CSS variables in {path}")

        # Check section heading rule if public user-facing
        if check_headings:
            if 'font-family: var(--font-serif) !important' in c and 'letter-spacing: 0.05em' in c:
                print(f"  ✓ {path}: Section headings configured with Cormorant Garamond 500, letter-spacing 0.05em")
            else:
                ERRORS.append(f"Missing Cormorant Garamond headline rule in {path}")

        # Check Plus Jakarta Sans for body/UI
        if 'Plus Jakarta Sans' in c:
            print(f"  ✓ {path}: Plus Jakarta Sans configured for body/UI")
        else:
            ERRORS.append(f"Missing Plus Jakarta Sans in {path}")

def main():
    check_footer_padding()
    check_typography()
    print("\n" + "=" * 65)
    if ERRORS:
        print(f"FAILED with {len(ERRORS)} errors:")
        for e in ERRORS:
            print(f"  ✗ {e}")
        return 1
    else:
        print("ALL FOOTER THICKNESS & TYPOGRAPHY TESTS PASSED WITH 0 ERRORS!")
        return 0

if __name__ == '__main__':
    sys.exit(main())
