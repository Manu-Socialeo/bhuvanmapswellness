#!/usr/bin/env python3
"""
Updates all footers (React bundles, Footer.js, static HTML pages, generators)
with Bhuvan Maps Wellness's complete social icon bar and links.
"""
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SOCIAL_LINKS = [
    ("WhatsApp", "https://wa.me/916364215251", "M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.698.073-1.127-.065-.262-.084-.602-.2-1.031-.387-1.815-.794-3.003-2.628-3.094-2.75-.091-.122-.74-1.002-.74-1.912 0-.91.463-1.358.629-1.543.166-.185.362-.231.483-.231.121 0 .242.001.347.006.111.005.26-.042.406.31.151.365.518 1.261.563 1.353.045.092.076.2.015.322-.06.122-.091.198-.182.304-.091.106-.192.237-.274.318-.092.091-.188.19-.081.373.107.183.475.783 1.02 1.268.702.625 1.294.819 1.477.91.183.091.29.076.398-.046.108-.122.463-.538.587-.723.124-.185.248-.154.416-.092.169.062 1.077.508 1.262.6.185.092.309.138.354.215.045.077.045.45-.099.855z"),
    ("Instagram", "https://www.instagram.com/bhuvan_maps_wellness", "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"),
    ("YouTube", "https://www.youtube.com/@bhuvanmapswellness", "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"),
    ("LinkedIn", "https://www.linkedin.com/in/bhuvanmapswellness/", "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"),
    ("Medium", "https://bhuvanmapswellness.medium.com/", "M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"),
    ("Substack", "https://substack.com/@bhuvanhl", "M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z"),
    ("Quora", "https://www.quora.com/profile/Bhuvan-HL-1", "M12.73 16.53c-.56-.97-1.26-1.88-2.32-1.88-.52 0-.91.21-1.16.43l-.67-1.18c.55-.42 1.28-.67 2.13-.67 1.38 0 2.38.75 3.16 1.88.58-1.08.92-2.42.92-4.11 0-3.95-1.92-6.19-4.53-6.19-2.61 0-4.53 2.24-4.53 6.19 0 3.93 1.92 6.17 4.53 6.17.95 0 1.81-.29 2.47-.64zm7.48 3.93c-1.4 0-2.46-.55-3.36-1.56-1.16.69-2.55 1.07-4.08 1.07-4.66 0-7.77-3.44-7.77-8.97S8.11 2 12.77 2s7.77 3.44 7.77 8.97c0 2.79-.89 5.05-2.38 6.6.44.45.95.74 1.56.74.7 0 1.15-.45 1.33-1.2l1.46.46c-.38 1.92-1.49 2.89-2.3 2.89z"),
    ("Reddit", "https://www.reddit.com/user/bhuvanmapswellness/", "M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"),
    ("Email Us", "mailto:bhuvanyoga@bhuvanmapswellness.com", "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"),
]


def react_social_links_js():
    items = []
    for title, href, path_d in SOCIAL_LINKS:
        is_ext = href.startswith("http")
        attrs = f'href:"{href}"'
        if is_ext:
            attrs += ',target:"_blank",rel:"noopener noreferrer"'
        attrs += f',className:"w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs",title:"{title}","aria-label":"{title}"'
        items.append(
            f'React.createElement("a",{{{attrs}}},React.createElement("svg",{{className:"w-3.5 h-3.5 fill-current",viewBox:"0 0 24 24"}},React.createElement("path",{{d:"{path_d}"}})))'
        )
    return 'React.createElement("div",{className:"flex flex-wrap items-center gap-2 pt-2"},' + ",".join(items) + ")"


def html_social_links(dark=False):
    cls = (
        "w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#2C4E3A] hover:bg-[#6CA382] flex items-center justify-center text-white transition"
        if dark
        else "w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs"
    )
    items = []
    for title, href, path_d in SOCIAL_LINKS:
        ext = ' target="_blank" rel="noopener noreferrer"' if href.startswith("http") else ""
        items.append(
            f'<a href="{href}"{ext} class="{cls}" title="{title}" aria-label="{title}">'
            f'<svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="{path_d}"/></svg></a>'
        )
    return '<div class="flex flex-wrap items-center gap-2 pt-2">' + "".join(items) + "</div>"


def update_bundles():
    new_block = react_social_links_js()
    pattern = re.compile(
        r'React\.createElement\("div",\{className:"flex items-center gap-2\.5 pt-2"\},.*?mailto:bhuvanyoga@bhuvanmapswellness\.com.*?\)\)\)\)'
    )
    for fname in ("app.bundle.js", "classes.bundle.js", "blogs.bundle.js"):
        pub_p = os.path.join(ROOT, "public", "js", fname)
        root_p = os.path.join(ROOT, "js", fname)
        with open(pub_p, "r", encoding="utf-8") as f:
            txt = f.read()
        updated, count = pattern.subn(new_block, txt, count=1)
        if count == 0:
            print(f"WARN: pattern not matched in {fname}")
            continue
        with open(pub_p, "w", encoding="utf-8") as f:
            f.write(updated)
        shutil.copyfile(pub_p, root_p)
        print(f"Updated social icons in {fname}")


def update_static_light_footers():
    new_html = html_social_links(dark=False)
    pattern = re.compile(
        r'<div class="flex items-center gap-2\.5 pt-2">\s*<a href="https://wa\.me/916364215251".*?mailto:bhuvanyoga@bhuvanmapswellness\.com.*?</a>\s*</div>',
        re.S,
    )
    for rel in ("public/gallery/index.html", "public/terms/index.html", "public/privacy/index.html"):
        p = os.path.join(ROOT, rel)
        with open(p, "r", encoding="utf-8") as f:
            txt = f.read()
        # Replace generic youtube.com links if any
        updated, count = pattern.subn(new_html, txt, count=1)
        if count == 0:
            print(f"WARN: footer social block not matched in {rel}")
        else:
            with open(p, "w", encoding="utf-8") as f:
                f.write(updated)
            print(f"Updated footer social icons in {rel}")


def update_footer_component():
    p_pub = os.path.join(ROOT, "public", "js", "components", "Footer.js")
    p_root = os.path.join(ROOT, "js", "components", "Footer.js")
    with open(p_pub, "r", encoding="utf-8") as f:
        txt = f.read()
    jsx_items = []
    for title, href, path_d in SOCIAL_LINKS:
        ext = ' target="_blank" rel="noopener noreferrer"' if href.startswith("http") else ""
        jsx_items.append(
            f'            <a href="{href}"{ext} className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#6CA382] hover:bg-[#162E21] flex items-center justify-center text-white transition shadow-2xs" title="{title}" aria-label="{title}">\n'
            f'              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="{path_d}"/></svg>\n'
            f'            </a>'
        )
    replacement = '<div className="flex flex-wrap items-center gap-2 pt-2">\n' + "\n".join(jsx_items) + "\n          </div>"
    pattern = re.compile(
        r'<div className="flex items-center gap-2\.5 pt-2">.*?mailto:bhuvanyoga@bhuvanmapswellness\.com.*?</div>',
        re.S,
    )
    updated, count = pattern.subn(replacement, txt, count=1)
    if count:
        with open(p_pub, "w", encoding="utf-8") as f:
            f.write(updated)
        shutil.copyfile(p_pub, p_root)
        print("Updated Footer.js component")
    else:
        print("WARN: Footer.js pattern not matched")


if __name__ == "__main__":
    update_bundles()
    update_static_light_footers()
    update_footer_component()
