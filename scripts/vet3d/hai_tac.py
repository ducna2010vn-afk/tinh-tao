"""Vẹt cướp biển (khung của Ớt, đổi màu và đồ) và con tàu. Vẹt: đơn vị như model.py. Tàu: x sang phải, z lên, mũi tàu bên trái."""
import math, numpy as np, bpy, stage as S, model as M
from sdf import *
from stage import part, empty, mat

NAVY, GOLD, BONE = '#41478c', '#ffc021', '#fff1d6'
PAINT = {'red': '#2fae5b', 'wred': '#2fae5b', 'cream': '#e9f7d2', 'beak': '#ff9d2e', 'jaw': '#dc7a1c', 'deep': '#14532f', 'lid': '#1f8a45', 'yel': '#ffd24a', 'blue': '#0f8f8c', 'toe': '#ff9d2e', 'cloth': '#e8453c', 'belly': '#ffe39a'}

def paint(name, h):
    next(n for n in bpy.data.materials[name].node_tree.nodes if n.type == 'RGB').outputs[0].default_value = (*lin(h), 1)

# ---------- mũ (gốc: tâm đầu) ----------
def brim(p):
    """Vành mũ bẻ lên thành tấm chắn trước trán, hai đầu nhọn."""
    x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
    lo, t = .70 + .13 * x * x, .80 * np.clip(1 - (x / 1.62) ** 2, 0, 1) ** .72
    return smax(np.maximum(lo - z, z - lo - t) * .75, np.abs(y + 1.02 - .30 * x * x + .22 * (z - .7)) - .07, .05)
def crown(p): return smax(ell(p, (0, .02, .86), (.98, .92, .86)), .72 - p[..., 2], .06)
def trim(p):
    pts = [(x, -1.10 + .30 * x * x - .22 * (z - .7), z, .058) for x, z in ((x, .70 + .13 * x * x + .80 * max(0, 1 - (x / 1.62) ** 2) ** .72 - .015) for x in (0, .3, .6, .9, 1.15, 1.35, 1.5, 1.60))]
    return sweep(sym(p), pts, 5)
from model import sym

def skull2(x, z):
    """Đầu lâu nhỏ: hộp sọ và hàm."""
    x = np.abs(x); return smin(ell2(x, z, (0, .04), (.17, .155)), smax(x - .095, np.abs(z + .12) - .07, .03), .03)
def holes2(x, z): return np.minimum(ell2(np.abs(x), z, (.072, .02), (.045, .054)), ell2(x, z, (0, -.055), (.018, .025)))
def bones2(x, z):
    d = None
    for s in (1, -1):
        a = np.radians(28 * s); u, v = x * np.cos(a) + (z + .02) * np.sin(a), -x * np.sin(a) + (z + .02) * np.cos(a)
        t = smin(smax(np.abs(v) - .028, np.abs(u) - .27, .01), ell2(np.abs(u), np.abs(v), (.275, .035), (.045, .042)), .02); d = t if d is None else np.minimum(d, t)
    return d
def on(fn, shape, off, c=(0, 0), k=1.0):
    """Dán hình phẳng lên mặt trước của khối fn."""
    return lambda p: smax(smax(fn(p) - off, shape((p[..., 0] - c[0]) / k, (p[..., 2] - c[1]) / k) * k, .01), p[..., 1] + .1, .01)

def strap(p):
    a = np.radians(38); d = (p[..., 0] - .55) * np.sin(a) + (p[..., 2] + .04) * np.cos(a); return smax(smax(M.head(p) - .075, np.abs(d) - .045, .02), p[..., 2] - .9, .02)
def patch(p): return ell(p, (0, 0, 0), (.36, .16, .40))
def ring(r, w): return lambda p: np.hypot(np.hypot(p[..., 0], p[..., 2]) - r, p[..., 1]) - w

def cuff(p): return sweep(p, [(.10, 0, -.74, .20), (.10, 0, -.96, .225)], 3, (1, .8, 1))
def hook(p):
    return smin(sweep(p, [(.10, 0, -.95, .08), (.10, 0, -1.12, .08), (.21, 0, -1.30, .082), (.11, 0, -1.56, .08), (-.13, 0, -1.55, .072), (-.25, 0, -1.33, .035)], 10), ell(p, (.10, 0, -1.00), (.12, .11, .07)), .03)

def pirate(**k):
    """Dựng Ớt rồi thay đồ. Giữ đúng tên khớp để dùng chung vetRig.ts: mào thành mũ."""
    R = S.build(.028, **k); [paint(n, h) for n, h in PAINT.items()]
    ink = lambda n, h, shade=None: mat(n, lin(h), shade)
    navy = ink('navy', NAVY, (.55, .50, .62)); gold = ink('gold2', GOLD); bone = ink('bone', BONE); dark = ink('dark', '#1c1f3a'); steel = ink('steel', '#d3dde6', (.62, .66, .76))
    kill = [R['lines'], *[R['crest' + q] for q in 'clr'], R['calyx'], R['badge'], *[c for c in R['wingR'].children if c.name.startswith(('wtip', 'wmid'))]]
    kill += [c for c in R['eyeR'].children_recursive if c.type == 'MESH']
    bpy.data.batch_remove(kill); H = R['crestN']; at0 = (0, 0, -.75)
    R['calyx'] = part('crown', crown, (-1.2, -1.2, .5), (1.2, 1.2, 1.9), navy, H, at0, step=.028); part('brim', brim, (-1.75, -1.4, .55), (1.75, .1, 1.7), navy, H, at0, step=.02); part('trim', trim, (-1.8, -1.45, .55), (1.8, .1, 1.7), gold, H, at0, step=.018)
    for n, f in (('bones', bones2), ('skull', skull2), ('holes', holes2)): part('hat' + n, on(brim, f, dict(bones=.02, skull=.035, holes=.05)[n], (0, 1.11), 1.2), (-.55, -1.4, .75), (.55, -.6, 1.45), dark if n == 'holes' else bone, H, at0, step=.012)
    h = R['head']; R['lines'] = part('strap', strap, (-1.4, -1.3, -1.1), (1.4, 1.2, 1.0), dark, h, step=.022); y = M.surf_y(M.mask, .55, -.04)
    e = R['eyeR']; q = part('patch', patch, (-.45, -.25, -.5), (.45, .25, .5), dark, e, (0, .03, 0), step=.018); R['ear'] = part('ear', ring(.13, .036), (-.2, -.06, -.2), (.2, .06, .2), gold, h, (-1.13, -.18, -.78), step=.012)
    R['lines'] = [R['lines'], q, R['ear']]  # dải bịt mắt, miếng che, khuyên tai đi liền với đầu
    n = R['wingR']; w = (lambda v: M.bend(v, *k.get('bendR', (8, 0)))); part('cuff', cuff, (-.3, -.35, -1.25), (.5, .35, -.5), ink('cuffm', '#e8453c'), n, step=.022, warp=w); part('hook', hook, (-.5, -.2, -1.8), (.5, .2, -.85), steel, n, step=.016, warp=w)
    return R

# ---------- tàu (mặt nước ở z = 0, sàn ở z khoảng 1,1) ----------
MX = .85  # cột buồm lệch về đuôi, chừa mũi tàu cho hải tặc đứng
def rail(x):
    """Mép trên của thân tàu: mũi (trái) vểnh, đuôi (phải) là khoang cao."""
    return 1.02 + .10 * np.clip(-x - .5, 0, 9) ** 2.1 + .62 * step01(1.38, 1.62, x) + .05 * np.clip(x - 1.6, 0, 9)
def solid(p):
    x, y, z = p[..., 0] - .05, p[..., 1], p[..., 2]; lean = x + .22 * (z - .6) * (x < 0) - .10 * (z - .6) * (x > 0)
    return smax(ell(np.stack([lean, y, z], -1), (0, 0, 1.25), (2.62, 1.05, 1.62)), np.abs(lean) - 2.50, .25)
def hull(p): return smax(solid(p), p[..., 2] - rail(p[..., 0]), .05)
def band(lo, hi, off):
    """Dải ván chạy dọc theo mép tàu, cách mép từ lo tới hi."""
    return lambda p: smax(smax(solid(p) - off, np.maximum(rail(p[..., 0]) - hi - p[..., 2], p[..., 2] - rail(p[..., 0]) + lo) * .8, .015), p[..., 1], .01)
def plank(c, a, b):
    return lambda p: smax(smax(solid(p) - .02, np.abs(p[..., 2] - c - .055 * p[..., 0] ** 2 * .5) - .022, .012), np.maximum(p[..., 1], np.abs(p[..., 0] - (a + b) / 2) - (b - a) / 2), .02)
def disc(p, r, d=.05): return smax(np.hypot(p[..., 0], p[..., 2]) - r, np.abs(p[..., 1]) - d, .02)
def rope(a, b, sag=.0, r=.022): return lambda p: sweep(p, [(*a, r), ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - sag, r), (*b, r)], 8)
def sail(p):
    """Buồm no gió: mép dưới võng lên, hai bên hơi eo."""
    x, z = p[..., 0], p[..., 2]; u = (z - 2.05) / 1.95; w = 1.36 + .10 * u - .16 * np.sin(np.clip(u, 0, 1) * np.pi)
    side = np.maximum(np.abs(x) - w, np.maximum(2.02 + .16 * np.cos(np.clip(x / 1.4, -1, 1) * np.pi / 2) - z, z - 3.98))
    puff = p[..., 1] + .62 * np.cos(np.clip(x / 1.5, -1, 1) * np.pi / 2) * np.sin(np.clip(u, 0, 1) * np.pi); return smax(side * .8, np.abs(puff) - .05, .04)

def ship():
    """Trả các nhóm: back (cột, dây, buồm), sail, front (thân tàu che chân hải tặc)."""
    ink = lambda n, h, shade=None: mat(n, lin(h), shade); wood = ink('wood', '#a8562b', (.60, .48, .50)); deep = ink('deepw', '#7a3a1c'); gold = ink('gold', GOLD); dark = ink('dark', '#2a1712'); cream = ink('sail', BONE); navy = ink('navy', NAVY); tan = ink('tan', '#e3b978'); lamp = ink('lamp', '#ffe08a')
    root = empty('ship'); back, front, sl = empty('back', parent=root), empty('front', parent=root), empty('sl', parent=root); P = part
    P('hull', hull, (-3.3, -1.2, -.4), (3.2, 1.2, 3.0), wood, front, step=.032)
    P('railb', band(-.03, .10, .07), (-3.4, -1.3, .8), (3.3, .1, 3.0), gold, front, step=.022); P('wale', lambda p: smax(band(.24, .31, .03)(p), p[..., 0] - 1.32, .02), (-3.3, -1.2, .3), (3.2, .1, 2.4), deep, front, step=.022)
    for i, (c, a, b) in enumerate(((.08, -1.7, 1.0), (-.12, -.6, 1.7))): P(f'plank{i}', plank(c, a, b), (-3, -1.2, -.2), (3, .1, 1.2), deep, front, step=.018)
    for i, x in enumerate((-1.35, -.45, .45)):
        y = M.surf_y(solid, x, .52) - .06; g = empty(f'port{i}', (x, y, .52), front); P('ring', lambda p: disc(p, .20, .05), (-.25, -.1, -.25), (.25, .1, .25), gold, g, step=.014); P('hole', lambda p: disc(p, .135, .07), (-.2, -.1, -.2), (.2, .1, .2), dark, g, step=.014)
    for i, x in enumerate((1.86, 2.28)):
        y = M.surf_y(solid, x, 1.28); P('pane', lambda p: smax(np.maximum(np.abs(p[..., 0]) - .13, np.abs(p[..., 2]) - .15), np.abs(p[..., 1]) - .09, .04), (-.2, -.15, -.2), (.2, .15, .2), lamp, front, (x, y, 1.24), step=.014); P('frame', lambda p: smax(np.maximum(np.abs(p[..., 0]) - .18, np.abs(p[..., 2]) - .20), np.abs(p[..., 1]) - .06, .05), (-.25, -.15, -.27), (.25, .15, .27), gold, front, (x, y, 1.24), step=.014)
    P('sprit', lambda p: sweep(p, [(-1.9, 0, 1.15, .12), (-3.5, 0, 2.15, .07)], 3), (-3.7, -.2, .9), (-1.7, .2, 2.4), deep, back, step=.02)
    P('mast', lambda p: sweep(p, [(MX, .35, .6, .11), (MX, .35, 5.0, .085)], 3), (MX - .3, .1, .4), (MX + .3, .6, 5.2), deep, back, step=.02); P('knob', lambda p: ell(p, (MX, .35, 5.06), (.13, .13, .12)), (MX - .3, .1, 4.8), (MX + .3, .6, 5.3), gold, back, step=.014)
    for i, (a, b, s) in enumerate((((MX, .3, 4.6), (-3.35, 0, 2.08), .25), ((MX, .3, 4.6), (2.5, 0, 1.75), .06))): P(f'rope{i}', rope(a, b, s), (-3.6, -.2, 1.4), (2.8, .5, 4.8), deep, back, step=.02)
    c = (MX, 0, .1)
    P('sail', sail, (-1.6, -.85, 1.9), (1.6, .3, 4.1), cream, sl, c, step=.024)
    for z, w in ((4.0, 1.62), (2.04, 1.5)): P(f'yard{z}', lambda p, z=z, w=w: sweep(p, [(-w, .0, z, .06), (0, .0, z, .085), (w, .0, z, .06)], 4), (-1.8, -.2, z - .2), (1.8, .2, z + .2), deep, sl, c, step=.018)
    P('emb', on(sail, lambda x, z: ell2(x, z, (0, 0), (.50, .50)), .02, (.12, 3.1)), (-.6, -1, 2.4), (.9, 0, 3.8), navy, sl, c, step=.016)
    for n, f, o in (('bones', bones2, .035), ('skull', skull2, .05), ('holes', holes2, .065)): P('emb' + n, on(sail, f, o, (.12, 3.12), 1.45), (-.6, -1, 2.4), (.9, 0, 3.8), ink('h' + n, NAVY if n == 'holes' else '#fff1d6'), sl, c, step=.012)
    P('pat', on(sail, lambda x, z: smax(np.abs(x * .98 + z * .17) - .22, np.abs(z * .98 - x * .17) - .19, .03), .02, (1.0, 2.55)), (.6, -1, 2.2), (1.4, 0, 3.0), tan, sl, c, step=.014)
    return dict(back=back, front=front, sail=sl)
