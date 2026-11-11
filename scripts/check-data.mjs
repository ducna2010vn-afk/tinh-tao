// Kiểm tra nhanh dữ liệu câu hỏi và khuôn sinh ngẫu nhiên: node scripts/check-data.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MSG, CALL } from '../app/utils/templates.js'
import { BOSSES } from '../app/utils/bosses.js'
import { zscore, sdt } from '../server/utils/sdt.js'
import { writeSav } from '../server/utils/sav.js'
import { DATASETS } from '../server/utils/datasets.js'
import { signal, items } from '../server/utils/analysis.js'
import { buildLesson, lessonStatus, LESSON_KINDS } from '../app/utils/course.ts'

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
// Phân tích + xuất SPSS: dữ liệu giả 3 người chơi.
const ev = []
for (const [p, age] of [['p_aaaa', '18-59'], ['p_bbbb', '60+'], ['p_cccc', '18-59']]) for (let i = 0; i < 12; i++) ev.push({ player: p, age, t: `2026-11-0${1 + (i % 3)}T08:00:00Z`, item: 'q' + (i % 4), kind: 'inbox', scam: i % 3 !== 0, chapter: 1, correct: (i + p.length) % 4 !== 0, rtMs: 3000 + i * 100, attempt: 1 })
const sg = signal(ev)
assert.equal(sg.hits + sg.misses, sg.nScam); assert.equal(sg.fas + sg.crs, sg.nReal); assert.equal(items(ev).length, 4)
for (const ds of Object.values(DATASETS)) {
  const { vars, rows } = ds.build(ev)
  assert.ok(rows.every(r => r.length === vars.length), `${ds.title}: số cột`)
  const buf = writeSav(vars, rows)
  assert.equal(buf.subarray(0, 4).toString(), '$FL2'); assert.equal(buf.readInt32LE(80), rows.length, `${ds.title}: số ca trong header`)
}
// Mỗi bài trong chương chỉ dùng đúng dạng câu của nó, đủ 6 câu; khóa bài theo thứ tự khi đã đăng nhập.
for (let ch = 1; ch <= 6; ch++) for (const n of [0, 1, 3, 4]) for (let sd = 1; sd < 20; sd++) {
  const L = buildLesson(ch, n, false, sd)
  assert.equal(L.length, 6, `bài ${ch}-${n}: số câu`)
  assert.ok(L.every(it => LESSON_KINDS[n].kinds.includes(it.kind)), `bài ${ch}-${n}: sai dạng câu`)
}
assert.equal(lessonStatus('1-0', {}, true), 'current'); assert.equal(lessonStatus('1-1', {}, true), 'locked')
assert.equal(lessonStatus('1-1', {}, false), 'open'); assert.equal(lessonStatus('1-2', {}, false), 'locked')
assert.equal(lessonStatus('1-2', { '1-0': 1, '1-1': 1 }, true), 'current')
console.log(`OK: ${Q.length} câu trong bộ đề, ${MSG.length} khuôn tin nhắn, ${CALL.length} khuôn cuộc gọi, ${Object.keys(BOSSES).length} ải trùm, công thức d′ đúng, xuất SPSS đúng cấu trúc, mỗi bài một dạng câu, khóa bài đúng`)
