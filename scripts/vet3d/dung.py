"""Render từng bộ phận của Ớt rồi gom atlas.
Chạy: <python có bpy> scripts/vet3d/dung.py   (khoảng nửa phút trên máy có GPU)
Ra: app/assets/vet/atlas-640.webp, atlas-320.webp, atlas.json"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy, stage as S
from lop import *

PX, SMP = int(os.environ.get('PX', 640)), int(os.environ.get('SMP', 64))
OUT = os.path.join(HERE, '../../app/assets/vet'); os.makedirs(OUT, exist_ok=True)
YAW = [-27, -18, -9, 0, 9, 18, 27]
VIEWS = {**{f'y{a}': dict(head=(5, a, 0)) for a in YAW}, 'd': dict(head=(-11, 0, 0))}
JAW = {'s': dict(open=4), 'f': dict(open=0, flat=1)}
JAW_EXTRA = {'y0': {'m': dict(open=14), 'o': dict(open=29), 'u': dict(open=25, flat=1)}, 'y9': {'m': dict(open=14)}, 'y-9': {'m': dict(open=14)}}
LID = {'d': ('sad', (-20, .24)), 'y0': ('det', (18, .17))}
WING = {'rest': dict(wing=(16, 0, 0)), 'out': dict(wing=(56, 8, 0), bendL=(-20, 0), bendR=(-20, 0)), 'up': dict(wing=(121, 0, 0), bendL=(-26, 0), bendR=(-26, 0)),
        'hip': dict(wing=(42, 12, 0), bendL=(82, 24), bendR=(82, 24)), 'chin': dict(wingR=(-10, 84, 20), bendR=(40, 60), head=(5, 9, 0))}
def slim(R, k=.90):
    """Thu thân lại lúc render cánh: mép cắt của cánh nằm sâu trong thân, cánh xoay không hở."""
    for o in R['trunk']: o.scale = (k, k, 1)

def scene(**k):
    clear()
    R = S.build(.028, **k); R['skull'] = [R['headm'], R['mask'], R['lines']]; R['trunk'] = [R['body'], R['belly'], R['scarf'], R['badge']]; return R

def bird(scene):
    """Cắt đủ lớp cho một con vẹt. scene(**k) dựng nó và trả cây khớp."""
    S.reset(PX, SMP); sprites.clear(); info.clear()
    for v, k in VIEWS.items():
        R = scene(**k); shot(f'head.{v}', R['skull']); shot(f'crest.{v}', [R['crestN']], R['skull']); shot(f'beak.{v}', [R['beak']], R['skull'])
        info[v] = dict(eyeL=at(R['eyeL']), eyeR=at(R['eyeR']), browL=at(R['browL']), browR=at(R['browR']), crest=at(R['calyx']))
        for s in 'LR': shot(f'ball{s}.{v}', [R['eye' + s]], R['skull']); shot(f'brow{s}.{v}', [R['brow' + s]], R['skull'])
        if v == 'y0':
            info.update(neck=at((0, 0, 1.78)), foot=at((0, -.3, 0)), hip=at((0.25, .5, .5)), L=at(R['wingL']), R=at(R['wingR'])); a, b = at((0, 0, 2)), at((1, 0, 2)); info['unit'] = round(b[0] - a[0], 1)
            shot('body', R['trunk']); shot('feet', [R['feet']], R['trunk']); shot('tail', [R['tailN']])
        for m in ('shut', 'happy'):
            if m == 'happy' and v in ('d', 'y27', 'y-27'): continue
            R = scene(eye=m, **k)
            for s in 'LR': shot(f'{m}{s}.{v}', [R['eye' + s]], R['skull'])
        for j, jk in {**JAW, **JAW_EXTRA.get(v, {})}.items():
            R = scene(**k, **jk); shot(f'jaw.{v}.{j}', [R['jaw']], R['skull'])
        if v in LID:
            n, l = LID[v]; R = scene(lid=l, **k)
            for s in 'LR': shot(f'lid{s}.{n}', [R['lid' + s]], R['skull'])
    for w, k in WING.items():
        R = scene(**k); slim(R)
        for s in ('R' if w == 'chin' else 'LR'): shot(f'wing{s}.{w}', [R['wing' + s]], [] if w == 'chin' else R['trunk'])

if __name__ == '__main__':
    bird(scene); clear(); shot('zed', [S.part('zed', S.M.zed, (-.3, -.12, -.3), (.3, .12, .3), S.mat('zed', S.lin('#6aa8ff'), None), None, (0, -1, 2), step=.012)])
    pos, sheet = pack(f'{OUT}/atlas-640', half=f'{OUT}/atlas-320'); sheet.save('/tmp/vet3d-atlas.png')
    dump(f'{OUT}/atlas.json', px=PX, info=info, sprites=pos)
