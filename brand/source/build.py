# Builds the Checkpoint logo files from one geometry: symbol, small-size cut, wordmark outlines, lockups, colours.
# Run: python build.py   (needs fonttools; Geist is OFL, logo use allowed)
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ICI = Path(__file__).parent
OUT = ICI.parent / "logo"
OUT.mkdir(exist_ok=True)

# Brand colours (walnut-tan)
NOYER, BEIGE, BEIGE_FONCE, CREME = "#17120c", "#c9a582", "#9c7654", "#ece6dc"

# --- symbol on a 256 grid: a rounded pole, two squares on a diagonal (a checkered flag reduced to its idea)
def drapeau(pole_x, pole_w, top, bottom, sq_x, sq_w, sq_h):
    r = pole_w / 2
    pole = (f"M{pole_x} {top + r}a{r} {r} 0 0 1 {pole_w} 0v{bottom - top - pole_w}"
            f"a{r} {r} 0 0 1 {-pole_w} 0z")
    a = f"M{sq_x} {top + 4}h{sq_w}v{sq_h}h{-sq_w}z"
    b = f"M{sq_x + sq_w} {top + 4 + sq_h}h{sq_w}v{sq_h}h{-sq_w}z"
    return pole, a + b

SYMBOLE = drapeau(52, 24, 36, 212, 84, 60, 44)     # gap pole-cloth 8 (of 256)
PETIT = drapeau(28, 40, 30, 222, 84, 72, 54)       # 16-32 px cut: thicker pole, gap 16

def svg(w, h, corps, titre="Checkpoint"):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img">'
            f"<title>{titre}</title>{corps}</svg>\n")

def symbole(geo, pole_c, drap_c, tx=0, ty=0, s=1):
    pole, drap = geo
    g = f'<g transform="translate({tx} {ty}) scale({s})">' if (tx or ty or s != 1) else "<g>"
    return f'{g}<path fill="{pole_c}" d="{pole}"/><path fill="{drap_c}" d="{drap}"/></g>'

# --- wordmark: "Checkpoint" in Geist SemiBold (600), outlined, tracking -1.5 %
vf = TTFont(ICI / "Geist-VF.ttf")
font = instancer.instantiateVariableFont(vf, {"wght": 600})
gs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]
upm = font["head"].unitsPerEm
cap = font["OS/2"].sCapHeight

def mot(texte, cap_px, x0, baseline):
    s = cap_px / cap
    pen = SVGPathPen(gs)
    x = 0
    for ch in texte:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x0 + x * s, baseline)))
        x += hmtx[g][0] - 0.015 * upm
    largeur = (x + 0.015 * upm) * s
    return pen.getCommands(), largeur

# horizontal lockup: symbol 256 high, cap height 104 centred on the symbol's optical centre (124)
CAP = 104
d_mot, L = mot("Checkpoint", CAP, 0, 0)
GAP = 36
LX = 212 + GAP                      # symbol ink ends at x=204, start the word after a gap
W = int(LX + L + 8)

def horizontal(pole_c, drap_c, mot_c):
    d, _ = mot("Checkpoint", CAP, LX, 124 + CAP / 2)
    corps = symbole(SYMBOLE, pole_c, drap_c) + f'<path fill="{mot_c}" d="{d}"/>'
    return svg(W - 40, 256, f'<g transform="translate(-40 0)">{corps}</g>')

def empile(pole_c, drap_c, mot_c):
    cap2 = 64
    _, l2 = mot("Checkpoint", cap2, 0, 0)
    w = int(max(l2, 256) + 32)
    d, _ = mot("Checkpoint", cap2, (w - l2) / 2, 256 + 40 + cap2)
    return svg(w, 256 + 40 + cap2 + 24, symbole(SYMBOLE, pole_c, drap_c, tx=(w - 256) / 2) + f'<path fill="{mot_c}" d="{d}"/>')

fichiers = {
    "checkpoint-symbole.svg": svg(256, 256, symbole(SYMBOLE, NOYER, BEIGE_FONCE)),
    "checkpoint-symbole-sombre.svg": svg(256, 256, symbole(SYMBOLE, CREME, BEIGE)),
    "checkpoint-symbole-noir.svg": svg(256, 256, symbole(SYMBOLE, "#000", "#000")),
    "checkpoint-symbole-petit.svg": svg(256, 256, symbole(PETIT, NOYER, BEIGE_FONCE)),
    "checkpoint-symbole-petit-sombre.svg": svg(256, 256, symbole(PETIT, CREME, BEIGE)),
    "checkpoint-horizontal.svg": horizontal(NOYER, BEIGE_FONCE, NOYER),
    "checkpoint-horizontal-sombre.svg": horizontal(CREME, BEIGE, CREME),
    "checkpoint-horizontal-noir.svg": horizontal("#000", "#000", "#000"),
    "checkpoint-empile.svg": empile(NOYER, BEIGE_FONCE, NOYER),
    "checkpoint-empile-sombre.svg": empile(CREME, BEIGE, CREME),
    "checkpoint-mot.svg": svg(int(L + 16), 140, f'<path fill="{NOYER}" d="{mot("Checkpoint", CAP, 8, 18 + CAP)[0]}"/>'),
}
for nom, contenu in fichiers.items():
    (OUT / nom).write_text(contenu, encoding="utf-8")
print("écrit :", ", ".join(fichiers), f"| horizontal {W}x256")
