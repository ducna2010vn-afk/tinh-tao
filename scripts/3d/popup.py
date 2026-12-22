"""Cảnh nhỏ ở đầu popup, 480×420, vật nằm sát đáy. Dùng: python scripts/3d/popup.py [tên ...]"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from bieutuong import *
from khoi import vua_khung
from asset import _dam, _hexsang

def mat_ot():
    """Mặt Ớt nhìn thẳng, rộng khoảng 1.9, tâm ở giữa hai mắt."""
    for s in (-1, 1): tam(doi(long(.5, .2, 0, .2), s * .2, .84, 1.1, -s * 52), 'do', -.04, .14, .04)
    dau_ = tron(svg('M100 8 C150 8 176 46 184 92 C190 122 196 138 190 152 C178 174 140 184 100 184 C60 184 22 174 10 152 C4 138 10 122 16 92 C24 46 50 8 100 8 Z', .0105, 100, 92, 14)[0], .05); tam(dau_, 'do', 0, .34, .12)
    qua_ot(.02, .98, .5, .08)
    for s in (-1, 1):
        tam(tron(ring2(.44, 50, s * .4, .0, 1, 1.14), .02), son('#fff4e6', '#eccfc0'), .06, .1, .03); khong_bong(bi(.21, '#2a1418', s * .38, .06, .1, (1, .35, 1.3))); khong_bong(bi(.075, son('#ffffff', phat=True), s * .38 - .07, .18, .19, (1, .3, 1)))
        khong_bong(tam(doi(rr(.36, .12, .06), s * .42, .66, 1, -s * 12), son('#a3161c', '#a3161c'), .04, .06, .02))
        for k in (0, 1): khong_bong(day([(s * .5, -.3 - k * .11), (s * .74, -.24 - k * .1)], .02, son('#e2231b', '#e2231b'), .08))
    tam(tron(svg('M62 116 C70 142 84 156 100 158 C116 156 130 142 138 116 C120 128 80 128 62 116 Z', .0105, 100, 92)[0], .02), son('#ee9420', '#c4700c'), .12, .16, .05)
    tam(tron(svg('M100 78 C124 78 132 96 128 112 C124 130 110 142 100 146 C90 142 76 130 72 112 C68 96 76 78 100 78 Z', .0105, 100, 92)[0], .03), son('#ffb92e', '#ee9420'), .26, .24, .1)
def sao_(r, x, z, y=0, a=0):
    with group('s', (x, -y, z), (0, a, 0), r): sao_to()

def khao_sat():
    with group('bang', (0, 0, 1.45), (0, -7, 0)):
        day_(rr(2.1, 2.7, .2), ('#c8793a', '#96502a'), 0, .22, .06, .1, '#6b3517'); khong_bong(vien(rr(1.96, 2.56, .14), son('#dc9552', '#b06a34'), .05, .02, .04, .01))
        for k, a in ((0, 2.4), (1, 0)): tam(doi(rr(1.74, 2.16, .06), 0, -.14, 1, a), son(*(('#dbe5f4', '#b3c4df') if not k else ('#ffffff', '#d6e1f2'))), .06 + k * .05, .06, .015)
        for i, day_du in enumerate((5, 4, 2)):
            z = .5 - i * .56; khong_bong(tam(rr(1.0 - .16 * i, .1, .05, 8, -.2 - .08 * i, z + .22), son('#b9c8e0', '#b9c8e0'), .13, .03, .01))
            for j in range(5): tam(doi(tron(star2(.15, .083), .025), -.58 + j * .29, z - .04), son(*(('#ffc21a', '#f08f0a') if j < day_du else ('#d6e0ee', '#b9c8e0'))), .16, .08, .03)
        tam(tron(gop(rr(1.0, .3, .1, 8, 0, 1.2), rr(.56, .46, .16, 8, 0, 1.34)), .04), 'kthep', .26, .26, .07, res=1); tam(ring2(.1, 30, 0, 1.42), son('#5a6f92', '#43567a'), .28, .06, .01); tam(rr(1.14, .13, .05, 6, 0, 1.04), 'kvang', .3, .14, .04, res=0)
    with group('but', (1.08, -.62, .06), (0, 17, 0)):  # bút chì đứng chống xuống đất
        lathe([(0, 0), (.05, .14), (0, .14)], son('#22304f', '#16203a'), seg=6); lathe([(.045, .13), (.2, .52), (0, .52)], son('#ffe0b0', '#e0ac72'), seg=6); lathe([(0, .5), (.215, .5), (.215, 1.96), (0, 1.96)], 'kvang', seg=6); lathe([(0, 1.94), (.225, 1.94), (.225, 2.16), (0, 2.16)], 'kthep', seg=30); lathe([(0, 2.14), (.215, 2.14), (.215, 2.34), (.16, 2.44), (0, 2.46)], son('#ff7d9c', '#d94d73'), seg=30)
    sao_(.62, -1.06, .66, .62, -12); lap(-1.5, 1.72, .24); lap(1.62, 2.86, .2); lap(-1.3, 2.7, .14)
def cai_dat():
    with group('dt', (0, 0, 1.6), (0, -9, 0)):
        day_(rr(1.86, 3.1, .34), ('#3f5a8f', '#2a3f6d'), 0, .3, .08, .1, '#1a2848'); tam(rr(1.62, 2.84, .22), son('#2f7cf7', '#1b57cf'), .03, .06, .01)
        for q in giao(rr(1.62, 2.84, .22), ring2(1.5, 80, -.5, -1.3)): tam(q, son('#1b57cf', '#123f9e'), .04, .05, .001, res=1)
        for q in giao(rr(1.62, 2.84, .22), ring2(.9, 60, .8, 1.35)): tam(q, son('#5aa0ff', '#2f7cf7'), .045, .05, .001, res=1)
        khong_bong(tam(rr(.5, .13, .065, 8, 0, 1.26), 'muc', .07, .04, .01))
        for i, m in enumerate((('#43c53c', '#25a035'), ('#ffc21a', '#ee8d08'), ('#ff6aa8', '#d93d80'), ('#8b4df0', '#6229c4'), ('#12c3a8', '#04a58d'), ('#ff8420', '#dd5a0c'))): tam(rr(.36, .36, .1, 8, -.5 + .5 * (i % 3), .86 if i < 3 else -.62), son(*m), .1, .1, .03)
        tam(rr(1.4, .44, .16, 8, 0, -1.12), son('#7db4ff', '#5594f5'), .08, .06, .02)
        for i, m in enumerate((('#ffffff', '#d6e1f2'), ('#43c53c', '#25a035'), ('#ffc21a', '#ee8d08'))): tam(rr(.3, .3, .09, 8, -.44 + .44 * i, -1.12), son(*m), .14, .08, .03)
        khong_bong(tam(tron(rr(1.24, 1.24, .32, 10, 0, .12), .02), son('#123f9e', '#123f9e'), .06, .04, .005))
    with group('ung', (.5, -.95, 1.86), (0, 7, 0), 1.0):  # biểu tượng Ớt nhấc khỏi màn
        q = rr(1.86, 1.86, .5, 12); tam([(x, z - .13) for x, z in q], son('#a85a06', '#7f4203'), -.1, .24, .04); tam(q, 'kvang', 0, .34, .1, res=0); tam(inset(q, .12), son('#4db6ff', '#1f8fe8'), .03, .06, .01)
        for g in giao(inset(q, .13), ring2(1.1, 60, -.2, -1.0)): tam(g, son('#1f8fe8', '#1470c8'), .04, .05, .001, res=1)
        with group('mat', (0, -.12, -.12), scale=.68): mat_ot()
    for x, z, a, m in ((-1.28, 2.5, 24, 'xanh'), (-1.42, 1.5, -16, 'vang'), (1.72, .62, -30, 'do')): khong_bong(tam(doi(long(.56, .13, 14, .3), x, z, 1, a), m, .5, .06, .02))
    lap(1.62, 3.06, .24); lap(-1.16, 3.16, .16); lap(-1.5, .7, .18)
def meo():
    for x, z, w, m, a, y in ((.06, -.42, 2.7, 'lam', 0, .3), (-.08, -.03, 2.45, 'luc', 0, .34)): quyen(x, z, w, m, a, y)
    with group('sach', (0, -.32, 1.24), (-24, 0, 0), 1.24): i_book()
    with group('den', (0, -.2, 2.92), (0, 6, 0), .8): i_bulb()
    for x, z, s in ((-1.24, 2.5, .26), (1.3, 2.36, .2), (-.86, 3.5, .16), (1.12, 3.4, .28)): lap(x, z, s)
def khung_anh():
    q = rr(2.5, 2.0, .16, 8); tam([(x, z - .1) for x, z in q], son('#8a4603', '#6b3402'), -.06, .22, .03); vien(q, 'kvang', .2, .14, .26, .08, res=0); tam(inset(q, .16), son('#bfe6ff', '#8fcdf5'), .0, .05, .005)
    for g in giao(inset(q, .18), ring2(1.5, 80, .3, -1.9)): tam(g, son('#8ae070', '#5cc152'), .02, .04, .001, res=1)
    for s in (-1, 1): 
        for t in (-1, 1): bi(.07, 'kvang', s * 1.14, t * .89, .16)
    for x, z, k, y, f in ((-.56, .04, .52, .02, lambda: mat_nguoi(('#07b59b', '#048578'), kieu='ong', toc=('#eef3fa', '#c3d0e4'))), (.56, -.06, .5, .03, lambda: mat_nguoi(('#8b4df0', '#6229c4'), kieu='ba', toc=('#dfe6f2', '#b4c2da'))), (0, -.34, .44, .13, lambda: mat_nguoi(('#ff8420', '#dd5a0c')))):
        with group('n', (x, -y, z), scale=(k, k * .3, k)): f()
def nguoi_than():
    with group('anh', (-.5, .5, 1.5), (0, -5, 0), 1.16): khung_anh()
    with group('dt', (1.5, -.62, 1.02), (0, 13, 0), .92):
        day_(rr(1.2, 2.1, .24), ('#3f5a8f', '#2a3f6d'), 0, .28, .07, .08, '#1a2848'); tam(rr(1.02, 1.86, .15), son('#0fae98', '#078a7a'), .03, .05, .01); khong_bong(tam(rr(.34, .09, .045, 6, 0, .8), 'muc', .06, .04, .005))
        tam(ring2(.4, 60, 0, .24), son('#d9fff4', '#a8ecdc'), .06, .05, .01)
        with group('ba', (0, -.1, .2), scale=(.34, .1, .34)): mat_nguoi(('#8b4df0', '#6229c4'), kieu='ba', toc=('#dfe6f2', '#b4c2da'))
        for x, m, a in ((-.26, ('#43c53c', '#25a035'), 0), (.26, ('#ff4a46', '#d92a30'), 135)): tam(ring2(.2, 40, x, -.58), son(*m), .12, .1, .03); khong_bong(tam(doi(CALL_, x, -.58, .13, a), son('#ffffff', '#ffffff'), .16, .04, .01))
        khong_bong(tam(rr(.5, .08, .04, 6, 0, -.24), son('#ffffff', '#ffffff'), .06, .03, .01))
    for s in (1,):
        for i, r in enumerate((.98, 1.22)): c = [(1.5 + s * r * math.cos(math.radians(a)), 1.2 + r * math.sin(math.radians(a)) * 1.05) for a in range(14, 60 + 4 * i, 6)]; khong_bong(day(c, .055, son('#ffd23f', '#f5a50f'), .9))
    with group('tim', (-1.62, -.7, .5), (0, -14, 0), .42): tim()
    with group('tim', (-1.1, -.8, .28), (0, 12, 0), .24): tim()
def thoat():
    CO, DAT = son('#6fd04c', '#35a83a'), son('#c98850', '#96592f'); island(1.9, CO, DAT, seed=8, depth=.9, squash=.62)
    DA, DA2 = son('#d5deea', '#9fb0c8'), son('#bccadc', '#8b9db8')
    # khung cửa đá, bên trong sáng
    vom = tron(gop(rr(1.3, 1.9, .02, 4, 0, .95), ring2(.65, 60, 0, 1.75)), .02); ngoai = gop(rr(1.86, 1.9, .04, 4, 0, .95), ring2(.93, 60, 0, 1.75))
    with group('cua', (-.18, .1, 0), (0, 0, 10)):
        tam(ngoai, DA, .0, .46, .05, holes=[vom[::-1]]); tam(inset(vom, -.02), son('#ffe9a0', phat=True), -.14, .04, .005)
        for i in range(11): a = math.radians(180 * (i + .0) / 10); khong_bong(tam(doi(rr(.05, .27, .01), .79 * math.cos(a), 1.75 + .79 * math.sin(a), 1, math.degrees(a) - 90), DA2, .012, .03, .004))
        for z in (.42, .84, 1.26, 1.66):
            for s in (-1, 1): khong_bong(tam(rr(.27, .05, .01, 4, s * .79, z), DA2, .012, .03, .004))
        tam(tron(doi(KHIEN, 0, 2.66, .22), .01), 'kvang', .14, .16, .05, res=0); tam(inset(doi(KHIEN, 0, 2.66, .22), .05), 'lam', .16, .06, .01)
        for w, y, z in ((2.1, .42, .07), (1.7, .62, .03)): box((w, .34, .14), (0, -y, z), DA, .03)
        with group('canh', (-.64, -.24, 0), (0, 0, -52)):  # cánh cửa mở ra ngoài, bản lề bên trái
            c = [(x + .65, z) for x, z in inset(vom, .02)]; tam(c, son('#c8702f', '#94481c'), .0, .14, .03)
            for x in (.33, .65, .97):
                for g in giao(inset(c, .03), rr(.035, 3, .01, 4, x, 1.4)): khong_bong(tam(g, son('#94481c', '#6f3312'), .012, .03, .002))
            for z in (.46, 1.6): khong_bong(tam(rr(.8, .13, .05, 6, .42, z), 'kthep', .04, .06, .02)); [khong_bong(bi(.035, 'kvang', x, z, .05)) for x in (.12, .4, .68)]
            torus(.1, .028, (1.06, -.08, 1.04), 'kvang', (90, 0, 0)); bi(.055, 'kvang', 1.06, 1.14, .06)
    for i, (x, y, r) in enumerate(((-.3, -.78, .2), (-.12, -.98, .17), (.12, -1.1, .14))): da((x, y, .01), r, ('#d5deea', '#9fb0c8'), i, (1.2, .8, .22))
    with group('bien', (1.28, -.36, 0), (0, 0, -8)):
        cyl(.075, 1.75, (0, 0, .87), 'go', .02); ball(.1, (0, 0, 1.78), son(*P['kvang']))
        for z, s, m, a in ((1.4, 1, ('#ffc21a', '#ee8d08'), 5), (.98, -1, ('#2f7cf7', '#1b57cf'), -4)):
            p = [(-.42, -.16), (.36, -.16), (.6, 0), (.36, .16), (-.42, .16)]; p = p if s > 0 else lat(p); day_(tron(doi(p, .06 * s, z, 1, a), .03), m, .14, .1, .03, .04); khong_bong(tam(doi(rr(.42, .06, .03), 0, z, 1, a), son('#ffffff', '#ffffff'), .16, .03, .005))
    tree((-1.42, .3, 0), 1.35, son('#35b233', '#1c8a3a')); bush((-1.3, -.42, 0), 1.3, son('#7ed64a', '#46ab3a')); bush((1.0, .42, 0), 1.5, son('#35b233', '#1c8a3a')); bush((1.56, -.05, 0), .9, son('#7ed64a', '#46ab3a'))
    for x, y, c in ((-.86, -.74, '#ffffff'), (.66, -.86, '#ff6aa8'), (-1.04, -.62, '#ffd23f'), (.86, -.72, '#ffffff')): flower((x, y, 0), son(c), .18)
def tai_khoan():
    with group('ket', (.1, .2, 0), (0, 0, -10)):
        V, T = son('#2f6fe8', '#1b4fb8', '#5a94ff'), son('#17346f', '#102552')
        for x in (-.8, .8): cyl(.17, .2, (x, -.5, .08), 'kvang', .04); cyl(.17, .2, (x, .5, .08), 'kvang', .04)
        # thân két rỗng mặt trước
        box((2.3, .12, 2.1), (0, .74, 1.22), T, .03)
        for s in (-1, 1): box((.2, 1.6, 2.1), (s * 1.06, 0, 1.22), V, .06); box((2.3, 1.6, .2), (0, 0, 1.22 + s * .95), V, .06)
        vien(rr(2.32, 2.12, .1), 'kvang', .12, .84, .1, .03, res=1, z=1.22); box((1.9, 1.3, .07), (0, .02, 1.2), 'kvang', .02)
        # trong két: xu ở tầng dưới, lửa và huy hiệu ở tầng trên
        for x, y, n in ((-.66, -.3, 4), (-.28, -.42, 3), (.1, -.3, 5), (.52, -.42, 3), (.78, -.2, 4)):
            for i in range(n): cyl(.17, .062, (x, y, .4 + i * .066), 'kvang', .014)
        with group('l', (-.42, -.36, 1.62), scale=.46): lua(1.0, tia=False)
        with group('h', (.42, -.4, 1.68), scale=.4): huan('kvang', sao=True, men=('#2470f2', '#1550c4'))
        ngoc_quy(.13, '#ff4f6a', .52, .76, .5, 6, None); ngoc_quy(.1, '#35c4ff', -.28, .74, .56, 8, None)
        with group('cua', (-1.16, -.8, 1.22), (0, 0, -128)):  # cánh két mở hẳn sang trái, thấy mặt trong
            q = rr(2.2, 2.06, .14, 8, 1.1); tam(q, V, .0, .2, .05); vien(q, 'kvang', .12, -.17, .08, .03, res=1); tam(inset(q, .2), T, -.18, .05, .01); vien(inset(q, .34), son('#5a94ff', '#2f6fe8'), .05, -.21, .04, .01)
            for t in (-.62, 0, .62): cyl(.085, .34, (2.22, .1, t), 'kthep', .03, (0, 90, 0))
            tam(ring2(.4, 60, 1.1, 0), 'kthep', -.22, .1, .04, res=1); tam(ring2(.27, 50, 1.1, 0), 'kvang', -.3, .08, .03, res=1); tam(doi(KHIEN, 1.1, 0, .15), 'lam', -.37, .05, .01)
    for x, y, a in ((.56, -1.1, 0), (.92, -1.02, 14), (1.5, -.7, 0)): xu3((x, y, .05), .17, (a, 0, 20))
    xu3((1.3, -.98, .19), .19, (76, 0, 24)); lap(1.62, 2.66, .26); lap(1.86, 2.2, .14); lap(-1.5, 2.8, .18)
JOB = {'khao-sat': (khao_sat, 9, 0), 'cai-dat': (cai_dat, 6, 0), 'meo': (meo, 10, 0), 'nguoi-than': (nguoi_than, 8, 0), 'thoat': (thoat, 15, 0), 'tai-khoan': (tai_khoan, 12, 0)}
if __name__ == '__main__':
    for n, (f, p, y) in JOB.items():
        if not sys.argv[1:] or n in sys.argv[1:]: reset(); f(); vua_khung(480, 420, p, y); ve(f'{kit.OUT}/thuong/pop-{n}.webp', 480, 420, quality=90)
