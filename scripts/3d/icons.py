"""Nút lộ trình, icon, rương, mây, huy hiệu, vật rời. Dùng: python scripts/3d/icons.py [nut|icon|may|vat] [tên ...]"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import kit, scenes
from kit import *

CH = ['#1f82f2', '#00a087', '#f07010', '#ee4a96', '#9255f0', '#46a817']
def dark(h, k=.74):
    h = h.lstrip('#'); return '#' + ''.join(f'{round(int(h[i:i + 2], 16) * k):02x}' for i in (0, 2, 4))

# ---------- hình trên mặt nút, nằm trong mặt phẳng xy ----------
FLAT = (0, 0, 0)
def g_letter(c, a):
    plate(rr(1.12, .82, .13), .16, c, rot=FLAT, bevel=.05); tube([(-.47, .29, .1), (0, -.08, .11), (.47, .29, .1)], .04, a)
def g_search(c, a):
    with group(rot=(0, 0, 0), loc=(-.07, .08, 0)): torus(.33, .105, m=c); tube([(.27, -.27, 0), (.52, -.52, 0)], .125, c)
def g_bubble(c, a):
    with group(loc=(0, .09, 0)):
        plate(rr(1.12, .78, .28), .16, c, rot=FLAT, bevel=.055); plate(round_poly([(-.38, -.28), (.02, -.28), (-.33, -.64)], [.02, .02, .06]), .13, c, (0, 0, -.005), FLAT, .03)
        for x in (-.27, 0, .27): ball(.075, (x, 0, .09), a, (1, 1, .5))
CALL = [((x - 12) * .0595, (12 - y) * .0595) for x, y in smooth2([(3.4, 3), (7.6, 3), (8.6, 4), (9.2, 7.6), (8.9, 8.8), (6.6, 10.9), (9.4, 14.6), (13.1, 17.4), (15.2, 15.1), (16.4, 14.8), (20, 15.4), (21, 16.4), (21, 20.6), (19.6, 21), (11, 18.8), (5.2, 13), (3, 4.4)], 2)]
def g_phone(c, a): puff(CALL[::-1], .24, c, rot=FLAT, soft=6)
def g_check(c, a): tube([(-.4, .02, 0), (-.12, -.27, 0), (.42, .3, 0)], .135, c)
def g_star(c, a): puff(star2(.66, .35, rnd=.06), .24, c, rot=FLAT, soft=6)
def g_lock(c, a):
    plate(rr(.8, .62, .14), .18, c, (0, -.14, 0), FLAT, .055); tube([(-.24, .12, 0), (-.24, .32, 0), (-.13, .5, 0), (0, .55, 0), (.13, .5, 0), (.24, .32, 0), (.24, .12, 0)], .075, c)
    ball(.085, (0, -.1, .1), a, (1, 1, .3)); box((.075, .2, .05), (0, -.2, .09), a, .02)
def g_crown(c, a):
    plate(round_poly([(-.5, -.36), (.5, -.36), (.62, .3), (.27, .02), (0, .46), (-.27, .02), (-.62, .3)], [.09, .09, .08, .05, .1, .05, .08]), .2, c, rot=FLAT, bevel=.06)
    for x, y in ((-.62, .34), (0, .52), (.62, .34)): ball(.1, (x, y, .02), c)
    for x in (-.26, 0, .26): ball(.065, (x, -.2, .11), a, (1, 1, .5))
GLYPH = {k[2:]: v for k, v in list(globals().items()) if k.startswith('g_')}

def button(face, glyph, ink='white', lip=None, rim=None):
    """Nút tròn dày: chân sẫm, thành tròn, mặt lõm nhẹ, hình nổi ở giữa."""
    lip = lip or dark(face, .7)
    lathe([(0, 0), (.98, 0), (1.06, .03), (1.09, .1), (1.09, .2), (1.05, .27), (.9, .3), (0, .3)], lip)
    lathe([(0, .2), (.96, .2), (1.03, .26), (1.05, .36), (1.04, .44), (1.0, .5), (.93, .53), (.86, .515), (.8, .47), (.74, .45), (0, .45)], mat(face, .36, coat=.5))
    with group(loc=(0, .01, .52), scale=(1.08, 1.24, 1)): GLYPH[glyph](ink if not isinstance(ink, str) else mat(ink, .4), lip)

def nut(only=()):
    jobs = [(f'{i + 1}-{g}', (c, g)) for i, c in enumerate(CH) for g in ('letter', 'search', 'bubble', 'phone', 'check', 'star')]
    jobs += [('trum', ('#ffbe14', 'crown', '#fff8e0', '#e08a00')), ('khoa', ('#dfe7ee', 'lock', '#a9b8c6', '#bccad6')), ('khoa-dem', ('#33475a', 'lock', '#8093a6', '#22313f'))]
    for n, a in jobs:
        if only and n not in only: continue
        reset(False); button(*a); lights(); camera(2.36, (0, 0, .24), 57); render(f'{kit.OUT}/nut/{n}.webp', 320)

# ---------- icon ----------
def flame2(s=1): return [(x * s, y * s) for x, y in smooth2([(0, -.72), (.42, -.66), (.62, -.3), (.56, .08), (.36, .3), (.3, .1), (.16, .36), (.02, .86), (-.2, .5), (-.5, .2), (-.62, -.24), (-.42, -.64)], 3)]
def i_flame(off=False):
    a, b, c = ('#b9c6d1', '#d3dde5', '#eef3f7') if off else ('#ff6a1a', '#ffb020', '#fff0a8')
    puff(flame2(1)[::-1], .46, a, soft=16); puff([(x, y - .16) for x, y in flame2(.62)][::-1], .3, mat(b, .4, glow=0 if off else .12), (0, -.17, 0), soft=14); puff([(x, y - .3) for x, y in flame2(.32)][::-1], .2, mat(c, .4, glow=0 if off else .2), (0, -.29, 0), soft=12)
def i_flameoff(): i_flame(True)
def i_heart(c='#ff3b4e'): puff(heart2(.82), .62, mat(c, .32, coat=.6), soft=26)
def i_heartoff(): i_heart('#c3cfd9')
def i_bolt(): puff(round_poly([(.16, .95), (-.58, -.12), (-.1, -.12), (-.2, -.95), (.6, .22), (.1, .22), (.42, .95)], .1), .38, mat('#ffb81a', .32, glow=.08, coat=.6), rot=(90, 4, 14), soft=12)
def i_home():
    with group(rot=(0, 0, 24)):
        box((1.3, 1.1, .9), (0, 0, .45), 'cream', .09)
        plate(round_poly([(-.66, 0), (.66, 0), (0, .6)], .05), 1.0, 'cream', (0, 0, .86), bevel=.04)
        for s in (-1, 1): box((1.1, 1.36, .19), (s * .4, 0, 1.2), 'blue', .08, (0, s * 42, 0))
        box((.26, .26, .5), (.42, .2, 1.6), 'orange', .05); plate(round_poly([(-.2, 0), (.2, 0), (.2, .44), (.1, .58), (-.1, .58), (-.2, .44)], .08), .1, 'red', (0, -.56, .05), bevel=.03); ball(.045, (.1, -.64, .3), 'gold')
def i_calendar():
    with group(rot=(-6, 0, 16)):
        plate(rr(1.5, 1.4, .22), .34, 'white', (0, 0, .7), bevel=.09); plate(round_poly([(-.76, 0), (.76, 0), (.76, .46), (-.76, .46)], [.03, .03, .22, .22]), .38, 'red', (0, 0, .97), bevel=.09)
        for x in (-.36, .36): cyl(.075, .34, (x, -.02, 1.5), '#dfe8ef', .035)
        tube([(-.3, -.22, .5), (-.06, -.22, .28), (.34, -.22, .72)], .095, 'green')
def i_podium():
    with group(rot=(0, 0, 18)):
        for x, h, c in ((-.62, .62, 'sky'), (0, 1.0, 'gold'), (.62, .44, 'orange')): box((.6, .66, h), (x, 0, h / 2), c, .08)
        puff(star2(.38, .2, rnd=.04), .2, mat('#ffcf30', .3, coat=.6), (0, 0, 1.38), soft=10)
        for x, z, n in ((0, .62, 1), (-.62, .32, 2), (.62, .22, 3)):
            for k in range(n): ball(.05, (x + (k - (n - 1) / 2) * .13, -.34, z), 'white', (1, .5, 1))
def i_user():
    lathe([(0, 0), (.6, 0), (.72, .08), (.72, .3), (.6, .56), (.36, .74), (0, .78)], 'violet', seg=64); ball(.46, (0, -.02, 1.12), 'skin', (1, .95, .97)); blob([(0, .1, 1.3, .43), (.24, -.02, 1.42, .22), (-.24, -.02, 1.42, .24), (0, -.1, 1.5, .2)], 'hair', voxel=.04, smooth=6)
    for x in (-.16, .16): ball(.055, (x, -.43, 1.1), 'black', (1, .5, 1.25)); ball(.08, (x * 1.8, -.36, .97), 'pink', (1, .3, .7))
    tube([(-.09, -.455, .96), (0, -.47, .925), (.09, -.455, .96)], .022, 'darkred', smooth=True)
def i_bulb():
    lathe([(0, .5), (.2, .5), (.27, .62), (.36, .8), (.52, 1.0), (.6, 1.24), (.55, 1.5), (.38, 1.7), (.16, 1.79), (0, 1.8)], mat('#ffc928', .22, glow=.25, coat=.9), seg=64)
    for z, r in ((.42, .27), (.29, .26), (.16, .22)): cyl(r, .11, (0, 0, z), '#9fb0be', .045)
    ball(.12, (0, 0, .08), 'slate'); ball(.1, (-.24, -.46, 1.42), mat('white', .2, glow=.5), (1, .4, 1.6), (0, 24, 0))
    for a in (-62, -31, 0, 31, 62): t = math.radians(a); tube([(.84 * math.sin(t), 0, 1.22 + .84 * math.cos(t)), (1.02 * math.sin(t), 0, 1.22 + 1.02 * math.cos(t))], .055, mat('orange', .4, glow=.1))
def i_chat():
    with group(rot=(0, -4, 12)): scenes.bubble(1.6, 1.05, .5, 'blue', .36, .16); [ball(.12, (x, -.24, 0), 'white', (1, .7, 1)) for x in (-.4, 0, .4)]
def i_book():
    with group(rot=(56, 0, 0)):
        for s in (-1, 1):
            box((.86, 1.2, .1), (s * .44, 0, 0), 'orange', .05, (0, s * -9, 0)); box((.76, 1.06, .16), (s * .4, -.01, .11), 'white', .06, (0, s * -11, 0))
            for k in range(3): box((.46, .06, .02), (s * .4, .24 - k * .22, .2 + .0), 'sky' if k else 'gold', .01, (0, s * -11, 0))
        plate(round_poly([(-.08, -.5), (0, -.42), (.08, -.5), (.08, .5), (-.08, .5)], .01), .03, 'red', (.62, .28, .24), (0, -11, 0), .008)
def i_chest(m=('#c9742f', '#a65a22', 'gold'), open_=False):
    w, d, k = m
    k = mat('gold', .28, coat=.6) if k == 'gold' else k
    with group(rot=(0, 0, 20)):
        box((1.6, 1.06, .74), (0, 0, .38), w, .09)
        for x in (-.56, .56): box((.2, 1.12, .78), (x, 0, .38), k, .04)
        box((1.68, 1.12, .13), (0, 0, .73), k, .05); box((1.64, 1.1, .12), (0, 0, .07), d, .04)
        with group(loc=(0, .5, .8), rot=((-62 if open_ else 0), 0, 0)):
            prof = [(.5 * math.cos(math.pi * i / 24) - .5, .5 * math.sin(math.pi * i / 24) * 1.02) for i in range(25)]
            plate(prof, 1.58, w, (0, 0, 0), (90, 0, 90), .07)
            for x in (-.56, .56): plate([(p * 1.08 + .04, q * 1.09) for p, q in prof], .2, k, (x, 0, 0), (90, 0, 90), .03)
        if open_:
            r = random.Random(2)
            blob([(0, 0, .72, .42), (.42, 0, .7, .3), (-.42, 0, .7, .3), (0, -.16, .78, .3)], mat('gold', .28, glow=.12, coat=.6), voxel=.05, smooth=6)
            for i in range(11): coin((r.uniform(-.58, .58), r.uniform(-.38, .2), r.uniform(1.02, 1.16)), .2, .07, (r.uniform(20, 70), r.uniform(-30, 30), r.uniform(0, 90)))
            for x, z, s in ((-.7, 1.7, .13), (.8, 1.5, .11)): plate(star2(s, s * .42, 4, .02), .06, mat('#ffd84a', .3, glow=.6), (x, -.4, z), bevel=.02)
        else:
            plate(rr(.36, .42, .1), .14, k, (0, -.57, .74), bevel=.05); ball(.07, (0, -.65, .78), 'ink', (1, .4, 1)); box((.05, .04, .14), (0, -.65, .69), 'ink', .015)
def i_chestopen(): i_chest(open_=True)
def i_chestlock(): i_chest(('#cfdae3', '#b2c0cc', '#eef3f7'))
def i_chestlockdem(): i_chest(('#3a4e60', '#2b3b4a', '#5a7084'))
def medal(c, l, sign):
    n = 14; pts = smooth2([((1.0 if i % 2 else .86) * math.cos(math.pi * i / n), (1.0 if i % 2 else .86) * math.sin(math.pi * i / n)) for i in range(2 * n)], 2)
    plate(pts, .34, c, bevel=.12); plate(ring2(.68, 72), .1, l, (0, -.18, 0), bevel=.03)
    if sign == 'v': tube([(-.33, -.3, .0), (-.08, -.3, -.25), (.36, -.3, .24)], .125, 'white')
    else: [tube([(-.24 * s, -.3, .24), (.24 * s, -.3, -.24)], .125, 'white') for s in (1, -1)]
def i_dung(): medal('#2fa822', '#46c934', 'v')
def i_sai(): medal('#e93f3f', '#ff6a5e', 'x')
def i_kinhlup():
    with group(rot=(0, 0, 14)):
        torus(.6, .14, (0, 0, 1.1), 'blue', (90, 0, 0)); cyl(.54, .06, (0, 0, 1.1), mat('#bfe4ff', .06, glow=.15, coat=1), .02, (90, 0, 0)); torus(.6, .05, (0, -.12, 1.1), 'white', (90, 0, 0))
        tube([(-.18, -.09, 1.42), (-.32, -.09, 1.28)], .045, mat('white', .3, glow=.6)); tube([(.46, 0, .64), (.58, 0, .52)], .12, 'grey'); tube([(.6, 0, .5), (1.0, 0, .1)], .17, 'orange')
def i_sao(): puff(star2(1, .54, rnd=.1), .56, mat('#ffc21a', .3, glow=.06, coat=.6), rot=(90, 0, 8), soft=18)
def i_cup():
    g = mat('#ffc21a', .28, coat=.7)
    lathe([(0, .0), (.42, .0), (.42, .16), (.3, .22), (.0, .22)], 'brown', seg=48); lathe([(0, .2), (.3, .2), (.14, .34), (.1, .56), (.3, .7), (.56, .96), (.64, 1.3), (.66, 1.62), (.58, 1.64), (.5, 1.3), (0, 1.1)], g, seg=64)
    for s in (-1, 1): tube([(s * .6, 0, 1.46), (s * .94, 0, 1.44), (s * .92, 0, 1.06), (s * .5, 0, .92)], .07, g, smooth=True)
    plate(star2(.24, .12, rnd=.04), .1, 'white', (0, -.62, 1.28), (84, 0, 0), .03)
def i_coin():
    g = mat('#ffc21a', .28, coat=.6)
    with group(rot=(84, 0, 14)): cyl(1, .3, (0, 0, 0), g, .1); torus(.78, .07, (0, 0, .15), g); puff(star2(.5, .26, rnd=.04), .16, '#fff0b8', (0, 0, .15), (0, 0, 0), 8)
def i_dongho():
    with group(rot=(0, 0, 16)):
        cyl(1, .42, (0, 0, 1), 'blue', .16, (90, 0, 0)); cyl(.8, .1, (0, -.2, 1), 'white', .03, (90, 0, 0))
        for k in range(12): a = math.tau * k / 12; ball(.05 if k % 3 else .08, (.62 * math.sin(a), -.26, 1 + .62 * math.cos(a)), 'grey' if k % 3 else 'slate', (1, .4, 1))
        tube([(0, -.3, 1), (0, -.3, 1.46)], .055, 'ink'); tube([(0, -.32, 1), (.32, -.32, .86)], .055, 'red'); ball(.09, (0, -.33, 1), 'ink', (1, .5, 1))
        for x in (-.62, .62): ball(.26, (x, 0, 1.92), 'gold', (1, .8, .8), (0, x * 50, 0)); tube([(x * .8, 0, .2), (x * 1.05, 0, -.02)], .1, 'navy')
        cyl(.1, .2, (0, 0, 2.05), 'slate', .04)
def i_dich():
    with group(rot=(0, 0, 20)):
        for r, y, c in ((1, 0, 'red'), (.74, -.1, 'white'), (.48, -.2, 'red'), (.22, -.3, 'gold')): cyl(r, .24, (0, y, 1), c, .08, (90, 0, 0))
        tube([(.02, -.42, 1.02), (.78, -.86, 1.62)], .05, 'wood'); [plate(round_poly([(0, 0), (.36, .1), (.36, .34), (0, .2)], .04), .05, 'blue', (.66, -.8, 1.5), (90 + a, -30, 20), .015) for a in (0, 80)]
def i_trang():
    ball(1, (0, 0, 0), mat('#ffe9a8', .7, glow=.12, coat=0))
    for x, z, r in ((-.3, .35, .22), (.36, .1, .16), (-.1, -.4, .19), (.3, .55, .1), (-.58, -.1, .1)): ball(r, (x, -math.sqrt(max(0, 1 - x * x - z * z)) * .985, z), mat('#f2cf7a', .8, coat=0), (1, .3, 1))
ICONS = {k[2:]: v for k, v in list(globals().items()) if k.startswith('i_')}
BIG = {'flame': 420, 'heart': 256, 'chest': 320, 'chestopen': 320, 'chestlock': 320, 'chestlockdem': 320, 'dung': 256, 'sai': 256, 'kinhlup': 256, 'cup': 320, 'sao': 256, 'trang': 300}
def icon(only=()):
    for n, f in ICONS.items():
        if only and n not in only: continue
        reset(False); f(); lights(); fit(13, pad=1.03); render(f'{kit.OUT}/icon/{n}.webp', BIG.get(n, 192))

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
    a = sys.argv[1:]; fns = dict(nut=nut, icon=icon, may=may, vat=vat, be=be, san=san)
    if a: fns[a[0]](a[1:])
    else: [f() for f in fns.values()]
