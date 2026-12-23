"""Cảnh lớn cho trang giới thiệu cuộn (public/art/canh/). Dùng: python scripts/3d/canh.py [tên ...] [--thu]
Tên: lang nha kinh toa giay cau luat doi may. --thu: vẽ nhỏ và nhanh để xem thử. Mỗi cảnh có bản ngày và bản đêm (-dem), trừ kinh, giay, cau, luat."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import kit, scenes
from kit import *
from khoi import son

THU = '--thu' in sys.argv
CO, CO2, DAT = '#7ed957', '#5fc443', '#b9774a'
DA, DA2 = '#e6edf5', '#c9d6e4'
WIN = scenes.WIN
def ra(ten, w, h=None, night=False, q=86):
    k = .4 if THU else 1
    p = f'{kit.OUT}/canh/{ten}{"-dem" if night else ""}.webp'; render(p, round(w * k), h and round(h * k), q)
    if w >= 1100 or ten == 'ho-so':  # bản cho điện thoại
        from PIL import Image
        im = Image.open(p); im.resize((im.width * 9 // 20, im.height * 9 // 20), Image.LANCZOS).save(p.replace('.webp', '-nho.webp'), 'WEBP', quality=q, method=6)
def dat(f, loc, xoay=0, s=1):
    """Đặt vật của một đảo cũ (scenes.py) lên cảnh lớn, bỏ thảm cỏ riêng của nó."""
    cu = scenes.island; scenes.island = lambda *a, **k: None
    try:
        with group('vat', loc, (0, 0, xoay), s): f()
    finally: scenes.island = cu

def dao_lon(R=5, squash=.5, seed=4, sau=2.5, co=CO, dat_=DAT, day=.2):
    """Đảo rộng: thảm cỏ mỏng hơn island() để không bị phồng khi phóng to."""
    rnd = random.Random(seed); ph = [rnd.random() * math.tau for _ in range(8)]
    edge = lambda a: 1 + .03 * math.sin(3 * a + ph[0]) + .022 * math.sin(5 * a + ph[1]) + .012 * math.sin(11 * a + ph[2])
    drip = lambda a: .5 + .5 * math.sin(26 * a + ph[3] + 1.6 * math.sin(5 * a + ph[4]))
    with group('dao', scale=(1, squash, 1)):
        top = [(0, 0), (.5, 0), (.93, -.01), (.985, -.05), (1, -.13), (1, -.24), (.99, -.32), (.97, -.35), (.9, -.33), (0, -.3)]
        lathe([(r * R, z * day / .2) for r, z in top], co, wobble=lambda a, t: (edge(a), -.26 * drip(a) if .5 < t < .95 else 0), seg=360)
        prof = [(.84, -.2), (.88, -.45), (.86, -.7), (.8, -.95), (.77, -1.15), (.64, -1.45), (.5, -1.7), (.45, -1.9), (.3, -2.2), (.14, -2.42), (0, -2.5)]
        lathe([(r * R, z * sau / 2.5) for r, z in prof], dat_, wobble=lambda a, t: edge(a) * (1 + (.03 + .1 * t) * math.sin(5 * a + ph[5] + 3 * t) + .05 * math.sin(9 * a + ph[6] - 5 * t) + .03 * math.sin(17 * a + ph[7] + 6 * t)), seg=300)
        # hai dải đá sáng màu cho đỡ trống
        for z, k in ((-.86, .895), (-1.52, .655)):
            lathe([(R * k, z * sau / 2.5 + .05), (R * (k + .012), z * sau / 2.5), (R * k, z * sau / 2.5 - .06)], '#d79a68', wobble=lambda a, t, z=z: edge(a) * (1 + (.03 + .1 * -z / 2.5) * math.sin(5 * a + ph[5] + 3 * -z / 2.5) + .05 * math.sin(9 * a + ph[6] - 5 * -z / 2.5) + .03 * math.sin(17 * a + ph[7] + 6 * -z / 2.5)), seg=300)
    for i in range(9):
        a = rnd.uniform(-2.9, -.24); d = rnd.uniform(.3, .92) * R; s = rnd.uniform(.07, .19)
        ball(s, (d * math.cos(a), d * math.sin(a) * .4, -rnd.uniform(1.6, 2.7) * sau / 2.5 * (1.25 - d / R * .6)), dat_, (1, 1, .8))

def duong(pts, w=.34, m='#ffe6ad', vien='#f0c878'):
    """Đường mòn uốn lượn trên mặt cỏ."""
    P = [Vector((*p, 0)) for p in pts]; Q = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for j in range(12): t = j / 12; Q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    Q.append(P[-1])
    for k, col, z in ((1.22, vien, .008), (1, m, .018)):
        L, R_ = [], []
        for i, p in enumerate(Q):
            d = (Q[min(i + 1, len(Q) - 1)] - Q[max(i - 1, 0)]).normalized(); n = Vector((-d.y * .8, d.x * .8, 0)) * w * k / 2 * (1 if abs(d.x) < abs(d.y) else .8)
            L.append(tuple((p + n)[:2])); R_.append(tuple((p - n)[:2]))
        plate(L + R_[::-1], .02, col, (0, 0, z), (0, 0, 0), .004)
def den_duong(x, y, s=1):
    with group('den', (x, y, 0), scale=s):
        cyl(.1, .08, (0, 0, .04), 'slate', .02); cyl(.035, .95, (0, 0, .5), 'slate', .01); torus(.1, .02, (0, 0, .92), 'slate')
        ball(.15, (0, 0, 1.08), mat('#ffe39a', .3, glow=.35, night_glow=9)); lathe([(.17, 0), (.1, .08), (0, .12)], 'slate', (0, 0, 1.19)); lamp((0, -.25, 1), 14, r=.15)
def hai_dang(loc, s=1):
    """Hải đăng có khiên: mốc cao nhất làng, ban đêm sáng đèn."""
    with group('haidang', loc, (0, 0, 14), s):
        cyl(.78, .16, (0, 0, .08), DA2, .05); cyl(.68, .14, (0, 0, .2), DA, .04)
        r = lambda z: .54 - .2 * z / 2.7
        for i in range(6):
            z0, z1 = i * .45, (i + 1) * .45; cyl(r(z0), .45, (0, 0, .27 + (z0 + z1) / 2), 'white' if i % 2 else 'red', .012, r2=r(z1), seg=72)
        plate(round_poly([(-.19, 0), (.19, 0), (.19, .46), (.11, .6), (-.11, .6), (-.19, .46)], .07), .1, 'blue', (0, -.52, .27), bevel=.02); ball(.03, (.1, -.6, .5), 'gold')
        for z, a in ((1.2, 0), (2.05, 0)): plate(ring2(.12, 40), .1, 'white', (0, -r(z) - .0, .27 + z), bevel=.02); plate(ring2(.085, 40), .06, WIN(), (0, -r(z) - .05, .27 + z), bevel=.012)
        cyl(.5, .1, (0, 0, 3.02), DA, .03); torus(.46, .025, (0, 0, 3.3), 'slate')
        for i in range(14): a = math.tau * i / 14; cyl(.016, .26, (.46 * math.cos(a), .46 * math.sin(a), 3.18), 'slate', .004)
        cyl(.27, .46, (0, 0, 3.3), mat('#ffe9a0', .3, glow=.35, night_glow=12), .03); [cyl(.02, .46, (.28 * math.cos(a), .28 * math.sin(a), 3.3), 'slate', .004) for a in [math.tau * i / 6 for i in range(6)]]
        lathe([(0, .5), (.05, .42), (.2, .26), (.38, .04), (.4, 0), (.36, -.03), (0, -.02)], 'blue', (0, 0, 3.55)); ball(.07, (0, 0, 4.08), 'gold'); lamp((0, -.7, 3.3), 26, r=.2)

def lang():
    dao_lon(5.15, .52, 4)
    # quảng trường giữa làng: chỗ Ớt đứng, chừa trống
    for r, z, m in ((1.16, .02, DA2), (1.05, .05, DA)): lathe([(0, z), (r - .04, z), (r, z - .03), (r, 0)], m, (0, -.86, 0), seg=120).scale = (1, .8, 1)
    o = torus(.86, .03, (0, -.86, .055), 'gold'); o.scale = (1, .8, 1); lathe([(0, .055), (.78, .055), (.8, .04)], '#ffeec4', (0, -.86, 0), seg=100).scale = (1, .8, 1)
    duong([(-4.3, -.5), (-3.3, -1.0), (-2.2, -.82), (-1.1, -.92)]); duong([(1.1, -.9), (2.2, -1.12), (3.2, -.86), (4.3, -.62)]); duong([(.1, -.1), (-.1, .5), (.25, 1.15), (.1, 1.7)], .26); duong([(-.4, -1.6), (-.6, -2.0), (-.3, -2.45)], .3)
    dat(scenes.school, (-1.05, 1.5, 0), 6, 1.12); dat(scenes.house, (-2.75, .35, 0), 0, 1.12); dat(scenes.bank, (1.62, .92, 0), 0, 1.02); dat(scenes.shop, (3.52, .22, 0), -4, .92)
    hai_dang((.42, 2.0, 0), 1.06)
    # căn nhà mái đỏ thứ hai ở bìa trái
    with group(loc=(-4.08, .42, 0), rot=(0, 0, 30), scale=.78):
        box((1.36, 1.1, .96), (0, 0, .48), '#ffe3cf', .06); box((1.42, 1.16, .12), (0, 0, .06), 'grey', .04); plate(round_poly([(-.68, 0), (.68, 0), (0, .62)], .05), 1.06, '#ffe3cf', (0, 0, .92), bevel=.03)
        for sx in (-1, 1): box((1.0, 1.42, .13), (sx * .4, 0, 1.24), 'orange', .055, (0, sx * 42, 0))
        ball(.09, (0, -.72, 1.6), 'orange', (1, .5, 1)); plate(round_poly([(-.17, 0), (.17, 0), (.17, .42), (.1, .54), (-.1, .54), (-.17, .42)], .07), .07, 'teal', (-.26, -.56, .12)); plate(rr(.4, .4, .08), .07, 'white', (.3, -.55, .58), bevel=.025); plate(rr(.3, .3, .05), .06, WIN(), (.3, -.59, .58), bevel=.015); plate(rr(.4, .4, .08), .07, 'white', (.69, 0, .58), (90, 0, 90), bevel=.025); plate(rr(.3, .3, .05), .06, WIN(), (.73, 0, .58), (90, 0, 90), bevel=.015)
        lamp((0, -1, .7), 8)
    # hòm thư trước nhà, xe giao hàng trên đường bên phải
    with group(loc=(-1.72, -1.36, 0), rot=(0, 0, 0), scale=.66):
        cu = scenes.island, scenes.tree, scenes.bush; scenes.island = scenes.tree = scenes.bush = lambda *a, **k: None
        scenes.mailbox(); scenes.island, scenes.tree, scenes.bush = cu
    # hồ nước, cầu gỗ và thác đổ mép phải
    n1, n2 = son('#5cc9f8', '#2a9fe6'), son('#c9f0ff', '#8fd4f7')
    lathe([(0, .012), (.86, .012), (.9, 0)], DA2, (2.36, -1.62, 0), seg=80).scale = (1, .62, 1); lathe([(0, .022), (.78, .022), (.8, .01)], n1, (2.36, -1.62, 0), seg=80).scale = (1, .6, 1)
    for x, y, w in ((2.1, -1.5, .3), (2.6, -1.68, .22), (2.3, -1.84, .18)): box((w, .03, .01), (x, y, .028), n2, .004)
    plate(smooth2([(-.34, 0), (.34, 0), (.3, -.5), (.34, -.95), (.12, -1.16), (-.06, -1.0), (-.2, -1.24), (-.36, -.9)], 2), .07, n1, (2.42, -2.25, .02), bevel=.02); [box((.045, .02, h), (2.42 + x, -2.3, -h / 2 - z), n2, .008) for x, h, z in ((-.18, .5, .1), (.02, .66, .16), (.18, .42, .05))]
    for i, (x, y, s) in enumerate(((1.5, -1.5, .17), (3.2, -1.44, .2), (1.72, -1.98, .13), (3.08, -1.86, .13))): blob([(0, 0, .02, s), (s * .7, 0, 0, s * .7)], DA2, (x, y, 0), .02, 3)
    # cây lớn ở viền sau, thông xa
    for x, y, h, c, k in ((-4.6, -.5, 1.15, 'green', 'ball'), (-3.55, 1.5, 1.7, '#3fae57', 'cone'), (-3.0, 1.75, 2.1, '#3fae57', 'cone'), (-2.35, 1.95, 1.6, '#4fbf62', 'cone'), (2.5, 1.78, 1.9, '#3fae57', 'cone'), (3.0, 1.55, 1.5, '#4fbf62', 'cone'), (4.65, .1, 1.2, 'green', 'ball'), (4.3, .95, 1.5, '#3fae57', 'cone'), (1.0, 2.3, 1.3, '#4fbf62', 'cone'), (-3.7, -1.3, .95, 'leaf', 'ball'), (4.35, -1.02, .9, 'leaf', 'ball')): tree((x, y, 0), h, c, kind=k)
    for x, y, s, c in ((-4.3, -1.15, 1.7, 'green'), (-2.9, -1.75, 1.5, CO2), (3.8, -1.35, 1.7, 'green'), (.9, -2.2, 1.3, CO2), (-1.2, -2.15, 1.5, 'green'), (1.3, .2, 1.1, 'green'), (-.75, .35, 1.2, CO2), (4.75, -.55, 1.3, 'green'), (-4.8, .1, 1.2, CO2)): bush((x, y, 0), s, c)
    q = random.Random(9)
    for i in range(26):
        a = q.uniform(-2.85, -.3); x, y = 4.55 * q.uniform(.72, 1) * math.cos(a), 2.36 * q.uniform(.78, 1) * math.sin(a)
        if abs(x) > 1.2 and not (1.5 < x < 3.3 and y < -1.1): flower((x, y, 0), q.choice(['white', 'gold', 'red', 'rose', 'white']), q.uniform(.15, .24))
    for x, y in ((-1.42, -.35), (1.46, -.42), (-3.1, -.62), (3.05, -.55)): den_duong(x, y, .92)
    person((-3.2, -1.18, 0), 'violet', 'skin', 'hairgrey', 'bun', .56, 20, 'violet'); person((-2.82, -1.28, 0), 'gold', 'skin', 'hair', 'short', .42, -14, 'orange'); person((2.72, -.78, 0), 'teal', 'skin2', 'hair', 'short', .58, -10)

def nha(phan):
    """Nhà cắt lớp: 'trong' là đảo và căn phòng, 'vo' là mái cùng hai bức tường trước. Hai lớp chung máy ảnh nên chồng khít."""
    trong = phan == 'trong'; W, D, H = 2.5, 1.9, 1.5; t = .1
    if trong: dao_lon(2.75, .74, 12, 1.75, day=.24)
    with group('nha', (0, .12, 0), (0, 0, -26)):
        if trong:
            box((W + .3, D + .3, .14), (0, 0, .05), 'grey', .04); box((W, D, .06), (0, 0, .14), 'wood', .01)
            for i in range(6): box((W - .04, .012, .012), (0, -D / 2 + .2 + i * .3, .173), 'brown', .002)
            box((W, t, H), (0, D / 2 - t / 2, .14 + H / 2), '#ffe7c2', .01); box((t, D, H), (-W / 2 + t / 2, 0, .14 + H / 2), '#ffd9a6', .01)
            box((W - .1, .03, .1), (.05, D / 2 - t - .015, .24), 'white', .008); box((.03, D - .1, .1), (-W / 2 + t + .015, -.05, .24), 'white', .008)
            y = D / 2 - t
            # cửa sổ nhìn ra trời đêm, rèm
            plate(rr(.72, .72, .06), .06, 'white', (-.55, y, 1.1), bevel=.015); plate(rr(.6, .6, .04), .05, mat('#3b5bb5' if kit.NIGHT else '#9fdcff', night_glow=.5), (-.55, y - .02, 1.1), bevel=.01); box((.03, .04, .6), (-.55, y - .05, 1.1), 'white', .006); box((.6, .04, .03), (-.55, y - .05, 1.1), 'white', .006)
            ball(.07, (-.4, y - .05, 1.26), mat('#fff0b8', glow=.4, night_glow=2), (1, .2, 1)); cyl(.02, 1.0, (-.55, y - .07, 1.52), 'gold', .005, (0, 90, 0))
            for s in (-1, 1): plate(round_poly([(-.1, 0), (.12, 0), (.1, .76), (-.1, .76)], .03), .06, 'red', (-.55 + s * .42, y - .06, .76), bevel=.02)
            # khung ảnh, đồng hồ
            plate(rr(.42, .34, .03), .05, 'gold', (.28, y, 1.22), bevel=.012); plate(rr(.33, .25, .02), .04, 'cream', (.28, y - .02, 1.22), bevel=.006); [ball(r, (.28 + x, y - .05, 1.22 + z), c, (1, .3, 1)) for x, z, r, c in ((-.07, .02, .05, 'skin'), (.07, .02, .05, 'skin2'), (-.07, .06, .045, 'hairgrey'), (.07, .07, .045, 'hair'), (0, -.05, .04, 'skin'), (0, -.02, .035, 'hair'))]
            plate(ring2(.16, 48), .06, 'teal', (.78, y, 1.3), bevel=.02); plate(ring2(.125, 48), .04, 'white', (.78, y - .025, 1.3), bevel=.01); box((.02, .02, .09), (.78, y - .06, 1.34), 'ink', .004); box((.07, .02, .02), (.81, y - .06, 1.3), 'ink', .004)
            # kệ sách sát tường trái
            with group(loc=(-W / 2 + t + .17, .42, .17)):
                box((.32, .62, 1.0), (0, 0, .5), 'brown', .02); box((.3, .54, .27), (.03, 0, .78), '#7a4626', .01); box((.3, .54, .27), (.03, 0, .46), '#7a4626', .01); box((.3, .54, .22), (.03, 0, .16), '#7a4626', .01)
                r = random.Random(3)
                for z in (.65, .33):
                    yy = -.23
                    while yy < .2: w = r.uniform(.05, .08); h = r.uniform(.17, .23); box((.18, w, h), (.12, yy + w / 2, z + h / 2), r.choice(['red', 'blue', 'gold', 'teal', 'violet', 'orange', 'white']), .008); yy += w + .006
                ball(.1, (.02, .1, 1.1), 'green', (1, 1, .9)); cyl(.07, .1, (.02, .1, 1.04), 'white', .02)
            # ghế bành, thảm, bàn đèn
            lathe([(0, .012), (.74, .012), (.76, 0)], 'rose', (.18, -.22, .175), seg=90).scale = (1.12, .78, 1); lathe([(0, .02), (.6, .02), (.62, .01)], 'white', (.18, -.22, .175), seg=90).scale = (1.12, .76, 1); lathe([(0, .028), (.5, .028), (.52, .02)], 'rose', (.18, -.22, .175), seg=90).scale = (1.12, .74, 1)
            with group(loc=(-.42, .28, .175), rot=(0, 0, 32), scale=.86):
                box((.8, .66, .26), (0, 0, .2), 'teal', .08); box((.62, .5, .14), (0, -.06, .38), '#2cc4ad', .06); box((.8, .2, .86), (0, .3, .56), 'teal', .1); [box((.18, .68, .5), (s * .4, -.02, .34), 'teal', .08) for s in (-1, 1)]; [cyl(.04, .1, (sx * .3, sy * .24, .04), 'brown', .01) for sx in (-1, 1) for sy in (-1, 1)]
            with group(loc=(.52, .56, .175)):
                cyl(.24, .04, (0, 0, .42), 'wood', .012); cyl(.035, .4, (0, 0, .2), 'brown', .008); cyl(.15, .04, (0, 0, .03), 'brown', .01)
                cyl(.075, .05, (0, 0, .46), 'gold', .015); cyl(.018, .22, (0, 0, .58), 'gold', .004); cyl(.19, .2, (0, 0, .76), mat('#ffe39a', .3, glow=.35, night_glow=9), .02, r2=.12); lamp((0, -.3, .8), 22, r=.12); lamp((-.5, -.7, 1.2), 12, r=.2)
            with group(loc=(1.0, .62, .17)): cyl(.13, .22, (0, 0, .12), 'orange', .03, r2=.17); blob([(0, 0, .4, .17), (.12, 0, .56, .14), (-.12, 0, .58, .14), (0, 0, .74, .12)], 'green', voxel=.028, smooth=5)
            # lối vào, cây, hoa ngoài sân
        else:
            y = -D / 2 + t / 2
            box((W + .06, t, H), (0, y, .14 + H / 2), 'cream', .02); box((t, D + .04, H), (W / 2 - t / 2, 0, .14 + H / 2), 'cream', .02)
            for x in (W / 2 - .02,): plate(round_poly([(-D / 2 - .02, 0), (D / 2 + .02, 0), (0, .86)], .05), t, 'cream', (x - t / 2, 0, .14 + H - .02), (90, 0, 90), .015)
            plate(round_poly([(-.24, 0), (.24, 0), (.24, .66), (.14, .84), (-.14, .84), (-.24, .66)], .09), .08, 'red', (-.62, y - .05, .16), bevel=.02); ball(.04, (-.46, y - .12, .52), 'gold'); box((.66, .34, .1), (-.62, y - .2, .1), 'white', .03)
            for x, yy, r in ((.42, y - .05, 0), (W / 2, .1, 90)):
                with group(loc=(x, yy, .92), rot=(0, 0, r)):
                    plate(rr(.74, .66, .08), .07, 'white', bevel=.025); plate(rr(.62, .54, .05), .06, WIN(), (0, -.03, 0), bevel=.015); box((.035, .05, .54), (0, -.06, 0), 'white', .01); box((.62, .05, .035), (0, -.06, 0), 'white', .01)
                    box((.8, .18, .1), (0, -.1, -.4), 'wood', .03); [ball(.06, (xx, -.13, -.32), c) for xx, c in ((-.28, 'red'), (-.1, 'gold'), (.1, 'rose'), (.28, 'red'))]
            # mái chạy dọc theo trục x: hai tấm dốc trước và sau
            for s in (-1, 1): box((W + .5, 1.42, .14), (0, s * .54, .14 + H + .36), 'blue', .055, (-s * 41, 0, 0))
            for k in (-1, 1): plate(ring2(.0001 + .1, 24), W + .52, 'blue', (0, 0, .14 + H + .84), (90, 0, 90), .02) if k == 1 else None
            for i in range(4): box((W + .42, .03, .03), (0, -.2 - i * .24, .14 + H + .79 - i * .208), 'navy', .008, (-41, 0, 0))
            box((.32, .32, .7), (.62, .34, 2.4), 'orange', .04); box((.4, .4, .12), (.62, .34, 2.76), 'white', .03)
            lamp((-.2, -1.5, .9), 14); lamp((1.8, .1, 1), 9)
    if trong:
        tree((-2.1, .5, 0), 1.45); tree((2.2, .7, 0), 1.1, 'leaf'); bush((2.1, -.5, 0), 1.7, 'green'); bush((-2.05, -.6, 0), 1.5, 'green'); bush((1.25, -1.5, 0), 1.2, CO2)
        with group(loc=(0, .12, 0), rot=(0, 0, -26)): [cyl(.17 - i * .006, .05, (-.62 + (.05 if i % 2 else -.05), -1.34 - .2 * i, .02), 'grey', .02) for i in range(3)]
        for x, y, c in ((-.9, -1.55, 'white'), (-1.3, -1.35, 'red'), (.6, -1.75, 'gold'), (1.75, -1.1, 'white'), (-1.7, -1.05, 'gold')): flower((x, y, 0), c, .2)
        den_duong(-1.55, -.95, .9)

def kinh():
    """Kính lúp rỗng ruột: phần kính để trống cho trang ghép cảnh thật vào."""
    torus(1, .1, (0, 0, 0), son('#ffc21a', '#e08f00'), (90, 0, 0)); torus(.93, .045, (0, -.06, 0), son('#fff0b8', '#ffd45c'), (90, 0, 0)); torus(1.08, .035, (0, .02, 0), son('#dd9500', '#b46f00'), (90, 0, 0))
    with group(rot=(0, -42, 0)):
        cyl(.13, .26, (0, 0, -1.2), son('#ffc21a', '#e08f00'), .03); cyl(.17, .1, (0, 0, -1.36), son('#dd9500', '#b46f00'), .03)
        lathe([(0, 0), (.15, 0), (.17, -.1), (.155, -.5), (.18, -.95), (.2, -1.12), (.16, -1.24), (0, -1.27)], son('#2470f2', '#1449b8'), (0, 0, -1.4), seg=60); torus(.168, .02, (0, 0, -1.62), 'gold'); torus(.186, .02, (0, 0, -2.4), 'gold')

def toa():
    """Tòa án: cột đá, cán cân vàng trên trán tường."""
    dao_lon(2.9, .7, 21, 1.8, day=.24)
    with group(loc=(0, .2, 0), rot=(0, 0, 0)):
        for i in range(4): box((3.7 - i * .24, 1.9 - i * .2, .14), (0, -.05 + i * .06, .07 + i * .14), DA if i % 2 else DA2, .03)
        box((3.0, 1.2, 1.5), (0, .16, 1.3), '#ffe9c4', .04)
        for x in (-1.22, -.74, .74, 1.22): cyl(.135, 1.34, (x, -.55, 1.27), 'white', .02, r2=.115); box((.36, .36, .1), (x, -.55, .61), DA, .025); box((.34, .34, .1), (x, -.55, 1.97), DA, .025); [box((.015, .02, 1.16), (x + k, -.675, 1.27), DA2, .004) for k in (-.05, 0, .05)]
        plate(round_poly([(-.36, 0), (.36, 0), (.36, .82), (.2, 1.06), (-.2, 1.06), (-.36, .82)], .1), .08, 'brown', (0, -.46, .56), bevel=.02); box((.025, .06, .94), (0, -.52, 1.02), '#7a4626', .004); [ball(.04, (s * .08, -.54, 1.0), 'gold') for s in (-1, 1)]
        for x in (-.98, .98): plate(rr(.2, .5, .06), .06, WIN(), (x, -.46, 1.3), bevel=.015)
        box((3.4, 1.5, .2), (0, .06, 2.12), DA, .04); plate(round_poly([(-1.76, 0), (1.76, 0), (0, .86)], .1), 1.36, 'brown', (0, .06, 2.22), bevel=.05); plate(round_poly([(-1.36, 0), (1.36, 0), (0, .64)], .07), .05, 'cream', (0, -.65, 2.29), bevel=.02)
        with group(loc=(0, -.72, 2.5), scale=.82):  # cán cân
            g = 'gold'; box((.05, .05, .42), (0, 0, .04), g, .015); box((.24, .06, .05), (0, 0, -.18), g, .015); box((.8, .05, .05), (0, 0, .2), g, .015); ball(.055, (0, 0, .28), g)
            for s in (-1, 1): [tube([(s * .37, 0, .19), (s * .37 + k * .12, 0, -.02)], .012, g) for k in (-1, 1)]; plate([(-.16, .02), (.16, .02), (.1, -.07), (-.1, -.07)], .06, g, (s * .37, 0, -.03), bevel=.012)
        lamp((0, -1.3, 1.1), 18, r=.15); lamp((-1.2, -1.2, 1), 8); lamp((1.2, -1.2, 1), 8)
    for s in (-1, 1): tree((s * 2.3, .5, 0), 1.7, '#3fae57', kind='cone'); tree((s * 1.95, 1.0, 0), 1.35, '#4fbf62', kind='cone'); bush((s * 2.2, -.55, 0), 1.6, 'green'); den_duong(s * 1.55, -1.2, 1)
    duong([(0, -.95), (.06, -1.35), (-.08, -1.95)], .7)
    for x, y, c in ((-1.0, -1.6, 'white'), (.9, -1.65, 'red'), (1.3, -1.45, 'gold'), (-1.75, -1.2, 'rose')): flower((x, y, 0), c, .2)

def _to(dau=True):
    """Một tờ bản án đã ẩn danh: các dòng chữ là vạch, tên bị che, dấu tròn đỏ."""
    plate(rr(1.5, 2.04, .06), .05, 'paper', (0, 0, 0), bevel=.015); plate(rr(.6, .1, .04), .03, 'ink', (0, -.035, .8), bevel=.006); plate(rr(.36, .05, .02), .03, 'grey', (0, -.035, .67), bevel=.006)
    for i, w in enumerate((1.16, 1.02, 1.16, .84, 1.1, .7)): plate(rr(w, .06, .03), .03, 'grey', (-(1.16 - w) / 2, -.035, .46 - i * .15), bevel=.006)
    for x, z, w in ((-.2, .31, .34), (.24, .01, .4)): plate(rr(w, .1, .03), .04, 'ink', (x, -.05, z), bevel=.006)  # phần tên đã bôi đen
    if dau: torus(.2, .025, (.38, -.05, -.66), 'red', (90, 0, 0)); plate(star2(.11, .05, rnd=.008), .03, 'red', (.38, -.05, -.66), bevel=.005)

def giay(i):
    if i <= 3:
        with group(rot=((0, 0, 0), (-18, 14, 24), (24, -20, -30))[i - 1]): _to()
        return
    # chồng hồ sơ cao, tờ trên cùng xoè ra
    q = random.Random(5); z = 0; mau = ['blue', 'gold', 'teal', 'red', 'violet', 'orange']
    for k in range(15):
        h = q.uniform(.1, .16); a = q.uniform(-9, 9); x, y = q.uniform(-.07, .07), q.uniform(-.05, .05)
        with group(loc=(x, y, z), rot=(0, 0, 24 + a)):
            box((1.72, 1.24, .03), (0, 0, .015), mau[k % 6], .01); box((1.6, 1.14, h), (.02, 0, .03 + h / 2), 'paper', .012); [box((1.605, 1.145, .008), (.02, 0, .03 + h * j / 3), 'grey', .001) for j in (1, 2)]; box((1.72, 1.24, .03), (0, 0, .045 + h), mau[k % 6], .01); box((.3, .06, .07), (-.45 + (k % 4) * .3, -.63, .03 + h / 2), 'white', .01)
        z += h + .062
    with group(loc=(0, 0, z + .04), rot=(-90, 0, 28), scale=.72): _to()

BAIT = ['quyen', 'gap', 'so', 'loi', 'cam', 'thang', 'mat']
def cau(ten):
    """Lưỡi câu, mỗi lưỡi một mồi. Đỉnh lưỡi câu ở (0, 1.62): trang nối dây từ đó lên."""
    t = son('#b9c9dc', '#7d92ad')
    pts = [(0, 0, 1.5), (0, 0, .2)] + [(.5 - .5 * math.cos(math.radians(a)), 0, .1 - .56 * math.sin(math.radians(a))) for a in range(0, 200, 12)]
    tube(pts, .06, t); torus(.11, .045, (0, 0, 1.62), t, (90, 0, 0)); x, y, z = pts[-1]; plate([(-.02, -.18), (.09, .14), (-.17, -.06)], .08, t, (x - .02, 0, z + .02), bevel=.02)
    with group('moi', (.5, -.22, -.12)):
        if ten == 'quyen':  # mũ kêpi chung chung, không phù hiệu thật
            ball(.5, (0, 0, .26), 'navy', (1.12, .8, .62)); cyl(.46, .2, (0, 0, .08), '#16357c', .03).scale = (1.02, .8, 1); torus(.46, .03, (0, 0, .16), 'gold').scale = (1.02, .8, 1); ball(.42, (0, -.24, -.02), 'black', (1, .8, .2), (18, 0, 0)); plate(star2(.17, .08, rnd=.015), .06, 'gold', (0, -.4, .32), (76, 0, 0), .015)
        elif ten == 'gap':
            plate(ring2(.46, 64), .26, 'red', bevel=.06); plate(ring2(.36, 64), .06, 'white', (0, -.13, 0), bevel=.015); box((.04, .03, .24), (0, -.18, .11), 'ink', .01); box((.19, .03, .04), (.08, -.18, 0), 'ink', .01); ball(.04, (0, -.18, 0), 'red'); [ball(.17, (s * .32, 0, .44), 'gold', (1, .8, .8), (0, s * 36, 0)) for s in (-1, 1)]; [cyl(.05, .22, (s * .26, 0, -.46), 'ink', .015, (0, -s * 24, 0)) for s in (-1, 1)]; [plate(ring2(.03, 16), .02, 'ink', (.29 * math.cos(a), -.165, .29 * math.sin(a)), bevel=.004) for a in [math.tau * i / 4 for i in range(4)]]
        elif ten == 'so':
            cyl(.48, .18, (0, 0, -.36), 'ink', .04); cyl(.4, .1, (0, 0, -.24), 'slate', .03); lathe([(0, .62), (.16, .6), (.31, .48), (.36, .3), (.36, 0), (0, 0)], mat('red', glow=0, night_glow=0), (0, 0, -.2)); box((.11, .05, .3), (-.13, -.33, .1), '#ff9d92', .02); [tube([(.62 * math.cos(math.radians(a)), 0, .1 + .62 * math.sin(math.radians(a))), (.8 * math.cos(math.radians(a)), 0, .1 + .8 * math.sin(math.radians(a)))], .04, 'gold') for a in (20, 55, 90, 125, 160)]
        elif ten == 'loi':
            for r in range(3):
                for i in range(3 - r): box((.44, .3, .2), ((i - (2 - r) / 2) * .47, 0, -.34 + r * .21), 'gold', .045, taper=.8)
            [plate(star2(s, s * .4, 4, .02), .05, mat('#fff3c4', glow=.4), (x, -.2, z), bevel=.012) for x, z, s in ((-.42, .24, .13), (.46, .12, .1), (.1, .42, .1))]
        elif ten == 'cam': plate(heart2(.52), .34, 'red', (0, 0, 0), bevel=.13); plate(heart2(.16), .06, '#ff9d92', (-.2, -.19, .2), bevel=.025)
        elif ten == 'thang':
            for i, n in enumerate((2, 4, 6)): [coin((-.42 + i * .42, 0, -.44 + j * .115), .21, .1, (0, 0, 20 * j)) for j in range(n)]
            tube([(-.5, -.26, .02), (.02, -.26, .28), (.32, -.26, .56)], .045, 'red'); plate([(-.13, -.09), (.13, -.09), (0, .15)], .09, 'red', (.38, -.26, .62), (90, 44, 0), .02)
        elif ten == 'mat':
            plate(rr(.86, .72, .16), .34, 'violet', (0, 0, -.1), bevel=.08); tube([(-.25, 0, .2), (-.25, 0, .42), (-.17, 0, .58), (0, 0, .65), (.17, 0, .58), (.25, 0, .42), (.25, 0, .2)], .075, '#c9d6e2'); cyl(.1, .05, (0, -.19, -.04), 'ink', .015, (90, 0, 0)); plate(round_poly([(-.045, 0), (.045, 0), (.075, -.22), (-.075, -.22)], .02), .05, 'ink', (0, -.19, -.06), bevel=.01)

def luat(i):
    """Ba điều phải nhớ: két sắt mở bằng chìa vàng (OTP), phong bì có mắt xích bị chặn (link), tờ lịch sinh nhật kẹt ổ khóa (mật khẩu)."""
    if i == 1:
        with group(rot=(0, 0, -16)):
            box((2.3, 1.7, 2.2), (0, 0, 0), son('#2470f2', '#123f9e'), .16); box((1.86, .1, 1.76), (0, -.86, 0), son('#5b9bff', '#2160d2'), .08); box((1.66, .06, 1.56), (0, -.92, 0), son('#2f79f4', '#1449b8'), .07)
            for x in (-.8, .8): box((.36, .5, .2), (x, -.2, -1.16), 'ink', .05)
            for z in (-.5, .5): cyl(.09, .42, (1.0, -.88, z), 'gold', .03)
            cyl(.44, .14, (-.16, -.98, -.2), 'gold', .04, (90, 0, 0)); cyl(.3, .2, (-.16, -1.0, -.2), son('#fff0b8', '#ffd45c'), .04, (90, 0, 0)); [box((.1, .1, .28), (-.16 + .43 * math.cos(math.radians(a)), -1.05, -.2 + .43 * math.sin(math.radians(a))), 'gold', .035, (0, 90 - a, 0)) for a in range(0, 360, 60)]
            box((1.36, .08, .34), (-.02, -.97, .5), 'ink', .05); [ball(.065, (-.5 + k * .19, -1.03, .5), mat('#ffd23d', glow=.5)) for k in range(6)]
        with group(loc=(1.36, -1.5, -.62), rot=(0, 26, -10), scale=.95):  # chìa vàng
            g = son('#ffc21a', '#e08f00'); torus(.32, .1, (0, 0, .62), g, (90, 0, 0)); cyl(.085, .98, (0, 0, -.12), g, .02); [box((.3, .14, .13), (.17, 0, z), g, .03) for z in (-.52, -.27)]
    elif i == 2:
        with group(rot=(0, -5, 14)):
            box((2.7, .34, 1.8), (0, 0, 0), son('#fff7e6', '#f0d9ab'), .1); plate(round_poly([(-1.3, .82), (1.3, .82), (0, -.34)], .14), .12, son('#ffe3a6', '#f5c768'), (0, -.2, 0), bevel=.04)
            [tube([(s * 1.22, -.19, -.76), (s * .34, -.19, -.02)], .022, '#e8c88c') for s in (-1, 1)]
        for s in (-1, 1):
            with group(loc=(s * .36, -.78, -.02 + s * .06), rot=(s * 12, -28, 0)): tube([(.42 * math.cos(math.radians(a)) + (.2 if math.cos(math.radians(a)) > 0 else -.2), 0, .27 * math.sin(math.radians(a))) for a in range(0, 361, 15)], .1, son('#9fb4cc', '#64809f'))
        with group(loc=(1.12, -1.1, -.78)):
            plate(ring2(.56, 72), .2, son('#f04438', '#b8231a'), bevel=.06); plate(ring2(.44, 64), .06, 'white', (0, -.11, 0), bevel=.015); box((.56, .06, .16), (0, -.16, 0), son('#f04438', '#b8231a'), .03)
    else:
        with group(rot=(0, 0, 12)):
            box((2.1, .5, 2.1), (0, 0, 0), son('#ffffff', '#d5e0ee'), .12); box((2.14, .54, .56), (0, 0, .8), son('#f04438', '#b8231a'), .12)
            for x in (-.6, .6): cyl(.13, .5, (x, -.02, 1.12), 'ink', .05)
            for r in range(3):
                for c in range(4): box((.3, .05, .24), (-.66 + c * .44, -.27, .22 - r * .4), '#dbe6f3', .03)
        with group(loc=(-.62, -.86, -.72), rot=(0, 0, 6), scale=.92):  # bánh sinh nhật
            cyl(.66, .42, (0, 0, -.16), son('#ffb3c7', '#f0799a'), .08); cyl(.68, .14, (0, 0, .1), 'white', .06); [ball(.1, (.62 * math.cos(a), .62 * math.sin(a), .04), 'white', (1, 1, 1.3)) for a in [math.tau * k / 12 for k in range(12)]]
            for x, m in ((-.28, 'blue'), (0, 'gold'), (.28, 'teal')): cyl(.045, .36, (x, -.1, .34), m, .015); ball(.075, (x, -.1, .6), mat('#ffb21a', glow=.8), (.8, .8, 1.5))
        with group(loc=(.82, -.78, -.42), rot=(0, 8, -8), scale=1.15):  # ổ khóa
            tube([(-.27, 0, .1), (-.27, 0, .4), (-.19, 0, .58), (0, 0, .66), (.19, 0, .58), (.27, 0, .4), (.27, 0, .1)], .085, '#c9d6e2'); plate(rr(.94, .8, .18), .36, son('#ffc21a', '#e08f00'), (0, 0, -.22), bevel=.08); cyl(.115, .06, (0, -.2, -.14), 'ink', .015, (90, 0, 0)); plate(round_poly([(-.05, 0), (.05, 0), (.085, -.26), (-.085, -.26)], .02), .06, 'ink', (0, -.2, -.16), bevel=.01)

def doi():
    """Đồi cỏ tiền cảnh chạy hết bề ngang màn hình; người và Ớt đứng trên đó."""
    blobs = []
    for x, y, w, h, c in ((-4.6, 1.2, 3.4, 1.0, CO2), (4.4, 1.4, 3.8, 1.15, CO2), (0, 0, 7.6, 1.0, CO), (-5.4, -.5, 3.6, .84, '#8fe36a'), (5.6, -.6, 3.2, .8, '#8fe36a')): ball(1, (x, y, -1.2), c, (w, 1.1, h + .6))
    for x, y, z, h, c, k in ((-5.9, 1.4, .1, 1.5, '#3fae57', 'cone'), (-5.0, 1.3, .3, 1.9, '#3fae57', 'cone'), (-4.1, 1.5, .28, 1.3, '#4fbf62', 'cone'), (4.1, 1.5, .4, 1.4, '#4fbf62', 'cone'), (5.0, 1.3, .5, 1.9, '#3fae57', 'cone'), (5.8, 1.5, .34, 1.5, '#3fae57', 'cone'), (-6.3, -.4, -.05, 1.1, 'green', 'ball'), (6.4, -.5, -.05, 1.15, 'green', 'ball')): tree((x, y, z), h, c, kind=k)
    q = random.Random(2)
    for i in range(16):
        x = q.uniform(-6.2, 6.2); yy = -1.02
        f = lambda x, cx, w, h: -1.2 + (h + .6) * max(0, 1 - ((x - cx) / w) ** 2) ** .5
        z = max(f(x, 0, 7.6, 1.0), f(x, -5.4, 3.6, .84), f(x, 5.6, 3.2, .8)); flower((x, yy - .3, z * .62 - .28), q.choice(['white', 'gold', 'red', 'rose']), .2)

def may():
    from PIL import Image, ImageOps
    for i, (seed, them) in enumerate(((3, ((1.1, .05, -.1, .8), (-1.05, .1, -.06, .74), (.3, -.2, -.22, .7))), (8, ((-1.0, .05, -.1, .86), (.92, .1, -.12, .62))))):
        reset(False); cloud((0, 0, 0), 1.1, 'white', seed)
        for j, (x, y, z, s) in enumerate(them): cloud((x, y, z), s, 'white', seed + j + 1)
        lights(False); r = fit(8, pad=1.03); w = 560 if THU else 1300; p = f'{kit.OUT}/canh/may-{i + 1}.webp'; render(p, w, round(w / r))
        im = Image.open(p).convert('RGBA'); al = im.getchannel('A'); g = ImageOps.autocontrast(im.convert('L'), cutoff=1, mask=al.point(lambda v: 255 if v > 250 else 0))
        for ten, dam, nhat in (('', '#e3edfb', '#ffffff'), ('-chieu', '#f7a58a', '#ffd9b8'), ('-dem', '#2b3c66', '#40558a')):
            n = ImageOps.colorize(g, dam, nhat).convert('RGBA'); n.putalpha(al); n.save(p.replace('.webp', ten + '.webp'), 'WEBP', quality=80, method=6)

def ve(ten):
    if ten == 'may': return may()
    if ten == 'kinh': reset(); kinh(); lights(); camera(4.7, (.86, 0, -.96), 0); return ra('kinh', 1100)
    if ten == 'giay':
        for i in (1, 2, 3): reset(); giay(i); lights(); r = fit(0); ra(f'giay-{i}', 420, round(420 / r)) if r < 1 else ra(f'giay-{i}', 480, round(480 / r))
        reset(); giay(4); lights(); r = fit(16); return ra('ho-so', 760, round(760 / r) if r < 1 else None)
    if ten == 'luat':
        for i in (1, 2, 3): reset(); luat(i); lights(); r = fit(14); ra(f'luat-{i}', 760, round(760 / r))
        return
    if ten == 'cau':
        for i, b in enumerate(BAIT): reset(); cau(b); lights(); camera(2.62, (.4, 0, .5), 4); ra(f'cau-{i + 1}', 440, 600)
        return
    for night in (False, True):
        if ten == 'nha':
            for lop in ('trong', 'vo'): reset(night); nha(lop); lights(); camera(6.1, (0, 0, .62), 21); ra(f'nha-{lop}', 1300, None, night)
        else:
            reset(night); globals()[ten](); lights()
            if ten == 'lang': camera(10.9, (0, 0, 1.12), 19); ra(ten, 2200, 1660, night, 84)
            if ten == 'toa': camera(6.1, (0, 0, .72), 15); ra(ten, 1300, 1160, night)
            if ten == 'doi': camera(13.6, (0, 0, .2), 8); ra(ten, 2400, 620, night)

if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if not a.startswith('--')] or 'lang nha kinh toa giay cau luat doi may'.split(): ve(n)
