import { ADAPT_SIZE, CHALLENGES, cleanSeen, freshProgress, inPeriod, PROGRESS_KEYS, type Answer, type Period, type Progress } from '../../app/utils/reward.ts'
import { challengeStream, tacticPicker } from '../../app/utils/lessons.ts'
import { prep } from '../../app/utils/grade.ts'
import { migrateCourse, rng, type CourseV, type Item } from '../../app/utils/course.ts'
import { kv } from './guard.ts'

export type RunRec = {
  id: string; uid?: string; mode: string; lesson?: string; age?: string; seed: number; t0: number; lastAt: number
  items: Item[]
  did0?: string[]
  tacs?: number[]
  tactics?: number[]
  answers: Answer[]
  last: Record<number, boolean>
  lost: number
  call?: { ri: number; route: number[]; at: number }
  pirate?: PirateState
  redeem?: { mode: string; won: boolean }
}
export type RedeemRec = { uid?: string; mode: string; lesson?: string; won: boolean; items: Item[] }
export const REDEEM_MAX = 10
export function redeemItems(run: RunRec, won: boolean): Item[] {
  const lessonLost = run.mode === 'bai' && !won
  const bad = new Set(run.answers.filter(a => !a.ok).map(a => a.id))
  return run.items.filter((it, ri) => lessonLost ? run.last[ri] !== true : bad.has(it.id)).slice(0, REDEEM_MAX)
}
export type PirateChoice = { t: string; good: boolean | null; fb: string }
export type PirateScenario = { tactic: number; channel: 'msg' | 'call'; sender: string; intro: string; steps: { via: 'msg' | 'call'; say: string; choices: PirateChoice[] }[]; sign: string; safe: string }
export type PirateState = { at: number; sc?: PirateScenario; route: number[]; at2: number; won?: boolean; failed?: true; who?: string }
export type Prefs = { settings?: Record<string, unknown>; profile?: { age?: string; consent?: boolean; slow?: boolean; asked?: boolean } }
export const MIN_ANSWER_MS = 1500
export const TOO_FAST = 'Trả lời nhanh bất thường'
const LIVES: Record<string, number> = { 'mot-mang': 1, 'ba-mang': 3, 'vi-tien': Infinity, 'sua-sai': 1 }
export const isBoss = (run: RunRec) => !!run.items[0]?.id.startsWith('boss')

export function progressOf(u: { progress?: any }): Progress {
  const p = u.progress
  return p?.pv === 2 ? p : freshProgress()
}
export function ensureCourse(p: Progress, want: CourseV): boolean {
  if (want === 2 && p.cv !== 2) { p.done = migrateCourse(p.done); p.cv = 2; return true }
  if (want === 1 && p.cv !== 1 && (p.cv === undefined || !Object.keys(p.done).some(k => /^\d+-\d+$/.test(k)))) { p.cv = 1; return true }
  return false
}
export function guestProgress(x: any): Progress {
  const p: any = freshProgress()
  if (!x || typeof x !== 'object' || JSON.stringify(x).length > 300_000) return p
  for (const k of PROGRESS_KEYS) {
    const v = x[k], d = p[k]
    if (v === undefined || v === null) continue
    const ok = Array.isArray(d) ? Array.isArray(v) : d !== undefined && typeof d === 'object' ? typeof v === 'object' && !Array.isArray(v) : d === undefined ? typeof v === 'object' || typeof v === 'string' : typeof v === typeof d
    if (ok) p[k] = v
  }
  p.seen = cleanSeen(x.seen)
  if (!p.seen) delete p.seen
  p.pv = 2
  if (x.cv !== 2) { p.done = migrateCourse(p.done); p.cv = 2 }
  return p
}

export function canAnswer(run: RunRec, ri: number, now: number): string | null {
  const it = run.items[ri]
  if (!Number.isInteger(ri) || !it) return 'Câu không thuộc lượt chơi'
  if (run.lost >= (LIVES[run.mode] ?? 5)) return 'Lượt chơi đã kết thúc'
  if (now - run.lastAt < MIN_ANSWER_MS) return TOO_FAST
  if (CHALLENGES.includes(run.mode)) return ri === run.answers.length ? null : 'Câu không khớp lượt chơi'
  if (run.last[ri] === true || (isBoss(run) && ri in run.last)) return 'Câu này đã trả lời'
  if (run.answers.length >= run.items.length + 5) return 'Lượt chơi đã kết thúc'
  return null
}
export function record(run: RunRec, ri: number, ok: boolean, h: boolean, now: number) {
  run.answers.push(h && ok ? { id: run.items[ri]!.id, ok, h: true } : { id: run.items[ri]!.id, ok })
  run.last[ri] = ok
  if (!ok) run.lost++
  run.lastAt = now
}

export function fillChallenge(run: RunRec) {
  const want = run.answers.length + 2
  if (run.items.length >= want) return []
  const next = challengeStream(run.seed, run.age, run.did0 ?? [])
  const all = Array.from({ length: want }, next)
  const add = all.slice(run.items.length).map((it, k) => prep(rng(run.seed + 7919 * (run.items.length + k)), it))
  run.items.push(...add)
  return add
}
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
  const st = useStorage('data'), v = await st.getItem<T>(k)
  await st.removeItem(k)
  return v
}

export const AGES = ['<13', '13-17', '18-59', '60+']
export const getPrefs = async (uid: string) => (await useStorage('data').getItem<Prefs>(`prefs:${uid}`)) ?? {}
export const USER_BATCH = 20
export async function getMany<T>(keys: string[], n = 100): Promise<(T | null)[]> {
  const out: (T | null)[] = []
  for (let i = 0; i < keys.length; i += n) out.push(...(await useStorage('data').getItems(keys.slice(i, i + n))).map(r => r.value as T | null))
  return out
}

export function shownName(name: string, short?: unknown) {
  if (!short) return name
  const words = name.trim().split(/\s+/).flatMap(w => w.split(/(?=\p{Lu})/u)).filter(Boolean)
  return words.map(w => w[0]!.toUpperCase() + '.').join('')
}

export type Row = { uid: string; name: string; xp: number }
export function board(users: { uid: string; name: string; progress?: any; short?: unknown }[], per: Period, d: string): Row[] {
  return users.map(u => {
    const p = progressOf(u)
    let xp = 0
    for (const [day, n] of Object.entries(p.xpDay)) if (inPeriod(day, per, d)) xp += n
    return { uid: u.uid, name: shownName(u.name, u.short), xp }
  }).filter(r => r.xp > 0).sort((a, b) => b.xp - a.xp || a.name.localeCompare(b.name, 'vi'))
}
