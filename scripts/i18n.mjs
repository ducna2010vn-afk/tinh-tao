import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parse } from '@vue/compiler-sfc'
import { keyOf } from '../app/utils/i18n.ts'
import { bodyRegions } from '../app/utils/grade.ts'
import { gtx } from '../server/utils/gtx.ts'

const ROOT = new URL('..', import.meta.url).pathname
const OUT = join(ROOT, 'app/locales/en.json')
const OWN = join(ROOT, 'app/locales/en.tay.json')
const MTF = join(ROOT, '.cache/i18n-mt.json')
const VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i
const SKIP_FILE = /Admin|admin|pre-test|xem-hoat-anh|pretest|kt-mid|analysis|sav\.|datasets|bench/
const args = process.argv.slice(2)
const has = f => args.includes(f)

const walk = (d, ext) => readdirSync(d).flatMap(f => {
  const p = join(d, f)
  return statSync(p).isDirectory() ? walk(p, ext) : ext.test(f) ? [p] : []
})
const ui = new Set(), bank = new Set()
const add = (set, s) => {
  if (typeof s !== 'string') return
  const k = keyOf(s)
  if (k.length < 2 || k.length > 1500 || !/\p{L}/u.test(k) || /^[\w.-]+$/.test(k) && !VI.test(k)) return
  set.add(k)
}
const literals = (src, set) => {
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) {
    const s = (m[1] ?? m[2] ?? m[3] ?? '').replace(/\$\{[^}]*\}/g, '{#}').replace(/\\n/g, '\n').replace(/\\(.)/g, '$1')
    if (VI.test(s)) add(set, s)
  }
}
function template(node, set) {
  const kids = node.children ?? []
  if (kids.some(c => c.type === 2) && kids.some(c => c.type === 5) && kids.every(c => c.type === 2 || c.type === 5 || c.type === 3)) {
    add(set, kids.map(c => (c.type === 2 ? c.content : c.type === 5 ? '{#}' : '')).join(''))
  }
  for (const c of kids) {
    if (c.type === 2 && VI.test(c.content)) add(set, c.content)
    if (c.type === 5) literals(c.content.loc?.source ?? '', set)
    if (c.type === 1) {
      for (const p of c.props ?? []) {
        if (p.type === 6 && p.value && VI.test(p.value.content)) add(set, p.value.content)
        if (p.type === 7 && p.exp) literals(p.exp.loc?.source ?? '', set)
      }
    }
    template(c, set)
  }
}

for (const f of walk(join(ROOT, 'app'), /\.vue$/)) {
  if (SKIP_FILE.test(f)) continue
  const { descriptor } = parse(readFileSync(f, 'utf8'))
  if (descriptor.template) template(descriptor.template.ast, ui)
  literals(descriptor.scriptSetup?.content ?? '', ui)
  literals(descriptor.script?.content ?? '', ui)
}
for (const f of [...walk(join(ROOT, 'app/composables'), /\.ts$/), ...walk(join(ROOT, 'app/utils'), /\.(ts|js)$/), ...walk(join(ROOT, 'app/plugins'), /\.ts$/), join(ROOT, 'app/data/gioi-thieu.ts'), ...walk(join(ROOT, 'server'), /\.ts$/)]) {
  if (SKIP_FILE.test(f) || /templates|bosses|lessons/.test(f)) continue
  literals(readFileSync(f, 'utf8'), ui)
}
for (const f of ['app/utils/templates.js', 'app/utils/bosses.js']) literals(readFileSync(join(ROOT, f), 'utf8'), bank)

const SKIP_KEY = new Set(['id', 'kind', 'img', 'scene', 'cat', 'icon', 'src', 'tactic', 'type', 'who', 'v', 'channel'])
function json(v, k = '') {
  if (typeof v === 'string') { if (!SKIP_KEY.has(k)) add(bank, v); return }
  if (Array.isArray(v)) return v.forEach(x => json(x, k))
  if (v && typeof v === 'object') {
    if (typeof v.message === 'string' && (v.cues || v.decoys || v.marks)) {
      for (const r of bodyRegions(v.message, v.marks ?? [...(v.cues ?? []), ...(v.decoys ?? [])])) add(bank, r.text)
    }
    // phim: dấu ở nhịp "soi" đánh trên tin của điện thoại, không phải lời kể của nhịp đó
    if (Array.isArray(v.beats)) {
      const soi = v.beats.find(b => b.id === 'soi'), ph = v.beats.find(b => b.phone)?.phone
      if (soi?.marks && ph?.say) for (const r of bodyRegions(ph.say, soi.marks)) add(bank, r.text)
    }
    for (const [kk, vv] of Object.entries(v)) json(vv, kk)
  }
}
for (const f of ['questions.json', 'scenarios.json', 'cases.json']) json(JSON.parse(readFileSync(join(ROOT, 'app/data', f), 'utf8')))
for (const f of readdirSync(join(ROOT, 'app/data/phim')).filter(f => f.endsWith('.json'))) json(JSON.parse(readFileSync(join(ROOT, 'app/data/phim', f), 'utf8')))
const { CHAPTERS } = await import('../app/utils/course.ts')
json(CHAPTERS)

const all = [...new Set([...ui, ...bank])]
const own = existsSync(OWN) ? JSON.parse(readFileSync(OWN, 'utf8')) : {}
const old = { ...(existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}), ...(existsSync(MTF) ? JSON.parse(readFileSync(MTF, 'utf8')) : {}) }
mkdirSync(join(ROOT, '.cache'), { recursive: true })

if (has('--ui')) {
  mkdirSync(join(ROOT, '.cache'), { recursive: true })
  writeFileSync(join(ROOT, '.cache/i18n-ui.json'), JSON.stringify([...ui].filter(k => !own[k]).sort((a, b) => a.length - b.length), null, 1))
}

const GLOSS = [
  [/\b(?:Chili peppers?|Peppers?|pepper|chilli|chili)\b/g, 'Chili', /Ớt/],
  [/\bKN\b/g, 'XP'],
  [/\b(?:the )?[Pp]irates?\b/g, 'the Pirate', /Hải tặc/],
  [/\bfraud(s|ulent)?\b/gi, (m, s) => (s === 'ulent' ? 'scam' : s ? 'scams' : 'scam')],
  [/(?<![\p{L}])(?:VND|VNĐ|vnđ|dong)(?![\p{L}])|(?<=\d|\{#\})\s?(?:đ|d)(?![\p{L}])/gu, ' VND'],
]
const gloss = (vi, en) => GLOSS.reduce((s, [re, to, need]) => (need && !need.test(vi) ? s : s.replace(re, to)), en).replace(/\s+VND/g, ' VND').replace(/ {2,}/g, ' ').trim()

const todo = has('--gop') ? [] : all.filter(k => !own[k] && !old[k])
console.log(`chuỗi: ${all.length} (giao diện ${ui.size}, kho ${bank.size}); tự dịch ${Object.keys(own).length}; cần máy dịch ${todo.length}`)
if (has('--dem')) process.exit(0)

const out = { ...old }
const LIM = Number(args[args.indexOf('--toi-da') + 1]) || Infinity
let n = 0
for (let i = 0; i < todo.length && n < LIM;) {
  const lot = []
  let len = 0
  while (i < todo.length && lot.length < 60 && len + todo[i].length < 4500 && n + lot.length < LIM) { lot.push(todo[i]); len += todo[i].length; i++ }
  if (!lot.length) { i++; continue }
  const got = await gtx(lot).catch(async () => { await new Promise(r => setTimeout(r, 120_000)); return gtx(lot).catch(() => []) })
  lot.forEach((k, j) => { if (got[j]) out[k] = gloss(k, got[j]) })
  n += lot.length
  writeFileSync(MTF, JSON.stringify(out))
  process.stdout.write(`\r${n}/${Math.min(todo.length, LIM)}`)
  await new Promise(r => setTimeout(r, 2500))
}
// "a ‖ b ‖ c": bản dịch cả tin chia theo vùng chạm (PhoneScene); khoá thường giữ câu liền
for (const [k, v] of Object.entries(own)) {
  if (!v.includes('‖')) { out[k] = v; continue }
  out[k] = v.split(/\s*‖\s*/).join(' ')
  out['‖' + k] = v
}
const keep = new Set(all)
const final = Object.fromEntries(Object.entries(out).filter(([k]) => keep.has(k) || own[k] || k.startsWith('‖') && own[k.slice(1)]).sort())
writeFileSync(OUT, JSON.stringify(final, null, 0))
console.log(`\nđã ghi ${Object.keys(final).length} mục vào ${relative(ROOT, OUT)}`)
