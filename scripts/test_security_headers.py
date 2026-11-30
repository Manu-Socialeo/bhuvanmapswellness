import os
import re
import sys

def parse_headers_file(filepath):
    print(f"Parsing headers file: {filepath}")
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    rules = {}
    current_pattern = None

    for line_num, line in enumerate(lines, 1):
        stripped = line.rstrip()
        if not stripped or stripped.startswith('#'):
            continue
        
        if not line.startswith(' ') and not line.startswith('\t'):
            current_pattern = stripped
            rules[current_pattern] = {}
        else:
            if current_pattern is None:
                raise ValueError(f"Header without pattern at line {line_num}: {line}")
            if ':' not in stripped:
                raise ValueError(f"Invalid header format at line {line_num}: {line}")
            parts = stripped.strip().split(':', 1)
            header_name = parts[0].strip()
            header_value = parts[1].strip()
            rules[current_pattern][header_name] = header_value

    return rules

def test_headers():
    files_to_check = ['_headers', 'public/_headers']
    for file in files_to_check:
        if not os.path.exists(file):
            print(f"FAIL: {file} does not exist!")
            sys.exit(1)
        rules = parse_headers_file(file)
        
        # Verify root rule exists
        if '/*' not in rules:
            print(f"FAIL: '/*' catch-all pattern not found in {file}")
            sys.exit(1)
            
        root_headers = rules['/*']
        
        # 1. HSTS Check
        hsts = root_headers.get('Strict-Transport-Security')
        assert hsts, f"Missing Strict-Transport-Security in {file}"
        assert 'max-age=31536000' in hsts, f"HSTS max-age not 31536000 in {file}: {hsts}"
        assert 'includeSubDomains' in hsts, f"HSTS missing includeSubDomains in {file}: {hsts}"
        assert 'preload' in hsts, f"HSTS missing preload in {file}: {hsts}"
        print(f"✓ HSTS header valid in {file}: {hsts}")
        
        # 2. X-Frame-Options
        xfo = root_headers.get('X-Frame-Options')
        assert xfo == 'SAMEORIGIN', f"Invalid X-Frame-Options in {file}: {xfo}"
        print(f"✓ X-Frame-Options valid in {file}: {xfo}")
        
        # 3. X-Content-Type-Options
        xcto = root_headers.get('X-Content-Type-Options')
        assert xcto == 'nosniff', f"Invalid X-Content-Type-Options in {file}: {xcto}"
        print(f"✓ X-Content-Type-Options valid in {file}: {xcto}")
        
        # 4. Referrer-Policy
        ref = root_headers.get('Referrer-Policy')
        assert ref == 'strict-origin-when-cross-origin', f"Invalid Referrer-Policy in {file}: {ref}"
        print(f"✓ Referrer-Policy valid in {file}: {ref}")
        
        # 5. Permissions-Policy
        perm = root_headers.get('Permissions-Policy')
        assert perm, f"Missing Permissions-Policy in {file}"
        for feature in ['camera=()', 'microphone=()', 'geolocation=()', 'interest-cohort=()', 'payment=']:
            assert feature in perm, f"Permissions-Policy missing {feature} in {file}: {perm}"
        print(f"✓ Permissions-Policy valid in {file}: {perm}")
        
        # 6. Cross-Origin-Opener-Policy
        coop = root_headers.get('Cross-Origin-Opener-Policy')
        assert coop in ('same-origin', 'same-origin-allow-popups'), f"Invalid COOP in {file}: {coop}"
        print(f"✓ Cross-Origin-Opener-Policy valid in {file}: {coop}")
        
        # 7. Cross-Origin-Resource-Policy
        corp = root_headers.get('Cross-Origin-Resource-Policy')
        assert corp == 'same-origin', f"Invalid root CORP in {file}: {corp}"
        print(f"✓ Root Cross-Origin-Resource-Policy valid in {file}: {corp}")
        
        img_corp = rules.get('/images/*', {}).get('Cross-Origin-Resource-Policy')
        assert img_corp == 'cross-origin', f"Images CORP should be cross-origin in {file}: {img_corp}"
        print(f"✓ Images Cross-Origin-Resource-Policy valid in {file}: {img_corp}")
        
        # 8. Content-Security-Policy
        csp = root_headers.get('Content-Security-Policy')
        assert csp, f"Missing Content-Security-Policy in {file}"
        assert "default-src 'self'" in csp, f"CSP missing default-src 'self': {csp}"
        assert "object-src 'none'" in csp, f"CSP missing object-src 'none': {csp}"
        assert "base-uri 'self'" in csp, f"CSP missing base-uri 'self': {csp}"
        assert "form-action 'self'" in csp, f"CSP missing form-action 'self': {csp}"
        assert "connect-src 'self' https://api.open-meteo.com" in csp, f"CSP connect-src not hardened: {csp}"
        assert "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com" in csp, f"CSP frame-src missing youtube: {csp}"
        print(f"✓ Content-Security-Policy valid and tightened in {file}!")
        
        # 9. API protection
        api_headers = rules.get('/api/*', {})
        assert api_headers.get('X-Frame-Options') == 'DENY', f"/api/* X-Frame-Options must be DENY"
        assert 'no-store' in api_headers.get('Cache-Control', ''), f"/api/* must have no-store"
        print(f"✓ API headers hardened in {file}")

    print("\nALL HEADER INTEGRITY CHECKS PASSED SUCCESSFULLY!")

if __name__ == '__main__':
    test_headers()
