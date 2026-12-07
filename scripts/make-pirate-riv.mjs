// Dựng cảnh hải tặc thành file Rive: node scripts/make-pirate-riv.mjs → public/pirate.riv (+ public/pirate.svg dự phòng)
// Vẹt hải tặc (cùng dáng với Ớt trong parrot.mjs, lông xanh lá, mũ ba góc, bịt mắt, khuyên tai, móc câu) đứng ở mũi tàu,
// tàu gỗ có buồm vá và cờ, sóng hai lớp trôi liên tục. Phong cách phẳng: mỗi khối một mảng sáng, một mảng tối cùng tông.
// Máy trạng thái "Pirate": số mood (0 lướt vào, 1 chờ, 2 đắc ý, 3 tức tối, 4 khoái chí) + trigger hit (tàu rung).
// Khung 420×320; tàu lướt vào màn hình do CSS dịch cả canvas, file này chỉ lo chuyển động tại chỗ.
import { writeFileSync } from 'node:fs'
import { createRiv, P, deg } from './riv.mjs'

const W = 420, H = 320
const R = createRiv({ name: 'Pirate', width: W, height: H })
const svg = [] // bản SVG song song (tư thế nghỉ)
const fmt = n => Math.round(n * 10) / 10
const node = (nm, parent, pivot, o) => R.node(nm, parent, pivot, o)
const path = (nm, parent, pivot, d, style, o) => { svg.push(style.fill ? `<path d="${d}" fill="${style.fill}"${o?.opacity === 0 ? ' opacity="0"' : ''}/>` : `<path d="${d}" fill="none" stroke="${style.stroke}" stroke-width="${style.width ?? 3}" stroke-linecap="round"${o?.opacity === 0 ? ' opacity="0"' : ''}/>`); return R.path(nm, parent, pivot, d, style, o) }
const ell = (nm, parent, cx, cy, rx, ry, fill, o) => { svg.push(`<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${fill}"${o?.opacity === 0 ? ' opacity="0"' : ''}/>`); return R.ellipse(nm, parent, cx, cy, rx, ry, fill, o) }
const rect = (nm, parent, x, y, w, h, r, fill) => { svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`); return R.rect(nm, parent, x, y, w, h, r, fill) }

const C = {
  seaBack: '#1d6fa5', seaBackD: '#185d8c', seaFront: '#2b8fd0', seaFrontD: '#2377b0', foam: '#e8f6ff',
  hull: '#8c4b26', hullD: '#6e3819', hullL: '#a65f33', plank: '#5e2f15', trim: '#f4b42a', trimD: '#c98a12', port: '#2b1a10', portIn: '#ffcf5a',
  mast: '#7a3f1f', mastD: '#5e2f15', sail: '#f6ecd2', sailD: '#e2d2a8', patch: '#d9c08a', stitch: '#a88a52', flag: '#24262d', bone: '#f6ecd2',
  green: '#43b35d', greenD: '#2f9148', wing: '#26864a', wingAcc: '#2e86c1', belly: '#ffe08a', beak: '#ffb703', beakD: '#fb8500', mouth: '#7a1f2b', tongue: '#ff7b8a',
  pupil: '#22303a', brow: '#1d5e30', hat: '#2a2c33', hatL: '#3a3d46', gold: '#f4b42a', skull: '#f6ecd2', patchC: '#1c1d22', hook: '#c9d3da', hookD: '#93a2ad', cheek: '#ff9f80',
}

// ---------- nút (cha trước con) ----------
const shipBob = node('shipBob', null, [210, 250])        // lớp biển: nhấp nhô
const shipHit = node('shipHit', shipBob, [210, 250])     // lớp hit: rung khi bị trúng
const sailN = node('sail', shipHit, [203, 108])
const flagN = node('flag', shipHit, [212, 30])
const waveB = node('waveBack', null, [0, 250])
const waveF = node('waveFront', null, [0, 278])
// vẹt: khung gốc 200×300 của parrot.mjs, thu 0,5 và đặt chân lên boong mũi tàu (x 300, y 190)
const S = 0.5, OX = 300 - 100 * S, OY = 190 - 262 * S
const X = x => OX + x * S, Y = y => OY + y * S
const tp = d => { let i = 0; return d.replace(/-?\d*\.?\d+/g, n => fmt(i++ % 2 ? Y(+n) : X(+n))) }
const pirate = node('pirate', shipHit, [X(100), Y(262)])
const wingL = node('wingL', pirate, [X(46), Y(170)]), wingR = node('wingR', pirate, [X(154), Y(170)])
const tailN = node('tail', pirate, [X(100), Y(240)])
const bellyN = node('bellyN', pirate, [X(100), Y(210)])
const head = node('head', pirate, [X(100), Y(140)])
const hat = node('hat', head, [X(100), Y(96)])
// face: mắt, bịt mắt, mỏ, lông mày; dịch ngang + co mắt phía xa để quay 3/4 (giống turn() của Ớt)
const face = node('face', head, [X(100), Y(140)])
const patchN = node('patchN', face, [X(122), Y(140)])
const eyeL = node('eyeL', face, [X(78), Y(138)])
const openL = node('openL', eyeL, [X(78), Y(138)])
const pupL = node('pupL', openL, [X(80), Y(140)])
const browL = node('browL', face, [X(78), Y(112)]), browR = node('browR', face, [X(122), Y(108)])
const beakN = node('beak', face, [X(100), Y(166)])
const mouth = node('mouth', beakN, [X(100), Y(185)], { opacity: 0 })

// ---------- sóng sau ----------
// Sóng hình sin mượt: đỉnh và đáy nối bằng đoạn cong có tiếp tuyến nằm ngang (không gấp khúc như zíc zắc).
const PER_B = 120, PER_F = 150 // chu kỳ (px); hoạt ảnh trôi đúng một chu kỳ nên lặp không thấy chỗ nối
function wavePath(y, amp, per, x0, x1, close = true) {
  let d = `M${x0} ${y - amp}`, up = true
  for (let x = x0; x < x1; x += per / 2) {
    const ny = up ? y + amp : y - amp
    d += ` C${fmt(x + per / 6)} ${up ? y - amp : y + amp} ${fmt(x + per / 3)} ${ny} ${fmt(x + per / 2)} ${ny}`
    up = !up
  }
  return close ? d + ` L${x1 + per} ${H + 10} L${x0} ${H + 10} Z` : d
}
// bọt trên đỉnh sóng: cung ngắn quanh mỗi đỉnh
function foamPath(y, amp, per, x0, x1) {
  let d = ''
  for (let x = x0; x < x1; x += per) d += ` M${fmt(x - per * 0.16)} ${fmt(y - amp * 0.55)} C${fmt(x - per * 0.07)} ${fmt(y - amp * 1.05)} ${fmt(x + per * 0.07)} ${fmt(y - amp * 1.05)} ${fmt(x + per * 0.16)} ${fmt(y - amp * 0.55)}`
  return d.trim()
}
path('seaBack', waveB, [0, 250], wavePath(246, 7, PER_B, -PER_B, W + PER_B), { fill: C.seaBack })
path('seaBackD', waveB, [0, 272], wavePath(268, 5, PER_B, -PER_B - PER_B / 2, W + PER_B), { fill: C.seaBackD })

// ---------- tàu ----------
rect('mast', shipHit, 198, 26, 12, 168, 4, C.mast)
rect('mastD', shipHit, 205, 26, 5, 168, 2, C.mastD)
// cờ đen có xương bắt chéo, bay theo gió
path('flagCloth', flagN, [236, 38], 'M210 24 C226 18 240 30 262 22 C258 34 260 44 266 52 C246 58 230 46 210 52 Z', { fill: C.flag })
path('bone1', flagN, [238, 38], 'M228 30 L248 46', { stroke: C.bone, width: 4 })
path('bone2', flagN, [238, 38], 'M248 30 L228 46', { stroke: C.bone, width: 4 })
ell('flagSkull', flagN, 238, 37, 5.5, 5, C.bone)
// thanh ngang và buồm phồng gió
rect('yardTop', shipHit, 140, 52, 128, 8, 4, C.mastD)
rect('yardBot', shipHit, 146, 160, 116, 7, 3.5, C.mastD)
path('sailCloth', sailN, [203, 108], 'M146 60 C186 54 222 54 262 60 C276 92 276 128 258 162 C222 156 186 156 150 162 C136 128 134 92 146 60 Z', { fill: C.sail })
path('sailShade', sailN, [240, 110], 'M228 57 C240 57 252 58 262 60 C276 92 276 128 258 162 C250 160 242 159 234 158 C248 126 246 90 228 57 Z', { fill: C.sailD })
path('sailPatch', sailN, [170, 132], 'M158 122 L184 120 L186 142 L160 144 Z', { fill: C.patch })
path('stitch', sailN, [170, 132], 'M162 125 L182 124 M163 140 L183 139', { stroke: C.stitch, width: 2 })
// biểu tượng trên buồm: đầu vẹt hải tặc cách điệu (mỏ + bịt mắt) trong vòng tròn
ell('emblem', sailN, 206, 100, 22, 22, C.sailD)
ell('emblemHead', sailN, 206, 98, 15, 14, C.flag)
path('emblemBeak', sailN, [206, 108], 'M200 104 C206 102 212 104 212 110 C212 116 206 120 204 124 C202 118 198 112 200 104 Z', { fill: C.sail })
ell('emblemEye', sailN, 200, 96, 3.5, 3.5, C.sail)
path('emblemPatch', sailN, [212, 96], 'M196 90 L220 100', { stroke: C.sail, width: 2.5 })
// thân tàu: đuôi cao bên trái có ca-bin, mũi vểnh bên phải
path('hull', shipHit, [210, 225], 'M28 158 L118 158 L118 186 L326 186 C348 184 372 174 392 156 C388 212 352 260 298 268 L112 268 C64 262 34 222 28 158 Z', { fill: C.hull })
path('hullLight', shipHit, [200, 200], 'M30 170 C40 182 54 190 72 194 L326 194 C350 192 372 182 390 168 L392 156 C372 174 348 184 326 186 L118 186 L118 158 L28 158 Z', { fill: C.hullL })
path('hullDark', shipHit, [210, 250], 'M50 232 C120 240 300 240 382 214 C368 244 340 264 298 268 L112 268 C84 264 62 250 50 232 Z', { fill: C.hullD })
path('plank1', shipHit, [210, 212], 'M36 206 C120 214 300 214 386 192', { stroke: C.plank, width: 2.5 })
path('plank2', shipHit, [210, 232], 'M46 228 C130 236 300 236 380 212', { stroke: C.plank, width: 2.5 })
path('railTrim', shipHit, [210, 172], 'M28 158 L118 158 L118 186 L326 186 C348 184 372 174 392 156', { stroke: C.trim, width: 5 })
path('railTrimD', shipHit, [210, 176], 'M30 164 L114 164 M120 191 L326 191 C348 189 370 180 388 164', { stroke: C.trimD, width: 2 })
rect('cabinWin', shipHit, 52, 166, 22, 14, 4, C.port); rect('cabinWin2', shipHit, 82, 166, 22, 14, 4, C.port)
for (const [i, x] of [160, 210, 260].entries()) { ell(`port${i}`, shipHit, x, 214, 9, 9, C.trim); ell(`portIn${i}`, shipHit, x, 214, 6, 6, C.port); ell(`portGlow${i}`, shipHit, x - 1.5, 212.5, 2.2, 2.2, C.portIn) }
path('bowsprit', shipHit, [400, 150], 'M384 160 L414 136', { stroke: C.mastD, width: 6 })

// ---------- vẹt hải tặc (khung parrot.mjs qua tp/X/Y) ----------
ell('shadow', pirate, X(100), Y(262), 48 * S, 6 * S, '#00000033')
path('tailG', tailN, [X(92), Y(248)], tp('M88 232 C82 246 85 258 92 263 C96 254 98 244 98 232 Z'), { fill: C.wingAcc })
path('tailR', tailN, [X(104), Y(248)], tp('M102 232 C106 246 104 258 98 263 C110 258 114 246 110 232 Z'), { fill: C.greenD })
path('torso', pirate, [X(100), Y(174)], tp('M100 90 C140 90 164 120 164 162 L164 196 C164 236 138 258 100 258 C62 258 36 236 36 196 L36 162 C36 120 60 90 100 90 Z'), { fill: C.green })
path('torsoShade', pirate, [X(100), Y(224)], tp('M36 190 L36 196 C36 236 62 258 100 258 C138 258 164 236 164 196 L164 190 C156 224 132 240 100 240 C68 240 44 224 36 190 Z'), { fill: C.greenD })
path('torsoLight', pirate, [X(70), Y(120)], tp('M60 118 C70 104 84 97 98 96 C84 104 74 114 68 128 Z'), { fill: '#6cc97f' })
ell('belly', bellyN, X(100), Y(210), 40 * S, 34 * S, C.belly)
rect('footL', pirate, X(70), Y(252), 24 * S, 10 * S, 5 * S, C.beak); rect('footR', pirate, X(106), Y(252), 24 * S, 10 * S, 5 * S, C.beak)
path('wingLa', wingL, [X(44), Y(196)], tp('M44 156 C26 172 25 208 40 230 C56 224 64 202 62 176 Z'), { fill: C.wing })
path('wingLb', wingL, [X(44), Y(216)], tp('M31 204 C32 218 35 225 40 230 C50 226 56 218 58 208 C48 210 38 209 31 204 Z'), { fill: C.wingAcc })
path('wingRa', wingR, [X(156), Y(196)], tp('M156 156 C174 172 175 208 160 230 C144 224 136 202 138 176 Z'), { fill: C.wing })
path('wingRb', wingR, [X(156), Y(216)], tp('M169 204 C168 218 165 225 160 230 C150 226 144 218 142 208 C152 210 162 209 169 204 Z'), { fill: C.wingAcc })
// móc câu bạc ở đầu cánh phải
path('hook', wingR, [X(166), Y(244)], tp('M160 228 L166 236 C178 242 178 258 166 260 C156 261 152 252 158 248'), { stroke: C.hook, width: 6 * S + 1 })
path('hookD', wingR, [X(166), Y(250)], tp('M170 246 C172 252 170 256 166 258'), { stroke: C.hookD, width: 2 })
ell('cheekL', face, X(62), Y(160), 11 * S, 7 * S, C.cheek)
// mắt trái: tròng trắng, con ngươi, ánh sáng; mắt cười (^) ẩn sẵn
ell('white', openL, X(78), Y(138), 17 * S, 17 * S, '#ffffff')
ell('pupil', pupL, X(80), Y(140), 9 * S, 9 * S, C.pupil)
ell('glint', pupL, X(83), Y(136), 3.5 * S, 3.5 * S, '#ffffff')
const happyL = path('happyL', eyeL, [X(78), Y(136)], tp('M66 142 Q78 128 90 142'), { stroke: C.pupil, width: 3 }, { opacity: 0 })
// bịt mắt phải + dây
path('strap', face, [X(110), Y(122)], tp('M70 108 Q104 118 160 150'), { stroke: C.patchC, width: 2.5 })
ell('patch', patchN, X(122), Y(140), 19 * S, 17 * S, C.patchC)
ell('patchShine', patchN, X(116), Y(134), 5 * S, 3 * S, '#4a4c55')
path('browLp', browL, [X(78), Y(110)], tp('M64 114 Q78 104 92 112'), { stroke: C.brow, width: 3 })
path('browRp', browR, [X(122), Y(106)], tp('M108 110 Q122 100 136 108'), { stroke: C.brow, width: 3 })
// khuyên tai vàng
ell('earring', head, X(160), Y(172), 6 * S, 6 * S, C.gold)
ell('earringIn', head, X(160), Y(172), 3.2 * S, 3.2 * S, C.greenD)
// mỏ: hàm dưới, miệng mở (ẩn), mỏ trên
const lower = ell('lower', beakN, X(100), Y(172), 10 * S, 9 * S, C.beakD)
path('jaw', mouth, [X(100), Y(192)], tp('M86 180 Q100 216 114 180 Z'), { fill: C.beakD })
path('mouthIn', mouth, [X(100), Y(190)], tp('M89 182 Q100 208 111 182 Z'), { fill: C.mouth })
ell('tongue', mouth, X(100), Y(196), 6 * S, 4 * S, C.tongue)
path('beakUp', beakN, [X(100), Y(166)], tp('M100 146 C110 146 116 154 116 164 C116 176 108 186 100 194 C92 186 84 176 84 164 C84 154 90 146 100 146 Z'), { fill: C.beak })
path('beakShine', beakN, [X(100), Y(154)], tp('M92 156 Q100 151 108 156'), { stroke: '#fff4cc', width: 1.8 })
// mũ ba góc: vành, chóp, viền vàng, đầu lâu vẹt nhỏ
path('hatBrim', hat, [X(100), Y(100)], tp('M16 116 C24 80 62 82 100 94 C138 82 176 80 184 116 C160 100 128 98 100 106 C72 98 40 100 16 116 Z'), { fill: C.hat })
path('hatCrown', hat, [X(100), Y(80)], tp('M54 98 C56 60 80 46 100 46 C120 46 144 60 146 98 C130 90 70 90 54 98 Z'), { fill: C.hat })
path('hatLight', hat, [X(80), Y(70)], tp('M64 88 C66 66 80 54 96 52 C84 60 76 72 74 88 Z'), { fill: C.hatL })
path('hatTrim', hat, [X(100), Y(98)], tp('M20 112 C30 86 64 88 100 99 C136 88 170 86 180 112'), { stroke: C.gold, width: 2.2 })
ell('hatSkull', hat, X(100), Y(74), 9 * S, 8.5 * S, C.skull)
ell('hatSkullEye1', hat, X(96.5), Y(73), 2.2 * S, 2.4 * S, C.hat); ell('hatSkullEye2', hat, X(103.5), Y(73), 2.2 * S, 2.4 * S, C.hat)
path('hatBones', hat, [X(100), Y(84)], tp('M90 80 L110 88 M110 80 L90 88'), { stroke: C.skull, width: 1.6 })

// ---------- sóng trước (che chân tàu) ----------
path('seaFront', waveF, [0, 280], wavePath(278, 9, PER_F, -PER_F, W + PER_F), { fill: C.seaFront })
path('seaFrontD', waveF, [0, 304], wavePath(300, 6, PER_F, -PER_F - PER_F / 2, W + PER_F), { fill: C.seaFrontD })
path('foam', waveF, [0, 270], foamPath(278, 9, PER_F, -PER_F, W + PER_F), { stroke: C.foam, width: 3.5 })

// ---------- hoạt ảnh ----------
// Biển (lặp 3 giây): tàu nhấp nhô và chòng chành, buồm phồng, cờ bay, sóng trôi đúng một chu kỳ.
R.anim('sea', 180, 1, [
  [shipBob, P.y, [[0, 0], [45, -6], [90, 0], [135, -6], [180, 0]]],
  [shipBob, P.rot, [[0, deg(-1.6)], [90, deg(1.6)], [180, deg(-1.6)]]],
  [sailN, P.sx, [[0, 1], [60, 1.05], [120, 0.98], [180, 1]]],
  [flagN, P.rot, [[0, 0], [30, deg(5)], [60, deg(-3)], [90, deg(4)], [120, deg(-4)], [150, deg(3)], [180, 0]]],
  [flagN, P.sx, [[0, 1], [45, 0.92], [90, 1.04], [135, 0.94], [180, 1]]],
  [waveB, P.x, [[0, 0], [180, PER_B]], 'linear'],
  [waveF, P.x, [[0, 0], [180, -PER_F]], 'linear'],
  [waveB, P.y, [[0, 0], [90, 2], [180, 0]]],
  [waveF, P.y, [[0, 0], [90, -2.5], [180, 0]]],
])
R.anim('blink', 280, 1, [[eyeL, P.sy, [[0, 1], [262, 1], [268, 0.1], [274, 1], [280, 1]]]])
R.anim('hit', 36, 0, [
  [shipHit, P.x, [[0, 0], [4, -10], [10, 7], [16, -4], [24, 2], [36, 0]], 'spring'],
  [shipHit, P.rot, [[0, 0], [4, deg(-4)], [12, deg(3)], [22, deg(-1)], [36, 0]]],
])
// Tư thế vẹt: mỗi mood đặt đủ mọi thuộc tính (giống make-vet-riv.mjs) để đổi trạng thái không sót giá trị cũ.
const REST = [
  [pirate, P.y, 0], [pirate, P.sx, 1], [pirate, P.sy, 1], [pirate, P.rot, 0], [wingL, P.rot, 0], [wingR, P.rot, 0],
  [head, P.rot, 0], [hat, P.rot, 0], [hat, P.y, 0], [browL, P.rot, 0], [browR, P.rot, 0], [browL, P.y, 0], [browR, P.y, 0],
  [pupL, P.x, 0], [pupL, P.y, 0], [openL, P.opacity, 1],
  [face, P.x, 0], [eyeL, P.sx, 1], [patchN, P.sx, 1], [beakN, P.x, 0], [bellyN, P.x, 0], [tailN, P.x, 0], [hat, P.x, 0], [happyL, P.opacity, 0], [mouth, P.opacity, 0], [lower, P.opacity, 1],
]
const key = (h, k) => `${h.name}.${k}`
function mood(name, dur, loop, over = {}, motion = {}) {
  R.anim(name, dur, loop, REST.map(([h, k, v]) => {
    const rest = over[key(h, k)] ?? v, m = motion[key(h, k)]
    return [h, k, m ? m(rest) : [[0, rest], [dur, rest]], m ? 'ease' : 'hold']
  }))
}
// quay 3/4: t > 0 quay sang phải người xem (phía bịt mắt gần hơn), t < 0 sang trái. Mắt phía xa co lại, mỏ lệch nhiều hơn mặt.
const turn = t => ({ [key(face, P.x)]: t * 8, [key(beakN, P.x)]: t * 3, [key(eyeL, P.sx)]: 1 - Math.max(0, t) * 0.3, [key(patchN, P.sx)]: 1 - Math.max(0, -t) * 0.35,
  [key(bellyN, P.x)]: t * 4, [key(tailN, P.x)]: -t * 5, [key(hat, P.x)]: t * 3, [key(hat, P.rot)]: deg(t * 5), [key(pupL, P.x)]: t * 3 })
// chuyển động quay qua lại theo các mốc [khung, t]
const turning = (marks) => Object.fromEntries(Object.keys(turn(1)).map(k => [k, () => marks.map(([f, t]) => [f, turn(t)[k]])]))
const smugFace = { [key(browL, P.rot)]: deg(12), [key(browL, P.y)]: 1, [key(browR, P.rot)]: deg(-14), [key(pupL, P.x)]: -2, [key(pupL, P.y)]: 1 }
// 0 lướt vào: tàu chạy từ phải sang trái nên vẹt quay 3/4 nhìn về phía trước mũi tàu, tay chống, mũ phấp phới
mood('sail', 120, 1, { ...turn(-0.85), [key(wingR, P.rot)]: deg(-30) }, {
  [key(pirate, P.sy)]: () => [[0, 1], [60, 0.985], [120, 1]],
  [key(hat, P.rot)]: v => [[0, v], [60, v - deg(3)], [120, v]],
})
// 1 chờ (6 giây): thở, gõ móc câu, quay đầu liếc sang phải rồi sang trái như đang dò xét
mood('wait', 360, 1, { ...smugFace, [key(wingR, P.rot)]: deg(-20) }, {
  ...turning([[0, 0], [50, 0], [72, 0.7], [150, 0.7], [172, 0], [210, 0], [232, -0.8], [310, -0.8], [332, 0], [360, 0]]),
  [key(pirate, P.sy)]: () => [[0, 1], [90, 0.98], [180, 1], [270, 0.98], [360, 1]],
  [key(pirate, P.sx)]: () => [[0, 1], [90, 1.015], [180, 1], [270, 1.015], [360, 1]],
  [key(wingR, P.rot)]: v => [[0, v], [30, v - deg(18)], [60, v], [90, v - deg(18)], [120, v], [360, v]],
})
// 2 đắc ý: quay 3/4 nghiêng đầu cười khà khà, mỏ mở, mũ lệch
mood('smug', 90, 1, { ...smugFace, ...turn(0.55), [key(openL, P.opacity)]: 0, [key(happyL, P.opacity)]: 1, [key(mouth, P.opacity)]: 1, [key(lower, P.opacity)]: 0, [key(hat, P.rot)]: deg(-6) }, {
  [key(pirate, P.y)]: () => [[0, 0], [8, -3], [16, 0], [24, -3], [32, 0], [90, 0]],
  [key(head, P.rot)]: () => [[0, deg(4)], [8, deg(-3)], [16, deg(6)], [24, deg(-3)], [32, deg(4)], [90, deg(4)]],
  [key(wingL, P.rot)]: () => [[0, deg(10)], [16, deg(30)], [32, deg(10)], [90, deg(10)]],
})
// 3 tức tối (người chơi thắng): lắc đầu quầy quậy, lông mày cau, giậm chân, mũ bật lên
mood('angry', 60, 1, { [key(browL, P.rot)]: deg(22), [key(browL, P.y)]: 2, [key(browR, P.rot)]: deg(-24), [key(browR, P.y)]: 2, [key(mouth, P.opacity)]: 1, [key(lower, P.opacity)]: 0, [key(pupL, P.y)]: 2 }, {
  ...turning([[0, 0], [6, -0.45], [12, 0.45], [18, -0.45], [24, 0.45], [32, 0], [60, 0]]),
  [key(pirate, P.rot)]: () => [[0, 0], [5, deg(-4)], [10, deg(4)], [15, deg(-4)], [20, deg(3)], [30, 0], [60, 0]],
  [key(hat, P.y)]: () => [[0, 0], [6, -8], [14, 0], [60, 0]],
  [key(wingL, P.rot)]: () => [[0, deg(40)], [10, deg(70)], [20, deg(40)], [30, deg(70)], [40, deg(40)], [60, deg(40)]],
  [key(wingR, P.rot)]: () => [[0, deg(-40)], [10, deg(-70)], [20, deg(-40)], [30, deg(-70)], [40, deg(-40)], [60, deg(-40)]],
})
// 4 khoái chí (người chơi thua): nhảy cẫng, vỗ cánh, quay sang hai bên khoe chiến lợi phẩm
mood('cheer', 96, 1, { ...smugFace, [key(openL, P.opacity)]: 0, [key(happyL, P.opacity)]: 1, [key(mouth, P.opacity)]: 1, [key(lower, P.opacity)]: 0 }, {
  ...turning([[0, 0], [18, 0.5], [30, 0], [48, -0.5], [60, 0], [96, 0]]),
  [key(pirate, P.y)]: () => [[0, 0], [6, 2], [18, -14], [30, 0], [36, 2], [48, -14], [60, 0], [96, 0]],
  [key(pirate, P.sy)]: () => [[0, 1], [6, 0.94], [18, 1.05], [30, 0.95], [36, 0.94], [48, 1.05], [60, 0.96], [72, 1], [96, 1]],
  [key(wingL, P.rot)]: () => [[0, deg(20)], [10, deg(100)], [22, deg(75)], [34, deg(100)], [46, deg(75)], [58, deg(100)], [76, deg(40)], [96, deg(20)]],
  [key(wingR, P.rot)]: () => [[0, deg(-20)], [10, deg(-100)], [22, deg(-75)], [34, deg(-100)], [46, deg(-75)], [58, deg(-100)], [76, deg(-40)], [96, deg(-20)]],
})

const MOODS = ['sail', 'wait', 'smug', 'angry', 'cheer']
R.machine('Pirate', [{ name: 'mood', type: 'number' }, { name: 'hit', type: 'trigger' }], [
  { name: 'mood', entry: 'sail', states: MOODS.map((m, i) => ({ name: m, anim: m, go: MOODS.map((o, j) => (i === j ? null : { to: o, when: ['mood', j], ms: 280 })).filter(Boolean) })) },
  { name: 'sea', entry: 'sea', states: [{ name: 'sea', anim: 'sea' }] },
  { name: 'blink', entry: 'blink', states: [{ name: 'blink', anim: 'blink' }] },
  { name: 'hit', entry: 'exit', any: [{ to: 'hit', trigger: 'hit', ms: 0 }], states: [{ name: 'hit', anim: 'hit', go: [{ to: 'exit', exitPct: 100, ms: 200 }] }] },
])

const out = new URL('../public/', import.meta.url)
const buf = R.build()
writeFileSync(new URL('pirate.riv', out), buf)
writeFileSync(new URL('pirate.svg', out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${svg.join('')}</svg>`)
console.log(`public/pirate.riv: ${buf.length} byte; public/pirate.svg`)
