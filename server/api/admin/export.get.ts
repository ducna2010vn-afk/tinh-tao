import { DATASETS, toCsv } from '../../utils/datasets.js'
import { writeSav } from '../../utils/sav.js'
// Xuất dữ liệu: ?dang=quyet-dinh|nguoi-choi|cau-hoi|ma-tran|thuc-nghiem|khao-sat &dinh-dang=csv|sav (sav = SPSS, mở thẳng bằng SPSS 27).
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const q = getQuery(event)
  const name = String(q.dang ?? 'quyet-dinh'), fmt = q['dinh-dang'] === 'sav' ? 'sav' : 'csv'
  const ds = (DATASETS as Record<string, any>)[name]
  if (!ds) throw createError({ statusCode: 400, message: 'Bộ dữ liệu không có' })
  const [all, exp, surveys] = await Promise.all([readEvents(), allExp(), readSurveys()])
  const data = ds.build(all, { exp, surveys, bkt: await getBktParams() })
  const file = `tinh-tao-${name}-${new Date().toISOString().slice(0, 10)}.${fmt}`
  setHeader(event, 'Content-Disposition', `attachment; filename="${file}"`)
  if (fmt === 'sav') { setHeader(event, 'Content-Type', 'application/x-spss-sav'); return writeSav(data.vars, data.rows, `CyberSafe - ${ds.title}`) }
  setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  return toCsv(data)
})
