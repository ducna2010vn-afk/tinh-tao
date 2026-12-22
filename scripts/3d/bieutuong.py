"""Icon màu của app. Dùng: python scripts/3d/bieutuong.py [nhóm] [tên ...]; nhóm: icon, nut, hieu."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import khoi, kit, asset
from asset import *
from khoi import _add, P
from asset import _dam, _hexsang

def day_(p, m, y=0, d=.2, b=.07, lech=.08, chan=None, res=4, no=0):
    """Tấm có chân sẫm lệch xuống, như nút của app. m: tên trong P hoặc (màu, bậc tối)."""
    mm = son(*m) if isinstance(m, tuple) else son(m); c = chan or _dam((m[1] if isinstance(m, tuple) else P[m][1]) if (isinstance(m, tuple) or m in P) else m, .8)
    if (m[0] if isinstance(m, tuple) else m) == '#ffffff' and not no: no = -.05; tam(inset(p, -.05), son(c, _dam(c)), y - d * .3, d * .5, .02)  # vật trắng có viền xanh nhạt để không chìm vào nền trắng
    tam([(x, z - lech) for x, z in inset(p, no)] if no else [(x, z - lech) for x, z in p], son(c, _dam(c)), y - d * .5, d * .7, .02); return tam(p, mm, y, d, b, res=res)
def net(pts, r, m, y=.1): return day(pts, r, m if not isinstance(m, tuple) else son(*m), y)
def vet_sang(p, y): khong_bong(tam(p, son('#ffffff', phat=True), y, .02, .004))
TICK = tron(svg('M52 104 C46 98 47 88 54 83 C60 79 67 80 72 85 L90 103 L130 60 C136 54 145 54 151 60 C157 66 157 75 151 81 L101 134 C95 140 86 140 80 134 Z', .01, 100, 98, 8)[0], .02)
def chu_x(s=.62, w=.17): return gop(doi(rr(s * 2, w * 2, w), 0, 0, 1, 45), doi(rr(s * 2, w * 2, w), 0, 0, 1, -45))

# ---------- icon cũ, giữ tên ----------
def i_bolt(): set_(1.0, 0, 0, .1, 0, son(*BOLT), '#c4660a')
def i_flame(): lua(1.0, tia=False)
i_flameoff = i_flame
def i_heart(): tim()
i_heartoff = i_heart
def i_sao(): sao_to()
def i_coin():
    with group('x', rot=(0, 0, 16)): dong_xu()
def i_cup():
    for r, z, h in ((.6, 0, .24),): cyl(r, h, (0, 0, h / 2), 'lam', .04, seg=70); torus(r * .98, .045, (0, 0, h), 'kvang'); torus(r, .05, (0, 0, .03), 'kvang')
    lathe([(0, .24), (.42, .24), (.36, .32), (.17, .42), (.12, .56), (.2, .66), (.17, .74), (0, .78)], 'kvang', seg=70)
    lathe([(0, .72), (.26, .74), (.54, .9), (.72, 1.2), (.8, 1.62), (.88, 1.7), (.88, 1.8), (.76, 1.8), (.68, 1.6), (0, 1.5)], 'kvang', seg=90)
    for s in (-1, 1): tube([(s * .76, 0, 1.6), (s * 1.12, 0, 1.68), (s * 1.24, 0, 1.36), (s * .98, 0, 1.06), (s * .56, 0, .98)], .09, 'kvang', smooth=True)
    tam(tron(star2(.36, .19), .05), son('#fff6cf', '#ffe07a'), .84, .12, .05, 0, 1.3)
def i_chest():
    with group('r', rot=(0, 0, 20)): ruong(False)
i_chestlock = i_chestlockdem = i_chest
def i_chestopen():
    with group('r', rot=(0, 0, 20)): ruong(True)
def i_home():
    day_(tron([(-.68, -.86), (.68, -.86), (.68, .2), (0, .78), (-.68, .2)], .06), ('#fff3dc', '#f0c793'), -.1, .3, .05, .07, '#b98a58')
    tam(rr(.26, .5, .05), son('#f0532f', '#b52f18'), -.2, .2, .03, .44, .72); tam(rr(.36, .13, .05), son('#ffffff', '#cfdcf2'), -.16, .22, .03, .44, .98)
    mai = tron([(-1.06, -.02), (-.92, -.2), (0, .56), (.92, -.2), (1.06, -.02), (.1, .98), (-.1, .98)], .07); day_(mai, ('#2470f2', '#1550c4'), .16, .34, .08, .07, '#0f3a94')
    tam(gop(rr(.44, .5, .05, 8, 0, -.58), ring2(.22, 40, 0, -.34)), son('#d5402e', '#a3261c'), .12, .14, .03); tam(gop(rr(.33, .46, .04, 8, 0, -.6), ring2(.165, 40, 0, -.35)), 'do', .16, .08, .02); khong_bong(bi(.045, 'kvang', .1, -.55, .18))
    khong_bong(tam(ring2(.17, 40), son('#ffffff', '#dbe6f7'), .1, .1, .02, 0, .18)); khong_bong(tam(ring2(.115, 40), son('#ffd84a', phat=True), .13, .06, .01, 0, .18))
    for x, r, m in ((-.82, .24, ('#35b233', '#1c8a3a')), (-.58, .17, ('#6fd04c', '#35b233')), (.84, .2, ('#35b233', '#1c8a3a'))): tam(ring2(r, 40), son(*m), .22, .14, .05, x, -.8)
def i_calendar():
    day_(rr(1.7, 1.62, .26), ('#ffffff', '#cfdcf2'), 0, .28, .07, .1, '#93a7c8')
    day_(gop(rr(1.7, .5, .25, 10, 0, .56), rr(1.7, .3, .02, 4, 0, .4)), 'do', .06, .2, .05, .05)
    for x in (-.42, .42): tam(rr(.17, .44, .085), 'kvang', .2, .16, .05, x, .84, res=1)
    p = doi(TICK, .02, -.28, 1.0); tam([(x, z - .05) for x, z in p], son('#1c7a2c', '#125a20'), .09, .1, .02); tam(p, son('#43c53c', '#239a35'), .16, .14, .05)
def i_podium():
    for x, h, m, n in ((-.7, .78, ('#8fb0d6', '#6787b3'), '2'), (.7, .6, ('#ea8f4c', '#bd5f2c'), '3'), (0, 1.12, ('#ffc21a', '#ee8d08'), '1')):
        t = -.95; day_(tron([(x - .36, t), (x + .36, t), (x + .36, t + h), (x - .36, t + h)], .05), m, .0 if x else .1, .3, .05, .05); tam(rr(.8, .16, .06, 6, x, t + h), son(_hexsang(m[0], .4), m[0]), .06 if x else .16, .36, .04); chu(n, .36, son('#ffffff', '#ffffff'), .1 if x else .2, x, t + h * .5 - .04, .06, .01)
    tam(tron(star2(.42, .23), .06), son('#ffd23f', '#f5a50f', '#fff3a8'), .2, .2, .08, 0, .68, res=0)
def mat_nguoi(ao, khan=None, kieu='be', toc=('#5a3a2c', '#3d261d'), day_vai=-9):
    """Chân dung nửa người. kieu: be, ong (hói, ria, kính), ba (búi tóc, kính). day_vai: cắt vai ở độ cao này (ngồi sau cửa kính)."""
    da_ = ('#ffcfa6', '#f0a878'); gia = kieu != 'be'
    tam(giao(tron(svg('M8 208 C8 150 44 128 100 128 C156 128 192 150 192 208 Z', .01, 100, 112, 14)[0], .06), rr(4, 9, 0, 1, 0, day_vai + 4.5))[0], son(*ao), 0, .3, .09)
    tam(rr(.4, .5, .14), son('#f2b184', '#dd9566'), .04, .2, .04, 0, -.36)
    if kieu == 'ong': tam(rr(1.5, .62, .3, 10, 0, .22), son(*toc), -.02, .2, .05)
    else: tam(gop(ring2(.78, 60, 0, .42), ring2(.3, 40, -.66, .2), ring2(.3, 40, .66, .2)), son(*toc), -.02, .2, .05)
    if kieu == 'ba': tam(ring2(.36, 40, 0, 1.26), son(*toc), -.06, .24, .08); tam(rr(.46, .12, .06, 6, 0, 1.06), 'do', .0, .24, .04)
    for s in (-1, 1): tam(ring2(.17, 30), son(*da_), .06, .14, .04, s * .66, .14)
    tam(tron(gop(ring2(.66, 60, 0, .2, 1, .98), rr(1.0, .6, .3, 8, 0, -.08)), .1), son(*da_), .12, .3, .09)
    if kieu == 'be': tam(tron(svg('M34 78 C34 40 64 24 102 24 C142 24 168 44 166 80 C150 74 138 64 130 52 C112 70 72 80 34 78 Z', .01, 100, 100)[0], .03), son(*toc), .2, .16, .05, 0, .3)
    if kieu == 'ba': tam(tron(svg('M34 80 C34 40 64 24 100 24 C136 24 166 40 166 80 C148 76 118 64 100 44 C82 64 52 76 34 80 Z', .01, 100, 100)[0], .03), son(*toc), .2, .16, .05, 0, .3)
    for s in (-1, 1):
        khong_bong(bi(.085, '#2a1a1c', s * .26, .1, .14, (1, .5, 1.25))); khong_bong(bi(.03, son('#ffffff', phat=True), s * .26 - .03, .15, .2, (1, .4, 1))); khong_bong(bi(.11, son('#ff9c86', '#f0826c'), s * .42, -.1, .12, (1, .25, .65)))
        if gia: khong_bong(vien(ring2(.2, 40, s * .26, .1), son('#4a608c', '#33446b'), .05, .22, .04, .01)); khong_bong(tam(doi(rr(.24, .07, .035), s * .28, .4, 1, -s * 10), son(*toc), .2, .05, .015))
    if gia: khong_bong(day([(-.07, .12), (.07, .12)], .025, son('#4a608c', '#33446b'), .21))
    if kieu == 'ong': khong_bong(tam(tron(svg('M100 0 C84 -8 66 2 60 18 C76 22 90 20 100 12 C110 20 124 22 140 18 C134 2 116 -8 100 0 Z', .0062, 100, 8)[0], .01), son(*toc), .24, .08, .02, 0, -.12))
    khong_bong(day([(-.15, -.12 - gia * .1), (-.07, -.19 - gia * .1), (.07, -.19 - gia * .1), (.15, -.12 - gia * .1)], .032, son('#b5452f', '#b5452f'), .16, smooth=True))
    if khan: tam(tron([(-.5, -.5), (.5, -.5), (0, -1.12)], .07), son('#1b62e6', '#1243ad'), .16, .16, .05); tam(doi(KHIEN, 0, -.72, .13), 'kvang', .22, .08, .03, res=0)
def i_user(): mat_nguoi(('#8b4df0', '#6229c4'), True)
def i_bulb():
    p = tron(gop(ring2(.72, 70, 0, .3), rr(.66, .6, .12, 8, 0, -.3)), .1); day_(p, ('#ffd23f', '#f5a50f'), .06, .4, .16, .05, '#c4660a')
    tam(tron(gop(ring2(.5, 60, -.05, .34), rr(.36, .4, .1, 8, -.05, -.1)), .1), son('#ffe88a', '#ffd23f'), .09, .1, .03); vet_sang(tron(svg('M52 66 C54 48 66 36 82 32 C88 31 90 38 85 41 C74 46 66 56 64 68 C62 74 52 73 52 66 Z', .01, 100, 100)[0], .01), .16)
    net([(-.17, -.36), (-.17, .02), (0, -.14), (.17, .02), (.17, -.36)], .04, ('#e07c08', '#e07c08'), .1)
    for z, w in ((-.68, .62), (-.84, .56), (-1.0, .42)): tam(rr(w, .17, .08), son('#aebfd6', '#7f94b3', '#ffffff'), .1, .34, .07, 0, z, res=2)
    for a in (-66, -34, 34, 66): t = math.radians(a); tam(doi(rr(.13, .3, .065), 1.02 * math.sin(t), .32 + 1.02 * math.cos(t), 1, -a), son('#ff8420', '#dd5a0c'), .0, .14, .05)
BONG = tron(gop(rr(2.0, 1.36, .5, 12, 0, .18), [(-.62, -.3), (-.02, -.3), (-.66, -.98)]), .08)
def i_chat():
    day_(BONG, ('#2f7cf7', '#1b57cf'), .06, .3, .1, .09, '#123f9e')
    for x in (-.5, 0, .5): bi(.165, son('#ffffff', '#c9d9fb'), x, .18, .06, (1, .6, 1))
def i_book():
    day_(gop([(-1.08, -.7), (0, -.86), (1.08, -.7), (1.08, .72), (0, .56), (-1.08, .72)]), ('#e0452b', '#ad2a1a'), -.04, .16, .04, .07)
    for s in (-1, 1):
        f = (lambda p: p) if s > 0 else lat; tam(f(tron(svg('M100 52 C126 34 160 32 194 40 L194 158 C160 150 126 154 100 172 Z', .01, 100, 104)[0], .02)), son('#fffaf0', '#dccfe0'), .08 if s > 0 else .06, .14, .03)
        for k, (w, m) in enumerate(((.5, '#ffc21a' if s < 0 else '#5cb8ff'), (.6, '#c3cfe6'), (.44, '#c3cfe6'))): khong_bong(tam(f(doi(rr(w, .085, .04), .5, .34 - k * .25, 1, 5)), son(m, m), .1, .04, .01))
    tam([(.6, .92), (.84, .92), (.84, .2), (.72, .32), (.6, .2)][::-1], 'luc', .16, .08, .02)
def i_dich():
    for i, (r, m) in enumerate(((1, 'do'), (.77, 'trang'), (.54, 'do'), (.3, 'kvang'))): (day_(ring2(r, 90), m, 0, .24, .07, .09) if not i else tam(ring2(r, 80), m, .02 + i * .05, .1, .03, res=4))
    with group('ten', (.0, -.24, .0), (0, 0, 0)):
        day([(.02, .02), (.98, .98)], .055, son('#c37a3c', '#8c4f2a'), .1); tam(doi([(-.12, .06), (0, -.2), (.12, .06)], .02, .02, 1, 135 + 180 - 180), 'kthep', .16, .1, .02, res=0)
        for a, m in ((0, 'xanh'), (1, 'lam')): tam([(.68, .68), (.78, .98), (1.06, 1.26), (1.0, .98)] if a else [(.68, .68), (.98, 1.0), (1.26, 1.06), (.98, .78)], m, .16 + a * .02, .08, .02)
def i_dongho():
    for s in (-1, 1): tam(doi(rr(.2, .5, .1), s * .62, -.86, 1, s * 32), 'cham', -.06, .2, .06); tam(gop(ring2(.36, 40, s * .66, .8), ring2(.05, 9, s * .5, .6)), 'kvang', -.02, .3, .1, res=2)
    tam(rr(.16, .34, .05), 'kthep', -.04, .2, .04, 0, .98); tam(rr(.36, .16, .08), 'do', .0, .24, .05, 0, 1.14)
    day_(ring2(.92, 90), ('#2f7cf7', '#1b57cf'), .06, .36, .1, .06, '#123f9e'); tam(ring2(.7, 80), son('#ffffff', '#d3dff2'), .1, .1, .03)
    for k in range(12): a = math.tau * k / 12; khong_bong(tam(doi(rr(.07 if k % 3 else .1, .11 if k % 3 else .17, .03), .56 * math.sin(a), .56 * math.cos(a), 1, -math.degrees(a)), son('#9db0cc' if k % 3 else '#22304f', '#9db0cc' if k % 3 else '#22304f'), .12, .04, .01))
    net([(0, 0), (0, .38)], .06, 'muc', .16); net([(0, 0), (.27, .16)], .06, 'do', .18); khong_bong(bi(.095, 'kvang', 0, 0, .2, (1, .6, 1)))
def dau(m, chan, hinh, sang):
    p = smooth2([((1.0 if i % 2 else .87) * math.cos(math.pi * i / 12), (1.0 if i % 2 else .87) * math.sin(math.pi * i / 12)) for i in range(24)], 3); day_(p, m, 0, .28, .09, .09, chan); vien(ring2(.74, 80), son(sang, m[0]), .06, .07, .1, .02); tam(ring2(.68, 80), son(m[1], _dam(m[1], .9)), .02, .06, .01)
    tam([(x, z - .07) for x, z in hinh], son(chan, _dam(chan)), .08, .12, .02); tam(hinh, son('#ffffff', '#d5e4dc'), .18, .2, .07)
def i_dung(): dau(('#43c53c', '#25a035'), '#14702a', doi(TICK, 0, .0, 1.02), '#8ae870')
def i_sai(): dau(('#ff4a46', '#d92a30'), '#981520', chu_x(.5, .16), '#ff9a90')
def kinh(s=1, trong=None):
    net([(.46, -.5), (.62, -.66)], .13, 'kthep', -.02); day_(doi(rr(.42, .92, .2), .86, -.92, 1, 45), ('#ff8420', '#dd5a0c'), .06, .34, .12, .05); tam(doi(rr(.44, .15, .06), .64, -.7, 1, 45), 'kvang', .1, .36, .05, res=0)
    tam([(x, z - .07) for x, z in ring2(.86, 90, -.12, .2)], son('#123f9e', '#0d2f7a'), -.06, .2, .03); tam(ring2(.68, 80, -.12, .2), son('#d3f0ff', '#a5dafd'), .0, .1, .02); vien(ring2(.86, 90, -.12, .2), ('lam'), .19, .1, .26, .08)
    vet_sang(doi(tron(svg('M52 66 C54 48 66 36 82 32 C88 31 90 38 85 41 C74 46 66 56 64 68 C62 74 52 73 52 66 Z', .01, 100, 100)[0], .01), -.1, .1, .95), .1)
def i_kinhlup(): kinh()
def i_trang():
    tam(ring2(1, 100), son('#ffeeb8', '#ffd980'), 0, .4, .12)
    for x, z, r in ((-.34, .36, .24), (.36, .1, .17), (-.1, -.42, .2), (.34, .58, .11), (-.62, -.1, .1), (.56, -.4, .12)): khong_bong(tam(ring2(r, 40, x, z), son('#f2c669', '#dba949'), .01, .03, .005)); khong_bong(tam(ring2(r * .82, 40, x + r * .12, z - r * .12), son('#ffdf96', '#f2c669'), .02, .03, .005))
CU = {k[2:]: v for k, v in list(globals().items()) if k.startswith('i_')}
CO_CU = {'flame': 420, 'heart': 256, 'chest': 320, 'chestopen': 320, 'chestlock': 320, 'chestlockdem': 320, 'dung': 256, 'sai': 256, 'kinhlup': 256, 'cup': 320, 'sao': 256, 'trang': 300}
def xam(a, b):
    """Hàm đổi mọi màu về dải xám xanh từ a (tối) tới b (sáng), cho bản khóa."""
    def f(h): r, g, b_ = khoi._rgb(h); v = min(1, (.3 * r + .55 * g + .15 * b_) * 1.05); return khoi._hex([p + (q - p) * v for p, q in zip(khoi._rgb(a), khoi._rgb(b))])
    return f
TAT = dict(flameoff=xam('#7f92b0', '#f4f8fd'), heartoff=xam('#93a5c0', '#eef3fa'), chestlock=xam('#7387a6', '#f2f6fb'), chestlockdem=xam('#1d2c42', '#64799a'))
GOC = dict(chest=13, chestopen=13, chestlock=13, chestlockdem=13, cup=10, coin=6)
def ve_icon(n, f, co, muc='icon'):
    reset(); khoi.XAM = TAT.get(n); f(); khoi.XAM = None
    vua(GOC.get(n, 4), pad=1.04); ve(f'{kit.OUT}/{muc}/{n}.webp', co)
# ---------- icon mới ----------
def goc_huy(f, x=.72, z=-.66, s=.42):
    with group('g', (x, -.42, z), scale=s): f()
def n_bai1(): i_book(); goc_huy(i_dung)
def quyen(x, z, w, m, a=0, y=0):
    with group('q', (x, -y, z), (0, a, 0)): day_(rr(w, .36, .08), m, 0, .3, .06, .05); tam(rr(w * .86, .2, .03, 6, .1 * w), son('#fffaf0', '#dccfe0'), .03, .2, .01); tam(rr(w * .9, .05, .02, 6, .06 * w, .15), son(m) if isinstance(m, str) else son(*m), .05, .1, .01); khong_bong(tam(rr(.12, .37, .02, 6, -w * .36), 'kvang', .04, .16, .02, res=1))
def n_bai3(): quyen(0, -.62, 2.0, 'do', 0); quyen(.08, -.2, 1.8, 'xanh', -3, .02); quyen(-.04, .2, 1.7, 'luc', 3, .04); tam(tron(star2(.42, .23), .06), son('#ffd23f', '#f5a50f', '#fff3a8'), .12, .2, .08, 0, .78, res=0)
def n_thach():  # tay cầm chơi game
    p = tron(svg('M56 52 C72 46 84 58 100 58 C116 58 128 46 144 52 C176 60 196 116 190 146 C186 168 162 170 148 152 C138 138 130 130 118 130 L82 130 C70 130 62 138 52 152 C38 170 14 168 10 146 C4 116 24 60 56 52 Z', .01, 100, 106, 14)[0], .05); day_(p, ('#2f7cf7', '#1b57cf'), .06, .36, .13, .1, '#123f9e')
    tam(gop(rr(.52, .19, .05, 6, -.5, .12), rr(.19, .52, .05, 6, -.5, .12)), son('#ffffff', '#c9d9fb'), .16, .14, .04)
    for x, z, m in ((.5, .32, 'kvang'), (.7, .12, 'do'), (.3, .12, 'luc'), (.5, -.08, 'hong')): bi(.115, m, x, z, .1, (1, .7, 1))
    for x in (-.1, .1): khong_bong(tam(doi(rr(.07, .15, .035), x, .24, 1, -24), son('#123f9e', '#123f9e'), .1, .05, .01))
def to_giay(x=0, z=0, a=0, y=0, w=1.35, h=1.75, m=('#ffffff', '#d3dff2')):
    with group('t', (x, -y, z), (0, a, 0)): day_(tron([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2 - .36), (w / 2 - .36, h / 2), (-w / 2, h / 2)], .07), m, 0, .16, .04, .06, '#93a7c8'); tam([(w / 2 - .36, h / 2 - .01), (w / 2 - .01, h / 2 - .36), (w / 2 - .34, h / 2 - .34)][::-1], son('#c3d2ea', '#9fb3d3'), .04, .06, .01)
def n_hoanhao():
    to_giay(-.12, 0, -7); chu('100', .5, son('#ff3d45', '#c41e2c'), .12, -.16, .22, .1, .03, rot=7); net([(-.62, -.18), (-.1, -.14), (.4, -.02)], .04, ('#ff3d45', '#ff3d45'), .08)
    tam(tron(star2(.56, .31), .08), 'kvang', .3, .24, .1, .6, -.56, res=0); tam(tron(star2(.27, .15), .04), son('#ffe88a', '#ffd23f'), .34, .08, .02, .6, -.56)
def n_dung20():
    for x, z, a, y in ((-.36, .22, 14, -.2), (.34, .16, -12, -.1)): day_(doi(rr(1.2, 1.2, .26), x, z, 1, a), ('#8ae870', '#4cc049'), y, .16, .04, .06, '#25a035')
    day_(rr(1.42, 1.42, .32), ('#43c53c', '#25a035'), .1, .26, .08, .09, '#14702a'); p = doi(TICK, 0, -.02, .98); tam([(x, z - .06) for x, z in p], son('#14702a', '#0f5520'), .13, .1, .02); tam(p, son('#ffffff', '#d5e4dc'), .22, .18, .06)
def lap(x, z, s, m='kvang', y=.2): khong_bong(tam(star2(s, s * .36, 4, .012), son('#ffd84a', '#ffb21f') if m == 'kvang' else m, y, .06, .01, x, z))
def n_moi10(): day_(BONG, ('#a06bff', '#7440dc'), .06, .3, .1, .09, '#4f249f'); chu('?', 1.0, son('#ffffff', '#ddd0fb'), .2, 0, .2, .16, .05); lap(.92, .92, .34); lap(-.98, .84, .2); lap(.78, -.74, .22)
def vong(m, r=.86, w=.2, y=0):
    """Hai mũi tên đuổi nhau."""
    for k in (0, 180):
        q = [((r) * math.cos(math.radians(a)), r * math.sin(math.radians(a))) for a in range(24, 150, 6)]; n = [((r - w) * math.cos(math.radians(a)), (r - w) * math.sin(math.radians(a))) for a in range(144, 18, -6)]
        c, d = math.cos(math.radians(32)), math.sin(math.radians(32)); m0 = r - w / 2; mui = [((m0 + w * 1.1) * c, (m0 + w * 1.1) * d), ((m0 - w * 1.1) * c, (m0 - w * 1.1) * d), (m0 * math.cos(math.radians(-6)), m0 * math.sin(math.radians(-6)))]
        day_(tron(doi(gop(q + n, mui), 0, 0, 1, k), .03), m, y, .2, .06, .07)
def n_on3(): vong('ngoc', 1.0, .26); day_(rr(.66, .86, .1), ('#ffffff', '#cfdcf2'), .02, .16, .04, .06, '#93a7c8'); khong_bong(tam(doi(TICK, 0, .0, .42), son('#ff8420', '#dd5a0c'), .1, .08, .02))
def n_chuoi8(): lua(1.0, tia=False); p = .34; [chu('8', .72, son(c, c), y, 0, -.42 + z, .12, .03, dam=k) for c, y, z, k in (('#8f1d12', .2, -.04, .06), ('#ffffff', .3, 0, 0))]
def ta(m=('#2f7cf7', '#1b57cf')):
    with group('ta', rot=(0, 24, 0)):
        tam(rr(1.3, .2, .1), 'kthep', -.04, .2, .07, res=2)
        for s in (-1, 1): day_(rr(.34, 1.24, .15, 8, s * .58), m, .06, .4, .1, .06, '#123f9e'); day_(rr(.26, .84, .12, 8, s * .9), ('#ffc21a', '#ee8d08'), .02, .32, .09, .06, '#b5650a'); tam(rr(.14, .28, .06, 8, s * 1.08), 'kthep', -.02, .2, .05)
def n_nangluc(): ta(); lap(.86, .92, .22); lap(-.82, -.96, .16)
def day_deo(m1='do', m2='trang'):
    for s in (-1, 1): p = [(s * .1, .12), (s * .62, .06), (s * .86, 1.12), (s * .3, 1.12)]; tam(ccw(p), m1, -.1 + s * .02, .08, .02); tam(ccw([(s * .3, .1), (s * .42, .09), (s * .64, 1.12), (s * .52, 1.12)]), m2, -.05 + s * .02, .04, .005, res=1)
def huan(m, chu_=None, sao=False, chan=('#b5650a', '#8a4603'), day1='do', day2='trang', men=None):
    day_deo(day1, day2); p = ring2(.76, 90, 0, -.36); tam([(x, z - .09) for x, z in p], son(*chan), .0, .2, .02); tam(p, m, .1, .26, .06, res=0); vien(ring2(.62, 90, 0, -.36), son(*chan), .04, .115, .04, .004); r = men or P[m][:2]; tam(ring2(.58, 80, 0, -.36), son(*r), .11, .06, .01)
    if chu_: tam_ = [chu(chu_, .66, son(c, t), y, -.02, -.36 + z, .1, .03, dam=k) for c, t, y, z, k in ((chan[0], chan[1], .15, -.05, .02), ('#ffffff', '#e8eefb', .22, 0, 0))]
    if sao: tam(tron(star2(.42, .23), .06), son('#fff6cf', '#ffe07a'), .2, .14, .05, 0, -.36)
def n_diem300(): huan('kvang', sao=True, men=('#2470f2', '#1550c4'), day1='xanh')
def n_hang1(): huan('kvang', '1')
def n_hang2(): huan('kbac', '2', chan=('#6f86a8', '#54698a'), day1='lam')
def n_hang3(): huan('kdong', '3', chan=('#8a431f', '#62290f'), day1='luc')
def n_thichung(): ta(('#8b4df0', '#6229c4')); set_(.62, .5, -.5, .34, 8, son(*BOLT), '#4a1b9a')
def n_motmang():
    tim(); [chu('1', .86, son(c, t), y, 0, .1 + z, .14, .05, dam=k) for c, t, y, z, k in (('#8f0f22', '#700a19', .3, -.07, .05), ('#ffffff', '#ffd8de', .42, 0, 0))]
def n_bamang():
    for x, z, k, y in ((-.84, .1, .66, -.2), (.84, .1, .66, -.1), (0, -.12, .9, .2)):
        with group('t', (x, -y, z), scale=k):
            tim()
            if y > 0: tam(inset(TIM, -.11), son('#8f0f22', '#700a19'), -.1, .1, .02); tam([(a, b - .09) for a, b in inset(TIM, -.11)], son('#8f0f22', '#700a19'), -.12, .1, .02)
def n_vitien():
    for x, a, m in ((-.3, 8, ('#6fd04c', '#35a83a')), (.12, -5, ('#8ae870', '#4cc049'))): tam(doi(rr(1.3, .8, .08), x, .5, 1, a), son(*m), -.14 + .03 * (x > 0), .06, .02); khong_bong(tam(doi(ring2(.2, 30), x + .1, .66, 1, a), son('#e9fbe2', '#c8f0bd'), -.12 + .03 * (x > 0), .04, .005))
    day_(rr(2.0, 1.36, .24, 8, 0, -.2), ('#b5652f', '#8a4620'), .04, .3, .1, .09, '#5b2c12'); tam(rr(2.0, .3, .12, 8, 0, .36), son('#cf8140', '#9d5626'), .1, .26, .08); khong_bong(vien(rr(1.8, 1.16, .16, 8, 0, -.22), son('#e0a468', '#e0a468'), .02, .055, .02, .002))
    day_(rr(.74, .5, .2, 8, .72, -.22), ('#cf8140', '#9d5626'), .16, .24, .07, .05, '#5b2c12'); bi(.12, 'kvang', .62, -.22, .18, (1, .6, 1))
def matna(s=1, x=0, z=0):
    p = tron(svg('M22 44 C52 30 78 38 100 46 C122 38 148 30 178 44 C184 92 176 134 150 162 C134 180 118 188 100 192 C82 188 66 180 50 162 C24 134 16 92 22 44 Z', .01, 100, 112, 14)[0], .04); day_(doi(p, x, z, s), ('#ffffff', '#cddaf0'), .06, .36, .14, .08, '#8fa3c6')
    for q in (-1, 1): khong_bong(tam(doi(tron(svg('M-34 6 C-20 -18 18 -18 32 4 C16 14 -16 18 -34 6 Z', .01, 0, 0)[0], .01), x + q * .38 * s, z + .2 * s, s, -q * 8 if q > 0 else 8), son('#22304f', '#22304f'), .1, .06, .01)); khong_bong(bi(.16 * s, son('#ff9c86', '#ef7f6c'), x + q * .48 * s, z - .16 * s, .04, (1, .3, .7)))
    khong_bong(tam(doi(tron(svg('M-42 0 C-20 14 20 14 42 0 C34 34 -34 34 -42 0 Z', .01, 0, 0)[0], .01), x, z - .32 * s, s), son('#d81f3c', '#d81f3c'), .1, .06, .01))
def n_td2():
    with group('m2', (-.34, .3, .1), (0, -14, 0), .92): p = tron(svg('M22 44 C52 30 78 38 100 46 C122 38 148 30 178 44 C184 92 176 134 150 162 C134 180 118 188 100 192 C82 188 66 180 50 162 C24 134 16 92 22 44 Z', .01, 100, 112, 14)[0], .04); day_(p, ('#8b4df0', '#6229c4'), .0, .3, .1, .08, '#42198c')
    with group('m1', (.22, 0, -.14), (0, 10, 0)): matna()
def n_td3():
    p = tron(svg('M74 58 C60 40 58 26 66 22 C78 16 88 26 100 24 C112 26 122 16 134 22 C142 26 140 40 126 58 C164 84 186 122 180 156 C176 184 150 194 100 194 C50 194 24 184 20 156 C14 122 36 84 74 58 Z', .01, 100, 112, 14)[0], .04); day_(p, ('#43c53c', '#25a035'), .06, .4, .16, .08, '#14702a'); tam(rr(.74, .18, .09, 8, 0, .5), 'kvang', .16, .3, .08, res=1); tam(ring2(.42, 60, 0, -.32), 'kvang', .14, .14, .05, res=0); chu('đ', .5, son('#ffffff', '#ffe9a8'), .2, .0, -.3, .1, .03)
    with group('len', (.78, -.36, .4)): day_(tron(gop([(-.42, 0), (.42, 0), (0, .52)], rr(.4, .6, .04, 6, 0, -.2)), .05), ('#ff4a46', '#d92a30'), .06, .22, .04, .07, '#981520')
def n_td4():
    with group('t', (-.12, 0, -.12), scale=.92): tim()
    day([(.62, 1.28), (.62, .3), (.56, -.24), (.2, -.42), (-.12, -.26), (-.16, .02)], .085, 'kthep', .34, smooth=True); tam([(-.36, -.04), (-.16, .26), (-.02, -.06)][::-1], 'kthep', .38, .08, .02, res=0); vien(ring2(.18, 40, .62, 1.3), 'kthep', .08, .34, .1, .03)
def khoa_(m='kvang', chan=('#b5650a', '#8a4603'), mo=False):
    q = [(-.46, -.1), (-.46, .46), (-.32, .8), (0, .94), (.32, .8), (.46, .46), (.46, .12 if mo else -.1)]; day([(x, z + (.12 if mo else 0)) for x, z in q], .14, 'kthep', -.02, smooth=True)
    p = rr(1.56, 1.2, .28, 10, 0, -.48); tam([(x, z - .1) for x, z in p], son(*chan), -.02, .3, .03); tam(p, m, .14, .4, .1, res=0)
def n_khoa(): khoa_(); tam(gop(ring2(.19, 40, 0, -.38), tron([(-.09, -.4), (.09, -.4), (.15, -.8), (-.15, -.8)], .02)), son('#8a4603', '#6b3402'), .16, .04, .005)
def n_td5():
    khoa_('lam', ('#0f2f86', '#0a2162')); tam(rr(1.24, .42, .2, 8, 0, -.48), son('#ffffff', '#cddaf0'), .18, .08, .03)
    for x in (-.4, -.13, .14, .41): khong_bong(bi(.085, '#22304f', x, -.48, .19, (1, .5, 1)))
def n_td6():
    for s, m, c in ((-1, ('#ff4a46', '#d92a30'), '#981520'), (1, ('#ff9a2f', '#e8690f'), '#a8430a')):
        with group('l', (s * .4, -.06 * s, s * .36), (0, -45, 0)): q = rr(1.34, .78, .39, 12); tam([(x + .05 * s, z - .07) for x, z in q], son(c, _dam(c)), -.1, .16, .02, holes=[rr(.74, .2, .1, 8)[::-1]]); tam(q, son(*m), .02, .24, .09, holes=[rr(.72, .2, .1, 8)[::-1]])
    for x, z, a in ((-.62, .72, 28), (-.86, .5, 62), (.68, -.74, 28), (.9, -.52, 62)): khong_bong(tam(doi(rr(.1, .3, .05), x, z, 1, a), son('#ffd23f', '#f5a50f'), .1, .08, .03))
def n_khien():
    tam([(x, z - .1) for x, z in KHIEN], son('#b5650a', '#8a4603'), -.02, .2, .03); vien(KHIEN, 'kvang', .2, .16, .24, .08, res=0); r = inset(KHIEN, .18); tam(r, 'lam', .04, .12, .01); tam(giao(r, [(0, -2), (2, -2), (2, 2), (0, 2)])[0], son('#1550c4', '#0f3a94'), .045, .1, .001, res=1); p = doi(TICK, 0, .06, 1.0); tam([(x, z - .06) for x, z in p], son('#0f3a94', '#0b2c70'), .08, .06, .01); tam(p, son('#ffffff', '#cddaf0'), .2, .16, .06)
def n_canhbao():
    p = tron([(-1.12, -.86), (1.12, -.86), (0, 1.02)], .2); tam([(x, z - .1) for x, z in p], son('#b5650a', '#8a4603'), -.02, .2, .03); tam(p, 'kvang', .1, .26, .08, res=0); q = tron([(-.09, -.2), (.09, -.2), (.15, .46), (-.15, .46)], .05); tam(q, 'muc', .16, .1, .02); tam(ring2(.135, 30, 0, -.46), 'muc', .16, .1, .02)
def may_dt(x=0, z=0, a=0, m=('#4a608c', '#33446b')):
    with group('dt', (x, 0, z), (0, a, 0)): day_(rr(1.2, 2.1, .24), m, 0, .24, .06, .07, '#202e50'); tam(rr(1.0, 1.8, .13), son('#3d8bff', '#2a6fe0'), .02, .05, .01); khong_bong(tam(rr(.34, .09, .045, 6, 0, .8), 'muc', .04, .04, .005))
def n_dienthoai():
    may_dt(); tam(giao(rr(1.0, 1.8, .13), [(-.6, -.2), (.2, 1), (-.6, 1)])[0], son('#6aa8ff', '#6aa8ff'), .025, .05, .001, res=1)
    with group('b', (.16, -.2, .06), scale=.62): day_(BONG, ('#ffffff', '#cddaf0'), .06, .3, .1, .09, '#8fa3c6'); chu('!', .9, son('#ff3d45', '#c41e2c'), .2, 0, .2, .14, .05)
CALL_ = tron(doi(smooth2([((x - 12) * .098, (12 - y) * .098) for x, y in [(3.4, 3), (7.6, 3), (8.6, 4), (9.2, 7.6), (8.9, 8.8), (6.6, 10.9), (9.4, 14.6), (13.1, 17.4), (15.2, 15.1), (16.4, 14.8), (20, 15.4), (21, 16.4), (21, 20.6), (19.6, 21), (11, 18.8), (5.2, 13), (3, 4.4)]], 2)), .03)
def n_goi(): day_(rr(2, 2, .56, 12), ('#43c53c', '#25a035'), 0, .28, .09, .1, '#14702a'); p = doi(CALL_, 0, 0, .74); tam([(x, z - .07) for x, z in p], son('#14702a', '#0f5520'), .06, .1, .02); tam(p, son('#ffffff', '#d5e4dc'), .18, .18, .07)
def n_thu():
    day_(rr(2.1, 1.46, .2), ('#ffffff', '#cddaf0'), 0, .24, .07, .09, '#8fa3c6'); tam(tron([(-1.02, .64), (1.02, .64), (.1, -.16), (-.1, -.16)], .05), son('#e6eefb', '#b7c8e6'), .1, .14, .05); [khong_bong(net([(s * .94, -.6), (s * .34, -.06)], .03, ('#b7c8e6', '#b7c8e6'), .0)) for s in (-1, 1)]
    tam(ring2(.3, 50, 0, -.1), 'do', .2, .16, .06); tam(doi(KHIEN, 0, -.1, .15), 'kvang', .24, .06, .02, res=0)
def n_vuongmien():
    with group('v', scale=1.6): vuong_mien()
def n_mat():
    p = tron(svg('M6 100 C36 48 66 34 100 34 C134 34 164 48 194 100 C164 152 134 166 100 166 C66 166 36 152 6 100 Z', .011, 100, 100, 14)[0], .05); day_(p, ('#ffffff', '#cddaf0'), 0, .3, .1, .09, '#5f78a3'); tam(ring2(.52, 70), 'ngoc', .06, .14, .04); tam(ring2(.3, 50), 'muc', .1, .08, .02); khong_bong(bi(.12, son('#ffffff', phat=True), -.18, .2, .14, (1, .4, 1)))
    for a in (-46, -16, 16, 46): t = math.radians(a); khong_bong(day([(1.12 * math.sin(t), -.1 + 1.02 * math.cos(t)), (1.34 * math.sin(t), -.1 + 1.28 * math.cos(t))], .06, son('#7d93bb', '#5f78a3'), -.05))
def n_nguoichoi():
    with group('a', (-.98, .3, .2), scale=.8): mat_nguoi(('#ff8420', '#dd5a0c'))
    with group('b', (1.0, .3, .2), scale=.8): mat_nguoi(('#07b59b', '#048578'))
    with group('c', (.02, -.2, -.2), scale=.95): mat_nguoi(('#1b62e6', '#1243ad'))
def n_phim():
    day_(rr(2.1, 1.3, .16, 8, 0, -.3), ('#33446b', '#202e50'), 0, .26, .06, .09, '#141d36')
    for k, a in ((0, 0), (1, 12)):
        with group('t', (-1.0, 0, .42 + k * .06), (0, -a, 0)): q = rr(2.1, .3, .07, 6, 1.0, .02 + k * .18); day_(q, ('#ffffff', '#cddaf0'), .02, .24, .04, .03, '#8fa3c6'); [tam(g, 'muc', .04, .1, .004, res=1) for i in range(5) for g in giao(inset(q, .015), [(i * .5 - .1, -.3), (i * .5 + .14, -.3), (i * .5 + (.36 if k else -.08), .5), (i * .5 + (.12 if k else -.32), .5)])]
    tam(tron([(-.26, -.66), (-.26, .06), (.4, -.3)], .08), 'kvang', .14, .18, .07, res=0)
def n_loa():
    day_(tron([(-1.0, -.34), (-.62, -.34), (.06, -.86), (.06, .86), (-.62, .34), (-1.0, .34)], .1), ('#2f7cf7', '#1b57cf'), .06, .36, .12, .08, '#123f9e'); tam(rr(.3, .7, .06, 6, -.86), 'kvang', .1, .36, .08, res=0)
    for r, k in ((.36, .1), (.72, .11), (1.08, .12)): day([(.12 + r * math.cos(t), r * math.sin(t)) for t in (math.radians(a) for a in range(-44, 46, 8))], k, son('#ffc21a', '#ee8d08'), 0)
def n_banhrang():
    n = 8; p = tron(gop(ring2(.76, 80), *[doi(rr(.42, .44, .1), 0, .84, 1, 0) if i == 0 else doi(doi(rr(.42, .44, .1), 0, .84), 0, 0, 1, 360 * i / n) for i in range(n)]), .05); h = ring2(.32, 50)
    tam([(x, z - .09) for x, z in p], son('#435a7c', '#33475f'), -.04, .24, .03, holes=[h[::-1]]); tam(p, 'kthep', .1, .3, .09, holes=[h[::-1]], res=2); vien(ring2(.52, 60), 'kvang', .17, .16, .12, .04, res=0)
def n_diacau():
    c = ring2(1, 90); day_(c, ('#36b4f7', '#1585dc'), 0, .3, .1, .09, '#0c5a9e')
    for d in ('M40 30 C60 22 92 24 96 40 C98 54 84 58 80 70 C76 82 64 80 58 94 C52 104 36 92 24 88 C20 66 28 40 40 30 Z', 'M116 62 C132 50 162 56 178 74 C186 96 180 120 168 138 C154 150 146 136 142 122 C134 112 116 112 110 96 C106 82 108 70 116 62 Z', 'M58 118 C74 110 98 124 96 140 C92 158 82 178 70 180 C56 166 48 130 58 118 Z', 'M128 18 C144 22 158 32 162 42 C150 48 132 42 124 34 C120 26 122 18 128 18 Z'):
        for g in giao(tron(svg(d, .01, 100, 100)[0], .03), inset(c, .03)): tam(g, son('#6fd04c', '#35a83a'), .06, .1, .04)
    khong_bong(day([(-.74, .5), (-.5, .76), (-.24, .88)], .05, son('#ffffff', phat=True), .12, smooth=True))
def n_matmang():
    with group('m', scale=.92): may_([(0, 0, .3, .62), (.62, 0, .1, .46), (-.66, 0, .12, .5), (.3, -.1, .56, .44), (-.3, 0, .62, .44), (1.12, 0, -.06, .32), (-1.16, 0, -.04, .33)], ('#e3ebf7', '#a9bad6'))
    with group('x', (.62, -.8, -.36), scale=.5): i_sai()
def n_qua():
    day_(rr(1.7, 1.24, .1, 6, 0, -.42), ('#ff4a46', '#d92a30'), 0, .34, .07, .09, '#981520'); tam(rr(.38, 1.24, .02, 4, 0, -.42), 'kvang', .06, .34, .04, res=1); day_(rr(1.98, .44, .1, 6, 0, .28), ('#ff6a5e', '#e23b3c'), .1, .42, .07, .07, '#981520'); tam(rr(.42, .44, .02, 4, 0, .28), 'kvang', .15, .42, .04, res=1)
    for s in (-1, 1): q = tron(svg('M100 100 C112 52 150 34 172 48 C190 62 176 92 148 98 C130 102 112 102 100 100 Z', .01, 100, 100)[0], .02); day_(q if s > 0 else lat(q), ('#ffc21a', '#ee8d08'), .04, .24, .08, .04, '#b5650a'); 
    for o in list(bpy.context.scene.objects)[-4:]: o.location.z += .5
    tam(rr(.3, .3, .1, 6, 0, .58), 'kvang', .16, .24, .07, res=1)
def n_dongcat():
    for z in (-.98, .98): day_(rr(1.44, .24, .1, 8, 0, z), ('#c37a3c', '#955226'), .06, .4, .08, .05, '#683518')
    g = tron(gop([(-.54, .88), (.54, .88), (.5, .5), (.1, .0), (.5, -.5), (.54, -.88), (-.54, -.88), (-.5, -.5), (-.1, .0), (-.5, .5)][::-1]), .06); tam(g, son('#d9f2ff', '#a9dbfb'), 0, .3, .1); tam(tron([(-.34, .42), (.34, .42), (.06, .06), (-.06, .06)][::-1], .02), 'kvang', .06, .1, .02); tam(tron([(-.44, -.8), (.44, -.8), (.3, -.52), (0, -.36), (-.3, -.52)], .04), 'kvang', .06, .1, .02); khong_bong(tam(rr(.05, .5, .02, 4, 0, -.2), 'kvang', .05, .06, .005)); vet_sang(rr(.07, .34, .035, 6, -.36, .6), .08)
    for x in (-.6, .6): tam(rr(.1, 1.8, .05, 6, x), 'go', .04, .14, .04)
MOI = {k[2:]: v for k, v in list(globals().items()) if k.startswith('n_')}
TEN = dict(td2='td-2', td3='td-3', td4='td-4', td5='td-5', td6='td-6', thichung='tt-thich-ung', motmang='tt-mot-mang', bamang='tt-ba-mang', vitien='tt-vi-tien', hang1='hang-1', hang2='hang-2', hang3='hang-3', **{k: 'nv-' + k for k in 'bai1 bai3 thach hoanhao dung20 moi10 on3 chuoi8 nangluc diem300'.split()})
def moi(only=()):
    for k, f in MOI.items():
        n = TEN.get(k, k)
        if not only or n in only or k in only: ve_icon(n, f, 192)
def icon(only=()):
    for n, f in CU.items():
        if not only or n in only: ve_icon(n, f, CO_CU.get(n, 192))
# ---------- huy hiệu hồ sơ ----------
MEN = dict(luc=('#43b83c', '#32a035', '#1f7a2a'), lam=('#2470f2', '#1a60e0', '#1449b8'), do=('#f03a2f', '#dc281f', '#a81519'), cham=('#3a4f9e', '#2d408a', '#1c2b66'), ngoc=('#0ab89f', '#04a58d', '#047e6f'), tim=('#9257f3', '#7f43e3', '#5b28b5'), hong=('#ff5aa5', '#ee3f90', '#b9246c'), cam=('#ff8a2a', '#ef7414', '#b9500a'))
NAU = dict(kdong=('#8a431f', '#62290f'), kbac=('#6f86a8', '#54698a'), kvang=('#b5650a', '#8a4603'))
def bieu(f, s=.5, z=0, x=0, y=.28, a=0):
    with group('b', (x, -y, z), (0, a, 0), s): f()
def hh_dong(men, f):
    for s in (-1, 1): p = ccw([(s * .12, -.5), (s * .66, -.5), (s * .82, -1.42), (s * .53, -1.26), (s * .3, -1.46)]); tam(p, 'do' if s < 0 else 'lam', -.12, .08, .02); tam(ccw([(s * .34, -.6), (s * .46, -.6), (s * .6, -1.29), (s * .5, -1.24), (s * .45, -1.27)]), 'trang', -.08, .04, .005, res=1)
    dia(*MEN[men], ria='kdong', nau=NAU['kdong']); f()
def hh_bac(men, f):
    for s in (-1, 1): canh_vet(s, [('kbac', 4)], (.78,), (40, 100), .66, (.3, -.3), -.12, .2)
    m, d, v = MEN[men]; p = [(x * 1.02, z * .98) for x, z in KHIEN]; tam([(x, z - .08) for x, z in inset(p, -.03)], son(*NAU['kbac']), -.02, .1, .02); tam(inset(p, -.03), son(*NAU['kbac']), 0, .1, .02); vien(p, 'kbac', .16, .12, .16, .06, res=0); r = inset(p, .15); tam(r, son(v), .012, .05, .004); vay(r, [son(m), son(d)], .18, .03, .03, -1); f()
def hh_vang(men, f):
    for s in (-1, 1): canh_vet(s, [('xanh', 5), ('vang', 4), ('do', 3)], (1.02, .74, .5), (30, 104), .62, (.34, -.36), -.14, .19); nguyet_que(s, 'kvang', R=1.16, a0=-80, a1=-14, n=6, cz=0, y=-.02)
    dia(*MEN[men]); ngoc_quy(.13, '#35c4ff' if men != 'lam' else '#ff4f6a', 0, 1.0, .2); f()
def hh_huyenthoai(men, f):
    n = 16; tam(round_poly([((1.62 if i % 2 == 0 else 1.2) * math.sin(math.pi * i / n), (1.62 if i % 2 == 0 else 1.2) * math.cos(math.pi * i / n)) for i in range(2 * n)][::-1], .03), 'kvang', -.24, .12, .04, res=0)
    for s in (-1, 1): canh_vet(s, [('xanh', 6), ('vang', 5), ('do', 4)], (1.36, 1.0, .66), (28, 110), .62, (.36, -.36), -.12, .2); nguyet_que(s, 'luc', R=1.2, a0=-82, a1=-6, n=7, cz=0, y=.0)
    dia(*MEN[men], 1.04); bieu(vuong_mien, .74, 1.04, y=.12); f()
def so_hh(t, h, z, vien_): [chu(t, h, son(c, _dam(c) if c != '#ffffff' else '#d3ddf5'), y, 0, z + dz, .1, .03, dam=k) for c, y, dz, k in ((vien_, .2, -.05, .06), ('#ffffff', .3, 0, 0))]
def cham_(n):
    for k in range(n): a = math.radians(-90 + (k - (n - 1) / 2) * 24); bi(.07, 'kvang', .66 * math.cos(a) * 1.0, .66 * math.sin(a), .12, (1, .5, 1))
HIEU = dict(
    first=lambda: hh_dong('luc', lambda: bieu(i_book, .54, .02)),
    streak3=lambda: hh_dong('cham', lambda: (bieu(lambda: lua(1.0, tia=False), .5, .1), cham_(3))),
    ten=lambda: hh_bac('lam', lambda: bieu(n_bai3, .5, .06)),
    boss=lambda: hh_bac('tim', lambda: bieu(vuong_mien, .82, -.16)),
    streak7=lambda: hh_vang('cham', lambda: (bieu(lambda: lua(1.0, tia=False), .5, .1), cham_(7))),
    eye=lambda: hh_vang('ngoc', lambda: bieu(n_mat, .5, .0)),
    legend=lambda: hh_huyenthoai('tim', lambda: bieu(i_cup, .5, -.5)),
    **{f'master{k}': (lambda f=f, m=m: hh_vang(m, lambda: bieu(f, .5, -.02))) for k, f, m in ((2, n_td2, 'do'), (3, n_td3, 'lam'), (4, n_td4, 'tim'), (5, n_td5, 'cam'), (6, n_td6, 'ngoc'))})
def hieu(only=()):
    from PIL import Image
    for n, f in HIEU.items():
        if not only or n in only: reset(); f(); vua(5); ve(f'{kit.OUT}/hieu/{n}.webp', 320)
    for b in range(1, 6):
        n = f'lv{b * 10}'
        if not only or n in only: reset(); khien_cap(b); so_hh(str(b * 10), .74, .0, ('#1f6b22', '#123a94', '#04665a', '#451b91', '#7d0d12')[b - 1]); vua(5); ve(f'{kit.OUT}/hieu/{n}.webp', 320)

# ---------- nút lộ trình: nằm ngang, cùng máy ảnh cũ nên thay ảnh là khớp ----------
CH = ['#1f82f2', '#00a087', '#f07010', '#ee4a96', '#9255f0', '#46a817']
def trang_(p, chan, y=.1, d=.18, lech=.09): tam([(x, z - lech) for x, z in inset(p, -.03)], son(chan, _dam(chan)), y - .1, .08, .02); return tam(p, son('#ffffff', '#d5e0f6'), y + d / 2, d, .06)
def h_letter(c):
    trang_(rr(1.28, .92, .15), c); tam(tron([(-.6, .4), (.6, .4), (.06, -.1), (-.06, -.1)], .04), son('#e3ecfb', '#b7c8e6'), .25, .1, .04); tam(ring2(.17, 40, 0, -.05), 'do', .31, .1, .04); tam(doi(KHIEN, 0, -.05, .085), 'kvang', .33, .05, .01)
def h_search(c):
    net([(.26, -.28), (.56, -.58)], .15, son(c, _dam(c)), .02); net([(.26, -.26), (.55, -.55)], .125, 'kvang', .14); p = ring2(.44, 60, -.1, .1); tam([(x, z - .09) for x, z in inset(p, -.03)], son(c, _dam(c)), .02, .08, .02); tam(ring2(.34, 50, -.1, .1), son('#bfe6ff', '#93cdf8'), .12, .06, .01); vien(p, son('#ffffff', '#d5e0f6'), .13, .24, .2, .06); vet_sang(doi(rr(.07, .2, .035), -.22, .2, 1, -40), .16)
def h_bubble(c):
    p = tron(gop(rr(1.24, .84, .32, 12, 0, .1), [(-.4, -.2), (.0, -.2), (-.42, -.62)]), .05); trang_(p, c)
    for x, m in ((-.31, 'do'), (0, 'kvang'), (.31, 'luc')): bi(.11, m, x, .1, .22, (1, .6, 1))
def h_phone(c):
    trang_(doi(CALL_, -.05, -.05, .6), c)
    for r, k in ((.3, .055), (.5, .055)): day([(.12 + r * math.cos(t), .12 + r * math.sin(t)) for t in (math.radians(a) for a in range(8, 84, 6))], k, son('#ffd23f', '#f5a50f'), .2)
def h_check(c): trang_(doi(TICK, 0, 0, 1.12), c)
def h_star(c): p = tron(star2(.74, .4), .1); tam([(x, z - .09) for x, z in inset(p, -.04)], son(c, _dam(c)), .0, .08, .02); tam(p, 'kvang', .22, .24, .1, res=0); tam(tron(star2(.36, .2), .05), son('#fff0a8', '#ffd84a'), .26, .08, .02)
def h_crown(c):
    with group('v', (0, -.12, -.36), scale=1.12): vuong_mien()
def h_lock(c):
    m = son('#ffffff', '#c3d0e6') if c != '#1b2a40' else son('#8ea2c2', '#6b7fa3'); k = son(c, _dam(c)); day([(-.26, .04), (-.26, .32), (-.15, .52), (0, .58), (.15, .52), (.26, .32), (.26, .04)], .085, m, .1, smooth=True); p = rr(.94, .72, .17, 10, 0, -.18); tam([(x, z - .09) for x, z in inset(p, -.02)], k, .02, .08, .02); tam(p, m, .22, .22, .07); tam(gop(ring2(.1, 30, 0, -.12), rr(.09, .26, .04, 6, 0, -.27)), k, .24, .05, .005)
HINH = {k[2:]: v for k, v in list(globals().items()) if k.startswith('h_')}
def nut_(mat_, hinh, ria=None, chan=None, tham=None, hoa=True):
    """Nút tròn dày: chân sẫm, vành kim loại hoặc cùng màu, mặt men có vòng vảy lông, hình nổi ở giữa."""
    toi = _dam(mat_, .72); chan = chan or _dam(mat_, .62); v = son(ria) if ria else son(_hexsang(mat_, .3), mat_, _hexsang(mat_, .62)); tham = tham or _dam(mat_, .56)
    lathe([(0, 0), (.98, 0), (1.06, .03), (1.09, .1), (1.09, .22), (1.06, .27), (0, .27)], son(chan, _dam(chan)), seg=120)
    lathe([(0, .22), (1.04, .22), (1.075, .27), (1.075, .36), (1.05, .42), (.99, .46), (.9, .46), (.84, .42), (.82, .37), (0, .37)], v, seg=120)
    with group('mat', (0, 0, .37), (-90, 0, 0)):
        tam(ring2(.835, 90), son(mat_, toi), .02, .05, .004)
        if hoa:
            for i in range(18): a = 360 * i / 18; khong_bong(tam(doi(long(.3, .13, 0, .1), .82 * math.sin(math.radians(a)), .82 * math.cos(math.radians(a)), 1, 180 - a), son(_dam(mat_, .88), toi), .024, .02, .003, res=1))
    with group('hinh', (0, .03, .42), (-90, 0, 0), (.94, .94, 1.08)): HINH[hinh](tham)
def nut(only=()):
    J = [(f'{i + 1}-{g}', (c, g)) for i, c in enumerate(CH) for g in ('letter', 'search', 'bubble', 'phone', 'check', 'star')]
    J += [('trum', ('#2f3f96', 'crown', 'kvang', '#a85a06')), ('khoa', ('#c9d5e6', 'lock', None, '#8fa2c0', '#8094b6', False)), ('khoa-dem', ('#33475f', 'lock', None, '#1b2a40', '#1b2a40', False))]
    for n, a in J:
        if not only or n in only: reset(); nut_(*a); camera(2.36, (0, 0, .24), 57); ve(f'{kit.OUT}/nut/{n}.webp', 320)
NHOM = dict(icon=icon, moi=moi, hieu=hieu, nut=nut)
if __name__ == '__main__':
    a = sys.argv[1:]
    if a: NHOM[a[0]](a[1:])
    else: [f() for f in NHOM.values()]
