export type Dict = Record<string, string>
export type Params = Record<string, string | number>

const NUM = /\d+(?:[.,]\d+)*/g
export const keyOf = (s: string) => s.replace(/\s+/g, ' ').trim().replace(NUM, '{#}')

const VI = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i
export const hasVi = (s: string) => VI.test(s)
export const noAccent = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')

// 5.500.000 -> 5,500,000 và 1,5 -> 1.5; số điện thoại, ngày tháng giữ nguyên
const enNum = (n: string) => (/^[1-9]\d{0,2}(\.\d{3})+$/.test(n) ? n.replace(/\./g, ',') : /^\d{1,3},\d{1,2}$/.test(n) ? n.replace(',', '.') : n)
export const enNumText = (s: string) => s.replace(NUM, enNum)
// {#} lấy lần lượt, {#2} lấy đúng ô thứ 2 khi tiếng Anh đổi trật tự
const ONE = /(?<![\d.,:/])1 ((?:\w+ )?)(day|hour|minute|second|round|lesson|question|heart|level|mistake|quest|flag|point|badge|week|month|time|player)s\b/g
const put = (v: string, vals: string[]) => { let i = 0; return v.replace(/\{#(\d*)\}/g, (_, n) => (n ? vals[+n - 1] : vals[i++]) ?? '').replace(ONE, '1 $1$2') }

type Pat = { re: RegExp; lit: string; v: string }
const pats = new WeakMap<Dict, Pat[]>()
function patterns(dict: Dict) {
  let list = pats.get(dict)
  if (list) return list
  list = []
  for (const [k, v] of Object.entries(dict)) {
    if (!k.includes('{#}')) continue
    const lits = k.split('{#}'), lit = lits.reduce((a, b) => (b.length > a.length ? b : a))
    if (!/\p{L}{2}/u.test(lit)) continue
    list.push({ re: new RegExp(`^${lits.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)')}$`, 'su'), lit, v })
  }
  list.sort((a, b) => b.lit.length - a.lit.length)
  pats.set(dict, list)
  return list
}
// chữ lấp vào {#}: có trong từ điển thì dịch, tên riêng thì bỏ dấu, còn lại coi như không khớp
function slot(s: string, dict: Dict, depth: number): string | null {
  const hit = lookup(s, dict, depth + 1)
  if (hit != null) return hit
  if (!hasVi(s)) return enNumText(s)
  return s.trim().split(/\s+/).every(w => /^[^\p{L}]*\p{Lu}/u.test(w)) ? noAccent(s) : null
}

export function lookup(s: string, dict: Dict, depth = 0): string | null {
  const k = keyOf(s), edge = (out: string) => s.match(/^\s*/)![0] + out + s.match(/\s*$/)![0]
  const v = Object.hasOwn(dict, k) ? dict[k] : undefined
  if (typeof v === 'string') return edge(put(v, (s.match(NUM) ?? []).map(enNum)))
  if (depth > 2 || !/\p{L}{2}/u.test(k)) return null
  const flat = s.replace(/\s+/g, ' ').trim()
  for (const p of patterns(dict)) {
    if (!flat.includes(p.lit)) continue
    const m = flat.match(p.re)
    if (!m) continue
    const vals = m.slice(1).map(x => slot(x, dict, depth))
    if (vals.every(x => x != null)) return edge(put(p.v, vals as string[]))
  }
  // "1. Tên phần", "×2 ngày": dịch phần chữ, giữ số và dấu ở hai đầu
  const [, a, core, z] = flat.match(/^([^\p{L}{]*)(.*?)([^\p{L}}]*)$/su)!
  if (!a && !z) return null
  // gọt đầu trước: "8. Kiến thức (KT1–KT4)" có số thuộc về chính khóa ở cuối
  const dau = a ? lookup(core! + z!, dict, 3) : null
  if (dau != null) return edge(enNumText(a!) + dau)
  const hit = lookup(core!, dict, 3)
  return hit == null ? null : edge(enNumText(a!) + hit + enNumText(z!))
}

export function fill(s: string, p?: Params, dict?: Dict): string {
  const out = (dict && ((Object.hasOwn(dict, s) ? dict[s] : null) ?? lookup(s, dict))) || s
  return p ? out.replace(/\{(\w+)\}/g, (m, k) => (k in p ? String(p[k]) : m)) : out
}
