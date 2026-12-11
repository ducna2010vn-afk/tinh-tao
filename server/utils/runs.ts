// Chống gian lận: đáp án chỉ ở máy chủ. Mỗi lượt chơi, máy chủ dựng câu (ưu tiên câu chưa làm), giữ bản đầy đủ trong khoá
// runs:<id> và chỉ gửi bản đã giấu đáp án (utils/grade.ts). Người chơi trả lời từng câu, máy chủ chấm, ghi kết quả rồi mới trả lời giải.
// Khi kết thúc, KN, level, vật phẩm, nhiệm vụ được tính từ các câu máy chủ đã chấm, không từ số liệu trình duyệt gửi lên.
import { ADAPT_SIZE, CHALLENGES, freshProgress, inPeriod, PROGRESS_KEYS, type Answer, type Period, type Progress } from '../../app/utils/reward.ts'
import { challengeStream, tacticPicker } from '../../app/utils/lessons.ts'
import { prep } from '../../app/utils/grade.ts'
import { migrateCourse, rng, type CourseV, type Item } from '../../app/utils/course.ts'
import { inExperiment } from './pirate-guard.ts'
import { kv } from './guard.ts'

export type RunRec = {
  id: string; uid?: string; mode: string; lesson?: string; age?: string; seed: number; t0: number; lastAt: number
  items: Item[] // bản đầy đủ (đã xáo lựa chọn), đúng thứ tự gửi đi; ri = vị trí trong mảng
  did0?: string[] // câu đã làm lúc bắt đầu: dựng tiếp câu thử thách / luyện năng lực theo đúng cách đã dựng câu đầu
  tacs?: number[] // nhóm thủ đoạn đã xin cho "luyện theo năng lực"
  tactics?: number[]
  answers: Answer[] // các câu máy chủ đã chấm, theo thứ tự
  last: Record<number, boolean> // kết quả lần trả lời gần nhất của từng câu
  lost: number // số lần sai (mất tim / mất mạng)
  call?: { ri: number; route: number[]; at: number } // cuộc gọi đang chơi dở: các lựa chọn đã chọn
  pirate?: PirateState // hải tặc tấn công (specs/001-hai-tac-tan-cong/data-model.md)
  redeem?: { mode: string; won: boolean } // lượt sửa sai: chế độ và kết quả lượt gốc
}
// Sửa sai: khi một lượt kết thúc còn câu sai, máy chủ cất bản đầy đủ của các câu đó ở redeem:<id lượt gốc> (1 giờ).
// Lượt sửa sai lấy-và-xoá bản này nên mỗi lượt gốc chỉ sửa được một lần.
export type RedeemRec = { uid?: string; mode: string; lesson?: string; won: boolean; items: Item[] }
export const REDEEM_MAX = 10
// Câu cần sửa: bài học thua thì mọi câu chưa đúng (sai hoặc chưa kịp làm, để tính xong bài là thật); còn lại là các câu từng sai.
export function redeemItems(run: RunRec, won: boolean): Item[] {
  const lessonLost = run.mode === 'bai' && !won
  const bad = new Set(run.answers.filter(a => !a.ok).map(a => a.id))
  return run.items.filter((it, ri) => lessonLost ? run.last[ri] !== true : bad.has(it.id)).slice(0, REDEEM_MAX)
}
export type PirateChoice = { t: string; good: boolean | null; fb: string }
export type PirateScenario = { tactic: number; channel: 'msg' | 'call'; sender: string; intro: string; steps: { via: 'msg' | 'call'; say: string; choices: PirateChoice[] }[]; sign: string; safe: string }
export type PirateState = { at: number; sc?: PirateScenario; route: number[]; at2: number; won?: boolean; failed?: true; who?: string }
export type Prefs = { settings?: Record<string, unknown>; profile?: { age?: string; consent?: boolean; slow?: boolean; asked?: boolean } }
export const MIN_ANSWER_MS = 1500 // nhanh hơn mức này mỗi câu là không phải người đọc
export const TOO_FAST = 'Trả lời nhanh bất thường' // trả 429: trình duyệt tự chờ rồi gửi lại, người chơi không bị đẩy ra
// Ví tiền không tính mạng: trình duyệt kết thúc khi hết tiền/uy tín (mỗi lần mất từ 175 nghìn, nên có thể sai rất nhiều câu).
const LIVES: Record<string, number> = { 'mot-mang': 1, 'ba-mang': 3, 'vi-tien': Infinity, 'sua-sai': 1 }
export const isBoss = (run: RunRec) => !!run.items[0]?.id.startsWith('boss')

// Tiến độ của tài khoản; bản cũ (trước hệ thống level) thì bắt đầu lại.
export function progressOf(u: { progress?: any }): Progress {
  const p = u.progress
  return p?.pv === 2 ? p : freshProgress()
}
// Phiên bản lộ trình của tài khoản: đang thực nghiệm thì giữ v1 (6 nút), còn lại v2 (12 nút). Máy chủ quyết định.
export async function courseFor(uid?: string): Promise<CourseV> {
  return uid && inExperiment(await testStatus(uid)) ? 1 : 2
}
// Đưa tiến độ về đúng phiên bản; trả true nếu có đổi (cần lưu). Chỉ chuyển một chiều v1 → v2 (giữ thành quả);
// tài khoản mới (chưa xong bài nào) mà đang thực nghiệm thì đặt v1.
export function ensureCourse(p: Progress, want: CourseV): boolean {
  if (want === 2 && p.cv !== 2) { p.done = migrateCourse(p.done); p.cv = 2; return true }
  if (want === 1 && p.cv !== 1 && (p.cv === undefined || !Object.keys(p.done).some(k => /^\d+-\d+$/.test(k)))) { p.cv = 1; return true }
  return false
}
// Tiến độ khách do trình duyệt gửi (chỉ để tính thưởng cho chính máy đó): giữ đúng kiểu từng trường.
export function guestProgress(x: any): Progress {
  const p: any = freshProgress()
  if (!x || typeof x !== 'object' || JSON.stringify(x).length > 300_000) return p
  for (const k of PROGRESS_KEYS) {
    const v = x[k], d = p[k]
    if (v === undefined || v === null) continue
    const ok = Array.isArray(d) ? Array.isArray(v) : d !== undefined && typeof d === 'object' ? typeof v === 'object' && !Array.isArray(v) : d === undefined ? typeof v === 'object' || typeof v === 'string' : typeof v === typeof d
    if (ok) p[k] = v
  }
  p.pv = 2
  if (x.cv !== 2) { p.done = migrateCourse(p.done); p.cv = 2 } // khách luôn lộ trình mới; tiến độ cũ chuyển một lần
  return p
}

// Kiểm một câu trả lời trước khi chấm; trả về lỗi hoặc null.
export function canAnswer(run: RunRec, ri: number, now: number): string | null {
  const it = run.items[ri]
  if (!Number.isInteger(ri) || !it) return 'Câu không thuộc lượt chơi'
  if (run.lost >= (LIVES[run.mode] ?? 5)) return 'Lượt chơi đã kết thúc'
  if (now - run.lastAt < MIN_ANSWER_MS) return TOO_FAST
  if (CHALLENGES.includes(run.mode)) return ri === run.answers.length ? null : 'Câu không khớp lượt chơi' // thử thách: đúng thứ tự, mỗi câu một lần
  if (run.last[ri] === true || (isBoss(run) && ri in run.last)) return 'Câu này đã trả lời' // câu sai được làm lại (trừ ải trùm)
  if (run.answers.length >= run.items.length + 5) return 'Lượt chơi đã kết thúc'
  return null
}
export function record(run: RunRec, ri: number, ok: boolean, h: boolean, now: number) {
  run.answers.push(h && ok ? { id: run.items[ri]!.id, ok, h: true } : { id: run.items[ri]!.id, ok })
  run.last[ri] = ok
  if (!ok) run.lost++
  run.lastAt = now
}

// Thử thách: luôn có sẵn 2 câu phía trước câu đang làm. Dựng lại dòng câu từ seed (cùng cách dựng lúc đầu) tới câu cần.
export function fillChallenge(run: RunRec) {
  const want = run.answers.length + 2
  if (run.items.length >= want) return []
  const next = challengeStream(run.seed, run.age, run.did0 ?? [])
  const all = Array.from({ length: want }, next)
  const add = all.slice(run.items.length).map((it, k) => prep(rng(run.seed + 7919 * (run.items.length + k)), it))
  run.items.push(...add)
  return add
}
// Luyện theo năng lực: trình duyệt chọn nhóm thủ đoạn (theo mức thành thạo BKT của mình), máy chủ chọn câu trong nhóm đó.
export function nextAdaptive(run: RunRec, tactic: number): Item | string {
  if (!run.tactics?.includes(tactic)) return 'Nhóm thủ đoạn không hợp lệ'
  if (run.items.length >= ADAPT_SIZE) return 'Đã đủ câu'
  run.tacs = [...(run.tacs ?? []), tactic]
  const pick = tacticPicker(run.seed, run.age, run.did0 ?? [])
  let it!: Item
  for (const t of run.tacs) it = pick(t)
  const out = prep(rng(run.seed + 7919 * run.items.length), it)
  run.items.push(out)
  return out
}

// Lưu, đọc, lấy-và-xoá lượt chơi. Lấy-và-xoá dùng GETDEL của Redis để một lượt chỉ kết thúc được một lần, kể cả khi gửi hai lần cùng lúc.
const RUN_TTL = 6 * 3600
const ID = /^[0-9a-f-]{36}$/
export const runKey = (id: unknown) => typeof id === 'string' && ID.test(id) ? `runs:${id}` : null
export async function getRun(id: unknown) { const k = runKey(id); return k ? useStorage('data').getItem<RunRec>(k) : null }
export async function saveRun(run: RunRec) { await useStorage('data').setItem(`runs:${run.id}`, run, { ttl: RUN_TTL }) }
export const takeRun = (id: unknown) => takeKey<RunRec>(runKey(id))
export const takeRedeem = (id: unknown) => takeKey<RedeemRec>(runKey(id) && `redeem:${id}`)
export async function takeKey<T>(k: string | null): Promise<T | null> {
  if (!k) return null
  if (kv) { const v = await kv.getdel<T | string>(k); return typeof v === 'string' ? JSON.parse(v) : v }
  // chạy trên máy (kho file): một người dùng, không cần nguyên tử
  const st = useStorage('data'), v = await st.getItem<T>(k)
  await st.removeItem(k)
  return v
}

// Cài đặt và hồ sơ (tuổi…) ở khoá riêng prefs:<uid>: đổi cài đặt không bao giờ ghi đè lên tiến độ vừa tính.
export const AGES = ['<13', '13-17', '18-59', '60+']
export const getPrefs = async (uid: string) => (await useStorage('data').getItem<Prefs>(`prefs:${uid}`)) ?? {}
// Đọc nhiều khoá, mỗi lô n khoá một lệnh (Redis MGET); giữ đúng thứ tự, khoá thiếu cho null.
export const USER_BATCH = 20 // bản ghi tài khoản tới vài chục KB (câu đã làm, câu sai…)
// Bản ghi lớn thì để lô nhỏ: một lần trả về quá to sẽ vượt giới hạn của Upstash.
export async function getMany<T>(keys: string[], n = 100): Promise<(T | null)[]> {
  const out: (T | null)[] = []
  for (let i = 0; i < keys.length; i += n) out.push(...(await useStorage('data').getItems(keys.slice(i, i + n))).map(r => r.value as T | null))
  return out
}

// Tên trên bảng xếp hạng: đầy đủ, hoặc viết tắt nếu người chơi chọn ("Nguyễn Anh Đức" → "N.A.Đ.", "NguyenAnhDuc" → "N.A.D.").
export function shownName(name: string, short?: unknown) {
  if (!short) return name
  const words = name.trim().split(/\s+/).flatMap(w => w.split(/(?=\p{Lu})/u)).filter(Boolean)
  return words.map(w => w[0]!.toUpperCase() + '.').join('')
}

// Bảng xếp hạng một kỳ: cộng KN theo ngày (xpDay) trong kỳ; bằng KN thì xếp theo tên (a → z).
export type Row = { uid: string; name: string; xp: number }
export function board(users: { uid: string; name: string; progress?: any; short?: unknown }[], per: Period, d: string): Row[] {
  return users.map(u => {
    const p = progressOf(u)
    let xp = 0
    for (const [day, n] of Object.entries(p.xpDay)) if (inPeriod(day, per, d)) xp += n
    return { uid: u.uid, name: shownName(u.name, u.short), xp }
  }).filter(r => r.xp > 0).sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name, 'vi'))
}
