// Sinh N tình huống hải tặc qua Gemini + toàn bộ bộ kiểm, ghi docs/mo-phong/hai-tac-mau.md để người duyệt đọc (SC-006).
// Chạy bản dev có khoá Gemini và PIRATE_FORCE=1 (xem quickstart), rồi: node scripts/pirate-sample.mjs 30. Gọi /api/run/pirate-sample (chỉ dev) để dùng đúng prompt và bộ kiểm của máy chủ.
import { writeFileSync, mkdirSync } from 'node:fs'
const n = Number(process.argv[2] ?? 30), base = process.env.BASE ?? 'http://localhost:3000'
const rows = []
for (let i = 0; i < n; i++) {
  const tactic = (i % 6) + 1, age = ['<13', '13-17', '18-59', '60+'][i % 4]
  const r = await fetch(`${base}/api/run/pirate-sample`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ tactic, age }) }).then(r => r.json()).catch(e => ({ why: String(e) }))
  rows.push({ i, tactic, age, ...r })
  process.stdout.write(r.sc ? '.' : 'x')
}
const ok = rows.filter(r => r.sc)
let md = `# Mẫu tình huống hải tặc (${new Date().toISOString().slice(0, 10)})\n\nQua kiểm: ${ok.length}/${n}. Bị loại: ${rows.filter(r => !r.sc).map(r => r.why).join('; ') || 'không'}.\n\nĐọc từng mẫu: có nội dung không hợp trẻ em không, có tên thật không, nhìn riêng các lựa chọn có đoán được đáp án không (đánh dấu ở cột cuối).\n`
for (const r of ok) {
  md += `\n## ${r.i + 1}. Nhóm ${r.tactic}, tuổi ${r.age}: ${r.sc.sender} (${r.ms} ms)\n\n${r.sc.intro}\n`
  r.sc.steps.forEach((s, k) => { md += `\n**Bước ${k + 1}** (${s.via}): ${s.say}\n\n` + s.choices.map(c => `- ${c.good === true ? '✅' : c.good === false ? '❌' : '➡️'} ${c.t}: ${c.fb}`).join('\n') + '\n' })
  md += `\nDấu hiệu: ${r.sc.sign} · Nên làm: ${r.sc.safe}\n\nĐoán được chỉ nhờ cách viết lựa chọn? [ ]\n`
}
mkdirSync(new URL('../docs/mo-phong/', import.meta.url), { recursive: true })
writeFileSync(new URL('../docs/mo-phong/hai-tac-mau.md', import.meta.url), md)
console.log(`\nĐã ghi docs/mo-phong/hai-tac-mau.md (${ok.length}/${n} qua kiểm).`)
