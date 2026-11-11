// Kiểm tra nhanh dữ liệu câu hỏi và khuôn sinh ngẫu nhiên: node scripts/check-data.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MSG, CALL } from '../app/utils/templates.js'
import { BOSSES } from '../app/utils/bosses.js'
import { zscore, sdt } from '../server/utils/sdt.js'

const Q = JSON.parse(readFileSync(new URL('../app/data/questions.json', import.meta.url)))
for (const q of Q) {
  assert.ok(q.chapter >= 1 && q.chapter <= 6, `${q.id}: chương`)
  if (q.kind === 'choice') assert.ok(q.answer >= 0 && q.answer < q.options.length, `${q.id}: đáp án`)
  if (q.kind === 'order') assert.deepEqual([...q.answer].sort(), q.steps.map((_, i) => i), `${q.id}: thứ tự`)
  if (q.kind === 'hotspot') {
    assert.ok(q.cues.length > 0, `${q.id}: thiếu dấu hiệu`)
    for (const s of [...q.cues, ...q.decoys]) assert.ok(s.start >= 0 && s.end <= q.message.length && s.start < s.end, `${q.id}: vùng chạm`)
  }
}

let seed = 1
const R = {
  next: () => ((seed = (seed * 16807) % 2147483647) / 2147483647),
  int: (a, b) => a + Math.floor(R.next() * (b - a + 1)),
  pick: arr => arr[Math.floor(R.next() * arr.length)],
  chance: p => R.next() < p,
}
for (let i = 0; i < 200; i++) {
  for (const t of MSG) { const g = t.gen(R); assert.ok(g.parts.length && g.explain, t.id) }
  for (const t of CALL) { const g = t.gen(R); assert.ok(g.steps.every(s => s.choices.some(c => c.good === true)), `${t.id}: mỗi lượt cần một lựa chọn đúng`) }
}
for (const [ch, b] of Object.entries(BOSSES)) for (const st of b.steps) assert.equal(st.choices.filter(c => c.good).length, 1, `trùm ${ch}: mỗi bước đúng một lối thoát`)
// d′: z(0.975) ≈ 1.96; người đoán mò (H = F) có d′ = 0; người phân biệt hoàn hảo có d′ lớn và c ≈ 0.
assert.ok(Math.abs(zscore(0.975) - 1.959964) < 1e-5 && Math.abs(zscore(0.5)) < 1e-9 && Math.abs(zscore(0.01) + 2.326348) < 1e-5)
assert.ok(Math.abs(sdt(5, 10, 5, 10).d) < 1e-9 && sdt(10, 10, 0, 10).d > 3 && Math.abs(sdt(10, 10, 0, 10).c) < 1e-9)
console.log(`OK: ${Q.length} câu trong bộ đề, ${MSG.length} khuôn tin nhắn, ${CALL.length} khuôn cuộc gọi, ${Object.keys(BOSSES).length} ải trùm, công thức d′ đúng`)
