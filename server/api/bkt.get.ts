export default defineEventHandler(async event => {
  localLimit(event, 'bkt', 60, 60_000)
  const p = await getBktParams()
  setHeader(event, 'Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600')
  return { L0: p.L0, T: p.T, S: p.S, G: p.G, mastered: p.mastered, fitted: p.fitted, at: p.at }
})
