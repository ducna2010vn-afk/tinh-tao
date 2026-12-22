import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { buildLesson, challengeStream, tacticPicker } from '../app/utils/lessons.ts'
import { courseOf } from '../app/utils/course.ts'
import { fnv } from '../app/utils/hash.ts'

const FILE = new URL('./golden/lessons-vi.json', import.meta.url)
const AGES = [undefined, '<13', '13-17', '18-59', '60+']
const SEEDS = [1, 77, 4242]

function snapshot() {
  const out: Record<string, string> = {}
  for (const cv of [1, 2]) {
    const nodes = courseOf(cv).nodes
    for (let c = 1; c <= 6; c++) nodes.forEach((node, n) => {
      if (node === 'ruong') return
      for (const age of AGES) for (const seed of SEEDS)
        out[`${cv}|${c}|${n}|${age}|${seed}`] = fnv(JSON.stringify(buildLesson(c, n, node === 'trum', seed, age, [], cv)))
    })
  }
  for (const age of AGES) for (const seed of SEEDS) {
    const next = challengeStream(seed, age)
    out[`chal|${age}|${seed}`] = fnv(JSON.stringify(Array.from({ length: 200 }, next)))
    const pick = tacticPicker(seed, age)
    out[`tac|${age}|${seed}`] = fnv(JSON.stringify({ t: pick.tactics, items: pick.tactics.map(t => pick(t)) }))
  }
  return out
}

test('bài sinh ra giống hệt bản vàng', () => {
  const now = snapshot()
  if (process.env.GHI === '1' || !existsSync(FILE)) { writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n'); return }
  const gold = JSON.parse(readFileSync(FILE, 'utf8'))
  const bad = Object.keys(gold).filter(k => gold[k] !== now[k])
  assert.deepEqual(bad, [], `lệch ${bad.length} khoá, ví dụ ${bad.slice(0, 5).join(', ')}`)
  assert.equal(Object.keys(now).length, Object.keys(gold).length)
})
