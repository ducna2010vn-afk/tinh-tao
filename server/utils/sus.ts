import { susScore } from '../../app/data/sus.ts'
import { getMany } from './runs.ts'
export type SusRec = { player: string; answers: number[]; score: number; t: string; lang: string }
const st = () => useStorage('data')
export async function saveSus(player: string, answers: unknown, lang: string): Promise<SusRec | null> {
  const score = susScore(answers)
  if (await st().hasItem(`sus:${player}`)) return null
  const rec: SusRec = { player, answers: answers as number[], score, t: new Date().toISOString(), lang }
  await st().setItem(`sus:${player}`, rec)
  return rec
}
export async function loadSus(): Promise<SusRec[]> {
  const keys = (await st().getKeys('sus')).filter(k => k.startsWith('sus:')).sort()
  return (await getMany<SusRec>(keys)).filter((r): r is SusRec => !!r).sort((a, b) => a.t.localeCompare(b.t))
}
