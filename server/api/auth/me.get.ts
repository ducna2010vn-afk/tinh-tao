export default defineEventHandler(async event => {
  localLimit(event, 'me', 120, 60_000)
  const u = await sessionUser(event)
  return { user: u ? publicUser(u) : null }
})
