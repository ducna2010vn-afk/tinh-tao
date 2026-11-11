import { getHelp } from '../../utils/help'
export default defineEventHandler(async event => {
  const h = await getHelp(getRouterParam(event, 'id') ?? '')
  if (!h) throw createError({ statusCode: 404, statusMessage: 'Link đã hết hạn hoặc không đúng' })
  const { t, ...pub } = h
  return pub
})
