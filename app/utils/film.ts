import type { Who } from './nguoiRig'

export const BEAT_IDS = ['mo', 'toi', 'soi', 'chon', 'nho'] as const
export type BeatId = (typeof BEAT_IDS)[number]
export type PhoneBeat =
  | { type: 'msg'; channel: string; sender: string; say: string; ctx?: string }
  | { type: 'call'; name: string; num?: string; say: string; video?: boolean }
export type FilmMark = { start: number; end: number; why: string }
export type Beat = {
  id: BeatId; dur?: number; say: string; vet?: string; pose?: number; phone?: PhoneBeat
  marks?: FilmMark[]; stop?: boolean; outcomes?: { good: string; bad: string }
}
export type Film = {
  id: string; v: number; chapter: number; src: string[]
  cast: { who: Who; name: string }
  scene?: string; beats: Beat[]; nho: string
}
export type Timeline = { start: number; end: number }[]

export const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
export const MS_PER_WORD = 330
export const MARK_MS = 1500
export function beatLen(b: Beat): number {
  const read = words(b.say) * MS_PER_WORD + 500
  const act = b.id === 'soi' ? (b.marks?.length ?? 0) * MARK_MS + 1400
    : b.id === 'toi' ? 2400 + words(b.phone?.say ?? '') * 80
    : b.id === 'chon' ? 4000 : b.id === 'nho' ? 3400 : 2200
  return Math.max(read, act)
}

export function timeline(f: Film): Timeline {
  let t = 0
  return f.beats.map(b => { const start = t; t += beatLen(b); return { start, end: t } })
}
export function beatAt(tl: Timeline, t: number) {
  if (t <= 0) return 0
  const i = tl.findIndex(s => t < s.end)
  return i < 0 ? tl.length - 1 : i
}
export const pctOf = (tl: Timeline, t: number) => (tl.length ? Math.round(Math.min(100, Math.max(0, (t / tl.at(-1)!.end) * 100))) : 0)
export const phoneAt = (f: Film, i: number) => { for (let k = i; k >= 0; k--) if (f.beats[k]?.phone) return f.beats[k]!.phone; return undefined }

export function validateFilm(f: Film, has: { scene?: (s: string) => boolean; who?: (w: string) => boolean } = {}): string[] {
  const e: string[] = []
  const ids = (f.beats ?? []).map(b => b.id)
  if (ids.join() !== BEAT_IDS.join()) e.push(`nhịp phải đúng ${BEAT_IDS.join(', ')}, đang là ${ids.join(', ') || 'rỗng'}`)
  if (!Array.isArray(f.src) || !f.src.filter(s => s?.trim()).length) e.push('src rỗng')
  if (!f.cast?.who || !f.cast?.name) e.push('thiếu cast')
  if (f.chapter >= 7 && f.cast?.who !== 'be') e.push('chương 7–10 phải dùng nhân vật be')
  if (f.id !== `c${f.chapter}`) e.push(`id ${f.id} không khớp chương ${f.chapter}`)
  if (!f.nho?.trim() || words(f.nho) > 14) e.push(`nho ${words(f.nho ?? '')} chữ, tối đa 14`)
  if (f.scene && has.scene && !has.scene(f.scene)) e.push(`không có cảnh ${f.scene}`)
  if (f.cast?.who && has.who && !has.who(f.cast.who)) e.push(`không có nhân vật ${f.cast.who}`)
  ;(f.beats ?? []).forEach((b, i) => {
    if (!b.say?.trim() || words(b.say) > 30) e.push(`${b.id}: say ${words(b.say ?? '')} chữ, tối đa 30`)
    if (b.pose != null && !(Number.isInteger(b.pose) && b.pose >= 0 && b.pose <= 7)) e.push(`${b.id}: pose ngoài 0–7`)
    if (b.marks && b.id !== 'soi') e.push(`${b.id}: marks chỉ ở nhịp soi`)
    if (b.outcomes && b.id !== 'chon') e.push(`${b.id}: outcomes chỉ ở nhịp chon`)
    if (b.id === 'soi') {
      const ph = phoneAt(f, i), m = [...(b.marks ?? [])].sort((x, y) => x.start - y.start)
      if (!ph) e.push('soi: chưa có phone ở nhịp trước')
      if (m.length < 2 || m.length > 4) e.push(`soi: cần 2–4 cụm, đang ${m.length}`)
      m.forEach((k, j) => {
        if (!(k.start >= 0 && k.end > k.start) || (ph && k.end > ph.say.length)) e.push(`soi: cụm ${k.start}–${k.end} nằm ngoài phone.say`)
        if (j && k.start < m[j - 1]!.end) e.push(`soi: cụm ${k.start}–${k.end} chồng cụm trước`)
        if (!k.why?.trim()) e.push(`soi: cụm ${k.start}–${k.end} thiếu why`)
      })
    }
    if (b.id === 'chon') {
      const o = b.outcomes
      if (!o?.good || !o?.bad) e.push('chon: thiếu outcomes')
      else if (words(o.good) > 16 || words(o.bad) > 16) e.push('chon: outcomes tối đa 16 chữ')
    }
  })
  return e
}
