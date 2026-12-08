// Bắt đầu một lượt chơi (tài khoản hoặc khách): máy chủ dựng câu, ưu tiên câu chưa làm, giữ bản đầy đủ và chỉ gửi bản đã giấu đáp án.
import { randomInt, randomUUID } from 'node:crypto'
import { CHAPTERS, courseOf, lessonStatus, rng } from '../../../app/utils/course'
import { buildLesson, buildPractice, tacticPicker } from '../../../app/utils/lessons'
import { CHALLENGES } from '../../../app/utils/reward'
import { prep, redact } from '../../../app/utils/grade'
import type { RedeemRec } from '../../utils/runs'

const AGES = ['<13', '13-17', '18-59', '60+']
const ids = (v: unknown, max: number) => Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.length <= 80).slice(-max) : []
export default defineEventHandler(async event => {
  await rateLimit(event, 'run', 240, 60_000)
  const u = await sessionUser(event)
  // Tài khoản tham gia nghiên cứu phải làm xong Pre-test (và Post-test khi tới hạn) mới được chơi; kiểm ở máy chủ, không chỉ ẩn trên giao diện.
  if (u) await requirePlayable(u.uid)
  const b = await readBody(event).catch(() => null)
  const mode = String(b?.mode ?? ''), lesson = typeof b?.lesson === 'string' ? b.lesson.slice(0, 10) : undefined
  // Tài khoản: tiến độ trên máy chủ. Khách: trình duyệt gửi câu đã làm / câu sai / tuổi (chỉ để chọn câu cho chính máy đó).
  const p = u ? progressOf(u) : null, g = b?.guest ?? {}
  // Phiên bản lộ trình: tài khoản do máy chủ quyết (đang thực nghiệm → v1); khách luôn v2.
  const cv = u ? await courseFor(u.uid) : 2
  if (u && p && ensureCourse(p, cv)) { u.progress = p; await saveUser(u) }
  const NODES = courseOf(cv).nodes
  const did = p ? p.did : ids(g.did, 3000), wrong = p ? p.wrong : ids(g.wrong, 200)
  const age = p ? (await getPrefs(u!.uid)).profile?.age : AGES.includes(g.age) ? g.age : undefined
  const seed = randomInt(1e9), R = rng(seed + 1), now = Date.now()
  const run: RunRec = { id: randomUUID(), uid: u?.uid, mode, lesson, age, seed, t0: now, lastAt: now, items: [], answers: [], last: {}, lost: 0 }
  if (mode === 'bai' || mode === 'ruong') {
    const [c, n] = (lesson ?? '').split('-').map(Number) as [number, number]
    if (!lesson || !CHAPTERS[c - 1] || !NODES[n] || (NODES[n] === 'ruong') !== (mode === 'ruong')) throw createError({ statusCode: 400, message: 'Bài không hợp lệ' })
    if (p && lessonStatus(lesson, p.done, true, cv) === 'locked') throw createError({ statusCode: 403, message: 'Bài này chưa mở' })
    if (mode === 'bai') run.items = buildLesson(c, n, NODES[n] === 'trum', seed, age, did, cv).map(it => prep(R, it))
    if (mode === 'bai' && NODES[n] !== 'trum') await schedulePirate(event, run, g.player) // hải tặc: chỉ bài thường
  } else if (CHALLENGES.includes(mode)) { run.did0 = did; fillChallenge(run) }
  else if (mode === 'sua-sai') {
    // Sửa sai: lấy-và-xoá bản câu của lượt gốc (chỉ một lần), phải đúng người chơi lượt đó.
    // Gửi lại (mạng chậm, trình duyệt tự thử lại) sau khi lần trước đã lấy bản câu: trả lại đúng lượt sửa sai vừa tạo, nếu chưa làm câu nào.
    const madeId = runKey(b?.from) ? await useStorage('data').getItem<string>(`redeem-run:${b.from}`) : null
    const made = madeId ? await getRun(madeId) : null
    if (made && made.uid === u?.uid && !made.answers.length) return { id: made.id, items: made.items.map(redact), boss: isBoss(made) }
    // Kiểm chủ lượt trước khi lấy-và-xoá: người khác cầm mã lượt không đốt được lượt sửa của chủ.
    const peek = runKey(b?.from) ? await useStorage('data').getItem<RedeemRec>(`redeem:${b.from}`) : null
    if (peek && peek.uid !== u?.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
    const rec = peek && await takeRedeem(b?.from)
    if (!rec) throw createError({ statusCode: 410, message: 'Lượt sửa sai đã dùng hoặc đã hết hạn' })
    run.lesson = rec.lesson; run.redeem = { mode: rec.mode, won: rec.won }
    run.items = rec.items.map(it => prep(R, it))
    await useStorage('data').setItem(`redeem-run:${b.from}`, run.id, { ttl: 3600 })
  } else if (mode === 'on-tap') {
    run.items = buildPractice(wrong, seed).map(it => prep(R, it))
    if (!run.items.length) throw createError({ statusCode: 400, message: 'Chưa có câu sai để ôn' })
  } else if (mode === 'thich-ung') { run.did0 = did; run.tactics = tacticPicker(seed, age).tactics }
  else throw createError({ statusCode: 400, message: 'Chế độ không hợp lệ' })
  await saveRun(run)
  return { id: run.id, items: run.items.map(redact), tactics: run.tactics, boss: isBoss(run), pirate: run.pirate?.at }
})
