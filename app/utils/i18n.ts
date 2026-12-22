export type Dict = Record<string, string>
export type Params = Record<string, string | number>

const NUM = /\d+(?:[.,]\d+)*/g
export const keyOf = (s: string) => s.replace(/\s+/g, ' ').trim().replace(NUM, '{#}')

export function lookup(s: string, dict: Dict): string | null {
  const k = keyOf(s)
  const v = Object.hasOwn(dict, k) ? dict[k] : undefined
  if (typeof v !== 'string') return null
  const nums = s.match(NUM) ?? []
  let i = 0
  const out = v.replace(/\{#\}/g, () => nums[i++] ?? '')
  return (s.match(/^\s*/)![0]) + out + (s.match(/\s*$/)![0])
}

export function fill(s: string, p?: Params, dict?: Dict): string {
  const out = (dict && ((Object.hasOwn(dict, s) ? dict[s] : null) ?? lookup(s, dict))) || s
  return p ? out.replace(/\{(\w+)\}/g, (m, k) => (k in p ? String(p[k]) : m)) : out
}
