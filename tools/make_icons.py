"""App icons for Math Adventure 360: an original star guide with a plus sign. python3 make_icons.py <folder>"""
import sys, math
from PIL import Image, ImageDraw

def draw(S, k):
    M = 4; s = S * M; im = Image.new('RGB', (s, s), (37, 99, 235)); d = ImageDraw.Draw(im); c = s / 2
    pts = []
    for i in range(10):
        a = math.radians(-90 + i * 36); r = s * (.40 if i % 2 == 0 else .21) * k
        pts.append((c + r * math.cos(a), c + s * .02 * k + r * math.sin(a)))
    d.polygon(pts, fill=(255, 209, 102))
    for dx in (-.075, .075):
        x = c + s * dx * k; y = c - s * .01 * k; r = s * .028 * k
        d.ellipse([x - r, y - r, x + r, y + r], fill=(36, 48, 86))
    d.arc([c - s*.07*k, c + s*.01*k, c + s*.07*k, c + s*.11*k], 20, 160, fill=(36, 48, 86), width=int(s*.018*k))
    x, y, L, w = c + s*.27*k, c - s*.27*k, s*.09*k, s*.033*k
    d.rounded_rectangle([x-L, y-w/2, x+L, y+w/2], radius=w/2, fill='white'); d.rounded_rectangle([x-w/2, y-L, x+w/2, y+L], radius=w/2, fill='white')
    x, y = c - s*.28*k, c + s*.27*k
    d.rounded_rectangle([x-L, y-w/2, x+L, y+w/2], radius=w/2, fill='white')
    return im.resize((S, S), Image.LANCZOS)

out = sys.argv[1]
draw(192, 1).save(out + '/icon-192.png'); draw(512, 1).save(out + '/icon-512.png')
draw(512, .78).save(out + '/icon-mask-512.png'); draw(180, .92).save(out + '/apple-touch-icon.png')
