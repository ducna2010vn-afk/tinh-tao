// Bảng xếp hạng ngày/tuần/tháng: cộng KN theo ngày (xpDay) của từng tài khoản trong kỳ. Bằng KN thì xếp theo tên (a → z).
// Hạng 1–3 bảng tuần và bảng tháng được một vật phẩm ngẫu nhiên khi kỳ kết thúc.
// shortcut: đọc mọi tài khoản mỗi lần tính (giữ 30 giây trong bộ nhớ); đủ cho vài nghìn tài khoản, nhiều hơn thì cộng dồn vào Redis ZSET.
import { addDay, ITEM_NAME, randItem, today, weekStart, type Period } from '../../app/utils/reward'
import type { User } from './users'
import type { Prefs } from './runs'

let cache: { t: number; users: User[] } | undefined
async function allUsers(fresh = false): Promise<User[]> {
  if (!fresh && cache && Date.now() - cache.t < 30_000) return cache.users
  const st = useStorage('data'), keys = await st.getKeys('users')
  const users: User[] = []
  // 20 tài khoản mỗi lệnh: mỗi bản ghi có thể tới vài chục KB (câu đã làm, câu sai…), lô lớn hơn dễ vượt giới hạn trả về của Upstash.
  for (let i = 0; i < keys.length; i += 20) users.push(...(await st.getItems(keys.slice(i, i + 20))).map(r => r.value as User).filter(u => u?.uid))
  // chọn "viết tắt tên" nằm trong prefs:<uid>
  for (let i = 0; i < users.length; i += 50) {
    const prefs = await st.getItems(users.slice(i, i + 50).map(u => `prefs:${u.uid}`))
    prefs.forEach((r, k) => { (users[i + k] as any).short = (r.value as Prefs | null)?.settings?.shortName })
  }
  cache = { t: Date.now(), users }
  return users
}

// me: bản mới nhất của người đang xem (bộ nhớ 30 giây có thể chưa có lượt vừa chơi).
export async function rankOf(per: Period, me?: User | null) {
  const uid = me?.uid
  const users = (await allUsers()).filter(u => u.uid !== uid).concat(me ? [me] : [])
  const rows = board(users, per, today(Date.now()))
  const i = uid ? rows.findIndex(r => r.uid === uid) : -1
  return { top: rows.slice(0, 50).map(({ name, xp, uid: id }) => ({ name, xp, me: id === uid })), me: i >= 0 ? { rank: i + 1, xp: rows[i]!.xp, name: rows[i]!.name } : null, players: users.length }
}

// Trao thưởng các kỳ đã xong (4 tuần, 2 tháng gần nhất, phòng khi cả kỳ không ai mở app) mỗi kỳ một lần.
// Mỗi tài khoản ghi kỳ đã nhận (paid) nên chạy lại không trao trùng. Mỗi máy chủ chỉ kiểm một lần mỗi ngày.
let checkedDay = ''
export async function payRanks(now: number) {
  const d = today(now), st = useStorage('data')
  if (checkedDay === d) return
  const ddmm = (x: string) => `${x.slice(8, 10)}/${x.slice(5, 7)}`
  const periods: [Period, string, string, string][] = []
  for (let k = 0; k < 4; k++) { const ref = addDay(weekStart(d), -1 - 7 * k); periods.push(['week', ref, `w${weekStart(ref)}`, `tuần ${ddmm(weekStart(ref))}`]) }
  for (let k = 0, m = d; k < 2; k++) { const ref = addDay(m.slice(0, 7) + '-01', -1); m = ref; periods.push(['month', ref, `m${ref.slice(0, 7)}`, `tháng ${ref.slice(5, 7)}/${ref.slice(0, 4)}`]) }
  for (const [per, ref, key, label] of periods) {
    if (await st.hasItem(`rankpaid:${key}`)) continue
    const top = board(await allUsers(true), per, ref).slice(0, 3)
    for (const [i, r] of top.entries()) {
      const u = await getUser(r.uid)
      if (!u) continue
      const p = progressOf(u)
      if (p.paid.includes(key)) continue
      const it = randItem(Math.random())
      p.inv[it]++
      p.paid.push(key)
      p.notes = [...p.notes, { t: now, text: `Hạng ${i + 1} bảng ${label}: tặng 1 ${ITEM_NAME[it]}` }].slice(-20)
      u.progress = p
      await saveUser(u)
    }
    await st.setItem(`rankpaid:${key}`, now)
  }
  checkedDay = d
}
