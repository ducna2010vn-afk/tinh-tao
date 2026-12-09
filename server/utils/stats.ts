// Số liệu công khai ở trang giới thiệu: số tài khoản và số máy từng vào trang (đếm từ lúc có tính năng này).
// Máy mới gửi /api/visit một lần (cờ trong localStorage), nên xoá dữ liệu trình duyệt hay đổi máy thì đếm thêm.
import { kv as redis } from './guard'

const KEY = 'stat:visitors'
export async function addVisitor() {
  if (redis) return void (await redis.incr(KEY)) // nguyên tử: nhiều instance cùng cộng không mất lượt
  const st = useStorage('data') // chạy trên máy (chỉ để thử): hai lượt cùng lúc có thể mất một, chấp nhận
  await st.setItem(KEY, Number(await st.getItem(KEY) ?? 0) + 1)
  cache = undefined
}

// Số tài khoản: Redis SET stat:players (SADD khi tạo tài khoản, SCARD để đếm) nên không phải quét cả kho.
// Lần đầu (chưa có cờ stat:players:init) thì quét kho một lần để nạp các tài khoản có từ trước; cờ riêng chứ không dựa vào
// SET rỗng, vì tài khoản mới tạo trước lần đếm đầu đã làm SET khác rỗng. Chạy trên máy (kho file) thì đếm thẳng.
// Mỗi lần làm mới chỉ 2 lệnh (SCARD + GET), giữ 20 giây; trang hỏi lại mỗi 30 giây. Gói miễn phí 500.000 lệnh/tháng.
const PLAYERS = 'stat:players', INIT = 'stat:players:init'
let seeded = false // instance này đã thấy cờ init
let cache: { t: number; v: { players: number; visitors: number } } | undefined

export async function addPlayer(uid: string) {
  if (redis) await redis.sadd(PLAYERS, uid)
  cache = undefined
}

async function countPlayers() {
  const st = useStorage('data')
  if (!redis) return (await st.getKeys('users')).length
  if (!seeded && !(await redis.exists(INIT))) {
    const uids = (await st.getKeys('users')).map(k => k.slice('users:'.length))
    if (uids.length) await redis.sadd(PLAYERS, uids[0]!, ...uids.slice(1))
    await redis.set(INIT, 1)
  }
  seeded = true
  return redis.scard(PLAYERS)
}

export async function siteStats() {
  if (cache && Date.now() - cache.t < 20_000) return cache.v
  const [players, seen] = await Promise.all([countPlayers(), useStorage('data').getItem(KEY)])
  // ai có tài khoản thì đã từng vào trang; bộ đếm lượt ghé có sau tài khoản nên lấy số lớn hơn
  const v = { players, visitors: Math.max(players, Number(seen) || 0) }
  cache = { t: Date.now(), v }
  return v
}
