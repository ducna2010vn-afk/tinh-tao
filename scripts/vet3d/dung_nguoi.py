"""Render từng bộ phận của sáu nhân vật phim rồi gom atlas.
Chạy: <python có bpy> scripts/vet3d/dung_nguoi.py [ai...]   (khoảng 1 phút mỗi người trên máy có GPU)
Ra: app/assets/nguoi/<ai>.webp, <ai>.json"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy, stage as S, nguoi as N
from lop import *

PX, SMP = int(os.environ.get('PX', 800)), int(os.environ.get('SMP', 64))
OUT = os.path.join(HERE, '../../app/assets/nguoi'); os.makedirs(OUT, exist_ok=True)
VIEWS = {**{f'y{a}': (4, a, 0) for a in (-24, -16, -8, 0, 8, 16, 24)}, 'd': (-12, -5, 0)}
ARMS = {'L': ('phone', 'cheek'), 'R': ('chin', 'cheek', 'heart', 'stop', 'point')}
FRONT = ('cheek', 'chin')  # bàn tay che trước mặt: thêm một lớp đã khoét phần sau đầu
STEPS = 4

def scene(who, **k):
    clear(); return N.build(who, .024, **k)

def person(who):
    sprites.clear(); info.clear()
    for v, a in VIEWS.items():
        for eyes, mouths in (('ball', ('smile', 'flat', 'frown', 'o')), ('shut', ('a', 'e')), ('happy', ('grin',))):
            for i, m in enumerate(mouths):
                R = scene(who, view=a, eyes=eyes, mouth=m); skull = R['skull']
                if eyes == 'ball' and i == 0:
                    shot(f'head.{v}', skull); info[v] = {k: at(R[k]) for k in ('eyeL', 'eyeR', 'browL', 'browR')}
                    if 'pony' in R: shot(f'pony.{v}', R['pony']); info[v]['pony'] = at(R['pony'][1].matrix_world @ N.Vector((.52, .52, .72)))
                    if 'glass' in R: shot(f'glass.{v}', [R['glass']], skull)
                    for s in 'LR': shot(f'brow{s}.{v}', [R['brow' + s]])
                    if v == 'y0':
                        info.update(neck=at((0, 0, R['c']['sh'] + .04)), foot=at((0, -.12, .02)), hip=at((0, 0, R['c']['hip'])), L=at(R['armL']), R=at(R['armR'])); a0, b0 = at((0, 0, 2)), at((1, 0, 2)); info['unit'] = round(b0[0] - a0[0], 1)
                        shot('legs', R['legs']); shot('body', R['trunk'])
                if i == 0:
                    for s in 'LR': shot(f'{eyes}{s}.{v}', [R['eye' + s]], skull)
                shot(f'mouth.{v}.{m}', [R['mouth']], skull)
    for side, poses in ARMS.items():
        for p in ('rest', *poses):
            for k in range(1, STEPS + 1) if p != 'rest' else (0,):
                t = max(.001, k / STEPS); R = scene(who, view=VIEWS['y0'], arms=('rest', p) if side == 'R' else (p, 'rest'), t=(t, t)); mine = [R['arm' + side]]
                if p == 'rest': tip = at(R['tip' + side])
                else: info.setdefault(f'arm{side}.{p}', [tip]).append(at(R['tip' + side]))
                for o in R['trunk']: o.scale = (.92, .92, 1)  # mép cắt của tay nằm sâu trong thân, tay xoay không hở
                n = f'arm{side}.{p}' + (f'.{k}' if k else ''); shot(n, mine, R['trunk'])
                if p in FRONT and k > 1: shot(n + 'f', mine, [*R['skull'], *R['trunk']])
    pos, sheet = pack(f'{OUT}/{who}'); sheet.save(f'/tmp/nguoi-{who}.png'); dump(f'{OUT}/{who}.json', px=PX, info=dict(info), sprites=pos)

s = S.reset(PX, SMP); S.aim(s.camera, (0, 0, 2.06), 14.9, 5)
for who in sys.argv[1:] or N.CAST: person(who)
