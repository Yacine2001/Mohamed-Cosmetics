#!/usr/bin/env python3
"""
Generates the studio-style product renders used by the Mohamed Cosmétique prototype
for products whose shade variants are colour-driven (lipsticks, palettes, mascara).

The renders share the background, pedestal, lighting and grain of the AI-generated
photography so the catalogue stays visually coherent.
"""
import os
import subprocess
import resvg_py

W, H = 1200, 1500
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "images", "products")
OUT_DIR = os.path.abspath(OUT_DIR)


def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def rgb_to_hex(rgb):
    return "#%02X%02X%02X" % tuple(max(0, min(255, round(c))) for c in rgb)


def mix(a, b, t):
    ra, rb = hex_to_rgb(a), hex_to_rgb(b)
    return rgb_to_hex(tuple(ra[i] + (rb[i] - ra[i]) * t for i in range(3)))


def lighten(c, t):
    return mix(c, "#FFFFFF", t)


def darken(c, t):
    return mix(c, "#2B0716", t)


def defs():
    return f"""
  <defs>
    <linearGradient id="bg" x1="0.1" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#EFDCD6"/>
      <stop offset="0.45" stop-color="#E5CBC3"/>
      <stop offset="1" stop-color="#D2AEA7"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.44" cy="0.3" r="0.66">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pedTop" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#F8E9E4"/>
      <stop offset="1" stop-color="#E3C7C0"/>
    </linearGradient>
    <linearGradient id="pedBody" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F2DDD7"/>
      <stop offset="0.35" stop-color="#E2C5BE"/>
      <stop offset="1" stop-color="#C39C95"/>
    </linearGradient>
    <linearGradient id="pedShade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8A5A55" stop-opacity="0.35"/>
      <stop offset="0.22" stop-color="#FFFFFF" stop-opacity="0.18"/>
      <stop offset="0.7" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="1" stop-color="#6E423E" stop-opacity="0.4"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#A97588"/>
      <stop offset="0.12" stop-color="#DDB4C0"/>
      <stop offset="0.26" stop-color="#FFF8FA"/>
      <stop offset="0.42" stop-color="#E2BFC9"/>
      <stop offset="0.62" stop-color="#B68395"/>
      <stop offset="0.8" stop-color="#F2D9E0"/>
      <stop offset="1" stop-color="#9C6C7E"/>
    </linearGradient>
    <linearGradient id="metalDark" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7E5062"/>
      <stop offset="0.16" stop-color="#C69AA8"/>
      <stop offset="0.3" stop-color="#F6E6EB"/>
      <stop offset="0.5" stop-color="#C79FAC"/>
      <stop offset="0.72" stop-color="#8D5C6D"/>
      <stop offset="0.88" stop-color="#E3C3CD"/>
      <stop offset="1" stop-color="#7A4C5D"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#B0834F"/>
      <stop offset="0.2" stop-color="#E7C79C"/>
      <stop offset="0.4" stop-color="#FFF4DF"/>
      <stop offset="0.6" stop-color="#CDA476"/>
      <stop offset="0.82" stop-color="#F3DCB8"/>
      <stop offset="1" stop-color="#A97C4B"/>
    </linearGradient>
    <linearGradient id="blackTube" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#150F17"/>
      <stop offset="0.16" stop-color="#4B3E4D"/>
      <stop offset="0.3" stop-color="#6B5B6D"/>
      <stop offset="0.5" stop-color="#2A2130"/>
      <stop offset="0.8" stop-color="#171018"/>
      <stop offset="1" stop-color="#3A2F3C"/>
    </linearGradient>
    <linearGradient id="mirror" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#FFFDFF"/>
      <stop offset="0.45" stop-color="#E7D6DE"/>
      <stop offset="0.62" stop-color="#C9AEB9"/>
      <stop offset="1" stop-color="#F6EDF1"/>
    </linearGradient>
    <filter id="blur18" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="blur8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="blur3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.07"/></feComponentTransfer>
    </filter>
  </defs>
"""


def background():
    return f"""
  <rect width="{W}" height="{H}" fill="url(#bg)"/>
  <rect width="{W}" height="{H}" fill="url(#glow)"/>
"""


def pedestal(top_y=1265, rx=400):
    ry = rx * 0.13
    return f"""
  <g id="pedestal">
    <rect x="{600 - rx}" y="{top_y - 6}" width="{rx * 2}" height="{H - top_y + 6}" fill="url(#pedBody)"/>
    <ellipse cx="600" cy="{top_y}" rx="{rx}" ry="{ry}" fill="url(#pedTop)"/>
    <rect x="{600 - rx}" y="{top_y - 6}" width="{rx * 2}" height="{H - top_y + 6}" fill="url(#pedShade)"/>
    <ellipse cx="600" cy="{top_y}" rx="{rx}" ry="{ry}" fill="url(#pedTop)" opacity="0.85"/>
    <ellipse cx="600" cy="{top_y}" rx="{rx}" ry="{ry}" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="2"/>
  </g>
"""


def grain():
    return f'<rect width="{W}" height="{H}" filter="url(#grain)" opacity="0.5"/>'


# ---------------------------------------------------------------------------
# Lipstick
# ---------------------------------------------------------------------------
def lipstick(shade, swatch=None):
    swatch = swatch or shade
    tip_light = lighten(shade, 0.34)
    tip_mid = shade
    tip_dark = darken(shade, 0.34)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
{defs()}
{background()}
{pedestal(1265, 400)}

  <!-- contact shadows -->
  <ellipse cx="600" cy="1262" rx="150" ry="22" fill="#5C2233" opacity="0.30" filter="url(#blur18)"/>
  <ellipse cx="872" cy="1258" rx="96" ry="18" fill="#5C2233" opacity="0.22" filter="url(#blur18)"/>

  <!-- lipstick case -->
  <rect x="528" y="830" width="144" height="437" rx="5" fill="url(#metal)"/>
  <rect x="528" y="830" width="144" height="437" rx="5" fill="none" stroke="#8E5F70" stroke-opacity="0.25" stroke-width="1"/>
  <rect x="546" y="838" width="14" height="421" fill="#FFFFFF" opacity="0.33" filter="url(#blur3)"/>
  <rect x="650" y="838" width="12" height="421" fill="#5D2E3F" opacity="0.22" filter="url(#blur3)"/>
  <rect x="528" y="958" width="144" height="3" fill="#FFFFFF" opacity="0.45"/>
  <rect x="528" y="962" width="144" height="2" fill="#6B3547" opacity="0.28"/>
  <rect x="528" y="1216" width="144" height="51" fill="url(#gold)" opacity="0.96"/>
  <rect x="528" y="1216" width="144" height="2" fill="#FFF6E4" opacity="0.7"/>

  <!-- lipstick bullet -->
  <defs>
    <linearGradient id="bullet" x1="0" y1="0" x2="1" y2="0.15">
      <stop offset="0" stop-color="{tip_dark}"/>
      <stop offset="0.18" stop-color="{tip_mid}"/>
      <stop offset="0.36" stop-color="{tip_light}"/>
      <stop offset="0.55" stop-color="{tip_mid}"/>
      <stop offset="0.82" stop-color="{darken(shade, 0.2)}"/>
      <stop offset="1" stop-color="{tip_dark}"/>
    </linearGradient>
  </defs>
  <path d="M536 812 L536 652 C536 628 552 616 574 610 L644 588 C660 583 664 592 664 612 L664 812 Z" fill="url(#bullet)"/>
  <path d="M536 812 L536 652 C536 628 552 616 574 610 L644 588 C660 583 664 592 664 612 L664 812 Z" fill="none" stroke="{darken(shade, 0.4)}" stroke-opacity="0.35" stroke-width="1.5"/>
  <ellipse cx="571" cy="700" rx="9" ry="88" fill="#FFFFFF" opacity="0.34" filter="url(#blur3)"/>
  <ellipse cx="648" cy="712" rx="7" ry="74" fill="#FFFFFF" opacity="0.14" filter="url(#blur3)"/>
  <ellipse cx="604" cy="622" rx="44" ry="14" fill="{tip_light}" opacity="0.55" filter="url(#blur8)" transform="rotate(-9 604 622)"/>
  <rect x="524" y="806" width="152" height="28" rx="3" fill="url(#gold)"/>
  <rect x="524" y="806" width="152" height="3" fill="#FFF7E7" opacity="0.8"/>
  <rect x="524" y="831" width="152" height="3" fill="#7A5230" opacity="0.35"/>

  <!-- cap leaning at the right -->
  <g transform="rotate(7 876 1060)">
    <rect x="802" y="880" width="148" height="386" rx="6" fill="url(#metalDark)"/>
    <rect x="802" y="880" width="148" height="386" rx="6" fill="none" stroke="#7A4C5D" stroke-opacity="0.3" stroke-width="1"/>
    <rect x="802" y="880" width="148" height="34" fill="url(#gold)" opacity="0.92"/>
    <rect x="818" y="925" width="12" height="322" fill="#FFFFFF" opacity="0.26" filter="url(#blur3)"/>
    <rect x="922" y="925" width="10" height="322" fill="#4E2434" opacity="0.24" filter="url(#blur3)"/>
    <ellipse cx="876" cy="1266" rx="70" ry="12" fill="#5C2233" opacity="0.28" filter="url(#blur8)"/>
  </g>

  <!-- creamy swatch -->
  <g>
    <path d="M250 1258 C282 1218 356 1202 424 1216 C486 1229 500 1268 452 1281 C392 1297 296 1296 250 1258 Z" fill="{swatch}" opacity="0.92" filter="url(#blur3)"/>
    <path d="M300 1232 C346 1216 404 1219 436 1232 C458 1241 450 1258 418 1263 C368 1271 318 1258 300 1232 Z" fill="{lighten(swatch, 0.28)}" opacity="0.75" filter="url(#blur3)"/>
    <ellipse cx="352" cy="1226" rx="46" ry="6" fill="#FFFFFF" opacity="0.42" filter="url(#blur8)" transform="rotate(-8 352 1226)"/>
    <ellipse cx="460" cy="1250" rx="16" ry="9" fill="{swatch}" opacity="0.9" filter="url(#blur3)"/>
    <ellipse cx="228" cy="1268" rx="12" ry="6" fill="{swatch}" opacity="0.7" filter="url(#blur3)"/>
  </g>
{grain()}
</svg>
"""


# ---------------------------------------------------------------------------
# Mascara
# ---------------------------------------------------------------------------
def mascara():
    bristles = []
    import math

    for i in range(26):
        t = i / 25
        x = 806 + t * 190
        y = 1218 - t * 150
        r = 8 + 16 * math.sin(math.pi * min(1, max(0, (t - 0.06) / 0.88)))
        bristles.append(
            f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r:.1f}" ry="{r * 0.62:.1f}" fill="#201823" opacity="0.9" '
            f'transform="rotate(-38 {x:.1f} {y:.1f})"/>'
        )
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
{defs()}
{background()}
{pedestal(1265, 400)}

  <ellipse cx="600" cy="1262" rx="120" ry="20" fill="#3A1220" opacity="0.34" filter="url(#blur18)"/>

  <!-- mascara body -->
  <rect x="552" y="826" width="96" height="439" rx="9" fill="url(#blackTube)"/>
  <rect x="552" y="826" width="96" height="439" rx="9" fill="none" stroke="#0E0A10" stroke-opacity="0.6" stroke-width="1.5"/>
  <rect x="570" y="836" width="11" height="418" fill="#FFFFFF" opacity="0.2" filter="url(#blur3)"/>
  <rect x="626" y="836" width="9" height="418" fill="#000000" opacity="0.35" filter="url(#blur3)"/>
  <rect x="552" y="1148" width="96" height="2" fill="#FFFFFF" opacity="0.14"/>
  <rect x="552" y="1176" width="96" height="2" fill="#FFFFFF" opacity="0.1"/>

  <!-- gold collar + cap -->
  <rect x="548" y="812" width="104" height="16" fill="url(#gold)"/>
  <rect x="548" y="806" width="104" height="8" fill="url(#gold)" opacity="0.75"/>
  <rect x="540" y="520" width="120" height="292" rx="10" fill="url(#blackTube)"/>
  <rect x="540" y="520" width="120" height="292" rx="10" fill="none" stroke="#0E0A10" stroke-opacity="0.6" stroke-width="1.5"/>
  <rect x="540" y="588" width="120" height="4" fill="url(#gold)" opacity="0.85"/>
  <rect x="556" y="530" width="13" height="272" fill="#FFFFFF" opacity="0.22" filter="url(#blur3)"/>
  <rect x="636" y="530" width="10" height="272" fill="#000000" opacity="0.34" filter="url(#blur3)"/>
  <ellipse cx="600" cy="522" rx="60" ry="10" fill="#5B4A5E"/>
  <ellipse cx="600" cy="522" rx="60" ry="10" fill="none" stroke="#FFF3E2" stroke-opacity="0.35" stroke-width="1.5"/>

  <ellipse cx="600" cy="1262" rx="150" ry="18" fill="#3A1220" opacity="0.2" filter="url(#blur18)"/>
{grain()}
</svg>
"""


# ---------------------------------------------------------------------------
# Eyeshadow palette
# ---------------------------------------------------------------------------
NEUTRAL = [
    "#F7EAE0", "#EBD5C6", "#D9BBA8", "#C8A18B", "#B98C73", "#A67560",
    "#EFD8C4", "#D9B49A", "#C1927A", "#A97557", "#8E5C43", "#74462F",
    "#F3E4D5", "#DCC1A9", "#C6A085", "#AE8568", "#936B4F", "#79523B",
]
BRONZE = [
    "#F6E3CB", "#E7C39B", "#D5A16D", "#BE7E48", "#A26131", "#854B21",
    "#EFCFA9", "#D9AB7B", "#C18A52", "#A96B36", "#8D5324", "#703C17",
    "#FAEAD2", "#E3BC8F", "#C89459", "#AB7039", "#8E5828", "#6E3F18",
]


def palette(shades, name="palette"):
    cols, rows = 6, 3
    x0, y0 = 216, 700
    pw, ph = 118, 156
    gapx = (768 - cols * pw) / (cols - 1)
    gapy = (540 - rows * ph) / (rows - 1)
    pans = []
    for r in range(rows):
        for c in range(cols):
            i = r * cols + c
            col = shades[i % len(shades)]
            px = x0 + c * (pw + gapx)
            py = y0 + r * (ph + gapy)
            shimmer = (i % 3 == 1)
            sparkles = "".join(
                f'<circle cx="{px + 18 + (k * 37) % (pw - 30):.1f}" cy="{py + 22 + (k * 53) % (ph - 40):.1f}" r="{1.6 + (k % 3) * 0.8:.1f}" fill="#FFFFFF" opacity="0.55"/>'
                for k in range(9)
            ) if shimmer else ""
            pans.append(f"""
    <g>
      <rect x="{px:.1f}" y="{py:.1f}" width="{pw}" height="{ph:.1f}" rx="8" fill="{col}"/>
      <rect x="{px:.1f}" y="{py:.1f}" width="{pw}" height="{ph:.1f}" rx="8" fill="url(#panShade)"/>
      {sparkles}
      <rect x="{px:.1f}" y="{py:.1f}" width="{pw}" height="{ph:.1f}" rx="8" fill="none" stroke="#2A1424" stroke-opacity="0.4" stroke-width="2"/>
      <rect x="{px + 2:.1f}" y="{py + 2:.1f}" width="{pw - 4}" height="8" rx="4" fill="#FFFFFF" opacity="0.22"/>
    </g>""")
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
{defs()}
  <defs>
    <linearGradient id="panDepth" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.2"/>
      <stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="1" stop-color="#3A1322" stop-opacity="0.3"/>
    </linearGradient>
    <linearGradient id="tray" x1="0" y1="0" x2="0.55" y2="1">
      <stop offset="0" stop-color="#3D2436"/>
      <stop offset="0.55" stop-color="#291526"/>
      <stop offset="1" stop-color="#1B0C18"/>
    </linearGradient>
    <linearGradient id="panShade" x1="0.1" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.38"/>
      <stop offset="0.32" stop-color="#FFFFFF" stop-opacity="0.06"/>
      <stop offset="0.62" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#3A1322" stop-opacity="0.34"/>
    </linearGradient>
    <linearGradient id="lidMirror" x1="0.1" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#FBF3F6"/>
      <stop offset="0.38" stop-color="#E3CED8"/>
      <stop offset="0.6" stop-color="#C4A7B5"/>
      <stop offset="0.86" stop-color="#EADCE2"/>
      <stop offset="1" stop-color="#CBB3BF"/>
    </linearGradient>
  </defs>
{background()}
{pedestal(1265, 420)}

  <ellipse cx="600" cy="1272" rx="360" ry="30" fill="#4E1B2C" opacity="0.28" filter="url(#blur18)"/>

  <!-- open lid with mirror -->
  <g>
    <rect x="196" y="300" width="808" height="286" rx="26" fill="url(#metalDark)"/>
    <rect x="196" y="300" width="808" height="286" rx="26" fill="none" stroke="#7A4C5D" stroke-opacity="0.32" stroke-width="2"/>
    <rect x="218" y="322" width="764" height="242" rx="16" fill="url(#lidMirror)"/>
    <polygon points="218,564 500,322 620,322 330,564" fill="#FFFFFF" opacity="0.3"/>
    <polygon points="690,564 860,322 926,322 760,564" fill="#FFFFFF" opacity="0.16"/>
    <rect x="218" y="322" width="764" height="242" rx="16" fill="none" stroke="#7C5A69" stroke-opacity="0.3" stroke-width="3" filter="url(#blur3)"/>
    <rect x="196" y="562" width="808" height="24" fill="url(#gold)"/>
    <rect x="196" y="562" width="808" height="3" fill="#FFF7E7" opacity="0.75"/>
    <rect x="196" y="300" width="808" height="4" fill="#FFFFFF" opacity="0.3"/>
  </g>

  <!-- base -->
  <rect x="196" y="600" width="808" height="670" rx="28" fill="url(#metal)"/>
  <rect x="196" y="600" width="808" height="670" rx="28" fill="none" stroke="#8E5F70" stroke-opacity="0.3" stroke-width="2"/>
  <rect x="208" y="612" width="784" height="646" rx="20" fill="url(#tray)"/>
  <rect x="208" y="612" width="784" height="14" fill="#000000" opacity="0.3"/>
  <rect x="208" y="612" width="784" height="646" rx="20" fill="none" stroke="#0E0710" stroke-opacity="0.5" stroke-width="2"/>
  {''.join(pans)}
  <rect x="208" y="1242" width="784" height="2" fill="#FFFFFF" opacity="0.12"/>
  <rect x="196" y="1196" width="808" height="4" fill="#FFFFFF" opacity="0.3"/>
  <ellipse cx="600" cy="1264" rx="380" ry="26" fill="#FFFFFF" opacity="0.14" filter="url(#blur18)"/>
{grain()}
</svg>
"""



# ---------------------------------------------------------------------------
# Serum dropper bottle
# ---------------------------------------------------------------------------
def serum():
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
{defs()}
  <defs>
    <linearGradient id="amber" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#8C4A17"/>
      <stop offset="0.12" stop-color="#C07C33"/>
      <stop offset="0.28" stop-color="#E9B96F"/>
      <stop offset="0.46" stop-color="#B96F2A"/>
      <stop offset="0.68" stop-color="#8A4715"/>
      <stop offset="0.86" stop-color="#C88A3F"/>
      <stop offset="1" stop-color="#74380D"/>
    </linearGradient>
    <linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="0.2" stop-color="#FFFFFF" stop-opacity="0.5"/>
      <stop offset="0.4" stop-color="#FFFFFF" stop-opacity="0.05"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  </defs>
{background()}
{pedestal(1265, 400)}

  <ellipse cx="600" cy="1262" rx="140" ry="22" fill="#5C2233" opacity="0.28" filter="url(#blur18)"/>

  <!-- bottle body -->
  <rect x="505" y="800" width="190" height="465" rx="30" fill="url(#amber)"/>
  <rect x="505" y="800" width="190" height="465" rx="30" fill="url(#glassShine)"/>
  <rect x="505" y="800" width="190" height="465" rx="30" fill="none" stroke="#5E2C08" stroke-opacity="0.35" stroke-width="2"/>
  <rect x="505" y="800" width="190" height="26" fill="#6B3A0F" opacity="0.55"/>
  <rect x="528" y="822" width="26" height="414" rx="13" fill="#FFFFFF" opacity="0.3" filter="url(#blur3)"/>
  <rect x="662" y="822" width="20" height="414" rx="10" fill="#3E1B04" opacity="0.32" filter="url(#blur3)"/>
  <rect x="536" y="1078" width="128" height="132" rx="10" fill="#F9E9EE" opacity="0.95"/>
  <rect x="552" y="1102" width="96" height="7" rx="3.5" fill="#7E1F86" opacity="0.55"/>
  <rect x="552" y="1120" width="68" height="5" rx="2.5" fill="#7E1F86" opacity="0.3"/>
  <rect x="552" y="1136" width="84" height="5" rx="2.5" fill="#D95FA2" opacity="0.42"/>
  <ellipse cx="560" cy="826" rx="24" ry="9" fill="#FFFFFF" opacity="0.38" filter="url(#blur8)"/>

  <!-- neck -->
  <rect x="562" y="766" width="76" height="40" rx="6" fill="#5C2F0B" opacity="0.9"/>

  <!-- gold collar -->
  <rect x="536" y="744" width="128" height="26" rx="6" fill="url(#gold)"/>
  <rect x="536" y="744" width="128" height="3" fill="#FFF7E7" opacity="0.85"/>

  <!-- black dropper cap -->
  <rect x="548" y="620" width="104" height="128" rx="12" fill="#241C29"/>
  <rect x="560" y="630" width="14" height="106" rx="7" fill="#FFFFFF" opacity="0.16" filter="url(#blur3)"/>
  <rect x="632" y="630" width="10" height="106" rx="5" fill="#000000" opacity="0.35" filter="url(#blur3)"/>
  <rect x="548" y="656" width="104" height="3" fill="#FFFFFF" opacity="0.14"/>

  <!-- rubber teat -->
  <path d="M566 620 C566 566 634 566 634 620 Z" fill="#2B2330"/>
  <path d="M572 616 C572 578 596 570 600 570 C590 588 586 602 586 616 Z" fill="#6B5B6D" opacity="0.55"/>
  <ellipse cx="600" cy="588" rx="26" ry="9" fill="#FFFFFF" opacity="0.14" filter="url(#blur8)"/>

  <!-- oil droplet -->
  <ellipse cx="748" cy="1240" rx="24" ry="18" fill="#C07C33" opacity="0.9" filter="url(#blur3)"/>
  <ellipse cx="742" cy="1234" rx="8" ry="6" fill="#FFFFFF" opacity="0.5" filter="url(#blur3)"/>
{grain()}
</svg>
"""


# ---------------------------------------------------------------------------
# Blush compact
# ---------------------------------------------------------------------------
def blush(shade, swatch=None):
    swatch = swatch or shade
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
{defs()}
  <defs>
    <linearGradient id="blushPan" x1="0.1" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="{lighten(shade, 0.3)}"/>
      <stop offset="0.45" stop-color="{shade}"/>
      <stop offset="1" stop-color="{darken(shade, 0.3)}"/>
    </linearGradient>
    <radialGradient id="blushTop" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="{lighten(shade, 0.16)}"/>
      <stop offset="0.7" stop-color="{shade}"/>
      <stop offset="1" stop-color="{darken(shade, 0.18)}"/>
    </radialGradient>
  </defs>
{background()}
{pedestal(1265, 420)}

  <ellipse cx="600" cy="1262" rx="250" ry="26" fill="#5C2233" opacity="0.28" filter="url(#blur18)"/>

  <!-- raised lid behind -->
  <g transform="translate(600 830) rotate(-8)">
    <ellipse cx="0" cy="0" rx="196" ry="150" fill="url(#metalDark)"/>
    <ellipse cx="0" cy="-6" rx="170" ry="126" fill="url(#mirror)"/>
    <ellipse cx="0" cy="-6" rx="170" ry="126" fill="none" stroke="#8E5F70" stroke-opacity="0.35" stroke-width="3"/>
    <path d="M-120 -60 C-60 -110 40 -115 110 -70 C60 -40 -40 -30 -120 -60 Z" fill="#FFFFFF" opacity="0.4"/>
    <ellipse cx="0" cy="0" rx="196" ry="150" fill="none" stroke="#7A4C5D" stroke-opacity="0.3" stroke-width="2"/>
  </g>

  <!-- compact base -->
  <g>
    <ellipse cx="600" cy="1090" rx="230" ry="176" fill="url(#metal)"/>
    <ellipse cx="600" cy="1078" rx="212" ry="160" fill="url(#metalDark)"/>
    <ellipse cx="600" cy="1078" rx="180" ry="134" fill="{darken(shade, 0.55)}" opacity="0.9"/>
    <ellipse cx="600" cy="1078" rx="158" ry="116" fill="url(#blushTop)"/>
    <ellipse cx="560" cy="1038" rx="86" ry="50" fill="{lighten(shade, 0.3)}" opacity="0.35" filter="url(#blur18)"/>
    <ellipse cx="600" cy="1078" rx="158" ry="116" fill="none" stroke="{darken(shade, 0.45)}" stroke-opacity="0.4" stroke-width="3"/>
    <ellipse cx="600" cy="1230" rx="230" ry="30" fill="#FFFFFF" opacity="0.16" filter="url(#blur18)"/>
    <ellipse cx="600" cy="1078" rx="212" ry="160" fill="none" stroke="#8E5F70" stroke-opacity="0.3" stroke-width="2"/>
  </g>

  <!-- powder swatch -->
  <g>
    <path d="M300 1236 C330 1204 392 1196 436 1212 C466 1223 462 1258 424 1268 C372 1282 310 1270 300 1236 Z" fill="{swatch}" opacity="0.75" filter="url(#blur8)"/>
    <path d="M330 1228 C356 1210 400 1208 424 1218 C442 1226 438 1248 412 1254 C376 1262 342 1250 330 1228 Z" fill="{lighten(swatch, 0.2)}" opacity="0.6" filter="url(#blur3)"/>
  </g>
{grain()}
</svg>
"""


def render(name, svg):
    svg_path = os.path.join(OUT_DIR, name + ".svg")
    png_path = os.path.join(OUT_DIR, name + ".png")
    with open(svg_path, "w", encoding="utf-8") as f:
        f.write(svg)
    data = resvg_py.svg_to_bytes(svg_string=svg, width=1200, height=1500)
    with open(png_path, "wb") as f:
        f.write(bytes(data))
    subprocess.run(
        ["convert", png_path, "-resize", "900x1125", "-quality", "86", "-strip", png_path.replace(".png", ".jpg")],
        check=True,
    )
    os.remove(svg_path)
    os.remove(png_path)
    print("rendered", name)


if __name__ == "__main__":
    os.makedirs(OUT_DIR, exist_ok=True)
    items = {
        "rouge-redvelvet": lipstick("#8E1226", "#8E1226"),
        "rouge-nudemocha": lipstick("#A97258", "#A97258"),
        "rouge-rosewood": lipstick("#A64A5C", "#A64A5C"),
        "rouge-burgundy": lipstick("#6B1733", "#6B1733"),
        "rouge-coral": lipstick("#E0594A", "#E0594A"),
        "palette-neutral": palette(NEUTRAL),
        "palette-bronze": palette(BRONZE),
        "mascara-noir": mascara(),
        "serum-vitamine": serum(),
        "blush-peche": blush("#D9826F"),
        "blush-berry": blush("#B23A6B"),
    }
    for n, s in items.items():
        render(n, s)
