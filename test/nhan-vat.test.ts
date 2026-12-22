import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { NGUOI, NGUOI_DO, NGUOI_POSES, nguoiPose, nguoiState, nguoiStep } from '../app/utils/nguoiRig.ts'
import { HAI_TAC_MOODS, haiTacHit, haiTacMood, haiTacState, haiTacStep } from '../app/utils/haiTacRig.ts'
import { VET_POSES } from '../app/utils/vetRig.ts'

const atlas = (f: string) => JSON.parse(readFileSync(new URL(`../app/assets/${f}.json`, import.meta.url), 'utf8'))
const sane = (x: Record<string, number>, max: number, note: string) => { for (const [k, v] of Object.entries(x)) assert.ok(Number.isFinite(v) && Math.abs(v) < max, `${note}: ${k} = ${v}`) }

test('Người: đủ mảnh ảnh cho mọi tư thế, mọi hướng đầu', () => {
  for (const who of NGUOI) {
    const { sprites, info } = atlas(`nguoi/${who}`), need = ['legs', 'body', 'armL.rest', 'armR.rest']
    for (const v of ['d', ...[-24, -16, -8, 0, 8, 16, 24].map(a => `y${a}`)]) {
      need.push(`head.${v}`, ...['smile', 'flat', 'frown', 'o', 'grin', 'a', 'e'].map(m => `mouth.${v}.${m}`), ...['L', 'R'].flatMap(s => ['ball', 'shut', 'happy', 'brow'].map(e => `${e}${s}.${v}`)))
      if (who === 'ba') need.push(`glass.${v}`)
      if (who === 'teen') need.push(`pony.${v}`)
    }
    for (const p of NGUOI_POSES) for (const s of ['L', 'R'] as const) {
      const a = NGUOI_DO[p][`arm${s}`]; if (!a) continue
      for (const k of [1, 2, 3, 4]) { need.push(`arm${s}.${a}.${k}`); if (k > 1 && ['cheek', 'chin'].includes(a)) need.push(`arm${s}.${a}.${k}f`) }
      assert.equal(info[`arm${s}.${a}`].length, 5)
    }
    for (const n of need) assert.ok(sprites[n], `${who} thiếu ${n}`)
  }
})

test('Người: đổi qua lại mọi tư thế, máy giật khung vẫn tới đúng tay và không vỡ hình', () => {
  for (const a of NGUOI_POSES) for (const b of NGUOI_POSES) {
    const s = nguoiState(a, 7); nguoiPose(s, b); s.talk = true
    for (let i = 0; i < 120; i++) { nguoiStep(s, [1 / 60, 1 / 30, 0.25][i % 3]!); sane(s.x, 120, `${a} → ${b}`) }
    for (const [side, k] of [['L', 'al'], ['R', 'ar']] as const) {
      assert.equal(s.arm[side], NGUOI_DO[b][`arm${side}`] ?? '', `${a} → ${b}: tay ${side}`)
      assert.ok(Math.abs(s.x[k] - (NGUOI_DO[b][`arm${side}`] ? 1 : 0)) < 0.1, `${a} → ${b}: tay ${side} ở ${s.x[k]}`)
    }
  }
})

test('Hải tặc: đủ mảnh ảnh; trúng đạn thì giật mình rồi xịu, tàu vẫn đứng vững', () => {
  const { sprites, info } = atlas('hai-tac')
  for (const n of ['tau.back', 'tau.sail', 'tau.front', 'body', 'feet', 'tail', 'crest.y0', 'crest.d', 'wingR.up', 'wingR.hip', 'lidL.det', 'lidL.sad']) assert.ok(sprites[n], `thiếu ${n}`)
  for (const m of HAI_TAC_MOODS) assert.ok(VET_POSES[m])
  assert.deepEqual(info.tau.khung, [1260, 960])
  const s = haiTacState(1, 7); haiTacHit(s); haiTacMood(s, 3); assert.equal(s.vet.mood, 'surprised')
  for (let i = 0; i < 240; i++) { haiTacStep(s, 1 / 60); sane(s.x, 130, 'trúng đạn'); assert.ok(Math.abs(s.x.tilt) < 25, `nghiêng ${s.x.tilt}`) }
  assert.equal(s.vet.mood, 'sad')
})
