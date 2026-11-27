import sys, pathlib
from playwright.sync_api import sync_playwright
pub = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
logo = (pub / "logo.svg").read_text(); mask = (pub / "logo-maskable.svg").read_text()
def svg_page(svg, size, transparent):
    bg = "transparent" if transparent else "#06080e"
    return f"<html><body style='margin:0;background:{bg}'><div style='width:{size}px;height:{size}px'>{svg.replace('<svg ', f'<svg width=\"{size}\" height=\"{size}\" ',1)}</div></body></html>"
jobs = [("favicon.png", logo, 48, True), ("pwa-64x64.png", logo, 64, True), ("pwa-192x192.png", logo, 192, True),
        ("pwa-512x512.png", logo, 512, True), ("maskable-icon-512x512.png", mask, 512, False), ("apple-touch-icon.png", mask, 180, False)]
og = f"""<html><head><style>
body{{margin:0;width:1200px;height:630px;background:radial-gradient(900px 500px at 80% 0%,rgba(0,240,255,.14),transparent 60%),#06080e;
font-family:'DejaVu Sans Mono',monospace;color:#e6edf7;position:relative;overflow:hidden}}
.g{{position:absolute;inset:0;background-image:linear-gradient(rgba(111,214,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(111,214,255,.07) 1px,transparent 1px);background-size:48px 48px}}
.w{{position:absolute;left:90px;top:120px}} .k{{color:#6fd6ff;font-size:24px;letter-spacing:4px}}
h1{{margin:18px 0 0;font:800 104px/1 'DejaVu Sans',sans-serif;letter-spacing:2px}} h1 span{{color:transparent;-webkit-text-stroke:2px #fcee0a}}
.r{{margin-top:22px;color:#00f0ff;font-size:34px;letter-spacing:6px}} .c{{margin-top:34px;color:#7685a6;font-size:24px}} .c b{{color:#00ff9c;font-weight:400}}
.l{{position:absolute;right:90px;top:150px;width:300px;height:300px}}
.bar{{position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,#fcee0a,#00f0ff)}}
</style></head><body><div class='g'></div><div class='w'><div class='k'>// IDENTITY SCAN</div><h1>AHMED <span>ATEF</span></h1>
<div class='r'>BACKEND DEVELOPER</div><div class='c'><b>&gt;</b> python · django · fastapi · secure APIs</div></div>
<div class='l'>{logo.replace('<svg ', '<svg width="300" height="300" ',1)}</div><div class='bar'></div></body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, svg, size, transparent in jobs:
        pg = b.new_page(viewport={"width": size, "height": size}); pg.set_content(svg_page(svg, size, transparent))
        pg.screenshot(path=str(out / name), omit_background=transparent); pg.close()
    pg = b.new_page(viewport={"width": 1200, "height": 630}); pg.set_content(og); pg.screenshot(path=str(out / "og-image.png"))
    b.close()
print("icons rendered")
