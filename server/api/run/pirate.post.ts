import { redact } from '../../../app/utils/grade'

export default defineEventHandler(async event => {
  localLimit(event, 'pirate', 60, 60_000)
  const b = await readBody(event).catch(() => null)
  const run = await getRun(b?.id)
  if (!run?.pirate) throw createError({ statusCode: 409, message: 'Lượt này không có hải tặc' })
  const acc = run.uid ? await sessionAccount(event) : null
  if (run.uid && acc?.u.uid !== run.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
  if (acc && inExperiment(acc.ts)) throw createError({ statusCode: 403, message: 'Không áp dụng' })
  const pr = run.pirate
  if (pr.sc) return { item: redact(toItem(pr.sc), -1) }
  if (pr.failed || !(pr.at in run.last)) throw createError({ statusCode: 409, message: 'Chưa tới lúc' })
  if (!pirateForced()) {
    await rateLimit(event, 'pirate-day', 5, 86_400_000, 'Hết lượt', pr.who ?? run.uid ?? clientIp(event))
    await rateLimit(event, 'pirate-all', 500, 86_400_000, 'Hết lượt', 'all')
  }
  const tactic = pickTactic(b?.tactic, acc ? progressOf(acc.u).tac : undefined, run.lesson)
  const t0 = Date.now()
  const { sc, why } = await generatePirate(tactic, run.age, undefined, b?.lang === 'en')
  const fresh = await getRun(run.id)
  if (!fresh?.pirate) { setResponseStatus(event, 204); return null }
  if (!sc) {
    fresh.pirate.failed = true; await saveRun(fresh)
    console.warn('[hải tặc] bỏ lượt:', why, Date.now() - t0, 'ms')
    setResponseStatus(event, 204); return null
  }
  fresh.pirate.sc = sc; fresh.pirate.at2 = Date.now(); await saveRun(fresh)
  return { item: redact(toItem(sc), -1), genMs: Date.now() - t0 }
})
