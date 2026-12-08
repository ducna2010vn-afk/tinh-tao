import { tacticOf } from './bkt.js'
import { levelOf, MILESTONES } from './reward.ts'
import { courseOf } from './course.ts'
// Huy hiệu: 12 cái theo thành tích + 5 cái theo mốc level, 4 bậc khó (đồng, bạc, vàng, huyền thoại).
// Tính từ tiến độ (máy chủ tính cho tài khoản để trao KN); đạt rồi thì giữ (lưu trong badges).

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
export function computeBadges(o: { cv?: number; done: Record<string, number>; streak: number; tac: Record<string, [number, number]>; eye: number[]; did: string[]; xp: number; age?: string; bank: Bank; totalLessons: number }): Badge[] {
  // ải trùm là nút cuối chương theo lộ trình của người chơi (6 nút: -5, 12 nút: -11); trước đây cứng '-5' nên lộ trình mới đếm nhầm
  const last = courseOf(o.cv).nodes.length - 1
  const done = Object.keys(o.done), bosses = done.filter(id => Number(id.split('-')[1]) === last).length
  const did = new Set(o.did)

  const mastery = TACTIC_BADGES.map(b => {
    const pool = o.bank.filter(x => tacticOf(x.cat, x.kind) === b.t && (!x.aud || !o.age || x.aud.includes(o.age)))
    const seen = pool.filter(x => did.has(x.item)).length, need = Math.max(1, Math.ceil(pool.length * MASTER_SHARE))
    const [n, ok] = o.tac[String(b.t)] ?? [0, 0]
    const acc = n ? ok / n : 0
    return { ...b, on: seen >= need && acc >= MASTER_ACC, bars: [
      { label: 'Số câu đã gặp', cur: seen, need },
      { label: 'Độ chính xác', cur: acc, need: MASTER_ACC, pct: true },
    ] as Bar[] }
  })

  // eye: 2 = tin lừa, +1 = trả lời đúng
  const lab = o.eye.slice(-EYE.n)
  const sc = lab.filter(e => e >= 2), real = lab.filter(e => e < 2)
  const hit = sc.length ? sc.filter(e => e % 2).length / sc.length : 0, cr = real.length ? real.filter(e => e % 2).length / real.length : 0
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
  const level = levelOf(o.xp)
  const LV_TIER: Tier[] = ['bronze', 'silver', 'silver', 'gold', 'legend']
  MILESTONES.forEach((m, i) => list.push({ id: `lv${m}`, icon: m === 50 ? 'crown' : 'shield', tier: LV_TIER[i]!, name: `Level ${m}`, how: `Đạt level ${m}.`, on: level >= m, bars: [{ label: 'Level', cur: level, need: m }] }))
  return list
}
