// Dựng vẹt mũm mĩm thành file Rive: node scripts/make-vet-riv.mjs → public/vet.riv (+ public/vet.svg làm hình dự phòng)
// Máy trạng thái "Vet": số mood (xem MOODS) và kích hoạt poke (chạm). Lớp chớp mắt chạy song song.
import { writeFileSync } from 'node:fs'
import { createRiv, P, deg } from './riv.mjs'
import { parrot } from './parrot.mjs'

export const MOODS = ['idle', 'happy', 'sad', 'wave', 'surprised', 'think', 'determined', 'lookLeft', 'lookRight', 'sleep']
const C = { red: '#ef4444', redDark: '#d12f3a', wing: '#c81d32', teal: '#2a9d8f', belly: '#ffd3a5', cheek: '#ff9f9f', beak: '#ffb703', beakDark: '#fb8500', mouth: '#7a1f2b', tongue: '#ff7b8a', pupil: '#22303a', brow: '#9b1c27', tear: '#7cc8f0' }
// Artboard 260×290; toạ độ vẽ theo khung 200×300 của parrot.mjs, lệch (30, 10).
const R = createRiv({ name: 'Vet', width: 260, height: 290, offset: [30, 10] })
const { node, ellipse, path, rect } = R

// ---- khung ----
const body = node('body', null, [100, 258])
const tailN = node('tail', body, [100, 232])
const crest = node('crest', body, [100, 96])
const wingL = node('wingL', body, [46, 170]), wingR = node('wingR', body, [154, 170])
const face = node('face', body, [100, 140])
const eyes = node('eyes', face, [100, 138])
const eyeL = node('eyeL', eyes, [78, 138]), eyeR = node('eyeR', eyes, [122, 138])
const openL = node('openL', eyeL, [78, 138]), openR = node('openR', eyeR, [122, 138])
const pupL = node('pupL', openL, [80, 140]), pupR = node('pupR', openR, [124, 140])
const beakN = node('beak', face, [100, 165])
const mouth = node('mouth', beakN, [100, 185], { opacity: 0 })

// ---- hình, từ dưới lên trên ----
const shadow = ellipse('shadow', null, 100, 266, 48, 7, '#1f0b3b40')
path('tailG', tailN, [92, 248], 'M88 232 C82 246 85 258 92 263 C96 254 98 244 98 232 Z', { fill: C.teal })
path('tailR', tailN, [104, 248], 'M102 232 C106 246 104 258 98 263 C110 258 114 246 110 232 Z', { fill: C.redDark })
path('crest1', crest, [90, 80], 'M84 96 C76 82 78 68 88 62 C92 74 96 86 96 96 Z', { fill: C.redDark })
path('crest2', crest, [110, 72], 'M94 94 C90 72 98 56 114 52 C124 50 130 58 124 64 C118 68 112 64 114 60 C106 66 104 80 106 94 Z', { fill: C.red })
path('crest3', crest, [118, 88], 'M106 96 C112 84 122 78 132 80 C128 90 120 96 112 100 Z', { fill: C.redDark })
path('torso', body, [100, 174], 'M100 90 C140 90 164 120 164 162 L164 196 C164 236 138 258 100 258 C62 258 36 236 36 196 L36 162 C36 120 60 90 100 90 Z', { fill: C.red })
path('shade', body, [100, 224], 'M36 190 L36 196 C36 236 62 258 100 258 C138 258 164 236 164 196 L164 190 C156 224 132 240 100 240 C68 240 44 224 36 190 Z', { fill: C.redDark })
const bellyS = ellipse('belly', body, 100, 210, 40, 34, C.belly)
rect('footL', body, 70, 252, 24, 10, 5, C.beak); rect('footR', body, 106, 252, 24, 10, 5, C.beak)
path('wingLa', wingL, [44, 196], 'M44 156 C26 172 25 208 40 230 C56 224 64 202 62 176 Z', { fill: C.wing })
path('wingLb', wingL, [44, 216], 'M31 204 C32 218 35 225 40 230 C50 226 56 218 58 208 C48 210 38 209 31 204 Z', { fill: C.teal })
path('wingRa', wingR, [156, 196], 'M156 156 C174 172 175 208 160 230 C144 224 136 202 138 176 Z', { fill: C.wing })
path('wingRb', wingR, [156, 216], 'M169 204 C168 218 165 225 160 230 C150 226 144 218 142 208 C152 210 162 209 169 204 Z', { fill: C.teal })
ellipse('cheekL', face, 62, 160, 11, 7, C.cheek); ellipse('cheekR', face, 138, 160, 11, 7, C.cheek)
for (const [open, pup, cx] of [[openL, pupL, 78], [openR, pupR, 122]]) {
  ellipse('white', open, cx, 138, 17, 17, '#ffffff')
  ellipse('pupil', pup, cx + 2, 140, 9, 9, C.pupil)
  ellipse('glint', pup, cx + 5, 136, 3.5, 3.5, '#ffffff')
}
const happyL = path('happyL', eyeL, [78, 136], 'M66 142 Q78 128 90 142', { stroke: C.pupil, width: 5.5 }, { opacity: 0 })
const happyR = path('happyR', eyeR, [122, 136], 'M110 142 Q122 128 134 142', { stroke: C.pupil, width: 5.5 }, { opacity: 0 })
const closedL = path('closedL', eyeL, [78, 140], 'M66 138 Q78 146 90 138', { stroke: C.pupil, width: 5 }, { opacity: 0 })
const closedR = path('closedR', eyeR, [122, 140], 'M110 138 Q122 146 134 138', { stroke: C.pupil, width: 5 }, { opacity: 0 })
const browL = path('browL', face, [78, 109], 'M65 112 Q78 103 91 112', { stroke: C.brow, width: 5 })
const browR = path('browR', face, [122, 109], 'M109 112 Q122 103 135 112', { stroke: C.brow, width: 5 })
const lower = ellipse('lower', beakN, 100, 172, 10, 9, C.beakDark)
path('jaw', mouth, [100, 192], 'M86 180 Q100 216 114 180 Z', { fill: C.beakDark })
path('mouthIn', mouth, [100, 190], 'M89 182 Q100 208 111 182 Z', { fill: C.mouth })
ellipse('tongue', mouth, 100, 196, 6, 4, C.tongue)
path('beakUp', beakN, [100, 166], 'M100 146 C110 146 116 154 116 164 C116 176 108 186 100 194 C92 186 84 176 84 164 C84 154 90 146 100 146 Z', { fill: C.beak })
path('shine', beakN, [100, 154], 'M92 156 Q100 151 108 156', { stroke: '#fff4cc', width: 3 })
const tear = path('tear', face, [66, 160], 'M66 152 Q61 161 66 165 Q71 161 66 152 Z', { fill: C.tear }, { opacity: 0 })

// ---- tư thế: mỗi tư thế đặt đủ mọi thuộc tính được hoạt ảnh, để đổi trạng thái không còn sót giá trị cũ ----
const REST = new Map([
  [[body, P.y], 0], [[body, P.sx], 1], [[body, P.sy], 1], [[body, P.rot], 0],
  [[wingL, P.rot], 0], [[wingR, P.rot], 0], [[wingL, P.x], 0], [[wingR, P.x], 0], [[wingL, P.sx], 1], [[wingR, P.sx], 1],
  [[crest, P.rot], 0], [[crest, P.x], 0], [[tailN, P.x], 0], [[face, P.x], 0], [[bellyS, P.x], 0],
  [[eyeL, P.sx], 1], [[eyeR, P.sx], 1], [[eyeL, P.sy], 1], [[eyeR, P.sy], 1],
  [[pupL, P.x], 0], [[pupL, P.y], 0], [[pupR, P.x], 0], [[pupR, P.y], 0], [[pupL, P.sx], 1], [[pupL, P.sy], 1], [[pupR, P.sx], 1], [[pupR, P.sy], 1],
  [[openL, P.opacity], 1], [[openR, P.opacity], 1], [[happyL, P.opacity], 0], [[happyR, P.opacity], 0], [[closedL, P.opacity], 0], [[closedR, P.opacity], 0],
  [[browL, P.rot], 0], [[browR, P.rot], 0], [[browL, P.y], 0], [[browR, P.y], 0],
  [[mouth, P.opacity], 0], [[lower, P.opacity], 1], [[tear, P.opacity], 0], [[shadow, P.sx], 1], [[shadow, P.sy], 1],
])
const KEYS = [...REST.keys()]
const find = (h, k) => KEYS.find(([a, b]) => a === h && b === k)
// pose(): ghi đè vài giá trị → bản đầy đủ. wing(up): góc giơ cánh như parrot.mjs (trái quay thuận, phải quay nghịch).
function pose(over = []) { const m = new Map(REST); for (const [h, k, v] of over) m.set(find(h, k), v); return m }
const wings = (l, r) => [[wingL, P.rot, deg(l)], [wingR, P.rot, deg(-r)]]
const look = (x, y) => [[pupL, P.x, x], [pupL, P.y, y], [pupR, P.x, x], [pupR, P.y, y]]
const eyesKind = k => k === 'happy' ? [[openL, P.opacity, 0], [openR, P.opacity, 0], [happyL, P.opacity, 1], [happyR, P.opacity, 1]]
  : k === 'closed' ? [[openL, P.opacity, 0], [openR, P.opacity, 0], [closedL, P.opacity, 1], [closedR, P.opacity, 1]] : []
const browsMood = m => { const a = { sad: [14, -14], up: [-10, 10], determined: [12, -12] }[m]; const dy = m === 'up' ? -8 : m === 'sad' ? 2 : 0; return [[browL, P.rot, deg(a[0])], [browR, P.rot, deg(a[1])], [browL, P.y, dy], [browR, P.y, dy]] }
const openMouth = [[mouth, P.opacity, 1], [lower, P.opacity, 0]]
const turn = t => [[face, P.x, t * 16], [crest, P.x, t * 8], [crest, P.rot, deg(t * 10)], [tailN, P.x, -t * 10], [bellyS, P.x, t * 8],
  [t < 0 ? eyeR : eyeL, P.sx, 1 - Math.abs(t) * 0.25], [wingL, P.x, t < 0 ? 8 : -4], [wingR, P.x, t < 0 ? 4 : -8], [t < 0 ? wingL : wingR, P.sx, 0.8], ...look(t * 5, 2)]

const POSES = {
  idle: pose(),
  // tư thế giữ lại sau khi vui: cánh hạ thấp, mắt cười (cánh chỉ giơ cao trong lúc nhảy)
  happy: pose([...eyesKind('happy'), ...openMouth, ...wings(20, 20)]),
  sad: pose([...browsMood('sad'), ...look(0, 6), ...wings(-8, -8), [body, P.sy, 0.95], [body, P.sx, 1.04], [tear, P.opacity, 1]]),
  wave: pose([...eyesKind('happy'), ...openMouth, ...wings(0, 115), [body, P.rot, deg(4)]]),
  surprised: pose([...browsMood('up'), ...openMouth, ...wings(40, 40), [eyeL, P.sx, 1.12], [eyeL, P.sy, 1.12], [eyeR, P.sx, 1.12], [eyeR, P.sy, 1.12], [pupL, P.sx, 0.72], [pupL, P.sy, 0.72], [pupR, P.sx, 0.72], [pupR, P.sy, 0.72], ...look(-1, -1)]),
  think: pose([...turn(-0.5), ...browsMood('up'), ...look(4, -7), [wingR, P.rot, deg(100)]]),
  determined: pose([...browsMood('determined'), ...wings(25, 25), ...look(0, 2)]),
  lookLeft: pose([...turn(-1), ...wings(10, 0)]),
  lookRight: pose([...turn(1), ...wings(0, 25), ...look(7, 0)]),
  sleep: pose([...eyesKind('closed'), [body, P.sy, 0.97], [body, P.sx, 1.02], [body, P.rot, deg(-6)]]),
}
// Hoạt ảnh của từng tâm trạng: tư thế giữ nguyên + chuyển động riêng (thở, vẫy, nhảy…).
const tracksOf = (p, motion = {}, dur = 1) => KEYS.map(([h, k]) => {
  const v = p.get(find(h, k)), m = motion[`${h.name}.${k}`]
  return [h, k, m ? m(v) : [[0, v], [dur, v]], m ? 'ease' : 'hold']
})
R.anim('idle', 240, 1, tracksOf(POSES.idle, {
  [`body.${P.sy}`]: () => [[0, 1], [60, 0.985], [120, 1], [180, 0.985], [240, 1]],
  [`body.${P.sx}`]: () => [[0, 1], [60, 1.02], [120, 1], [180, 1.02], [240, 1]],
  [`wingL.${P.rot}`]: () => [[0, 0], [60, deg(6)], [120, 0], [180, deg(6)], [240, 0]],
  [`wingR.${P.rot}`]: () => [[0, 0], [60, deg(-6)], [120, 0], [180, deg(-6)], [240, 0]],
  [`crest.${P.rot}`]: () => [[0, 0], [80, deg(4)], [160, deg(-3)], [240, 0]],
  [`pupL.${P.x}`]: () => [[0, 0], [90, 0], [100, 3], [150, 3], [160, 0], [240, 0]],
  [`pupR.${P.x}`]: () => [[0, 0], [90, 0], [100, 3], [150, 3], [160, 0], [240, 0]],
}, 240))
// Vỗ cánh: dao động quanh góc giơ cánh, mỗi nửa nhịp `half` khung, nội suy êm (ease in-out ở hai đầu ≈ hình sin, không khựng).
const flap = (from, amp, half, dur, sign = 1) => v => { const out = []; for (let f = 0, k = 0; f <= dur; f += half, k++) out.push([f, v + (k % 2 ? sign * amp : 0)]); if (out.at(-1)[0] !== dur) out.push([dur, v]); return out }
// vui: hai cú nhảy có nhún lấy đà, cánh vỗ 2,5 nhịp/giây quanh tư thế giơ cao (trước đây 8,5 nhịp/giây nên trông như run)
R.anim('happy', 96, 0, tracksOf(POSES.happy, {
  [`body.${P.y}`]: () => [[0, 0], [6, 2], [18, -16], [30, 0], [36, 2], [48, -16], [60, 0], [96, 0]],
  [`body.${P.sy}`]: () => [[0, 1], [6, 0.95], [18, 1.04], [30, 0.96], [36, 0.95], [48, 1.04], [60, 0.96], [72, 1], [96, 1]],
  [`body.${P.sx}`]: () => [[0, 1], [6, 1.04], [18, 0.97], [30, 1.03], [36, 1.04], [48, 0.97], [60, 1.03], [72, 1], [96, 1]],
  // cánh giơ lên khi nhảy, vỗ 2,5 nhịp/giây, rồi hạ dần về tư thế nghỉ vui (không kẹt ở góc giơ cao)
  [`wingL.${P.rot}`]: () => [[0, deg(20)], [10, deg(105)], [22, deg(78)], [34, deg(105)], [46, deg(78)], [58, deg(105)], [76, deg(45)], [96, deg(20)]],
  [`wingR.${P.rot}`]: () => [[0, deg(-20)], [10, deg(-105)], [22, deg(-78)], [34, deg(-105)], [46, deg(-78)], [58, deg(-105)], [76, deg(-45)], [96, deg(-20)]],
  [`shadow.${P.sx}`]: () => [[0, 1], [18, 0.78], [30, 1], [48, 0.78], [60, 1], [96, 1]],
  [`shadow.${P.sy}`]: () => [[0, 1], [18, 0.78], [30, 1], [48, 0.78], [60, 1], [96, 1]],
}, 96))
// vẫy: cánh phải dao động 30° mỗi 0,3 giây, thân lắc nhẹ theo, vòng lặp 72 khung khớp đầu–cuối
R.anim('wave', 72, 1, tracksOf(POSES.wave, {
  [`wingR.${P.rot}`]: flap(0, deg(30), 18, 72),
  [`body.${P.rot}`]: v => [[0, v], [36, v - deg(3)], [72, v]],
  [`crest.${P.rot}`]: () => [[0, deg(-3)], [36, deg(4)], [72, deg(-3)]],
}, 72))
for (const m of ['sad', 'surprised', 'think', 'determined', 'lookLeft', 'lookRight']) R.anim(m, 30, 0, tracksOf(POSES[m], {}, 30))
R.anim('sleep', 180, 1, tracksOf(POSES.sleep, { [`body.${P.sy}`]: v => [[0, v], [90, v - 0.025], [180, v]] }, 180))
R.anim('blink', 300, 1, [[eyes, P.sy, [[0, 1], [280, 1], [286, 0.1], [292, 1], [300, 1]]]])
R.anim('poke', 48, 0, [
  [body, P.y, [[0, 0], [14, -20], [30, -4], [40, 0], [48, 0]], 'spring'],
  [body, P.rot, [[0, 0], [14, deg(-10)], [30, deg(8)], [48, 0]]],
  [wingL, P.rot, [[0, 0], [10, deg(60)], [24, deg(60)], [40, 0]]], [wingR, P.rot, [[0, 0], [10, deg(-60)], [24, deg(-60)], [40, 0]]],
  [crest, P.rot, [[0, 0], [12, deg(-14)], [26, deg(10)], [40, 0]]],
])

// ---- máy trạng thái ----
const moodStates = MOODS.map((m, i) => ({ name: m, anim: m, go: MOODS.map((o, j) => (i === j ? null : { to: o, when: ['mood', j], ms: 320 })).filter(Boolean) }))
R.machine('Vet', [{ name: 'mood', type: 'number' }, { name: 'poke', type: 'trigger' }], [
  { name: 'mood', entry: 'idle', states: moodStates },
  { name: 'blink', entry: 'blink', states: [{ name: 'blink', anim: 'blink' }] },
  // lớp chạm: nằm ở exit (không áp gì) cho tới khi có poke, nhảy xong lại về exit để không đè tâm trạng
  { name: 'poke', entry: 'exit', any: [{ to: 'poke', trigger: 'poke', ms: 0 }], states: [{ name: 'poke', anim: 'poke', go: [{ to: 'exit', exitPct: 100, ms: 300 }] }] },
])

const out = new URL('../public/', import.meta.url)
const buf = R.build()
writeFileSync(new URL('vet.riv', out), buf)
// hình dự phòng (khi Rive chưa tải xong): tư thế đứng nghỉ, cùng khung với canvas Rive
writeFileSync(new URL('vet.svg', out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 40 240 240"><ellipse cx="100" cy="266" rx="48" ry="7" fill="#0b3b40" opacity="0.12"/>${parrot()}</svg>`)
console.log(`public/vet.riv: ${buf.length} byte, ${MOODS.length} tâm trạng; public/vet.svg`)
