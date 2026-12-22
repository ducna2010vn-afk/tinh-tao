"""Người đất nặn trong phim bài học. Đơn vị: người lớn cao khoảng 4. x sang phải người xem, y ra sau, z lên."""
import math, numpy as np, bpy
from mathutils import Vector, Quaternion
from sdf import *
from stage import mat, part, empty
from model import sym, surf_y

SKIN, TAN, PALE = '#f6bd95', '#e8a679', '#f7c9a8'
BLACK, BROWN, SILVER = '#46302f', '#5a3222', '#dfe1ea'
# hip: hông, sh: vai, w: bề ngang thân, hs: cỡ đầu, sleeve: phần cánh tay có vải (0..2, 2 là tới cổ tay)
CAST = {
    'be':           dict(hip=.70, sh=1.50, w=.94, hs=.98, al=.80, skin=SKIN, blush='#f79a7c', hair=BROWN, top='#ff8a2b', trim='#ffd36b', low='#2f7df0', shoe='#e8352b', sleeve=.75, short=1, phone='#22b8a6'),
    'teen':         dict(hip=.92, sh=1.84, w=.88, hs=.93, skin=PALE, blush='#f9a08c', hair=BLACK, top='#16b8ad', trim='#e9fbf7', low='#33508c', shoe='#ffffff', sleeve=.8, phone='#ff7aa8', lash=1),
    'teen-nam':     dict(hip=.95, sh=1.90, w=.96, hs=.93, skin=SKIN, blush='#f79a7c', hair=BLACK, top='#ffb21f', trim='#fff1cf', low='#3b4a68', shoe='#ff5a3c', sleeve=2, phone='#5b6cff', hood=1),
    'nguoi-lon':    dict(hip=1.05, sh=2.08, w=1.04, hs=.90, skin=TAN, blush='#dd8560', hair=BLACK, top='#2f86f6', trim='#e6f1ff', low='#39415a', shoe='#8a4f2c', sleeve=.85, phone='#232b3a', collar=1),
    'nguoi-lon-nu': dict(hip=1.02, sh=1.98, w=.92, hs=.91, skin=SKIN, blush='#f79a7c', hair=BROWN, top='#ff6b6b', trim='#fff3e2', low='#6a4bd0', shoe='#fff3e2', sleeve=1.55, phone='#f4b73a', lash=1),
    'ba':           dict(hip=.82, sh=1.78, w=1.08, hs=.94, al=.95, skin=PALE, blush='#f9a08c', hair=SILVER, top='#b5324e', trim='#fff1de', low='#5c5f78', shoe='#7a4630', sleeve=2, phone='#3aa0ff', glasses=1, cardigan=1),
}

# ---------- đầu (gốc: tâm đầu, bán kính khoảng 0,86) ----------
def soft(p):
    """|x| bo tròn quanh 0, để hai má gộp lại không có nếp giữa cằm."""
    return np.stack([np.sqrt(p[..., 0] ** 2 + .02), p[..., 1], p[..., 2]], -1)

def skull(p):
    q = sym(p); d = face(p)
    d = smin(d, ell(q, (.86, .08, -.12), (.14, .11, .19)), .05)
    d = smax(d, -ell(q, (.95, -.05, -.12), (.07, .09, .11)), .04)
    return smin(d, ell(p, (0, -.88, -.15), (.095, .08, .075)), .05)

def face(p):
    """Mặt trước không tính mũi, tai: nền để đắp mắt, miệng."""
    return smin(ell(p, (0, 0, .05), (.84, .80, .86)), ell(soft(p), (.27, -.14, -.36), (.53, .56, .46)), .25)

def cheek(x, z):
    return ell2(np.abs(x), z, (.52, .11), (.155, .105))

def groove(p, c, k, a):
    """Rãnh tóc: gợn theo góc quanh một điểm xoáy."""
    t = np.arctan2(p[..., 0] - c[0], -(p[..., 1] - c[1])); r = np.hypot(p[..., 0] - c[0], p[..., 1] - c[1])
    return a * np.sin(t * k) * step01(.06, .35, r)

def cap(p, top=.42, side=.80, low=-.30, grow=0):
    """Mũ tóc ôm sọ, khoét khuôn mặt."""
    q = sym(p); d = ell(q, (0, .06, .10), (.95 + grow, .89 + grow, .93 + grow))
    hole = smax(ell2(q[..., 0], q[..., 2], (0, top - .95), (side, .95)), p[..., 1] - .12, .05)
    d = smax(d, -hole, .07)
    return smax(d, low - p[..., 2] - .35 * step01(.1, .7, p[..., 1]), .08)

def locks(p, d, L, k=.06, n=8):
    for l in L: d = smin(d, sweep(p, l, n), k)
    return d

def hair(who):
    def be(p):
        d = cap(p, .46, .84, -.22)
        d = locks(p, d, [[(.10, -.35, .86, .20), (-.20, -.72, .62, .20), (-.46, -.76, .34, .09)], [(.18, -.35, .86, .20), (.12, -.80, .60, .19), (-.06, -.90, .32, .07)], [(.25, -.30, .84, .20), (.45, -.70, .56, .18), (.40, -.80, .30, .06)],
                         [(-.3, -.2, .82, .2), (-.66, -.5, .46, .16), (-.76, -.48, .14, .05)], [(.4, -.2, .8, .2), (.72, -.44, .44, .15), (.80, -.42, .12, .05)]])
        d = locks(p, d, [[(.02, .02, .94, .13), (.08, .02, 1.16, .10), (.26, .0, 1.27, .028)], [(-.05, .05, .94, .11), (-.16, .06, 1.12, .07), (-.30, .05, 1.14, .02)]], .08)
        return d - groove(p, (.05, .1), 13, .012)
    def nam(p):
        d = cap(p, .50, .84, -.26, .01)
        d = locks(p, d, [[(.30, -.25, .86, .22), (-.02, -.72, .70, .21), (-.34, -.86, .40, .07)], [(.40, -.25, .82, .22), (.30, -.78, .60, .19), (.12, -.92, .36, .06)], [(-.05, -.2, .90, .22), (-.42, -.62, .66, .19), (-.70, -.62, .32, .06)],
                         [(.5, -.15, .8, .2), (.66, -.55, .52, .16), (.64, -.68, .26, .05)], [(-.4, 0, .84, .2), (-.78, -.3, .5, .15), (-.88, -.36, .16, .045)], [(.6, 0, .7, .2), (.86, -.25, .4, .14), (.90, -.34, .10, .045)],
                         [(.0, .1, .95, .17), (-.16, .0, 1.17, .11), (-.38, -.05, 1.22, .03)], [(.2, .1, .94, .17), (.28, .02, 1.15, .11), (.18, -.08, 1.29, .03)], [(.45, .1, .84, .17), (.68, .05, 1.0, .1), (.84, .0, .98, .03)]], .05)
        return d - groove(p, (.1, .1), 11, .012)
    def anh(p):
        d = cap(p, .54, .80, -.10, -.02)
        d = smin(d, ell(p, (-.02, .0, .70), (.70, .66, .32)), .12)
        for x, X, z, r in ((.46, .30, .92, .13), (.26, .02, 1.02, .165), (.0, -.28, 1.05, .175), (-.27, -.56, .96, .165), (-.50, -.78, .76, .13)):
            d = smin(d, sweep(p, [(x, -.10, .84, r), (x + .02, -.52, .84, r * 1.12), ((x + X) / 2, -.72, z - .06, r), (X, -.66, z + .05, r * .28)], 8), .035)
        for x in (.62, .34, .04, -.28): d = smin(d, sweep(p, [(x, .0, .82, .15), (x - .16, .06, 1.02, .13), (x - .36, .10, 1.06, .04)], 7), .04)
        return d
    def nu(p):
        d = cap(p, .58, .74, -.62, .03)
        d = smin(d, smax(ell(p, (0, .22, -.10), (1.0, .72, .88)), p[..., 1] * -1 + .02, .1), .08)
        for s in (1, -1):
            x0 = .16
            d = locks(p, d, [[(x0, -.20, .94, .17), (x0 + s * .24, -.58, .76, .20), (x0 * .3 + s * .70, -.62, .34, .17), (s * .88, -.38, -.12, .20), (s * .86, -.32, -.50, .21), (s * .68, -.44, -.74, .07)],
                             [(x0, .05, .97, .17), (s * .55, -.12, .80, .22), (s * .90, -.02, .20, .22), (s * .98, .05, -.35, .22), (s * .86, .0, -.72, .09)]], .035)
        return d - .010 * np.sin(p[..., 2] * 2 + np.arctan2(p[..., 0] - .16, .4 - p[..., 1]) * 17) * step01(-.1, .5, np.abs(p[..., 0]))
    def teen(p):
        d = cap(p, .56, .78, -.20, .0)
        d = locks(p, d, [[(.34, -.22, .90, .15), (.10, -.66, .74, .21), (-.36, -.76, .46, .17), (-.70, -.58, .10, .11), (-.80, -.42, -.28, .035)], [(.36, -.05, .90, .16), (-.12, -.40, .94, .22), (-.62, -.46, .56, .18), (-.86, -.26, .12, .10)],
                         [(.36, -.22, .88, .14), (.58, -.60, .62, .16), (.78, -.50, .20, .10), (.84, -.40, -.22, .035)]], .04)
        return d - groove(p, (.45, .5), 15, .010)
    def ba(p):
        d = cap(p, .54, .82, -.18, -.01)
        for s in (1, -1):
            d = locks(p, d, [[(s * .02, -.60, .66, .12), (s * .34, -.68, .58, .16), (s * .66, -.50, .38, .15), (s * .84, -.24, .14, .10)], [(s * .02, -.35, .84, .14), (s * .40, -.44, .76, .17), (s * .78, -.20, .48, .15), (s * .90, .02, .20, .10)]], .035)
        return d
    return {'be': be, 'teen': teen, 'teen-nam': nam, 'nguoi-lon': anh, 'nguoi-lon-nu': nu, 'ba': ba}[who]

def bun(p):
    return ell(p, (0, .14, 1.12), (.40, .37, .33))

def pony(p):
    d = sweep(p, [(.46, .52, .62, .15), (.86, .52, .84, .22), (1.22, .48, .62, .27), (1.36, .44, .12, .24), (1.26, .40, -.34, .15), (1.06, .36, -.60, .035)], 10)
    return d - .013 * np.sin(p[..., 0] * 22 - p[..., 2] * 6)

# ---------- mặt ----------
EX, EZ = .31, -.02
def eye(p): return ell(p, (0, 0, 0), (.108, .055, .150))
def lash(p):
    return np.minimum(sweep(p, [(.06, -.045, .13, .016), (.11, -.03, .115, .017), (.165, -.005, .135, .006)], 5), sweep(p, [(.09, -.035, .085, .014), (.13, -.02, .07, .013), (.17, .0, .085, .005)], 5))
def on_face(fn, pts, up=.004):
    return [(x, surf_y(fn, x, z) - up, z, r) for x, z, r in pts]
def arc(w, h, r, z=0):
    return lambda p: sweep(p, on_face(face, [(-w, z, r * .55), (-w * .55, z + h * .7, r), (0, z + h, r * 1.05), (w * .55, z + h * .7, r), (w, z, r * .55)]), 6)
def closed(h):
    """Mắt nhắm: một nét cong, h > 0 cong lên (cười), h < 0 cong xuống (ngủ, chớp)."""
    return lambda p: sweep(p, [(x, surf_y(face, EX + x, EZ + z - .02) - .002, z - .02, r) for x, z, r in ((-.12, 0, .012), (-.07, h * .7, .022), (0, h, .024), (.07, h * .7, .022), (.12, 0, .012))], 6)
def brow(age):
    r = .030 if age else .034
    return lambda p: sweep(p, [(-.12, 0, -.004, r * .6), (-.045, -.012, .024, r), (.045, -.01, .024, r), (.125, .02, -.012, r * .45)], 6)

MZ = -.40
def blob(shape, off):
    return lambda p: smax(smax(face(p) - off, shape(p[..., 0], p[..., 2] - MZ), .012), p[..., 1] + .2, .01)
def dee(w, h):  # miệng cười mở: cạnh trên hơi võng
    return lambda x, z: smax(ell2(x, z, (0, .05), (w, h)), z - .05 - .25 * x * x / w, .03)
MOUTH = {  # hình lòng miệng (None: chỉ một nét), lưỡi, răng
    'smile': arc(.16, -.075, .024, MZ + .03), 'flat': lambda p: sweep(p, on_face(face, [(-.11, MZ - .012, .014), (0, MZ + .006, .022), (.12, MZ + .004, .013)]), 6), 'frown': arc(.13, .062, .023, MZ - .03),
    'o': lambda x, z: ell2(x, z, (0, -.02), (.085, .105)), 'grin': dee(.215, .185), 'a': lambda x, z: ell2(x, z, (0, -.01), (.135, .115)), 'e': lambda x, z: ell2(x, z, (0, .0), (.155, .062)),
}
LINE = ('smile', 'flat', 'frown')
TONGUE = {'grin': ((0, -.11), (.135, .075)), 'a': ((0, -.085), (.09, .055)), 'o': ((0, -.10), (.055, .04))}
TEETH = {'grin': ((0, .055), (.165, .045)), 'e': ((0, .045), (.115, .035)), 'a': ((0, .095), (.085, .032))}

# ---------- thân ----------
def torso(c):
    h, s, w = c['hip'], c['sh'], c['w']; T = s - h
    def f(p):
        q = sym(p); old = 1 if c.get('cardigan') else 0
        d = sweep(p, [(0, 0, h - .02, .47 * w), (0, -.02, h + T * .28, (.50 + .02 * old) * w), (0, -.01, h + T * .62, .455 * w), (0, 0, s - .10, .34 * w), (0, 0, s + .06, .20)], 10, (1, .80, 1))
        d = smin(d, ell(q, (.31 * w, .0, s - .16), (.20, .22, .19)), .16)
        return smax(d, h - .13 - p[..., 2], .06)
    return f

def legs(c):
    h, w = c['hip'], c['w']
    def f(p):
        q = sym(p); d = ell(q, (0, 0, h + .02), (.45 * w, .37 * w, .24)); end = h - .22 if c.get('short') else .26
        d = smin(d, sweep(q, [(.21 * w, 0, h, .235 * w), (.235 * w, -.005, (h + end) / 2, .222 * w), (.245 * w, -.01, end, .215 * w)], 5), .07)
        return smax(d, end - .03 - p[..., 2], .035)
    return f
def shins(c): return lambda p: sweep(sym(p), [(.235 * c['w'], 0, c['hip'], .135), (.245 * c['w'], -.01, .15, .115)], 4)
def shoes(c):
    x = .255 * c['w']
    return lambda p: smax(smin(ell(sym(p), (x, -.13, .12), (.20, .30, .17)), ell(sym(p), (x, .02, .17), (.165, .19, .16)), .08), .055 - p[..., 2], .02)
def soles(c):
    x = .255 * c['w']; return lambda p: smax(ell(sym(p), (x, -.12, .05), (.215, .335, .30)), np.abs(p[..., 2] - .045) - .045, .025)
def neck(c): return lambda p: sweep(p, [(0, .02, c['sh'] - .12, .20), (0, .0, c['sh'] + .22, .19)], 4)
def neckline(c):
    """Cổ áo: vòng nổi quanh cổ."""
    s = c['sh']
    def f(p):
        r = np.hypot(p[..., 0], (p[..., 1] - .0) * 1.12); z = p[..., 2] - (s + .035) - .16 * np.clip(p[..., 1], -1, .3)
        return np.hypot(r - .245, z) - .052
    return f
def collar(c):
    """Cổ bẻ: hai vạt."""
    s = c['sh']
    return lambda p: smin(neckline(c)(p), sweep(sym(p), [(.19, -.22, s + .05, .05), (.17, -.36, s - .06, .075), (.10, -.42, s - .20, .02)], 6, (1, .8, 1)), .05)
def blouse(c):
    """Áo trong lộ ở cổ chữ V."""
    t = torso(c); s = c['sh']; return lambda p: smax(smax(t(p) - .012, np.abs(p[..., 0]) - np.clip((p[..., 2] - (s - .62)) * .42, 0, 1), .015), p[..., 1] + .05, .01)
def lapel(c):
    t = torso(c); s = c['sh']
    def f(p):
        x = np.abs(p[..., 0]) - np.clip((p[..., 2] - (s - .62)) * .42, .0, 1)
        return smax(smax(t(p) - .032, np.abs(x) - .042, .02), smax(p[..., 1] + .02, c['hip'] - .09 - p[..., 2], .01), .015)
    return f
def hem(c, z, off=.022, h=.055):
    t = torso(c); return lambda p: smax(t(p) - off, np.abs(p[..., 2] - z) - h, .02)
def hood(c):
    s = c['sh']
    def f(p):
        d = smin(ell(p, (0, .30, s + .02), (.42, .26, .26)), sweep(sym(p), [(.0, .34, s + .10, .16), (.30, .16, s + .10, .14), (.30, -.18, s + .02, .115), (.12, -.38, s - .12, .07)], 8), .08)
        return d
    return f
def pocket(c):
    t = torso(c); z = c['hip'] + .20
    return lambda p: smax(smax(t(p) - .035, np.maximum(np.abs(p[..., 0]) - .27 + .35 * np.clip(p[..., 2] - z, 0, 1), np.abs(p[..., 2] - z) - .15), .03), p[..., 1] + .1, .01)

# ---------- tay ----------
def frame(d, n):
    """Khung bàn tay: z theo cẳng tay, y là mu bàn tay, x là phía ngón cái."""
    z = Vector(d).normalized(); y = Vector(n); y = (y - z * y.dot(z)).normalized(); x = y.cross(z); return np.array([x, y, z])

def hand(kind, thumb=1):
    def f(p):
        p = p * V(thumb, 1, 1)
        if kind == 'mitt':
            d = smin(ell(p, (0, 0, .10), (.135, .105, .14)), ell(p, (-.015, -.02, .20), (.115, .09, .11)), .06)
            return smin(d, sweep(p, [(.08, -.02, .05, .055), (.15, -.045, .13, .052), (.155, -.06, .20, .04)], 5), .03)
        if kind == 'open':
            d = ell(p, (0, 0, .13), (.155, .075, .145))
            for x, X, z, r in ((-.105, -.165, .33, .046), (-.038, -.055, .385, .050), (.035, .05, .39, .050), (.102, .15, .345, .046)): d = smin(d, sweep(p, [(x, 0, .17, r), ((x + X) / 2, -.005, (.17 + z) / 2, r), (X, -.015, z, r * .9)], 4), .022)
            return smin(d, sweep(p, [(.10, -.01, .06, .055), (.19, -.03, .13, .052), (.24, -.04, .21, .043)], 5), .03)
        d = ell(p, (0, -.01, .12), (.135, .125, .135))
        for i, x in enumerate((-.085, -.028, .030, .086)):
            if kind == 'point' and i == 3: d = smin(d, sweep(p, [(x, .0, .13, .056), (x, .0, .28, .053), (x, -.01, .42, .046)], 5), .025)
            else: d = smin(d, sweep(p, [(x, -.02, .20, .044), (x, -.10, .205, .043), (x, -.125, .13, .040)], 4), .018)
        return smin(d, sweep(p, [(.11, -.02, .06, .055), (.12, -.10, .11, .05), (.05, -.145, .13, .042)], 5), .025)
    return f

def phone_box(p):
    q = np.abs(p) - V(.165, .022, .315); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - .032
def phone_cam(p):
    q = np.abs(p - V(-.085, .058, .215)) - V(.050, .012, .065); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - .022
def phone_lens(p): return np.minimum(ell(p, (-.085, .098, .245), (.030, .014, .030)), ell(p, (-.085, .098, .183), (.030, .014, .030)))

def ik(S, H, pole, UP, FORE):
    """Hai khớp: S vai, H cổ tay, pole hướng khuỷu. Trả hướng bắp tay, cẳng tay."""
    S, H, pole = Vector(S), Vector(H), Vector(pole); D = H - S; L = min(D.length, UP + FORE - .02); d = D.normalized()
    a = (UP ** 2 - FORE ** 2 + L ** 2) / (2 * L); h = math.sqrt(max(0, UP ** 2 - a ** 2)); n = (pole - d * pole.dot(d)).normalized()
    E = S + d * a + n * h; return (E - S).normalized(), ((S + d * L) - E).normalized()

def slerp(a, b, t):
    a, b = Vector(a).normalized(), Vector(b).normalized(); q = a.rotation_difference(b); return Quaternion(q.axis, q.angle * t) @ a if q.angle > 1e-4 else a

def arm_poses(c):
    """Đích của từng tư thế, cho tay phải màn hình (x > 0). (cổ tay, hướng khuỷu, mu bàn tay, bàn tay, ngón cái, hướng bàn tay nếu khác cẳng tay)."""
    s, w = c['sh'], c['w']; top = s - .02 + .80 * c['hs']; head = s + .02 + .82 * c['hs']  # tâm đầu
    chin = head - .78 * c['hs']
    return {
        'phone': ((.10, -.62, s - .45), (.8, .1, -1), (.15, -1, .1), 'hold', 1),
        'chin': ((.24, -.70, chin - .17), (.9, .2, -1), (.5, -1, .2), 'hold', 1),
        'cheek': ((.64 * c['hs'], -.60, chin + .06), (1, .3, -.8), (.75, -.75, 0), 'mitt', 1),
        'heart': ((.12, -.52, s - .36), (1, .25, -.6), (.1, -1, .0), 'mitt', 1),
        'stop': ((.84, -.60, s - .03), (.7, .1, -1), (.0, 1, .15), 'open', -1, (.10, -.16, 1)),
        'point': ((1.22, -.42, s + .06), (.2, .2, -1), (.05, -.3, 1), 'point', 1),
    }

def arm(R, c, side, pose='rest', t=1.0):
    """Dựng một cánh tay ở phần t của đường đi từ buông tới tư thế."""
    M = R['m']; s, w = c['sh'], c['w']; UP, FORE = (.50 * c.get('al', 1), .47 * c.get('al', 1)); sx = 1 if side == 'R' else -1
    S = (.40 * w, .0, s - .17); u, f, n, kind, th = Vector((.26, .0, -1)).normalized(), Vector((.10, -.30, -1)).normalized(), Vector((.8, -.6, 0)), 'mitt', 1; g = f
    if pose != 'rest':
        H, pole, n1, k1, th1, *g1 = arm_poses(c)[pose]; u1, f1 = ik(S, H, pole, UP, FORE)
        u, f, n, g = slerp(u, u1, t), slerp(f, f1, t), slerp(n, n1, t), slerp(f, g1[0] if g1 else f1, t)
        if t > .4: kind, th = k1, th1
    S = Vector(S); E = S + u * UP; W = E + f * FORE; root = R['arm' + side] = empty('arm' + side, S, R['bodyN']); root.location.x *= sx; root.scale = (sx, 1, 1); R['tip' + side] = empty('tip' + side, W - S, root)
    e, wr = E - S, W - S; bend = e + (u - f).normalized() * .035
    line = [(0, 0, 0, .175), (*(e * .5), .160), (*bend, .142), (*(e + (wr - e) * .5), .128), (*wr, .112)]
    pad = .3; lo = [min(p[i] for p in line) - pad for i in range(3)]; hi = [max(p[i] for p in line) + pad for i in range(3)]
    key = f'{R["who"]}.{side}.{pose}.{t}'; sl = c['sleeve']
    if sl < 1.9: part('skin.' + key, lambda p: sweep(p, line, 7), lo, hi, M['skin'], root, step=.026)
    cur = curve(line, 10); keep = cur[:max(3, int(len(cur) * min(1, sl / 2 * .98)))]; r = .030
    def sleeve(p):
        d = np.full(p.shape[:-1], 9., np.float32)
        for a, b in zip(keep[:-1], keep[1:]):
            ab = b[:3] - a[:3]; k = np.clip(((p - a[:3]) @ ab) / (ab @ ab + 1e-9), 0, 1); d = np.minimum(d, np.linalg.norm(p - a[:3] - k[..., None] * ab, axis=-1) - (a[3] + (b[3] - a[3]) * k) - r)
        e0, e1 = keep[-3][:3], keep[-1][:3]; ax = (e1 - e0) / np.linalg.norm(e1 - e0); return smax(d, (p - e1) @ ax - .02, .04)
    part('sleeve.' + key, sleeve, lo, hi, M['top'], root, step=.024)
    e0, e1 = keep[-3][:3], keep[-1][:3]; ax = (e1 - e0) / np.linalg.norm(e1 - e0); rc = keep[-1][3] + r
    part('cuff.' + key, lambda p: smax(np.linalg.norm((p - e1) - ((p - e1) @ ax)[..., None] * ax, axis=-1) - rc - .014, np.abs((p - e1) @ ax + .035) - .045, .025), (e1 - .3), (e1 + .3), M['trim'] if c.get('hood') is None else M['top'], root, step=.02)
    F = frame(g, n); place = lambda v: v @ F + np.array(wr - Vector(g) * .03)
    part(f'hand.{kind}.{th * sx}.{R["who"]}', hand(kind, th), (-.32, -.25, -.08), (.32, .25, .55), M['skin'], root, step=.016, warp=place)
    if pose == 'phone' and t > .3:
        P = frame((-.10, -.12, 1), (.30, -1, -.18)); at = np.array(wr) + np.array(f) * .10 + np.array([-.05, .06, .20])
        put = lambda v: v @ P + at
        for nm, fn, m in (('box', phone_box, 'phone'), ('cam', phone_cam, 'phone2'), ('lens', phone_lens, 'lens')): part(f'ph.{nm}', fn, (-.25, -.12, -.4), (.25, .16, .4), M[m], root, step=.012, warp=put)
    return root

# ---------- lắp ----------
def build(who, step=.028, view=(0, 0, 0), eyes='ball', mouth='smile', arms=('rest', 'rest'), t=(1, 1)):
    c = CAST[who]; col = lambda k: mat(k, lin(c[k])); ink = lambda n, h: mat(n, lin(h), None)
    M = dict(skin=mat('skin', lin(c['skin']), (.74, .50, .44)), top2=mat('top2', lin(c['top']) * .80, None), hair=col('hair'), top=col('top'), low=col('low'), shoe=col('shoe'), trim=ink('trim', c['trim']), phone=ink('phone', c['phone']), blush=ink('blush', c['blush']), sole=ink('sole', '#fff6e6'), eye=ink('eye', '#2b151b'), white=ink('white', '#ffffff'), ink=ink('ink', '#5a241f'), gape=ink('gape', '#6b1f26'),
             tongue=ink('tongue', '#ff7f86'), brow=ink('brow', '#a9acba' if who == 'ba' else c['hair']), gold=ink('gold', '#ffc021'), rim=ink('rim', '#c98a2b'), phone2=ink('phone2', '#1d2433'), lens=ink('lens', '#7fb2ff'))
    R = {'who': who, 'm': M, 'c': c}; r = R['root'] = empty('root'); b = R['bodyN'] = empty('bodyN', (0, 0, 0), r); s, h, w = c['sh'], c['hip'], c['w']
    box = lambda z0, z1, x=.75, y=.7: ((-x, -y, z0), (x, y, z1))
    K = lambda n: f'{who}.{n}'
    # chân
    R['legs'] = [part(K('legs'), legs(c), *box(0, h + .3), M['low'], r, step=step), part(K('shoes'), shoes(c), *box(0, .4), M['shoe'], r, step=step * .8), part(K('soles'), soles(c), *box(-.02, .15), M['sole'], r, step=step * .7)]
    if c.get('short'): R['legs'].append(part(K('shins'), shins(c), *box(.05, h + .1), M['skin'], r, step=step))
    # thân
    B = R['trunk'] = [part(K('torso'), torso(c), *box(h - .3, s + .4, .8), M['top'], b, step=step), part(K('neck'), neck(c), *box(s - .4, s + .5, .3, .3), M['skin'], b, step=step)]
    add = lambda n, fn, m, *a, **k: B.append(part(K(n), fn, *a, M[m], b, step=k.get('step', .014)))
    if c.get('cardigan'):
        add('blouse', blouse(c), 'trim', *box(h - .2, s + .2)); add('lapel', lapel(c), 'top', *box(h - .2, s + .2)); add('neckline', neckline(c), 'trim', *box(s - .3, s + .3, .4, .5))
        for z in (s - .74, s - .92): B.append(part(K(f'btn{z:.2f}'), lambda p: ell(p, (0, 0, 0), (.042, .02, .042)), (-.06,) * 3, (.06,) * 3, M['gold'], b, (0, surf_y(torso(c), 0, z) - .045, z), step=.008))
    elif c.get('hood'):
        add('hoodm', hood(c), 'top', *box(s - .5, s + .5, .7, .75)); add('pocket', pocket(c), 'top2', *box(h - .2, h + .6)); add('hem', hem(c, h - .07, .03, .07), 'top', *box(h - .3, h + .2, .7))
        for x in (-.10, .10): add(f'cord{x}', (lambda x: lambda p: sweep(p, [(x, -.44, s - .12, .022), (x * 1.15, -.45, s - .26, .020), (x * 1.1, -.44, s - .38, .030)], 6))(x), 'trim', *box(s - .5, s, .3, .7), step=.012)
    else:
        if c.get('collar'):
            add('collar', collar(c), 'trim', *box(s - .4, s + .3, .45, .6));
            for z in (s - .27, s - .43): B.append(part(K(f'btn{z:.2f}'), lambda p: ell(p, (0, 0, 0), (.032, .016, .032)), (-.05,) * 3, (.05,) * 3, M['trim'], b, (0, surf_y(torso(c), 0, z) - .03, z), step=.007))
        else: add('neckline', neckline(c), 'trim', *box(s - .3, s + .3, .4, .5))
        add('hem', hem(c, h - .085, .014, .035), 'trim' if who in ('be', 'teen') else 'top', *box(h - .3, h + .2, .7))
        if who == 'be': add('stripe', hem(c, h + .40, .006, .075), 'trim', *box(h, h + .7, .7))
        if who == 'teen': add('stripe', hem(c, h + .56, .006, .05), 'trim', *box(h, h + .8, .7))
    R['arms'] = [arm(R, c, x, p, k) for x, p, k in zip('LR', arms, t)]
    # đầu
    H = R['head'] = empty('head', (0, -.03, s + .05 + .80 * c['hs']), b); H.scale = (c['hs'],) * 3; H.rotation_mode = 'XYZ'; H.rotation_euler = [math.radians(a) for a in (-view[0], view[2], view[1])]
    R['skull'] = [part(K('skull'), skull, (-1.1, -1.05, -1), (1.1, .95, 1), M['skin'], H, step=step), part(K('blush'), blob(cheek, .008), (-.8, -1, -.55), (.8, -.2, -.1), M['blush'], H, step=.014), part(K('hair'), hair(who), (-1.35, -1.15, -1.05), (1.35, 1.15, 1.5), M['hair'], H, step=step * .8)]
    if who == 'ba':
        R['skull'] += [part(K('bun'), bun, (-.5, -.35, .7), (.5, .6, 1.55), M['hair'], H, step=.02), part(K('pin'), lambda p: np.minimum(sweep(p, [(-.50, .02, 1.02, .022), (.50, -.02, 1.26, .022)], 3), np.minimum(ell(p, (.54, -.02, 1.27), (.065, .065, .065)), ell(p, (-.52, .02, 1.015), (.035, .035, .035)))), (-.7, -.2, .85), (.7, .2, 1.45), M['gold'], H, step=.014)]
        R['glass'] = part(K('glass'), lambda p: glass(p), (-.75, -1.1, -.35), (.75, -.1, .35), M['rim'], H, step=.012)
        R['skull'] += [part(K('ear' + str(x)), (lambda x: lambda p: ell(p, (x, -.02, -.30), (.045, .045, .055)))(x), (x - .08, -.1, -.4), (x + .08, .08, -.2), M['gold'], H, step=.012) for x in (-.93, .93)]
    if who == 'teen':
        R['pony'] = [part(K('pony'), pony, (.2, .0, -.75), (1.75, .9, 1.25), M['hair'], H, step=.024), part(K('scrunch'), lambda p: ell(p, (.60, .52, .74), (.13, .21, .20)) - .012 * np.sin(np.arctan2(p[..., 1] - .52, p[..., 2] - .74) * 11), (.35, .2, .45), (.85, .85, 1.05), M['trim'], H, step=.016)]
    big = 1.10 if who == 'be' else .92 if who in ('nguoi-lon', 'ba') else 1.0
    for sd, x in (('L', -EX), ('R', EX)):
        e = R['eye' + sd] = empty('eye' + sd, (x, surf_y(face, x, EZ) + .012, EZ), H); e.rotation_euler = (math.radians(3), 0, math.radians(20 if x > 0 else -20))
        if eyes == 'ball':
            e.scale = (big,) * 3; part('eyeball', eye, (-.15, -.1, -.2), (.15, .1, .2), M['eye'], e, step=.010)
            part('gl1', lambda p: ell(p, (0, 0, 0), (.040, .014, .046)), (-.06,) * 3, (.06,) * 3, M['white'], e, (-.038, -.050, .058), step=.006)
            if c.get('lash'): l = part('lash', lash, (-.05, -.1, 0), (.22, .1, .2), M['ink'], e, step=.007); l.scale = (1 if x > 0 else -1, 1, 1)
        else:
            e.rotation_euler = (0, 0, 0); e.location = (x, 0, EZ); f = closed(.075 if eyes == 'happy' else -.05); g = part(f'closed.{eyes}', f, (-.18, -1, -.14), (.18, -.3, .14), M['ink'], e, step=.010); g.scale = (1 if x > 0 else -1, 1, 1)
        bz = .285; q = R['brow' + sd] = empty('brow' + sd, (x * 1.03, surf_y(face, x * 1.03, bz) - .012, bz), H); q.rotation_euler = (math.radians(-14), 0, math.radians(20 if x > 0 else -20)); o = part(K('brow'), brow(who == 'ba'), (-.18, -.08, -.08), (.18, .08, .08), M['brow'], q, step=.010); o.scale = (1 if x > 0 else -1, 1, 1)
    m = R['mouth'] = empty('mouth', (0, 0, 0), H); lo, hi = (-.3, -1, -.75), (.3, -.3, -.2)
    if mouth in LINE: part('mouth.' + mouth, MOUTH[mouth], lo, hi, M['ink'], m, step=.011)
    else:
        part('mouth.' + mouth, blob(MOUTH[mouth], .010), lo, hi, M['gape'], m, step=.012); inn = lambda E: (lambda x, z: smax(ell2(x, z, *E), MOUTH[mouth](x, z) + .012, .012))
        if mouth in TONGUE: part('tongue.' + mouth, blob(inn(TONGUE[mouth]), .020), lo, hi, M['tongue'], m, step=.011)
        if mouth in TEETH: part('teeth.' + mouth, blob(inn(TEETH[mouth]), .022), lo, hi, M['white'], m, step=.011)
    return R

def glass(p):
    """Kính tròn gọng vàng: hai vòng nằm trên mặt phẳng nghiêng, cầu và gọng tai."""
    q = sym(p); y0 = -.93 + .55 * np.clip(q[..., 0] - .1, 0, 2) ** 1.6
    rr = np.hypot(q[..., 0] - .325, q[..., 2] + .03); d = np.hypot(rr - .235, q[..., 1] - y0) - .024
    d = np.minimum(d, sweep(q, [(.0, -.965, .015, .022), (.05, -.955, .012, .022), (.095, -.93, -.0, .022)], 4))
    return np.minimum(d, sweep(q, [(.555, -.72, .02, .022), (.76, -.52, .03, .022), (.93, -.05, .0, .020)], 6))
