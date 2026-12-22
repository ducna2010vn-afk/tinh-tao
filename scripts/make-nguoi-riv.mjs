import { mkdirSync, writeFileSync } from 'node:fs'
import { kit, P, deg } from './rive-kit.mjs'

export const POSES = ['idle', 'phone', 'surprised', 'worried', 'think', 'relieved', 'no', 'point']

const CAST = {
  be: { r: 40, legs: 62, torsoH: 60, W: 54, U: 30, F: 26, hair: 'boy', shorts: true,
    c: { skin: '#f6c9a0', skinDark: '#e7ad80', hair: '#3a2a22', brow: '#3a2a22', top: '#f59e0b', topDark: '#d9730b', pants: '#2563eb', shoe: '#ef4444' } },
  teen: { r: 38, legs: 84, torsoH: 72, W: 56, U: 36, F: 32, hair: 'pony',
    c: { skin: '#f3c39a', skinDark: '#e2a77a', hair: '#2b1f1b', brow: '#2b1f1b', top: '#2a9d8f', topDark: '#1d7a70', pants: '#334155', shoe: '#e2e8f0' } },
  'nguoi-lon': { r: 37, legs: 94, torsoH: 80, W: 64, U: 40, F: 35, hair: 'short',
    c: { skin: '#e9b48a', skinDark: '#d49a6e', hair: '#1f1a17', brow: '#1f1a17', top: '#3b82f6', topDark: '#2459c9', pants: '#374151', shoe: '#4b3621' } },
  ba: { r: 37, legs: 80, torsoH: 76, W: 64, U: 38, F: 33, hair: 'bun', glasses: true, sleeve: true,
    c: { skin: '#efc29f', skinDark: '#dba67f', hair: '#d3d8de', brow: '#9aa3ab', top: '#9f3a5a', topDark: '#7a2a45', pants: '#5b6470', shoe: '#6b4f3a' } },
}
const INK = '#22303a', MOUTH = '#8a2b33'
const ring = (x, y, q) => { const k = q * 0.5523; return `M${x - q} ${y} C${x - q} ${y - k} ${x - k} ${y - q} ${x} ${y - q} C${x + k} ${y - q} ${x + q} ${y - k} ${x + q} ${y} C${x + q} ${y + k} ${x + k} ${y + q} ${x} ${y + q} C${x - k} ${y + q} ${x - q} ${y + k} ${x - q} ${y} Z` }

function build(who) {
  const S = CAST[who], { r, U, F, c } = S
  const K = kit('Nguoi', 240, 300)
  const { R, node, path, ell, rect, lg } = K
  const cx = 120, ground = 292, hipY = ground - S.legs, top = hipY - S.torsoH, neckTop = top + 2
  const hx = cx, hy = neckTop - r * 0.88
  const l = cx - S.W / 2, rr = cx + S.W / 2

  const root = node('root', null, [cx, ground])
  const hips = node('hips', root, [cx, hipY])
  const torso = node('torso', hips, [cx, hipY])
  const chest = node('chest', torso, [cx, hipY])
  const shR = [l + 5, top + 10], shL = [rr - 5, top + 10]
  const armR = node('armR', chest, shR), foreR = node('foreR', armR, [shR[0], shR[1] + U]), handR = node('handR', foreR, [shR[0], shR[1] + U + F])
  const phone = node('phone', handR, [shR[0], shR[1] + U + F], { opacity: 0 })
  const armL = node('armL', chest, shL), foreL = node('foreL', armL, [shL[0], shL[1] + U]), handL = node('handL', foreL, [shL[0], shL[1] + U + F])
  const head = node('head', chest, [cx, neckTop])
  const tail = node('tail', head, S.hair === 'pony' ? [hx + r * 0.6, hy - r * 0.62] : S.hair === 'bun' ? [hx, hy - r * 0.9] : [hx + 4, hy - r * 0.95])
  const face = node('face', head, [hx, hy])
  const eyes = node('eyes', face, [hx, hy + r * 0.1])
  const ex = r * 0.37, ey = hy + r * 0.1
  const eyeR = node('eyeR', eyes, [hx - ex, ey]), eyeL = node('eyeL', eyes, [hx + ex, ey])
  const pupR = node('pupR', eyeR, [hx - ex, ey]), pupL = node('pupL', eyeL, [hx + ex, ey])
  const my = hy + r * 0.52
  const poseM = node('poseM', face, [hx, my]), talkM = node('talkM', face, [hx, my], { opacity: 0 })

  const shadow = ell('shadow', root, cx, ground, S.W * 0.62, 7, '#0b3b4024')
  const legX = [cx - 11, cx + 11]
  for (const [i, x] of legX.entries()) {
    const nm = i ? 'L' : 'R'
    if (S.shorts) {
      rect('leg' + nm, hips, x - 8, hipY + 20, 16, ground - hipY - 24, 7, c.skin)
      rect('shorts' + nm, hips, x - 10, hipY - 4, 20, 30, 6, c.pants)
    } else rect('leg' + nm, hips, x - 9, hipY - 4, 18, ground - hipY - 2, 8, lg(hipY, ground, c.pants, c.pants))
    ell('shoe' + nm, hips, x + (i ? 4 : -4), ground - 4, 13, 7, c.shoe)
  }

  const sleeve = S.sleeve ? c.top : c.skin
  const armShapes = (nm, parent, fore, hand, s) => {
    rect('upper' + nm, parent, s[0] - 7.5, s[1] - 5, 15, U + 9, 7.5, lg(s[1], s[1] + U, c.top, c.topDark))
    rect('fore' + nm, fore, s[0] - 6.5, s[1] + U - 4, 13, F + 6, 6.5, sleeve)
    return hand
  }
  ell('handBackR', handR, shR[0], shR[1] + U + F, 7.5, 7.5, c.skin)
  rect('neck', chest, cx - 8, neckTop - 8, 16, 16, 6, c.skinDark)
  const hip = hipY + 6
  path('shirt', chest, [cx, (top + hip) / 2], `M${l + 12} ${top} L${rr - 12} ${top} Q${rr} ${top} ${rr} ${top + 14} L${rr + 2} ${hip} L${l - 2} ${hip} L${l} ${top + 14} Q${l} ${top} ${l + 12} ${top} Z`, { fill: lg(top, hip, c.top, c.topDark) })
  path('shirtShade', chest, [cx, hip - 6], `M${l - 1} ${hip - 14} L${rr + 1} ${hip - 14} L${rr + 2} ${hip} L${l - 2} ${hip} Z`, { fill: c.topDark })
  path('collar', chest, [cx, top + 4], `M${cx - 11} ${top} Q${cx} ${top + 12} ${cx + 11} ${top}`, { stroke: c.skinDark, width: 3 })
  if (S.sleeve) path('placket', chest, [cx, (top + hip) / 2], `M${cx} ${top + 10} L${cx} ${hip - 2}`, { stroke: c.topDark, width: 2.5 })

  armShapes('L', armL, foreL, handL, shL)
  ell('handL', handL, shL[0], shL[1] + U + F, 7.5, 7.5, c.skin)

  if (S.hair === 'pony') {
    path('pony', tail, [hx + r * 1.1, hy], `M${hx + r * 0.55} ${hy - r * 0.72} C${hx + r * 1.55} ${hy - r * 0.85} ${hx + r * 1.65} ${hy + r * 0.25} ${hx + r * 1.22} ${hy + r * 0.95} C${hx + r * 1.1} ${hy + r * 0.35} ${hx + r * 0.98} ${hy - r * 0.15} ${hx + r * 0.5} ${hy - r * 0.4} Z`, { fill: c.hair })
    ell('tie', tail, hx + r * 0.68, hy - r * 0.62, 4.5, 4.5, '#f43f5e')
    path('hairBack', head, [hx, hy], `M${hx - r - 4} ${hy} C${hx - r - 6} ${hy - r * 1.4} ${hx + r + 6} ${hy - r * 1.4} ${hx + r + 4} ${hy} C${hx + r + 4} ${hy + r * 0.7} ${hx + r - 4} ${hy + r * 0.85} ${hx + r - 8} ${hy + r * 0.8} L${hx - r + 8} ${hy + r * 0.8} C${hx - r + 4} ${hy + r * 0.85} ${hx - r - 4} ${hy + r * 0.7} ${hx - r - 4} ${hy} Z`, { fill: c.hair })
  }
  if (S.hair === 'bun') {
    ell('bun', tail, hx, hy - r * 1.02, r * 0.4, r * 0.34, c.hair)
    path('hairBack', head, [hx, hy], `M${hx - r - 5} ${hy + 6} C${hx - r - 7} ${hy - r * 1.3} ${hx + r + 7} ${hy - r * 1.3} ${hx + r + 5} ${hy + 6} C${hx + r + 4} ${hy + r * 0.4} ${hx + r - 6} ${hy + r * 0.5} ${hx + r - 10} ${hy + r * 0.3} L${hx - r + 10} ${hy + r * 0.3} C${hx - r + 6} ${hy + r * 0.5} ${hx - r - 4} ${hy + r * 0.4} ${hx - r - 5} ${hy + 6} Z`, { fill: c.hair })
  }
  ell('earR', head, hx - r * 0.97, hy + r * 0.12, r * 0.17, r * 0.22, c.skinDark)
  ell('earL', head, hx + r * 0.97, hy + r * 0.12, r * 0.17, r * 0.22, c.skinDark)
  ell('headShape', head, hx, hy, r, r * 0.96, lg(hy - r, hy + r, c.skin, c.skinDark))
  ell('cheekR', face, hx - r * 0.55, hy + r * 0.42, r * 0.15, r * 0.09, '#ff8a8a66')
  ell('cheekL', face, hx + r * 0.55, hy + r * 0.42, r * 0.15, r * 0.09, '#ff8a8a66')

  for (const [eye, pup, x] of [[eyeR, pupR, hx - ex], [eyeL, pupL, hx + ex]]) {
    ell('white', eye, x, ey, 6.5, 7.5, '#ffffff')
    ell('pupil', pup, x, ey + 0.5, 4.4, 4.8, INK)
    ell('glint', pup, x + 1.6, ey - 1.6, 1.5, 1.5, '#ffffff')
  }
  const happyR = path('happyR', eyes, [hx - ex, ey], `M${hx - ex - 6} ${ey + 2} Q${hx - ex} ${ey - 6} ${hx - ex + 6} ${ey + 2}`, { stroke: INK, width: 3.5 }, { opacity: 0 })
  const happyL = path('happyL', eyes, [hx + ex, ey], `M${hx + ex - 6} ${ey + 2} Q${hx + ex} ${ey - 6} ${hx + ex + 6} ${ey + 2}`, { stroke: INK, width: 3.5 }, { opacity: 0 })
  const by = ey - 12
  const browR = path('browR', face, [hx - ex, by], `M${hx - ex - 6} ${by + 1} Q${hx - ex} ${by - 3} ${hx - ex + 6} ${by + 1}`, { stroke: c.brow, width: 3.2 })
  const browL = path('browL', face, [hx + ex, by], `M${hx + ex - 6} ${by + 1} Q${hx + ex} ${by - 3} ${hx + ex + 6} ${by + 1}`, { stroke: c.brow, width: 3.2 })

  const M = {
    smile: path('mSmile', poseM, [hx, my], `M${hx - 7} ${my - 1} Q${hx} ${my + 6} ${hx + 7} ${my - 1}`, { stroke: MOUTH, width: 3 }),
    o: ell('mO', poseM, hx, my + 1, 4.5, 5.5, MOUTH, { opacity: 0 }),
    flat: path('mFlat', poseM, [hx, my], `M${hx - 6} ${my + 1} Q${hx - 3} ${my - 1.5} ${hx} ${my + 1} Q${hx + 3} ${my + 3.5} ${hx + 6} ${my + 1}`, { stroke: MOUTH, width: 3 }, { opacity: 0 }),
    frown: path('mFrown', poseM, [hx, my], `M${hx - 7} ${my + 3} Q${hx} ${my - 4} ${hx + 7} ${my + 3}`, { stroke: MOUTH, width: 3 }, { opacity: 0 }),
    grin: path('mGrin', poseM, [hx, my], `M${hx - 9} ${my - 2} Q${hx} ${my + 11} ${hx + 9} ${my - 2} Z`, { fill: MOUTH }, { opacity: 0 }),
  }
  const T = [
    ell('tA', talkM, hx, my + 1, 5, 2.8, MOUTH, { opacity: 0 }),
    ell('tB', talkM, hx, my + 2, 6, 6.2, MOUTH, { opacity: 0 }),
    ell('tC', talkM, hx, my + 1, 4, 4.4, MOUTH, { opacity: 0 }),
  ]

  const hairFront = {
    boy: `M${hx - r - 1} ${hy + 4} C${hx - r - 3} ${hy - r * 1.35} ${hx + r + 3} ${hy - r * 1.35} ${hx + r + 1} ${hy + 4} C${hx + r * 0.8} ${hy - r * 0.35} ${hx + r * 0.3} ${hy - r * 0.55} ${hx - r * 0.1} ${hy - r * 0.42} C${hx - r * 0.35} ${hy - r * 0.6} ${hx - r * 0.8} ${hy - r * 0.4} ${hx - r - 1} ${hy + 4} Z`,
    pony: `M${hx - r - 2} ${hy + 2} C${hx - r - 2} ${hy - r * 1.3} ${hx + r + 2} ${hy - r * 1.3} ${hx + r + 2} ${hy + 2} C${hx + r * 0.6} ${hy - r * 0.5} ${hx + r * 0.1} ${hy - r * 0.65} ${hx - r * 0.25} ${hy - r * 0.45} C${hx - r * 0.5} ${hy - r * 0.2} ${hx - r * 0.8} ${hy - r * 0.1} ${hx - r - 2} ${hy + 2} Z`,
    short: `M${hx - r} ${hy - 2} C${hx - r - 1} ${hy - r * 1.3} ${hx + r + 1} ${hy - r * 1.3} ${hx + r} ${hy - 2} C${hx + r * 0.85} ${hy - r * 0.55} ${hx + r * 0.5} ${hy - r * 0.62} ${hx} ${hy - r * 0.6} C${hx - r * 0.5} ${hy - r * 0.62} ${hx - r * 0.85} ${hy - r * 0.55} ${hx - r} ${hy - 2} Z`,
    bun: `M${hx - r - 2} ${hy + 2} C${hx - r - 2} ${hy - r * 1.25} ${hx + r + 2} ${hy - r * 1.25} ${hx + r + 2} ${hy + 2} C${hx + r * 0.75} ${hy - r * 0.5} ${hx + r * 0.2} ${hy - r * 0.62} ${hx - r * 0.3} ${hy - r * 0.5} C${hx - r * 0.65} ${hy - r * 0.4} ${hx - r * 0.85} ${hy - r * 0.2} ${hx - r - 2} ${hy + 2} Z`,
  }[S.hair]
  path('hairFront', head, [hx, hy - r * 0.7], hairFront, { fill: c.hair })
  if (S.hair === 'boy' || S.hair === 'short') path('tuft', tail, [hx + 8, hy - r * 1.1], `M${hx + 2} ${hy - r * 0.98} C${hx + 6} ${hy - r * 1.32} ${hx + 14} ${hy - r * 1.38} ${hx + 19} ${hy - r * 1.26} C${hx + 12} ${hy - r * 1.16} ${hx + 8} ${hy - r * 1.02} ${hx + 6} ${hy - r * 0.92} Z`, { fill: c.hair })
  if (S.glasses) {
    path('glasses', face, [hx, ey], ring(hx - ex, ey, 9) + ' ' + ring(hx + ex, ey, 9), { stroke: '#4b5563', width: 2.4 })
    path('bridge', face, [hx, ey], `M${hx - ex + 9} ${ey - 1} Q${hx} ${ey - 5} ${hx + ex - 9} ${ey - 1}`, { stroke: '#4b5563', width: 2.4 })
  }

  armShapes('R', armR, foreR, handR, shR)
  const pc = [shR[0], shR[1] + U + F - 5]
  rect('phoneBody', phone, pc[0] - 10, pc[1] - 16, 20, 32, 5, '#1f2937')
  rect('phoneScreen', phone, pc[0] - 7.5, pc[1] - 13, 15, 24, 3, { lin: [0, pc[1] - 13, 0, pc[1] + 11], stops: [[0, '#7dd3fc'], [1, '#38bdf8']] })
  ell('handR', handR, shR[0], shR[1] + U + F, 7.5, 7.5, c.skin)

  const svg = K.toSvg()

  const REST = [
    [hips, P.y, 0], [torso, P.rot, 0], [torso, P.sx, 1], [torso, P.sy, 1],
    [head, P.rot, 0], [head, P.x, 0], [head, P.y, 0],
    [armR, P.rot, deg(8)], [foreR, P.rot, 0], [armL, P.rot, deg(-8)], [foreL, P.rot, 0],
    [phone, P.rot, 0], [phone, P.opacity, 0], [tail, P.rot, 0],
    [eyeR, P.sx, 1], [eyeR, P.sy, 1], [eyeL, P.sx, 1], [eyeL, P.sy, 1],
    [pupR, P.x, 0], [pupR, P.y, 0], [pupL, P.x, 0], [pupL, P.y, 0],
    [eyeR, P.opacity, 1], [eyeL, P.opacity, 1], [happyR, P.opacity, 0], [happyL, P.opacity, 0],
    [browR, P.rot, 0], [browR, P.y, 0], [browL, P.rot, 0], [browL, P.y, 0],
    [M.smile, P.opacity, 1], [M.o, P.opacity, 0], [M.flat, P.opacity, 0], [M.frown, P.opacity, 0], [M.grin, P.opacity, 0],
  ]
  const key = (h, k) => `${h.name}.${k}`
  const restOf = new Map(REST.map(([h, k, v]) => [key(h, k), v]))
  const look = (x, y) => [[pupR, P.x, x], [pupR, P.y, y], [pupL, P.x, x], [pupL, P.y, y]]
  const mouth = m => Object.entries(M).map(([n, h]) => [h, P.opacity, n === m ? 1 : 0])
  const brows = (rot, y) => [[browR, P.rot, deg(-rot)], [browL, P.rot, deg(rot)], [browR, P.y, y], [browL, P.y, y]]
  const holdPhone = (a, f) => [[armR, P.rot, deg(a)], [foreR, P.rot, deg(f)], [phone, P.rot, deg(-(a + f))], [phone, P.opacity, 1]]
  const POSE = {
    idle: [],
    phone: [...holdPhone(12, -120), [armL, P.rot, deg(-6)], [head, P.rot, deg(5)], [head, P.y, 3], ...look(-1, 3.5), ...brows(-4, 1)],
    surprised: [[armR, P.rot, deg(32)], [foreR, P.rot, deg(95)], [armL, P.rot, deg(-32)], [foreL, P.rot, deg(-95)], [hips, P.y, -2], [head, P.rot, deg(-3)], [head, P.y, -3],
      [eyeR, P.sx, 1.16], [eyeR, P.sy, 1.16], [eyeL, P.sx, 1.16], [eyeL, P.sy, 1.16], ...brows(0, -5), ...mouth('o')],
    worried: [...holdPhone(14, -126), [armL, P.rot, deg(-4)], [head, P.rot, deg(6)], [torso, P.sy, 0.985], [torso, P.sx, 1.015], ...brows(-14, -2), ...mouth('flat'), ...look(-2, 1)],
    think: [[armL, P.rot, deg(10)], [foreL, P.rot, deg(147)], [head, P.rot, deg(-6)], ...look(3, -4), [browL, P.y, -5], ...mouth('flat')],
    relieved: [[happyR, P.opacity, 1], [happyL, P.opacity, 1], [eyeR, P.opacity, 0], [eyeL, P.opacity, 0], ...mouth('grin'), [torso, P.sy, 0.985], [torso, P.sx, 1.015], [hips, P.y, 1],
      [head, P.rot, deg(3)], [armR, P.rot, deg(10)], [armL, P.rot, deg(-10)], ...brows(0, -2)],
    no: [[armR, P.rot, deg(22)], [foreR, P.rot, deg(158)], ...brows(12, 1), ...mouth('frown')],
    point: [[armL, P.rot, deg(-92)], [foreL, P.rot, deg(-6)], [torso, P.rot, deg(-3)], [head, P.x, 3], [head, P.rot, deg(-4)], ...look(4, 0), ...brows(0, -3), ...mouth('grin')],
  }
  const LEAD = { pupR: 0, pupL: 0, head: 2, torso: 0, hips: 0, armR: 3, armL: 3, foreR: 6, foreL: 6, phone: 6, tail: 6 }
  const DUR = 96
  for (const name of POSES) {
    const target = new Map(restOf)
    for (const [h, k, v] of POSE[name]) target.set(key(h, k), v)
    const tracks = REST.map(([h, k]) => {
      const r0 = restOf.get(key(h, k)), t = target.get(key(h, k)), d = LEAD[h.name] ?? 1
      if (r0 === t) return [h, k, [[0, t], [DUR, t]], 'hold']
      if (k === P.opacity) return [h, k, [[0, r0], [d + 10, t], [DUR, t]], 'hold']
      const over = t + (t - r0) * 0.06
      const keys = [...(d ? [[0, r0, 'hold']] : []), [d, r0, 'anticip'], [d + 20, over, 'sine'], [d + 34, t, 'hold'], [DUR, t, 'hold']]
      return [h, k, keys]
    })
    const tailT = tracks.find(t => t[0] === tail && t[1] === P.rot)
    tailT[2] = name === 'idle' ? [[0, 0], [DUR, 0]] : [[0, 0, 'hold'], [6, 0, 'out'], [18, deg(-7), 'sine'], [34, deg(4), 'sine'], [52, deg(-1.5), 'sine'], [64, 0, 'hold'], [DUR, 0]]
    if (name === 'no') {
      const hr = tracks.find(t => t[0] === head && t[1] === P.rot)
      hr[2] = [[0, 0, 'hold'], [10, 0, 'sine'], [20, deg(11), 'sine'], [32, deg(-11), 'sine'], [44, deg(9), 'sine'], [56, deg(-6), 'sine'], [68, 0, 'hold'], [DUR, 0]]
    }
    R.anim(name, DUR, 0, tracks)
  }
  R.anim('breath', 240, 1, [
    [chest, P.sy, [[0, 1, 'sine'], [120, 1.016, 'sine'], [240, 1]]],
    [chest, P.sx, [[0, 1, 'sine'], [120, 0.992, 'sine'], [240, 1]]],
    [shadow, P.sx, [[0, 1, 'sine'], [120, 1.02, 'sine'], [240, 1]]],
  ])
  R.anim('blink', 600, 1, [[eyes, P.sy, [[0, 1, 'hold'], [270, 1, 'in'], [273, 0.08, 'hold'], [275, 0.08, 'out'], [279, 1, 'hold'], [560, 1, 'in'], [563, 0.08, 'hold'], [565, 0.08, 'out'], [569, 1, 'hold'], [600, 1]]]])
  const ON = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0], [0, 0, 1]]
  R.anim('talk', 30, 1, [
    [poseM, P.opacity, [[0, 0], [30, 0]], 'hold'], [talkM, P.opacity, [[0, 1], [30, 1]], 'hold'],
    ...T.map((h, j) => [h, P.opacity, [...ON.map((row, i) => [i * 5, row[j]]), [30, ON[0][j]]], 'hold']),
  ])
  R.anim('quiet', 30, 0, [
    [poseM, P.opacity, [[0, 1], [30, 1]], 'hold'], [talkM, P.opacity, [[0, 0], [30, 0]], 'hold'],
    ...T.map(h => [h, P.opacity, [[0, 0], [30, 0]], 'hold']),
  ])
  R.machine('Nguoi', [{ name: 'pose', type: 'number' }, { name: 'talk', type: 'number' }], [
    { name: 'pose', entry: 'idle', states: POSES.map((p, i) => ({ name: p, anim: p, go: POSES.map((o, j) => (i === j ? null : { to: o, when: ['pose', j], ms: 220 })).filter(Boolean) })) },
    { name: 'breath', entry: 'breath', states: [{ name: 'breath', anim: 'breath' }] },
    { name: 'blink', entry: 'blink', states: [{ name: 'blink', anim: 'blink' }] },
    { name: 'talk', entry: 'quiet', states: [{ name: 'quiet', anim: 'quiet', go: [{ to: 'talk', when: ['talk', 1], ms: 0 }] }, { name: 'talk', anim: 'talk', go: [{ to: 'quiet', when: ['talk', 0], ms: 0 }] }] },
  ])
  return { riv: R.build(), svg }
}

const out = new URL('../public/nguoi/', import.meta.url)
mkdirSync(out, { recursive: true })
for (const who of Object.keys(CAST)) {
  const { riv, svg } = build(who)
  if (riv.length > 40_000) throw new Error(`${who}.riv ${riv.length} byte, vượt 40 KB`)
  writeFileSync(new URL(`${who}.riv`, out), riv)
  writeFileSync(new URL(`${who}.svg`, out), svg)
  console.log(`public/nguoi/${who}.riv: ${riv.length} byte, ${POSES.length} tư thế`)
}
