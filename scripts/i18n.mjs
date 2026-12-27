// Bản dịch nguồn: app/locales/en.tay.json. Lệnh này dựng en.json (bản web tải) và báo chuỗi thiếu.
//   node scripts/i18n.mjs          dựng en.json
//   node scripts/i18n.mjs --kiem   chỉ kiểm, thiếu thì thoát 1
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, trich, dung, loi } from './i18n-chuoi.mjs'

const own = JSON.parse(readFileSync(join(ROOT, 'app/locales/en.tay.json'), 'utf8')), { chuoi } = trich()
const bad = [...chuoi.values()].map(e => [e, loi(e, own[e.k])]).filter(([, l]) => l)
for (const [e, l] of bad.slice(0, 40)) console.log(`${l}: ${e.where}: ${e.src.slice(0, 120)}`)
const full = JSON.stringify(dung(own)), out = join(ROOT, 'app/locales/en.json')
let old = true
if (process.argv.includes('--kiem')) old = readFileSync(out, 'utf8') === full; else writeFileSync(out, full)
if (!old) console.log('en.json cũ hơn en.tay.json: chạy node scripts/i18n.mjs')
console.log(`chuỗi ${chuoi.size}, đã dịch ${chuoi.size - bad.length}, sót hoặc hỏng ${bad.length}`)
process.exit(bad.length || !old ? 1 : 0)
