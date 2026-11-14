// Thực nghiệm mô phỏng chính thức và phân tích độ nhạy (đề cương, kế hoạch bước 8). Chạy: node scripts/mo-phong.mjs [số người học ảo]
// Ghi docs/mo-phong/ket-qua.csv (một dòng mỗi kịch bản × cách chọn) và in bảng tóm tắt.
import fs from 'node:fs'
import { simulate, sensitivity, POLICY_LABEL } from '../app/utils/simulate.js'

const n = Number(process.argv[2]) || 2000
const COLS = [['toTrueMean', 'Số câu TB tới khi nắm đủ 5 nhóm (thật)'], ['toTrueMedian', 'Trung vị số câu tới khi nắm đủ'], ['toEstMean', 'Số câu TB tới khi BKT báo thành thạo'],
  ['knownAtBudget', 'Tỉ lệ nhóm đã nắm sau 30 câu'], ['dAtBudget', "d' bài kiểm tra sau 30 câu"], ['cAtBudget', 'c sau 30 câu'], ['faAtBudget', 'F (nghi nhầm) sau 30 câu']]
const rows = sensitivity({ n }).flatMap(s => Object.entries(s.res).map(([p, v]) => [s.t, POLICY_LABEL[p], ...COLS.map(([k]) => v[k].toFixed(3))]))
fs.mkdirSync(new URL('../docs/mo-phong/', import.meta.url), { recursive: true })
const csv = '﻿' + [['Kịch bản', 'Cách chọn', ...COLS.map(c => c[1])], ...rows].map(r => r.map(x => /[",]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x).join(',')).join('\n')
fs.writeFileSync(new URL('../docs/mo-phong/ket-qua.csv', import.meta.url), csv)

const base = simulate({ n })
console.log(`Mô phỏng ${n} người học ảo, ngân sách 30 câu luyện:`)
for (const [p, v] of Object.entries(base)) console.log(`  ${POLICY_LABEL[p].padEnd(16)} tới khi nắm đủ: ${v.toTrueMean.toFixed(1)} câu (trung vị ${v.toTrueMedian}) · đã nắm sau 30 câu: ${(v.knownAtBudget * 100).toFixed(0)}% · d′ ${v.dAtBudget.toFixed(2)} · F ${(v.faAtBudget * 100).toFixed(0)}%`)
console.log(`Đã ghi docs/mo-phong/ket-qua.csv (${rows.length} dòng, ${rows.length / 3} kịch bản).`)
