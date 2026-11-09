// Kiểm tra nhanh dữ liệu câu hỏi và khuôn sinh ngẫu nhiên: node scripts/check-data.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MSG, CALL } from '../app/utils/templates.js'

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
console.log(`OK: ${Q.length} câu trong bộ đề, ${MSG.length} khuôn tin nhắn, ${CALL.length} khuôn cuộc gọi`)
