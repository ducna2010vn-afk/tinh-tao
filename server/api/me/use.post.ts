import { useItem } from '../../../app/utils/reward'

export default defineEventHandler(async event => {
  localLimit(event, 'use', 30, 60_000)
  const a = await sessionAccount(event)
  if (!a) throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
  const u = a.u
  const what = (await readBody(event).catch(() => null))?.what
  if (!['x2', 'x3', 'freeze'].includes(what)) throw createError({ statusCode: 400, message: 'Vật phẩm không hợp lệ' })
  const p = progressOf(u)
  const err = useItem(p, what, Date.now())
  if (err) throw createError({ statusCode: 409, message: err })
  u.progress = p
  await saveUser(u)
  await addXp(u.uid, shownName(u.name, a.prefs.settings?.shortName), p)
  return { progress: p }
})
