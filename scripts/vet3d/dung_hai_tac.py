"""Render vẹt cướp biển và con tàu thành một atlas.
Chạy: <python có bpy> scripts/vet3d/dung_hai_tac.py   (khoảng 1 phút trên máy có GPU)
Ra: app/assets/hai-tac.webp, hai-tac.json. Lớp tàu tên tau.*, toạ độ theo khung info.tau.khung."""
import dung as D, hai_tac as H, stage as S, bpy, os
from lop import *

def scene(**k):
    clear(); R = H.pirate(**k); R['skull'] = [R['headm'], R['mask'], *R['lines']]; R['trunk'] = [R['body'], R['belly'], R['scarf']]; return R

D.bird(scene); clear(); hat = dict(info)
W, HT = 1260, 960; r = bpy.context.scene.render; r.resolution_x, r.resolution_y = W, HT; S.aim(bpy.context.scene.camera, (-.42, 0, 2.42), 24.6, 4)
T = H.ship()
for n in ('back', 'sail', 'front'): shot(f'tau.{n}', [T[n]])
a, b = at((0, 0, 1)), at((1, 0, 1))
hat['tau'] = dict(khung=[W, HT], dung=at((-1.28, 0, 1.02)), don=round(b[0] - a[0], 1), nuoc=at((0, -1, .12))[1], giua=at((0, 0, .6)), buom=at((H.MX, 0, 4.1)), co=at((H.MX + .06, .35, 5.0)))
out = os.path.join(D.HERE, '../../app/assets/hai-tac'); pos, sheet = pack(out); sheet.save('/tmp/hai-tac.png'); dump(out + '.json', px=D.PX, info=hat, sprites=pos)
