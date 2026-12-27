import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ROOT, trich, dung, loi } from '../scripts/i18n-chuoi.mjs'
import { hasVi, lookup } from '../app/utils/i18n.ts'
import { bodyRegions } from '../app/utils/grade.ts'
import { MSG, CALL } from '../app/utils/templates.js'
import { buildPractice, allItems } from '../app/utils/lessons.ts'
import { CHAPTERS, courseOf } from '../app/utils/course.ts'

const read = (f: string) => JSON.parse(readFileSync(`${ROOT}app/locales/${f}.json`, 'utf8'))
const own = read('en.tay'), en = read('en')
const few = (xs: string[]) => `${xs.length} chỗ:\n${[...new Map(xs.map(x => [x.split(/:|=>/)[0] + x.length % 3, x])).values()].slice(0, 40).join("\n")}`
// chữ Việt gõ không dấu (tin SMS) lọt vào bản tiếng Anh
const BARE = /\b(khong|duoc|quy khach|tai khoan|chuyen khoan|vui long|ngan hang|cua ban|de nhan|cong an|anh oi|cam on)\b/i

test('mọi chuỗi có bản tiếng Anh, đủ {#}, đủ vùng, không còn chữ Việt', () => {
  const bad = [...trich().chuoi.values()].flatMap(e => { const l = loi(e, own[e.k]); return l ? [`${l}: ${e.where}: ${e.src}`] : [] })
  assert.equal(bad.length, 0, few(bad))
  const vi = Object.entries(own as Record<string, string>).filter(([, v]) => hasVi(v) || BARE.test(v)).map(([k, v]) => `${k} => ${v}`)
  assert.equal(vi.length, 0, few(vi))
  assert.deepEqual(en, dung(own), 'en.json cũ: chạy node scripts/i18n.mjs')
})

test('mọi câu hỏi, kể cả câu sinh từ mẫu, hiện trọn tiếng Anh', () => {
  const bad = new Set<string>()
  const HIDE = new Set(['id', 'key', 'kind', 'num', 'avatar', 'src', 'tactic', 'type', 'img', 'scene', 'icon', 'code', 'aud', 'start', 'end', 'via', 'cues', 'decoys', 'marks'])
  const say = (s: string, id: string) => {
    if (!/\p{L}{2}/u.test(s)) return
    const out = lookup(s, en)
    if (out == null ? hasVi(s) || BARE.test(s) : hasVi(out) || BARE.test(out)) bad.add(`${id}: ${s} => ${out}`)
  }
  const see = (v: any, id: string, k = ''): void => {
    if (typeof v === 'string') { if (!HIDE.has(k)) say(v, id) } else if (Array.isArray(v)) v.forEach(x => see(x, id, k))
    else if (v && typeof v === 'object') for (const [kk, vv] of Object.entries(v)) { if (!HIDE.has(kk)) see(vv, id, kk); else if (kk === 'cues' || kk === 'decoys') (vv as any[] ?? []).forEach(c => c.why && say(c.why, id)) }
  }
  const mau = [...MSG, ...CALL].map((t: any) => t.id), kho = allItems().map(r => r.item).filter(id => !mau.includes(id))
  const xem = (id: string, seed: number) => {
    for (const it of buildPractice([id], seed)) {
      see(it, id)
      if (!it.message) continue
      const n = bodyRegions(it.message, [...(it.cues ?? []), ...(it.decoys ?? [])]).length, parts = lookup('‖' + it.message, en)?.split('‖').length
      if (n > 1 && parts !== n) bad.add(`${id}: tin ${n} vùng, bản dịch ${parts}: ${it.message}`)
    }
  }
  for (const id of kho) xem(id, 1)
  for (const id of mau) for (let seed = 1; seed <= 150; seed++) xem(id, seed)
  assert.equal(bad.size, 0, few([...bad]))
})

test('chữ ghép lúc chạy trong hộp bài và trật tự tên cơ quan', () => {
  const thieu: string[] = []
  for (const c of CHAPTERS) for (const cv of [undefined, 1, 2]) for (const k of Object.values(courseOf(cv as any).kinds)) { const s = `${k.name}: ${c.sub}`, o = lookup(s, en); if (o == null || hasVi(o)) thieu.push(s) }
  assert.deepEqual(thieu, [])
  // "People's Court of 9 district", "District Tan Lap Police", "Mr./Ms. is": trật tự và cách xưng kiểu Việt
  const NGUOC = /\b(of|at|in) (\{#\d?\}|\d+) (district|ward|region|area|province|city|commune)\b|\b(District|Ward|Province|City|Commune) (\{#\d?\}|\p{Lu}\p{Ll}+ \p{Lu}\p{Ll}+) (Police|Court|People)|\bMr\.\/Ms\.(?! \p{Lu}|\s*\{)/u
  assert.deepEqual(Object.entries(own as Record<string, string>).filter(([, v]) => NGUOC.test(v)).map(([k, v]) => `${k} => ${v}`), [])
  assert.equal(lookup('Công an quận Tân Lập', en), 'Tan Lap District Police')
})
