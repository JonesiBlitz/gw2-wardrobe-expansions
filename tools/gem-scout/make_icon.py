"""Generates gem_scout.ico (a faceted blue gem) with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

S = 1024  # draw big, shrink for smooth edges
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
c = lambda x, y: (int(x * S), int(y * S))
top_l, top_r = c(0.26, 0.20), c(0.74, 0.20)
left, right = c(0.06, 0.40), c(0.94, 0.40)
bot = c(0.50, 0.94)
girdle_l, girdle_r = c(0.32, 0.40), c(0.68, 0.40)
crown_mid = c(0.50, 0.20)
d.polygon([top_l, top_r, right, bot, left], fill=(40, 120, 210))                    # body
d.polygon([top_l, crown_mid, girdle_l], fill=(120, 200, 255))                         # crown facets
d.polygon([crown_mid, top_r, girdle_r], fill=(70, 160, 235))
d.polygon([top_l, girdle_l, left], fill=(90, 180, 250))
d.polygon([top_r, right, girdle_r], fill=(55, 140, 220))
d.polygon([crown_mid, girdle_l, girdle_r], fill=(150, 220, 255))
d.polygon([left, girdle_l, bot], fill=(30, 100, 190))                                 # pavilion facets
d.polygon([girdle_l, girdle_r, bot], fill=(45, 125, 215))
d.polygon([girdle_r, right, bot], fill=(25, 85, 165))
outline = (15, 50, 110)
for poly in ([top_l, top_r, right, bot, left],):
    d.line(poly + [poly[0]], fill=outline, width=int(S * 0.018), joint="curve")
d.line([left, right], fill=outline, width=int(S * 0.012))
# little "scan" corner brackets so it reads as a scanner, not just a gem
b, w = 0.04, int(S * 0.03)
for (x0, y0, dx, dy) in [(b, b, 1, 1), (1 - b, b, -1, 1), (b, 1 - b, 1, -1), (1 - b, 1 - b, -1, -1)]:
    px, py = c(x0, y0)
    d.line([(px + dx * int(S * 0.16), py), (px, py), (px, py + dy * int(S * 0.16))], fill=(255, 90, 60), width=w, joint="curve")
out = Path(__file__).with_name("gem_scout.ico")
img.resize((256, 256), Image.LANCZOS).save(out, sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
print("wrote", out)
