"""Kontaktbögen: viele Screenshots verkleinert auf wenige Bilder, zum schnellen Durchsehen.

Aufruf: python3 scripts/pruefen/kontaktbogen.py <ordner-mit-png> [spalten] [zellbreite] [zellhöhe]
Ergebnis: <ordner>/../bogen0.png, bogen1.png, … (je 25 Bilder, Dateiname rot darunter)
"""
import glob
import os
import sys

from PIL import Image, ImageDraw

folder = sys.argv[1]
cols = int(sys.argv[2]) if len(sys.argv) > 2 else 5
cw = int(sys.argv[3]) if len(sys.argv) > 3 else 360
ch = int(sys.argv[4]) if len(sys.argv) > 4 else 240
per = cols * 5
files = sorted(glob.glob(os.path.join(folder, '*.png')) + glob.glob(os.path.join(folder, '*.webp')))
outdir = os.path.dirname(os.path.abspath(folder.rstrip('/')))
for k in range(0, len(files), per):
    part = files[k:k + per]
    rows = (len(part) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cw, rows * (ch + 14)), 'white')
    d = ImageDraw.Draw(sheet)
    for i, f in enumerate(part):
        im = Image.open(f).convert('RGBA')
        bg = Image.new('RGBA', im.size, (200, 200, 200, 255))  # Grau zeigt transparente Flächen
        bg.alpha_composite(im)
        im = bg.convert('RGB')
        im.thumbnail((cw - 4, ch))
        x, y = (i % cols) * cw, (i // cols) * (ch + 14)
        sheet.paste(im, (x, y))
        d.text((x + 2, y + ch + 1), os.path.basename(f)[:58], fill=(200, 0, 0))
    name = os.path.join(outdir, f'bogen{k // per}.png')
    sheet.save(name)
    print(name)
