import { writeFileSync } from 'node:fs'
import { createRiv, P, deg } from './riv.mjs'
import { parrot, C, D } from './parrot.mjs'

export const MOODS = ['idle', 'happy', 'sad', 'wave', 'surprised', 'think', 'determined', 'lookLeft', 'lookRight', 'sleep']
const R = createRiv({ name: 'Vet', width: 260, height: 290, offset: [30, 10] })
const { node, ellipse, path, rect } = R

const body = node('body', null, [100, 258])
const tailN = node('tail', body, [120, 240])
const crest = node('crest', body, [100, 96])
const wingL = node('wingL', body, [46, 170]), wingR = node('wingR', body, [154, 170])
const face = node('face', body, [100, 140])
const eyes = node('eyes', face, [100, 138])
const eyeL = node('eyeL', eyes, [76, 138]), eyeR = node('eyeR', eyes, [124, 138])
const patL = node('patL', eyeL, [76, 138]), patR = node('patR', eyeR, [124, 138])
const openL = node('openL', eyeL, [76, 138]), openR = node('openR', eyeR, [124, 138])
const pupL = node('pupL', openL, [78, 140]), pupR = node('pupR', openR, [126, 140])
const beakN = node('beak', face, [100, 165])
const mouth = node('mouth', beakN, [100, 185], { opacity: 0 })

const shadow = ellipse('shadow', null, 100, 266, 48, 7, '#1f0b3b40')
path('tailB', tailN, [156, 247], D.tailB, { fill: C.blue })
path('tailR', tailN, [146, 254], D.tailR, { fill: C.redDark })
path('crest1', crest, [82, 80], D.crest1, { fill: C.blue })
path('crest3', crest, [120, 86], D.crest3, { fill: C.yellow })
path('crest2', crest, [102, 72], D.crest2, { fill: C.red })
path('torso', body, [100, 173], D.torso, { fill: C.red })
path('shade', body, [100, 225], D.shade, { fill: C.redDark })
const bellyS = node('bellyN', body, [100, 212])
ellipse('belly', bellyS, 100, 212, 42, 33, C.belly)
path('scallops', bellyS, [100, 214], D.scallops, { stroke: C.scallop, width: 4 })
rect('footL', body, 66, 253, 28, 13, 6.5, C.feet); rect('footR', body, 106, 253, 28, 13, 6.5, C.feet)
for (const [side, w, x] of [['L', wingL, 40], ['R', wingR, 160]]) D.wing[side].forEach((d, i) => path(`wing${side}${i}`, w, [x, 196], d, { fill: [C.blue, C.yellow, C.wing][i] }))
ellipse('cheekL', face, 52, 170, 10, 7, C.cheek); ellipse('cheekR', face, 148, 170, 10, 7, C.cheek)
ellipse('patchL', patL, 76, 138, 24, 24, C.patch); ellipse('patchR', patR, 124, 138, 24, 24, C.patch)
for (const [pup, cx] of [[pupL, 76], [pupR, 124]]) {
  ellipse('pupil', pup, cx + 2, 140, 13, 13, C.pupil)
  ellipse('glint', pup, cx + 6, 135, 4.5, 4.5, '#ffffff')
}
const happyL = path('happyL', eyeL, [76, 136], 'M63 144 Q76 126 89 144', { stroke: C.pupil, width: 7 }, { opacity: 0 })
const happyR = path('happyR', eyeR, [124, 136], 'M111 144 Q124 126 137 144', { stroke: C.pupil, width: 7 }, { opacity: 0 })
const closedL = path('closedL', eyeL, [76, 140], 'M63 138 Q76 148 89 138', { stroke: C.pupil, width: 6.5 }, { opacity: 0 })
const closedR = path('closedR', eyeR, [124, 140], 'M111 138 Q124 148 137 138', { stroke: C.pupil, width: 6.5 }, { opacity: 0 })
const browL = path('browL', face, [74, 105], 'M62 107 Q74 99 86 107', { stroke: C.brow, width: 7 })
const browR = path('browR', face, [126, 105], 'M114 107 Q126 99 138 107', { stroke: C.brow, width: 7 })
const lower = ellipse('lower', beakN, 100, 176, 13, 12, C.beakDark)
path('jaw', mouth, [100, 194], 'M80 176 Q100 238 120 176 Z', { fill: C.beakDark })
path('mouthIn', mouth, [100, 192], 'M85 180 Q100 227 115 180 Z', { fill: C.mouth })
ellipse('tongue', mouth, 100, 200, 7.5, 4, C.tongue)
path('beakUp', beakN, [100, 166], D.beak, { fill: C.beak })
path('shine', beakN, [96, 151], D.shine, { stroke: '#fff1c9', width: 4 })
const tear = path('tear', face, [58, 162], 'M58 152 Q51 164 58 169 Q65 164 58 152 Z', { fill: C.tear }, { opacity: 0 })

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
function pose(over = []) { const m = new Map(REST); for (const [h, k, v] of over) m.set(find(h, k), v); return m }
const wings = (l, r) => [[wingL, P.rot, deg(l)], [wingR, P.rot, deg(-r)]]
const look = (x, y) => [[pupL, P.x, x], [pupL, P.y, y], [pupR, P.x, x], [pupR, P.y, y]]
const eyesKind = k => k === 'happy' ? [[openL, P.opacity, 0], [openR, P.opacity, 0], [happyL, P.opacity, 1], [happyR, P.opacity, 1]]
  : k === 'closed' ? [[openL, P.opacity, 0], [openR, P.opacity, 0], [closedL, P.opacity, 1], [closedR, P.opacity, 1]] : []
const browsMood = m => { const a = { sad: [-16, 16], up: [-10, 10], determined: [12, -12] }[m]; const dy = m === 'up' ? -8 : m === 'sad' ? 2 : 0; return [[browL, P.rot, deg(a[0])], [browR, P.rot, deg(a[1])], [browL, P.y, dy], [browR, P.y, dy]] }
const openMouth = [[mouth, P.opacity, 1], [lower, P.opacity, 0]]
const turn = t => [[face, P.x, t * 16], [crest, P.x, t * 8], [crest, P.rot, deg(t * 10)], [tailN, P.x, -t * 10], [bellyS, P.x, t * 8],
  [t < 0 ? eyeR : eyeL, P.sx, 1 - Math.abs(t) * 0.25], [wingL, P.x, t < 0 ? 8 : -4], [wingR, P.x, t < 0 ? 4 : -8], [t < 0 ? wingL : wingR, P.sx, 0.8], ...look(t * 5, 2)]

const POSES = {
  idle: pose(),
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
const flap = (from, amp, half, dur, sign = 1) => v => { const out = []; for (let f = 0, k = 0; f <= dur; f += half, k++) out.push([f, v + (k % 2 ? sign * amp : 0)]); if (out.at(-1)[0] !== dur) out.push([dur, v]); return out }
R.anim('happy', 96, 0, tracksOf(POSES.happy, {
  [`body.${P.y}`]: () => [[0, 0], [6, 2], [18, -16], [30, 0], [36, 2], [48, -16], [60, 0], [96, 0]],
  [`body.${P.sy}`]: () => [[0, 1], [6, 0.95], [18, 1.04], [30, 0.96], [36, 0.95], [48, 1.04], [60, 0.96], [72, 1], [96, 1]],
  [`body.${P.sx}`]: () => [[0, 1], [6, 1.04], [18, 0.97], [30, 1.03], [36, 1.04], [48, 0.97], [60, 1.03], [72, 1], [96, 1]],
  [`wingL.${P.rot}`]: () => [[0, deg(20)], [10, deg(105)], [22, deg(78)], [34, deg(105)], [46, deg(78)], [58, deg(105)], [76, deg(45)], [96, deg(20)]],
  [`wingR.${P.rot}`]: () => [[0, deg(-20)], [10, deg(-105)], [22, deg(-78)], [34, deg(-105)], [46, deg(-78)], [58, deg(-105)], [76, deg(-45)], [96, deg(-20)]],
  [`shadow.${P.sx}`]: () => [[0, 1], [18, 0.78], [30, 1], [48, 0.78], [60, 1], [96, 1]],
  [`shadow.${P.sy}`]: () => [[0, 1], [18, 0.78], [30, 1], [48, 0.78], [60, 1], [96, 1]],
}, 96))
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

const moodStates = MOODS.map((m, i) => ({ name: m, anim: m, go: MOODS.map((o, j) => (i === j ? null : { to: o, when: ['mood', j], ms: 320 })).filter(Boolean) }))
R.machine('Vet', [{ name: 'mood', type: 'number' }, { name: 'poke', type: 'trigger' }], [
  { name: 'mood', entry: 'idle', states: moodStates },
  { name: 'blink', entry: 'blink', states: [{ name: 'blink', anim: 'blink' }] },
  { name: 'poke', entry: 'exit', any: [{ to: 'poke', trigger: 'poke', ms: 0 }], states: [{ name: 'poke', anim: 'poke', go: [{ to: 'exit', exitPct: 100, ms: 300 }] }] },
])

const out = new URL('../public/', import.meta.url)
const buf = R.build()
writeFileSync(new URL('vet.riv', out), buf)
writeFileSync(new URL('vet.svg', out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 40 240 240"><ellipse cx="100" cy="266" rx="48" ry="7" fill="#0b3b40" opacity="0.12"/>${parrot()}</svg>`)
console.log(`public/vet.riv: ${buf.length} byte, ${MOODS.length} tâm trạng; public/vet.svg`)
