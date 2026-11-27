"""Generates every logo file from one definition: <AA/> code monogram."""
import pathlib, sys
root = pathlib.Path(sys.argv[1])

# Glyphs drawn on a 64x64 grid. (path, colour, stroke width)
GLYPHS = [
    ("M15 25 9 32l6 7", "#00f0ff", 3.0),                     # <
    ("M17 41 22.5 23h1L29 41", "#fcee0a", 3.4),               # A
    ("M29 41 34.5 23h1L41 41", "#fcee0a", 3.4),               # A (feet meet at x=29)
    ("M19.6 35h6.8M31.6 35h6.8", "#fcee0a", 2.8),            # crossbars
    ("M44 41 48 23", "#ff2a6d", 3.0),                         # /
    ("M50 25l6 7-6 7", "#00f0ff", 3.0),                       # >
    ("M17 49h6M26 49h3", "#6fd6ff", 2.0),                     # cursor dashes
]
FRAME = "M3 3h43l15 15v43H18L3 46z"
PINS = "M24 3V0M32 3V0M3 24H0M3 32H0M61 40h3M61 48h3M40 61v3M32 61v3"  # chip pins on the frame

def glyphs_svg(attr_case="svg"):
    sw = "stroke-width" if attr_case == "svg" else "strokeWidth"
    lj = "stroke-linejoin" if attr_case == "svg" else "strokeLinejoin"
    lc = "stroke-linecap" if attr_case == "svg" else "strokeLinecap"
    # The A strokes use butt caps so the two feet meet cleanly at x=29.
    return "\n".join(
        f'  <path d="{d}" fill="none" stroke="{c}" {sw}="{w}" {lj}="miter" {lc}="{"butt" if c == "#fcee0a" else "square"}"/>'
        for d, c, w in GLYPHS
    )

logo = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 66 66">
  <defs>
    <linearGradient id="f" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fcee0a"/>
      <stop offset="1" stop-color="#00f0ff"/>
    </linearGradient>
  </defs>
  <path d="{PINS}" stroke="#6fd6ff" stroke-opacity=".7" stroke-width="1.6"/>
  <path d="{FRAME}" fill="#07090f" stroke="url(#f)" stroke-width="2.5"/>
{glyphs_svg()}
</svg>
'''
(root / "public/logo.svg").write_text(logo)
(root / "public/favicon.svg").write_text(logo)

mask = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="0.5" cy="0.4" r="0.8">
      <stop offset="0" stop-color="#101a30"/>
      <stop offset="1" stop-color="#06080e"/>
    </radialGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="#6fd6ff" stroke-opacity="0.08" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <rect width="512" height="512" fill="url(#grid)"/>
  <g transform="translate(61 40) scale(6)">
{glyphs_svg()}
  </g>
</svg>
'''
(root / "public/logo-maskable.svg").write_text(mask)

jsx = f'''// <AA/> code monogram in a cut-corner HUD frame with chip pins.
// Generated together with public/logo.svg. Keep them identical.
export default function BrandMark({{ className = "brand-mark" }}) {{
  return (
    <svg className={{className}} viewBox="-1 -1 66 66" role="img" aria-label="Ahmed Atef logo">
      <defs>
        <linearGradient id="bm-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fcee0a" />
          <stop offset="1" stopColor="#00f0ff" />
        </linearGradient>
      </defs>
      <path d="{PINS}" stroke="#6fd6ff" strokeOpacity=".7" strokeWidth="1.6" />
      <path d="{FRAME}" fill="#07090f" stroke="url(#bm-frame)" strokeWidth="2.5" />
{chr(10).join("      " + l.strip().replace('"/>', '" />') for l in glyphs_svg("jsx").splitlines())}
    </svg>
  );
}}
'''
(root / "src/components/BrandMark.jsx").write_text(jsx)
print("logo files written")
