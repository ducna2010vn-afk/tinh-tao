import { readFileSync } from 'node:fs'

const [a, b] = process.argv.slice(2)
if (!a || !b) { console.error('Dùng: node scripts/so-tien-do.mjs <trước.json> <sau.json>'); process.exit(2) }
const before = new Map(JSON.parse(readFileSync(a, 'utf8')).map(r => [r.uid, r]))
const after = JSON.parse(readFileSync(b, 'utf8'))
let same = 0, played = 0
const bad = []
for (const r of after) {
  const o = before.get(r.uid)
  if (!o) continue
  if (o.h === r.h) same++
  else if (r.lastDay !== o.lastDay || r.xp > o.xp) played++
  else bad.push(r.uid)
}
const total = same + played + bad.length
console.log(`khớp ${same + played}/${total} (giữ nguyên ${same}, vừa chơi thêm ${played})`)
if (bad.length) { console.log('lệch mà không chơi thêm:', bad.join(', ')); process.exit(1) }
