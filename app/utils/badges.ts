import { tacticOf, isDecision } from './bkt.js'
// Huy hiệu: 12 cái, 4 bậc khó (đồng, bạc, vàng, huyền thoại). Tính từ dữ liệu trên máy; đạt rồi thì giữ (lưu trong state.badges).

export type Tier = 'bronze' | 'silver' | 'gold' | 'legend'
export type Bar = { label: string; cur: number; need: number; pct?: boolean }
export type Badge = { id: string; icon: string; tier: Tier; name: string; how: string; on: boolean; bars: Bar[] }

export const MASTER_SHARE = 2 / 3 // phải gặp ít nhất 2/3 số câu của nhóm (trong các câu nhóm tuổi được xem)
export const MASTER_ACC = 0.8 // và trả lời đúng ít nhất 80% các câu của nhóm
export const EYE = { n: 100, hit: 0.9, cr: 0.9 } // Mắt tinh: 100 câu "lừa hay thật" gần nhất
const TACTIC_BADGES = [
  { t: 2, icon: 'verified', name: 'Giả danh' },
  { t: 3, icon: 'wallet', name: 'Lợi nhuận ảo' },
  { t: 4, icon: 'heart', name: 'Tình cảm, lòng tin' },
  { t: 5, icon: 'lock', name: 'OTP, mật khẩu' },
  { t: 6, icon: 'attach', name: 'Link, app giả' },
]

type Bank = { item: string; kind: string; cat?: string; aud?: string[] }[]
export function computeBadges(o: { done: Record<string, number>; streak: number; events: any[]; seen?: Record<string, string[]>; age?: string; bank: Bank; totalLessons: number }): Badge[] {
  const catOf = new Map(o.bank.map(b => [b.item, b.cat]))
  const dec = o.events.filter(isDecision)
    .map(e => ({ ...e, tactic: tacticOf(e.cat ?? catOf.get(e.item), e.kind) }))
  const done = Object.keys(o.done), bosses = done.filter(id => id.endsWith('-5')).length

  const mastery = TACTIC_BADGES.map(b => {
    const pool = o.bank.filter(x => tacticOf(x.cat, x.kind) === b.t && (!x.aud || !o.age || x.aud.includes(o.age)))
    const mine = dec.filter(d => d.tactic === b.t)
    // Câu đã gặp: nhật ký trên máy (tối đa 5.000 dòng gần nhất) cộng danh sách lưu riêng (không bao giờ bị cắt).
    const seen = new Set([...mine.map(d => d.item), ...(o.seen?.[String(b.t)] ?? [])]).size, need = Math.max(1, Math.ceil(pool.length * MASTER_SHARE))
    const acc = mine.length ? mine.filter(d => d.correct).length / mine.length : 0
    return { ...b, on: seen >= need && acc >= MASTER_ACC, bars: [
      { label: 'Số câu đã gặp', cur: seen, need },
      { label: 'Độ chính xác', cur: acc, need: MASTER_ACC, pct: true },
    ] as Bar[] }
  })

  const lab = dec.filter(d => typeof d.scam === 'boolean').slice(-EYE.n)
  const sc = lab.filter(d => d.scam), real = lab.filter(d => !d.scam)
  const hit = sc.length ? sc.filter(d => d.correct).length / sc.length : 0, cr = real.length ? real.filter(d => d.correct).length / real.length : 0
  const eyeOn = lab.length >= EYE.n && sc.length >= 30 && real.length >= 30 && hit >= EYE.hit && cr >= EYE.cr

  const list: Badge[] = [
    { id: 'first', icon: 'star', tier: 'bronze', name: 'Bài đầu tiên', how: 'Hoàn thành một bài học bất kỳ.', on: done.length >= 1, bars: [] },
    { id: 'streak3', icon: 'flame', tier: 'bronze', name: 'Chuỗi 3 ngày', how: 'Chơi 3 ngày liên tiếp.', on: o.streak >= 3, bars: [{ label: 'Ngày liên tiếp', cur: o.streak, need: 3 }] },
    { id: 'ten', icon: 'book', tier: 'silver', name: 'Xong 10 bài', how: 'Hoàn thành 10 bài học khác nhau.', on: done.length >= 10, bars: [{ label: 'Bài đã xong', cur: done.length, need: 10 }] },
    { id: 'boss', icon: 'crown', tier: 'silver', name: 'Hạ trùm', how: 'Vượt qua thử thách cuối của một chương.', on: bosses >= 1, bars: [] },
    { id: 'streak7', icon: 'bolt', tier: 'gold', name: 'Chuỗi 7 ngày', how: 'Chơi 7 ngày liên tiếp.', on: o.streak >= 7, bars: [{ label: 'Ngày liên tiếp', cur: o.streak, need: 7 }] },
    { id: 'eye', icon: 'eye', tier: 'gold', name: 'Mắt tinh', how: `Trong ${EYE.n} câu "lừa hay thật" gần nhất: nhận ra ít nhất 90% tin lừa và không nghi nhầm quá 10% tin thật.`, on: eyeOn, bars: [
      { label: 'Câu đã làm', cur: lab.length, need: EYE.n },
      { label: 'Nhận ra tin lừa', cur: hit, need: EYE.hit, pct: true },
      { label: 'Tin thật không nghi nhầm', cur: cr, need: EYE.cr, pct: true },
    ] },
    ...mastery.map(m => ({ id: `master${m.t}`, icon: m.icon, tier: 'gold' as Tier, name: `Thành thạo: ${m.name}`, how: `Gặp ít nhất 2/3 số câu của nhóm này và trả lời đúng từ 80% trở lên.`, on: m.on, bars: m.bars })),
  ]
  const masters = mastery.filter(m => m.on).length
  list.push({ id: 'legend', icon: 'trophy', tier: 'legend', name: 'Huyền thoại', how: 'Xong mọi bài học, thành thạo cả 5 nhóm thủ đoạn và có huy hiệu Mắt tinh.', on: done.length >= o.totalLessons && masters === 5 && eyeOn, bars: [
    { label: 'Bài đã xong', cur: done.length, need: o.totalLessons },
    { label: 'Nhóm thành thạo', cur: masters, need: 5 },
    { label: 'Mắt tinh', cur: eyeOn ? 1 : 0, need: 1 },
  ] })
  return list
}
