import { test } from 'node:test'
import assert from 'node:assert'
import { endRun, freshProgress, freezeNeed, levelOf, LEVEL_XP, MAX_LEVEL, questsOf, useItem, streakNow, today, type Ctx } from '../app/utils/reward.ts'
import { buildLesson, challengeStream, rewardCtx, trainPool } from '../app/utils/lessons.ts'
import { board, canAnswer, record, shownName, TOO_FAST, type RunRec } from '../server/utils/runs.ts'
import { callStep, gradeItem, prep, redact, regionsOf } from '../app/utils/grade.ts'
import { rng } from '../app/utils/course.ts'

const T0 = Date.parse('2026-11-02T03:00:00Z') // 10 giờ sáng thứ Hai, giờ Việt Nam
const ctx = (now = T0, rand = () => 0.99): Ctx => ({ now, rand, who: 'u', pool: new Set(['a', 'b', 'c', 'd']), meta: () => ({ tactic: 2, scam: true }), badges: () => [] })

test('ngày tính theo giờ Việt Nam: sang ngày lúc 0 giờ (17 giờ UTC), không phải 7 giờ sáng', () => {
  assert.equal(today(Date.parse('2026-12-10T16:59:59Z')), '2026-12-10')
  assert.equal(today(Date.parse('2026-12-10T17:00:00Z')), '2026-12-11')
  assert.equal(today(Date.parse('2026-12-10T23:30:00Z')), '2026-12-11') // 6:30 sáng ở Việt Nam, UTC vẫn là hôm trước
})

test('level tăng dần, càng lên càng cần nhiều KN, tối đa 50', () => {
  assert.equal(levelOf(0), 1)
  assert.equal(levelOf(LEVEL_XP.at(-1)!), MAX_LEVEL)
  assert.equal(levelOf(1e9), MAX_LEVEL)
  for (let i = 2; i < LEVEL_XP.length; i++) assert.ok(LEVEL_XP[i]! - LEVEL_XP[i - 1]! >= LEVEL_XP[i - 1]! - LEVEL_XP[i - 2]!)
})

test('làm hết kho câu thì gần chạm level tối đa (mọi nhóm tuổi)', () => {
  for (const age of ['<13', '13-17', '60+']) {
    const p = freshProgress(), pool = [...trainPool(age)]
    for (let i = 0; i < pool.length; i += 8) {
      const spec = pool.slice(i, i + 8)
      endRun(p, { mode: 'bai', lesson: '1-0', spec, answers: spec.map(id => ({ id, ok: true })) }, rewardCtx(age, 'u', T0 + i * 3e6, () => 0.99))
    }
    assert.equal(levelOf(p.xp), MAX_LEVEL - 1, age)
  }
})

test('câu cũ chỉ được 1 KN; thử thách quy đổi điểm, tối đa 25 KN', () => {
  const p = freshProgress()
  const r1 = endRun(p, { mode: 'bai', lesson: '1-0', spec: ['a', 'b'], answers: [{ id: 'a', ok: true }, { id: 'b', ok: true }] }, ctx())
  const r2 = endRun(p, { mode: 'bai', lesson: '1-0', spec: ['a', 'b'], answers: [{ id: 'a', ok: true }, { id: 'b', ok: true }] }, ctx(T0 + 60_000))
  assert.ok(r1.parts[0]!.xp > 50)
  assert.equal(r2.parts[0]!.xp, 2 + 5 + 5) // 2 câu cũ + xong bài + không sai
  const ans = Array.from({ length: 40 }, (_, i) => ({ id: 'x' + i, ok: true }))
  const r3 = endRun(p, { mode: 'ba-mang', spec: null, answers: ans }, ctx(T0 + 120_000))
  assert.ok(r3.score > 900 && r3.score < 1200, String(r3.score))
  assert.equal(r3.parts[0]!.xp, 25)
  assert.equal(p.best['ba-mang'], r3.score)
})

test('×3 nhân KN lượt chơi; không bật hai tăng KN cùng lúc', () => {
  const p = freshProgress()
  p.inv.x2 = 1; p.inv.x3 = 1
  assert.equal(useItem(p, 'x3', T0), null)
  assert.ok(useItem(p, 'x2', T0 + 1000))
  assert.equal(p.inv.x2, 1)
  const r = endRun(p, { mode: 'bai', lesson: '1-0', spec: ['a'], answers: [{ id: 'a', ok: true }] }, ctx(T0 + 5000))
  assert.equal(r.mult, 3)
  assert.equal(r.parts[0]!.xp % 3, 0)
})

test('đóng băng: cứu chuỗi trước khi chơi và ngay sau lượt làm đứt chuỗi', () => {
  const day = 864e5, p = freshProgress()
  for (let d = 0; d < 5; d++) endRun(p, { mode: 'ba-mang', spec: null, answers: [] }, ctx(T0 + d * day))
  assert.equal(p.streak, 5)
  // bỏ 2 ngày, chưa chơi hôm nay: cần 2 đóng băng
  assert.equal(freezeNeed(p, T0 + 7 * day), 2)
  p.inv.freeze = 1
  assert.ok(useItem(p, 'freeze', T0 + 7 * day))
  p.inv.freeze = 3
  assert.equal(useItem(p, 'freeze', T0 + 7 * day), null)
  assert.equal(p.inv.freeze, 1)
  assert.equal(streakNow(p, T0 + 7 * day), 5)
  endRun(p, { mode: 'ba-mang', spec: null, answers: [] }, ctx(T0 + 7 * day))
  assert.equal(p.streak, 6)
  // bỏ 1 ngày rồi chơi luôn: chuỗi về 1, vẫn cứu được trong ngày
  const r = endRun(p, { mode: 'ba-mang', spec: null, answers: [] }, ctx(T0 + 9 * day))
  assert.equal(r.first, true)
  assert.equal(p.broke?.prev, 6)
  assert.equal(p.streak, 1)
  assert.equal(useItem(p, 'freeze', T0 + 9 * day), null)
  assert.equal(p.streak, 7)
  assert.equal(p.inv.freeze, 0)
  assert.equal(freezeNeed(p, T0 + 9 * day), 0)
})

test('nhiệm vụ ngày: 5 nhiệm vụ, rút giống nhau cho cùng người cùng ngày, xong thì tự cộng KN', () => {
  const a = questsOf(freshProgress(), '2026-11-02', 'u'), b = questsOf(freshProgress(), '2026-11-02', 'u')
  assert.equal(a.ids.length, 5)
  assert.deepEqual(a.ids, b.ids)
  assert.ok(!a.ids.includes('on3')) // chưa có câu sai thì không rút nhiệm vụ ôn
  const p = freshProgress()
  p.quests = { day: '2026-11-02', ids: ['bai1', 'dung20', 'moi10', 'chuoi8', 'thach'], prog: {}, done: [] }
  const r = endRun(p, { mode: 'bai', lesson: '1-0', spec: ['a', 'b'], answers: [{ id: 'a', ok: true }, { id: 'b', ok: true }] }, ctx())
  assert.deepEqual(r.quests, ['bai1'])
  assert.ok(r.parts.some(x => x.label === 'Xong 1 bài học' && x.xp === 10))
})

test('qua mốc level được 3 vật phẩm', () => {
  const p = freshProgress()
  p.xp = LEVEL_XP[9]! - 1
  const r = endRun(p, { mode: 'bai', lesson: '1-0', spec: ['a'], answers: [{ id: 'a', ok: true }] }, ctx(T0, () => 0.2))
  assert.ok(r.to >= 10 && r.from === 9)
  assert.deepEqual(r.items, ['freeze', 'freeze', 'freeze'])
  assert.equal(p.inv.freeze, 3)
})

test('câu gửi xuống không lộ đáp án; máy chủ chấm đúng từng dạng câu', () => {
  const all = [1, 2, 3, 4, 5, 6].flatMap(c => [0, 1, 2, 4, 11].flatMap(n => buildLesson(c, n, n === 11, 11 * c + n, '18-59')))
  const kinds = new Set(all.map(i => i.kind))
  assert.ok(['inbox', 'hotspot', 'choice', 'order', 'call', 'branch'].every(k => kinds.has(k as any)), [...kinds].join())
  for (const [ri, full] of all.entries()) {
    const it = prep(rng(ri), full), r: any = redact(it, ri), txt = JSON.stringify(r)
    for (const k of ['answer', 'scam', 'feedback', 'cues', 'decoys', 'cat', 'senderWhy', 'fromWhy', 'ctaWhy', 'loss', 'facts']) assert.ok(!(k in r), `${it.kind} ${k}`)
    assert.equal(r.id, `r${ri}`)
    if (it.kind !== 'hotspot') assert.ok(!('marks' in r), it.kind)
    assert.ok(!txt.includes('"good"') && !txt.includes(`"${it.id}"`), it.id)
    if (it.kind === 'inbox') { assert.equal(gradeItem(it, { saidScam: !!it.scam }).correct, true); assert.equal(gradeItem(it, { saidScam: !it.scam }).correct, false) }
    if (it.kind === 'choice') { assert.equal(gradeItem(it, { picked: it.answer }).correct, true); assert.equal(gradeItem(it, { picked: -1 }).correct, false) }
    if (it.kind === 'order') { assert.equal(gradeItem(it, { order: it.answer }).correct, true); assert.equal(gradeItem(it, { order: [...(it.answer as number[])].reverse() }).correct, (it.answer as number[]).length < 2) }
    if (it.kind === 'hotspot') {
      const cues = regionsOf(it).filter(x => x.type === 'cue').map(x => x.id)
      assert.equal(r.cueN, cues.length)
      assert.equal(gradeItem(it, { picked: cues }).correct, true)
      assert.equal(gradeItem(it, { picked: [] }).correct, cues.length === 0)
    }
    if (it.kind === 'call' || it.kind === 'branch') assert.equal(callStep(it, []), 0)
  }
})

test('máy chủ từ chối câu trả lời không khớp lượt hoặc nhanh bất thường', () => {
  const it = (id: string) => ({ id, kind: 'inbox', chapter: 1, diff: 1 }) as any
  const run: RunRec = { id: 'x', mode: 'ba-mang', seed: 1, t0: T0, lastAt: T0, items: [it('a'), it('b'), it('c'), it('d')], answers: [], last: {}, lost: 0 }
  assert.ok(canAnswer(run, 1, T0 + 60_000)) // thử thách: phải đúng thứ tự
  assert.equal(canAnswer(run, 0, T0 + 500), TOO_FAST) // nhanh quá: máy chủ trả 429, trình duyệt chờ rồi gửi lại
  assert.equal(canAnswer(run, 0, T0 + 5000), null)
  for (const [k, t] of [[0, 5000], [1, 10000], [2, 15000]] as const) record(run, k, false, false, T0 + t)
  assert.ok(canAnswer(run, 3, T0 + 60_000)) // ba mạng: sai 3 lần là hết lượt
  const lesson: RunRec = { ...run, mode: 'bai', items: [it('a'), it('b')], answers: [], last: {}, lost: 0, lastAt: T0 }
  assert.ok(canAnswer(lesson, 5, T0 + 60_000))
  record(lesson, 0, false, false, T0 + 5000)
  assert.equal(canAnswer(lesson, 0, T0 + 10_000), null) // câu sai được làm lại
  record(lesson, 0, true, false, T0 + 10_000)
  assert.ok(canAnswer(lesson, 0, T0 + 20_000)) // đúng rồi thì thôi
  const boss: RunRec = { ...lesson, items: [it('boss1-0'), it('boss1-1')], answers: [], last: {}, lost: 0, lastAt: T0 }
  record(boss, 0, false, false, T0 + 5000)
  assert.ok(canAnswer(boss, 0, T0 + 20_000)) // ải trùm: không làm lại
})

test('bài và thử thách ưu tiên câu chưa làm', () => {
  const first = buildLesson(4, 3, false, 7, '18-59').map(i => i.id)
  const again = buildLesson(4, 3, false, 7, '18-59', first).map(i => i.id)
  assert.ok(again.filter(id => first.includes(id)).length <= 1, `${first} / ${again}`)
  const did = new Set<string>(), next = challengeStream(3, '18-59')
  for (let i = 0; i < 40; i++) did.add(next().id)
  const next2 = challengeStream(3, '18-59', did)
  const overlap = Array.from({ length: 40 }, next2).filter(i => did.has(i.id)).length
  assert.ok(overlap <= 4, String(overlap))
})

test('tên viết tắt trên bảng xếp hạng', () => {
  assert.equal(shownName('Nguyễn Anh Đức', true), 'N.A.Đ.')
  assert.equal(shownName('NguyenAnhDuc', true), 'N.A.D.')
  assert.equal(shownName('NguyenAnhDuc', false), 'NguyenAnhDuc')
})

test('bảng xếp hạng: đúng kỳ (tuần từ thứ Hai, giờ Việt Nam), bằng KN thì theo tên', () => {
  const u = (uid: string, name: string, xpDay: Record<string, number>, short = false) => ({ uid, name, short, progress: { ...freshProgress(), xpDay } })
  const users = [
    u('a', 'Lê Văn An', { '2026-11-09': 50, '2026-11-08': 500 }), // 08/11 là Chủ nhật tuần trước
    u('b', 'Bùi Hà', { '2026-11-14': 50 }),
    u('c', 'Cao Minh', { '2026-11-15': 80 }, true),
    u('d', 'Đỗ Không', {}),
  ]
  assert.deepEqual(board(users, 'week', '2026-11-14').map(r => [r.name, r.xp]), [['C.M.', 80], ['Bùi Hà', 50], ['Lê Văn An', 50]])
  assert.deepEqual(board(users, 'week', '2026-11-08').map(r => r.uid), ['a'])
  assert.deepEqual(board(users, 'day', '2026-11-14').map(r => r.uid), ['b'])
  assert.deepEqual(board(users, 'month', '2026-11-30').map(r => r.xp), [550, 80, 50])
})

test('ôn câu sai bỏ qua mã không còn trong kho; ví tiền không giới hạn số lần sai', async () => {
  const { buildPractice } = await import('../app/utils/lessons.ts')
  const real = buildLesson(1, 0, false, 3, '18-59').map(i => i.id)
  const got = buildPractice([...Array.from({ length: 12 }, (_, i) => `da-xoa-${i}`), ...real], 5)
  assert.equal(got.length, Math.min(10, real.length))
  const it = (id: string) => ({ id, kind: 'inbox', chapter: 1, diff: 1 }) as any
  const run: RunRec = { id: 'x', mode: 'vi-tien', seed: 1, t0: T0, lastAt: T0, items: Array.from({ length: 40 }, (_, i) => it(`c${i}`)), answers: [], last: {}, lost: 0 }
  for (let k = 0; k < 30; k++) record(run, k, false, false, T0 + (k + 1) * 5000)
  assert.equal(canAnswer(run, 30, T0 + 400_000), null)
})

test('đóng băng nối lại chuỗi chạm mốc 7 ngày thì vẫn được thưởng mốc', () => {
  const p = freshProgress(), d = '2026-11-02'
  Object.assign(p, { streak: 1, lastDay: d, broke: { prev: 6, miss: 1, day: d }, inv: { freeze: 1, x2: 0, x3: 0 } })
  const xp0 = p.xp
  assert.equal(useItem(p, 'freeze', T0), null)
  assert.equal(p.streak, 7)
  assert.equal(p.xp - xp0, 30)
})
