// Dựng 24 cảnh trang trí lộ trình (4 cảnh/chương) thành file Rive: node scripts/make-scenes-riv.mjs → public/scenes/<tên>.riv|svg
// Phong cách: phẳng nhưng không dẹt. Phần lớn nhìn chính diện; chiều sâu đến từ màu chuyển (sáng trên trái, tối dưới phải),
// viền sáng ở mép, dải tối ở chân, bóng tiếp đất mềm và các lớp đè lên nhau. Chỉ vật vốn có góc nhìn (xe, xe đẩy, laptop,
// thỏi vàng) mới vẽ nghiêng. Cùng họ màu với vẹt Ớt và tàu hải tặc. Mỗi cảnh 160×160.
// Máy trạng thái "Scene": lớp idle (hoạt ảnh nghỉ lặp) + trigger "poke" (nảy kiểu thạch khi chạm). specs/002-lo-trinh-12-nut.
import { mkdirSync, writeFileSync } from 'node:fs'
import { kit, P, deg } from './rive-kit.mjs'

const C = {
  cream: '#fff3df', creamD: '#ecd2a8', creamL: '#fffbf3', red: '#ef5b3f', redD: '#c23f28', redL: '#ff9479',
  teal: '#2a9d8f', tealD: '#1b7266', tealL: '#6fd0c3', blue: '#3b82f6', blueD: '#1f5fc4', blueL: '#9cc3ff', navy: '#1e3a5f',
  yellow: '#ffd35b', yellowD: '#f0b429', gold: '#f4b42a', goldD: '#b97c0c', goldL: '#ffeaa8', green: '#58c27d', greenD: '#2f8a4f', greenL: '#a2e6b8',
  grey: '#c9d3da', greyD: '#8796a1', greyL: '#eef2f5', dark: '#2b2f36', darkL: '#4b525e', slate: '#3b4656', slateD: '#232b36',
  pink: '#ff8fa3', pinkD: '#d9607a', pinkL: '#ffc4cf', orange: '#fb923c', orangeD: '#d46a17', orangeL: '#ffc08f',
  wood: '#c07f45', woodD: '#8a5426', woodL: '#e0a66d', white: '#ffffff', glass: '#cdeeff', glassD: '#86c6ec', skin: '#f5c8a0',
}
const HL = '#ffffff70', HL2 = '#ffffffb0', SH = '#0000001f' // viền sáng, sáng mạnh, dải tối (#RRGGBBAA)
const G = 142 // mặt đất
const dedupe = ks => ks.filter((x, i) => i === 0 || x[0] !== ks[i - 1][0])
const pulse = (dur, a, b, at = 0, w = 20) => dedupe([[0, a], [at, a], [at + w / 2, b], [at + w, a], [dur, a]])

const SCENES = {
  // ---------- Chương 1: Ở nhà ----------
  house(k, r) {
    const V = k.lg
    k.ell('bushB', r, 128, 130, 15, 12, V(118, 142, C.green, C.greenD))
    const smoke = [0, 1, 2].map(i => k.ell(`smoke${i}`, r, 104, 34, 6 - i, 6 - i, '#eef2f5e6', { opacity: 0 }))
    k.rect('chimney', r, 96, 36, 14, 30, 2, V(36, 66, C.red, C.redD)); k.rect('chimneyCap', r, 93, 32, 20, 7, 2, C.redD)
    k.rect('wall', r, 40, 78, 80, 64, 3, V(78, 142, C.creamL, C.creamD))
    k.rect('wallShade', r, 40, 128, 80, 14, 0, SH)
    k.path('roofThick', r, [80, 82], 'M26 84 L80 40 L134 84 L128 88 L80 50 L32 88 Z', { fill: C.redD })
    k.path('roof', r, [80, 64], 'M26 84 L80 38 L134 84 L124 84 L80 48 L36 84 Z', { fill: k.lgd(40, 40, 120, 90, C.redL, C.red) })
    k.path('gable', r, [80, 70], 'M44 80 L80 50 L116 80 Z', { fill: V(50, 80, C.cream, C.creamD) })
    k.ell('atticWin', r, 80, 68, 7, 7, V(61, 75, C.yellow, C.yellowD))
    k.path('roofEdge', r, [52, 60], 'M30 82 L80 41', { stroke: HL2, width: 2.5 })
    k.rect('doorFrame', r, 68, 104, 24, 38, 11, C.tealD)
    k.rect('door', r, 70, 106, 20, 36, 10, V(106, 142, C.tealL, C.teal)); k.ell('knob', r, 86, 126, 1.8, 1.8, C.yellow)
    const wins = [[48, 92], [100, 92]].map(([x, y], i) => { k.rect(`winF${i}`, r, x - 2, y - 2, 18, 18, 4, C.white); return k.rect(`win${i}`, r, x, y, 14, 14, 3, V(y, y + 14, C.yellow, C.orange)) })
    k.path('winBar', r, [80, 99], 'M55 92 V106 M48 99 H62 M107 92 V106 M100 99 H114', { stroke: '#ffffffaa', width: 1.6 })
    k.path('wallHL', r, [42, 110], 'M42 82 V138', { stroke: HL, width: 2.5 })
    k.ell('bushF', r, 34, 134, 17, 13, V(121, 147, C.greenL, C.greenD)); k.ell('bushFL', r, 29, 129, 6, 4, '#ffffff55')
    return { dur: 240, tracks: [
      ...smoke.flatMap((s, i) => { const o = i * 80; return [
        [s, P.y, dedupe([[0, 0], [o, 0], [o + 80, -30], [240, -30]])],
        [s, P.x, dedupe([[0, 0], [o, 0], [o + 80, 8], [240, 8]])],
        [s, P.opacity, dedupe([[0, 0], [o, 0], [o + 12, 1], [o + 80, 0], [240, 0]])],
        [s, P.sx, dedupe([[0, 0.6], [o, 0.6], [o + 80, 1.8], [240, 1.8]])],
        [s, P.sy, dedupe([[0, 0.6], [o, 0.6], [o + 80, 1.8], [240, 1.8]])]] }),
      [wins[0], P.opacity, pulse(240, 1, 0.45, 110, 34)], [wins[1], P.opacity, pulse(240, 1, 0.5, 170, 30)],
    ] }
  },
  mailbox(k, r) {
    const V = k.lg
    k.ell('grass', r, 80, 140, 30, 6, V(134, 146, C.green, C.greenD))
    k.rect('post', r, 74, 92, 12, 50, 3, k.lgx(74, 86, C.woodL, C.woodD))
    k.path('box', r, [80, 74], 'M44 94 V70 C44 50 116 50 116 70 V94 Z', { fill: k.lgd(44, 52, 116, 94, C.blueL, C.blueD) })
    k.path('boxShade', r, [80, 90], 'M44 86 H116 V94 H44 Z', { fill: SH })
    k.path('boxHL', r, [60, 62], 'M50 70 C50 60 60 56 70 56', { stroke: HL2, width: 3 })
    k.path('door', r, [80, 76], 'M56 94 V74 C56 62 104 62 104 74 V94 Z', { fill: C.blueD })
    const letter = k.node('letterN', r, [80, 70])
    k.rect('letter', letter, 64, 56, 32, 22, 3, V(56, 78, C.white, C.greyL)); k.path('flap', letter, [80, 62], 'M64 58 L80 70 L96 58', { stroke: C.grey, width: 2 })
    k.ell('alert', letter, 96, 56, 7, 7, V(49, 63, C.redL, C.red)); k.rect('alertI', letter, 95, 52, 2, 5, 1, C.white); k.ell('alertDot', letter, 96, 59.5, 1.2, 1.2, C.white)
    k.rect('mouth', r, 58, 84, 44, 4, 2, C.navy)
    const flag = k.node('flagN', r, [118, 84])
    k.rect('flagPole', flag, 116, 60, 4, 26, 2, k.lgx(116, 120, C.greyL, C.greyD)); k.rect('flag', flag, 116, 60, 18, 11, 2, V(60, 71, C.redL, C.red))
    return { dur: 150, tracks: [
      [letter, P.y, [[0, 0], [40, -7], [75, 0], [150, 0]]],
      [flag, P.rot, [[0, 0], [60, 0], [75, deg(-70)], [110, deg(-70)], [125, 0], [150, 0]]],
    ] }
  },
  tv(k, r) {
    const V = k.lg
    k.rect('legL', r, 40, 128, 6, 14, 2, C.woodD); k.rect('legR', r, 114, 128, 6, 14, 2, C.woodD)
    k.rect('cab', r, 32, 104, 96, 28, 5, V(104, 132, C.woodL, C.wood))
    k.rect('cabTop', r, 28, 100, 104, 6, 3, C.woodL)
    for (const x of [38, 84]) { k.rect(`dr${x}`, r, x, 110, 38, 16, 3, V(110, 126, C.wood, C.woodD)); k.rect(`h${x}`, r, x + 14, 116, 10, 3, 1.5, C.woodL) }
    k.rect('stand', r, 72, 92, 16, 10, 2, C.darkL)
    k.rect('tv', r, 30, 36, 100, 60, 8, k.lgd(30, 36, 130, 96, C.darkL, C.dark))
    const screen = k.rect('screen', r, 36, 42, 88, 48, 5, k.lgd(36, 42, 124, 90, '#4f9bff', C.blueD))
    k.ell('callBg', r, 80, 66, 14, 14, V(52, 80, C.redL, C.red))
    k.path('handset', r, [80, 66], 'M73 61 C73 59 75 58 76 59 L78 62 C78 63 77 64 76 64 C77 67 79 69 81 70 C81 69 82 68 83 68 L86 70 C87 71 86 73 84 73 C78 73 73 67 73 61 Z', { fill: C.white })
    const wave = k.path('wave', r, [80, 66], 'M58 52 C51 60 51 72 58 80 M102 52 C109 60 109 72 102 80', { stroke: C.blueL, width: 3 })
    k.path('glare', r, [60, 52], 'M44 62 L66 44 M52 66 L70 50', { stroke: '#ffffff33', width: 4 })
    k.path('tvHL', r, [80, 38], 'M38 38 H122', { stroke: HL, width: 2 })
    return { dur: 120, tracks: [
      [screen, P.opacity, [[0, 1], [20, 0.82], [40, 1], [120, 1]]],
      [wave, P.sx, [[0, 0.8], [60, 1.15], [120, 0.8]]], [wave, P.opacity, [[0, 1], [60, 0.15], [61, 1], [120, 1]]],
    ] }
  },
  router(k, r) {
    const V = k.lg
    k.rect('ant1', r, 50, 70, 6, 40, 3, k.lgx(50, 56, C.darkL, C.dark)); k.rect('ant2', r, 104, 70, 6, 40, 3, k.lgx(104, 110, C.darkL, C.dark))
    k.ell('antTop1', r, 53, 70, 4.5, 4.5, C.dark); k.ell('antTop2', r, 107, 70, 4.5, 4.5, C.dark)
    k.rect('body', r, 34, 104, 92, 32, 12, V(104, 136, C.slate, C.slateD))
    k.path('bodyHL', r, [80, 108], 'M44 107 H116', { stroke: '#ffffff40', width: 2.5 })
    k.rect('feetL', r, 44, 136, 10, 5, 2, C.dark); k.rect('feetR', r, 106, 136, 10, 5, 2, C.dark)
    const leds = [0, 1, 2, 3].map(i => { k.ell(`ledGlow${i}`, r, 52 + i * 18, 120, 6, 6, i === 3 ? '#fb923c40' : '#58c27d40'); return k.ell(`led${i}`, r, 52 + i * 18, 120, 3, 3, i === 3 ? C.orange : C.greenL) })
    const arcs = [0, 1, 2].map(i => k.path(`arc${i}`, r, [80, 88 - i * 12], `M${68 - i * 10} ${88 - i * 10} C${74 - i * 6} ${80 - i * 12} ${86 + i * 6} ${80 - i * 12} ${92 + i * 10} ${88 - i * 10}`, { stroke: C.teal, width: 4 }))
    k.ell('arcDot', r, 80, 92, 3.5, 3.5, C.teal)
    return { dur: 120, tracks: [
      ...arcs.map((a, i) => [a, P.opacity, [[0, 0.15], [i * 20 + 10, 0.15], [i * 20 + 25, 1], [90, 1], [100, 0.15], [120, 0.15]]]),
      ...leds.map((l, i) => [l, P.opacity, [[0, 1], [i * 13 + 5, 0.3], [i * 13 + 15, 1], [120, 1]]]),
    ] }
  },
  // ---------- Chương 2: Ngân hàng ----------
  bank(k, r) {
    const V = k.lg
    k.rect('step3', r, 18, 134, 124, 8, 2, V(134, 142, C.grey, C.greyD)); k.rect('step2', r, 26, 127, 108, 8, 2, V(127, 135, C.greyL, C.grey)); k.rect('step1', r, 34, 120, 92, 8, 2, V(120, 128, C.white, C.greyL))
    k.rect('wall', r, 38, 70, 84, 50, 0, V(70, 120, C.creamL, C.creamD))
    for (let i = 0; i < 4; i++) { const x = 42 + i * 21; k.rect(`col${i}`, r, x, 72, 12, 48, 3, k.lgx(x, x + 12, C.white, C.creamD)); k.rect(`cap${i}`, r, x - 2, 70, 16, 4, 1.5, C.cream) }
    k.rect('beam', r, 32, 62, 96, 10, 2, V(62, 72, C.cream, C.creamD))
    k.path('ped', r, [80, 46], 'M28 62 L80 28 L132 62 Z', { fill: k.lgd(40, 30, 120, 62, C.creamL, C.creamD) })
    k.path('pedIn', r, [80, 52], 'M44 58 L80 36 L116 58 Z', { fill: '#0000000d' })
    k.path('pedHL', r, [54, 44], 'M32 60 L80 30', { stroke: HL2, width: 2 })
    const coin = k.node('coinN', r, [80, 50])
    k.ell('coin', coin, 80, 50, 9, 9, k.lgd(72, 42, 88, 58, C.goldL, C.goldD)); k.path('coinD', coin, [80, 50], 'M80 45 V55 M77 47 H82 C84 47 84 50 82 50 H78 C76 50 76 53 78 53 H83', { stroke: C.goldD, width: 1.6 })
    k.rect('door', r, 72, 98, 16, 22, 7, V(98, 120, C.tealL, C.tealD))
    return { dur: 180, tracks: [[coin, P.sx, [[0, 1], [70, 1], [90, -1], [110, 1], [180, 1]]]] }
  },
  atm(k, r) {
    const V = k.lg
    k.rect('body', r, 40, 34, 80, 108, 10, k.lgd(40, 34, 120, 142, C.tealL, C.tealD))
    k.path('bodyHL', r, [44, 80], 'M44 44 V132', { stroke: HL, width: 3 })
    k.rect('hood', r, 36, 30, 88, 10, 5, V(30, 40, C.teal, C.tealD))
    k.rect('panel', r, 50, 46, 60, 40, 6, C.navy); const screen = k.rect('screen', r, 54, 50, 52, 32, 4, k.lgd(54, 50, 106, 82, C.blueL, C.blue))
    k.path('screenTxt', r, [80, 60], 'M60 58 H98 M60 65 H88', { stroke: C.white, width: 2.4 })
    k.rect('pad', r, 52, 92, 30, 26, 4, V(92, 118, C.greyL, C.grey))
    for (let i = 0; i < 9; i++) k.rect(`key${i}`, r, 55.5 + (i % 3) * 8.5, 95.5 + Math.floor(i / 3) * 7.5, 6, 5, 1.2, C.white)
    k.rect('slot', r, 88, 96, 20, 5, 2.5, C.dark)
    const card = k.rect('card', r, 91, 86, 14, 12, 2, k.lgd(91, 86, 105, 98, C.goldL, C.gold))
    k.rect('cashSlot', r, 56, 126, 48, 6, 3, C.dark)
    const cash = k.rect('cash', r, 62, 124, 36, 10, 1.5, V(124, 134, C.greenL, C.green))
    return { dur: 180, tracks: [
      [card, P.y, [[0, -6], [40, 6], [120, 6], [160, -6], [180, -6]]],
      [cash, P.y, [[0, 0], [60, 0], [80, 10], [130, 10], [150, 0], [180, 0]]],
      [screen, P.opacity, [[0, 1], [30, 0.82], [60, 1], [180, 1]]],
    ] }
  },
  vault(k, r) {
    const V = k.lg
    k.rect('foot1', r, 40, 134, 14, 8, 2, C.dark); k.rect('foot2', r, 106, 134, 14, 8, 2, C.dark)
    k.rect('safe', r, 32, 44, 96, 92, 10, k.lgd(32, 44, 128, 136, C.grey, C.greyD))
    k.path('safeHL', r, [36, 90], 'M36 54 V126', { stroke: HL2, width: 3 })
    k.rect('door', r, 42, 54, 76, 72, 7, k.lgd(42, 54, 118, 126, C.greyL, C.grey))
    k.path('doorShade', r, [80, 122], 'M42 118 H118 V122 C118 124 116 126 114 126 H46 C44 126 42 124 42 122 Z', { fill: SH })
    for (const [x, y] of [[48, 60], [112, 60], [48, 120], [112, 120]]) k.ell(`bolt${x}${y}`, r, x, y, 2.4, 2.4, C.greyD)
    k.rect('hinge1', r, 36, 66, 6, 14, 2, C.darkL); k.rect('hinge2', r, 36, 102, 6, 14, 2, C.darkL)
    const dial = k.node('dialN', r, [80, 90])
    k.ell('dialRing', dial, 80, 90, 20, 20, k.lgd(60, 70, 100, 110, C.darkL, C.dark)); k.ell('dial', dial, 80, 90, 15, 15, k.lgd(66, 76, 94, 104, C.white, C.grey))
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.path(`tick${i}`, dial, [80, 90], `M${80 + Math.cos(a) * 11} ${90 + Math.sin(a) * 11} L${80 + Math.cos(a) * 14} ${90 + Math.sin(a) * 14}`, { stroke: C.darkL, width: 1.6 }) }
    k.path('dialArrow', dial, [80, 84], 'M80 78 V87', { stroke: C.red, width: 3 }); k.ell('dialHub', dial, 80, 90, 3.5, 3.5, C.darkL)
    k.rect('handle', r, 104, 82, 6, 16, 3, V(82, 98, C.goldL, C.goldD))
    const glint = k.spark('glint', r, 112, 52, 6, C.white, { opacity: 0 })
    return { dur: 240, tracks: [
      [dial, P.rot, [[0, 0], [60, deg(90)], [90, deg(90)], [150, deg(-60)], [180, deg(-60)], [240, 0]]],
      [glint, P.opacity, pulse(240, 0, 1, 190, 34)],
    ] }
  },
  piggy(k, r) {
    const V = k.lg
    const coin = k.node('coinN', r, [84, 34])
    k.ell('coin', coin, 84, 34, 8, 8, k.lgd(76, 26, 92, 42, C.goldL, C.goldD)); k.path('coinM', coin, [84, 34], 'M84 30 V38', { stroke: C.goldD, width: 2 })
    k.ell('legB1', r, 60, 130, 7, 11, C.pinkD); k.ell('legB2', r, 104, 130, 7, 11, C.pinkD)
    k.ell('body', r, 80, 98, 48, 38, k.lgd(40, 62, 120, 134, C.pinkL, C.pinkD))
    k.ell('bodyHL', r, 66, 80, 20, 10, '#ffffff4d')
    k.ell('leg1', r, 68, 134, 7.5, 9, V(126, 143, C.pink, C.pinkD)); k.ell('leg2', r, 94, 134, 7.5, 9, V(126, 143, C.pink, C.pinkD))
    k.path('ear', r, [104, 64], 'M96 70 C98 58 106 54 114 56 C112 64 108 72 104 74 Z', { fill: V(54, 74, C.pink, C.pinkD) })
    k.ell('snout', r, 126, 98, 11, 10, V(88, 108, C.pinkL, C.pink)); k.ell('n1', r, 122, 98, 2, 3, C.pinkD); k.ell('n2', r, 129, 98, 2, 3, C.pinkD)
    k.ell('eye', r, 108, 86, 3.4, 3.8, C.dark); k.ell('eyeG', r, 109, 84.5, 1.2, 1.2, C.white)
    k.ell('cheek', r, 112, 96, 5, 3, '#ff6b8a66')
    k.rect('slot', r, 70, 62, 24, 6, 3, C.pinkD)
    k.path('tail', r, [34, 96], 'M36 98 C28 98 28 88 34 90 C38 92 34 96 30 94', { stroke: C.pinkD, width: 3 })
    return { dur: 120, tracks: [
      [coin, P.y, [[0, -14], [40, 24], [42, 24], [60, -14], [120, -14]], 'linear'],
      [coin, P.opacity, [[0, 0], [8, 1], [38, 1], [42, 0], [120, 0]]],
    ] }
  },
  // ---------- Chương 3: Mua sắm ----------
  scooter(k, r) {
    const V = k.lg, ride = k.node('ride', r, [80, 120])
    const lines = [0, 1, 2].map(i => k.path(`speed${i}`, r, [20, 92 + i * 12], `M${10 + i * 4} ${92 + i * 12} H${28 + i * 4}`, { stroke: C.grey, width: 3 }))
    for (const [n, x] of [['B', 46], ['F', 118]]) { k.ell(`wheel${n}`, ride, x, 124, 15, 15, k.lgd(x - 15, 109, x + 15, 139, C.darkL, C.dark)); k.ell(`hub${n}`, ride, x, 124, 6, 6, k.lgd(x - 6, 118, x + 6, 130, C.white, C.grey)) }
    k.path('frame', ride, [82, 110], 'M46 120 C60 104 92 104 104 108 L118 122', { stroke: C.redD, width: 9 })
    k.path('body', ride, [76, 108], 'M38 112 C38 94 70 92 92 100 L106 108 C98 120 60 122 38 112 Z', { fill: k.lgd(40, 94, 100, 120, C.redL, C.redD) })
    k.path('bodyHL', ride, [70, 100], 'M48 102 C58 96 76 96 88 100', { stroke: HL2, width: 3 })
    k.rect('seat', ride, 50, 90, 32, 8, 4, V(90, 98, C.darkL, C.dark))
    k.path('stem', ride, [110, 90], 'M104 108 L112 74', { stroke: C.greyD, width: 5 }); k.rect('bar', ride, 104, 70, 20, 5, 2.5, C.dark)
    k.ell('lampGlow', ride, 124, 86, 9, 9, '#ffd35b40'); k.ell('lamp', ride, 122, 86, 5, 5, C.yellow)
    k.rect('crate', ride, 32, 54, 46, 38, 5, k.lgd(32, 54, 78, 92, C.orangeL, C.orangeD))
    k.rect('crateLid', ride, 30, 52, 50, 7, 3, C.orange)
    k.rect('tape', ride, 52, 52, 6, 40, 0, C.yellow)
    k.path('crateHL', ride, [36, 72], 'M36 62 V88', { stroke: HL, width: 2.5 })
    return { dur: 60, tracks: [
      [ride, P.y, [[0, 0], [15, -2.5], [30, 0], [45, -2], [60, 0]]],
      ...lines.map((l, i) => [l, P.x, [[0, 8], [60, -10 - i * 4]], 'linear']),
      ...lines.map((l, i) => [l, P.opacity, [[0, 0], [10 + i * 6, 1], [55, 0], [60, 0]]]),
    ] }
  },
  cart(k, r) {
    const V = k.lg
    k.ell('w1', r, 60, 134, 8, 8, k.lgd(52, 126, 68, 142, C.darkL, C.dark)); k.ell('w2', r, 110, 134, 8, 8, k.lgd(102, 126, 118, 142, C.darkL, C.dark))
    k.path('handle', r, [30, 70], 'M18 58 H36 L46 120 H114', { stroke: C.greyD, width: 5 })
    k.rect('grip', r, 12, 54, 14, 8, 4, C.red)
    const items = k.node('items', r, [80, 80])
    k.rect('box1', items, 50, 58, 26, 28, 3, k.lgd(50, 58, 76, 86, C.orangeL, C.orangeD)); k.rect('box1t', items, 60, 58, 6, 28, 0, C.yellow)
    k.ell('apple', items, 90, 78, 10, 10, k.lgd(80, 68, 100, 88, C.redL, C.redD)); k.ell('appleL', items, 86, 74, 3, 3, '#ffffff88')
    k.path('leaf', items, [92, 66], 'M90 68 C92 62 98 62 98 64 C96 68 92 68 90 68 Z', { fill: C.green })
    k.rect('bottle', items, 100, 52, 12, 34, 5, k.lgx(100, 112, C.tealL, C.tealD)); k.rect('cap', items, 102, 48, 8, 6, 2, C.tealD)
    k.path('basket', r, [82, 98], 'M36 76 H128 L118 120 H48 Z', { fill: k.lgd(40, 76, 120, 120, C.blueL, C.blueD) })
    k.path('grid', r, [82, 98], 'M58 76 L62 120 M82 76 V120 M106 76 L102 120 M40 92 H124 M44 106 H120', { stroke: '#ffffff59', width: 2.2 })
    k.path('basketHL', r, [82, 77], 'M38 77 H126', { stroke: HL2, width: 2.5 })
    return { dur: 120, tracks: [[items, P.y, [[0, 0], [30, -5], [60, 0], [90, -3], [120, 0]]], [items, P.rot, [[0, 0], [30, deg(-2)], [90, deg(2)], [120, 0]]]] }
  },
  shop(k, r) {
    const V = k.lg
    k.rect('wall', r, 30, 64, 100, 78, 4, V(64, 142, C.creamL, C.creamD))
    k.rect('base', r, 30, 132, 100, 10, 0, V(132, 142, C.greyL, C.grey))
    k.rect('window', r, 38, 90, 44, 36, 4, k.lgd(38, 90, 82, 126, C.glass, C.glassD)); k.path('winShine', r, [56, 106], 'M44 116 L60 96 M54 122 L70 102', { stroke: '#ffffffb3', width: 2.6 })
    k.rect('winSill', r, 36, 124, 48, 5, 2, C.creamD)
    k.rect('door', r, 90, 90, 32, 52, 5, V(90, 142, C.tealL, C.teal)); k.rect('doorWin', r, 96, 96, 20, 18, 3, C.glass); k.ell('knob', r, 116, 120, 2, 2, C.yellow)
    const awn = k.node('awning', r, [80, 70])
    for (let i = 0; i < 7; i++) { const x = 26 + i * 15.4; k.path(`stripe${i}`, awn, [x + 7.7, 74], `M${x} 64 H${x + 15.4} V78 C${x + 15.4} 86 ${x} 86 ${x} 78 Z`, { fill: V(64, 84, i % 2 ? C.white : C.redL, i % 2 ? C.greyL : C.red) }) }
    k.rect('awnTop', awn, 24, 60, 112, 6, 3, C.redD)
    const sign = k.node('signN', r, [80, 38])
    k.path('rope', sign, [80, 50], 'M64 60 L70 44 M96 60 L90 44', { stroke: C.woodD, width: 2 })
    k.rect('sign', sign, 54, 22, 52, 22, 6, k.lgd(54, 22, 106, 44, C.goldL, C.gold)); k.path('signTxt', sign, [80, 33], 'M64 33 H96', { stroke: C.goldD, width: 3 })
    k.ell('tag', r, 70, 110, 7, 7, V(103, 117, C.redL, C.red)); k.path('pct', r, [70, 110], 'M67 113 L73 107', { stroke: C.white, width: 2 })
    return { dur: 180, tracks: [[sign, P.rot, [[0, deg(-5)], [90, deg(5)], [180, deg(-5)]]], [awn, P.sy, [[0, 1], [90, 1.05], [180, 1]]]] }
  },
  gift(k, r) {
    const V = k.lg
    const sparks = [[30, 56, 7], [128, 48, 6], [124, 104, 5]].map(([x, y, s], i) => k.spark(`sp${i}`, r, x, y, s, C.yellow, { opacity: 0 }))
    k.rect('box', r, 42, 84, 76, 58, 6, k.lgd(42, 84, 118, 142, C.tealL, C.tealD))
    k.rect('boxShade', r, 42, 84, 76, 8, 0, '#00000026')
    k.rect('ribV', r, 74, 84, 12, 58, 0, k.lgx(74, 86, C.redL, C.redD))
    k.path('boxHL', r, [46, 110], 'M46 94 V136', { stroke: HL, width: 3 })
    const lid = k.node('lidN', r, [80, 78])
    k.rect('lid', lid, 36, 68, 88, 18, 6, V(68, 86, '#8ee0d4', C.teal)); k.rect('ribLid', lid, 74, 68, 12, 18, 0, k.lgx(74, 86, C.redL, C.red))
    k.path('lidHL', lid, [80, 70], 'M42 70 H118', { stroke: HL2, width: 2 })
    k.path('bow', lid, [80, 56], 'M80 64 C66 46 52 54 68 64 Z M80 64 C94 46 108 54 92 64 Z', { fill: k.lgd(56, 46, 104, 66, C.redL, C.redD) })
    k.ell('knot', lid, 80, 64, 6, 5, C.redD)
    return { dur: 150, tracks: [
      [lid, P.y, [[0, 0], [70, 0], [82, -12], [96, 0], [106, -4], [116, 0], [150, 0]]],
      [lid, P.rot, [[0, 0], [70, 0], [82, deg(-6)], [96, 0], [150, 0]]],
      ...sparks.map((s, i) => [s, P.opacity, pulse(150, 0, 1, 80 + i * 8, 36)]),
    ] }
  },
  // ---------- Chương 4: Gia đình ----------
  family(k, r) {
    const V = k.lg
    k.path('stand', r, [80, 130], 'M72 116 L64 142 M88 116 L96 142', { stroke: C.woodD, width: 5 })
    k.rect('frame', r, 28, 36, 104, 84, 8, k.lgd(28, 36, 132, 120, C.woodL, C.woodD))
    k.rect('mat', r, 36, 44, 88, 68, 4, C.creamL)
    k.rect('photo', r, 42, 50, 76, 56, 2, V(50, 106, '#d9f2ff', '#a9dcf7'))
    k.ell('sun', r, 104, 62, 7, 7, C.yellow); k.path('hill', r, [80, 98], 'M42 98 C62 84 90 84 118 96 V106 H42 Z', { fill: V(84, 106, C.greenL, C.green) })
    const ppl = [[62, C.blue, 9], [80, C.red, 11], [98, C.orange, 7.5]]
    for (const [x, c, s] of ppl) { k.path(`body${x}`, r, [x, 100], `M${x - s} 106 C${x - s} ${106 - s * 2.2} ${x + s} ${106 - s * 2.2} ${x + s} 106 Z`, { fill: c }); k.ell(`head${x}`, r, x, 106 - s * 3.1, s * 0.75, s * 0.75, C.skin) }
    k.path('frameHL', r, [60, 40], 'M34 40 H100', { stroke: HL2, width: 2 })
    const hearts = [0, 1].map(i => k.path(`heart${i}`, r, [62 + i * 36, 30], `M${62 + i * 36} 36 C${50 + i * 36} 28 ${56 + i * 36} 18 ${62 + i * 36} 26 C${68 + i * 36} 18 ${74 + i * 36} 28 ${62 + i * 36} 36 Z`, { fill: k.lgd(50 + i * 36, 18, 74 + i * 36, 36, C.pinkL, C.pinkD) }, { opacity: 0 }))
    return { dur: 180, tracks: hearts.flatMap((h, i) => [
      [h, P.y, [[0, 4], [i * 60 + 20, 4], [i * 60 + 100, -20], [180, -20]]],
      [h, P.opacity, [[0, 0], [i * 60 + 20, 0], [i * 60 + 35, 1], [i * 60 + 100, 0], [180, 0]]],
    ]) }
  },
  school(k, r) {
    const V = k.lg
    k.rect('body', r, 22, 82, 116, 60, 3, k.lgd(22, 82, 138, 142, C.redL, C.redD))
    k.rect('roofBand', r, 18, 76, 124, 8, 3, C.cream)
    for (const [i, x] of [28, 48, 96, 116].entries()) { k.rect(`winF${i}`, r, x - 2, 94, 20, 22, 3, C.creamL); k.rect(`win${i}`, r, x, 96, 16, 18, 2, k.lgd(x, 96, x + 16, 114, C.glass, C.glassD)) } // cửa sổ hai bên, chừa giữa cho cửa ra vào
    k.rect('door', r, 70, 110, 20, 32, 8, V(110, 142, C.creamL, C.creamD))
    k.rect('tower', r, 64, 48, 32, 34, 2, V(48, 82, C.creamL, C.creamD))
    k.path('towerRoof', r, [80, 34], 'M58 50 L80 24 L102 50 Z', { fill: k.lgd(60, 24, 100, 50, C.tealL, C.tealD) })
    const bell = k.ell('bell', r, 80, 64, 7, 8, k.lgd(73, 56, 87, 72, C.goldL, C.goldD))
    k.rect('pole', r, 116, 28, 3, 50, 1.5, C.greyD)
    const flag = k.node('flagN', r, [119, 30])
    k.path('flag', flag, [130, 36], 'M119 28 C126 24 132 32 140 28 V42 C132 46 126 38 119 42 Z', { fill: V(26, 44, C.redL, C.red) })
    k.spark('star', flag, 129, 35, 3.2, C.yellow)
    k.path('bodyHL', r, [24, 110], 'M25 86 V138', { stroke: HL, width: 2.5 })
    return { dur: 120, tracks: [
      [flag, P.sx, [[0, 1], [30, 0.88], [60, 1], [90, 0.92], [120, 1]]], [flag, P.rot, [[0, 0], [30, deg(3)], [90, deg(-2)], [120, 0]]],
      [bell, P.rot, [[0, 0], [10, deg(20)], [20, deg(-20)], [30, 0], [120, 0]]],
    ] }
  },
  videocall(k, r) {
    const V = k.lg
    k.rect('stand', r, 64, 132, 32, 8, 4, V(132, 140, C.grey, C.greyD))
    k.rect('phone', r, 48, 26, 64, 110, 12, k.lgd(48, 26, 112, 136, C.darkL, C.dark))
    k.rect('screen', r, 53, 33, 54, 96, 8, V(33, 129, '#bfe2ff', C.blueL))
    k.ell('face', r, 80, 70, 14, 15, C.skin); k.path('hair', r, [80, 60], 'M66 66 C64 50 96 50 94 66 C88 57 72 57 66 66 Z', { fill: C.dark })
    k.path('shoulders', r, [80, 102], 'M60 110 C60 92 100 92 100 110 Z', { fill: V(92, 110, C.orangeL, C.orange) })
    k.ell('e1', r, 75, 71, 1.7, 2.1, C.dark); k.ell('e2', r, 85, 71, 1.7, 2.1, C.dark); k.path('smile', r, [80, 77], 'M75 77 C78 80 82 80 85 77', { stroke: C.dark, width: 1.6 })
    k.rect('callBar', r, 53, 112, 54, 17, 0, '#1e3a5f33')
    k.ell('endCall', r, 80, 120.5, 6, 6, V(114, 127, C.redL, C.red))
    k.rect('notch', r, 72, 30, 16, 4, 2, C.dark)
    k.path('phoneHL', r, [52, 70], 'M51 40 V118', { stroke: '#ffffff33', width: 2 })
    const rings = [0, 1].map(i => k.path(`ring${i}`, r, [80, 80], `M${38 - i * 8} ${64 - i * 6} C${32 - i * 8} 74 ${32 - i * 8} 86 ${38 - i * 8} ${96 + i * 6} M${122 + i * 8} ${64 - i * 6} C${128 + i * 8} 74 ${128 + i * 8} 86 ${122 + i * 8} ${96 + i * 6}`, { stroke: C.teal, width: 3.5 }))
    return { dur: 90, tracks: rings.map((g, i) => [g, P.opacity, [[0, 0.2], [i * 15 + 10, 1], [i * 15 + 40, 0.2], [90, 0.2]]]) }
  },
  cake(k, r) {
    const V = k.lg
    k.ell('plate', r, 80, 136, 54, 8, V(128, 144, C.white, C.grey))
    k.path('tier1', r, [80, 116], 'M34 102 V128 C34 138 126 138 126 128 V102 Z', { fill: k.lgx(34, 126, C.pinkL, C.pinkD) }); k.ell('top1', r, 80, 102, 46, 10, C.pinkL)
    k.path('drip', r, [80, 106], 'M34 102 C40 112 46 102 52 110 C58 116 64 102 72 110 C80 116 88 102 96 110 C104 116 112 102 126 106 V102 Z', { fill: C.white })
    k.path('tier2', r, [80, 84], 'M52 78 V98 C52 106 108 106 108 98 V78 Z', { fill: k.lgx(52, 108, C.creamL, C.creamD) }); k.ell('top2', r, 80, 78, 28, 7, C.creamL)
    for (const [x, c] of [[46, C.red], [66, C.teal], [94, C.yellow], [114, C.blue]]) k.ell(`dot${x}`, r, x, 120, 2.6, 2.6, c)
    const flames = [64, 80, 96].map((x, i) => { k.rect(`candle${i}`, r, x - 2.5, 56, 5, 22, 2, k.lgx(x - 2.5, x + 2.5, [C.blueL, C.redL, C.tealL][i], [C.blueD, C.redD, C.tealD][i])); k.ell(`glow${i}`, r, x, 48, 8, 9, '#ffd35b33'); return k.path(`flame${i}`, r, [x, 50], `M${x} 42 C${x + 6} 50 ${x + 4} 56 ${x} 56 C${x - 4} 56 ${x - 6} 50 ${x} 42 Z`, { fill: V(42, 56, C.yellow, C.orange) }) })
    return { dur: 60, tracks: flames.flatMap((f, i) => [[f, P.sy, [[0, 1], [10 + i * 4, 1.2], [25 + i * 3, 0.9], [60, 1]]], [f, P.rot, [[0, 0], [15 + i * 5, deg(8)], [40, deg(-6)], [60, 0]]]]) }
  },
  // ---------- Chương 5: Mạng xã hội ----------
  laptop(k, r) {
    const V = k.lg
    k.path('base', r, [80, 130], 'M20 124 H140 L150 138 C150 140 148 142 146 142 H14 C12 142 10 140 10 138 Z', { fill: V(124, 142, C.greyL, C.greyD) })
    k.rect('trackpad', r, 64, 130, 32, 6, 2, C.grey)
    k.rect('lid', r, 28, 42, 104, 82, 7, k.lgd(28, 42, 132, 124, C.darkL, C.dark)); k.rect('screen', r, 34, 48, 92, 70, 3, V(48, 118, C.white, C.greyL))
    k.rect('bar', r, 34, 48, 92, 11, 3, k.lgx(34, 126, C.blue, C.blueD))
    k.ell('avatar', r, 80, 72, 8, 8, V(64, 80, C.blueL, C.blue))
    k.rect('field1', r, 52, 86, 56, 9, 3, C.greyL); k.rect('field2', r, 52, 100, 56, 9, 3, C.greyL)
    k.path('dots', r, [70, 104], 'M58 104.5 H59 M63 104.5 H64 M68 104.5 H69 M73 104.5 H74', { stroke: C.dark, width: 3 })
    const caret = k.rect('caret', r, 78, 101, 1.6, 7, 0.6, C.dark)
    const hook = k.node('hookN', r, [132, 60])
    k.path('line', hook, [132, 40], 'M132 14 V58', { stroke: C.greyD, width: 2 })
    k.path('hook', hook, [128, 70], 'M132 56 V68 C132 80 116 80 116 70 V64', { stroke: C.greyD, width: 4 }); k.poly('barb', hook, [[116, 60], [111, 68], [121, 68]], C.greyD)
    return { dur: 120, tracks: [[caret, P.opacity, [[0, 1], [30, 1], [31, 0], [60, 0], [61, 1], [90, 1], [91, 0], [120, 0]], 'hold'], [hook, P.y, [[0, -10], [60, 0], [120, -10]]]] }
  },
  padlock(k, r) {
    const V = k.lg
    const shackle = k.path('shackle', r, [80, 50], 'M56 78 V56 C56 30 104 30 104 56 V78', { stroke: C.greyD, width: 11 })
    k.path('shackleHL', r, [64, 50], 'M58 70 V56 C58 44 66 36 76 34', { stroke: C.greyL, width: 3 })
    k.rect('lock', r, 36, 72, 88, 66, 12, k.lgd(36, 72, 124, 138, C.goldL, C.goldD))
    k.path('lockHL', r, [42, 104], 'M42 82 V128', { stroke: HL2, width: 3.5 })
    k.rect('lockShade', r, 36, 126, 88, 12, 0, SH)
    k.ell('keyhole', r, 80, 98, 8, 8, C.goldD); k.path('keyslot', r, [80, 110], 'M76 100 H84 L86 118 H74 Z', { fill: C.goldD })
    const shine = k.spark('shine', r, 110, 84, 7, C.white, { opacity: 0 })
    return { dur: 180, tracks: [
      [shackle, P.y, [[0, 0], [100, 0], [112, -8], [130, 0], [180, 0]]],
      [shine, P.opacity, pulse(180, 0, 1, 40, 36)], [shine, P.rot, [[0, 0], [76, deg(90)], [180, deg(90)]]],
    ] }
  },
  chat(k, r) {
    const V = k.lg, b1 = k.node('b1', r, [58, 64]), b2 = k.node('b2', r, [100, 106])
    k.path('bub1', b1, [58, 62], 'M20 44 C20 36 26 32 34 32 H88 C96 32 100 36 100 44 V72 C100 80 96 84 88 84 H42 L28 96 V84 C22 84 20 80 20 72 Z', { fill: k.lgd(20, 32, 100, 96, C.blueL, C.blueD) })
    k.path('bub1HL', b1, [36, 40], 'M28 46 C28 40 32 38 38 38', { stroke: HL2, width: 3 })
    const dots = [44, 60, 76].map((x, i) => k.ell(`dot${i}`, b1, x, 58, 5, 5, C.white))
    k.path('bub2', b2, [100, 106], 'M60 94 C60 88 64 86 70 86 H126 C132 86 136 88 136 94 V114 C136 120 132 122 126 122 H122 V134 L108 122 H70 C64 122 60 120 60 114 Z', { fill: V(86, 134, C.white, C.grey) })
    k.path('bub2t', b2, [98, 104], 'M70 100 H124 M70 110 H104', { stroke: C.greyD, width: 3 })
    k.ell('warn', r, 134, 84, 9, 9, V(75, 93, C.redL, C.red)); k.rect('warnI', r, 133, 79, 2, 6, 1, C.white); k.ell('warnD', r, 134, 88, 1.2, 1.2, C.white)
    return { dur: 120, tracks: [
      ...dots.map((d, i) => [d, P.y, [[0, 0], [i * 10 + 10, -5], [i * 10 + 25, 0], [120, 0]]]),
      [b2, P.sx, [[0, 1], [80, 1], [88, 1.06], [100, 1], [120, 1]]], [b2, P.sy, [[0, 1], [80, 1], [88, 1.06], [100, 1], [120, 1]]],
    ] }
  },
  profile(k, r) {
    const V = k.lg
    k.rect('cardBack', r, 40, 38, 84, 104, 10, '#00000014')
    k.rect('card', r, 36, 32, 84, 104, 10, V(32, 136, C.white, C.greyL))
    k.rect('cover', r, 36, 32, 84, 28, 10, k.lgx(36, 120, C.tealL, C.teal)); k.rect('coverSq', r, 36, 50, 84, 10, 0, C.teal)
    k.ell('avRing', r, 78, 62, 18, 18, C.white); k.ell('av', r, 78, 62, 15, 15, k.lgd(63, 47, 93, 77, C.orangeL, C.orangeD)); k.ell('avHead', r, 78, 58, 6, 6, C.creamL); k.path('avBody', r, [78, 70], 'M68 74 C68 66 88 66 88 74 Z', { fill: C.creamL })
    k.rect('name', r, 56, 86, 44, 6, 3, C.dark); k.rect('line1', r, 48, 98, 60, 5, 2.5, C.grey); k.rect('line2', r, 48, 108, 42, 5, 2.5, C.grey)
    k.rect('btn', r, 48, 118, 60, 11, 5.5, k.lgx(48, 108, C.blueL, C.blue))
    const heart = k.node('heartN', r, [118, 36])
    k.ell('heartBg', heart, 118, 36, 13, 13, V(23, 49, C.redL, C.red)); k.path('heart', heart, [118, 36], 'M118 42 C110 36 112 28 118 32 C124 28 126 36 118 42 Z', { fill: C.white })
    return { dur: 90, tracks: [[heart, P.sx, [[0, 1], [10, 1.25], [20, 0.95], [30, 1.1], [40, 1], [90, 1]]], [heart, P.sy, [[0, 1], [10, 1.25], [20, 0.95], [30, 1.1], [40, 1], [90, 1]]]] }
  },
  // ---------- Chương 6: Kiếm tiền ----------
  chart(k, r) {
    const V = k.lg
    k.rect('legL', r, 42, 116, 5, 26, 2, C.woodD); k.rect('legR', r, 112, 116, 5, 26, 2, C.woodD)
    k.rect('board', r, 24, 30, 112, 88, 6, V(30, 118, C.white, C.greyL)); k.rect('boardEdge', r, 22, 114, 116, 6, 3, C.grey)
    k.path('axis', r, [76, 74], 'M36 42 V104 H124', { stroke: C.greyD, width: 2.4 })
    const bars = [[46, C.tealL, C.teal, 22], [66, C.blueL, C.blue, 36], [86, C.orangeL, C.orange, 28], [106, C.greenL, C.green, 52]].map(([x, a, b, h], i) => k.rect(`bar${i}`, r, x, 104 - h, 13, h, 2, k.lgx(x, x + 13, a, b)))
    const arrow = k.node('arrowN', r, [78, 54])
    k.path('trend', arrow, [76, 66], 'M42 88 L62 74 L82 80 L112 48', { stroke: C.red, width: 4 }); k.poly('arrowHead', arrow, [[116, 42], [118, 56], [105, 48]], C.red)
    return { dur: 150, tracks: [
      ...bars.map((b, i) => [b, P.sy, [[0, 1], [i * 12 + 20, 1], [i * 12 + 35, 1.12], [i * 12 + 55, 1], [150, 1]]]),
      [arrow, P.y, [[0, 0], [75, -4], [150, 0]]],
    ] }
  },
  gold(k, r) {
    const V = k.lg
    const bar = (nm, x, y) => {
      k.poly(nm + 'Top', r, [[x + 5, y - 8], [x + 39, y - 8], [x + 44, y], [x, y]], C.goldL)
      k.path(nm, r, [x + 22, y + 9], `M${x} ${y} H${x + 44} L${x + 40} ${y + 18} H${x + 4} Z`, { fill: V(y, y + 18, C.gold, C.goldD) })
      k.path(nm + 'Mark', r, [x + 22, y + 9], `M${x + 14} ${y + 9} H${x + 30}`, { stroke: '#b97c0caa', width: 2 })
    }
    bar('g1', 16, 118); bar('g2', 62, 118); bar('g3', 108, 118); bar('g4', 38, 98); bar('g5', 84, 98); bar('g6', 60, 78)
    const coins = [[24, 98], [138, 100]].map(([x, y], i) => { const n = k.node(`coin${i}`, r, [x, y]); k.ell(`c${i}`, n, x, y, 9, 9, k.lgd(x - 9, y - 9, x + 9, y + 9, C.goldL, C.goldD)); k.path(`cm${i}`, n, [x, y], `M${x} ${y - 4} V${y + 4}`, { stroke: C.goldD, width: 2 }); return n })
    const sparks = [[60, 68, 7], [118, 86, 6], [34, 88, 5]].map(([x, y, s], i) => k.spark(`sp${i}`, r, x, y, s, C.white, { opacity: 0 }))
    return { dur: 120, tracks: [
      ...sparks.map((s, i) => [s, P.opacity, pulse(120, 0, 1, i * 30 + 5, 36)]),
      ...coins.map((c, i) => [c, P.y, [[0, 0], [30 + i * 20, -5], [60 + i * 20, 0], [120, 0]]]),
    ] }
  },
  briefcase(k, r) {
    const V = k.lg
    k.path('handle', r, [80, 50], 'M62 60 V52 C62 44 98 44 98 52 V60', { stroke: C.woodD, width: 6 })
    const papers = k.node('papers', r, [80, 62])
    k.rect('paper1', papers, 54, 48, 32, 24, 2, C.white); k.rect('paper2', papers, 74, 44, 32, 28, 2, V(44, 72, C.white, C.greyL)); k.path('ptxt', papers, [90, 54], 'M80 52 H100 M80 58 H94', { stroke: C.grey, width: 2 })
    k.rect('bill', papers, 58, 52, 22, 12, 2, V(52, 64, C.greenL, C.green))
    k.rect('case', r, 26, 60, 108, 78, 10, k.lgd(26, 60, 134, 138, C.woodL, C.woodD))
    k.rect('flap', r, 26, 60, 108, 26, 10, V(60, 86, C.woodL, C.wood)); k.rect('flapEdge', r, 26, 82, 108, 4, 0, C.woodD)
    k.path('caseHL', r, [32, 104], 'M31 90 V130', { stroke: HL, width: 3 })
    k.rect('clasp', r, 70, 78, 20, 16, 4, k.lgd(70, 78, 90, 94, C.goldL, C.goldD)); k.rect('claspD', r, 76, 85, 8, 4, 1, C.goldD)
    k.rect('tag', r, 104, 100, 16, 24, 3, C.creamL); k.ell('tagHole', r, 112, 105, 2, 2, C.woodD)
    return { dur: 150, tracks: [[papers, P.y, [[0, 8], [60, -6], [100, 8], [150, 8]]]] }
  },
  register(k, r) {
    const V = k.lg
    const drawer = k.node('drawerN', r, [80, 132])
    k.rect('drawer', drawer, 30, 124, 100, 16, 4, V(124, 140, C.teal, C.tealD)); k.rect('drawerHandle', drawer, 70, 130, 20, 4, 2, C.white)
    k.rect('base', r, 24, 100, 112, 28, 7, k.lgd(24, 100, 136, 128, C.tealL, C.tealD))
    k.path('top', r, [80, 86], 'M38 100 H122 L112 70 H48 Z', { fill: V(70, 100, C.tealL, C.teal) })
    for (let i = 0; i < 8; i++) k.rect(`key${i}`, r, 56 + (i % 4) * 13, 78 + Math.floor(i / 4) * 10, 10, 7, 2, V(78, 85, C.white, C.greyL))
    k.rect('display', r, 56, 44, 48, 22, 4, k.lgd(56, 44, 104, 66, C.darkL, C.dark)); k.rect('neck', r, 74, 66, 12, 6, 0, C.darkL)
    const num = k.path('num', r, [80, 55], 'M64 55 H96', { stroke: C.greenL, width: 4 })
    const receipt = k.node('receiptN', r, [118, 56])
    k.rect('receipt', receipt, 110, 32, 18, 34, 1, V(32, 66, C.white, C.greyL)); k.path('rcpt', receipt, [118, 46], 'M113 40 H125 M113 46 H123 M113 52 H125', { stroke: C.grey, width: 1.6 })
    k.path('baseHL', r, [80, 103], 'M32 103 H128', { stroke: HL, width: 2 })
    return { dur: 180, tracks: [
      [drawer, P.y, [[0, 0], [60, 0], [70, 8], [120, 8], [130, 0], [180, 0]]],
      [receipt, P.y, [[0, 14], [90, 0], [150, 0], [180, 14]]],
      [num, P.opacity, [[0, 1], [70, 1], [75, 0.2], [80, 1], [85, 0.2], [90, 1], [180, 1]]],
    ] }
  },
}

const out = new URL('../public/scenes/', import.meta.url)
mkdirSync(out, { recursive: true })
let total = 0
for (const [name, draw] of Object.entries(SCENES)) {
  const k = kit('Scene', 160, 160)
  const root = k.node('root', null, [80, G])
  // bóng tiếp đất hai lớp: quầng rộng mờ + lõi đậm sát chân
  k.ell('shadowWide', root, 80, G, 62, 9, '#0b3b4014'); k.ell('shadowCore', root, 80, G, 44, 5, '#0b3b4024')
  const { dur, tracks } = draw(k, root)
  k.R.anim('idle', dur, 1, tracks)
  // chạm: nhún xuống, bật lên, rung về chỗ cũ (kiểu thạch), tâm ở chân cảnh
  k.R.anim('poke', 42, 0, [
    [root, P.sy, [[0, 1], [6, 0.82], [16, 1.12], [26, 0.95], [34, 1.03], [42, 1]]],
    [root, P.sx, [[0, 1], [6, 1.14], [16, 0.92], [26, 1.04], [34, 0.98], [42, 1]]],
  ])
  k.R.machine('Scene', [{ name: 'poke', type: 'trigger' }], [
    { name: 'idle', entry: 'idle', states: [{ name: 'idle', anim: 'idle' }] },
    { name: 'poke', entry: 'exit', any: [{ to: 'poke', trigger: 'poke', ms: 0 }], states: [{ name: 'poke', anim: 'poke', go: [{ to: 'exit', exitPct: 100, ms: 120 }] }] },
  ])
  const buf = k.R.build()
  writeFileSync(new URL(`${name}.riv`, out), buf)
  writeFileSync(new URL(`${name}.svg`, out), k.toSvg())
  total += buf.length
}
console.log(`public/scenes: ${Object.keys(SCENES).length} cảnh, tổng ${Math.round(total / 1024)} KB`)
