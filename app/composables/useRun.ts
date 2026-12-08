// Một lượt chơi qua máy chủ (cả tài khoản lẫn khách): máy chủ giữ đáp án, trình duyệt chỉ nhận câu đã giấu đáp án,
// gửi từng câu trả lời để máy chủ chấm rồi nhận lời giải. Kho câu hỏi không có trong mã trình duyệt.
// Đang trong thực nghiệm: vẫn chơi qua máy chủ nhưng không nhận thưởng (không có hệ thống level).
import { useItem as applyItem, PROGRESS_KEYS, type ItemKind, type Progress, type Result } from '~/utils/reward'
import type { Item } from '~/utils/course'

export type RunStart = { id: string; items: Item[]; tactics?: number[]; boss?: boolean; pirate?: number }
export type PirateEnd = { won: boolean; sign: string; safe: string }
export type Graded = { correct: boolean; note?: string; item: Item; next: Item[] }

export function useRun() {
  const { state } = useStore()
  const { user } = useAccount()
  const take = (p: Progress) => { for (const k of PROGRESS_KEYS) (state.value as any)[k] = (p as any)[k] }

  // Gửi tới máy chủ; mất mạng thì thử lại 2 lần. Lỗi do máy chủ từ chối thì báo nguyên lời của máy chủ.
  async function post<T>(url: string, body: object): Promise<T> {
    for (let i = 0; ; i++) {
      try { return await $fetch<T>(url, { method: 'POST', body, timeout: 12_000 }) } catch (e: any) { // treo quá 12 giây: coi như mất mạng, thử lại
        const code = e?.statusCode ?? e?.response?.status
        // 429: máy chủ bảo chờ (trả lời nhanh bất thường, giới hạn tần suất). Chưa ghi gì nên chờ rồi gửi lại, không làm phiền người chơi.
        if (code === 429 && i < 4) { await new Promise(ok => setTimeout(ok, 1600)); continue }
        if ((code && code !== 429) || i >= 2) throw Object.assign(new Error(code ? e?.data?.message ?? 'Máy chủ từ chối' : 'Mất kết nối với máy chủ'), { code })
        await new Promise(ok => setTimeout(ok, 1200 * (i + 1)))
      }
    }
  }

  const start = (mode: string, lesson?: string, from?: string) => {
    const s = state.value
    return post<RunStart>('/api/run', { mode, lesson, from, guest: user.value ? undefined : { did: s.did, wrong: s.wrong, age: s.profile?.age, player: s.player } })
  }
  // n: số câu đã chấm trước câu này; have: số câu đang có (để máy chủ trả lại đúng kết quả nếu phải gửi lại).
  const answer = (id: string, ri: number, detail: any, h: boolean, n: number, have: number) => post<Graded>('/api/run/answer', { id, ri, detail, h, n, have })
  const step = (id: string, ri: number, st: number, choice: number, k: number, h: boolean, n: number, have: number) =>
    post<{ choice: any; final?: { correct: boolean; item: Item }; next?: Item[] }>('/api/run/step', { id, ri, step: st, choice, k, h, n, have })
  const next = (id: string, tactic: number, have: number) => post<{ item: Item }>('/api/run/next', { id, tactic, have })
  // Hải tặc: lỗi gì cũng trả null (bỏ lượt, không báo người chơi). 204 = không sinh được.
  const pirate = (id: string, tactic?: number) => $fetch<{ item: Item; genMs?: number } | null>('/api/run/pirate', { method: 'POST', body: { id, tactic }, timeout: 14_000 }).catch(() => null)
  const pirateStep = (id: string, st: number, choice: number, k: number, timeout = false) => post<{ choice: any; final?: PirateEnd }>('/api/run/pirate-step', { id, step: st, choice, k, timeout })

  // Kết thúc: máy chủ tính thưởng từ các câu đã chấm. Khách gửi kèm tiến độ trên máy để nhận lại bản đã cộng thưởng.
  async function end(id: string, win?: boolean): Promise<Result | null> {
    const s = state.value as any
    const r = await post<{ progress: Progress; result: Result }>('/api/run/end', {
      id, win, ...(user.value ? {} : { player: s.player, progress: Object.fromEntries(PROGRESS_KEYS.map(k => [k, s[k]])) }),
    }).catch(async (e: any) => {
      // Lần gửi trước đã lưu mà mất phản hồi: lấy tiến độ mới về là đủ.
      if (e.code === 409 && user.value) { const r = await $fetch<{ progress: Progress }>('/api/me/progress').catch(() => null); if (r?.progress) { take(r.progress); return null } }
      throw e
    })
    if (!r) return null
    take(r.progress)
    return r.result
  }

  async function use(what: ItemKind) {
    if (!user.value) { const err = applyItem(state.value, what, Date.now()); if (err) throw new Error(err); return }
    const r = await $fetch<{ progress: Progress }>('/api/me/use', { method: 'POST', body: { what } }).catch((e: any) => { throw new Error(e?.data?.message ?? 'Chưa dùng được, thử lại nhé') })
    take(r.progress)
  }
  return { start, answer, step, next, end, use, pirate, pirateStep }
}
