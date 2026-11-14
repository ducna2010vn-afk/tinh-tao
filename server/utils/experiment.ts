// Thực nghiệm trên người (đề cương pha 2): buổi thực nghiệm, mã tham gia, chia nhóm ngẫu nhiên, ghi các lần đo đã xong.
// Mã do trang /admin/buoi tạo ngẫu nhiên cho từng buổi; máy chủ chỉ nhận mã đã tạo, nên không ai đoán hay bịa mã để làm thay.
// Mã không chứa tên, nên một người đổi máy vẫn giữ đúng nhóm và tiến độ.
export type ExpGroup = 'game' | 'doc'
export type ExpRecord = { group: ExpGroup; joined: string; session?: string; pre?: string; post1?: string; post2?: string; interMs?: number }
export type ExpSession = { id: string; name: string; created: string; codes: string[] }
export const EXP_PHASES = ['pre', 'post1', 'post2'] as const
export const GAP_DAYS = 13 // đo lại sau khoảng hai tuần (khớp trang /thuc-nghiem)
// Lần đo này đã được làm chưa: đúng thứ tự, và bài đo cuối chỉ mở sau GAP_DAYS ngày kể từ bài đo ngay sau.
export function phaseReady(r: ExpRecord, phase: (typeof EXP_PHASES)[number], now = Date.now()) {
  if (phase === 'pre') return true
  if (phase === 'post1') return !!r.pre
  return !!r.post1 && now >= new Date(r.post1).getTime() + GAP_DAYS * 864e5
}
export const normCode = (v: unknown) => typeof v === 'string' && /^[A-Za-z0-9_-]{3,24}$/.test(v.trim()) ? v.trim().toUpperCase() : null
const st = () => useStorage('data')
export const getExp = (code: string) => st().getItem<ExpRecord>(`exp:${code}`)
export const setExp = (code: string, r: ExpRecord) => st().setItem(`exp:${code}`, r)
export const codeSession = (code: string) => st().getItem<string>(`exp-code:${code}`) // mã đã được phát thuộc buổi nào

// Mã ngẫu nhiên dạng TN-7KQ4M: bỏ các ký tự dễ nhầm (0/O, 1/I/L); 31^5 ≈ 28 triệu khả năng, cộng giới hạn nhập sai ở join.
const ALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const randCode = () => 'TN-' + Array.from(crypto.getRandomValues(new Uint32Array(5)), x => ALPHA[x % ALPHA.length]).join('')
export async function addCodes(session: ExpSession, n: number) {
  const made: string[] = []
  while (made.length < n) {
    const c = randCode()
    if (made.includes(c) || await codeSession(c)) continue
    made.push(c)
    await st().setItem(`exp-code:${c}`, session.id)
  }
  session.codes.push(...made)
  await st().setItem(`exp-session:${session.id}`, session)
  return made
}
export const getSession = (id: string) => st().getItem<ExpSession>(`exp-session:${id}`)
export async function allSessions(): Promise<ExpSession[]> {
  const keys = await st().getKeys('exp-session')
  return (await st().getItems(keys)).map(r => r.value as ExpSession).filter(Boolean).sort((a, b) => b.created.localeCompare(a.created))
}

// Ngẫu nhiên theo khối 4 trong từng buổi (2 trò chơi, 2 đọc tài liệu, thứ tự xáo): hai nhóm của mỗi lớp luôn gần bằng nhau.
// shortcut: hai người vào cùng lúc có thể lấy cùng một ô trong khối; lệch tối đa vài người, chấp nhận với cỡ mẫu 60–100.
export async function assignGroup(session = ''): Promise<ExpGroup> {
  const key = `exp-block:${session || 'chung'}`
  let block = (await st().getItem<ExpGroup[]>(key)) ?? []
  if (!block.length) {
    block = ['game', 'game', 'doc', 'doc']
    for (let i = block.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [block[i], block[j]] = [block[j]!, block[i]!] }
  }
  const g = block.shift()!
  await st().setItem(key, block)
  return g
}
// Đọc nhiều bản ghi một lượt (Redis MGET theo lô 100) thay vì từng khóa một.
export async function expRecords(codes?: string[]): Promise<Record<string, ExpRecord>> {
  const keys = codes ? codes.map(c => `exp:${c}`) : (await st().getKeys('exp')).filter(k => k.startsWith('exp:'))
  const out: Record<string, ExpRecord> = {}
  for (let i = 0; i < keys.length; i += 100)
    for (const r of await st().getItems(keys.slice(i, i + 100))) if (r.value) out[r.key.replace(/^exp:/, '')] = r.value as ExpRecord
  return out
}
export const allExp = () => expRecords()

// Cộng dồn thời gian can thiệp (chơi game hoặc đọc tài liệu) vào bản ghi của mã, để đổi máy vẫn tính đủ.
export async function addInterMs(byCode: Record<string, { game: number; doc: number }>) {
  for (const [code, ms] of Object.entries(byCode)) {
    const r = await getExp(code)
    if (!r || !r.pre || r.post1 || !ms[r.group]) continue // chỉ tính khoảng giữa đo trước và đo ngay sau, đúng hoạt động của nhóm
    r.interMs = (r.interMs ?? 0) + ms[r.group]
    await setExp(code, r)
  }
}
