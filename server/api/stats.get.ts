export default defineEventHandler(event => {
  localLimit(event, 'stats', 300, 60_000)
  setHeader(event, 'Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600')
  return siteStats()
})
