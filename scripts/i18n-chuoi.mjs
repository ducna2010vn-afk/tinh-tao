// Trích mọi chuỗi tiếng Việt người dùng có thể thấy. Khóa trùng với cái DOM có lúc chạy (keyOf trong app/utils/i18n.ts).
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parse, babelParse } from '@vue/compiler-sfc'
import { keyOf, noAccent } from '../app/utils/i18n.ts'
import { bodyRegions } from '../app/utils/grade.ts'

export const ROOT = new URL('..', import.meta.url).pathname
export const VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i
const SLOT = '{#}', MAX_ALTS = 96
// trang chỉ mở khi chạy dev, tệp xuất dữ liệu nghiên cứu, lời nhắc cho AI, đáp án kiểm nội dung
const SKIP_FILE = /LangSwitch|xem-hoat-anh|xem-nen|\/sav\.|datasets|pirate-guard|\/gtx\.|sdt\.js/

const walk = (d, ext) => readdirSync(d).flatMap(f => {
  const p = join(d, f)
  return statSync(p).isDirectory() ? walk(p, ext) : ext.test(f) ? [p] : []
})
const read = p => readFileSync(join(ROOT, p), 'utf8')
const cross = (a, b) => { const o = []; for (const x of a) for (const y of b) { if (o.length >= MAX_ALTS) return o; o.push(x + y) } return o }

// mọi giá trị chữ mà một biểu thức có thể cho; phần không biết trước là {#}
function alts(n) {
  if (!n) return [SLOT]
  switch (n.type) {
    case 'StringLiteral': return [n.value]
    case 'NumericLiteral': return [String(n.value)]
    case 'TemplateLiteral': return n.quasis.reduce((acc, q, i) => { const a = cross(acc, [q.value.cooked]); return n.expressions[i] ? cross(a, alts(n.expressions[i])) : a }, [''])
    case 'ConditionalExpression': return [...new Set([...alts(n.consequent), ...alts(n.alternate)])]
    case 'LogicalExpression': return [...new Set(n.operator === '&&' ? alts(n.right) : [...alts(n.left), ...alts(n.right)])]
    case 'BinaryExpression': return n.operator === '+' && n.left.type !== 'NumericLiteral' && n.right.type !== 'NumericLiteral' ? cross(alts(n.left), alts(n.right)) : [SLOT]
    case 'ParenthesizedExpression': case 'TSAsExpression': case 'TSNonNullExpression': case 'TSSatisfiesExpression': return alts(n.expression)
    // mẫu câu hỏi (templates.js): cách xưng hô và cụm chọn ngẫu nhiên có dấu câu thì viết hẳn ra từng biến thể
    case 'MemberExpression': return n.property.name === 'g' ? ['ông', 'bà'] : [SLOT]
    case 'Identifier': return bien.has(n.name) && ++sau < 6 ? (r => (sau--, r))(alts(bien.get(n.name))) : (sau = Math.max(0, sau - 1), [SLOT])
    case 'CallExpression': {
      const ds = n.callee.property?.name === 'pick' && n.arguments[0]?.type === 'ArrayExpression' ? n.arguments[0].elements : null
      if (!ds || !ds.every(e => /String|Template/.test(e.type))) return [SLOT]
      const xs = ds.flatMap(alts)
      return xs.some(x => /[,.:;!?](\s|$)/.test(x) || x.split(' ').length > 3) ? xs : [SLOT]
    }
  }
  return [SLOT]
}
const bien = new Map() // hằng khai trong gen() của mẫu đang xét
let sau = 0
const STRINGY = new Set(['StringLiteral', 'TemplateLiteral', 'ConditionalExpression', 'LogicalExpression', 'BinaryExpression'])
function strings(n, emit) { // mọi biểu thức chữ lớn nhất trong cây
  if (!n || typeof n !== 'object') return
  if (Array.isArray(n)) return n.forEach(x => strings(x, emit))
  if (!n.type) return
  if (/^(Import|TS(?!As|NonNull|Satisfies))/.test(n.type)) return
  if (n.type === 'CallExpression' && /^console$/.test(n.callee?.object?.name ?? '')) return
  if (STRINGY.has(n.type)) for (const a of alts(n)) emit(a)
  for (const [k, v] of Object.entries(n)) if (v && typeof v === 'object' && !/^(loc|extra|errors|comments|leadingComments|trailingComments|innerComments)$/.test(k)) strings(v, emit)
}
const js = src => babelParse(src, { sourceType: 'module', plugins: ['typescript'] }).program.body
const expr = src => { try { return babelParse(`(${src})`, { sourceType: 'module', plugins: ['typescript'] }).program.body[0].expression } catch { try { return { type: 'X', b: js(src) } } catch { return null } } }

// en.json: tin chia vùng "a ‖ b" cho thêm khóa '‖…' (PhoneScene chia theo vùng), khóa thường giữ câu liền
export function dung(own) {
  const out = {}
  for (const [k, v] of Object.entries(own)) { if (v.includes('‖')) { out['‖' + k] = v; out[k] = v.split(/\s*‖\s*/).join(' ') } else out[k] = v }
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => (a < b ? -1 : 1)))
}
const cnt = (s, x) => s.split(x).length - 1
// máy chép lại câu Việt rồi bỏ dấu thay vì dịch: quá nửa số chữ thường trùng câu gốc
function chepLai(src, v) {
  const w = s => s.replace(/\S+\.\S+|\{#?\w*\}/g, ' ').match(/(?<![\p{L}\d])\p{Ll}+(?![\p{L}\d])/gu) ?? []
  const goc = new Set(w(src).filter(x => !VI.test(src) || VI.test(x)).map(noAccent)), ra = w(v).filter(x => !/^(a|an|am|do|to|the|in|on|link|app|shop|video|email|sim|chat|game|online|web|fan|ma|me|so|no|web|file|camera|admin|clip|livestream|spam|bill|visa|combo|p|d|n|and|test|inch|tv|user|outcomes|hit|rate|co|bay|tin|dung|trong|tong|sang|may|can|hang|tang|song|ban|cam|chat|hot|pin|ship)$/.test(x))
  const het = new Set(w(noAccent(src)))
  return ra.length >= 1 && (ra.filter(x => goc.has(x)).length / ra.length > 0.5 || ra.length > 2 && ra.filter(x => het.has(x)).length / ra.length > 0.6)
}
export function loi({ src }, v) {
  if (!v) return 'thiếu'
  if (VI.test(v)) return 'còn chữ Việt'
  if (chepLai(src, v)) return 'chép lại, không dịch'
  if (cnt(v.replace(/\{#\d+\}/g, SLOT), SLOT) !== cnt(src, SLOT)) return 'lệch {#}'
  if (cnt(v, '‖') !== cnt(src, '‖')) return 'lệch vùng ‖'
  const p = src.match(/\{[a-z]\w*\}/g)?.find(m => !v.includes(m))
  return p ? `mất ${p}` : null
}

export function trich() {
  /** khóa -> { k, src (có ‖ nếu là tin chia vùng), where, ctx } */
  const out = new Map()
  const plainText = new Set() // chữ tĩnh không dấu trong template: người soát xếp vào en hay GIU
  const add = (s, where, ctx, ascii = false) => {
    if (typeof s !== 'string') return
    const k = keyOf(s)
    if (k.length < 2 || k.length > 1500 || k.startsWith('<') || !/\p{L}/u.test(k.replaceAll(SLOT, ''))) return
    if (!VI.test(k) && !ascii) { if (ascii === null) plainText.add(k); return }
    if (!out.has(k)) out.set(k, { k, src: k, where, ctx })
  }
  const addText = (s, where, ctx) => (VI.test(s) ? add(s, where, ctx) : add(s, where, ctx, null))

  function template(node, where) {
    const kids = node.children ?? []
    let run = []
    const inner = node.loc?.source?.replace(/<!--.*?-->/gs, '').replace(/\s+/g, ' ') ?? ''
    const flush = () => {
      if (!run.length) return
      const vals = run.reduce((a, c) => cross(a, c.type === 2 ? [c.content] : alts(expr(c.content.loc?.source ?? ''))), [''])
      const mixed = kids.some(c => c.type === 1) && inner.length < 700
      for (const v of vals) addText(v, where, mixed ? inner : undefined)
      run = []
    }
    for (const c of kids) {
      if (c.type === 2 || c.type === 5) run.push(c); else if (c.type === 1) flush()
      if (c.type === 5) strings(expr(c.content.loc?.source ?? ''), s => add(s, where))
      if (c.type === 1) for (const p of c.props ?? []) {
        if (p.type === 6 && p.value && !/^(class|id|src|d|href|style|type|name|viewBox|fill|stroke|points|transform)$/.test(p.name)) (/^(title|label|alt|aria-label|placeholder|hi|sub|text)$/.test(p.name) ? addText : add)(p.value.content, where)
        if (p.type === 7 && p.exp) strings(expr(p.name === 'for' ? p.exp.loc.source.replace(/^.*?\s(in|of)\s/s, '') : p.exp.loc?.source ?? ''), s => add(s, where))
      }
    }
    flush()
    for (const c of kids) if (c.type === 1) template(c, where)
  }

  const files = [...walk(join(ROOT, 'app'), /\.vue$/), ...['composables', 'utils', 'plugins', 'middleware'].flatMap(d => { try { return walk(join(ROOT, 'app', d), /\.(ts|js)$/) } catch { return [] } }),
    ...walk(join(ROOT, 'app/data'), /\.ts$/), ...walk(join(ROOT, 'server'), /\.(ts|js)$/)]
  for (const f of files) {
    if (SKIP_FILE.test(f)) continue
    const where = relative(ROOT, f), text = readFileSync(f, 'utf8')
    if (f.endsWith('.vue')) {
      const { descriptor } = parse(text)
      for (const s of [descriptor.script, descriptor.scriptSetup]) if (s) strings(js(s.content), v => add(v, where))
      if (descriptor.template) template(descriptor.template.ast, where)
    } else if (/server\/(utils\/(pirate|mail)|api\/chat\.post)\./.test(f)) { // bỏ lời nhắc AI và thư (thư có bản en riêng)
      if (/mail/.test(f)) continue
      strings(js(text), v => { if (v.length < 260 && !/^(học sinh|người lớn đi|người cao tuổi|Nhóm thủ đoạn)/.test(v)) add(v, where) })
    } else strings(js(text), v => add(v, where, undefined, /templates|bosses/.test(f) && /\s/.test(v.trim())))
  }

  // tin nhắn sinh từ mẫu: ghép mọi biến thể của parts, chia vùng như lúc chơi
  const msg = (text, marks, where, ctx) => {
    const k = keyOf(text), seg = bodyRegions(text.replaceAll(SLOT, 'x0x'), marks).map(r => keyOf(r.text.replaceAll('x0x', SLOT))).join(' ‖ ') // x0x dài bằng {#} mà không phải dấu câu
    if (!/\p{L}/u.test(k.replaceAll(SLOT, ''))) return
    out.set(k, { k, src: seg, where, ctx, seg: true })
  }
  const manh = e => { // một mẩu của parts -> các biến thể [{ t, type }]
    if (e.type === 'Identifier' && /^(Object|Conditional)Expression$/.test(bien.get(e.name)?.type)) return manh(bien.get(e.name))
    if (e.type === 'ConditionalExpression') return [...manh(e.consequent), ...manh(e.alternate)]
    if (e.type !== 'ObjectExpression') return alts(e).map(t => [{ t }])
    const p = e.properties.find(p => /^(cue|decoy)$/.test(p.key.name))
    return alts(p.value).map(t => [{ t, type: p.key.name }])
  }
  const partsOf = n => { // -> danh sách biến thể, mỗi biến thể là [{t, cue}]
    if (n.type === 'ArrayExpression') return n.elements.reduce((acc, e) => {
      const opts = e.type === 'SpreadElement' ? partsOf(e.argument) : manh(e)
      return acc.flatMap(a => opts.map(o => [...a, ...o])).slice(0, MAX_ALTS)
    }, [[]])
    if (n.type === 'ConditionalExpression') return [...partsOf(n.consequent), ...partsOf(n.alternate)]
    if (n.type === 'LogicalExpression') return [...partsOf(n.left), ...partsOf(n.right)]
    return []
  }
  const khai = n => { for (const st of n.body) for (const d of st.declarations ?? []) if (d.id.type === 'Identifier' && d.init) bien.set(d.id.name, d.init) }
  const seek = (n, id) => {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) return n.forEach(x => seek(x, id))
    if (n.type === 'ObjectExpression') { const p = n.properties.find(p => p.key?.name === 'id'); if (p?.value?.type === 'StringLiteral') id = p.value.value }
    if (n.type === 'ObjectMethod' && n.key.name === 'gen') { bien.clear(); khai(n.body) }
    if (n.type === 'ObjectProperty' && n.key.name === 'parts') for (const v of partsOf(n.value)) {
      let text = ''; const marks = []
      for (const p of v) { if (p.type) marks.push({ start: text.length, end: text.length + p.t.length, type: p.type }); text += p.t }
      msg(text, marks, `app/utils/templates.js#${id}`)
    }
    for (const [k, v] of Object.entries(n)) if (v && typeof v === 'object' && !/loc|omments/.test(k)) seek(v, id)
  }
  seek(js(read('app/utils/templates.js')))
  bien.clear()

  const SKIP_KEY = new Set(['id', 'kind', 'img', 'scene', 'icon', 'src', 'tactic', 'type', 'who', 'v', 'avatar', 'code', 'group'])
  const json = (v, where, k = '', role = k) => {
    if (typeof v === 'string') { if (!SKIP_KEY.has(k) && !(/^[\w.-]+$/.test(v) && !VI.test(v))) add(v, where, role, true); if (k === 'title') add(v.replace(/^[A-Z]\.\s*/, ''), where, role); return }
    if (Array.isArray(v)) return v.forEach(x => json(x, where, k))
    if (!v || typeof v !== 'object') return
    if (v.id) where = where.replace(/#.*|$/, `#${v.id}`)
    if (typeof v.message === 'string') msg(v.message, v.marks ?? [...(v.cues ?? []), ...(v.decoys ?? [])], where)
    // phim: dấu ở nhịp "soi" đánh trên tin của điện thoại, không phải lời kể của nhịp đó
    if (Array.isArray(v.beats)) {
      const soi = v.beats.find(b => b.id === 'soi'), ph = v.beats.find(b => b.phone)?.phone
      if (soi?.marks && ph?.say) msg(ph.say, soi.marks, where)
    }
    for (const [kk, vv] of Object.entries(v)) if (kk !== 'message') json(vv, where, kk, kk === 't' && 'good' in v ? { true: 't+', false: 't-', null: 't0' }[v.good] : kk)
  }
  for (const f of ['questions', 'scenarios', 'cases', 'pretest', 'kt-mid-post']) json(JSON.parse(read(`app/data/${f}.json`)), `app/data/${f}.json`)
  for (const f of readdirSync(join(ROOT, 'app/data/phim')).filter(f => f.endsWith('.json'))) json(JSON.parse(read(`app/data/phim/${f}`)), `app/data/phim/${f}`)
  return { chuoi: out, khongDau: plainText }
}
