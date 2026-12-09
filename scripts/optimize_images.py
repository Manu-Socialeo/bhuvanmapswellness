#!/usr/bin/env python3
"""
Converts and optimizes images in public/images/ into responsive WebP variants
(-480w.webp, -800w.webp, and .webp) while keeping fallback files optimized.
"""
import os
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT_DIR, "public", "images")

SKIP_NAMES = {"favicon.png", "apple-touch-icon.png", "logo_badge.png", "og_share.jpg"}


def optimize_all():
    total_saved = 0
    count = 0
    for dirpath, _, filenames in os.walk(IMG_DIR):
        for fname in filenames:
            ext = os.path.splitext(fname)[1].lower()
            if ext not in (".jpg", ".jpeg", ".png", ".webp"):
                continue
            if fname in SKIP_NAMES or fname.endswith("-480w.webp") or fname.endswith("-800w.webp"):
                continue

            fpath = os.path.join(dirpath, fname)
            orig_size = os.path.getsize(fpath)

            try:
                with Image.open(fpath) as im:
                    w, h = im.size
                    mode = "RGBA" if im.mode in ("RGBA", "LA", "P") and ext == ".png" else "RGB"
                    img = im.convert(mode)

                    # Cap max width to 1200px for mobile/web performance
                    if w > 1200:
                        new_h = int(h * (1200 / w))
                        img = img.resize((1200, new_h), Image.Resampling.LANCZOS)
                        w, h = 1200, new_h

                    base = os.path.splitext(fpath)[0]
                    webp_path = base + ".webp"

                    # Save main WebP
                    img.save(webp_path, "WEBP", quality=76, method=6)

                    # Save responsive 480w and 800w WebP variants for larger images
                    if w >= 600:
                        for target_w in (480, 800):
                            if w > target_w:
                                target_h = int(h * (target_w / w))
                                resized = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
                                resized.save(f"{base}-{target_w}w.webp", "WEBP", quality=74, method=6)

                    # Re-save original JPG/PNG optimized if > 150 KB
                    if ext in (".jpg", ".jpeg") and orig_size > 150000:
                        img.convert("RGB").save(fpath, "JPEG", quality=78, optimize=True, progressive=True)

                    new_size = os.path.getsize(webp_path)
                    total_saved += max(0, orig_size - new_size)
                    count += 1
            except Exception as e:
                print(f"Warn skipping {fpath}: {e}")

    print(f"Processed {count} images. WebP savings vs originals: {total_saved / 1024 / 1024:.2f} MB")


if __name__ == "__main__":
    optimize_all()
