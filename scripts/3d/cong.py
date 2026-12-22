"""Đồ của trò Gác cổng: xe, bánh, trạm gác, thanh chắn, phố, đường. Dùng: python scripts/3d/cong.py [tên ...]
Xe nhìn ngang, cùng khung 640×360, tọa độ thân vẽ theo ô 160×84 như SVG cũ; bánh là ảnh riêng để xoay."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from popup import *
from popup import _dam, _hexsang

S = .0125
MAU = [('#ff4a46', '#d92a30', '#981520'), ('#2f7cf7', '#1b57cf', '#123f9e'), ('#ffc21a', '#ee8d08', '#b5650a'), ('#43c53c', '#25a035', '#14702a'), ('#9a5cf5', '#6f35d2', '#471d94')]
def v(d, r=.02): return tron(svg(d, S, 80, 64)[0], r)
def o(x, y): return (x - 80) * S, (64 - y) * S
def hcn(x, y, w, h, r=2): cx, cz = o(x + w / 2, y + h / 2); return rr(w * S, h * S, r * S, 8, cx, cz)
def tron_(x, y, r, n=40): cx, cz = o(x, y); return ring2(r * S, n, cx, cz)
def than(d, m, banh=(40, 124), gam=True):
    """Thân xe: khối dày, dải gầm sẫm, hốc bánh."""
    p = v(d, .05); tam([(x, z - .05) for x, z in p], son(m[2], _dam(m[2])), -.02, 1.0, .06); tam(p, son(m[0], m[1], _hexsang(m[0], .45)), .06, 1.0, .12)
    if gam:
        for g in giao(inset(p, .0), hcn(0, 58, 160, 14, 0)): tam(g, son(m[1], m[2]), .075, .1, .02)
    for x in banh: tam(tron_(x, 63, 16.5), son(m[1], m[2]), .1, .1, .03); tam(tron_(x, 64, 14.8), son('#1c2740', '#141c30'), .12, .08, .005)
def kinh_(d, y=.09, sang_=None):
    p = v(d, .02); tam(inset(p, -.025), son('#22304f', '#16203a'), y, .06, .015); tam(p, son('#bfe9ff', '#8fd0f5'), y + .02, .04, .005)
    if sang_:
        x, w = sang_
        for g in giao(inset(p, .02), [o(x, 60), o(x + w, 60), o(x + w + 12, 0), o(x + 12, 0)]): khong_bong(tam(g, son('#ffffff', phat=True), y + .025, .02, .002, res=1))
def nguoi(x, y, k, ao, duoi, kieu='be', toc=('#5a3a2c', '#3d261d'), z_=.12):
    """Người ngồi trong xe, vai cắt ở mép dưới ô kính (duoi)."""
    cx, cz = o(x, y)
    with group('ng', (cx, -z_, cz), scale=(k, k * .12, k)): mat_nguoi(ao, kieu=kieu, toc=toc, day_vai=(o(0, duoi - .6)[1] - cz) / k)
def den_xe(x, y, sau=False): p = hcn(x, y, 6, 9, 3) if not sau else hcn(x, y, 5, 10, 2.4); tam(inset(p, -.02), son('#ffffff', '#cddaf0') if not sau else 'do', .1, .1, .03); tam(inset(p, .012), son('#ffe88a', phat=True) if not sau else son('#ff8a80', phat=True), .13, .06, .01)
def nam(x, y, m=('#e9f0fa', '#aebfd6')): khong_bong(tam(hcn(x, y, 9, 2.6, 1.3), son(*m), .12, .05, .015))
def net_cua(x, y0, y1, m): khong_bong(tam(hcn(x, y0, 1.1, y1 - y0, .5), son(m[1], m[1]), .068, .03, .002, res=1))
def can_truoc(x, y=57, w=12): tam(hcn(x, y, w, 7, 3), 'kthep', .16, .5, .04, res=1)

def sedan(m):
    than('M12 58 C10 48 14 42 26 40 L48 38 L63 20 C67 15 72 13 80 13 L104 13 C112 13 118 16 122 21 L134 38 L145 41 C152 43 155 49 155 56 L155 60 C155 65 152 67 148 67 L18 67 C14 67 12 64 12 58 Z', m)
    kinh_('M56 38 L69 22.5 C71 20 74 19 78 19 L90 19 L90 38 Z', sang_=(60, 6)); kinh_('M95 19 L104 19 C109 19 113 21 115 24 L125 38 L95 38 Z'); nguoi(106, 32, .17, ('#ffffff', '#cddaf0'), 38)
    net_cua(92, 40, 58, m); net_cua(56, 40, 56, m); nam(78, 44); nam(112, 44); den_xe(148, 46); den_xe(12, 45, True); can_truoc(146); can_truoc(9)
    tam(hcn(122, 33, 7, 6, 2.5), son(m[0], m[1]), .2, .12, .04); tam(hcn(76, 8.5, 22, 5.5, 2.4), son('#ffffff', '#cddaf0'), .0, .4, .04); khong_bong(tam(hcn(80, 10, 14, 2.4, 1), son(m[2], m[2]), .03, .03, .002))
def suv(m):
    for x, w, c, h in ((62, 22, ('#c8793a', '#96502a'), 11), (87, 16, ('#07b59b', '#048578'), 8), (105, 13, ('#ff8420', '#dd5a0c'), 10)):
        tam(hcn(x, 8 - h, w, h, 2.4), son(*c), -.06, .5, .05); khong_bong(tam(hcn(x + w * .45, 8 - h, 2, h, .5), son(c[1], c[1]), -.045, .03, .002))
    than('M11 60 L11 38 C11 32 15 29 21 28 L40 27 L52 14 C54 11 57 10 61 10 L118 10 C125 10 130 13 133 19 L141 36 C150 38 155 44 155 53 L155 62 C155 66 152 68 148 68 L18 68 C14 68 11 66 11 60 Z', m)
    tam(hcn(54, 6.4, 72, 3, 1.4), 'kthep', .1, .1, .03, res=1); [tam(hcn(x, 7, 2.6, 5, 1), 'kthep', .1, .1, .03, res=1) for x in (60, 88, 116)]
    kinh_('M46 28 L56 17.5 C57 16.4 59 16 61 16 L76 16 L76 31 L46 31 Z', sang_=(48, 6)); kinh_('M81 16 L101 16 L101 31 L81 31 Z', sang_=(80, 7)); kinh_('M106 16 L117 16 C122 16 125 18 127 21 L132 31 L106 31 Z'); nguoi(117, 26, .15, ('#ffffff', '#cddaf0'), 31, 'ong', ('#eef3fa', '#c3d0e4')); nguoi(91, 26.5, .14, ('#ff6aa8', '#d93d80'), 31)
    net_cua(78.5, 33, 58, m); net_cua(103.5, 33, 58, m); nam(88, 38); nam(112, 38); den_xe(148, 42); den_xe(11, 36, True); can_truoc(145, 58, 13); can_truoc(8, 58, 13); tam(hcn(132, 26, 7, 7, 2.5), son(m[0], m[1]), .2, .12, .04)
def pickup(m):
    for i, (x, y, r, c) in enumerate(((20, 30, 9, ('#25a035', '#14702a')), (36, 28, 10, ('#43c53c', '#1f8a30')), (53, 31, 9, ('#25a035', '#14702a')), (67, 30, 8.5, ('#43c53c', '#1f8a30')))):  # dưa hấu
        cx, cz = o(x, y); khong_bong(bi(r * S, son(*c), cx, cz, -.2)); [khong_bong(tam(doi(tron(svg('M0 -9 C5 -5 5 5 0 9 C2 4 2 -4 0 -9 Z', S * r / 10, 0, 0)[0], .003), cx + k * r * S * .5, cz), son('#0f5a22', '#0b4419'), -.06 - abs(k) * .02, .02, .002)) for k in (-1, 0, 1)]
    than('M9 58 L9 40 C9 37 11 36 14 36 L78 36 L78 18 C78 13 82 10 87 10 L112 10 C119 10 124 13 127 18 L138 36 C149 38 155 44 155 53 L155 61 C155 65 152 67 148 67 L16 67 C11 67 9 64 9 58 Z', m)
    tam(hcn(8, 33.5, 70, 5, 2), 'kthep', .1, .2, .04, res=1)
    for x in (18, 34, 50, 66): khong_bong(tam(hcn(x, 42, 1.4, 12, .6), son(m[1], m[1]), .068, .03, .002, res=1))
    kinh_('M86 16.5 L111 16.5 C116 16.5 119 18 121 21 L130 35 L86 35 Z', sang_=(86, 6)); nguoi(109, 29.5, .17, ('#ff8420', '#dd5a0c') if m is MAU[1] else ('#1b62e6', '#1243ad'), 35); net_cua(82, 38, 58, m); nam(88, 42); den_xe(148, 43); den_xe(9, 42, True); can_truoc(145); can_truoc(6)
    tam(hcn(129, 30, 7, 6, 2.5), son(m[0], m[1]), .2, .12, .04)
def van(m):
    k = ('#ffffff', '#d6e1f2', '#8fa3c6')
    than('M9 60 L9 12 C9 7 12 4 17 4 L108 4 C115 4 120 7 123 13 L138 36 C149 38 155 44 155 53 L155 61 C155 65 152 67 148 67 L16 67 C11 67 9 64 9 60 Z', k)
    for g in giao(v('M9 60 L9 12 C9 7 12 4 17 4 L108 4 C115 4 120 7 123 13 L138 36 C149 38 155 44 155 53 L155 61 C155 65 152 67 148 67 L16 67 C11 67 9 64 9 60 Z', .05), hcn(0, 44, 160, 12, 0)): tam(g, son(m[0], m[1]), .085, .1, .01)
    for x in (40, 124): tam(tron_(x, 63, 16.5), son('#d6e1f2', '#b3c4df'), .1, .1, .03); tam(tron_(x, 64, 14.8), son('#1c2740', '#141c30'), .12, .08, .005)
    kinh_('M103 11 L108 11 C112 11 115 13 117 16 L129 35 L103 35 Z'); nguoi(113, 29.5, .17, (m[0], m[1]), 35); net_cua(99, 8, 58, ('#b9c8e0', '#b9c8e0')); nam(103, 39)
    cx, cz = o(54, 24)  # hộp hàng in trên thùng xe
    with group('hop', (cx, -.09, cz), scale=(.2, .12, .2)): day_(rr(1.9, 1.5, .16), ('#e0a468', '#b97a3e'), .0, .2, .05, .1, '#8a5426'); tam(rr(.42, 1.5, .02), son('#fff0c8', '#ecd29a'), .05, .06, .01); tam(rr(1.9, .1, .02, 4, 0, .3), son('#b97a3e', '#b97a3e'), .03, .04, .005)
    for i, (w, y) in enumerate(((14, 18), (20, 23), (11, 28))): khong_bong(tam(hcn(36 - w, y, w, 2.4, 1.2), son(m[0], m[1]), .08, .04, .01))
    den_xe(148, 46); den_xe(9, 45, True); can_truoc(145); can_truoc(6); tam(hcn(127, 28, 7, 8, 2.5), son(m[0], m[1]), .2, .12, .04)
def scooter(m):
    ao = ('#1b62e6', '#1243ad') if m is not MAU[1] else ('#ff8420', '#dd5a0c')
    for x in (56, 118): tam(tron_(x, 64, 7), 'kthep', -.1, .2, .02)
    day([o(118, 64), o(110, 40), o(104, 20)], .045, 'kthep', .0); day([o(98, 19), o(110, 17)], .04, son('#22304f', '#16203a'), .1)
    p = v('M36 50 C36 42 44 38 54 38 L88 38 C92 38 93 41 93 45 L93 54 L100 54 C104 54 104 50 104 46 L102 26 C102 22 110 22 111 26 L116 48 C117 53 122 54 128 58 C131 61 129 64 124 64 L112 60 L100 66 L72 66 C66 48 46 50 42 60 C38 60 36 56 36 50 Z', .03)
    tam([(x, z - .05) for x, z in p], son(m[2], _dam(m[2])), -.02, .5, .05); tam(p, son(m[0], m[1], _hexsang(m[0], .45)), .06, .5, .09); tam(v('M46 36 C46 32 50 31 56 31 L84 31 C90 31 92 34 90 38 L48 39 Z'), son('#33446b', '#202e50'), .1, .5, .07)
    khong_bong(tam(hcn(50, 44, 22, 3, 1.4), son('#ffffff', '#cddaf0'), .1, .05, .01)); tam(v('M104 24 C108 20 116 22 116 28 C116 33 108 34 105 31 Z'), 'kthep', .1, .3, .05); tam(tron_(113, 27.5, 3.6), son('#ffe88a', phat=True), .13, .06, .01)
    tam(hcn(32, 36.5, 26, 3, 1.4), 'kthep', .1, .4, .03, res=1)
    with group('thung', (o(44, 21)[0], 0, o(44, 21)[1]), scale=.9): day_(rr(.42, .42, .05), ('#ff8420', '#dd5a0c') if m is not MAU[0] else ('#2f7cf7', '#1b57cf'), .04, .5, .04, .03); khong_bong(tam(doi(KHIEN, 0, 0, .1), son('#ffffff', '#cddaf0'), .07, .04, .01))
    # người lái
    tam(v('M66 38 C64 28 68 18 78 17 C88 17 92 24 92 31 L90 38 Z'), son(*ao), .1, .34, .08); day([o(74, 36), o(92, 38), o(95, 53)], .085, son('#3b4f7d', '#283a62'), .16, smooth=True); tam(hcn(90, 51, 14, 6, 3), son('#ffffff', '#cddaf0'), .26, .2, .05); day([o(80, 22), o(90, 30), o(103, 20)], .055, son(*ao), .26, smooth=True); bi(.055, son('#ffcfa6', '#f0a878'), *o(104, 19.4), .27)
    cx, cz = o(80, 7)
    with group('dau', (cx, -.12, cz), scale=(.175, .16, .175)):
        tam(tron(gop(ring2(.66, 60, 0, .2, 1, .98), rr(1.0, .6, .3, 8, 0, -.08)), .1), son('#ffcfa6', '#f0a878'), .12, .3, .09)
        for s in (-1, 1): khong_bong(bi(.09, '#2a1a1c', .12 + s * .26, .02, .14, (1, .5, 1.25))); khong_bong(bi(.11, son('#ff9c86', '#f0826c'), .1 + s * .42, -.18, .12, (1, .25, .65)))
        khong_bong(day([(-.02, -.2), (.06, -.27), (.2, -.27), (.28, -.2)], .035, son('#b5452f', '#b5452f'), .16, smooth=True))
        tam(tron(svg('M22 86 C20 40 54 12 100 12 C146 12 180 40 178 86 C178 92 174 94 168 94 L32 94 C26 94 22 92 22 86 Z', .0105, 100, 60)[0], .04), son(m[0], m[1], _hexsang(m[0], .45)), .3, .5, .16, 0, .56); tam(rr(1.76, .17, .08, 8, .06, .3), son('#ffffff', '#cddaf0'), .34, .5, .05); khong_bong(tam(doi(rr(.12, .4, .06), -.42, .84, 1, -30), son('#ffffff', phat=True), .33, .03, .01))
def bus(m):
    than('M5 60 L5 10 C5 4 9 1 14 1 L138 1 C146 1 150 5 151 11 L155 46 L155 61 C155 65 152 67 148 67 L12 67 C7 67 5 64 5 60 Z', m)
    for g in giao(v('M5 60 L5 10 C5 4 9 1 14 1 L138 1 C146 1 150 5 151 11 L155 46 L155 61 C155 65 152 67 148 67 L12 67 C7 67 5 64 5 60 Z', .05), hcn(0, 38, 160, 6, 0)): tam(g, son('#ffffff', '#d6e1f2'), .08, .1, .01)
    for i, x in enumerate((12, 35, 58, 81)): kinh_(f'M{x} 9 L{x + 18} 9 L{x + 18} 32 L{x} 32 Z', sang_=(x - 4, 5) if i % 2 else None)
    for x, a, kd, t in ((21, ('#ff6aa8', '#d93d80'), 'ba', ('#dfe6f2', '#b4c2da')), (67, ('#07b59b', '#048578'), 'be', ('#2b2433', '#1b1622')), (90, ('#ffc21a', '#ee8d08'), 'be', ('#5a3a2c', '#3d261d'))): nguoi(x, 26.5, .15, a, 32, kd, t)
    kinh_('M105 9 L120 9 L120 56 L105 56 Z', sang_=(104, 5)); khong_bong(tam(hcn(112, 9, 1.2, 47, .4), son('#22304f', '#22304f'), .125, .03, .002)); kinh_('M127 9 L138 9 C142 9 144 11 144.6 15 L147.4 34 L127 34 Z'); nguoi(136, 28, .15, ('#ffffff', '#cddaf0'), 34)
    tam(hcn(20, -2.5, 60, 4, 1.8), son(_hexsang(m[0], .35), m[0]), -.1, .5, .04); den_xe(148, 47); den_xe(5, 45, True); can_truoc(144, 58, 14); can_truoc(2, 58, 12); tam(hcn(149, 14, 5, 12, 2.2), son('#33446b', '#202e50'), .2, .12, .04)
XE = dict(sedan=sedan, suv=suv, pickup=pickup, van=van, scooter=scooter, bus=bus)
def banh():
    tam(ring2(1, 90), son('#2b3653', '#1b2439'), 0, .3, .12)
    for i in range(20): a = math.tau * i / 20; khong_bong(tam(doi(rr(.07, .12, .02), .95 * math.sin(a), .95 * math.cos(a), 1, -math.degrees(a)), son('#1b2439', '#1b2439'), .01, .04, .004))
    vien(ring2(.7, 80), 'kthep', .1, .05, .1, .03, res=1); tam(ring2(.6, 70), son('#8496b4', '#66799a'), .02, .05, .005)
    for i in range(5): khong_bong(tam(doi(tron([(-.09, 0), (.09, 0), (.15, .58), (-.15, .58)], .03), 0, 0, 1, i * 72), 'kbac', .08, .08, .02))
    tam(ring2(.2, 40), 'kvang', .13, .1, .04)
# ---------- trạm gác ----------
def tram(truoc=False):
    TR, DO = son('#ffffff', '#cddaf0'), son('#f03a2f', '#b3161c')
    if not truoc:
        tam(rr(2.2, 2.5, .06, 6, 0, 1.55), son('#8fd0f5', '#5fb0e0'), -.5, .1, .02)  # vách trong
        for g in giao(rr(2.0, 2.3, .06, 6, 0, 1.55), ring2(1.5, 60, .4, .8)): tam(g, son('#a9ddfa', '#8fd0f5'), -.48, .04, .002)
        tam(rr(.5, .62, .05, 6, -.62, 2.1), son('#fff3dc', '#e8c793'), -.42, .06, .02); [khong_bong(tam(rr(.34, .05, .02, 4, -.62, 2.26 - i * .13), son('#c3a06a', '#c3a06a'), -.4, .03, .002)) for i in range(4)]
        tam(ring2(.24, 40, .66, 2.22), son('#ffffff', '#cddaf0'), -.4, .08, .03); vien(ring2(.26, 40, .66, 2.22), son('#1b57cf', '#123f9e'), .06, -.36, .06, .02); khong_bong(day([(.66, 2.35), (.66, 2.22), (.75, 2.17)], .02, son('#22304f', '#22304f'), -.36))
        for s in (-1, 1): tam(rr(.2, 2.3, .05, 6, s * 1.08, 1.5), TR, .06, .5, .04); khong_bong(tam(rr(.06, 2.2, .02, 4, s * 1.08, 1.5), son('#e4ecf8', '#cddaf0'), .075, .03, .002))
        # mái
        tam(tron([(-1.62, 2.58), (1.62, 2.58), (1.2, 3.28), (-1.2, 3.28)], .08), DO, .34, 1.2, .08)
        for i in range(9): x = -1.4 + i * .35; tam(gop(ring2(.175, 24, x, 2.56), rr(.35, .16, .01, 3, x, 2.64)), son(*(('#ff5a4a', '#d5281f') if i % 2 else ('#ffffff', '#cddaf0'))), .42, .1, .03)
        tam(rr(2.5, .14, .06, 6, 0, 3.3), son('#c9211c', '#8f1015'), .38, 1.1, .04); tam(doi(KHIEN, 0, 3.0, .27), 'kvang', .46, .14, .05, res=0); tam(inset(doi(KHIEN, 0, 3.0, .27), .06), 'lam', .48, .06, .01); khong_bong(tam(doi(TICK, 0, 3.01, .26), son('#ffffff', '#cddaf0'), .5, .04, .01))
        cyl(.07, .2, (.86, .1, 3.46), 'kthep', .02); ball(.15, (.86, .1, 3.62), son('#ffb21f', phat=True))
    # phần trước: bệ quầy che chân Ớt
    tam(rr(2.5, 1.06, .06, 6, 0, .53), TR, .3, .8, .05); tam(rr(2.5, .3, .02, 4, 0, .5), DO, .315, .1, .01)
    for i in range(6): khong_bong(tam([(-1.2 + i * .42, .36), (-1.0 + i * .42, .36), (-.86 + i * .42, .64), (-1.06 + i * .42, .64)], TR, .325, .03, .002, res=1))
    tam(rr(2.72, .17, .07, 6, 0, 1.1), 'go', .42, .95, .05); tam(rr(2.6, .14, .05, 6, 0, .07), son('#9fb0cc', '#74879f'), .36, .85, .04)
    with group('chau', (-.98, -.5, 1.18)): lathe([(0, 0), (.14, 0), (.19, .2), (.21, .24), (0, .24)], son('#c8702f', '#94481c'), seg=40); blob([(0, 0, .36, .16), (.13, 0, .3, .11), (-.13, 0, .3, .11)], son('#35b233', '#1c8a3a'), voxel=.025, smooth=3); [khong_bong(bi(.045, c, x, z, .15)) for x, z, c in ((-.08, .42, 'do'), (.1, .38, 'kvang'), (.0, .3, 'hong'))]
    with group('chuong', (.98, -.52, 1.18)): lathe([(0, 0), (.17, 0), (.17, .04), (0, .04)], 'kthep', seg=40); lathe([(0, .04), (.15, .04), (.14, .12), (.08, .19), (0, .21)], 'kvang', seg=40); ball(.03, (0, 0, .23), son(*P['kvang']))
def can():
    q = rr(7.6, .4, .2, 10, 0, 0); tam([(x, z - .06) for x, z in q], son('#8f1015', '#6b0b10'), -.02, .2, .03); tam(q, son('#ffffff', '#cddaf0'), .06, .26, .09)
    for i in range(7):
        for g in giao(inset(q, .004), [(-3.7 + i * 1.06, -.3), (-3.18 + i * 1.06, -.3), (-2.98 + i * 1.06, .3), (-3.5 + i * 1.06, .3)]): tam(g, son('#f03a2f', '#b3161c'), .075, .1, .01)
    tam(ring2(.13, 30, -3.6, 0), son('#ffd23f', phat=True), .12, .08, .02); tam(ring2(.3, 40, 3.5, 0), 'kthep', .16, .2, .06, res=1); tam(ring2(.12, 30, 3.5, 0), 'kvang', .2, .08, .03)
def tru():
    tam(rr(1.0, .26, .08, 6, 0, .13), son('#6f86a8', '#54698a'), .1, 1.0, .05); day_(rr(.72, 2.0, .16, 8, 0, 1.2), ('#ffc21a', '#ee8d08'), .06, .6, .08, .06, '#b5650a')
    for z in (.62, 1.0): tam(rr(.74, .17, .02, 4, 0, z), son('#22304f', '#16203a'), .08, .1, .01)
    tam(ring2(.24, 40, 0, 1.72), 'kthep', .16, .16, .05, res=1); tam(ring2(.1, 30, 0, 1.72), son('#ff4a46', phat=True), .22, .06, .02); tam(rr(.5, .16, .07, 6, 0, 2.26), son('#33446b', '#202e50'), .04, .4, .04); ball(.13, (0, 0, 2.42), son('#ff5a3c', phat=True))
# ---------- phố và đường, ghép được hai đầu ----------
L = 12.0
def pho():
    r = random.Random(5); x = 0
    NHA = [('#ffe3b8', '#eec48c'), ('#cfe6f8', '#a8cbe6'), ('#ffd0c0', '#eeac98'), ('#d9efc6', '#b5d79c'), ('#e6dbf6', '#c6b4e4'), ('#fff0cf', '#ecd29e')]; MAI = [('#e8705a', '#c24d3c'), ('#6aa3dc', '#4a80bb'), ('#d98a4e', '#b36a34')]
    tam([(-L, -.4), (L, -.4), (L, .3), (-L, .3)], son('#a9d98f', '#a9d98f'), -1.4, .05, .002)
    for d in (-L, 0, L):  # tầng xa
        rr_ = random.Random(9); q = -L / 2
        while q < L / 2 - .3: w = min(rr_.uniform(.7, 1.3), L / 2 - q); h = rr_.uniform(1.5, 3.0); tam([(q + d, 0), (q + w + d, 0), (q + w + d, h), (q + d, h)], son(*(('#5f78a8',) * 2 if kit.NIGHT else ('#c3dcf2',) * 2)), -1.6, .05, .002, res=1); q += w
    W = [1.0, 1.25, .9, 1.3, 1.05, 1.2, .95, 1.15, 1.0]; k = L / (sum(W) + 9 * .33); q = -L / 2 + .16 * k
    for i, w0 in enumerate(W):
        w = w0 * k; h = [2.0, 1.5, 2.5, 1.35, 2.2, 1.7, 2.65, 1.45, 1.9][i]; m = NHA[i % 6]; c = q + w / 2; t = MAI[i % 3]
        tam([(q, 0), (q + w, 0), (q + w, h), (q, h)], son(*m), 0, .5, .03)
        if i % 2: tam(tron([(q - .12, h - .02), (q + w + .12, h - .02), (c + w * .28, h + .42), (c - w * .28, h + .42)], .04), son(*t), .08, .6, .04)
        else: tam(rr(w + .16, .14, .04, 4, c, h), son(*t), .08, .6, .03); (tam(rr(.34, .3, .05, 5, c + .16, h + .24), son('#b9cbe0', '#93a9c6'), -.05, .3, .04) if i % 4 else [khong_bong(bi(.13, son('#6fbf5c', '#4c9d44'), c - .24 + j * .22, h + .16, .1)) for j in range(3)])
        tang = int((h - .75) / .55)
        for a in range(tang):
            z = 1.02 + a * .55
            for s in (-1, 1): p = rr(w * .27, .32, .03, 5, c + s * w * .23, z); tam(inset(p, -.03), son('#ffffff', '#dbe5f3'), .04, .06, .01); khong_bong(tam(p, son('#8cc9ee', '#74b4dd') if (i + a + (s > 0)) % 3 else son('#ffe08a', phat=True), .05, .04, .002))
            if a == 0: tam(rr(w * .84, .1, .02, 4, c, z - .25), son('#ffffff', '#cddaf0'), .16, .3, .02)
        tam(rr(w * .3, .52, .03, 5, c - w * .22, .26), son(*t), .04, .06, .01); tam(rr(w * .4, .36, .03, 5, c + w * .2, .38), son('#8cc9ee', '#74b4dd'), .04, .06, .01)
        for j in range(5): ww = w * .9 / 5; tam(gop(ring2(ww / 2, 14, c - w * .45 + ww * (j + .5), .66), rr(ww, .1, .005, 3, c - w * .45 + ww * (j + .5), .71)), son(*(t if j % 2 else ('#ffffff', '#dbe5f3'))), .24, .1, .01)
        q += w + .33 * k
    for i, x in enumerate((-5.2, -2.75, -.35, 2.05, 4.3)):
        cyl(.05, .8, (x, -.7, .4), son('#a8764a', '#83552f'), .01); blob([(0, 0, 1.0, .34), (.24, 0, .86, .24), (-.24, 0, .88, .25), (.04, 0, 1.24, .24)], son(*(('#6fc65c', '#48a045') if i % 2 else ('#58b455', '#3a8f42'))), (x, -.7, 0), .035, 6)
def duong():
    H = 3.4; z = lambda t: H / 2 - t * H
    def dai(t0, t1, m, y=0): return tam([(-L, z(t1)), (L, z(t1)), (L, z(t0)), (-L, z(t0))], son(*m), y, .06, .001, res=1)
    dai(-.1, .2, ('#d9e1ec', '#c0ccdc'))
    for i in range(-24, 25):
        x = i * .5; khong_bong(tam([(x - .012, z(.1)), (x + .012, z(.1)), (x + .012, z(0)), (x - .012, z(0))], son('#b7c4d6', '#b7c4d6'), .01, .02, .001, res=1)); khong_bong(tam([(x + .238, z(.2)), (x + .262, z(.2)), (x + .262, z(.1)), (x + .238, z(.1))], son('#b7c4d6', '#b7c4d6'), .01, .02, .001, res=1))
        if i % 5 == 0: khong_bong(tam([(x, z(.1)), (x + .49, z(.1)), (x + .49, z(.0)), (x, z(.0))], son('#cad5e3', '#cad5e3'), .005, .02, .001, res=1))
    dai(.095, .105, ('#b7c4d6', '#b7c4d6'), .01)
    for i in range(-12, 12): tam([(i, z(.28)), (i + 1, z(.28)), (i + 1, z(.2)), (i, z(.2))], son(*(('#ffffff', '#dbe5f3') if i % 2 else ('#ff6a58', '#e04a3c'))), .03, .06, .012, res=1); khong_bong(tam([(i, z(.31)), (i + 1, z(.31)), (i + 1, z(.28)), (i, z(.28))], son(*(('#b7c4d6', '#b7c4d6') if i % 2 else ('#b8332a', '#b8332a'))), .02, .04, .001, res=1))
    dai(.31, 1.1, ('#55627a', '#475269')); dai(.31, .345, ('#3e4a61', '#3e4a61'), .005); dai(.94, 1.1, ('#4a566d', '#3e4a61'), .005)
    for i in range(-6, 6): khong_bong(tam(rr(1.1, .15, .05, 6, i * 2 + 1, z(.66)), son('#fff4d2', '#fff4d2'), .02, .03, .005))
    r = random.Random(3)
    for i in range(26):
        x, t, w = r.uniform(-5.7, 5.7), r.choice((r.uniform(.39, .58), r.uniform(.74, .92))), r.uniform(.08, .26); khong_bong(tam(rr(w, .045, .02, 5, x, z(t)), son('#64728b', '#64728b'), .01, .02, .002))
def lam(n, f, w, h, cam, dem=False, **k):
    if sys.argv[1:] and not any(n.startswith(a) for a in sys.argv[1:]): return
    reset(dem); f(); khung(*cam); ve(f'{kit.OUT}/cong/{n}.webp', w, h, **k)
if __name__ == '__main__':
    for n, f in XE.items():
        for i, m in enumerate(MAU): lam(f'xe-{n}-{i + 1}', lambda: f(m), 640, 400, (2.1, 0, .33, 6), quality=86)
    lam('banh', banh, 128, 128, (2.06, 0, 0, 0))
    lam('tram', tram, 420, 560, (4.5, 0, 1.92, 6)); lam('tram-truoc', lambda: tram(True), 420, 560, (4.5, 0, 1.92, 6))
    lam('can', can, 960, 80, (7.8, 0, -.02, 0)); lam('tru', tru, 160, 320, (2.9, 0, 1.24, 6))
    for d in ('', '-dem'): lam('pho' + d, pho, 1600, 440, (L, 0, 1.4, 0), bool(d), quality=82); lam('duong' + d, duong, 1200, 340, (L, 0, 0, 0), bool(d), bong=False, quality=82)
