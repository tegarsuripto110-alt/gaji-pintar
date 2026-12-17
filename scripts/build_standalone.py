#!/usr/bin/env python3
"""Package GajiPintar ID into a single-file standalone HTML app and WebApp ZIP."""
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

index_html = (ROOT / "index.html").read_text(encoding="utf-8")
style_css = (ROOT / "style.css").read_text(encoding="utf-8")
app_js = (ROOT / "app.js").read_text(encoding="utf-8")

standalone = index_html.replace(
    '  <link rel="stylesheet" href="style.css">',
    f"  <style>\n{style_css}\n  </style>",
)
standalone = standalone.replace(
    '  <script src="app.js"></script>',
    f"  <script>\n{app_js}\n  </script>",
)

standalone_path = DIST / "GajiPintar-ID-Standalone.html"
standalone_path.write_text(standalone, encoding="utf-8")

zip_path = DIST / "GajiPintar-ID-WebApp.zip"
web_files = [
    "index.html",
    "style.css",
    "app.js",
    "manifest.json",
    "sw.js",
    "README.md",
    "icons/icon.svg",
    "icons/icon-192.png",
    "icons/icon-512.png",
]
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
    for rel in web_files:
        p = ROOT / rel
        if p.exists():
            zf.write(p, arcname=f"gaji-pintar/{rel}")

print(f"Created {standalone_path} ({standalone_path.stat().st_size} bytes)")
print(f"Created {zip_path} ({zip_path.stat().st_size} bytes)")
