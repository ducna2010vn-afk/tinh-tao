"""Render từng bộ phận của Ớt rồi gom atlas.
Chạy: <python có bpy> scripts/vet3d/dung.py   (khoảng 3 phút trên máy có GPU)
Ra: app/assets/vet/atlas-640.webp, atlas-320.webp, atlas.json"""
import sys, os, json, math; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy, stage as S
from PIL import Image
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

PX, SMP = int(os.environ.get('PX', 640)), int(os.environ.get('SMP', 96))
OUT = os.path.join(HERE, '../../app/assets/vet'); os.makedirs(OUT, exist_ok=True)
YAW = [-27, -18, -9, 0, 9, 18, 27]
VIEWS = {**{f'y{a}': dict(head=(5, a, 0)) for a in YAW}, 'd': dict(head=(-11, 0, 0))}
JAW = {'s': dict(open=4), 'f': dict(open=0, flat=1)}
JAW_EXTRA = {'y0': {'m': dict(open=14), 'o': dict(open=29), 'u': dict(open=25, flat=1)}, 'y9': {'m': dict(open=14)}, 'y-9': {'m': dict(open=14)}}
LID = {'d': ('sad', (-20, .24)), 'y0': ('det', (18, .17))}
WING = {'rest': dict(wing=(16, 0, 0)), 'out': dict(wing=(56, 8, 0), bendL=(-20, 0), bendR=(-20, 0)), 'up': dict(wing=(121, 0, 0), bendL=(-26, 0), bendR=(-26, 0)),
        'hip': dict(wing=(42, 12, 0), bendL=(82, 24), bendR=(82, 24)), 'chin': dict(wingR=(-10, 84, 20), bendR=(40, 60), head=(5, 9, 0))}
sprites, info = {}, {}

def meshes(o):
    return [c for c in ([o] if o.type == 'MESH' else []) + list(o.children_recursive) if c.type == 'MESH']

def shot(name, show, hold=(), off=()):
    """show: hiện; hold: khoét chỗ bị che; off: bỏ hẳn (không đổ bóng); còn lại chỉ đổ bóng."""
    show, hold, off = ({m for r in g for m in meshes(r)} for g in (show, hold, off))
    for o in bpy.data.objects:
        if o.type != 'MESH': continue
        o.hide_render = o in off and o not in show; o.visible_camera = o in show or o in hold; o.is_holdout = o in hold and o not in show
    S.render('/tmp/vet3d-l.png'); im = Image.open('/tmp/vet3d-l.png').convert('RGBA')
    a = im.getchannel('A').point(lambda v: 255 if v > 3 else 0); bb = a.getbbox()
    if not bb: print('TRỐNG', name); return
    bb = (max(0, bb[0] - 2) & ~1, max(0, bb[1] - 2) & ~1, min(PX, bb[2] + 3) & ~1, min(PX, bb[3] + 3) & ~1)
    sprites[name] = (im.crop(bb), bb[:2])

def slim(R, k=.90):
    """Thu thân lại lúc render cánh: mép cắt của cánh nằm sâu trong thân, cánh xoay không hở."""
    for o in R['trunk']: o.scale = (k, k, 1)

def at(o):
    bpy.context.view_layer.update(); p = world_to_camera_view(bpy.context.scene, bpy.context.scene.camera, o.matrix_world.translation if hasattr(o, 'matrix_world') else Vector(o))
    return [round(p.x * PX, 1), round((1 - p.y) * PX, 1)]

def scene(**k):
    bpy.data.batch_remove([o for o in bpy.data.objects if o.type in ('MESH', 'EMPTY')] + list(bpy.data.meshes) + list(bpy.data.materials))
    R = S.build(.028, **k); R['skull'] = [R['headm'], R['mask'], R['lines']]; R['trunk'] = [R['body'], R['belly'], R['scarf'], R['badge']]
    R['eyes'] = [R['eyeL'], R['eyeR']]; R['brows'] = [R['browL'], R['browR']]; R['wings'] = [R['wingL'], R['wingR']]; return R

S.reset(PX, SMP)
for v, k in VIEWS.items():
    R = scene(**k); live = R['eyes'] + R['brows'] + R['wings']
    for o in R['trunk']: o.location.z -= .30  # đầu và thân lồng nhau: tách ra để cằm không bị đen
    shot(f'head.{v}', R['skull'], off=live + [R['jaw'], R['crestN']])
    for o in R['trunk']: o.location.z += .30
    shot(f'crest.{v}', [R['crestN']], R['skull'], live); shot(f'beak.{v}', [R['beak']], R['skull'], live)
    info[v] = dict(eyeL=at(R['eyeL']), eyeR=at(R['eyeR']), browL=at(R['browL']), browR=at(R['browR']), crest=at(R['calyx']))
    for s in 'LR':
        shot(f'ball{s}.{v}', [R['eye' + s]], R['skull'], R['wings'] + R['brows']); shot(f'brow{s}.{v}', [R['brow' + s]], R['skull'], R['wings'] + R['eyes'])
    if v == 'y0':
        R['head'].location.z += .30; shot('body', R['trunk'], off=R['wings']); R['head'].location.z -= .30; bpy.context.view_layer.update(); shot('feet', [R['feet']], R['trunk']); shot('tail', [R['tailN']], off=R['wings'])
        slim(R)
        for s in 'LR': shot(f'wing{s}.rest', [R['wing' + s]], R['trunk'], [R['head']])
        slim(R, 1); info['neck'] = at((0, 0, 1.78)); info['foot'] = at((0, -.3, 0)); info['hip'] = at((0.25, .5, .5)); info['L'] = at(R['wingL']); info['R'] = at(R['wingR'])
        a, b = at((0, 0, 2)), at((1, 0, 2)); info['unit'] = round(b[0] - a[0], 1)
    for m in ('shut', 'happy'):
        if m == 'happy' and v in ('d', 'y27', 'y-27'): continue
        R = scene(eye=m, **k)
        for s in 'LR': shot(f'{m}{s}.{v}', [R['eye' + s]], R['skull'], R['wings'] + R['brows'])
    for j, jk in {**JAW, **JAW_EXTRA.get(v, {})}.items():
        R = scene(**k, **jk); shot(f'jaw.{v}.{j}', [R['jaw']], R['skull'], R['eyes'] + R['brows'] + R['wings'])
    if v in LID:
        n, l = LID[v]; R = scene(lid=l, **k)
        for s in 'LR': shot(f'lid{s}.{n}', [R['lid' + s]], R['skull'], R['wings'] + R['brows'])
for w, k in WING.items():
    if w == 'rest': continue
    R = scene(**k); slim(R)
    for s in ('R' if w == 'chin' else 'LR'): shot(f'wing{s}.{w}', [R['wing' + s]], [] if w == 'chin' else R['trunk'], [R['head']])

scene(); S._cache.pop('zed', None); z = S.part('zed', S.M.zed, (-.3, -.12, -.3), (.3, .12, .3), S.mat('zed', S.lin('#6aa8ff'), rough=.4, sss=.1), None, (0, -1, 2), step=.012); shot('zed', [z], off=[o for o in bpy.data.objects if o.type == 'MESH' and o is not z])

# ---------- đóng atlas ----------
W = 2048; x = y = h = 0; pos = {}
for n in sorted(sprites, key=lambda n: -sprites[n][0].height):
    im = sprites[n][0]
    if x + im.width > W: x, y, h = 0, y + h + 2, 0
    pos[n] = (x, y); x += im.width + 2; h = max(h, im.height)
H = (y + h + 3) & ~1; sheet = Image.new('RGBA', (W, H))
for n, p in pos.items(): sheet.paste(sprites[n][0], p)
sheet.save(f'{OUT}/atlas-640.webp', quality=82, method=6, alpha_quality=70)
sheet.convert('RGBa').resize((W // 2, H // 2), Image.LANCZOS).convert('RGBA').save(f'{OUT}/atlas-320.webp', quality=82, method=6, alpha_quality=70)
json.dump(dict(px=PX, info=info, sprites={n: [*pos[n], *sprites[n][0].size, *sprites[n][1]] for n in sorted(pos)}), open(f'{OUT}/atlas.json', 'w'), separators=(',', ':'))
sheet.save('/tmp/vet3d-atlas.png'); print('atlas', W, H, len(pos), [os.path.getsize(f'{OUT}/atlas-{s}.webp') // 1024 for s in (640, 320)], 'KB')
