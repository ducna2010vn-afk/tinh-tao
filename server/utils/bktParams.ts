import { BKT, fitBkt, bktSequences, isDecision } from '../../app/utils/bkt.js'
const KEY = 'bkt-params'
const MAX_AGE = 24 * 3600_000
export type BktParams = typeof BKT & { fitted: boolean; answers: number; seqs: number; ll?: number; llDefault?: number; at: string }

export async function refitBkt(all?: any[]): Promise<BktParams> {
  const rows = (all ?? await readEvents()).filter(isDecision)
  const p = { ...fitBkt(bktSequences(rows)), at: new Date().toISOString() } as BktParams
  await useStorage('data').setItem(KEY, p)
  return p
}
let running: Promise<BktParams> | null = null
export async function getBktParams(): Promise<BktParams> {
  const p = await useStorage('data').getItem<BktParams>(KEY)
  if (p && Date.now() - new Date(p.at).getTime() < MAX_AGE) return p
  running ??= refitBkt().finally(() => (running = null))
  return running
}
