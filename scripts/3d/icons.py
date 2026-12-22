"""Mây, vật rời, bệ của Ớt, sân khấu. Dùng: python scripts/3d/icons.py [may|vat|be|san] [tên ...]. Icon và nút: bieutuong.py."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import kit, scenes
from kit import *

# ---------- mây ----------
def may(only=()):
    from PIL import Image, ImageOps
    for i, seed in enumerate((3, 8, 14)):
        reset(False); cloud((0, 0, 0), 1, 'white', seed)
        if i: cloud((.95 if i == 1 else -.98, .1, -.08), .62, 'white', seed + 1)
        lights(False); r = fit(8, pad=1.04); p = f'{kit.OUT}/may/{i + 1}.webp'; render(p, 640, round(640 / r))
        im = Image.open(p).convert('RGBA'); al = im.getchannel('A'); g = ImageOps.autocontrast(im.convert('L'), cutoff=1, mask=al.point(lambda v: 255 if v > 250 else 0))
        for ten, dam, nhat in (('', '#e3edfb', '#ffffff'), ('-dem', '#2b3c66', '#40558a')):
            n = ImageOps.colorize(g, dam, nhat).convert('RGBA'); n.putalpha(al); n.save(p.replace('.webp', ten + '.webp'), 'WEBP', quality=84, method=6)

# ---------- vật rời lấy từ các đảo ----------
def vat(only=()):
    kit.BARE = True
    for n in only or ('house', 'bank', 'gift', 'family', 'chat', 'gold', 'vault'):
        for night in (False, True):
            reset(night); getattr(scenes, n)(); lights(); fit(16); render(f"{kit.OUT}/vat/{n}{'-dem' if night else ''}.webp", 400)
    kit.BARE = False

# ---------- bệ của Ớt và sân khấu đặt điện thoại ----------
GRASS = [(scenes.G1, scenes.S1, 'green', 'leaf'), (scenes.G2, scenes.S2, '#2fae86', 'leaf'), (scenes.G3, scenes.S3, 'orange', '#ffa53d'), (scenes.G4, scenes.S4, scenes.PK, '#ff8fc0'), (scenes.G5, scenes.S5, scenes.VL, '#a57bff'), (scenes.G6, scenes.S6, 'green', 'leaf')]
def be(only=()):
    for i, (g, s, a, b) in enumerate(GRASS):
        for night in (False, True):
            reset(night); island(1.15, g, s, seed=60 + i, depth=.95); bush((-.8, .2, 0), .9, a); flower((.72, -.5, 0), 'white', .15); flower((-.55, -.72, 0), 'gold', .13); flower((.86, -.3, 0), 'red' if i != 3 else 'violet', .12)
            lights(); fit(21, pad=1.02); render(f'{kit.OUT}/be/{i + 1}{"-dem" if night else ""}.webp', 680, 453)
def san(only=()):
    for i, (g, s, a, b) in enumerate(GRASS):
        for night in (False, True):
            reset(night); island(2.6, g, s, seed=80 + i, depth=1.0, squash=.62)
            tree((-2.0, .3, 0), 1.35, a); tree((-1.55, .75, 0), .95, b); tree((2.05, .35, 0), 1.15, b); bush((-1.66, -.55, 0), 1.7, a); bush((1.78, -.45, 0), 1.9, a); bush((2.24, -.1, 0), 1.2, b)
            for x, y, c in ((-1.2, -1.15, 'white'), (-.9, -1.3, 'gold'), (1.15, -1.2, 'red' if i != 3 else 'violet'), (1.42, -1.05, 'white'), (.2, -1.42, 'gold')): flower((x, y, 0), c, .2)
            for x, y in ((-2.2, -.45), (2.3, -.6)):
                cyl(.045, .8, (x, y, .4), 'slate', .02); ball(.15, (x, y, .9), mat('#ffe39a', .3, glow=.25, night_glow=9)); lamp((x, y - .2, .9), 16, r=.15)
            lights(); fit(21, pad=1.01); render(f'{kit.OUT}/san/{i + 1}{"-dem" if night else ""}.webp', 1100, 640)

if __name__ == '__main__':
    a = sys.argv[1:]; fns = dict(may=may, vat=vat, be=be, san=san)
    if a: fns[a[0]](a[1:])
    else: [f() for f in fns.values()]
