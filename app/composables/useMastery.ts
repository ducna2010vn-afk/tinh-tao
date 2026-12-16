import { BKT, masteryOf, tacticOf, isDecision } from '~/utils/bkt.js'
const decisionsOf = (events: any[]) => events
  .filter(isDecision)
  .map(e => ({ tactic: tacticOf(e.cat, e.kind), correct: e.correct as boolean, scam: e.scam }))

const PKEY = 'tinhtao:bkt'
const params = ref<typeof BKT>(BKT)
try { const saved = JSON.parse(localStorage.getItem(PKEY) || 'null'); if (saved?.L0) params.value = { ...BKT, ...saved } } catch {  }
$fetch<typeof BKT>('/api/bkt').then(p => { if (p?.L0) { params.value = { ...BKT, ...p }; localStorage.setItem(PKEY, JSON.stringify(p)) } }).catch(() => {})
export const bktParams = () => params.value

export function currentMastery() {
  const { state } = useStore()
  return masteryOf(decisionsOf(state.value.events), params.value)
}
