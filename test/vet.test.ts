import { test } from 'node:test'
import assert from 'node:assert'
import { existsSync, readFileSync } from 'node:fs'
import { VET_MOODS, VET_POSES, vetMood, vetPoke, vetState, vetStep } from '../app/utils/vetRig.ts'

const root = new URL('../', import.meta.url)
const atlas = JSON.parse(readFileSync(new URL('app/assets/vet/atlas.json', root), 'utf8'))

test('Ớt: mọi tâm trạng có đủ mảnh ảnh trong atlas và ảnh tĩnh', () => {
  for (const m of VET_MOODS) {
    const s = vetState(m), p = VET_POSES[m], v = s.view
    const need = [`head.${v}`, `crest.${v}`, `beak.${v}`, `jaw.${v}.${p.jaw ?? 's'}`]
    for (const side of ['L', 'R']) {
      need.push(`brow${side}.${v}`, `shut${side}.${v}`, `${p.eyes ?? 'ball'}${side}.${v}`, `wing${side}.${p[`wing${side}` as 'wingL'] ?? 'rest'}`)
      if (p.lid) need.push(`lid${side}.${p.lid}`)
    }
    for (const n of need) assert.ok(atlas.sprites[n], `${m} thiếu ${n}`)
    for (const f of [`${m}-320`, `${m}-640`, `mini-${m}`]) assert.ok(existsSync(new URL(`public/vet/${f}.webp`, root)), `thiếu ảnh tĩnh ${f}`)
  }
})

test('Ớt: đổi qua lại mọi tâm trạng, máy giật khung vẫn không vỡ hình và luôn đáp đất', () => {
  for (const a of VET_MOODS) for (const b of VET_MOODS) {
    const s = vetState(a, 7); vetMood(s, b); vetPoke(s)
    for (let i = 0; i < 90; i++) {
      vetStep(s, [1 / 60, 1 / 30, 0.25][i % 3]!)
      for (const [k, x] of Object.entries(s.x)) assert.ok(Number.isFinite(x) && Math.abs(x) < 200, `${a} → ${b}: ${k} = ${x}`)
      assert.ok(s.x.sq + s.hopS > 0.7 && s.x.sq + s.hopS < 1.3, `${a} → ${b}: thân bẹp ${s.x.sq + s.hopS}`)
      assert.ok(s.hopY >= 0 && s.hopY < 120)
      for (const o of Object.values(s.slot)) assert.ok(o.k >= 0 && o.k <= 1)
    }
  }
})
