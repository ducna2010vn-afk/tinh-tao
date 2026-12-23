import { allItems } from '../../app/utils/lessons.ts'
import { tacticOf, channelOf } from '../../app/utils/bkt.js'
import { today } from '../../app/utils/reward.ts'
import { kv } from './guard.ts'
import { fixNotify } from './notify-fix.ts'
export async function appendEvents(rows: object[]) {
  if (kv) return void (await kv.rpush(`ev:${today(Date.now())}`, ...rows))
  await useStorage('data').setItem(`events:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, rows)
}
export async function readEvents(): Promise<any[]> {
  const st = useStorage('data')
  const old = (await getMany((await st.getKeys('events')).sort(), 100)).flatMap(v => Array.isArray(v) ? v : [])
  const days = kv ? (await st.getKeys('ev')).sort() : []
  const fresh: any[] = []
  for (const k of days) for (let i = 0; ; i += 1000) {
    const part = await kv!.lrange<any>(k, i, i + 999)
    fresh.push(...part)
    if (part.length < 1000) break
  }
  return fixNotify([...old, ...fresh])
    .map(r => (r.kind === 'hotspot' && r.scam == null ? { ...r, scam: true } : r))
    .map(enrich)
}
let BANK: Map<string, { cat?: string; channel?: string }> | undefined
function enrich(r: any) {
  if (!r.item) return r
  BANK ??= new Map(allItems().map(i => [i.item, i]))
  const b = BANK.get(r.item)
  const cat = r.cat ?? b?.cat, channel = r.channel ?? b?.channel
  return { ...r, cat, channel, tactic: tacticOf(cat, r.kind), channelName: channelOf({ ...r, channel }) }
}
export const adminSession = (event: any) => useSession<{ admin?: boolean }>(event, { password: useRuntimeConfig().sessionPassword, name: 'tt-admin', maxAge: 60 * 60 * 8, cookie: { httpOnly: true, sameSite: 'strict', secure: !import.meta.dev, path: '/' } })
export async function requireAdmin(event: any) {
  const s = await adminSession(event)
  if (!s.data.admin) throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
}
