import { FILMS } from '../../../app/data/phim/index.ts'
import { featuresFor } from '../../utils/features.ts'

export default defineEventHandler(async event => {
  localLimit(event, 'phim', 120, 60_000)
  const id = getRouterParam(event, 'id') ?? ''
  const film = Object.hasOwn(FILMS, id) ? FILMS[id] : undefined
  if (!film) throw createError({ statusCode: 404, statusMessage: 'Không có phim này' })
  const acc = await sessionAccount(event)
  const f = featuresFor(acc?.ts ?? null)
  if (!f.phim || (film.chapter >= 7 && !f.nhi)) throw createError({ statusCode: 403, statusMessage: 'Chưa mở' })
  setHeader(event, 'Cache-Control', 'private, max-age=300')
  return { ...film, lang: 'vi' }
})
