"""Đồ thưởng, khiên cấp, huy hiệu, icon. Dùng: python scripts/3d/asset.py [nhóm] [tên ...]"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import khoi, kit
from khoi import *
from khoi import _add, P

OUT = kit.OUT
# ---------- mảnh dùng chung ----------
def canh_vet(ben, hang, dai, goc=(24, 108), x=.62, z=(.42, -.42), y=-.1, w=.2):
    """Cánh vẹt: hang là các lớp lông từ ngoài vào [(màu, số lông)], dai là độ dài từng lớp. ben: 1 phải, -1 trái."""
    for j, ((m, n), L) in enumerate(zip(hang, dai)):
        for i in range(n):
            t = i / max(1, n - 1); a = goc[0] + (goc[1] - goc[0]) * t; l = L * (1 - .42 * t ** 1.4)
            p = doi(long(l, w * (1 - .16 * t), 14, .1), x, z[0] + (z[1] - z[0]) * t, 1, -a)
            tam(p if ben > 0 else lat(p), m, y + j * .05 - i * .006, .07, .025)
def vay(vung, ms, r=.17, y=0, d=.05, tu=-9, den=9, le=.02):
    """Vảy lông phủ kín một vùng, hàng trên đè hàng dưới. ms: màu theo hàng, hàng cuối lặp lại."""
    for k, row in enumerate(range(tu, den)):
        z = -row * r * .95; m = ms[min(k, len(ms) - 1)]
        for c in range(-9, 10):
            x = (c + (row % 2) * .5) * r * 2; o = [(x + (r - le) * math.cos(a), z + r * 1.1 * math.sin(a)) for a in (math.pi + math.pi * i / 18 for i in range(19))] + [(x + r - le, z + r), (x - r + le, z + r)]
            for p in giao(o, vung): tam(p, m, y - k * .0012, d, .006, res=1)
    for p in giao(rr(9, 9, .01, 1, 0, 4.5 - tu * r * .95), vung): tam(p, ms[0], y + .001, d, .002, res=1)
def ngoc_quy(r, m, x=0, z=0, y=0, n=8, vo='kvang', a0=None):
    """Đá quý mài cạnh trong ổ kim loại."""
    a0 = math.pi / n if a0 is None else a0; P0 = [(r * math.cos(a0 + math.tau * i / n), r * math.sin(a0 + math.tau * i / n)) for i in range(n)]
    if vo: khong_bong(tam(ring2(r * 1.36, 48), vo, y, .12, .05, x, z, res=0))
    b, t, s = khoi.P.get(m, (m, None, None)); bm = bmesh.new(); hi = [bm.verts.new((p[0] * .56, -r * .5, p[1] * .56)) for p in P0]; lo = [bm.verts.new((p[0], 0, p[1])) for p in P0]; bm.faces.new(hi)
    for i in range(n): bm.faces.new((lo[i], lo[(i + 1) % n], hi[(i + 1) % n], hi[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('g'); bm.to_mesh(me); bm.free()
    khong_bong(_add(me, son(b, t, _hexsang(b)), (x, -y, z), (0, 0, 0)))
def _hexsang(h, k=.55): return khoi._hex([v + (1 - v) * k for v in khoi._rgb(h)])
def la(L, W): return svg(f'M0 0 C{W} {-L * .25} {W} {-L * .7} 0 {-L} C{-W} {-L * .7} {-W} {-L * .25} 0 0 Z', 1, 0, 0, 10)[0]
def nguyet_que(ben, m, R=1.18, a0=-78, a1=-8, n=7, cz=-.02, y=-.06, k=1):
    """Cành nguyệt quế ôm mép khiên."""
    pts = [(ben * R * math.cos(math.radians(a0 + (a1 - a0) * i / 20)), cz + R * math.sin(math.radians(a0 + (a1 - a0) * i / 20))) for i in range(21)]
    day(pts, .026, m, y)
    for i in range(n):
        a = a0 + (a1 - a0) * (i + .5) / n; c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); f = k * (1 - .35 * i / n)
        for h, q in ((1, .02), (-1, -.01)): tam(doi(la(.34 * f, .13 * f), ben * R * c, cz + R * s, 1, ben * (a + h * 42 - 90 + 90)), m, y + q + i * .004, .08, .035)
def qua_ot(x, z, s=1, y=0, rot=0):
    """Quả ớt có đài xanh, mào của Ớt."""
    with group('ot', (x, -y, z), (0, -rot, 0), s):
        tam(svg('M62 150 C52 110 58 62 92 34 C108 21 128 14 142 20 C152 25 150 36 141 41 C122 52 116 72 122 100 C126 120 126 136 122 150 Z', .01, 92, 150, 12)[0], 'do', 0, .2, .07)
        tam(svg('M40 150 C48 138 58 134 66 138 C72 130 84 130 90 137 C98 129 110 130 116 138 C126 133 138 138 146 150 C150 158 142 164 134 160 C128 170 116 170 110 163 C102 172 88 172 82 163 C74 170 60 170 54 160 C46 164 36 158 40 150 Z', .01, 92, 150, 10)[0], 'luc', .06, .16, .05)

# ---------- khiên cấp ----------
KHIEN = svg('M100 6 C122 20 150 28 178 29 C190 29 196 36 196 47 L196 110 C196 164 156 206 100 232 C44 206 4 164 4 110 L4 47 C4 36 10 29 22 29 C50 28 78 20 100 6 Z', .01, 100, 116, 14)[0]
BAC = [('kdong', '#48ad3c', '#379a33', '#2a7f2b'), ('kvang', '#2470f2', '#1a60e0', '#1449b8'), ('kvang', '#0ab89f', '#04a58d', '#047e6f'), ('kvang', '#9257f3', '#7f43e3', '#5b28b5'), ('kvang', '#f03a2f', '#dc281f', '#a81519')]
def khien_cap(b):
    ria, men, dam, vien_men = BAC[b - 1]; nau = ('#8a431f', '#62290f') if ria == 'kdong' else ('#b5650a', '#8a4603')
    hang = {2: [('xanh', 5), ('lam', 4)], 3: [('xanh', 6), ('vang', 5)], 4: [('xanh', 7), ('vang', 6), ('hong', 5)], 5: [('xanh', 8), ('vang', 7), ('do', 6)]}.get(b)
    if hang:
        for s in (-1, 1): canh_vet(s, hang, {2: (1.0, .7), 3: (1.14, .76), 4: (1.28, .94, .62), 5: (1.42, 1.04, .68)}[b])
    if b >= 4:
        for s in (-1, 1): nguyet_que(s, 'kvang' if b == 5 else 'luc', n=7, y=.06)
    tam([(x, z - .075) for x, z in inset(KHIEN, -.03)], son(*nau), -.02, .1, .02); tam(inset(KHIEN, -.03), son(*nau), .0, .1, .02)
    vien(KHIEN, ria, .16, .12, .16, .06, res=0)
    vien(inset(KHIEN, .15), son(vien_men), .045, .035, .06, .004)
    ruot = inset(KHIEN, .19); tam(ruot, son(vien_men), .012, .05, .004); vay(ruot, [son(men), son(dam)], .165, .03, .03, -1)
    for x, z in ((.815, .62), (.88, .02), (.62, -.66)):
        for s in (-1, 1): khong_bong(bi(.042, ria, s * x, z, .12, (1, .6, 1)))
    # chóp
    if b == 1:
        for s in (-1, 1): tam(doi(la(.5, .24), 0, 1.0, 1, -s * 48), 'luc', .26 + s * .02, .12, .05)
        tam(doi(la(.42, .2), 0, 1.03, 1, 4), son('#6fd04c', '#35b233'), .3, .12, .05); ngoc_quy(.1, 'vang', 0, .98, .3, vo='kdong')
    if b == 2: ngoc_quy(.17, '#35c4ff', 0, 1.06, .28)
    if b == 3: ngoc_quy(.2, '#ff9a1f', 0, 1.08, .28, 6, a0=math.pi / 2)
    if b == 4:
        for s in (-1, 1): ngoc_quy(.1, '#35c4ff', s * .34, .99, .24)
        ngoc_quy(.23, '#ff5fa8', 0, 1.12, .28, 8)
    if b == 5:
        with group('mien', (0, -.2, .98)): vuong_mien()
def vuong_mien():
    """Vương miện, chóp giữa là quả ớt."""
    qua_ot(-.02, .33, .5, .1, -6)
    tam(svg('M34 150 L16 66 C14 54 27 49 34 59 L64 98 C76 84 88 92 100 96 C112 92 124 84 136 98 L166 59 C173 49 186 54 184 66 L166 150 Z', .0066, 100, 150, 10)[0], 'kvang', .16, .16, .05, res=0)
    tam(rr(1.0, .18, .07), 'kvang', .22, .16, .05, 0, .0, res=0)
    for x in (-.3, 0, .3): ngoc_quy(.066, 'xanh' if x else '#f03a2f', x, .0, .23, 6, None)
    for x in (-.55, .55): khong_bong(bi(.078, 'kvang', x, .6, .12))
def huy(only=()):
    for b in range(1, 6):
        if only and str(b) not in only: continue
        reset(); khien_cap(b); khung(3.6, 0, .3); ve(f'{OUT}/thuong/huy-{b}.webp', 880, quality=88)
# ---------- băng tên, đặt chữ HTML lên trên ----------
def bang_ten(m, chi='kvang'):
    b, t, _ = khoi.P[m]; cong = lambda x: -.03 * x * x
    def dai(x0, x1, h, dz=0, n=30): xs = [x0 + (x1 - x0) * i / n for i in range(n + 1)]; return ccw([(x, cong(x) - h / 2 + dz) for x in xs] + [(x, cong(x) + h / 2 + dz) for x in xs[::-1]])
    for s in (-1, 1):
        duoi = [(1.02, .12), (1.98, .02), (1.74, -.27), (1.98, -.58), (1.02, -.46)]; f = lambda p: p if s > 0 else lat(p)
        tam(f(duoi), son(b, t), -.12, .06, .015); [tam(f(q), chi, -.09, .04, .008, res=0) for q in ([(1.02, .075), (1.93, -.02), (1.9, -.07), (1.02, .02)], [(1.02, -.415), (1.93, -.525), (1.9, -.475), (1.02, -.36)])]
        tam(f([(1.02, -.33), (1.36, -.36), (1.02, -.47)]), son(t, _dam(t)), -.05, .04, .004); tam(f([(1.02, .12), (1.36, .2), (1.36, -.36), (1.02, -.3)]), son(t, _dam(t)), -.08, .05, .004)
    tam(dai(-1.36, 1.36, .62), son(b, t), .02, .09, .02)
    for z in (.235, -.235): tam(dai(-1.36, 1.36, .045, z), chi, .035, .03, .01, res=0)
def _dam(h, k=.72): return khoi._hex([v * k for v in khoi._rgb(h)])
def bang(only=()):
    for i, m in enumerate(('do', 'do', 'do', 'cham', 'cham')):
        if only and str(i + 1) not in only: continue
        reset(); bang_ten(m); khung(4.1, 0, -.14); ve(f'{OUT}/thuong/bang-{i + 1}.webp', 900, 270)
# ---------- chữ số ----------
def so(only=()):
    from PIL import Image, ImageFilter
    for t in '0123456789':
        if only and t not in only: continue
        reset(); chu(t, 1, son('#ffffff', '#c9d6f7'), .1, d=.2, b=.05); khung(1.3, 0, 0, 0); p = f'{OUT}/so/{t}.webp'; im = ve(p, 260)
        im = im.crop((26, 0, 234, 260)); a = im.getchannel('A'); vien_ = a.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(2)).point(lambda v: min(255, max(0, (v - 96) * 4)))
        n = Image.new('L', im.size); n.paste(vien_, (0, 0)); xuong = Image.new('L', im.size); xuong.paste(vien_, (0, 12))
        from PIL import ImageChops
        o = Image.new('RGBA', im.size, (10, 14, 58, 0)); o.putalpha(ImageChops.lighter(n, xuong).point(lambda v: round(v * .5))); o.alpha_composite(im); o.save(p, 'WEBP', quality=90, method=6)
# ---------- nhân đôi, nhân ba, đóng băng ----------
SET = svg('M112 10 L36 106 C30 114 35 122 45 122 L86 122 L68 186 C65 198 79 205 87 196 L165 98 C171 90 166 82 156 82 L118 82 L133 20 C136 8 120 0 112 10 Z', .01, 100, 102, 12)[0]
def set_(s=1, x=0, z=0, y=0, rot=0, m='kvang', nen='#7a3a02', day_=.16):
    p = doi(SET, x, z, s, rot)
    if nen: tam(inset([(a, b - .05 * s) for a, b in p], -.07 * s), son(nen, _dam(nen)), y - .02, day_, .02); tam(inset(p, -.07 * s), son(nen, _dam(nen)), y - .01, day_, .02)
    tam(p, m, y + .06, .14, .055 * s, res=0)
def nhan(t, h, x, z, y, vien_='#17237a'):
    """×2, ×3: chữ trắng, viền và chân sẫm."""
    for dz, k in ((-.09, 0), (0, .01)): chu(t, h, son(vien_, _dam(vien_)), y + k, x, z + dz * h, .1, .02, dam=.1 * h)
    chu(t, h, son('#ffffff', '#cbd8fa'), y + .08, x, z, .12, .035)
def dia(men, dam, vm, R=1.0, ria='kvang', nau=('#b5650a', '#8a4603'), k=36):
    """Đĩa men viền kim loại, mép khía như đồng tiền."""
    p = ring2(R, 100); tam([(x, z - .09 * R) for x, z in p], son(*nau), -.03, .1, .02); tam(p, ria, .0, .12, .03, res=0)
    with im_bong(): [tam(doi(rr(.035 * R, .1 * R, .015 * R), R * .925 * math.cos(math.tau * i / k), R * .925 * math.sin(math.tau * i / k), 1, 360 * i / k + 90), son(*nau), .008, .02, .002, res=1) for i in range(k)]
    vien(ring2(R * .86, 100), ria, .12 * R, .08, .1, .045 * R, res=0); vien(ring2(R * .745, 100), son(*nau), .03, .035, .03, .004); r = ring2(R * .72, 100); tam(r, son(vm), .02, .03, .004); vay(r, [son(men), son(dam)], R * .16, .04, .03, 0)
BOLT = ('#ffd935', '#f7a30c', '#fff3a8')
def nhan_kn(k):
    men, dam, vm, hang = (('#2470f2', '#1a60e0', '#1449b8', [('xanh', 6), ('vang', 5), ('do', 4)]) if k == 2 else ('#ff5aa5', '#ee3f90', '#b9246c', [('tim', 6), ('vang', 5), ('do', 4)]))
    for s in (-1, 1): canh_vet(s, hang, (1.3, .96, .66), (34, 112), .62, (.36, -.36), -.14, .2)
    dia(men, dam, vm, 1.05)
    if k == 3:
        with group('mien', (0, -.12, 1.06), scale=.72): vuong_mien()
    set_(.78, -.02, .2 if k == 2 else .1, .2, 6, son(*BOLT), '#17237a' if k == 2 else '#7a1450'); nhan(f'×{k}', .74, 0, -.8, .42, '#17237a' if k == 2 else '#6b0f45')
LUA = tron(svg('M100 4 C108 40 150 64 158 112 C166 162 138 196 100 196 C62 196 34 164 42 116 C46 92 60 78 66 58 C76 66 82 76 84 88 C96 68 102 38 100 4 Z', .01, 100, 110, 14)[0], .035)
LUA2 = tron(svg('M102 92 C108 112 134 124 132 154 C130 178 118 190 100 190 C82 190 68 178 68 156 C68 142 76 134 80 122 C86 126 90 130 92 136 C98 124 102 110 102 92 Z', .01, 100, 110, 12)[0], .035)
def lua(s=1, x=0, z=0, y=0, m=('#ff5a1f', '#ffb21f', '#fff0a6'), t=('#d93a10', '#f58a0c', None)):
    tam(doi(LUA, x, z, s), son(m[0], t[0]), y, .16, .05 * s); tam(doi(LUA2, x, z, s * 1.12), son(m[1], t[1]), y + .06, .1, .04 * s); tam(doi(LUA2, x, z - .27 * s, s * .62), son(m[2], t[2]), y + .1, .08, .02 * s)
def bang_gia(canh=1):
    """Đóng băng chuỗi: ngọn lửa nằm trong khối băng."""
    a = lambda p, k=.12: round_poly(p, k, 8); h = .98; w = 1.0; q = .44
    ngoai = a([(-w, -.62), (0, -1.12), (w, -.62), (w, .52), (0, 1.02), (-w, .52)], .16)
    tam([(x, z - .07) for x, z in inset(ngoai, -.05)], son('#0a62b8', '#084b91'), -.2, .1, .02); tam(inset(ngoai, -.05), son('#0f7fd8', '#0a62b8'), -.18, .1, .02); tam(ngoai, son('#8fdcff', '#5fc3f7'), -.1, .1, .02)
    tam(a([(-w + .07, .5), (0, .93), (w - .07, .5), (0, .1)], .09), son('#e2f8ff'), -.06, .05, .004); tam(a([(w - .07, .4), (w - .07, -.58), (.05, -1.02), (.05, .0)], .08), son('#55b9f5'), -.06, .05, .004)
    lua(.8, 0, -.12, .0, ('#ff6a2a', '#ffc02e', '#fff3b4'), ('#e04a18', '#f59a12', None))
    with im_bong():
        for p in ([(-.82, .3), (-.66, .21), (-.66, -.5), (-.82, -.42)], [(-.57, .16), (-.51, .125), (-.51, -.18), (-.57, -.15)]): tam(a(p, .035), son('#ffffff', phat=True), .2, .03, .004)
        for x, z, r in ((.84, .86, .2), (-.9, .88, .13), (1.02, -.86, .12)):
            for k in range(3): (day([(x - r * math.cos(k * math.pi / 3 + .5), z - r * math.sin(k * math.pi / 3 + .5)), (x + r * math.cos(k * math.pi / 3 + .5), z + r * math.sin(k * math.pi / 3 + .5))], r * .19, son('#7fd0fb', '#4fb2ee'), .1))
def thuong(only=()):
    for n, f in dict(x2=lambda: nhan_kn(2), x3=lambda: nhan_kn(3), freeze=bang_gia).items():
        if only and n not in only: continue
        reset(); f(); vua(8); ve(f'{OUT}/thuong/{n}.webp', 800, quality=88)
# ---------- nền màn thưởng: chỉ có trắng trong suốt nên ăn theo mọi --brand ----------
def _trang(p, muc, mo=0):
    """Đổi ảnh xám thành trắng có độ trong: xám càng sáng càng đậm. muc: độ đục lớn nhất."""
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(p).convert('RGBA'), dtype=float); al = a[..., 0] / 255 * a[..., 3] * muc
    if mo: h, w = al.shape; y, x = np.mgrid[:h, :w]; al *= np.clip((1 - np.hypot(x / w * 2 - 1, y / h * 2 - 1)) * 1.9, 0, 1)  # nhạt dần ra mép
    o = np.full(a.shape, 255.); o[..., 3] = al; Image.fromarray(o.round().astype('uint8'), 'RGBA').save(p, 'WEBP', quality=82, method=6, alpha_quality=80); print('  ->', os.path.getsize(p) // 1024, 'KB')
def nen(only=()):
    from PIL import Image
    def co(n): return not only or n in only
    if co('hao-quang'):  # vòng lông vẹt xoay chậm sau vật thưởng
        reset(); xam_ = lambda v: son(khoi._hex([v] * 3), khoi._hex([v * .72] * 3))
        for j, (n, r0, L, W, v) in enumerate(((18, 1.9, 2.1, .42, .3), (18, 1.2, 1.6, .33, .55), (18, .6, 1.2, .23, .85))):
            for i in range(n):
                a = 360 * (i + (j % 2) * .5) / n; c, d = math.cos(math.radians(a)), math.sin(math.radians(a))
                p = doi(long(L, W, 0, .1), r0 * d, r0 * c, 1, -a); tam(p, xam_(v), j * .06 + (i % 2) * .02, .05, .004); tam(doi(long(L * .74, W * .1, 0, .6), (r0 + L * .14) * d, (r0 + L * .14) * c, 1, -a), xam_(v * .62), j * .06 + .03, .02, .002)
        khung(8.0, 0, 0, 0); p = f'{OUT}/thuong/hao-quang.webp'; ve(p, 1400, bong=False); _trang(p, .2, 1)
    if co('may'):  # ba lớp mây chân màn, dùng làm mask-image, màu do CSS tô
        r = random.Random(5)
        for j, (z0, k) in enumerate(((.62, 1.2), (.16, 1.0), (-.34, .86)), 1):
            reset(); g = unary_union([Polygon(ring2(k * r.uniform(.4, .8), 60, x + r.uniform(-.1, .1), z0 + r.uniform(-.14, .14) + .022 * x * x)) for x in [(-5.6 + .62 * i) for i in range(19)]] + [Polygon([(-7, -4), (7, -4), (7, z0 + .3), (4, z0 - .1), (-4, z0 - .1), (-7, z0 + .3)])])
            tam(lon(g), 'trang', 0, .06, .01); khung(9.6, 0, .5, 0); ve(f'{OUT}/thuong/may-{j}.webp', 1600, 560, bong=False, quality=60)
def giay(only=()):
    """Mảnh văng khi ăn mừng."""
    def xoan(m, t, d=1):
        for i in range(7):
            x0, x1 = -.9 + i * .26, -.9 + (i + 1) * .26; f = lambda x: .22 * math.sin(x * 6 * d); lat_ = i % 2
            tam([(x0, f(x0) - .16), (x1, f(x1) - .16), (x1, f(x1) + .16), (x0, f(x0) + .16)], son(t if lat_ else m, t), .02 * i, .04, .002)
    H = {f'long-{t}': (lambda m=m: (tam(long(1.9, .34, 22, .3), m, 0, .1, .03), day([(0, -.32), (0, .1), (.1, .8), (.32, 1.45)], .03, son(P[m][1]), .04, smooth=True))) for t, m in (('do', 'do'), ('vang', 'vang'), ('xanh', 'xanh'))}
    H |= {'xoan-do': lambda: xoan('#ff5a48', '#c51d1c'), 'xoan-vang': lambda: xoan('#ffd23f', '#ee9a0c', 1.1), 'xoan-luc': lambda: xoan('#4fd05a', '#1f9a45', .9),
          'sao': lambda: tam(tron(star2(1, .5), .1), 'kvang', 0, .24, .1, res=0), 'ot': lambda: qua_ot(0, 0, 1, 0, 10)}
    for n, f in H.items():
        if only and n not in only: continue
        reset()
        with group('g', rot=(0, 0 if n in ('sao', 'ot') else 24, 0)): f()
        vua(0); ve(f'{OUT}/giay/{n}.webp', 128)
NHOM = {k: v for k, v in dict(huy=huy, bang=bang, so=so, thuong=thuong, nen=nen, giay=giay).items()}
if __name__ == '__main__':
    a = sys.argv[1:]
    if a: NHOM[a[0]](a[1:])
    else: [f() for f in NHOM.values()]
