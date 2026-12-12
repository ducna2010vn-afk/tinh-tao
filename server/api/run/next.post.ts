import { redact } from '../../../app/utils/grade'
export default defineEventHandler(async event => {
  localLimit(event, 'run-next', 600, 60_000)
  const b = await readBody(event).catch(() => null)
  const run = await getRun(b?.id)
  if (!run || run.mode !== 'thich-ung') throw createError({ statusCode: 409, message: 'Lượt chơi không còn hiệu lực' })
  if (run.uid && (await sessionUid(event)) !== run.uid) throw createError({ statusCode: 403, message: 'Không phải lượt của bạn' })
  const have = Number(b?.have)
  if (Number.isInteger(have) && have < run.items.length) return { item: redact(run.items[have]!, have) }
  const it = nextAdaptive(run, Number(b?.tactic))
  if (typeof it === 'string') throw createError({ statusCode: 409, message: it })
  await saveRun(run)
  return { item: redact(it, run.items.length - 1) }
})
