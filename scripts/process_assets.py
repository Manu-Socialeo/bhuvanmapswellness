"""
Image Processing and Asset Integration Script for Bhuvan Maps Wellness
Processes:
1. Authentic photo of Bhuvan in backbend (Eka Pada Urdhva Dhanurasana with strap) -> images/benefits_prayer_pose.jpg & public/images/benefits_prayer_pose.jpg
2. Authentic photo of Bhuvan standing in prayer pose (Anjali Mudra in studio) -> images/about_bhuvan_studio.jpg & public/images/about_bhuvan_studio.jpg
3. High-definition WhatsApp Open Graph preview card (1200x630, <300KB) -> images/og_share.jpg & public/images/og_share.jpg
4. Verifies whatsapp_logo.png & payment_qr.png in both images/ and public/images/
"""

import os
import shutil
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageFont

SRC_BACKBEND = r"C:\Users\manpr\.gemini\antigravity\brain\232471ba-4267-4808-9c6b-32a968ec42bb\.user_uploaded\media_1793890514440_c79a695f.jpg"
SRC_STUDIO = r"C:\Users\manpr\.gemini\antigravity\brain\232471ba-4267-4808-9c6b-32a968ec42bb\.user_uploaded\media_1793890002325_478359bb.jpg"

DIR_IMAGES = "images"
DIR_PUBLIC_IMAGES = os.path.join("public", "images")

os.makedirs(DIR_IMAGES, exist_ok=True)
os.makedirs(DIR_PUBLIC_IMAGES, exist_ok=True)


def process_benefits_image():
    print("--- Processing Benefits Photo (Backbend with Strap) ---")
    if not os.path.exists(SRC_BACKBEND):
        raise FileNotFoundError(f"Source file not found: {SRC_BACKBEND}")

    im = Image.open(SRC_BACKBEND)
    im = ImageOps.exif_transpose(im).convert("RGB")
    print(f"Loaded {SRC_BACKBEND}: size={im.size}, mode={im.mode}")

    # Save to images/ and public/images/
    target1 = os.path.join(DIR_IMAGES, "benefits_prayer_pose.jpg")
    target2 = os.path.join(DIR_PUBLIC_IMAGES, "benefits_prayer_pose.jpg")

    im.save(target1, format="JPEG", quality=92, optimize=True, progressive=True)
    im.save(target2, format="JPEG", quality=92, optimize=True, progressive=True)

    print(f"Saved: {target1} ({os.path.getsize(target1)} bytes)")
    print(f"Saved: {target2} ({os.path.getsize(target2)} bytes)")


def process_about_image():
    print("--- Processing About Photo (Studio Prayer Pose) ---")
    if not os.path.exists(SRC_STUDIO):
        raise FileNotFoundError(f"Source file not found: {SRC_STUDIO}")

    im = Image.open(SRC_STUDIO)
    im = ImageOps.exif_transpose(im).convert("RGB")
    print(f"Loaded {SRC_STUDIO}: size={im.size}, mode={im.mode}")

    # Save to images/ and public/images/
    target1 = os.path.join(DIR_IMAGES, "about_bhuvan_studio.jpg")
    target2 = os.path.join(DIR_PUBLIC_IMAGES, "about_bhuvan_studio.jpg")

    im.save(target1, format="JPEG", quality=92, optimize=True, progressive=True)
    im.save(target2, format="JPEG", quality=92, optimize=True, progressive=True)

    print(f"Saved: {target1} ({os.path.getsize(target1)} bytes)")
    print(f"Saved: {target2} ({os.path.getsize(target2)} bytes)")


def create_og_share_image():
    print("--- Generating WhatsApp / Social Open Graph Preview (1200x630) ---")
    im_orig = Image.open(SRC_BACKBEND)
    im_orig = ImageOps.exif_transpose(im_orig).convert("RGB")

    canvas_w, canvas_h = 1200, 630

    # 1. Background: Smooth blurred studio tone with deep forest green brand tint
    bg = im_orig.resize((canvas_w, canvas_h), Image.Resampling.BILINEAR)
    bg = bg.filter(ImageFilter.GaussianBlur(radius=32))
    # Brand forest green overlay (#12241A)
    brand_overlay = Image.new("RGB", (canvas_w, canvas_h), (18, 36, 26))
    bg = Image.blend(bg, brand_overlay, 0.58)

    # 2. Arched Hero Card in Center (Aspect-ratio harmonious with site's arch-hero)
    photo_h = 560
    photo_w = int(im_orig.width * (photo_h / im_orig.height))  # ~315 px
    photo = im_orig.resize((photo_w, photo_h), Image.Resampling.LANCZOS)

    # Create arch mask (top half ellipse, bottom rounded corners)
    mask = Image.new("L", (photo_w, photo_h), 0)
    m_draw = ImageDraw.Draw(mask)
    m_draw.rounded_rectangle([(0, 0), (photo_w, photo_h)], radius=24, fill=255)
    m_draw.ellipse([(0, 0), (photo_w, photo_w)], fill=255)

    # Arched border
    border_thick = 4
    border_w = photo_w + border_thick * 2
    border_h = photo_h + border_thick * 2
    border_mask = Image.new("L", (border_w, border_h), 0)
    b_draw = ImageDraw.Draw(border_mask)
    b_draw.rounded_rectangle([(0, 0), (border_w, border_h)], radius=26, fill=255)
    b_draw.ellipse([(0, 0), (border_w, border_w)], fill=255)

    border_img = Image.new("RGBA", (border_w, border_h), (255, 255, 255, 235))
    border_card = Image.new("RGBA", (border_w, border_h), (0, 0, 0, 0))
    border_card.paste(border_img, (0, 0), border_mask)

    # Drop shadow
    shadow_offset = 6
    shadow = Image.new("RGBA", (border_w + 32, border_h + 32), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(shadow)
    s_draw.rounded_rectangle([(16, 16), (border_w + 16, border_h + 16)], radius=26, fill=(0, 0, 0, 150))
    s_draw.ellipse([(16, 16), (border_w + 16, border_w + 16)], fill=(0, 0, 0, 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=12))

    # Center positioning
    center_x = (canvas_w - photo_w) // 2
    center_y = (canvas_h - photo_h) // 2

    canvas = bg.convert("RGBA")
    # Paste shadow, border, photo
    canvas.paste(shadow, (center_x - border_thick - 16 + shadow_offset, center_y - border_thick - 16 + shadow_offset), shadow)
    canvas.paste(border_card, (center_x - border_thick, center_y - border_thick), border_card)
    canvas.paste(photo, (center_x, center_y), mask)

    # 3. Typography & Badges
    draw = ImageDraw.Draw(canvas)
    f_serif_lg = ImageFont.truetype("georgia.ttf", 36)
    f_serif_md = ImageFont.truetype("georgia.ttf", 22)
    f_sans_md = ImageFont.truetype("segoeui.ttf", 16)
    f_sans_sm = ImageFont.truetype("segoeui.ttf", 13)
    f_sans_bold = ImageFont.truetype("segoeuib.ttf", 14)

    # Left: Brand Identity & Class Schedule
    logo_path = os.path.join(DIR_IMAGES, "logo_transparent.png")
    if os.path.exists(logo_path):
        try:
            logo = Image.open(logo_path).convert("RGBA")
            logo = logo.resize((60, 60), Image.Resampling.LANCZOS)
            canvas.paste(logo, (64, 60), logo)
        except Exception as e:
            print("Logo load warning:", e)

    draw.text((64, 140), "BHUVAN MAPS", font=f_serif_lg, fill=(255, 255, 255, 255))
    draw.text((64, 185), "WELLNESS", font=f_serif_lg, fill=(195, 216, 196, 255))
    draw.text((64, 240), "Authentic Mysore Yoga", font=f_serif_md, fill=(244, 246, 240, 240))

    # Badge: Live Online Yoga
    badge_box = [(64, 288), (364, 328)]
    draw.rounded_rectangle(badge_box, radius=20, fill=(46, 90, 63, 230), outline=(130, 168, 140, 190), width=1)
    draw.text((82, 299), "● LIVE ON ZOOM  5:45 - 6:45 AM IST", font=f_sans_bold, fill=(255, 255, 255, 255))

    draw.text((64, 355), "Daily Morning Guided Practice", font=f_sans_md, fill=(210, 225, 215, 230))
    draw.text((64, 384), "Mysore Traditional Alignment", font=f_sans_md, fill=(170, 190, 175, 210))
    draw.text((64, 413), "Asana • Pranayama • Meditation", font=f_sans_md, fill=(170, 190, 175, 210))

    # Right: Instructor & Lineage Details
    draw.text((836, 140), "INSTRUCTOR", font=f_sans_sm, fill=(195, 216, 196, 210))
    draw.text((836, 165), "Bhuvan H L", font=f_serif_lg, fill=(255, 255, 255, 255))
    draw.text((836, 215), "500-hr YTTC Certified", font=f_sans_md, fill=(244, 246, 240, 240))
    draw.text((836, 242), "Mysuru Direct Lineage", font=f_sans_md, fill=(195, 216, 196, 220))

    # Right Card: Interactive Live Sessions
    info_box = [(836, 288), (1136, 422)]
    draw.rounded_rectangle(info_box, radius=16, fill=(22, 46, 33, 200), outline=(50, 95, 68, 170), width=1)
    draw.text((856, 308), "Transform Your Daily Routine", font=f_sans_bold, fill=(255, 255, 255, 255))
    draw.text((856, 336), "Beginner to Advanced Yogis", font=f_sans_sm, fill=(195, 216, 196, 220))
    draw.text((856, 360), "Real-time Posture Corrections", font=f_sans_sm, fill=(195, 216, 196, 220))
    draw.text((856, 386), "bhuvan-maps-wellness.pages.dev", font=f_sans_sm, fill=(150, 190, 165, 220))

    # Convert to RGB & Save
    og_img = canvas.convert("RGB")
    target1 = os.path.join(DIR_IMAGES, "og_share.jpg")
    target2 = os.path.join(DIR_PUBLIC_IMAGES, "og_share.jpg")

    og_img.save(target1, format="JPEG", quality=90, optimize=True, progressive=True)
    og_img.save(target2, format="JPEG", quality=90, optimize=True, progressive=True)

    print(f"Saved: {target1} ({os.path.getsize(target1)} bytes)")
    print(f"Saved: {target2} ({os.path.getsize(target2)} bytes)")


def verify_auxiliary_assets():
    print("--- Verifying WhatsApp Logo and Payment QR Code ---")
    assets = ["whatsapp_logo.png", "payment_qr.png"]
    for asset in assets:
        path1 = os.path.join(DIR_IMAGES, asset)
        path2 = os.path.join(DIR_PUBLIC_IMAGES, asset)

        if not os.path.exists(path1):
            if os.path.exists(path2):
                shutil.copy2(path2, path1)
                print(f"Copied {path2} -> {path1}")
            else:
                print(f"WARNING: {asset} missing in both folders!")
        elif not os.path.exists(path2):
            shutil.copy2(path1, path2)
            print(f"Copied {path1} -> {path2}")
        else:
            print(f"Verified: {path1} ({os.path.getsize(path1)} bytes)")
            print(f"Verified: {path2} ({os.path.getsize(path2)} bytes)")


if __name__ == "__main__":
    process_benefits_image()
    process_about_image()
    create_og_share_image()
    verify_auxiliary_assets()
    print("--- All Image Assets Successfully Processed & Verified ---")
