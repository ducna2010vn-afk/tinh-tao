"""Bộ dựng tranh cho CyberSafe: khối 3D nhưng tô như tranh phẳng (màu bệt, một bậc bóng cắt nét), hợp với Ớt 2D.
Chạy bằng Python có gói bpy (xem scripts/3d/README.md). Trục z hướng lên, máy ảnh nhìn từ phía -y."""
import math, os, random, sys, tempfile
import bpy, bmesh
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.environ.get('ART_OUT', os.path.join(ROOT, 'public', 'art'))

# ---------- màu ----------
C = dict(
    white='#fbfaf6', cream='#fff0d2', sand='#ffdf9e', paper='#fffaf0', grey='#c4d0da', slate='#5d7183', ink='#26384a', black='#1c2733',
    red='#f0453a', darkred='#c42f2c', orange='#ff8a1f', gold='#ffbe14', yellow='#ffd23d', green='#46b52e', leaf='#6fcf3f', mint='#7fe0b0',
    teal='#00a892', darkteal='#00796c', sky='#59b7ff', blue='#1f7bff', navy='#1c4fb8', violet='#9255f0', lilac='#c6a4ff', pink='#ff6fae', rose='#ffb3d1',
    brown='#a5663a', wood='#d2935a', soil='#b9774a', skin='#ffc79c', skin2='#e9a877', hair='#3b2a26', hairgrey='#dfe4ea',
)
def lin(h):
    h = C.get(h, h).lstrip('#')
    v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in v] + [1]

NIGHT = False
BARE = False  # True: bỏ đảo, cây, hoa, đèn; chỉ dựng vật chính
_mats = {}
def mat(color, rough=.42, glow=0, night_glow=None, coat=.25):
    """Màu bệt. glow từ .3 trở lên (ban đêm: night_glow) là vật tự sáng, không nhận bóng. rough, coat giữ lại cho lời gọi cũ, không dùng."""
    g = (night_glow if night_glow is not None else glow) if NIGHT else glow
    key = (color, g >= .3)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new(str(key)); N = m.node_tree.nodes; N.clear()
    N.new('ShaderNodeOutputMaterial').name = 'ra'
    for n, kind, c in (('mau', 'ShaderNodeEmission', lin(color)), ('nang', 'ShaderNodeEmission' if g >= .3 else 'ShaderNodeBsdfDiffuse', (1, 1, 1, 1)), ('sang', 'ShaderNodeEmission', (1, 1, 1, 1) if g >= .3 else (0, 0, 0, 1))):
        x = N.new(kind); x.name = n; x.inputs['Color'].default_value = c
    _mats[key] = m
    return m

# ---------- khối ----------
_parent = None
def group(name='g', loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    """with group(...): mọi khối tạo bên trong gắn vào nhóm."""
    class G:
        def __enter__(s):
            global _parent
            e = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(e)
            e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]
            e.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
            e.parent = _parent; s.old = _parent; _parent = e; s.o = e
            return e
        def __exit__(s, *a):
            global _parent
            _parent = s.old
    return G()

def _add(data, m, loc, rot, scale=(1, 1, 1)):
    o = bpy.data.objects.new('o', data); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; o.scale = scale; o.parent = _parent
    if m is not None: o.data.materials.append(m if not isinstance(m, str) else mat(m))
    return o

def _bm(bm, m, loc, rot, bevel=0, seg=5, angle=35, scale=(1, 1, 1)):
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); me.shade_smooth()
    o = _add(me, m, loc, rot, scale)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(angle); b.use_clamp_overlap = True
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.weight = 100
    return o

def box(size, loc=(0, 0, 0), m='white', bevel=.06, rot=(0, 0, 0), taper=1, seg=5):
    """taper: tỉ lệ mặt trên so với mặt dưới."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        t = taper if v.co.z > 0 else 1
        v.co = Vector((v.co.x * size[0] * t, v.co.y * size[1] * t, v.co.z * size[2]))
    return _bm(bm, m, loc, rot, min(bevel, min(size) * .49), seg)

def cyl(r, h, loc=(0, 0, 0), m='white', bevel=.05, rot=(0, 0, 0), r2=None, seg=56):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    return _bm(bm, m, loc, rot, min(bevel, h * .49, max(r, r2 or 0) * .49), 5)

def ball(r, loc=(0, 0, 0), m='white', scale=(1, 1, 1), rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r)
    return _bm(bm, m, loc, rot, scale=scale)

def torus(R, r, loc=(0, 0, 0), m='white', rot=(0, 0, 0), arc=360):
    pts = [(R * math.cos(math.radians(a)), R * math.sin(math.radians(a)), 0) for a in [arc * i / 48 for i in range(49 if arc < 360 else 48)]]
    return tube(pts, r, m, loc, rot, closed=arc >= 360)

def tube(pts, r, m='white', loc=(0, 0, 0), rot=(0, 0, 0), closed=False, smooth=False, radii=None):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 8; cu.use_fill_caps = True; cu.resolution_u = 16
    s = cu.splines.new('NURBS' if smooth else 'POLY'); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        s.points[i].co = (*p, 1); s.points[i].radius = radii[i] if radii else 1
    s.use_cyclic_u = closed
    if smooth: s.use_endpoint_u = True; s.order_u = 4
    o = _add(cu, m, loc, rot)
    if not closed:
        for i, p in ((0, pts[0]), (-1, pts[-1])):
            q = Euler([math.radians(a) for a in rot]).to_matrix() @ Vector(p) + Vector(loc)
            ball(r * (radii[i] if radii else 1), q, m)
    return o

def round_poly(pts, r, n=6):
    """Bo tròn góc đa giác 2D. r: một số hoặc danh sách theo đỉnh."""
    out = []; k = len(pts)
    for i, p in enumerate(pts):
        p = Vector(p); a = Vector(pts[i - 1]); b = Vector(pts[(i + 1) % k]); ri = r[i] if isinstance(r, (list, tuple)) else r
        u, v = (a - p), (b - p); lu, lv = u.length, v.length; u.normalize(); v.normalize()
        ang = math.acos(max(-1, min(1, u.dot(v))))
        if ri <= 0 or ang > math.pi - .02: out.append(tuple(p)); continue
        d = min(ri / math.tan(ang / 2), lu * .48, lv * .48)
        p0, p1 = p + u * d, p + v * d
        for j in range(n + 1):
            t = j / n; out.append(tuple(p0 * (1 - t) ** 2 + p * 2 * t * (1 - t) + p1 * t * t))
    return out

def plate(pts, depth, m='white', loc=(0, 0, 0), rot=(90, 0, 0), bevel=.04, holes=(), res=6):
    """Đùn hình 2D thành khối dày, mép tròn. Mặc định dựng đứng, quay mặt về máy ảnh; loc là tâm khối."""
    cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    cu.extrude = max(depth / 2 - bevel, .0001); cu.bevel_depth = bevel; cu.bevel_resolution = res; cu.offset = -bevel
    for poly in [pts, *holes]:
        s = cu.splines.new('POLY'); s.points.add(len(poly) - 1); s.use_cyclic_u = True
        for i, p in enumerate(poly): s.points[i].co = (p[0], p[1], 0, 1)
    return _add(cu, m, loc, rot)

def blob(balls, m='white', loc=(0, 0, 0), voxel=.045, smooth=10, rot=(0, 0, 0)):
    """Nhiều quả cầu chảy vào nhau: mây, bụi cây, tán lá. balls: [(x, y, z, r)]"""
    bm = bmesh.new()
    for x, y, z, r in balls:
        bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r, matrix=Matrix.Translation((x, y, z)))
    o = _bm(bm, m, loc, rot)
    a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = voxel; a.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = smooth
    return o

def puff(polys, depth, m='white', loc=(0, 0, 0), rot=(90, 0, 0), soft=14, voxel=None):
    """Hình 2D phồng như gối: đùn rồi remesh, hợp với hình có mũi nhọn (sao, lửa, bong bóng có đuôi). polys: một hoặc nhiều đa giác, tự liền khối."""
    if not isinstance(polys[0][0], (tuple, list, Vector)): polys = [polys]
    bm = bmesh.new()
    for p in polys:
        lo = [bm.verts.new((x, y, -depth / 2)) for x, y in p]; hi = [bm.verts.new((x, y, depth / 2)) for x, y in p]; n = len(p)
        bm.faces.new(lo[::-1]); bm.faces.new(hi)
        for i in range(n): bm.faces.new((lo[i], lo[(i + 1) % n], hi[(i + 1) % n], hi[i]))
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    w = max(x for p in polys for x, _ in p) - min(x for p in polys for x, _ in p)
    o = _bm(bm, m, loc, rot)
    a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = voxel or max(w, .2) / 64; a.use_smooth_shade = True
    k = o.modifiers.new('s', 'SMOOTH'); k.factor = .5; k.iterations = soft
    return o

def lathe(profile, m='white', loc=(0, 0, 0), rot=(0, 0, 0), wobble=None, seg=96):
    """Xoay tròn đường viền [(r, z)] quanh trục z. wobble(góc, t) nhân bán kính, t từ 0 tới 1."""
    bm = bmesh.new(); rings = []; n = len(profile)
    for j, (r, z) in enumerate(profile):
        if r < 1e-5: rings.append([bm.verts.new((0, 0, z))]); continue
        ring = []
        for i in range(seg):
            a = math.tau * i / seg; k = wobble(a, j / (n - 1)) if wobble else 1
            dz = 0
            if isinstance(k, tuple): k, dz = k
            ring.append(bm.verts.new((r * k * math.cos(a), r * k * math.sin(a), z + dz)))
        rings.append(ring)
    for A, B in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            if len(A) == 1: f = (A[0], B[i], B[j])
            elif len(B) == 1: f = (A[i], B[0], A[j])
            else: f = (A[i], B[i], B[j], A[j])
            bm.faces.new(f)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _bm(bm, m, loc, rot)

def rr(w, h, r, n=8, cx=0, cy=0):
    """Hình chữ nhật bo góc (2D)."""
    return round_poly([(cx - w / 2, cy - h / 2), (cx + w / 2, cy - h / 2), (cx + w / 2, cy + h / 2), (cx - w / 2, cy + h / 2)], min(r, w * .499, h * .499), n)

def ring2(r, n=64, cx=0, cy=0, sx=1, sy=1):
    return [(cx + r * sx * math.cos(math.tau * i / n), cy + r * sy * math.sin(math.tau * i / n)) for i in range(n)]

def heart2(s=1, n=96):
    """Trái tim 2D, hai chỗ nhọn đã bo để đùn khối không bị gai."""
    p = []
    for i in range(720):
        t = math.tau * i / 720
        p.append(Vector((16 * math.sin(t) ** 3, 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t) + 2)))
    L = sum((p[i] - p[i - 1]).length for i in range(720)); q = []; acc = 0; k = 0
    for i in range(720):
        acc += (p[i] - p[i - 1]).length
        while k < n and acc >= L * k / n: q.append(p[i].copy()); k += 1
    for _ in range(14): q = [(q[i - 1] + q[i] * 2 + q[(i + 1) % len(q)]) / 4 for i in range(len(q))]
    return [(s * .064 * v.x, s * .064 * v.y) for v in q][::-1]

def star2(R, r, k=5, rnd=.12):
    return round_poly([((R if i % 2 == 0 else r) * math.sin(math.pi * i / k), (R if i % 2 == 0 else r) * math.cos(math.pi * i / k)) for i in range(2 * k)][::-1], [rnd if i % 2 else rnd * .5 for i in range(2 * k)])

# ---------- cây, đảo ----------
def tree(loc, h=1, leaf='green', trunk='brown', kind='ball'):
    if BARE: return
    x, y, z = loc
    cyl(.055 * h, .5 * h, (x, y, z + .22 * h), trunk, .02, r2=.045 * h)
    if kind == 'cone':
        for i, (r, zz) in enumerate(((.3, .5), (.24, .72), (.16, .92))): cyl(r * h, .3 * h, (x, y, z + zz * h), leaf, .05, r2=r * h * .42)
    else:
        blob([(0, 0, .62 * h, .27 * h), (.17 * h, -.06 * h, .52 * h, .19 * h), (-.17 * h, .02, .54 * h, .2 * h), (.03 * h, -.1 * h, .84 * h, .19 * h)], leaf, (x, y, z), .035 * max(h, .7), 6)

def bush(loc, s=1, leaf='leaf'):
    if BARE: return
    blob([(0, 0, .09 * s, .15 * s), (.15 * s, .02, .06 * s, .11 * s), (-.14 * s, 0, .07 * s, .12 * s)], leaf, loc, .025, 4)

def flower(loc, col='white', h=.14):
    if BARE: return
    x, y, z = loc
    cyl(.012, h, (x, y, z + h / 2), 'green', .004)
    for i in range(5):
        a = math.tau * i / 5; ball(.032, (x + .036 * math.cos(a), y - .01, z + h + .036 * math.sin(a)), col, (1, .6, 1))
    ball(.024, (x, y - .025, z + h), 'gold')

def coin(loc, r=.16, t=.05, rot=(90, 0, 0), m=None):
    m = m or mat('gold', .28, coat=.6)
    with group('coin', loc, rot):
        cyl(r, t, (0, 0, 0), m, .018)
        torus(r * .78, t * .22, (0, 0, t * .5), m)
        plate(star2(r * .42, r * .2, rnd=.02), t * .5, m, (0, 0, t * .5), (0, 0, 0), .006)

def island(R=1.5, grass='leaf', soil='soil', soil2=None, seed=1, depth=1.35, squash=.86):
    """Đảo bay: thảm cỏ dày chảy nhẹ qua mép, thân đất thót dần."""
    if BARE: return
    rnd = random.Random(seed); ph = [rnd.random() * math.tau for _ in range(6)]
    def edge(a): return 1 + .035 * math.sin(3 * a + ph[0]) + .025 * math.sin(5 * a + ph[1]) + .012 * math.sin(9 * a + ph[2])
    def drip(a): return .5 + .5 * math.sin(11 * a + ph[3] + 1.4 * math.sin(3 * a + ph[4]))
    top = [(0, .0), (.35, .0), (.7, -.005), (.9, -.02), (.97, -.05), (1.0, -.11), (1.0, -.17), (.985, -.22), (.95, -.245), (.86, -.22), (.0, -.2)]
    def wob(a, t):
        k = edge(a) if t > .25 else 1
        return (k * (1.012 if .55 < t < .95 else 1), -.14 * drip(a) if .55 < t < .95 else 0)
    with group('island', scale=(1, squash, 1)):
        lathe([(r * R, z * R / 1.5) for r, z in top], grass, wobble=wob, seg=180)
        prof = [(.88, -.12), (.9, -.26), (.87, -.42), (.78, -.55), (.76, -.66), (.66, -.82), (.5, -.95), (.46, -1.05), (.32, -1.2), (.16, -1.32), (0, -1.36)]
        def rock(a, t): return edge(a) * (1 + (.05 + .1 * t) * math.sin(4 * a + ph[5] + 3 * t) + .05 * math.sin(7 * a + ph[1] - 4 * t))
        lathe([(r * R, z * depth / 1.35 * R / 1.5) for r, z in prof], soil, wobble=rock, seg=180)
    for i in range(3):
        a = rnd.uniform(-2.6, -.5); d = rnd.uniform(.5, .95) * R; s = rnd.uniform(.05, .1)
        ball(s, (d * math.cos(a), d * math.sin(a) * .5, -rnd.uniform(.95, 1.35) * depth / 1.35), soil, (1, 1, .8))

def cloud(loc=(0, 0, 0), s=1, m=None, seed=0):
    r = random.Random(seed)
    b = [(0, 0, .26, .46), (.5, 0, .12, .34), (-.5, 0, .13, .35), (.26, -.1, .46, .3), (-.22, 0, .5, .28), (.9, 0, .0, .21), (-.92, 0, .0, .22), (.68, -.05, .28, .2)]
    blob([(x * s, y * s, z * s, q * s * r.uniform(.92, 1.08)) for x, y, z, q in b], m or mat('white', .6, coat=0), loc, .05 * s, 4)

def person(loc, shirt='blue', skin='skin', hair='hair', style='short', h=1, look=0, legs='navy'):
    """Người đất nặn: thân hạt đậu, đầu tròn, mắt chấm. style: short, bun, long, bald, cap."""
    with group('person', loc, (0, 0, look), h):
        for x in (-.09, .09): cyl(.065, .2, (x, 0, .1), legs, .03); ball(.08, (x, -.03, .04), 'ink', (1, 1.3, .6))
        lathe([(0, .14), (.17, .15), (.225, .22), (.235, .34), (.2, .5), (.13, .62), (.07, .68), (0, .69)], shirt, seg=48)
        for x in (-1, 1): tube([(x * .17, 0, .55), (x * .27, -.03, .42), (x * .24, -.1, .3)], .055, shirt, smooth=True); ball(.06, (x * .235, -.12, .29), skin)
        ball(.235, (0, 0, .88), skin, (1, .95, .96))
        for x in (-.085, .085): ball(.03, (x, -.212, .885), 'black', (1, .5, 1.25)); ball(.04, (x * 1.75, -.18, .815), 'pink', (1, .35, .7))
        tube([(-.045, -.226, .81), (0, -.232, .793), (.045, -.226, .81)], .011, 'darkred', smooth=True)
        if style != 'bald':
            b = [(0, .05, .96, .225), (0, -.06, 1.05, .15), (.13, -.02, 1.02, .12), (-.13, -.02, 1.02, .12)]
            if style == 'bun': b += [(0, .06, 1.2, .1)]
            if style == 'long': b += [(-.19, .06, .84, .1), (.19, .06, .84, .1), (-.18, .08, .7, .09), (.18, .08, .7, .09)]
            blob(b, hair, voxel=.024, smooth=5)
        if style == 'cap': ball(.2, (0, -.02, 1.02), shirt, (1.1, 1.1, .62)); box((.3, .2, .035), (0, -.22, 1.0), shirt, .016)

# ---------- cảnh, đèn, máy ảnh ----------
def reset(night=False):
    global NIGHT, _parent
    NIGHT = night; _parent = None; _mats.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)

def lamp(loc, power=12, color='#ffc56b', r=.08):
    """Đèn nhỏ chỉ sáng ban đêm."""
    if not NIGHT: return
    l = bpy.data.lights.new('p', 'POINT'); l.energy = power; l.color = lin(color)[:3]; l.shadow_soft_size = 0
    o = bpy.data.objects.new('p', l); bpy.context.scene.collection.objects.link(o); o.location = loc; o.parent = _parent; o.visible_camera = False

def lights(shadow=True):
    """Một mặt trời (đêm: mặt trăng) từ trên trái phía trước, bóng cắt nét."""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.node_tree.nodes['Background'].inputs[1].default_value = 0
    l = bpy.data.lights.new('nang', 'SUN'); l.energy = math.pi; l.angle = 0; l.use_shadow = shadow
    o = bpy.data.objects.new('nang', l); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = (-Vector(SUN)).to_track_quat('-Z', 'Y').to_euler()

def camera(width=3.9, center=(0, 0, .25), pitch=20, yaw=0, height=None):
    cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = max(width, height or 0)
    o = bpy.data.objects.new('cam', cam); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o
    p, y = math.radians(pitch), math.radians(yaw); d = 14
    o.location = Vector(center) + Vector((d * math.cos(p) * math.sin(y), -d * math.cos(p) * math.cos(y), d * math.sin(p)))
    o.rotation_euler = (Vector(center) - o.location).to_track_quat('-Z', 'Y').to_euler()

def fit(pitch=12, yaw=0, pad=1.06, bottom=False):
    """Đặt máy ảnh ôm vừa khít mọi vật. Trả về tỉ lệ rộng/cao."""
    camera(1, (0, 0, 0), pitch, yaw); cam = bpy.context.scene.camera; bpy.context.view_layer.update()
    inv = cam.matrix_world.inverted(); dg = bpy.context.evaluated_depsgraph_get(); P = []
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE'):
            e = o.evaluated_get(dg); me = e.to_mesh(); M = inv @ e.matrix_world; P += [M @ v.co for v in me.vertices]; e.to_mesh_clear()
    x0, x1 = min(p.x for p in P), max(p.x for p in P); y0, y1 = min(p.y for p in P), max(p.y for p in P)
    cam.location = cam.matrix_world @ Vector(((x0 + x1) / 2, (y0 + y1) / 2, 0)); cam.data.ortho_scale = max(x1 - x0, y1 - y0) * pad
    if bottom: cam.location += cam.matrix_world.to_3x3() @ Vector((0, (max(x1 - x0, y1 - y0) - (y1 - y0)) / 2, 0))  # vật nằm sát đáy khung vuông
    return (x1 - x0) / (y1 - y0)

def smooth2(pts, it=3):
    """Làm cong đa giác 2D (Chaikin)."""
    for _ in range(it): pts = [q for i in range(len(pts)) for a, b in ((Vector(pts[i]), Vector(pts[(i + 1) % len(pts)])),) for q in (tuple(a * .75 + b * .25), tuple(a * .25 + b * .75))]
    return pts

# Ba lượt vẽ rồi ghép: màu bệt; vùng nắng (cả bóng đổ) cắt thành một bậc; ban đêm thêm quầng đèn vàng cũng cắt nét
SUN = (-.62, -.62, .9)
SHADE = (.80, .83, .94), (.91, .74, .66)  # màu lạnh và trắng ngả xanh, màu ấm ngả nâu cam (vàng không thành ô liu)
MOON = (.60, .63, .84), (.80, .64, .64)  # ánh trăng nhuộm màu lạnh và màu ấm
def _pass(name, w, h, only=None):
    import numpy as np
    from PIL import Image
    s = bpy.context.scene; r = s.render; r.resolution_x = w; r.resolution_y = h; r.resolution_percentage = 100
    for m in _mats.values():
        t = m.node_tree; t.links.new(t.nodes[name].outputs[0], t.nodes['ra'].inputs[0])
    for o in s.objects:
        if o.type == 'LIGHT': o.hide_render = o.data.type != only
    s.view_settings.view_transform = 'Standard' if name == 'mau' else 'Raw'
    tmp = os.path.join(tempfile.gettempdir(), f'art-{os.getpid()}.png'); r.filepath = tmp
    so = os.dup(1); null = os.open(os.devnull, os.O_WRONLY); os.dup2(null, 1)
    try: bpy.ops.render.render(write_still=True)
    finally: os.dup2(so, 1); os.close(null); os.close(so)
    im = np.asarray(Image.open(tmp).convert('RGBA'), dtype=float) / 255; os.remove(tmp)
    return im

def render(path, w, h=None, quality=88):
    import numpy as np
    from PIL import Image, ImageFilter
    h = h or w; K = 2; s = bpy.context.scene; r = s.render
    r.engine = 'CYCLES'; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
    for d in p.devices: d.use = d.type == 'METAL'
    c = s.cycles; c.device = 'GPU'; c.samples = int(os.environ.get('ART_SAMPLES', 24)); c.use_denoising = False; c.max_bounces = 0; c.filter_width = 1.2
    step = lambda v, t: np.clip((v - t) / .05 + .5, 0, 1)[..., None]
    mau = _pass('mau', w * K, h * K); nang = _pass('nang', w * K, h * K, 'SUN')[..., 0]
    rgb = mau[..., :3]; lit = step(nang, .2)
    am = np.clip((rgb[..., :1] - rgb[..., 2:3]) * 1.6, 0, 1); pha = lambda c: np.array(c[0]) * (1 - am) + np.array(c[1]) * am
    if NIGHT:
        glow = _pass('sang', w * K, h * K)[..., :1]
        toi = rgb * pha(MOON) + np.array((.02, .035, .09)); out = toi * lit + toi * (.76, .78, .92) * (1 - lit)
        if any(o.type == 'LIGHT' and o.data.type == 'POINT' for o in s.objects):
            c.samples *= 6  # nhiều đèn cùng lúc thì mỗi mẫu chỉ bắt được một đèn, ít mẫu là mép lấm tấm
            den = np.asarray(Image.fromarray((_pass('nang', w * K, h * K, 'POINT')[..., 0] * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.5))) / 255
            den = step(den, .30); out = out * (1 - den * .72) + rgb * (1, .88, .62) * den * .72
        out = out * (1 - glow) + rgb * glow
    else: out = rgb * lit + rgb * pha(SHADE) * (1 - lit)
    im = Image.fromarray((np.clip(np.dstack([out, mau[..., 3]]), 0, 1) * 255).round().astype('uint8'), 'RGBA').resize((w, h), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=quality, method=6, alpha_quality=95)
    print(os.path.relpath(path, OUT), f'{os.path.getsize(path) / 1024:.0f} KB', flush=True)
