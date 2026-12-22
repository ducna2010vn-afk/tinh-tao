export default defineEventHandler(async event => {
  localLimit(event, 'dem', 20, 60_000)
  const b = await readBody(event).catch(() => null)
  const acc = await sessionAccount(event)
  await countDem(b?.k, inExperiment(acc?.ts ?? null))
  return { ok: true }
})
