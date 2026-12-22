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
LUA = tron(svg('M100 8 C112 40 150 56 152 98 C160 94 164 86 163 72 C184 94 190 126 178 154 C166 186 134 200 100 200 C64 200 34 184 23 152 C14 122 26 96 46 78 C47 92 52 102 62 106 C58 66 90 48 100 8 Z', .01, 100, 110, 14)[0], .03)
LUA2 = tron(svg('M104 62 C112 88 136 96 137 126 C143 123 147 118 148 110 C160 130 158 156 144 173 C132 188 116 193 100 193 C80 193 62 184 53 168 C45 150 49 130 62 116 C63 127 68 132 75 134 C72 106 96 92 104 62 Z', .01, 100, 110, 12)[0], .025)
LUA3 = tron(svg('M102 116 C108 134 125 142 125 162 C125 180 114 189 100 189 C86 189 75 180 75 163 C75 151 84 145 88 134 C92 138 95 142 96 145 C100 138 102 128 102 116 Z', .01, 100, 110, 12)[0], .02)
GIOT = svg('M100 60 C108 82 124 94 124 114 C124 130 114 140 100 140 C86 140 76 130 76 114 C76 94 92 82 100 60 Z', .01, 100, 104, 10)[0]
def lua(s=1, x=0, z=0, y=0, m=('#ff4f2b', '#ff9a1f', '#ffd84a', '#fff6c8'), t=('#d42a1a', '#f06f10', '#ffb21f', None), tia=True):
    tam(doi(LUA, x, z, s), son(m[0], t[0]), y, .14, .05 * s); tam(doi(LUA2, x, z, s), son(m[1], t[1]), y + .05, .1, .035 * s); tam(doi(LUA3, x, z, s * 1.1), son(m[2], t[2]), y + .09, .08, .025 * s); tam(doi(LUA3, x, z - .19 * s, s * .62), son(m[3], t[3]), y + .12, .06, .015 * s)
    if tia:
        for dx, dz, k, a, c in ((-.5, .72, .2, 14, 0), (.52, .82, .24, -10, 1), (.3, 1.08, .12, 0, 1)): tam(doi(GIOT, x + dx * s, z + dz * s, k * s * 1.3, a), son(m[c], t[c]), y, .08, .03 * s)
def bang_gia(canh=1):
    """Đóng băng chuỗi: ngọn lửa nằm trong khối băng."""
    a = lambda p, k=.12: round_poly(p, k, 8); h = .98; w = 1.0; q = .44
    ngoai = a([(-w, -.62), (0, -1.12), (w, -.62), (w, .52), (0, 1.02), (-w, .52)], .16)
    tam([(x, z - .07) for x, z in inset(ngoai, -.05)], son('#0a62b8', '#084b91'), -.2, .1, .02); tam(inset(ngoai, -.05), son('#0f7fd8', '#0a62b8'), -.18, .1, .02); tam(ngoai, son('#8fdcff', '#5fc3f7'), -.1, .1, .02)
    tam(a([(-w + .07, .5), (0, .93), (w - .07, .5), (0, .1)], .09), son('#e2f8ff'), -.06, .05, .004); tam(a([(w - .07, .4), (w - .07, -.58), (.05, -1.02), (.05, .0)], .08), son('#55b9f5'), -.06, .05, .004)
    lua(.78, 0, -.13, .0, tia=False)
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
# ---------- cảnh cho màn thưởng: đỉnh đảo, cờ, lửa trại, đèn lồng ----------
def da(loc, r, m=('#aebccd', '#7f92ab'), seed=0, det=(1, 1, .7)):
    """Tảng đá đẽo cạnh."""
    q = random.Random(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * det[0], v.co.y * det[1], v.co.z * det[2])) * q.uniform(.86, 1.12)
    me = bpy.data.meshes.new('da'); bm.to_mesh(me); bm.free(); o = _add(me, son(*m), loc, (0, 0, q.uniform(0, 360)))
    b = o.modifiers.new('b', 'BEVEL'); b.width = r * .12; b.segments = 2; return o
def ngon_lua(loc, s=1, xoay=0):
    with group('lua', loc, (0, 0, xoay)): lua(s, tia=False)
def co_(x, y, z, m, r=.05):
    """Khóm cỏ ba lá."""
    for a in (-28, 0, 26): tam(doi(la(.2, .07), 0, 0, 1, a), m, 0, .03, .01, x, z, res=1).location.y = y
def bac_da(n, w, x, y0, z0, dy, dz, m=('#e4ebf3', '#a9bad0')):
    for i in range(n): box((w - i * .05, dy * 1.12, dz * (i + 1)), (x, y0 + i * dy, z0 + dz * (i + 1) / 2), son(*m), .025)
def dinh():
    CO, DAT = son('#5fce3e', '#2f9e3a'), son('#c98350', '#9a5636')
    island(1.72, CO, DAT, seed=21, depth=1.5, squash=.78)
    # tầng đất thứ hai
    wob = lambda a, t: 1 + .04 * math.sin(3 * a + 1) + .03 * math.sin(7 * a)
    lathe([(0, 0), (1.04, 0), (1.06, .1), (.98, .42), (.9, .46), (0, .46)], son('#d8935c', '#a5613c'), (0, .24, 0), wobble=wob, seg=140); lathe([(0, .5), (.84, .5), (.95, .485), (1.02, .44), (1.03, .38), (.98, .33), (.92, .36), (0, .36)], CO, (0, .24, 0), wobble=lambda a, t: (wob(a, t), -.05 * (.5 + .5 * math.sin(13 * a)) if .5 < t < .95 else 0), seg=180)
    # bệ đá tròn
    for r, z, h, m in ((.76, .5, .14, ('#cfdae7', '#93a7c1')), (.66, .64, .13, ('#e6edf5', '#aabcd2'))): cyl(r, h, (0, .24, z + h / 2), son(*m), .03, seg=90)
    torus(.61, .035, (0, .24, .775), 'kvang'); cyl(.56, .02, (0, .24, .775), son('#2470f2', '#1449b8'), .005, seg=90)
    for i in range(20):
        a = math.tau * i / 20; o = box((.03, .02, .1), (.665 * math.cos(a), .24 + .665 * math.sin(a), .7), son('#93a7c1', '#6f86a5'), .005, (0, 0, math.degrees(a) + 90))
    # bậc đá nhô ra trước mô đất, hai bên có thành
    n, y0, y1 = 7, -1.3, -.56
    for i in range(n):
        h = .1 + .64 * (i + 1) / n; dy = (y1 - y0) / n; box((.6, dy * 1.1, h), (0, y0 + dy * (i + .5), h / 2), son(*(('#eef3f9', '#b3c3d8') if i % 2 else ('#dde6f0', '#a3b5cd'))), .02)
    for s in (-1, 1):
        x = s * .37; plate([(y0 - .02, 0), (y1, 0), (y1, .8), (y0 - .02, .2)], .11, son('#cfdae7', '#8ea3be'), (x, 0, 0), (90, 0, 90), .025)
        x, y = s * .52, -1.24; box((.25, .25, .1), (x, y, .05), son('#cfdae7', '#93a7c1'), .03); box((.17, .17, .26), (x, y, .2), son('#e6edf5', '#aabcd2'), .03); box((.26, .26, .08), (x, y, .35), son('#cfdae7', '#93a7c1'), .03)
        lathe([(0, 0), (.07, 0), (.14, .08), (.155, .13), (0, .13)], 'kvang', (x, y, .39), seg=40); ngon_lua((x, y - .02, .66), .22)
    # cột cờ bên phải
    x, y = .88, .42; cyl(.17, .14, (x, y, .5), son('#e6edf5', '#aabcd2'), .04); cyl(.036, 2.0, (x, y, 1.45), 'kvang', .01); ball(.085, (x, y, 2.5), son(*P['kvang'])); torus(.05, .02, (x, y, .62), 'kvang')
    # hồ nhỏ và thác đổ khỏi mép trái
    n1, n2, n3 = son('#5cc9f8', '#2a9fe6'), son('#ffffff', phat=True), son('#2f9fe8', '#1c7fc9')
    cyl(.33, .02, (-1.12, -.34, .01), son('#e6edf5', '#aabcd2'), .008).scale = (1.12, 1.35, 1); cyl(.31, .03, (-1.12, -.34, .015), n1, .008).scale = (1.05, 1.3, 1)
    q = [(-1.32, .03), (-.98, .03), (-.98, -.62), (-1.02, -.8), (-1.08, -.7), (-1.13, -.95), (-1.2, -.78), (-1.26, -.86), (-1.32, -.66)]; tam(round_poly(q[::-1], .05), n1, .99, .08, .03); tam(rr(.07, .6, .03, 6, -1.29, -.3), n3, 1.0, .06, .01); tam(rr(.05, .5, .024, 6, -1.0, -.25), n3, 1.0, .06, .01)
    for dx, z0, z1 in ((-1.21, -.06, -.42), (-1.13, -.2, -.7), (-1.06, -.02, -.3)): tube([(dx, -1.03, z0), (dx, -1.03, z1)], .015, n2)
    for i in range(4): co_(-1.42 + i * .02, -.55 + i * .12, .0, 'luc')
    # cây, hoa, đá, xu
    tree((-1.28, .52, 0), 1.25, son('#35b233', '#1c8a3a')); tree((-.98, .9, 0), .95, son('#7ed64a', '#46ab3a')); tree((1.45, .55, 0), .8, son('#35b233', '#1c8a3a')); bush((1.2, -.55, 0), 1.5, son('#35b233', '#1c8a3a')); bush((-.74, -.94, 0), .8, son('#7ed64a', '#46ab3a')); bush((.72, .75, .48), 1.2, son('#35b233', '#1c8a3a')); bush((-.82, .62, .48), 1.4, son('#7ed64a', '#46ab3a'))
    for i, q in enumerate(((1.42, -.2, .05, .16), (1.0, -.88, .04, .12), (-.62, -.52, .04, .1), (.9, -.42, .04, .1))): da(q[:3], q[3], seed=i)
    for x, y, c in ((.88, -1.08, '#ffffff'), (1.38, -.62, '#ffd23f'), (-.72, -1.18, '#ff6aa8'), (-1.5, .1, '#ffffff'), (1.12, -.98, '#ff6aa8')): flower((x, y, 0), son(c), .17)
    for x, y in ((.92, -.86), (1.06, -.8)): cyl(.075, .03, (x, y, .03), 'kvang', .01)
def co_level():
    """Lá cờ đang bay, mép trái dính cột."""
    n = 40; F = lambda t: (2.5 * t, .26 * math.sin(t * 9.4 + .5) * (.3 + t)); H = lambda t: .88 - .12 * t
    bm = bmesh.new()
    def dai(k0, k1, m, dy, t0=0, t1=1):
        bm = bmesh.new(); R = []
        for i in range(n + 1):
            t = t0 + (t1 - t0) * i / n; x, y = F(t); h = H(t); zc = .07 * math.sin(t * 6.4) - .05 * t
            R.append([bm.verts.new((x, y + dy, zc + h * k)) for k in (k0, k1)])
        for a, b in zip(R, R[1:]): bm.faces.new((a[0], b[0], b[1], a[1]))
        me = bpy.data.meshes.new('co'); bm.to_mesh(me); bm.free(); me.shade_smooth(); o = _add(me, son(*m), (0, 0, 0), (0, 0, 0)); q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = .04; return o
    bm.free(); dai(-1, 1, P['kvang'], 0); dai(-.86, .86, ('#2470f2', '#1a57d0'), -.05, .04, .955); dai(-.72, -.66, ('#7fb4ff', '#4f8df0'), -.08, .09, .905); dai(.66, .72, ('#7fb4ff', '#4f8df0'), -.08, .09, .905)
    for i in range(13): t = .04 + i * .076; x, y = F(t); z = .07 * math.sin(t * 6.4) - .05 * t - H(t); tam(doi(GIOT, 0, 0, .17), 'kvang', 0, .05, .02, x, z - .03).location.y = y
    for z in (-.62, 0, .62): torus(.075, .025, (-.04, 0, z), 'kthep', (90, 0, 90))
def lua_trai():
    CO, DAT = son('#4fae57', '#2f7f52'), son('#a8684a', '#7a4438')
    island(2.5, CO, DAT, seed=33, depth=1.0, squash=.55)
    f = (-.72, -.28)
    cyl(.6, .03, (*f, .015), son('#7a4a3a', '#553029'), .01, seg=60); cyl(.42, .05, (*f, .02), son('#3d2a33', '#2a1d26'), .01)
    for i in range(11): a = math.tau * i / 11 + .2; da((f[0] + .56 * math.cos(a), f[1] + .5 * math.sin(a), .06), .125 + .02 * (i % 3), ('#b9c4d6', '#8293ad'), i, (1.15, .9, .85))
    for a in (20, 75, 140, -20): cyl(.065, .78, (f[0], f[1], .13), 'gosam', .02, (78, 0, a)); cyl(.05, .79, (f[0], f[1], .13), son('#f0b878', '#c98850'), .01, (78, 0, a))
    # than hồng dưới lửa
    for i in range(7): a = i * 2.4; ball(.06, (f[0] + .16 * math.cos(a), f[1] - .1 + .12 * math.sin(a), .16), son('#ff7a2a', phat=True) if i % 2 else son('#ffc23f', phat=True), (1.2, 1, .7))
    # giá treo ấm
    for a, dx, dy in ((0, -.66, .18), (0, .62, .2)): tube([(f[0] + dx, f[1] + dy, 0), (f[0] + dx * .92, f[1] + dy, 1.5)], .035, 'go'); tube([(f[0] + dx * .92, f[1] + dy, 1.5), (f[0] + dx * 1.12, f[1] + dy, 1.68)], .03, 'go'); tube([(f[0] + dx * .92, f[1] + dy, 1.5), (f[0] + dx * .74, f[1] + dy, 1.66)], .03, 'go')
    tube([(f[0] - .74, f[1] + .19, 1.56), (f[0] + .7, f[1] + .19, 1.56)], .032, 'gosam')
    # lều
    with group('leu', (1.55, .42, 0), (0, 0, -16)):
        v = [(-.72, 0), (.72, 0), (0, 1.12)]
        plate(round_poly(v, .04), 1.0, son('#f03a2f', '#a81519'), (0, .1, .56 - .56), bevel=.03)
        plate(round_poly([(-.66, .02), (.66, .02), (0, 1.03)], .03), .04, son('#ff6a4a', '#d23a24'), (0, -.42, 0), bevel=.01); plate(round_poly([(-.34, .02), (.34, .02), (0, .8)], .03), .04, son('#ffcf5a', phat=True), (0, -.45, 0), bevel=.01)
        for s in (-1, 1): plate([(s * .02, .8), (s * .34, .02), (s * .56, .02)][::s], .05, son('#ffe9c9', '#dba878'), (0, -.48, 0), bevel=.01)
        tube([(0, -.5, 1.1), (0, .62, 1.1)], .035, 'go'); ball(.06, (0, -.52, 1.12), son(*P['kvang']))
    lamp((1.45, -.35, .35), 9, r=.1)
    # khúc gỗ ngồi
    with group('go', (.62, -.9, .15), (0, 0, 8)):
        cyl(.17, 1.0, (0, 0, 0), 'go', .03, (0, 90, 0)); 
        for s in (-1, 1): cyl(.14, .02, (s * .505, 0, 0), son('#f3c890', '#cf9458'), .005, (0, 90, 0)); cyl(.075, .03, (s * .505, 0, 0), son('#d99b5c', '#b07440'), .005, (0, 90, 0))
    # ấm nước cạnh lửa
    with group('am', (-1.72, -.5, 0), scale=.9):
        lathe([(0, 0), (.22, 0), (.27, .08), (.25, .24), (.15, .33), (0, .34)], 'kthep', seg=48); ball(.04, (0, 0, .37), son(*P['kden'])); tube([(.2, -.02, .12), (.34, -.03, .2), (.38, -.03, .3)], .035, 'kthep', smooth=True); tube([(-.18, 0, .3), (-.1, 0, .5), (.1, 0, .5), (.18, 0, .3)], .022, 'kden', smooth=True)
    # ba lô, đàn, cây, nấm
    with group('balo', (.78, .28, 0), (0, 0, 10)): box((.42, .28, .5), (0, 0, .25), son('#1b62e6', '#1243ad'), .1); box((.34, .1, .24), (0, -.17, .17), son('#149cf2', '#0b6fd0'), .05); box((.44, .3, .14), (0, 0, .47), son('#1243ad', '#0d2f80'), .06); cyl(.09, .5, (0, 0, .6), son('#ffc21a', '#f08f0a'), .04, (0, 90, 0))
    for x, y, h, c in ((-2.05, .32, 1.5, ('#2f8f5b', '#1f6b52')), (-1.62, .72, 1.15, ('#3fa865', '#2a7d58')), (2.2, .3, 1.05, ('#2f8f5b', '#1f6b52')), (.1, .95, 1.0, ('#3fa865', '#2a7d58'))): tree((x, y, 0), h, son(*c), 'gosam', 'cone')
    for x, y, s, c in ((-2.12, -.2, 1.3, ('#2f8f5b', '#1f6b52')), (2.12, -.38, 1.4, ('#2f8f5b', '#1f6b52')), (-.05, -1.12, .9, ('#3fa865', '#2a7d58'))): bush((x, y, 0), s, son(*c))
    for x, y, s in ((-1.4, -.85, 1), (-1.55, -.78, .7), (1.75, -.72, .9)): cyl(.03 * s, .12 * s, (x, y, .06 * s), 'kem', .01); lathe([(0, .1 * s), (.09 * s, .1 * s), (.085 * s, .15 * s), (.04 * s, .2 * s), (0, .21 * s)], 'do', (x, y, 0), seg=30)
    lamp((f[0], f[1] - .25, .75), 60, r=.12)
def den(sang):
    """Đèn lồng Hội An, móc ở mép trên giữa."""
    v = ('#ff4a36', '#c81d1e') if sang else ('#7f8fb0', '#5a6a8f'); k = 'kvang' if sang else ('#a9b7d2', '#7787a8')
    k = k if isinstance(k, str) else son(*k); r = [(0, -.66), (.3, -.66)] + [(.3 + .43 * math.cos(a) ** .8, -.01 + .65 * math.sin(a)) for a in (math.pi * (i / 16 - .5) for i in range(1, 16))] + [(.3, .64), (0, .64)]
    lathe(r, son(*v), wobble=lambda a, t: 1 - .055 * abs(math.sin(5 * a)), seg=200)
    if sang: tam(tron(svg('M100 34 C120 62 140 84 136 118 C132 146 118 160 100 160 C82 160 68 146 64 118 C62 100 74 92 78 74 C84 80 88 84 90 90 C98 74 102 56 100 34 Z', .0066, 100, 100)[0], .03), son('#ffd84a', '#ffb21f', phat=True), .8, .05, .01)
    for i in range(10): a = math.tau * (i + .5) / 10 * 1; tube([(q * 1.0 * math.cos(a), q * 1.0 * math.sin(a), z) for q, z in r[1:-1]], .016, k)
    for z in (.68, -.7): cyl(.31, .1, (0, 0, z), k, .03)
    tube([(0, 0, .72), (0, 0, 1.26)], .02, son('#7a3517', '#5b250f')); torus(.07, .022, (0, 0, 1.3), k, (90, 0, 0)); ball(.085, (0, 0, -.82), k)
    for x in (-.1, -.05, 0, .05, .1): tube([(x * .5, 0, -.86), (x, 0, -1.42)], .024, son(*(('#ffc21a', '#f08f0a') if sang else ('#93a3c4', '#6b7ba0'))))
def canh_thuong(only=()):
    J = dict(dinh=(lambda: dinh(), 0, 1200, 1100, 19, dict()), co=(co_level, 0, 520, 400, 6, {}), **{'lua-trai': (lua_trai, 1, 1200, 700, 19, {}), 'den-sang': (lambda: den(True), 0, 200, 280, 4, {}), 'den-tat': (lambda: den(False), 0, 200, 280, 4, {}), 'lua': (lambda: lua(1.0), 0, 420, 560, 0, dict(bong=False))})
    for n, (f, dem, w, h, p, kw) in J.items():
        if only and n not in only: continue
        reset(bool(dem)); f(); r = vua(p); cam = bpy.context.scene.camera.data; o = bpy.context.scene.camera
        # vật nằm sát đáy (đèn: sát đỉnh) khung w×h
        W = cam.ortho_scale / 1.04; bw, bh = (W, W / r) if r > 1 else (W * r, W); s = max(bw / w, bh / h) * 1.015; cam.ortho_scale = s * max(w, h); du = (s * h - bh) / 2 * .98
        o.location += o.matrix_world.to_3x3() @ Vector((0, -du if n.startswith('den') else du if n in ('dinh', 'lua-trai', 'lua') else 0, 0)); ve(f'{OUT}/thuong/{n}.webp', w, h, quality=86, **kw)
# ---------- rương, cúp, sao, tim, xu, mây ----------
def ruong(mo):
    W, D, H = 1.9, 1.2, .84; g1, g2, gd = son('#cf8140', '#9d5626'), son('#bd7034', '#8a4a20'), son('#6d3a1c', '#4d2712')
    def dinh_(x, z, y=-D / 2 - .07): khong_bong(ball(.034, (x, y, z), son(*P['kvang'])))
    for i in range(3): box((W, D, H / 3 - .012), (0, 0, H * (i + .5) / 3), g1 if i % 2 else g2, .025)
    for x, z in ((-.62, .14), (.1, .42), (.64, .68), (-.2, .7)): khong_bong(box((.22, .02, .018), (x, -D / 2 - .004, z), gd, .006))
    box((W + .12, D + .12, .15), (0, 0, .075), 'kvang', .035); box((W + .12, D + .12, .13), (0, 0, H), 'kvang', .035)
    for x in (-.9, .9):
        for y in (-.56, .56): box((.2, .2, H), (x, y, H / 2), 'kvang', .035)
    for x in (-.45, .45): box((.17, D + .07, H), (x, 0, H / 2), 'kvang', .03)
    for x in (-.93, -.45, .45, .93): dinh_(x, .3, -D / 2 - (.06 if abs(x) > .5 else .035)); dinh_(x, .56, -D / 2 - (.06 if abs(x) > .5 else .035))
    for s in (-1, 1): torus(.13, .035, (s * 1.02, 0, .46), 'kvang', (0, 90, 0))
    with group('nap', (0, D / 2, H + .06), ((-68 if mo else 0), 0, 0)):
        R = D / 2; ang = lambda i, n=5: math.pi * i / n
        def cung(r0, r1, a0, a1, k=8): return ccw([(-R + r1 * math.cos(a0 + (a1 - a0) * i / k), r1 * 1.06 * math.sin(a0 + (a1 - a0) * i / k)) for i in range(k + 1)] + [(-R + r0 * math.cos(a1 - (a1 - a0) * i / k), r0 * 1.06 * math.sin(a1 - (a1 - a0) * i / k)) for i in range(k + 1)])
        for i in range(5): plate(cung(R - .1, R, ang(i) + .012, ang(i + 1) - .012), W, g1 if i % 2 else g2, (0, 0, 0), (90, 0, 90), .012, res=2)
        for x in (-.9, .9): plate(cung(0, R - .05, 0, math.pi, 24), .1, g2, (x, 0, 0), (90, 0, 90), .01, res=1)
        for x, w in ((-.9, .2), (.9, .2), (-.45, .17), (.45, .17)): plate(cung(R - .02, R + .045, 0, math.pi, 30), w, 'kvang', (x, 0, 0), (90, 0, 90), .02, res=2)
        for x in (-.9, -.45, .45, .9):
            for i in (1, 2, 3, 4): a = ang(i); khong_bong(ball(.032, (x, -R + (R + .05) * math.cos(math.pi - a), (R + .05) * 1.06 * math.sin(a)), son(*P['kvang'])))
        box((W + .1, .1, .1), (0, -D - .0, .05), 'kvang', .03)
        if mo: tam(doi(inset(KHIEN, .1), 0, 0, .17), 'kvang', D + .08, .08, .02, 0, .06, res=1)
    # khóa hình khiên của Ớt
    with group('khoa', (0, -D / 2 - .08, H - .02), scale=.26): tam(inset(KHIEN, -.1), son('#b5650a', '#8a4603'), .02, .3, .06); vien(KHIEN, 'kvang', .24, .16, .3, .08, res=0); tam(inset(KHIEN, .2), 'lam', .06, .16, .02); tam(gop(ring2(.24, 30, 0, .16), [(-.1, .1), (.1, .1), (.18, -.5), (-.18, -.5)]), 'cham', .12, .08, .02)
    if mo:
        box((W - .1, D - .1, .1), (0, 0, H - .04), gd, .01); r = random.Random(4)
        blob([(x, y, H - .06 + z, q) for x, y, z, q in ((0, .1, .12, .42), (.45, .1, .06, .36), (-.45, .1, .06, .36), (.7, .05, 0, .26), (-.7, .05, 0, .26), (0, -.2, .02, .34))], 'kvang', voxel=.04, smooth=4)
        for i in range(34): x = r.uniform(-.8, .8); y = r.uniform(-.5, .1); xu3((x, y, H + .34 - .3 * x * x - .55 * (y - .1) ** 2 + r.uniform(-.02, .04)), .16, (r.uniform(35, 88), r.uniform(-34, 34), 0))
        with group('mien', (-.36, -.16, 1.34), (-8, -14, 0), .5): vuong_mien()
        for x, y, z, q, m, n in ((.2, -.4, 1.12, .17, '#ff4f6a', 6), (.58, -.3, 1.14, .2, '#35c4ff', 8), (-.68, -.42, 1.0, .13, '#4fd05a', 6), (.36, -.2, 1.38, .13, '#b07bff', 6)): ngoc_quy(q, m, x, z, -y, n, None)
        for i in range(13): t = i / 12; ball(.048, (-.12 + .62 * t, -.6 - .1 * math.sin(math.pi * t), 1.02 - .34 * math.sin(math.pi * t)), son('#ffffff', '#cdd9f0'))
        for x, y, a in ((1.18, -.5, 8), (1.34, -.28, 70), (-1.2, -.42, 12), (-1.02, -.72, 4), (.82, -.86, 6)): xu3((x, y, .06 if a < 40 else .16), .16, (a, 0, 20))
        ngoc_quy(.13, '#ff4f6a', 1.02, .1, .78, 6, None)
def xu3(loc, r, rot=(0, 0, 0)):
    with group('xu', loc, rot): cyl(r, r * .3, (0, 0, 0), 'kvang', r * .07, seg=40); torus(r * .78, r * .08, (0, 0, r * .15), 'kvang')
def cup():
    # đế hai tầng men xanh
    for r, z, h in ((.86, 0, .26), (.68, .26, .24)):
        lathe([(0, z), (r, z), (r, z + h * .22), (r * .95, z + h * .3), (r * .92, z + h * .82), (r * .96, z + h * .9), (r * .96, z + h), (0, z + h)], 'kvang', seg=80); cyl(r * .93, h * .5, (0, 0, z + h * .56), 'lam', .01, seg=80)
    tam(rr(.62, .2, .05), 'kvang', .72, .1, .03, 0, .4, res=0)
    lathe([(0, .5), (.5, .5), (.42, .58), (.2, .68), (.13, .82), (.12, .92), (.22, .98), (.24, 1.05), (.2, 1.12), (.3, 1.18), (0, 1.2)], 'kvang', seg=80)
    # thân cúp, nửa dưới khía múi
    lathe([(0, 1.12), (.28, 1.15), (.52, 1.28), (.7, 1.5), (.78, 1.74), (.75, 1.76), (0, 1.76)], 'kvang', wobble=lambda a, t: 1 + .035 * abs(math.sin(9 * a)), seg=216)
    lathe([(0, 1.7), (.79, 1.72), (.81, 1.78), (.79, 1.84), (.84, 2.1), (.9, 2.36), (.97, 2.4), (.99, 2.46), (.96, 2.52), (.88, 2.5), (.8, 2.3), (0, 2.2)], 'kvang', seg=96)
    for s in (-1, 1):  # quai cuộn
        tube([(s * .82, 0, 2.2), (s * 1.12, 0, 2.36), (s * 1.4, 0, 2.22), (s * 1.38, 0, 1.86), (s * 1.1, 0, 1.6), (s * .84, 0, 1.5), (s * .66, 0, 1.44)], .085, 'kvang', smooth=True, radii=[1.1, 1, 1.05, 1, .9, .8, .7]); tube([(s * 1.38, 0, 2.2), (s * 1.5, 0, 2.36), (s * 1.42, 0, 2.5), (s * 1.3, 0, 2.44)], .055, 'kvang', smooth=True, radii=[1.2, 1, .8, .7])
    with group('huy', (0, -.86, 1.98), (-6, 0, 0), .34): tam(inset(KHIEN, -.08), son('#b5650a', '#8a4603'), .0, .2, .04); vien(KHIEN, 'kvang', .18, .14, .2, .07, res=0); tam(inset(KHIEN, .16), 'do', .05, .1, .01); tam(tron(star2(.62, .32), .08), 'kvang', .18, .14, .06, 0, .06, res=0)
    for s in (-1, 1): nguyet_que(s, 'luc', R=1.36, a0=-70, a1=38, n=9, cz=1.42, y=.2, k=1.25)
    tam(tron(star2(.62, .32), .07), 'kvang', .1, .3, .1, 0, 2.98, res=0); tam(tron(star2(.36, .19), .04), son('#fff0a8', '#ffd84a'), .16, .1, .03, 0, 2.98)
    for x, z, k in ((-.86, 2.96, .15), (.9, 2.9, .19)): tam(star2(k, k * .4, 4, .01), son('#fff3b0', '#ffd84a'), .2, .05, .01, x, z)
def sao_to(day_=True):
    p = tron(star2(1.0, .56), .13)
    if day_: tam([(x, z - .1) for x, z in inset(p, -.07)], son('#b5650a', '#8a4603'), -.05, .2, .03); tam(inset(p, -.07), son('#c97410', '#a85a06'), -.03, .2, .03); tam(p, 'kvang', .12, .3, .16, res=0); tam(tron(star2(.5, .28), .07), son('#ffe067', '#ffc21a'), .17, .08, .02); khong_bong(tam(doi(rr(.05, .2, .025), -.27, .22, 1, -52), son('#ffffff', phat=True), .3, .03, .005))
    else: tam(inset(p, -.07), son('#c3cfe6', '#9aabcb'), 0, .16, .03); vien(inset(p, -.05), son('#dfe7f5', '#aebddb'), .1, .06, .06, .02); tam(inset(p, .05), son('#8b9cc0', '#7384aa'), .02, .02, .004)
TIM = heart2(1.05); NUT = [(.05, 1.3), (-.12, .62), (.16, .34), (-.16, .02), (.13, -.3), (-.02, -1.4)]
def tim(phan=None, bang_=False):
    p = TIM
    if phan: k = -1 if phan == 'trai' else 1; p = giao(p, ccw(NUT + [(k * 3, -1.4), (k * 3, 1.3)]))[0]
    tam([(x, z - .09) for x, z in p], son('#a30f22', '#7d0a1a'), -.06, .3, .05); tam(p, son('#ff3d55', '#d81f3c'), .12, .34, .14 if not phan else .1, res=5); 
    if phan != 'phai': khong_bong(tam(doi(la(.42, .1), -.66, .28, 1, -8), son('#ffb3be', phat=True), .32, .03, .01))
    if bang_:
        for a in (38, -38):
            with group('b', (0, -.34 - (.05 if a < 0 else 0), .02), (0, a, 0)):
                tam(rr(1.5, .36, .18), son('#ffd9a8', '#eab47c'), 0, .07, .03); tam(rr(.44, .34, .04), son('#ffc48a', '#e09f66'), .02, .05, .01)
                for x in (-.58, -.46, .46, .58):
                    for z in (-.07, .07): khong_bong(bi(.022, son('#d99a62', '#d99a62'), x, z, .02, (1, .4, 1)))
def dong_xu():
    tam(ring2(1, 90), son('#f0a015', '#c4720a'), .11, .22, .04)
    for q in (1, -1):
        with group('mat', rot=(0, 0, 0 if q > 0 else 180)):
            vien(ring2(1, 90), 'kvang', .17, .14, .1, .05, res=0); tam(ring2(.85, 90), son('#ffd23f', '#f5a50f'), .135, .06, .01); p = doi(SET, 0, 0, .56, 6); tam([(a + .02, b - .05) for a, b in p], son('#c97410', '#a85a06'), .15, .04, .005); tam(p, son('#fff6cf', '#ffe07a'), .18, .06, .02)
def may_(co, m, dem=False): blob([(x, y, z, r) for x, y, z, r in co], son(*m), voxel=.045, smooth=6)
def do_thuong(only=()):
    from PIL import Image
    def lam(n, f, w, h, cam, **k):
        if only and n not in only: return
        reset(); f(); (khung(*cam) if cam else vua(k.pop('p', 6))); ve(f'{OUT}/thuong/{n}.webp', w, h, quality=k.pop('q', 87), **k)
    for n, m in (('ruong-dong', 0), ('ruong-mo', 1)):
        if only and n not in only: continue
        reset()
        with group('r', rot=(0, 0, 20)): ruong(m)
        khung(3.3, .0, 1.06, 13); ve(f'{OUT}/thuong/{n}.webp', 900, 800, quality=86)
    if not only or 'cup-to' in only: reset(); cup(); khung(3.95, 0, 1.76, 6); ve(f'{OUT}/thuong/cup-to.webp', 700, 800, quality=86)
    lam('sao-day', lambda: sao_to(), 320, 320, (2.3, 0, -.02, 0)); lam('sao-rong', lambda: sao_to(False), 320, 320, (2.3, 0, -.02, 0))
    for n, a in (('tim-trai', ('trai',)), ('tim-phai', ('phai',)), ('tim-bang', (None, True))): lam(n, lambda a=a: tim(*a), 420, 420, (2.45, 0, -.02, 2))
    def mua():
        may_([(0, 0, .3, .62), (.62, 0, .1, .46), (-.66, 0, .12, .5), (.3, -.1, .56, .44), (-.3, 0, .62, .44), (1.12, 0, -.06, .32), (-1.16, 0, -.04, .33)], ('#9fb1cc', '#7388ab'))
        for i, x in enumerate((-.95, -.5, -.06, .4, .86)): tam(doi(GIOT, x, -.72 - .22 * (i % 2), .44, -12), son('#58c1f7', '#2a93dd'), .1, .1, .04); khong_bong(tam(doi(la(.1, .02), x - .045, -.74 - .22 * (i % 2), 1, 8), son('#ffffff', phat=True), .2, .02, .004))
    lam('may-mua', mua, 700, 420, (3.7, 0, .02, 4))
    if not only or 'may-nen' in only:  # dải mây ghép được hai đầu, dùng làm mask
        L = 9.6; r = random.Random(11); C_ = [(L * i / 15, r.uniform(.5, .82), r.uniform(-.1, .16)) for i in range(15)]; reset()
        g = unary_union([Polygon(ring2(q, 60, x + d - L / 2, z)) for x, q, z in C_ for d in (-L, 0, L)] + [Polygon([(-9, -3), (9, -3), (9, .1), (-9, .1)])]); tam(lon(g), 'trang', 0, .05, .004); khung(L, 0, -.06, 0); ve(f'{OUT}/thuong/may-nen.webp', 2400, 520, bong=False, quality=60)
    if not only or 'xu' in only:
        o = Image.new('RGBA', (960, 160))
        for i in range(6):
            reset()
            with group('x', rot=(0, 0, i * 30)): dong_xu()
            khung(2.2, 0, 0, 0); p = f'{OUT}/thuong/xu.webp'; o.paste(ve(p, 160), (i * 160, 0))
        o.save(p, 'WEBP', quality=90, method=6)
NHOM = {k: v for k, v in dict(huy=huy, bang=bang, so=so, thuong=thuong, nen=nen, giay=giay, canh=canh_thuong, vat=do_thuong).items()}
if __name__ == '__main__':
    a = sys.argv[1:]
    if a: NHOM[a[0]](a[1:])
    else: [f() for f in NHOM.values()]
