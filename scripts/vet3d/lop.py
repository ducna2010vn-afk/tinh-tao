"""Cắt một mô hình thành từng lớp ảnh rồi gom atlas. Dùng chung cho Ớt, hải tặc và người."""
import bpy, os, json, numpy as np, stage as S
from PIL import Image
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

sprites, info = {}, {}

def clear():
    bpy.data.batch_remove([o for o in bpy.data.objects if o.type in ('MESH', 'EMPTY')] + list(bpy.data.meshes) + list(bpy.data.materials))

def meshes(o):
    return [c for c in ([o] if o.type == 'MESH' else []) + list(o.children_recursive) if c.type == 'MESH']

def shot(name, show, hold=()):
    """show: hiện; hold: khoét chỗ bị che; còn lại ẩn."""
    show, hold = ({m for r in g for m in meshes(r)} for g in (show, hold))
    for o in bpy.data.objects:
        if o.type == 'MESH': o.hide_render = o not in show and o not in hold; o.is_holdout = o not in show
    tmp = f'/tmp/vet3d-{os.getpid()}.png'; S.render(tmp); im = Image.open(tmp).convert('RGBA'); w, h = im.size
    bb = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
    if not bb: print('TRỐNG', name); return
    bb = (max(0, bb[0] - 2) & ~1, max(0, bb[1] - 2) & ~1, min(w, bb[2] + 3) & ~1, min(h, bb[3] + 3) & ~1)
    sprites[name] = (im.crop(bb), bb[:2])

def at(o):
    bpy.context.view_layer.update(); r = bpy.context.scene.render; p = world_to_camera_view(bpy.context.scene, bpy.context.scene.camera, o.matrix_world.translation if hasattr(o, 'matrix_world') else Vector(o))
    return [round(p.x * r.resolution_x, 1), round((1 - p.y) * r.resolution_y, 1)]

def flat(im, keep=24):
    """Rút còn 256 màu: giữ nguyên các màu đặc hay gặp nhất, chỉ gộp các điểm ảnh răng cưa ở mép. Nén không mất nét mà nhẹ hơn 4 lần."""
    a = np.array(im); a[a[..., 3] < 4] = 0; key = a.astype(np.uint32) @ np.array([1 << 24, 1 << 16, 256, 1], np.uint32)
    u, n = np.unique(key, return_counts=True); main = np.isin(key, u[np.argsort(-n)[:keep]])
    q = np.array(Image.fromarray(a).quantize(256 - keep, method=Image.Quantize.FASTOCTREE, dither=0).convert('RGBA')); return Image.fromarray(np.where(main[..., None], a, q).astype(np.uint8))

def pack(out, W=2048, half=None):
    """Xếp các lớp vào một tờ rộng W, ghi <out>.webp (và <half>.webp cỡ nửa). Trả (toạ độ từng lớp, tờ)."""
    x = y = h = 0; pos = {}
    for n in sorted(sprites, key=lambda n: -sprites[n][0].height):
        im = sprites[n][0]
        if x + im.width > W: x, y, h = 0, y + h + 2, 0
        pos[n] = (x, y); x += im.width + 2; h = max(h, im.height)
    H = (y + h + 3) & ~1; sheet = Image.new('RGBA', (W, H))
    for n, p in pos.items(): sheet.paste(sprites[n][0], p)
    flat(sheet).save(f'{out}.webp', lossless=True, method=6)
    if half: flat(sheet.convert('RGBa').resize((W // 2, H // 2), Image.LANCZOS).convert('RGBA')).save(f'{half}.webp', lossless=True, method=6)
    print(os.path.basename(out), W, H, len(pos), [os.path.getsize(f'{f}.webp') // 1024 for f in (out, half) if f], 'KB')
    return {n: [*pos[n], *sprites[n][0].size, *sprites[n][1]] for n in sorted(pos)}, sheet

def dump(file, **k):
    json.dump(k, open(file, 'w'), separators=(',', ':'))
