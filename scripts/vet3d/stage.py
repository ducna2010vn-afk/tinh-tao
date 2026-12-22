"""Cảnh Blender: đèn, máy ảnh, vật liệu, dựng Ớt thành cây khớp."""
import bpy, math, numpy as np
from mathutils import Vector
import model as M
from sdf import mesh, lin

LIGHT = (-.42, -.62, .66)  # hướng sáng: trên, trái, phía trước
CUT = -.02  # mặt nào quay khỏi hướng sáng quá mức này thì vào mảng tối

def reset(px=640, samples=48):
    """Tô phẳng: mọi vật liệu tự phát đúng màu của nó, không đèn, không bóng loáng, không khử nhiễu."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_adaptive_sampling = False; s.cycles.use_denoising = False; s.cycles.max_bounces = 0
    try:
        pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
        for d in pr.devices: d.use = d.type == 'METAL'
        s.cycles.device = 'GPU'
    except Exception as e: print('CPU', e)
    s.render.film_transparent = True; s.render.resolution_x = s.render.resolution_y = px
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.render.use_persistent_data = True
    c = bpy.data.cameras.new('cam'); c.lens = 120; cam = bpy.data.objects.new('cam', c); s.collection.objects.link(cam); s.camera = cam
    aim(cam); return s

def aim(cam, target=(0, 0, 2.20), dist=17.4, pitch=7):
    a = math.radians(pitch); t = Vector(target)
    cam.location = t + Vector((0, -dist * math.cos(a), dist * math.sin(a))); cam.rotation_euler = (t - cam.location).to_track_quat('-Z', 'Y').to_euler()

def mat(name, rgb=None, shade=(.62, .52, .60)):
    """Màu đặc (rgb None: lấy màu theo đỉnh). shade: nhân vào màu ở mảng khuất sáng, mép sắc; None là không có mảng tối."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear()
    out, em = N.new('ShaderNodeOutputMaterial'), N.new('ShaderNodeEmission'); L.new(em.outputs[0], out.inputs[0])
    if rgb is None: c = N.new('ShaderNodeVertexColor'); c.layer_name = 'Col'
    else: c = N.new('ShaderNodeRGB'); c.outputs[0].default_value = (*rgb, 1)
    if shade is None: L.new(c.outputs[0], em.inputs[0]); return m
    g = N.new('ShaderNodeAttribute'); g.attribute_name = 'huong'; w = N.new('ShaderNodeVectorTransform'); w.vector_type = 'NORMAL'; w.convert_from, w.convert_to = 'OBJECT', 'WORLD'; L.new(g.outputs['Vector'], w.inputs[0]); d = N.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; d.inputs[1].default_value = Vector(LIGHT).normalized(); L.new(w.outputs[0], d.inputs[0])
    t = N.new('ShaderNodeMath'); t.operation = 'LESS_THAN'; t.inputs[1].default_value = CUT; L.new(d.outputs['Value'], t.inputs[0])
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; L.new(t.outputs[0], x.inputs['Factor']); L.new(c.outputs[0], x.inputs[6]); x.inputs[7].default_value = (*shade, 1); L.new(x.outputs[2], em.inputs[0])
    return m

def slope(fn, v, e=.07):
    """Hướng mặt lấy từ chính hàm khoảng cách, đo rộng tay để bỏ qua gợn nhỏ."""
    n = np.stack([fn(v + d) - fn(v - d) for d in np.eye(3, dtype=np.float32) * e], -1); return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)

_cache = {}
def part(name, fn, lo, hi, material, parent=None, loc=(0, 0, 0), step=0.025, color=None, warp=None):
    if name not in _cache: v, f, c = mesh(fn, lo, hi, step, color); _cache[name] = v, f, c, slope(fn, v.astype(np.float32))
    v, f, c, n = _cache[name]
    if warp: w = warp(v); n = warp(v + n * .01) - w; v = w
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(f))
    me.attributes.new('huong', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', n.astype(np.float32).ravel())
    if c is not None:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.hstack([c, np.ones((len(c), 1))]).astype(np.float32).ravel())
    me.materials.append(material); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.parent = parent; return o

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o); o.location = loc; o.parent = parent; return o

def build(step=0.03, **k):
    """k: head, wing/wingL/wingR, bendL/bendR, open, flat (mỏ không cười), eye (open/happy/shut), lid. Góc ở pose()."""
    skin = red = mat('red', M.RED); cream = mat('cream', M.CREAM, None); beakm = mat('beak', M.HORN); jawm = mat('jaw', M.JAW)
    dark = mat('gape', M.DARK, None); tong = mat('tongue', lin('#ff7d86'), None); eyem = mat('eye', M.EYE, None); white = mat('glint', (1, 1, 1), None)
    chili = mat('chili', M.RED); green = mat('green', M.GREEN, None); deep = mat('deep', lin('#a3161f'), None); lidm = mat('lid', lin('#c81f1c'), None)
    yel = mat('yel', M.YELLOW, None); blue = mat('blue', M.BLUE, None); toe = mat('toe', M.TOE, None); cloth = mat('cloth', lin('#1558d6'), None); wred = mat('wred', M.RED, None); gold = mat('gold', M.YELLOW, None); bel = mat('belly', lin('#ffcf66'), None)
    R = {}; r = R['root'] = empty('root'); R['bodyN'] = empty('bodyN', parent=r)
    R['body'] = part('body', M.body, (-1.1, -1, -.05), (1.1, 1, 2.3), skin, R['bodyN'], step=step)
    R['belly'] = part('belly', M.belly, (-.8, -1, .1), (.8, 0, 1.6), bel, R['bodyN'], step=step)
    R['feet'] = part('feet', M.feet, (-.9, -1.05, -.05), (.9, .1, .4), toe, r, step=step * .8)
    R['scarf'] = part('scarf', M.scarf, (-1, -1.1, .7), (1, 1, 2.1), cloth, R['bodyN'], step=step * .8)
    R['badge'] = part('badge', M.badge, (-.3, -.1, -.3), (.3, .1, .3), gold, R['bodyN'], (0, M.surf_y(M.scarf, 0, 1.40) - .02, 1.40), step=.012); R['badge'].rotation_euler = (-.30, 0, 0)
    R['tailN'] = empty('tailN', (0, 0, 0), R['bodyN'])
    for q, m in (('b', blue), ('y', yel), ('r', red)): R['tail' + q] = part('tail' + q, M.tail(q), (-.3, .2, -.15), (2, 1.3, 1.5), m, R['tailN'], step=step)
    for side, sx in (('R', 1), ('L', -1)):
        n = R['wing' + side] = empty('wing' + side, (sx * .60, -.06, 1.60), R['bodyN']); n.scale = (sx, 1, 1)
        w = (lambda b: (lambda v: M.bend(v, *b)))(k.get('bend' + side, (8, 0)))
        part('wtip', M.wing_tip, (-.6, -.3, -1.75), (.75, .3, .1), blue, n, step=step, warp=w)
        part('wmid', M.wing_mid, (-.6, -.3, -1.35), (.75, .3, .2), yel, n, step=step, warp=lambda v, w=w: w(v * (1.03, 1.35, 1) - (0, .025, 0)))
        part('wtop', M.wing_top, (-.6, -.4, -1), (.75, .4, .45), wred, n, step=step, warp=lambda v, w=w: w(v * (1.05, 1.6, 1) - (0, .04, 0)))
    h = R['head'] = empty('head', (0, -.04, 2.62), R['bodyN'])
    R['headm'] = part('headm', M.head, (-1.6, -1.3, -1.3), (1.6, 1.3, 1.3), skin, h, step=step)
    R['mask'] = part('mask', M.mask, (-1.3, -1.3, -.9), (1.3, 0, .8), cream, h, step=step * .8)
    R['lines'] = part('lines', M.cheek_lines, (-1.1, -1.2, -.7), (1.1, 0, -.1), red, h, step=.014)
    R['beak'] = part('beak', M.beak, (-.5, -1.7, -1), (.5, -.3, .3), beakm, h, step=step * .7)
    j = R['jaw'] = empty('jaw', (0, -.72, -.45), h)
    part('jawf' if k.get('flat') else 'jawm', M.jaw_flat if k.get('flat') else M.jaw, (-.7, -.85, -.55), (.7, .4, .35), jawm, j, step=step * .6); part('gape', M.gape, (-.4, -.6, -.35), (.4, .2, .15), dark, j, step=step * .6); part('tongue', M.tongue, (-.3, -.7, -.3), (.3, .1, .1), tong, j, step=step * .6)
    R['crestN'] = empty('crestN', (0, 0, .80), h)
    for q in 'clr': R['crest' + q] = part('crest' + q, M.crest(q), (-1.2, -.5, .4), (1.2, .5, 2.1), chili if q == 'c' else red, R['crestN'], (0, 0, -.75), step=step)
    R['calyx'] = part('calyx', M.calyx, (-.8, -.8, .7), (.8, .8, 1.35), green, R['crestN'], (0, 0, -.75), step=step * .7)
    from sdf import ell
    for side, sx in (('R', 1), ('L', -1)):
        y = M.surf_y(M.mask, sx * EYE[0], EYE[1]); mode = k.get('eye', 'open')
        e = R['eye' + side] = empty('eye' + side, (sx * EYE[0], y - .015, EYE[1]), h); e.rotation_euler = (0, 0, sx * .30)
        if mode in ('happy', 'shut'):
            part(mode, M.arc if mode == 'happy' else M.shut, (-.35, -.2, -.25), (.35, .15, .3), eyem, e, (0, -.02, 0), step=step * .4)
        else:
            b = R['ball' + side] = empty('ball' + side, parent=e)
            part('eyeb', lambda p: ell(p, (0, 0, 0), M.EYE_R), (-.32, -.2, -.38), (.32, .2, .38), eyem, b, step=step * .5)
            for nm, c, rr in (('g1', (-.085, -.088, .135), .10),):
                part(nm, lambda p, rr=rr: ell(p, (0, 0, 0), (rr, rr * .4, rr)), (-.12,) * 3, (.12,) * 3, white, b, c, step=.012)
            if k.get('lid'):
                roll, drop = k['lid']; lo = empty('lid' + side, parent=e); lo.scale = (sx, 1, 1); R['lid' + side] = lo
                part(f'lid{roll},{drop}', M.lid(roll, drop), (-.45, -.25, -.5), (.45, .25, .5), lidm, lo, step=step * .5)
        yb = M.surf_y(M.head, sx * .54, .68); b = R['brow' + side] = empty('brow' + side, (sx * .54, yb - .04, .68), h); b.scale = (sx, 1, 1)
        b.rotation_euler = (.25, math.radians(8) * sx, sx * .20)
        part('browm', M.brow, (-.4, -.2, -.2), (.4, .2, .25), deep, b, step=step * .5)
    pose(R, **k); return R

EYE = (.55, -.04)

def pose(R, **k):
    """Góc tính bằng độ. head=(ngửa, quay phải, nghiêng phải); wingL/wingR=(dang ra, đưa trước, xoay)."""
    d = math.radians
    hd = k.get('head', (4, 0, 0)); R['head'].rotation_euler = (d(-hd[0]), d(hd[2]), d(hd[1]))
    for s, sx in (('L', -1), ('R', 1)):
        a = k.get('wing' + s, k.get('wing', (16, 0, 0))); R['wing' + s].rotation_euler = (d(-a[1]), d(-a[0] * sx), d(a[2] * sx))
    R['jaw'].rotation_euler = (d(k.get('open', 4)), 0, 0)

def render(path):
    s = bpy.context.scene; s.render.filepath = path; bpy.ops.render.render(write_still=True)
