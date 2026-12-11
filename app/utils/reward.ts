// Bộ máy thưởng: KN, level, vật phẩm, chuỗi ngày, nhiệm vụ ngày. Hàm thuần, không đọc kho câu hỏi:
// máy chủ chạy cho tài khoản (chống gian lận), trình duyệt chạy cho khách. Ngày tính theo giờ Việt Nam.
import { rng } from './course.ts'

export type Inv = { freeze: number; x2: number; x3: number }
export type ItemKind = keyof Inv
export type Answer = { id: string; ok: boolean; h?: boolean } // h: đã hỏi người thân trước khi trả lời
export type Progress = {
  pv: 2
  xp: number
  streak: number
  lastDay: string
  broke?: { prev: number; miss: number; day: string } // chuỗi vừa đứt hôm nay, còn khôi phục được bằng đóng băng
  done: Record<string, number> // mã bài -> số lần hoàn thành
  cv?: number // phiên bản lộ trình (course.ts COURSES): 1 = 6 nút cũ, 2 = 12 nút; thiếu = tiến độ cũ, chưa chuyển
  best: Record<string, number> // chế độ thử thách -> điểm cao nhất
  wrong: string[] // câu từng sai, để ôn
  did: string[] // câu đã trả lời (đúng hoặc sai)
  tac: Record<string, [number, number]> // nhóm thủ đoạn -> [số câu đã trả lời, số câu đúng]
  eye: number[] // 100 câu "lừa hay thật" gần nhất: 2 = tin lừa, +1 = trả lời đúng
  badges: string[]
  inv: Inv
  boost?: { until: number; x: 2 | 3 }
  boostDay?: string // ngày đã có bài tốt đầu tiên (cơ hội ×2 tự động cao hơn)
  quests?: { day: string; ids: string[]; prog: Record<string, number>; done: string[] }
  xpDay: Record<string, number> // KN kiếm được theo ngày, cho bảng xếp hạng
  paid: string[] // kỳ xếp hạng đã nhận thưởng
  notes: { t: number; text: string }[] // thông báo quà (thưởng hạng)
}
export const freshProgress = (): Progress => ({ pv: 2, cv: 2, xp: 0, streak: 0, lastDay: '', done: {}, best: {}, wrong: [], did: [], tac: {}, eye: [], badges: [], inv: { freeze: 0, x2: 0, x3: 0 }, xpDay: {}, paid: [], notes: [] })
export const PROGRESS_KEYS = Object.keys(freshProgress()).concat('broke', 'boost', 'boostDay', 'quests') as (keyof Progress)[]

// ---------- Ngày ----------
export const today = (now: number) => new Date(now + 7 * 3600e3).toISOString().slice(0, 10)
export const addDay = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10)
const gap = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)
export const weekStart = (d: string) => addDay(d, -((new Date(d).getUTCDay() + 6) % 7)) // thứ Hai
export type Period = 'day' | 'week' | 'month'
export const inPeriod = (day: string, per: Period, d: string) =>
  per === 'day' ? day === d : per === 'month' ? day.slice(0, 7) === d.slice(0, 7) : weekStart(day) === weekStart(d)

// ---------- Level ----------
export const MAX_LEVEL = 50
// KN để lên từ level i+1 lên i+2: tăng dần (càng về sau càng khó). Tổng tới level 50 khoảng 15.000 KN.
export const STEP = Array.from({ length: MAX_LEVEL - 1 }, (_, i) => Math.round((15 + 2.6 * i ** 1.45) / 5) * 5)
export const LEVEL_XP = STEP.reduce((a, s) => [...a, a.at(-1)! + s], [0]) // LEVEL_XP[l - 1] = tổng KN để đạt level l
export const levelOf = (xp: number) => { let l = 1; while (l < MAX_LEVEL && xp >= LEVEL_XP[l]!) l++; return l }
export const MILESTONES = [10, 20, 30, 40, 50]
export const TITLES = ['Tập sự', 'Cảnh giác', 'Tinh tường', 'Chuyên gia', 'Cao thủ'] // level 1–9, 10–19, … 40–50
export const titleOf = (l: number) => TITLES[Math.min(4, Math.floor(l / 10))]!
export function levelInfo(xp: number) {
  const level = levelOf(xp), base = LEVEL_XP[level - 1]!, next = LEVEL_XP[level] ?? base
  const mile = MILESTONES.find(m => m > level) ?? MAX_LEVEL
  return { level, title: titleOf(level), cur: xp - base, need: next - base, max: level >= MAX_LEVEL, mile, toMile: Math.max(0, mile - level), toNext: Math.max(0, next - xp) }
}
// Mục tiêu khi làm hết kho câu: giữa level 49, phần còn lại tới level 50 đến từ chuỗi ngày, nhiệm vụ, câu ôn lại.
const TARGET = LEVEL_XP[MAX_LEVEL - 2]! + STEP[MAX_LEVEL - 2]! / 2
// KN cho một câu mới: chia phần KN còn thiếu tới mục tiêu cho số câu mới còn lại, nên hết câu mới thì gần chạm level tối đa.
export const newXp = (xp: number, left: number) => Math.max(2, Math.min(60, Math.round((TARGET - xp) / Math.max(left, 1))))

// ---------- Vật phẩm ----------
export const BOOST_MS = 10 * 60_000
export const ITEM_NAME: Record<ItemKind, string> = { freeze: 'Đóng băng chuỗi', x2: '×2 KN', x3: '×3 KN' }
export const randItem = (r: number): ItemKind => (r < 0.5 ? 'freeze' : r < 0.9 ? 'x2' : 'x3')
export const boostOn = (p: Progress, now: number) => (p.boost?.until ?? 0) > now
export const streakNow = (p: Progress, now: number) => { const d = today(now); return p.lastDay === d || p.lastDay === addDay(d, -1) ? p.streak : 0 }
// Số đóng băng cần để giữ chuỗi: chuỗi đứt mà chưa chơi hôm nay (bù các ngày bỏ), hoặc vừa đứt trong lượt chơi hôm nay.
export function freezeNeed(p: Progress, now: number) {
  const d = today(now)
  if (p.broke?.day === d) return p.broke.miss
  if (p.streak > 0 && p.lastDay && p.lastDay < addDay(d, -1)) return gap(p.lastDay, d) - 1
  return 0
}
export const STREAK_BONUS: Record<number, number> = { 7: 30, 30: 100, 100: 300 } // KN thưởng khi chuỗi chạm mốc
// Dùng vật phẩm; trả về lỗi (chuỗi) nếu không dùng được.
export function useItem(p: Progress, what: ItemKind, now: number): string | null {
  if (what === 'freeze') {
    const n = freezeNeed(p, now)
    if (!n) return 'Chuỗi đang còn, chưa cần đóng băng'
    if (p.inv.freeze < n) return `Cần ${n} đóng băng`
    p.inv.freeze -= n
    if (p.broke?.day === today(now)) {
      p.streak += p.broke.prev
      // lượt hôm nay đã tính chuỗi = 1 nên mốc vừa chạm lại (7, 30, 100 ngày) chưa được thưởng: cộng ở đây
      const bonus = STREAK_BONUS[p.streak], d = today(now)
      if (bonus) { p.xp += bonus; p.xpDay[d] = (p.xpDay[d] ?? 0) + bonus }
    } else p.lastDay = addDay(today(now), -1)
    delete p.broke
    return null
  }
  if (!(p.inv[what] > 0)) return 'Bạn chưa có vật phẩm này'
  if (boostOn(p, now)) return 'Đang có tăng KN khác'
  p.inv[what]--
  p.boost = { until: now + BOOST_MS, x: what === 'x3' ? 3 : 2 }
  return null
}

// ---------- Nhiệm vụ ngày ----------
export type RunStat = { mode: string; win: boolean; right: number; wrongs: number; combo: number; score: number; fresh: number; review: number }
type Quest = { id: string; text: string; need: number; xp: number; max?: boolean; of: (r: RunStat) => number; can?: (p: Progress) => boolean }
export const CHALLENGES = ['mot-mang', 'ba-mang', 'vi-tien']
export const QUESTS: Quest[] = [
  { id: 'bai1', text: 'Xong 1 bài học', need: 1, xp: 10, of: r => +(r.mode === 'bai' && r.win) },
  { id: 'bai3', text: 'Xong 3 bài học', need: 3, xp: 25, of: r => +(r.mode === 'bai' && r.win) },
  { id: 'thach', text: 'Chơi 1 lượt thử thách', need: 1, xp: 10, of: r => +CHALLENGES.includes(r.mode) },
  { id: 'hoanhao', text: 'Xong một lượt không sai câu nào', need: 1, xp: 20, of: r => +(r.right >= 5 && !r.wrongs && (r.win || CHALLENGES.includes(r.mode))) },
  { id: 'dung20', text: 'Trả lời đúng 20 câu', need: 20, xp: 15, of: r => r.right },
  { id: 'moi10', text: 'Gặp 10 câu mới', need: 10, xp: 15, of: r => r.fresh },
  { id: 'on3', text: 'Ôn đúng 3 câu từng sai', need: 3, xp: 15, of: r => r.review, can: p => p.wrong.length >= 3 },
  { id: 'chuoi8', text: 'Đúng 8 câu liên tiếp', need: 8, xp: 15, max: true, of: r => r.combo },
  { id: 'nangluc', text: 'Xong 1 lượt Luyện theo năng lực', need: 1, xp: 15, of: r => +(r.mode === 'thich-ung' && r.win) },
  { id: 'diem300', text: 'Đạt 300 điểm trong một lượt thử thách', need: 300, xp: 20, max: true, of: r => (CHALLENGES.includes(r.mode) ? r.score : 0) },
]
export const QUEST_ALL_XP = 25
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
// 5 nhiệm vụ rút ngẫu nhiên mỗi ngày (cố định theo người chơi + ngày, nên máy chủ và trình duyệt rút giống nhau).
export function questsOf(p: Progress, d: string, who: string) {
  if (p.quests?.day !== d) p.quests = { day: d, ids: rng(hash(who + d)).shuffle(QUESTS.filter(q => !q.can || q.can(p))).slice(0, 5).map(q => q.id), prog: {}, done: [] }
  return p.quests
}

// ---------- Kết thúc một lượt ----------
export type Tier = 'bronze' | 'silver' | 'gold' | 'legend'
export const TIER_XP: Record<Tier, number> = { bronze: 20, silver: 40, gold: 80, legend: 200 }
export type Ctx = {
  now: number
  rand: () => number
  who: string // uid hoặc mã người chơi (rút nhiệm vụ)
  pool: Set<string> // câu luyện được của nhóm tuổi: đếm câu mới còn lại
  meta: (id: string) => { scam?: boolean; tactic: number } | undefined
  badges: (p: Progress) => { id: string; name: string; tier: Tier }[] // huy hiệu đang đạt
}
// pirate: đã hạ hải tặc trong lượt. from: lượt sửa sai (mode 'sua-sai') mang chế độ và kết quả của lượt gốc.
export type Run = { mode: string; lesson?: string; spec: string[] | null; answers: Answer[]; win?: boolean; pirate?: boolean; from?: { mode: string; won: boolean } }
export type Result = {
  xp: number; parts: { label: string; xp: number }[]; mult: number; from: number; to: number
  items: ItemKind[]; quests: string[]; badges: string[]; boost: boolean; first: boolean; win: boolean; score: number
  redeem?: number // số câu được sửa sai (máy chủ cất, dùng một lần); revived: bài thua được tính xong nhờ sửa sai
  revived?: boolean
}
export const ADAPT_SIZE = 10
const LIVES = 5 // bài học, ôn, luyện: 5 tim

// Thắng bài: còn tim và mọi câu của bài đều đã trả lời đúng, hoặc đã sai cả lần làm lại (câu sai chỉ quay lại một lần).
// Ải trùm: đi hết các bước, câu sai không quay lại.
export function lessonWon(mode: string, spec: string[] | null, answers: Answer[]) {
  if (answers.filter(a => !a.ok).length >= LIVES) return false
  const ids = spec ?? [...new Set(answers.map(a => a.id))]
  if (!spec && ids.length < ADAPT_SIZE) return false
  const boss = ids[0]?.startsWith('boss')
  return ids.length > 0 && ids.every(id => { const t = answers.filter(a => a.id === id); return t.some(a => boss || a.ok) || t.length >= 2 })
}
// Điểm thử thách: 10 điểm mỗi câu đúng, nhân theo chuỗi đúng liền (tối đa ×3), +3 nếu đã hỏi người thân.
export function scoreOf(answers: Answer[]) {
  let score = 0, c = 0, combo = 0
  for (const a of answers) {
    if (!a.ok) { c = 0; continue }
    c++; combo = Math.max(combo, c)
    score += Math.round(10 * Math.min(1 + 0.25 * (c - 1), 3)) + (a.h ? 3 : 0)
  }
  return { score, combo }
}

export function endRun(p: Progress, run: Run, ctx: Ctx): Result {
  const d = today(ctx.now), chal = CHALLENGES.includes(run.mode), chest = run.mode === 'ruong'
  const res: Result = { xp: 0, parts: [], mult: 1, from: levelOf(p.xp), to: 0, items: [], quests: [], badges: [], boost: false, first: false, win: false, score: 0 }
  const add = (label: string, n: number) => {
    if (n <= 0) return
    res.xp += n; p.xp += n; p.xpDay[d] = (p.xpDay[d] ?? 0) + n
    const same = res.parts.find(x => x.label === label)
    if (same) same.xp += n; else res.parts.push({ label, xp: n })
  }
  const give = (n: number) => { for (let i = 0; i < n; i++) { const it = randItem(ctx.rand()); p.inv[it]++; res.items.push(it) } }
  const quests = questsOf(p, d, ctx.who) // rút trước khi lượt này đổi danh sách câu sai

  // Từng câu trả lời: câu mới (chưa từng trả lời) được KN theo số câu mới còn lại; câu cũ đúng được 1 KN.
  const did = new Set(p.did), inRun = new Set<string>()
  let left = 0
  for (const id of ctx.pool) if (!did.has(id)) left++
  let base = 0, fresh = 0, right = 0, review = 0
  for (const a of run.answers) {
    const m = ctx.meta(a.id), isNew = !did.has(a.id)
    if (isNew) {
      did.add(a.id); p.did.push(a.id); fresh++
      const g = newXp(p.xp + base, left)
      if (ctx.pool.has(a.id)) left--
      if (!chal && !chest) base += a.ok ? g : Math.ceil(g / 3)
    } else if (!chal && a.ok && !inRun.has(a.id)) base += 1
    inRun.add(a.id)
    if (m?.tactic) { const t = (p.tac[m.tactic] ??= [0, 0]); t[0]++; if (a.ok) t[1]++ }
    if (typeof m?.scam === 'boolean') { p.eye.push((m.scam ? 2 : 0) + (a.ok ? 1 : 0)); if (p.eye.length > 100) p.eye.splice(0, p.eye.length - 100) }
    if (a.ok) {
      right++
      if ((run.mode === 'on-tap' || run.mode === 'sua-sai') && p.wrong.includes(a.id)) { p.wrong = p.wrong.filter(x => x !== a.id); review++ }
    } else if (!p.wrong.includes(a.id)) p.wrong = [...p.wrong, a.id].slice(-200)
  }
  const wrongs = run.answers.length - right
  const { score, combo } = scoreOf(run.answers)

  if (chal) {
    res.score = score
    if (score > (p.best[run.mode] ?? 0)) p.best[run.mode] = score
    base = Math.min(25, Math.floor(score / 20))
  } else if (chest) {
    res.win = !!run.win
    if (res.win && run.lesson && !p.done[run.lesson]) base = 10 // rương chỉ thưởng lần đầu
    if (res.win && run.lesson) p.done[run.lesson] = 1
  } else {
    // Sửa sai: phải đúng mọi câu (kể cả câu ải trùm, vốn chỉ cần trả lời là qua).
    res.win = run.mode === 'sua-sai' ? !!run.spec?.length && run.spec.every(id => run.answers.some(a => a.id === id && a.ok)) : lessonWon(run.mode, run.spec, run.answers)
    if (res.win && run.mode === 'sua-sai') {
      // hồi sinh bài thua: +3 (ít hơn thắng thẳng 5). Sửa sai sau bài thắng / thử thách chỉ được KN từng câu, để không cố sai rồi sửa mà cày KN.
      if (run.from?.mode === 'bai' && !run.from.won && run.lesson) { base += 3; p.done[run.lesson] = (p.done[run.lesson] ?? 0) + 1; res.revived = true }
    } else if (res.win) {
      base += (run.spec?.[0]?.startsWith('boss') ? 15 : 5) + (wrongs ? 0 : 5)
      if (run.mode === 'bai' && run.lesson) p.done[run.lesson] = (p.done[run.lesson] ?? 0) + 1
    }
  }
  res.mult = boostOn(p, ctx.now) ? p.boost!.x : 1
  add('Lượt chơi', base * res.mult)
  if (run.pirate) add('Hạ hải tặc', 30 * res.mult)

  // Chuỗi ngày: tính khi xong một lượt (thắng hay thua). Bỏ ngày thì về 1, còn khôi phục được bằng đóng băng trong hôm nay.
  if (p.lastDay !== d) {
    res.first = true
    if (p.lastDay === addDay(d, -1)) p.streak++
    else {
      if (p.streak > 0 && p.lastDay) { p.broke = { prev: p.streak, miss: gap(p.lastDay, d) - 1, day: d } }
      p.streak = 1
    }
    p.lastDay = d
    if (p.streak >= 2) add('Giữ chuỗi', 5)
    const bonus = STREAK_BONUS[p.streak]
    if (bonus) add(`Chuỗi ${p.streak} ngày`, bonus)
    if (levelOf(p.xp) >= MAX_LEVEL && p.streak >= 2 && ctx.rand() < 0.15) give(1) // đặc quyền level tối đa
  }

  // Tự tặng ×2 sau bài tốt: bài tốt đầu tiên trong ngày 30%, các bài sau 10%. Đang tăng KN thì không tặng.
  const good = !chal && !chest && res.win && (!wrongs || right / run.answers.length >= 0.8)
  if (good) {
    if (!boostOn(p, ctx.now) && ctx.rand() < (p.boostDay !== d ? 0.3 : 0.1)) { p.boost = { until: ctx.now + BOOST_MS, x: 2 }; res.boost = true }
    p.boostDay = d
  }

  // Nhiệm vụ ngày: tự trao KN khi xong.
  const stat: RunStat = { mode: run.mode, win: res.win, right, wrongs, combo, score, fresh, review }
  for (const id of quests.ids) {
    const q = QUESTS.find(x => x.id === id)
    if (!q || quests.done.includes(id)) continue
    const v = q.of(stat)
    quests.prog[id] = q.max ? Math.max(quests.prog[id] ?? 0, v) : (quests.prog[id] ?? 0) + v
    if (quests.prog[id]! >= q.need) { quests.done.push(id); res.quests.push(id); add(q.text, q.xp) }
  }
  if (res.quests.length && quests.done.length === quests.ids.length) add('Xong mọi nhiệm vụ hôm nay', QUEST_ALL_XP)

  // Huy hiệu mới (KN của huy hiệu có thể mở thêm huy hiệu level, nên lặp tới khi hết).
  for (let k = 0; k < 3; k++) {
    const got = ctx.badges(p).filter(b => !p.badges.includes(b.id))
    if (!got.length) break
    for (const b of got) { p.badges.push(b.id); res.badges.push(b.id); if (!b.id.startsWith('lv')) add(`Huy hiệu: ${b.name}`, TIER_XP[b.tier]) }
  }

  // Mốc level: mỗi mốc 3 vật phẩm ngẫu nhiên.
  res.to = levelOf(p.xp)
  for (const m of MILESTONES) if (res.from < m && res.to >= m) give(3)
  for (const k of Object.keys(p.xpDay)) if (k < addDay(d, -70)) delete p.xpDay[k]
  return res
}
