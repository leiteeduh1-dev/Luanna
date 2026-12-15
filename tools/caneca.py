#!/usr/bin/env python3
"""Exporta arte de caneca (SVG) para arquivos prontos para impressão + mockup.

Uso:
  python3 tools/caneca.py arte.svg [--formato 325ml|450ml|magica|chopp] [--espelhar]

Gera em saida/<nome>/:
  <nome>_impressao_300dpi.png   PNG sRGB 300 DPI no tamanho exato da área de impressão
  <nome>_impressao.pdf          PDF vetorial (Inkscape) no tamanho exato
  <nome>_espelhado.png          (opcional) versão espelhada para papel de sublimação
  <nome>_mockup.png             prévia da arte aplicada na caneca
"""
import argparse
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

DPI = 300
# Área de impressão em cm (largura x altura) — padrões de sublimação no Brasil
FORMATOS = {
    "325ml": (21.0, 9.5),   # caneca 11oz padrão (cerâmica / mágica) — padrão do estúdio
    "450ml": (22.0, 10.5),  # caneca 15oz
    "magica": (21.0, 9.5),
    "chopp": (23.0, 13.0),  # caneca chopp/jateada 475ml (aprox.)
}


def cm2px(cm):
    return round(cm / 2.54 * DPI)


def exportar(svg: Path, formato: str, espelhar: bool):
    w_cm, h_cm = FORMATOS[formato]
    w, h = cm2px(w_cm), cm2px(h_cm)
    out = Path("saida") / svg.stem
    out.mkdir(parents=True, exist_ok=True)
    png = out / f"{svg.stem}_impressao_300dpi.png"
    pdf = out / f"{svg.stem}_impressao.pdf"

    subprocess.run(["inkscape", str(svg), "--export-type=png", f"--export-filename={png}",
                    f"--export-width={w}", f"--export-height={h}",
                    "--export-background-opacity=0"], check=True, capture_output=True)
    subprocess.run(["inkscape", str(svg), "--export-type=pdf", f"--export-filename={pdf}",
                    "--export-text-to-path"], check=True, capture_output=True)

    img = Image.open(png).convert("RGBA")
    img.save(png, dpi=(DPI, DPI))
    if espelhar:
        img.transpose(Image.FLIP_LEFT_RIGHT).save(out / f"{svg.stem}_espelhado.png", dpi=(DPI, DPI))
    frente = mockup(img, None, 0.25, alca="esquerda")
    verso = mockup(img, None, 0.75, alca="direita")
    duo = Image.new("RGB", (frente.width + verso.width - 200, frente.height), (236, 233, 228))
    duo.paste(verso, (frente.width - 200, 0))
    duo.paste(frente.crop((0, 0, frente.width - 100, frente.height)), (0, 0))
    duo.save(out / f"{svg.stem}_mockup.png")
    print(f"OK  {w}x{h}px @ {DPI} DPI ({w_cm}x{h_cm} cm) -> {out}/")


def mockup(arte: Image.Image, destino, frente_centro: float = 0.25, alca: str = "esquerda"):
    """Mockup realista: projeta a faixa num cilindro. A alça fica na emenda da arte:
    frente (0.25) -> alça à esquerda; verso (0.75) -> alça à direita.

    frente_centro: posição horizontal (0..1) do arquivo que fica de frente para quem olha.
    """
    import numpy as np
    W, H = 1400, 1100
    DIAM_CM, ALT_CM = 8.2, 9.6                    # caneca 325ml real
    bh, top = 760, 190
    bw = int(bh * DIAM_CM / ALT_CM)
    x0 = (W - bw) // 2 + (70 if alca == "esquerda" else -70)
    x1 = x0 + bw
    ry = 34  # achatamento das elipses (perspectiva)
    bg = Image.new("RGB", (W, H), (236, 233, 228))
    # sombra no chão
    sh = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sh).ellipse((x0 - 120, top + bh - 10, x1 + 120, top + bh + 70), fill=140)
    bg.paste((170, 165, 158), mask=sh.filter(ImageFilter.GaussianBlur(28)))
    d = ImageDraw.Draw(bg)
    # alça
    if alca == "esquerda":
        caixa = (x0 - 200, top + 130, x0 + 70, top + 560)
    else:
        caixa = (x1 - 70, top + 130, x1 + 200, top + 560)
    d.rounded_rectangle(caixa, radius=140, outline=(225, 225, 225), width=64)
    d.rounded_rectangle((caixa[0] + 4, caixa[1] + 4, caixa[2] - 4, caixa[3] - 4), radius=136,
                        outline=(248, 248, 248), width=50)

    # corpo: projeção cilíndrica da arte via numpy
    a = np.asarray(arte.convert("RGBA")).astype(np.float32) / 255.0
    ah, aw = a.shape[:2]
    px_cm = bh / ALT_CM                          # pixels de mockup por cm
    area_w_cm = aw / DPI * 2.54
    faixa_h = int(ah / DPI * 2.54 * px_cm)
    t = (np.arange(bw) + 0.5) / bw * 2 - 1
    theta = np.arcsin(t)                          # -pi/2..pi/2
    x_cm = frente_centro * area_w_cm + theta * DIAM_CM / 2
    fora = (x_cm < 0) | (x_cm >= area_w_cm)
    sx = np.clip((x_cm / area_w_cm * aw).astype(int), 0, aw - 1)
    sy = np.clip((np.arange(faixa_h) / faixa_h * ah).astype(int), 0, ah - 1)
    tira = a[sy][:, sx].copy()                    # faixa_h x bw x 4
    tira[:, fora, 3] = 0
    corpo = np.ones((bh, bw, 3), np.float32) * 0.985
    oy = (bh - faixa_h) // 2
    al = tira[..., 3:4]
    # tinta de sublimação: multiplica sobre o branco da caneca (fundo branco da arte some)
    corpo[oy:oy + faixa_h] = corpo[oy:oy + faixa_h] * ((1 - al) + tira[..., :3] * al)
    # sombreamento cilíndrico + brilho especular
    luz = 0.62 + 0.38 * np.cos(theta + 0.35)
    brilho = 0.35 * np.exp(-((t + 0.42) ** 2) / 0.006)
    corpo = np.clip(corpo * luz[None, :, None] + brilho[None, :, None], 0, 1)
    corpo_img = Image.fromarray((corpo * 255).astype(np.uint8))
    mask = Image.new("L", (bw, bh + ry), 0)
    md = ImageDraw.Draw(mask)
    md.rectangle((0, 0, bw, bh), fill=255)
    md.ellipse((0, bh - ry, bw, bh + ry), fill=255)
    corpo_full = Image.new("RGB", (bw, bh + ry))
    corpo_full.paste(corpo_img, (0, 0))
    corpo_full.paste(corpo_img.crop((0, bh - 1, bw, bh)).resize((bw, ry)), (0, bh))
    bg.paste(corpo_full, (x0, top), mask)
    # boca da caneca
    d.ellipse((x0, top - ry, x1, top + ry), fill=(246, 246, 246), outline=(210, 210, 210), width=3)
    d.ellipse((x0 + 16, top - ry + 10, x1 - 16, top + ry - 10), fill=(218, 215, 211))
    if destino:
        bg.save(destino)
    return bg


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("svg", type=Path)
    ap.add_argument("--formato", default="325ml", choices=FORMATOS)
    ap.add_argument("--espelhar", action="store_true")
    a = ap.parse_args()
    if not a.svg.exists():
        sys.exit(f"arquivo não encontrado: {a.svg}")
    exportar(a.svg, a.formato, a.espelhar)
