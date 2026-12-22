"""Dựng khối bằng hàm khoảng cách (SDF): gộp mềm các khối tròn rồi lấy bề mặt."""
import numpy as np
from skimage.measure import marching_cubes

V = lambda *a: np.array(a, dtype=np.float32)

def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)

def smax(a, b, k):
    return -smin(-a, -b, k)

def ell(p, c, r):
    q = p - V(*c); r = V(*r)
    k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1) + 1e-6
    return k0 * (k0 - 1) / k1

def ell2(u, v, c, r, deg=0):
    a = np.radians(deg); u, v = u - c[0], v - c[1]
    u, v = u * np.cos(a) + v * np.sin(a), -u * np.sin(a) + v * np.cos(a)
    k0 = np.hypot(u / r[0], v / r[1]); k1 = np.hypot(u / r[0] ** 2, v / r[1] ** 2) + 1e-6
    return k0 * (k0 - 1) / k1

def curve(pts, n=14):
    """Catmull-Rom qua các điểm (x, y, z, bán kính)."""
    P = np.array(pts, dtype=float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            a, b, c, d = P[i - 1:i + 3]
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-2])
    return np.array(out, dtype=np.float32)

def sweep(p, pts, n=14, flat=(1, 1, 1)):
    """Ống thon theo đường cong. flat: ép dẹt theo trục (0,5 là mỏng một nửa)."""
    f = V(*flat); c = curve(pts, n); q = p / f; a = c[:, :3] / f; r = np.maximum(c[:, 3], 0.004)
    best = np.full(p.shape[:-1], 1e9, dtype=np.float32)
    for i in range(len(c) - 1):
        ab = a[i + 1] - a[i]; t = np.clip(((q - a[i]) @ ab) / (ab @ ab + 1e-9), 0, 1)
        best = np.minimum(best, np.linalg.norm(q - a[i] - t[..., None] * ab, axis=-1) - (r[i] + (r[i + 1] - r[i]) * t))
    return best * f.min()

def mesh(fn, lo, hi, step=0.025, color=None):
    """fn(p) -> khoảng cách. color(p) -> rgb tuyến tính theo đỉnh. Trả (đỉnh, mặt, màu)."""
    ax = [np.arange(a, b + step, step, dtype=np.float32) for a, b in zip(lo, hi)]
    d = np.concatenate([fn(np.stack(np.meshgrid(ax[0][i:i + 24], ax[1], ax[2], indexing='ij'), -1)) for i in range(0, len(ax[0]), 24)])
    v, f, _, _ = marching_cubes(d, 0, spacing=(step,) * 3)
    v = v + V(*lo)
    return v, f[:, ::-1], None if color is None else color(v.astype(np.float32))

def lin(h):
    c = np.array([int(h.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

def mix(a, b, t):
    return a + (b - a) * np.clip(t, 0, 1)[..., None]

def step01(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)
