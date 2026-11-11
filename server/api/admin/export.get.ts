// Xuất toàn bộ nhật ký dạng CSV "dài" (mỗi quyết định một dòng) để phân tích bằng R hoặc Python.
const COLS = ['recv', 'player', 'age', 't', 'type', 'mode', 'lesson', 'item', 'kind', 'scam', 'chapter', 'diff', 'correct', 'rtMs', 'seed', 'advice', 'detail']
const cell = (v: unknown) => { const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
export default defineEventHandler(async event => {
  await requireAdmin(event)
  const rows = await readEvents()
  setHeader(event, 'Content-Type', 'text/csv; charset=utf-8')
  setHeader(event, 'Content-Disposition', `attachment; filename="tinh-tao-${new Date().toISOString().slice(0, 10)}.csv"`)
  return '﻿' + [COLS.join(','), ...rows.map(r => COLS.map(c => cell(r[c])).join(','))].join('\n')
})
