#!/usr/bin/env python3
"""Caneca 'Irmão' — arte própria (texto em vetor + ilustrações Noto Emoji, licença Apache 2.0).
Fundo azul, 21 x 9,5 cm @ 300 DPI. Uso: python3 artes/irmao/gerar.py
"""
import math
import random
import re
from pathlib import Path

from PIL import ImageFont

AQUI = Path(__file__).parent
W, H = 2480, 1122
F_MARC = ("Caveat Brush", "/usr/local/share/fonts/google/CaveatBrush.ttf")
F_SCRIPT = ("Kaushan Script", "/usr/local/share/fonts/google/KaushanScript.ttf")
TINTA = "#0f2240"
PINCEL = "#5d93d6"
DETALHE = "#3f74b8"

random.seed(11)
partes = []


def largura(fonte, tam, texto):
    f = ImageFont.truetype(fonte[1], tam)
    x0, _, x1, _ = f.getbbox(texto, anchor="ls")
    return x1 - x0


def txt(texto, fonte, tam, cx, y, maxw=700, cor=TINTA, rot=0):
    w = largura(fonte, tam, texto)
    if w > maxw:
        tam = int(tam * maxw / w)
    t = f' transform="rotate({rot} {cx} {y})"' if rot else ""
    partes.append(f'<text x="{cx}" y="{y}" font-family="{fonte[0]}" font-size="{tam}" '
                  f'text-anchor="middle" fill="{cor}"{t}>{texto}</text>')


def pincelada(cx, cy, w, h, rot=-2, op=0.55, cor=PINCEL):
    """Faixa de pincel com bordas irregulares."""
    pts = []
    n = 18
    for i in range(n + 1):
        pts.append((-w / 2 + w * i / n, -h / 2 + random.uniform(-h * .12, h * .08)))
    pts.append((w / 2 + random.uniform(0, h * .3), 0))
    for i in range(n, -1, -1):
        pts.append((-w / 2 + w * i / n, h / 2 + random.uniform(-h * .08, h * .12)))
    pts.append((-w / 2 - random.uniform(0, h * .3), 0))
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + " Z"
    partes.append(f'<path d="{d}" fill="{cor}" opacity="{op}" '
                  f'transform="translate({cx},{cy}) rotate({rot})"/>')


def risquinhos(cx, cy, n=3, ang=-60, tam=40, gap=34):
    """Gotinhas/traços decorativos."""
    for i in range(n):
        x = cx + (i - (n - 1) / 2) * gap
        y = cy + random.uniform(-6, 6)
        a = math.radians(ang)
        dx, dy = math.cos(a) * tam / 2, math.sin(a) * tam / 2
        partes.append(f'<line x1="{x - dx:.1f}" y1="{y - dy:.1f}" x2="{x + dx:.1f}" y2="{y + dy:.1f}" '
                      f'stroke="{DETALHE}" stroke-width="11" stroke-linecap="round"/>')


def onda(x0, x1, y, amp=18, cor=DETALHE, esp=14, op=0.8):
    d = f"M{x0},{y} C{x0 + (x1 - x0) * .3},{y - amp} {x0 + (x1 - x0) * .6},{y + amp} {x1},{y - amp * .3}"
    partes.append(f'<path d="{d}" fill="none" stroke="{cor}" stroke-width="{esp}" '
                  f'stroke-linecap="round" opacity="{op}"/>')


_n = [0]


def emoji(cod, x, y, tam, rot=0):
    """Insere um emoji Noto (SVG vetorial) com ids prefixados para não colidirem."""
    s = (AQUI / "emoji" / f"{cod}.svg").read_text(encoding="utf-8")
    s = re.sub(r"<\?xml[^>]*\?>", "", s)
    _n[0] += 1
    p = f"e{_n[0]}_"
    s = re.sub(r'id="([^"]+)"', lambda m: f'id="{p}{m.group(1)}"', s)
    s = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{p}{m.group(1)})', s)
    s = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{p}{m.group(1)}"', s)
    vb = re.search(r'viewBox="([^"]+)"', s).group(1)
    corpo = re.sub(r"^.*?<svg[^>]*>", "", s, flags=re.S)
    corpo = re.sub(r"</svg>\s*$", "", corpo.strip())
    g = f' transform="rotate({rot} {x + tam / 2} {y + tam / 2})"' if rot else ""
    partes.append(f'<g{g}><svg x="{x}" y="{y}" width="{tam}" height="{tam}" viewBox="{vb}">{corpo}</svg></g>')


# ---------------- PAINEL 1 (cx 413) ----------------
P1 = 413
pincelada(P1 - 150, 95, 330, 55, -8, 0.5)
txt("Não", F_MARC, 240, P1, 270)
txt("a gente não é", F_SCRIPT, 110, P1, 400, rot=-3)
txt("apenas amigos", F_MARC, 145, P1, 535, maxw=600)
risquinhos(P1, 600, 3, -65)
pincelada(P1, 690, 640, 100, -1.5)
txt("Nós somos Irmãos", F_MARC, 128, P1, 725, maxw=580)
txt("sim Irmãos", F_MARC, 180, P1, 885, maxw=600)
risquinhos(P1 - 80, 935, 4, -60, 30, 28)
txt("Irmãos que Deus uniu", F_SCRIPT, 78, P1 - 30, 1030, maxw=530)
emoji("1f499", P1 + 255, 955, 85, 12)

# ---------------- PAINEL 2 (cx 1240) ----------------
P2 = 1240
pincelada(P2 - 230, 300, 260, 200, -12, 0.45)
emoji("1f44b", P2 - 355, 120, 250, -6)
txt("Irmãos do", F_MARC, 125, P2 + 110, 205, maxw=470)
txt("coração", F_MARC, 175, P2 + 110, 355, maxw=480)
risquinhos(P2 + 300, 435, 2, -60)
txt("E eu sou tão grato", F_SCRIPT, 100, P2, 560, rot=-3)
pincelada(P2, 625, 640, 95, -1)
txt("a Deus por isso...", F_MARC, 135, P2, 665, maxw=660)
risquinhos(P2 - 320, 760, 3, -60, 32, 30)
txt("E eu só queria", F_SCRIPT, 105, P2, 840, rot=-3)
txt("te dizer", F_MARC, 160, P2 - 130, 1000)
emoji("1faf6", P2 + 150, 860, 210, 4)

# ---------------- PAINEL 3 (cx 2067) ----------------
P3 = 2067
pincelada(P3 + 260, 95, 320, 55, 6, 0.5)
emoji("2615", P3 - 385, 175, 220, -4)
emoji("1f499", P3 - 325, 55, 105, -10)
risquinhos(P3 - 375, 140, 2, -50, 30, 30)
txt("que você é", F_SCRIPT, 85, P3 + 105, 170, maxw=420)
txt("Meu amigo", F_MARC, 115, P3 + 105, 280, maxw=420)
txt("Irmão? não...", F_MARC, 115, P3 + 105, 390, maxw=420)
txt("Meu irmão", F_SCRIPT, 115, P3, 530, rot=-3)
pincelada(P3, 640, 480, 110, -2)
txt("amigo", F_MARC, 195, P3, 705)
risquinhos(P3 + 290, 620, 3, -60, 30, 28)
txt("Presente de Deus pra mim", F_SCRIPT, 80, P3, 830, maxw=600, rot=-2)
# NOME EM DESTAQUE
pincelada(P3, 958, 600, 165, -3, 0.95, "#1f5fae")
txt("Fabiano", F_SCRIPT, 170, P3, 1015, maxw=520, cor="#ffffff", rot=-3)
emoji("2728", P3 + 270, 870, 75)
risquinhos(P3 - 330, 900, 2, -60, 30, 28)

# ondas decorativas nas emendas entre painéis

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="21cm" height="9.5cm" viewBox="0 0 {W} {H}">
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d4e8fb"/><stop offset="1" stop-color="#b4d5f4"/>
    </linearGradient>
  </defs>
  <rect width="{W}" height="{H}" fill="url(#fundo)"/>
  {chr(10).join(partes)}
</svg>'''
(AQUI / "caneca_irmao.svg").write_text(svg, encoding="utf-8")
print("SVG ok")
