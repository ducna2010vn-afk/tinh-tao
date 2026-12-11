import { DATASETS, toCsv, toXlsx } from '../../utils/datasets.js' // import tay: Nitro không tự gắn DATASETS (bản build để thành biến toàn cục)
import { writeSav } from '../../utils/sav.js'
// Xuất dữ liệu: ?dang=quyet-dinh|nguoi-choi|cau-hoi|ma-tran|pre-test &dinh-dang=csv|sav|xlsx (sav = SPSS, mở thẳng bằng SPSS 27).
// Lọc thêm (dùng cho pre-test): &nhom=TT|TX|NT|AWA|DET|RES|PRE|KT|choi giữ cột cùng tiền tố mã biến; &uid=… chỉ một tài khoản.
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const q = getQuery(event)
  const name = String(q.dang ?? 'quyet-dinh'), fmt = ['sav', 'xlsx'].includes(q['dinh-dang'] as string) ? q['dinh-dang'] as string : 'csv'
  const ds = (DATASETS as Record<string, any>)[name]
  if (!ds) throw createError({ statusCode: 400, message: 'Bộ dữ liệu không có' })
  const [all, tests] = await Promise.all([readEvents(), name === 'pre-test' ? loadTests() : null])
  let data = ds.build(all, { tests, bkt: await getBktParams() })
  const nhom = typeof q.nhom === 'string' && /^[A-Za-z]{2,5}$/.test(q.nhom) ? q.nhom : ''
  const uid = typeof q.uid === 'string' && /^[\w-]{1,80}$/.test(q.uid) ? q.uid : ''
  if (uid) { const i = data.vars.findIndex((v: any) => v.name === 'uid'); data = { ...data, rows: data.rows.filter((r: any[]) => r[i] === uid) } }
  if (nhom) {
    const keep = data.vars.map((v: any, i: number) => (i === 0 || v.name.startsWith(nhom) ? i : -1)).filter((i: number) => i >= 0) // cột đầu là mã người
    data = { vars: keep.map((i: number) => data.vars[i]), rows: data.rows.map((r: any[]) => keep.map((i: number) => r[i])) }
  }
  const file = `tinh-tao-${name}${nhom ? '-' + nhom : ''}${uid ? '-' + uid : ''}-${new Date().toISOString().slice(0, 10)}.${fmt}`
  setHeader(event, 'Content-Disposition', `attachment; filename="${file}"`)
  if (fmt === 'sav') { setHeader(event, 'Content-Type', 'application/x-spss-sav'); return writeSav(data.vars, data.rows, `CyberSafe - ${ds.title}`) }
  if (fmt === 'xlsx') { setHeader(event, 'Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); return toXlsx(data) }
  setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  return toCsv(data)
})
