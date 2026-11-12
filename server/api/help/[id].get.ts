import { getHelp } from '../../utils/help'
export default defineEventHandler(async event => {
  localLimit(event, 'help-read', 60, 60_000)
  const h = await getHelp(getRouterParam(event, 'id') ?? '')
  if (!h) throw createError({ statusCode: 404, message: 'Link đã hết hạn hoặc không đúng' })
  const { t, ...pub } = h
  return pub
})
