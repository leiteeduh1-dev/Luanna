#!/usr/bin/env bash
# Instala tudo o que é preciso para criar artes de caneca (Inkscape, fontes, libs Python).
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq inkscape ghostscript librsvg2-bin imagemagick fontconfig \
  fonts-dejavu fonts-liberation fonts-open-sans fonts-roboto fonts-lato fonts-noto-core \
  fonts-noto-color-emoji fonts-bebas-neue fonts-comfortaa fonts-dancingscript fonts-lobster \
  fonts-lobstertwo fonts-montserrat fonts-league-spartan fonts-inter fonts-cabin \
  fonts-cabinsketch fonts-ebgaramond fonts-quicksand fonts-roboto-slab fonts-ubuntu fonts-cantarell >/dev/null
pip install -q pillow cairosvg reportlab numpy scipy
fc-cache -f >/dev/null
echo "Ferramentas de design instaladas."
