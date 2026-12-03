// Pre-test / Mid-test / Post-test: đáp án, chấm điểm, lưu bài nộp, trạng thái từng tài khoản.
// Khóa trong kho "data": pt:<lần>:<uid> = bài đã nộp (mỗi tài khoản một bài mỗi lần), pt-start:<lần>:<uid> = lúc bắt đầu.
import { sectionsOf, CAP_GROUPS, GAP_DAYS, MID_DAYS, PHASES, type Phase } from '../../app/data/pretest.ts'
import { isDecision, isSession, signal } from './analysis.js'
import { getPrefs, type Prefs } from './runs.ts'
import type { User } from './users.ts'
// Đáp án chuẩn chỉ ở máy chủ, không gửi xuống trình duyệt.
const KEY_PRE: Record<string, string> = {
  KT1: 'A', KT2: 'B', KT3: 'C', KT4: 'D', KT5: 'ACE', KT6: 'BCE', KT7: 'ACD', KT8: 'BCE',
  KT9: 'C', KT10: 'D', KT11: 'B', KT12: 'D', KT13: 'B', KT14: 'D', KT15: 'B',
}
const KEY_MID: Record<string, string> = {
  KT1: 'C', KT2: 'A', KT3: 'D', KT4: 'B', KT5: 'BCE', KT6: 'ABD', KT7: 'ACD', KT8: 'BDE',
  KT9: 'A', KT10: 'C', KT11: 'D', KT12: 'B', KT13: 'C', KT14: 'A', KT15: 'D',
}
const KEY_POST: Record<string, string> = {
  KT1: 'B', KT2: 'D', KT3: 'A', KT4: 'C', KT5: 'ABE', KT6: 'CDE', KT7: 'BCE', KT8: 'ACE',
  KT9: 'D', KT10: 'B', KT11: 'C', KT12: 'A', KT13: 'D', KT14: 'C', KT15: 'A',
}
export const ANSWER_KEY: Record<Phase, Record<string, string>> = { pre: KEY_PRE, mid: KEY_MID, post: KEY_POST }
// Phiên bản đề mỗi lần đo. Post-test trước bản 2 là câu giữ chỗ: bài đó không tính, người làm được làm lại bằng đề thật (bài cũ cất ở pt-old:).
const VER: Record<Phase, number> = { pre: 1, mid: 1, post: 2 }
const valid = (phase: Phase, r: TestRec | null | undefined) => !!r && (r.ver ?? 1) >= VER[phase]
export type TestAnswer = number | number[] | string | string[]
export type TestRec = {
  uid: string; phase: Phase; ver?: number; startedAt: string | null; submittedAt: string
  answers: Record<string, TestAnswer> // nguyên giá trị chọn: Likert 1–5, TT/TX số phương án, KT chữ cái; câu nhiều lựa chọn là mảng
  kt: Record<string, { chon: string; dung: string; ok: boolean }> // chon/dung: chữ cái nối liền, vd "ACE"
  correct: number; wrong: number; total: number; pct: number
  means: Record<string, number> // điểm trung bình AWA, DET, RES, PRE (tính riêng, không gộp với điểm kiến thức)
}

// Kiểm và chấm một bài nộp. Thiếu câu hoặc giá trị lạ thì báo lỗi, không lưu gì.
export function scoreTest(phase: Phase, raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Bài nộp không hợp lệ')
  const src = raw as Record<string, unknown>, answers: Record<string, TestAnswer> = {}, missing: string[] = []
  for (const sec of sectionsOf(phase)) for (const q of sec.items) {
    const allowed = sec.likert ? [1, 2, 3, 4, 5] : q.options!.map(o => o.v)
    const v = src[q.code]
    if (q.multi) {
      const arr = Array.isArray(v) ? [...new Set(v)] : []
      if (!arr.length || !arr.every(x => allowed.includes(x as never))) { missing.push(q.code); continue }
      answers[q.code] = (arr as any[]).sort() // Likert/TT/TX là số, KT là chữ: cùng kiểu trong một câu nên sort mặc định đúng
    } else {
      if (!allowed.includes(v as never)) { missing.push(q.code); continue }
      answers[q.code] = v as TestAnswer
    }
  }
  if (missing.length) throw new Error(`Chưa trả lời: ${missing.join(', ')}`)
  const key = ANSWER_KEY[phase], kt: TestRec['kt'] = {}
  for (const code of Object.keys(key)) {
    const a = answers[code]!, chon = Array.isArray(a) ? a.join('') : String(a)
    kt[code] = { chon, dung: key[code]!, ok: chon === key[code] } // câu nhiều đáp án: đúng khi chọn đủ và không thừa
  }
  const total = Object.keys(key).length, correct = Object.values(kt).filter(k => k.ok).length
  const means = Object.fromEntries(CAP_GROUPS.map(g => {
    const vs = Object.entries(answers).filter(([c]) => c.startsWith(g) && /\d$/.test(c)).map(([, v]) => v as number)
    return [g, vs.reduce((s, x) => s + x, 0) / vs.length]
  }))
  return { answers, kt, correct, wrong: total - correct, total, pct: correct / total, means }
}

const st = () => useStorage('data')
const getRaw = (phase: Phase, uid: string) => st().getItem<TestRec>(`pt:${phase}:${uid}`)
export const getTest = async (phase: Phase, uid: string) => { const r = await getRaw(phase, uid); return valid(phase, r) ? r : null }
export const getStart = (phase: Phase, uid: string) => st().getItem<string>(`pt-start:${phase}:${uid}`)
export async function startTest(phase: Phase, uid: string) {
  const at = await getStart(phase, uid)
  const old = await getRaw(phase, uid)
  if (at && (!old || at > old.submittedAt)) return at // giờ bắt đầu cũ thuộc bài đề giữ chỗ thì tính lại từ lần làm mới
  const now = new Date().toISOString()
  await st().setItem(`pt-start:${phase}:${uid}`, now)
  return now
}
// shortcut: kiểm "đã nộp chưa" rồi mới ghi, không khóa nguyên tử (unstorage không có SET NX). Hai lần nộp chồng nhau (hai tab, cách nhau vài trăm ms) đều trả ok và bài sau ghi đè bài trước; vẫn chỉ một bản ghi mỗi lần đo. Nút nộp đã khóa khi đang gửi. Cần chặt hơn thì dùng khóa Redis theo uid.
export async function saveTest(phase: Phase, uid: string, raw: unknown) {
  const old = await getRaw(phase, uid)
  if (valid(phase, old)) return null
  const rec: TestRec = { uid, phase, ver: VER[phase], startedAt: await getStart(phase, uid), submittedAt: new Date().toISOString(), ...scoreTest(phase, raw) }
  if (old) await st().setItem(`pt-old:${phase}:${uid}`, old)
  await st().setItem(`pt:${phase}:${uid}`, rec)
  return rec
}
// Tham gia nghiên cứu = bật "Góp dữ liệu nghiên cứu" và từ 12 tuổi. Chỉ khi đó mới bắt làm Pre-test và thu dữ liệu sau hai tuần.
export const inResearch = (profile?: { age?: string; consent?: boolean }) => !!profile?.consent && profile.age !== '<13'
export const dueAt = (pre: TestRec, days = GAP_DAYS) => new Date(pre.submittedAt).getTime() + days * 864e5
// Mid-test trước Post-test: ai để quá ngày 14 mới vào thì làm Mid rồi làm tiếp Post.
export function needOf(research: boolean, pre: TestRec | null, mid: TestRec | null, post: TestRec | null, now = Date.now()): Phase | null {
  if (!research) return null
  if (!pre) return 'pre'
  if (!mid && now >= dueAt(pre, MID_DAYS)) return 'mid'
  return !post && now >= dueAt(pre) ? 'post' : null
}
// Chặn chơi ở máy chủ khi tài khoản còn nợ bài khảo sát.
export async function requirePlayable(uid: string) {
  if ((await testStatus(uid)).need) throw createError({ statusCode: 403, message: 'Làm bài khảo sát trước đã' })
}
export async function testStatus(uid: string) {
  const [prefs, pre, mid, post] = await Promise.all([getPrefs(uid), getTest('pre', uid), getTest('mid', uid), getTest('post', uid)])
  const research = inResearch(prefs.profile)
  return { research, asked: !!(prefs.profile as any)?.asked, need: needOf(research, pre, mid, post), pre: pre?.submittedAt ?? null, mid: mid?.submittedAt ?? null, post: post?.submittedAt ?? null, midAt: pre ? new Date(dueAt(pre, MID_DAYS)).toISOString() : null, dueAt: pre ? new Date(dueAt(pre)).toISOString() : null }
}

// ---- Cho trang admin và file xuất ----
async function readAll<T>(prefix: string): Promise<T[]> {
  const keys = (await st().getKeys(prefix)).filter(k => k.startsWith(prefix + ':'))
  const out: T[] = []
  for (let i = 0; i < keys.length; i += 100) out.push(...(await st().getItems(keys.slice(i, i + 100))).map(r => r.value as T).filter(Boolean))
  return out
}
export async function loadTests() {
  const [users, pre, mid, post] = await Promise.all([readAll<User>('users'), ...PHASES.map(ph => readAll<TestRec>(`pt:${ph}`).then(rs => rs.filter(r => valid(ph, r))))])
  const prefs = new Map<string, Prefs>()
  const pk = users.map(u => `prefs:${u.uid}`)
  for (let i = 0; i < pk.length; i += 100) for (const r of await st().getItems(pk.slice(i, i + 100))) if (r.value) prefs.set(r.key.replace(/^prefs:/, ''), r.value as Prefs)
  return { users, pre: new Map(pre.map(r => [r.uid, r])), mid: new Map(mid.map(r => [r.uid, r])), post: new Map(post.map(r => [r.uid, r])), prefs }
}
// Số liệu chơi của tài khoản trong hai tuần sau Pre-test, theo giờ lúc chơi (nhật ký gửi trễ vẫn tính đúng ngày); dòng thiếu giờ thì lấy giờ máy chủ nhận. Chỉ gọi khi đang tham gia nghiên cứu.
export function playStats(rows: any[], pre: TestRec) {
  const from = pre.submittedAt, to = new Date(dueAt(pre)).toISOString()
  const win = rows.filter(r => { const t = r.t ?? r.recv; return t >= from && t < to })
  const s = signal(win.filter(isDecision)), ses = win.filter(isSession)
  return { luot: ses.length, phut: ses.reduce((a, r) => a + (r.durMs ?? 0), 0) / 60000, n: s.n, acc: s.acc, H: s.hitRate, F: s.faRate, d: s.d, c: s.c, xong: Date.now() >= dueAt(pre) }
}
export function eventsByUid(all: any[]) {
  const m = new Map<string, any[]>()
  for (const r of all) if (r.uid) { const a = m.get(r.uid); if (a) a.push(r); else m.set(r.uid, [r]) }
  return m
}
