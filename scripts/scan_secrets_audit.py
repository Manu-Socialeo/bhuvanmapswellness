import os
import re

patterns = [
    ("Cloudflare API Key", re.compile(r'cfk_[a-zA-Z0-9_\-]+')),
    ("GoDaddy Token", re.compile(r'gd_pat_[a-zA-Z0-9_\-]+')),
    ("Groq API Key", re.compile(r'gsk_[a-zA-Z0-9_\-]{20,}')),
    ("Google AI / Gemini Key", re.compile(r'AIzaSy[a-zA-Z0-9_\-]{20,}')),
    ("OpenAI Key", re.compile(r'\bsk-[a-zA-Z0-9]{30,}\b')),
    ("Generic Secret Assign", re.compile(r'(?i)(api[_-]?key|jwt[_-]?secret|auth[_-]?token|secret[_-]?key)\s*[:=]\s*[\'"][^\'"]{12,}[\'"]'))
]

matches = []
for root, dirs, files in os.walk('.'):
    if any(skip in root for skip in ['node_modules', '.git', '.wrangler', 'scratch']):
        continue
    for f in files:
        if f.endswith(('.png', '.jpg', '.jpeg', '.webp', '.ico', '.pdf', '.woff', '.woff2', '.ttf', '.eot')):
            continue
        if f == '.env.example':
            continue
        p = os.path.join(root, f)
        try:
            with open(p, 'r', encoding='utf-8', errors='ignore') as fh:
                for idx, line in enumerate(fh, 1):
                    for name, pat in patterns:
                        m = pat.search(line)
                        if m:
                            matches.append((name, p, idx, m.group(0)))
        except Exception as e:
            pass

print(f"Total potential secret detections (excluding .env.example & scratch): {len(matches)}")
for name, p, idx, val in matches:
    masked = val[:8] + "..." + val[-4:] if len(val) > 16 else "***"
    print(f"[{name}] {p}:{idx} -> {masked}")
