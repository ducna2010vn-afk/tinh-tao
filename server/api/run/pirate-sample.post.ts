// Chỉ dev (PIRATE_FORCE=1): sinh một tình huống để scripts/pirate-sample.mjs gom mẫu cho người duyệt. Bản thật trả 404.
export default defineEventHandler(async event => {
  if (!import.meta.dev || process.env.PIRATE_FORCE !== '1') throw createError({ statusCode: 404 })
  const b = await readBody(event).catch(() => null)
  const t0 = Date.now(), { sc, why } = await generatePirate(Number(b?.tactic) || 2, b?.age, 20_000)
  return { sc, why, ms: Date.now() - t0 }
})
