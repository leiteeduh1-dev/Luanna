#!/usr/bin/env python3
"""Caneca Adriana/Meire em 21 x 7,5 cm, completando as laterais com elementos da própria arte."""
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

AQUI = Path(__file__).parent
src = Image.open(AQUI / "original.jpg").convert("RGB")
W, H = 2480, 886                     # 21 x 7,5 cm @ 300 DPI
SPLIT = 805
ESC = H / src.height

# --- base: cada metade ampliada e centralizada na sua metade da caneca
out = Image.new("RGB", (W, H), "white")
for i, (a, b) in enumerate([(0, SPLIT), (SPLIT, src.width)]):
    p = src.crop((a, 0, b, src.height))
    p = p.resize((round(p.width * ESC), H), Image.LANCZOS)
    p = p.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    out.paste(p, (i * W // 2 + (W // 2 - p.width) // 2, 0))

# --- elementos recortados da arte original (x, y, w, h)
EL = {
    "coracao1": (50, 89, 42, 38), "coracao2": (76, 622, 56, 49), "coracao3": (263, 214, 43, 38),
    "coracao4": (702, 606, 53, 47), "coracao5": (534, 222, 48, 42), "coracao6": (419, 49, 43, 39),
    "ramo_e": (39, 158, 92, 140), "ramo_d": (690, 401, 80, 150),
    "lavanda": (41, 404, 96, 192), "flor_laranja": (662, 166, 118, 153),
}


def limpar(s):
    """Mantém só o elemento principal do recorte; o resto vira branco puro."""
    import numpy as np
    from scipy import ndimage
    a = np.asarray(s).copy()
    m = ndimage.binary_dilation(a.min(axis=2) < 235, iterations=3)
    lab, n = ndimage.label(m)
    if n > 1:
        maior = 1 + np.argmax(ndimage.sum(m, lab, range(1, n + 1)))
        m = ndimage.binary_dilation(lab == maior, iterations=2)
    a[~m] = 255
    return Image.fromarray(a)


def sprite(nome, escala=1.0, giro=0):
    x, y, w, h = EL[nome]
    s = src.crop((x - 3, y - 3, x + w + 3, y + h + 3))
    s = limpar(s)
    s = s.resize((round(s.width * ESC * escala), round(s.height * ESC * escala)), Image.LANCZOS)
    if giro:
        s = s.rotate(giro, resample=Image.BICUBIC, expand=True, fillcolor="white")
    return s


def por(nome, cx, cy, escala=1.0, giro=0):
    """Aplica o elemento centrado em (cx, cy) com 'multiplicar' (fundo branco some sem recorte)."""
    s = sprite(nome, escala, giro)
    x, y = int(cx - s.width / 2), int(cy - s.height / 2)
    reg = out.crop((x, y, x + s.width, y + s.height))
    out.paste(ImageChops.multiply(reg, s), (x, y))


# Faixa central (entre o nome e a mensagem) ~ x 1095..1390
por("flor_laranja", 1238, 150, 0.95, -8)
por("coracao3", 1150, 330, 1.0, 10)
por("coracao4", 1330, 380, 0.9, -12)
por("lavanda", 1240, 560, 0.95, 6)
por("ramo_d", 1170, 790, 0.7, 35)
por("coracao2", 1330, 770, 0.85, 8)

# Lateral esquerda (x 0..130) e direita (x 2320..2480) — se encontram embaixo da alça
por("coracao1", 62, 95, 1.0, -10)
por("ramo_e", 66, 300, 0.8, -8)
por("coracao5", 58, 540, 0.95, 12)
por("coracao6", 70, 790, 1.0, -6)
por("coracao4", 2420, 120, 0.9, 10)
por("ramo_d", 2410, 450, 0.75, -6)
por("coracao3", 2425, 760, 1.0, -10)

# Bolinhas pretas, no mesmo tamanho/tom das originais
d = ImageDraw.Draw(out)
random.seed(7)
bolinhas = [(25, 200), (110, 190), (30, 420), (112, 640), (40, 690), (105, 860),
            (1120, 60), (1355, 70), (1125, 240), (1360, 250), (1240, 330), (1120, 470),
            (1365, 520), (1130, 640), (1350, 640), (1250, 860), (1120, 860),
            (2380, 40), (2460, 290), (2360, 320), (2470, 600), (2370, 620), (2460, 860)]
for x, y in bolinhas:
    r = random.choice([5, 6, 6, 7])
    d.ellipse((x - r, y - r, x + r, y + r), fill=(20, 20, 20))

destino = AQUI.parent.parent / "entregas" / "adriana_meire" / "caneca_adriana_21x7,5cm.png"
out.save(destino, dpi=(300, 300))
print("OK", destino)
