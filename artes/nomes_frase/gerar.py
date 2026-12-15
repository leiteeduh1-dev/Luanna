#!/usr/bin/env python3
"""Canecas frente e verso: nome manuscrito (frente) + frase com coração (verso).

Uso: python3 artes/nomes_frase/gerar.py
"""
import subprocess
from pathlib import Path

from PIL import ImageFont

AQUI = Path(__file__).parent
FONTE_NOME = "/usr/local/share/fonts/google/Sacramento.ttf"
FONTE_FRASE = "/usr/share/fonts/opentype/inter/Inter-Regular.otf"

NOMES = [
    "Fabiola", "Bruna Pires", "Flávia", "Aryanna", "Bruna Cristina", "Cristina",
    "Dilma", "Adriana", "Francisca", "João", "Morgana", "Losenil", "Teania",
    "Benedito", "Jucilene",
]

W, H = 2362, 1122            # 20 x 9,5 cm @ 300 DPI
FRENTE_X, VERSO_X = W / 4, 3 * W / 4
LARG_MAX = 780               # largura máx. do nome (px) -> ~6,6 cm, longe da emenda e da alça
TAM_NOME = 320               # tamanho base do nome
COR = "#1a1a1a"


def medir(fonte, tam, texto):
    f = ImageFont.truetype(fonte, tam)
    x0, y0, x1, y1 = f.getbbox(texto, anchor="ls")
    return x0, y0, x1, y1


def svg_caneca(nome):
    # Ajusta o tamanho do nome para caber na largura segura
    tam = TAM_NOME
    x0, y0, x1, y1 = medir(FONTE_NOME, tam, nome)
    if x1 - x0 > LARG_MAX:
        tam = int(tam * LARG_MAX / (x1 - x0))
        x0, y0, x1, y1 = medir(FONTE_NOME, tam, nome)
    # centraliza pela tinta real (não pela caixa da fonte), compensando os floreios
    nx = FRENTE_X - (x0 + x1) / 2
    ny = H / 2 - (y0 + y1) / 2

    coracao = ("M0,26 C-6,20 -38,0 -38,-22 C-38,-38 -26,-46 -15,-46 C-6,-46 -1,-40 0,-34 "
               "C1,-40 6,-46 15,-46 C26,-46 38,-38 38,-22 C38,0 6,20 0,26 Z")

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="20cm" height="9.5cm" viewBox="0 0 {W} {H}">
  <!-- FRENTE: nome -->
  <text x="{nx:.1f}" y="{ny:.1f}" font-family="Sacramento" font-size="{tam}" fill="{COR}"
        stroke="{COR}" stroke-width="1.6" stroke-linejoin="round">{nome}</text>
  <!-- VERSO: frase -->
  <g fill="{COR}" font-family="Inter" font-weight="400" text-anchor="middle">
    <text x="{VERSO_X}" y="455" font-size="52">O que você faz importa.</text>
    <text x="{VERSO_X}" y="550" font-size="63">Quem você é, ainda mais.</text>
  </g>
  <path d="{coracao}" transform="translate({VERSO_X},668) scale(1.05)" fill="none"
        stroke="{COR}" stroke-width="3.4" stroke-linejoin="round"/>
</svg>
'''


def slug(n):
    import unicodedata
    s = unicodedata.normalize("NFKD", n).encode("ascii", "ignore").decode()
    return s.lower().replace(" ", "_")


if __name__ == "__main__":
    raiz = AQUI.parent.parent
    for i, nome in enumerate(NOMES, 1):
        arq = AQUI / f"{i:02d}_{slug(nome)}.svg"
        arq.write_text(svg_caneca(nome), encoding="utf-8")
        subprocess.run(["python3", "tools/caneca.py", str(arq.relative_to(raiz))], cwd=raiz, check=True)
