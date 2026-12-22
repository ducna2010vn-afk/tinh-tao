"""Khối và cách tô cho bộ icon, đồ thưởng, huy hiệu (asset.py). Dùng lại hình khối của kit.py, đổi cách tô:
mỗi màu có bậc tối riêng, kim loại thêm một bậc sáng, mọi bậc cắt nét. Máy ảnh nhìn từ -y; y dương trong các hàm ở đây là lại gần mắt."""
import colorsys, functools, os, re, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import kit
from kit import *
from shapely.geometry import Polygon
from shapely.ops import unary_union

FONT = os.path.join(ROOT, '.cache/font/MPLUSRounded1c-Black.ttf')  # OFL, tải theo README
# tên: (màu, bậc tối, bậc sáng hoặc None). Đỏ, vàng, xanh lấy đúng của Ớt
P = dict(
    do=('#ee2f25', '#b8171c', None), vang=('#ffc21a', '#f08f0a', None), xanh=('#149cf2', '#0b6fd0', None), lam=('#1b62e6', '#1243ad', None), cham=('#17328c', '#0f2269', None),
    luc=('#35b233', '#1c8a3a', None), ngoc=('#07b59b', '#048578', None), tim=('#8b4df0', '#6229c4', None), hong=('#ff6aa8', '#dc3d86', None), cam=('#ff8420', '#dd5a0c', None),
    kem=('#fff3dc', '#f3cf9c', None), trang=('#ffffff', '#cfdcf2', None), giay=('#fffaf0', '#e2d9ea', None), xam=('#c6d3df', '#97a9bd', None), da=('#5f7690', '#435871', None), muc=('#22304f', '#141d36', None),
    go=('#c37a3c', '#955226', None), gosam=('#8c4f2a', '#683518', None), trongsuot=('#c9ecff', '#97d2fb', None),
    kvang=('#ffc21a', '#ee8d08', '#ffe684'), kbac=('#cfdceb', '#93a8c6', '#ffffff'), kdong=('#e58a4a', '#b4552a', '#ffc592'), kthep=('#7f97b5', '#56708f', '#b9cde2'), kden=('#33446b', '#202e50', '#5a71a3'),
)
XAM = None  # hàm đổi màu cho bản khóa
def _rgb(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def _hex(c): return '#' + ''.join(f'{round(max(0, min(1, v)) * 255):02x}' for v in c)
def _toi(h):
    r, g, b = _rgb(h); k = max(0, min(1, (r - b) * 1.6)); return _hex([v * (a * (1 - k) + c * k) for v, a, c in zip((r, g, b), *SHADE)])
def son(c, toi=None, sang=None, phat=False):
    """Vật liệu. c: tên trong P, tên màu của kit hoặc mã hex. phat: tự sáng, không nhận bóng."""
    if c in P: b, t, s = P[c]
    else: b = C.get(c, c); t = s = None
    t = toi or t or _toi(b); s = sang or s
    if XAM: b, t, s = XAM(b), XAM(t), s and XAM(s)
    k = (b, t, s, phat)
    if k in kit._mats: return kit._mats[k]
    m = bpy.data.materials.new(str(k)); N = m.node_tree.nodes; N.clear(); N.new('ShaderNodeOutputMaterial').name = 'ra'
    for n, kind, v in (('mau', 'ShaderNodeEmission', lin(b)), ('toi', 'ShaderNodeEmission', lin(t)), ('chop', 'ShaderNodeEmission', lin(s or b)), ('nang', 'ShaderNodeEmission' if phat else 'ShaderNodeBsdfDiffuse', (.5,) * 3 + (1,) if phat else (1, 1, 1, 1)), ('sang', 'ShaderNodeEmission', (1, 1, 1, 1) if phat else (0, 0, 0, 1))):
        x = N.new(kind); x.name = n; x.inputs['Color'].default_value = v
    kit._mats[k] = m
    return m
kit.mat = lambda color, *a, glow=0, **k: son(color, phat=glow >= .3)
mat = kit.mat

# ---------- hình 2D ----------
def svg(d, s=.01, cx=100, cy=100, n=10):
    """Đường SVG thành đa giác (M L H V C Q Z, hoa hoặc thường); gốc tại (cx, cy), trục y lật lên. Trả về danh sách đa giác."""
    tok = re.findall(r'[MLHVCQZmlhvcqz]|-?\d*\.?\d+', d); out = []; cur = []; p = (0, 0); i = 0; c = ''
    def num(k):
        nonlocal i
        v = [float(t) for t in tok[i:i + k]]; i += k; return v
    while i < len(tok):
        if tok[i].isalpha(): c = tok[i]; i += 1
        if c in 'Zz':
            if cur: out.append(cur); cur = []
            continue
        ox, oy = p if c.islower() else (0, 0); u = c.upper()
        if u == 'M':
            if cur: out.append(cur)
            x, y = num(2); p = (x + ox, y + oy); cur = [p]; c = 'l' if c == 'm' else 'L'
        elif u == 'L': x, y = num(2); p = (x + ox, y + oy); cur.append(p)
        elif u == 'H': p = (num(1)[0] + ox, p[1]); cur.append(p)
        elif u == 'V': p = (p[0], num(1)[0] + oy); cur.append(p)
        else:
            v = num(6 if u == 'C' else 4); q = [p] + [(v[j] + ox, v[j + 1] + oy) for j in range(0, len(v), 2)]
            for t in (k / n for k in range(1, n + 1)):
                b = q
                while len(b) > 1: b = [(a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t) for a, e in zip(b, b[1:])]
                cur.append(b[0])
            p = q[-1]
    if cur: out.append(cur)
    r = []
    for poly in out:
        q = [((x - cx) * s, (cy - y) * s) for x, y in poly]; q = [a for a, b in zip(q, q[1:] + q[:1]) if math.dist(a, b) > 1e-4]
        r.append(ccw(q))
    return r
def ccw(p): return p if sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) > 0 else p[::-1]
def inset(p, k, nhon=False):
    """Thu đa giác vào k (âm là nở ra). nhon: giữ góc nhọn."""
    g = Polygon(p).buffer(0).buffer(-k, join_style='mitre' if nhon else 'round', quad_segs=12); return lon(g)
def lon(g):
    """Lấy mảng to nhất của một hình shapely."""
    g = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') else g; return ccw(list(g.simplify(.0015).exterior.coords)[:-1])
def tron(p, r):
    """Bo tròn mọi góc của đa giác, giữ nguyên cỡ."""
    return lon(Polygon(p).buffer(0).buffer(-r, quad_segs=10).buffer(2 * r, quad_segs=10).buffer(-r, quad_segs=10))
def gop(*ps): return lon(unary_union([Polygon(p).buffer(0) for p in ps]))
def giao(a, b):
    """Phần chung của a và b, trả về danh sách đa giác."""
    g = Polygon(a).buffer(0).intersection(Polygon(b).buffer(0)); return [ccw(list(q.simplify(.0015).exterior.coords)[:-1]) for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 1e-4]
def tru(a, *bs):
    g = Polygon(a).buffer(0)
    for b in bs: g = g.difference(Polygon(b).buffer(0))
    return [ccw(list(q.simplify(.0015).exterior.coords)[:-1]) for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 1e-4]
def cat(p, f): return [f(x, y) for x, y in p]
def lat(p): return [(-x, y) for x, y in p][::-1]
def doi(p, x=0, y=0, s=1, a=0):
    """Xoay a độ, phóng s, dời (x, y)."""
    c, n = math.cos(math.radians(a)), math.sin(math.radians(a)); return [(x + s * (u * c - v * n), y + s * (u * n + v * c)) for u, v in p]
def long(L, W, cong=0, nhon=.5, n=22):
    """Lông vũ: gốc ở (0, 0), ngọn hướng lên +y. cong: độ uốn. nhon: 0 tròn đầu, 1 nhọn."""
    R = []; T = [i / n * .62 for i in range(n)] + [.62 + .38 * math.sin(math.pi / 2 * i / n) for i in range(n + 1)]
    for t in T:
        w = W * min(1, (t / .55) ** .55 * .75 + .25) * (math.sqrt(max(0, 1 - ((t - .62) / .38) ** 2)) if t > .62 else 1) ** (1 + nhon * .5)
        a = math.radians(cong) * t; x = (L / math.radians(cong)) * (1 - math.cos(a)) if cong else 0; y = (L / math.radians(cong)) * math.sin(a) if cong else L * t
        R.append((x, y, math.cos(a), -math.sin(a), w))
    return ccw([(x + c * w, y + s * w) for x, y, c, s, w in R] + [(x - c * w, y - s * w) for x, y, c, s, w in R[:-1]][::-1])

# ---------- khối dựng đứng, mặt quay ra trước ----------
def tam(p, m, y=0, d=.12, b=.03, x=0, z=0, holes=(), res=4, rot=0):
    """Tấm dày d, mặt trước nằm ở độ sâu y. res=0: vát phẳng, cho cạnh kim loại hai sắc."""
    return plate([tuple(q) for q in p], d, m if not isinstance(m, str) else son(m), (x, -(y - d / 2), z), (90, -rot, 0), min(b, d * .49), holes, res)
def vien(p, m, k, y=0, d=.12, b=.03, res=4, **kw):
    """Viền: tấm p khoét lỗ, bề rộng k."""
    return tam(p, m, y, d, b, holes=[inset(p, k)[::-1]], res=res, **kw)
def day(pts, r, m, y=0, **k): return tube([(a, -y, b) for a, b in pts], r, m if not isinstance(m, str) else son(m), **k)
def bi(r, m, x=0, z=0, y=0, s=(1, 1, 1)): return ball(r, (x, -y, z), m if not isinstance(m, str) else son(m), s)
class im_bong:
    """with im_bong(): mọi vật tạo bên trong không đổ bóng."""
    def __enter__(s): s.cu = set(bpy.context.scene.objects)
    def __exit__(s, *a): khong_bong(*[o for o in bpy.context.scene.objects if o not in s.cu], None)
def khong_bong(*os):
    """Vật nhỏ không đổ bóng lên nền, tránh đốm bóng lạ."""
    for o in os:
        if o: o.visible_shadow = False
    return os[0]
@functools.lru_cache
def _font(path): return path
def chu(t, h, m, y=0, x=0, z=0, d=.12, b=.03, dam=0, rot=0, gian=1, res=3):
    """Chữ M PLUS Rounded Black, h: chiều cao chữ hoa. dam: nở thêm nét."""
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = t; cu.font = next((f for f in bpy.data.fonts if f.filepath == FONT), None) or bpy.data.fonts.load(FONT)
    cu.size = h / .74; cu.align_x = 'CENTER'; cu.align_y = 'BOTTOM_BASELINE'; cu.space_character = gian; cu.extrude = max(d / 2 - b, .0001); cu.bevel_depth = b; cu.bevel_resolution = res; cu.offset = dam - b * .5; cu.resolution_u = 16
    return _add(cu, m if not isinstance(m, str) else son(m), (x, -(y - d / 2), z - h / 2), (90, -rot, 0))
_add = kit._add

# ---------- vẽ ----------
def khung(w, cx=0, cz=0, pitch=8, yaw=0): camera(w, (cx, 0, cz), pitch, yaw)
def vua(pitch=8, yaw=0, pad=1.04):
    """Máy ảnh ôm vừa khít. Trả về rộng/cao."""
    for o in list(bpy.context.scene.objects):
        if o.type == 'FONT':  # kit.fit chỉ đo lưới và đường cong
            me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(n); n.parent = o.parent; n.matrix_local = o.matrix_local; bpy.data.objects.remove(o)
    return fit(pitch, yaw, pad)
def vua_khung(w, h, pitch=8, yaw=0, neo=-1):
    """Ôm vừa khít trong khung w×h. neo: -1 vật nằm sát đáy, 1 sát đỉnh, 0 ở giữa."""
    r = vua(pitch, yaw); o = bpy.context.scene.camera; cam = o.data; W = cam.ortho_scale / 1.04; bw, bh = (W, W / r) if r > 1 else (W * r, W)
    s = max(bw / w, bh / h) * 1.015; cam.ortho_scale = s * max(w, h); o.location += o.matrix_world.to_3x3() @ Vector((0, -neo * (s * h - bh) / 2 * .98, 0))
def ve(path, w, h=None, quality=90, K=2, bong=True, sang=.86, canh=0):
    """Vẽ một hình. sang: ngưỡng bậc sáng của kim loại. canh: số bậc xoay màu (không dùng)."""
    import numpy as np
    from PIL import Image
    h = h or w; lights(bong); s = bpy.context.scene; r = s.render
    r.engine = 'CYCLES'; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    c = s.cycles; c.device = 'GPU'; c.samples = int(os.environ.get('ART_SAMPLES', 24)); c.use_denoising = False; c.max_bounces = 0; c.filter_width = 1.2
    def lop(n, only=None):
        for m in kit._mats.values(): t = m.node_tree; t.links.new(t.nodes[n].outputs[0], t.nodes['ra'].inputs[0])
        for o in s.objects:
            if o.type == 'LIGHT': o.hide_render = o.data.type != (only or 'SUN')
        s.view_settings.view_transform = 'Raw' if n in ('nang', 'sang') else 'Standard'
        r.resolution_x, r.resolution_y, r.resolution_percentage = w * K, h * K, 100; tmp = os.path.join(tempfile.gettempdir(), f've-{os.getpid()}.png'); r.filepath = tmp
        so = os.dup(1); null = os.open(os.devnull, os.O_WRONLY); os.dup2(null, 1)
        try: bpy.ops.render.render(write_still=True)
        finally: os.dup2(so, 1); os.close(null); os.close(so)
        a = np.asarray(Image.open(tmp).convert('RGBA'), dtype=float) / 255; os.remove(tmp); return a
    step = lambda v, t: np.clip((v - t) / .05 + .5, 0, 1)[..., None]
    mau, toi, chop, nang = lop('mau'), lop('toi'), lop('chop'), lop('nang')[..., 0]
    lit, hi = step(nang, .2), step(nang, sang)
    out = toi[..., :3] * (1 - lit) + (mau[..., :3] * (1 - hi) + chop[..., :3] * hi) * lit
    if kit.NIGHT:  # nhuộm trăng, quầng đèn cắt hai bậc, vật tự sáng giữ nguyên màu; cùng công thức với kit.render
        goc = out; am = np.clip((goc[..., :1] - goc[..., 2:3]) * 1.6, 0, 1); out = goc * (np.array(kit.MOON[0]) * (1 - am) + np.array(kit.MOON[1]) * am) + np.array((.02, .035, .09))
        if any(o.type == 'LIGHT' and o.data.type == 'POINT' for o in s.objects):
            c.samples *= 6; d = lop('nang', 'POINT')[..., 0]
            for t, k in ((.12, .38), (.42, .62)): m = step(d, t) * k; out = out * (1 - m) + mau[..., :3] * (1, .9, .68) * m
        g = lop('sang')[..., :1]; out = out * (1 - g) + goc * g
    im = Image.fromarray((np.clip(np.dstack([out, mau[..., 3]]), 0, 1) * 255).round().astype('uint8'), 'RGBA').resize((w, h), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=quality, method=6, alpha_quality=95)
    print(os.path.relpath(path, kit.OUT), f'{os.path.getsize(path) / 1024:.0f} KB', flush=True)
    return im
