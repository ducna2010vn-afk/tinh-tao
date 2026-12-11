// Chi tiết một tài khoản: toàn bộ câu trả lời, đáp án chuẩn, chấm từng câu, số liệu chơi hai tuần.
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const uid = getRouterParam(event, 'uid') ?? ''
  const u = /^[\w-]{1,80}$/.test(uid) ? await getUser(uid) : null
  if (!u) throw createError({ statusCode: 404, message: 'Không có tài khoản này' })
  const [prefs, pre, mid, post] = await Promise.all([getPrefs(uid), getTest('pre', uid), getTest('mid', uid), getTest('post', uid)])
  const research = inResearch(prefs.profile)
  const play = pre && research ? playStats(eventsByUid(await readEvents()).get(uid) ?? [], pre) : null
  return { user: { ...publicUser(u), created: u.created }, research, pre, mid, post, play }
})
