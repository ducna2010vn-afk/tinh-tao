// Kiểm tra nhanh dữ liệu câu hỏi và khuôn sinh ngẫu nhiên: node scripts/check-data.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { MSG, CALL } from '../app/utils/templates.js'
import { BOSSES } from '../app/utils/bosses.js'
import { zscore, sdt } from '../server/utils/sdt.js'
import { writeSav } from '../server/utils/sav.js'
import { DATASETS, toXlsx } from '../server/utils/datasets.js'
import { scoreTest, ANSWER_KEY } from '../server/utils/pretest.ts'
import { sectionsOf } from '../app/data/pretest.ts'
import { signal, items } from '../server/utils/analysis.js'
import { lessonStatus, COURSES } from '../app/utils/course.ts'
import { buildLesson } from '../app/utils/lessons.ts'

const wc = t => t.trim().split(/\s+/).length
// Nút trong cuộc gọi, ải trùm, rẽ nhánh: tối đa 8 chữ; lựa chọn đúng không được dài nhất một mình (người chơi đoán bằng mắt).
function shortChoices(cs, id) {
  const L = cs.map(c => wc(c.t)), mx = Math.max(...L)
  assert.ok(mx <= 8, `${id}: nhãn quá 8 chữ (${L.join('/')})`)
  cs.forEach((c, i) => assert.ok(!(c.good === true && L[i] === mx && L.filter(x => x === mx).length === 1), `${id}: lựa chọn đúng dài nhất "${c.t}"`))
}
const Q = JSON.parse(readFileSync(new URL('../app/data/questions.json', import.meta.url)))
for (const q of Q) {
  assert.ok(q.chapter >= 1 && q.chapter <= 6, `${q.id}: chương`)
  if (q.kind === 'choice') assert.ok(q.answer >= 0 && q.answer < q.options.length, `${q.id}: đáp án`)
  // Trắc nghiệm 4 phương án dạng câu: mỗi phương án 8-13 chữ, chênh tối đa 3 chữ, đáp án không dài nhất/ngắn nhất duy nhất
  // (bỏ qua câu có phương án là tên miền, tên quyền... vốn ngắn hơn 4 chữ).
  if (q.kind === 'choice' && q.options.length === 4 && !q.options.some(o => wc(o) < 4)) {
    const L = q.options.map(wc), mx = Math.max(...L), mn = Math.min(...L), r = L[q.answer]
    assert.ok(mn >= 8 && mx <= 13 && mx - mn <= 3, `${q.id}: độ dài phương án ${L.join('/')}`)
    assert.ok(!(r === mx && L.filter(x => x === mx).length === 1) && !(r === mn && L.filter(x => x === mn).length === 1), `${q.id}: đáp án lộ vì dài/ngắn nhất`)
  }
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
  for (const t of CALL) for (const st of t.gen(R).steps) shortChoices(st.choices, t.id)
}
for (const [ch, b] of Object.entries(BOSSES)) for (const st of b.steps) shortChoices(st.choices, `trùm ${ch}`)
for (const [ch, b] of Object.entries(BOSSES)) for (const st of b.steps) assert.equal(st.choices.filter(c => c.good).length, 1, `trùm ${ch}: mỗi bước đúng một lối thoát`)
// d′: z(0.975) ≈ 1.96; người đoán mò (H = F) có d′ = 0; người phân biệt hoàn hảo có d′ lớn và c ≈ 0.
assert.ok(Math.abs(zscore(0.975) - 1.959964) < 1e-5 && Math.abs(zscore(0.5)) < 1e-9 && Math.abs(zscore(0.01) + 2.326348) < 1e-5)
assert.ok(Math.abs(sdt(5, 10, 5, 10).d) < 1e-9 && sdt(10, 10, 0, 10).d > 3 && Math.abs(sdt(10, 10, 0, 10).c) < 1e-9)
// Phân tích + xuất SPSS: dữ liệu giả 3 người chơi.
const ev = []
for (const [p, age] of [['p_aaaa', '18-59'], ['p_bbbb', '60+'], ['p_cccc', '18-59']]) for (let i = 0; i < 12; i++) ev.push({ player: p, age, t: `2026-11-0${1 + (i % 3)}T08:00:00Z`, item: 'q' + (i % 4), kind: 'inbox', scam: i % 3 !== 0, chapter: 1, correct: (i + p.length) % 4 !== 0, rtMs: 3000 + i * 100, attempt: 1 })
const sg = signal(ev)
assert.equal(sg.hits + sg.misses, sg.nScam); assert.equal(sg.fas + sg.crs, sg.nReal); assert.equal(items(ev).length, 4)
// Pre-test giả: một tài khoản đủ hai lần đo (TX2 chọn hai phương án), một tài khoản chưa làm.
const ptAns = phase => Object.fromEntries(sectionsOf(phase).flatMap(sec => sec.items.map(q => [q.code, q.code.startsWith('KT') ? (q.multi ? ANSWER_KEY[phase][q.code].split('') : ANSWER_KEY[phase][q.code]) : sec.likert ? 3 : q.multi ? [1, 3] : q.options[0].v])))
const ptRec = phase => ({ uid: 'e_1', phase, startedAt: null, submittedAt: '2026-11-01T00:00:00.000Z', ...scoreTest(phase, ptAns(phase)) })
const tests = { users: [{ uid: 'e_1' }, { uid: 'e_2' }], pre: new Map([['e_1', ptRec('pre')]]), mid: new Map([['e_1', ptRec('mid')]]), post: new Map([['e_1', ptRec('post')]]), prefs: new Map([['e_1', { profile: { age: '13-17', consent: true } }]]) }
for (const ds of Object.values(DATASETS)) {
  const { vars, rows } = ds.build(ev, { tests })
  assert.ok(rows.every(r => r.length === vars.length), `${ds.title}: số cột`)
  assert.equal(new Set(vars.map(v => v.name)).size, vars.length, `${ds.title}: trùng tên biến`)
  const buf = writeSav(vars, rows)
  assert.equal(buf.subarray(0, 4).toString(), '$FL2'); assert.equal(buf.readInt32LE(80), rows.length, `${ds.title}: số ca trong header`)
}
{ const x = await toXlsx(DATASETS['pre-test'].build(ev, { tests })); assert.equal(x.subarray(0, 2).toString(), 'PK', 'xlsx là file zip') }
// Mỗi bài trong chương chỉ dùng đúng dạng câu của nó, đủ 6 câu; khóa bài theo thứ tự khi đã đăng nhập.
for (const cv of [1, 2]) for (let ch = 1; ch <= 6; ch++) for (const n of Object.keys(COURSES[cv].kinds).map(Number)) for (let sd = 1; sd < 20; sd++) {
  const L = buildLesson(ch, n, false, sd, undefined, [], cv)
  assert.equal(L.length, 6, `v${cv} bài ${ch}-${n}: số câu`)
  assert.ok(L.every(it => COURSES[cv].kinds[n].kinds.includes(it.kind)), `v${cv} bài ${ch}-${n}: sai dạng câu`)
}
// Tình huống rẽ nhánh: mỗi bước 4 lựa chọn, nhãn tối đa 8 chữ, nhánh trung tính (good null) trỏ tới bước có thật,
// không vòng lặp, kết thúc sau 1-4 lựa chọn, có cả kết thúc tốt và xấu; bài 3 của chương có kịch bản thì kịch bản đứng đầu.
const CASES = JSON.parse(readFileSync(new URL('../app/data/cases.json', import.meta.url)))
const SC = [...JSON.parse(readFileSync(new URL('../app/data/scenarios.json', import.meta.url))), ...CASES.filter(c => c.kind === 'branch')]
// Kho bản án: tin nhắn có vùng chạm đúng chỗ, trắc nghiệm có đáp án, sắp xếp đủ bước; mã không trùng.
assert.equal(new Set(CASES.map(c => c.id)).size, CASES.length, 'kho bản án: trùng mã')
for (const c of CASES) {
  assert.ok(c.chapter >= 1 && c.chapter <= 6 && c.feedback, `${c.id}: chương/bài học`)
  if (c.kind === 'hotspot') for (const sp of [...c.cues, ...c.decoys]) assert.ok(sp.start >= 0 && sp.end <= c.message.length && sp.start < sp.end, `${c.id}: vùng chạm`)
  if (c.kind === 'choice') assert.ok(c.answer >= 0 && c.answer < c.options.length, `${c.id}: đáp án`)
  if (c.kind === 'order') assert.deepEqual([...c.answer].sort(), c.steps.map((_, i) => i), `${c.id}: thứ tự`)
}
const words = wc
for (const sc of SC) {
  assert.equal(sc.kind, 'branch', `${sc.id}: kind`)
  assert.ok(!Q.some(q => q.id === sc.id), `${sc.id}: trùng mã câu trong bộ đề (lẫn dữ liệu nghiên cứu)`)
  const ends = new Set()
  const walk = (i, depth, seen) => {
    const st = sc.steps[i]
    assert.ok(st, `${sc.id}: bước ${i} không có`); assert.ok(!seen.includes(i), `${sc.id}: vòng lặp ở bước ${i}`)
    assert.equal(st.choices.length, 4, `${sc.id}/${i}: cần 4 lựa chọn`)
    shortChoices(st.choices, `${sc.id}/${i}`)
    for (const c of st.choices) {
      assert.ok(words(c.t) <= 8, `${sc.id}/${i}: nhãn dài "${c.t}"`)
      assert.ok(c.fb, `${sc.id}/${i}: thiếu fb "${c.t}"`)
      if (c.good === null) walk(c.to, depth + 1, [...seen, i])
      else { assert.ok(depth + 1 <= 4, `${sc.id}: nhánh dài quá 4 lựa chọn`); ends.add(c.good) }
    }
  }
  walk(0, 0, []) // DFS: vòng lặp, bước thiếu, lựa chọn thiếu phản hồi, nhánh quá dài
  assert.ok(ends.has(true) && ends.has(false), `${sc.id}: cần kết thúc tốt và xấu`)
  // BFS từ bước đầu: mọi bước đều phải tới được (không có nút mồ côi).
  const reach = new Set([0]), queue = [0]
  while (queue.length) for (const c of sc.steps[queue.shift()].choices) if (c.good === null && !reach.has(c.to)) { reach.add(c.to); queue.push(c.to) }
  assert.equal(reach.size, sc.steps.length, `${sc.id}: có bước không tới được (${sc.steps.map((_, i) => i).filter(i => !reach.has(i)).join(', ')})`)
  for (let sd = 1; sd < 5; sd++) { assert.equal(buildLesson(sc.chapter, 3, false, sd, undefined, [], 1)[0].kind, 'branch', `${sc.id}: chưa vào bài 3 (v1)`); assert.equal(buildLesson(sc.chapter, 2, false, sd)[0].kind, 'branch', `${sc.id}: chưa vào bài 2 (v2)`) }
}
assert.equal(lessonStatus('1-0', {}, true), 'current'); assert.equal(lessonStatus('1-1', {}, true), 'locked')
assert.equal(lessonStatus('1-1', {}, false), 'open'); assert.equal(lessonStatus('1-2', {}, false, 1), 'locked'); assert.equal(lessonStatus('1-3', {}, false), 'locked')
assert.equal(lessonStatus('1-2', { '1-0': 1, '1-1': 1 }, true), 'current')
// Mã xác minh email (server/utils/otp.ts): sai 5 lần thì khóa, vé chỉ dùng một lần, gửi lại phải chờ 60 giây.
{
  const kv = new Map()
  globalThis.useStorage = () => ({ getItem: async k => kv.get(k) ?? null, setItem: async (k, v) => { kv.set(k, structuredClone(v)) }, removeItem: async k => { kv.delete(k) } })
  const otp = await import('../server/utils/otp.ts')
  assert.equal(otp.normalizeEmail(' A@B.VN '), 'a@b.vn'); assert.equal(otp.normalizeEmail('khong-phai-email'), null)
  const r1 = await otp.issueCode('a@b.vn'); assert.ok(/^\d{6}$/.test(r1.code), 'otp: mã 6 số')
  assert.ok((await otp.issueCode('a@b.vn')).wait > 0, 'otp: chưa đủ 60 giây đã gửi lại được')
  const bad = r1.code === '000000' ? '111111' : '000000'
  for (let i = 4; i >= 1; i--) assert.deepEqual(await otp.checkCode('a@b.vn', bad), { left: i }, 'otp: đếm lần sai')
  assert.deepEqual(await otp.checkCode('a@b.vn', bad), { left: 0 })
  assert.deepEqual(await otp.checkCode('a@b.vn', r1.code), { left: 0 }, 'otp: sai 5 lần rồi mà mã đúng vẫn qua')
  kv.clear()
  const r2 = await otp.issueCode('c@d.vn'), ok = await otp.checkCode('c@d.vn', r2.code)
  assert.ok(ok.ticket, 'otp: mã đúng phải ra vé')
  assert.deepEqual(await otp.checkCode('c@d.vn', r2.code), { left: 0 }, 'otp: mã dùng lại được')
  assert.equal(await otp.takeTicket(ok.ticket), 'c@d.vn'); assert.equal(await otp.takeTicket(ok.ticket), null, 'otp: vé dùng lại được')
  delete globalThis.useStorage
}
// Thư mã: đúng loại thư, có mã trong tiêu đề, thân thư và bản chữ, ảnh lấy từ tên miền thật.
{
  const { codeMail } = await import('../server/utils/mail.ts')
  const m1 = codeMail('482913', false, 'https://x.vn'), m2 = codeMail('482913', true, 'https://x.vn')
  assert.ok(m1.subject.includes('tạo tài khoản') && m2.subject.includes('đặt lại mật khẩu'), 'thư: sai loại')
  for (const m of [m1, m2]) assert.ok(m.subject.startsWith('482913') && m.html.includes('482 913') && m.text.includes('482913') && m.html.includes('https://x.vn/email/'), 'thư: thiếu mã hoặc ảnh')
}
console.log(`OK: ${Q.length} câu trong bộ đề, ${CASES.length} tình huống từ bản án, ${MSG.length} khuôn tin nhắn, ${CALL.length} khuôn cuộc gọi, ${Object.keys(BOSSES).length} ải trùm, ${SC.length} tình huống rẽ nhánh, mã xác minh đúng luật, công thức d′ đúng, xuất SPSS đúng cấu trúc, mỗi bài một dạng câu, khóa bài đúng`)
