"""Hình khối của Ớt. Đơn vị: đầu rộng khoảng 2,5. x sang phải người xem, y ra sau, z lên."""
import numpy as np
from sdf import *

RED, DEEP, CORAL, ORANGE, YELLOW, BLUE, CREAM, DARK = map(lin, ('#e8291f', '#b81a22', '#fb5a35', '#ff8a2b', '#ffc021', '#129bf0', '#fff4e6', '#4a2330'))
GREEN = lin('#2fa84a')
IVORY, HORN, TOE = map(lin, ('#ffd98c', '#f0a637', '#ffa21f'))

# ---------- đầu (gốc: tâm đầu) ----------
def sym(p):
    return np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1)

def head(p):
    q = sym(p)
    d = ell(q, (0, 0, 0.05), (1.22, 1.06, 1.08))
    d = smin(d, ell(q, (0.50, -0.12, -0.34), (0.76, 0.76, 0.60)), 0.32)
    for x, z, X, Z, r in ((1.02, -0.22, 1.30, -0.36, .17), (0.98, -0.46, 1.24, -0.66, .17), (0.84, -0.68, 1.04, -0.92, .15)):
        d = smin(d, sweep(q, [(x, 0.06, z, r), ((x + X) / 2 + .02, 0.04, (z + Z) / 2 - .01, r * .92), (X, 0.02, Z, r * .42)], 5), 0.09)
    return d

def mask2(x, z):
    x = np.abs(x)
    d = ell2(x, z, (0.58, -0.02), (0.46, 0.50), -14)
    return smin(d, ell2(x, z, (0.50, -0.40), (0.52, 0.31), 16), 0.20)

def mask(p):
    return smax(smax(head(p) - 0.045, mask2(p[..., 0], p[..., 2]), 0.07), p[..., 1] + 0.25, 0.02)

def head_col(v):
    m = mask2(v[:, 0], v[:, 2]) + 0.6 * step01(-0.5, 0.2, v[:, 1])
    c = mix(CORAL, RED, step01(0.0, 0.20, m))
    c = mix(c, CORAL, 0.6 * step01(1.10, 1.30, np.abs(v[:, 0])) * step01(0.1, -0.2, v[:, 2]))
    return mix(c, DEEP, 0.45 * step01(-0.55, -1.05, v[:, 2]))

def surf_y(fn, x, z):
    """y của mặt trước tại (x, z)."""
    y = np.linspace(-2, 0, 2001); d = fn(np.stack([np.full_like(y, x), y, np.full_like(y, z)], -1).astype(np.float32))
    return float(y[np.argmax(d < 0)])

def cheek_lines(p):
    """Ba vệt lông đỏ trên má, dấu riêng của vẹt macaw."""
    q = sym(p); d = None
    for (a, b, c) in (((0.60, -0.45), (0.76, -0.41), (0.90, -0.31)), ((0.56, -0.57), (0.72, -0.54), (0.85, -0.46))):
        pts = [(x, surf_y(mask, x, z) + .012, z, r) for (x, z), r in zip((a, b, c), (.020, .032, .018))]
        t = sweep(q, pts, 6); d = t if d is None else np.minimum(d, t)
    return d

BEAK = [(0, -0.78, -0.25, .30), (0, -1.05, -0.22, .335), (0, -1.30, -0.32, .285), (0, -1.42, -0.51, .175), (0, -1.40, -0.67, .07)]
def beak(p):
    d = sweep(p, BEAK, 10, (1.08, 1, 1))
    return smax(d, -ell(sym(p), (0.13, -1.34, -0.05), (0.04, 0.09, 0.032)), 0.03)

def beak_col(v):
    return mix(IVORY, HORN, step01(-0.35, -0.67, v[:, 2]))

def jaw(p):
    """Mỏ dưới: lòng chảo, mép cong lên thành nụ cười. Gốc ở khớp (0, -0.72, -0.40)."""
    q = sym(p)
    d = ell(q, (0, -0.24, -0.14), (0.33, 0.40, 0.24))
    d = smin(d, sweep(q, [(0.16, -0.36, -0.10, .10), (0.32, -0.32, 0.0, .075), (0.42, -0.24, 0.11, .035)], 8), 0.08)
    return smax(d, -ell(q, (0, -0.32, 0.09), (0.30, 0.42, 0.22)), 0.03)

def gape(p):
    """Lòng miệng tối phía sau lưỡi."""
    return ell(p, (0, -0.18, -0.12), (0.27, 0.34, 0.18))

def jaw_flat(p):
    """Mỏ dưới khi không cười: mép ngang, hơi trễ."""
    q = sym(p)
    d = ell(q, (0, -0.24, -0.14), (0.31, 0.40, 0.23))
    return smax(d, -ell(q, (0, -0.32, 0.09), (0.28, 0.42, 0.22)), 0.03)

def tongue(p):
    return ell(p, (0, -0.30, -0.10), (0.20, 0.27, 0.10))

def crest(which):
    P = {
        'c': [(0.0, 0.05, 0.82, .20), (-0.05, 0.0, 1.16, .275), (-0.02, -0.05, 1.44, .26), (0.18, -0.08, 1.69, .165), (0.44, -0.08, 1.75, .06)],
        'l': [(-0.18, 0.08, 0.74, .16), (-0.40, 0.05, 1.00, .20), (-0.62, 0.02, 1.18, .15), (-0.86, 0.0, 1.19, .055)],
        'r': [(0.22, 0.08, 0.74, .15), (0.44, 0.05, 0.95, .175), (0.66, 0.03, 1.05, .125), (0.87, 0.02, 1.02, .045)],
    }[which]
    return lambda p: sweep(p, P, 12, (1, .8, 1))

def calyx(p):
    """Đài xanh ở gốc mào: mào là một quả ớt."""
    d = ell(p, (-0.02, 0.0, 1.10), (0.36, 0.32, 0.11))
    for a in np.radians([200, 245, 295, 340, 30, 90, 150]):
        x, y = np.cos(a), np.sin(a)
        d = smin(d, sweep(p, [(x * .2, y * .2, 1.12, .09), (x * .42, y * .38, 1.10, .095), (x * .60, y * .56, 0.98, .04)], 6), 0.05)
    return d

def brow(p):
    """Đầu trong ở -x."""
    return sweep(p, [(-0.19, 0, -0.03, .075), (-0.08, -0.01, 0.015, .088), (0.06, -0.01, 0.015, .088), (0.19, 0, -0.04, .072)], 8, (1, .8, 1))

EYE_R = (.27, .11, .335)
def lid(roll, drop):
    """Mí trên ôm tròng mắt. drop: 0 mở hết, 1 khép hết. roll: độ nghiêng (dương: đầu trong thấp xuống, quyết tâm)."""
    a = np.radians(roll)
    def fn(p):
        d = ell(p, (0, 0.02, 0), (.345, .185, .42)); cut = .40 - .80 * drop
        return smax(d, -((p[..., 2] - cut) * np.cos(a) - p[..., 0] * np.sin(a)), 0.035)
    return fn

def arc(p):
    """Mắt cười."""
    return sweep(p, [(-.25, 0, -.10, .05), (-.15, -.02, .08, .062), (0, -.03, .15, .066), (.15, -.02, .08, .062), (.25, 0, -.10, .05)], 8, (1, .8, 1))

def shut(p):
    """Mắt nhắm."""
    return sweep(p, [(-.25, 0, .05, .045), (-.13, -.02, -.055, .055), (0, -.03, -.09, .058), (.13, -.02, -.055, .055), (.25, 0, .05, .045)], 8, (1, .8, 1))

# ---------- thân (gốc: mặt đất giữa hai chân) ----------
def body(p):
    d = ell(p, (0, 0, 0.88), (0.86, 0.78, 0.84))
    return smin(d, ell(p, (0, 0.0, 1.46), (0.62, 0.58, 0.62)), 0.36)

def belly2(x, z):
    return ell2(x, z, (0, 0.80), (0.56, 0.60))

def belly(p):
    return smax(smax(body(p) - 0.035, belly2(p[..., 0], p[..., 2]), 0.06), p[..., 1] + 0.2, 0.02)

def body_col(v):
    return mix(RED, DEEP, 0.5 * step01(0.55, 0.05, v[:, 2]))

def scarf(p):
    ring = np.sqrt((np.hypot(p[..., 0] / 1.0, p[..., 1] / 0.92) - 0.60) ** 2 + ((p[..., 2] - 1.66 - 0.10 * p[..., 1]) * 1.0) ** 2) - 0.15
    x, z = np.abs(p[..., 0]), p[..., 2]
    tri = np.maximum(x * 0.80 + (1.06 - z) * -0.60 - 0.0, z - 1.70)
    tri = np.maximum((x * 0.80 - (z - 1.02) * 0.60), z - 1.70)
    pad = smax(smax(body(p) - 0.10, tri - 0.02, 0.10), p[..., 1] + 0.1, 0.02)
    return smin(ring, pad, 0.08)

def feet(p):
    q = np.stack([np.abs(p[..., 0]), p[..., 1], p[..., 2]], -1); d = 1e9
    for dx in (-0.17, 0.0, 0.17):
        t = sweep(q, [(0.36, -0.20, 0.13, .12), (0.36 + dx * .7, -0.50, 0.12, .125), (0.36 + dx * 1.2, -0.78 + abs(dx) * .5, 0.10, .10)], 6)
        d = t if isinstance(d, float) else smin(d, t, 0.04)
    return d

# ---------- cánh phải người xem (gốc: khớp vai, xuôi theo -z, mặt ngoài +x) ----------
def feathers(tips, start, r, sx=.5):
    def fn(p):
        d = None
        for x, z in tips:
            t = sweep(p, [(x * sx * .4, 0, start, r * .7), (x * .8, 0, start + (z - start) * .55, r), (x, 0, z, r * .72)], 8, (1, .5, 1))
            d = t if d is None else smin(d, t, 0.025)
        return d
    return fn

wing_tip = feathers([(-0.20, -1.20), (0.02, -1.42), (0.24, -1.38), (0.43, -1.16)], -0.30, 0.18)
wing_mid = feathers([(-0.21, -0.86), (0.02, -1.03), (0.24, -0.99), (0.43, -0.82)], -0.20, 0.185)
def wing_top(p):
    d = ell(p, (0.02, 0, -0.10), (0.24, 0.17, 0.30))
    return smin(d, feathers([(-0.16, -0.54), (0.04, -0.70), (0.25, -0.67), (0.41, -0.53)], -0.05, 0.17)(p), 0.10)

def badge(p):
    """Khiên vàng nhỏ cài khăn, gốc ở giữa khiên."""
    x, z = np.abs(p[..., 0]), p[..., 2]
    d = smax(ell2(x, z, (0, 0.05), (0.17, 0.27)), z - 0.13, 0.05)
    d = smax(d, ell2(x, z, (-0.07, 0.06), (0.24, 0.28)), 0.05)
    return smax(d, np.abs(p[..., 1]) - 0.045, 0.04)

def tail(which):
    P = {
        'b': [(0.0, 0.55, 0.62, .16), (0.80, 0.80, 0.34, .22), (1.42, 0.86, 0.62, .21), (1.72, 0.84, 1.18, .09)],
        'y': [(0.0, 0.55, 0.50, .16), (0.76, 0.72, 0.20, .20), (1.36, 0.78, 0.34, .185), (1.72, 0.76, 0.74, .075)],
        'r': [(0.0, 0.50, 0.40, .16), (0.66, 0.62, 0.12, .17), (1.16, 0.68, 0.16, .15), (1.48, 0.66, 0.40, .06)],
    }[which]
    return lambda p: sweep(p, P, 12, (1, .6, 1))

def zed(p):
    """Chữ z lúc ngủ."""
    d = None
    for a, b in (((-.15, .16), (.15, .16)), ((.15, .16), (-.15, -.16)), ((-.15, -.16), (.15, -.16))):
        t = sweep(p, [(a[0], 0, a[1], .055), (b[0], 0, b[1], .055)], 2); d = t if d is None else smin(d, t, .02)
    return d

def bend(v, inward=0, fwd=0, z0=-.25, L=1.1):
    """Uốn cánh dọc theo -z. inward: cong vào phía -x, fwd: cong ra trước (-y). Góc theo độ."""
    v = v.copy()
    for ax, deg in ((0, inward), (1, fwd)):
        if not deg: continue
        A = np.radians(deg); s = np.maximum(z0 - v[:, 2], 0); t = A * s / L; k = A / L
        cx, cz = (1 - np.cos(t)) / k, np.sin(t) / k; off = v[:, ax].copy(); m = s > 0
        v[m, ax] = (-cx + off * np.cos(t))[m]; v[m, 2] = (z0 - cz - off * np.sin(t))[m]
    return v
