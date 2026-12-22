import { fill, lookup, type Dict, type Params } from '~/utils/i18n'

const dict = shallowRef<Dict>({})
const ver = ref(0)
export const curLang = ref<'vi' | 'en'>('vi')
let loading: Promise<void> | null = null

// mt2: bỏ đệm cũ 'tinhtao:mt' có bản dịch lệch câu (máy chủ từng lọc câu dài làm lệch chỉ số)
const MT_KEY = 'tinhtao:mt2'
// cùng giới hạn với server/api/dich.post.ts
const LINE = 1000, LOT = 6000
const mt = new Map<string, string>()
const enVals = new Set<string>()
// chữ đã là bản dịch tiếng Anh (do t() vẽ sẵn): khung [data-tr-all] không gửi đi dịch lại
export const isEn = (s: string) => enVals.has(s.trim())
const VI_RE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i
export const hasVi = (s: string) => VI_RE.test(s)

export function loadLang(l: 'vi' | 'en') {
  if (l !== 'en') return Promise.resolve()
  return (loading ??= import('~/locales/en.json').then(m => {
    dict.value = m.default as Dict
    for (const v of Object.values(dict.value)) enVals.add(v)
    try { localStorage.removeItem('tinhtao:mt'); for (const [k, v] of JSON.parse(localStorage.getItem(MT_KEY) ?? '[]')) mt.set(k, v) } catch {}
    ver.value++
  }))
}

export function trNow(s: string): string | null {
  const hit = lookup(s, dict.value)
  if (hit != null) return hit
  const m = mt.get(s.trim())
  return m == null ? null : s.match(/^\s*/)![0] + m + s.match(/\s*$/)![0]
}

const waiting = new Map<string, ((v: string) => void)[]>()
let timer: ReturnType<typeof setTimeout> | undefined
let saveTimer: ReturnType<typeof setTimeout> | undefined
function save() {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => { try { localStorage.setItem(MT_KEY, JSON.stringify([...mt].slice(-1500))) } catch {} }, 800)
}
async function flush() {
  // từ điển có thể chưa tải xong lúc câu được xếp hàng: chờ rồi tra lại trước khi gửi đi dịch máy
  if (loading) await loading.catch(() => {})
  for (const [k, list] of waiting) {
    const hit = lookup(k, dict.value)
    if (hit == null) continue
    for (const done of list) done(hit)
    waiting.delete(k)
  }
  const all = [...waiting.keys()]
  for (let i = 0; i < all.length;) {
    const q: string[] = []
    for (let len = 0; i < all.length && q.length < 40 && (!q.length || len + all[i]!.length <= LOT); i++) { q.push(all[i]!); len += all[i]!.length }
    const got = await $fetch<{ t: (string | null)[] }>('/api/dich', { method: 'POST', body: { q } }).catch(() => ({ t: [] as (string | null)[] }))
    q.forEach((s, j) => {
      const out = got.t[j]
      if (out) mt.set(s, out)
      for (const done of waiting.get(s) ?? []) done(out ?? s)
      waiting.delete(s)
    })
  }
  save()
}
export function trAsync(s: string): Promise<string> {
  const hit = trNow(s)
  if (hit != null) return Promise.resolve(hit)
  const k = s.trim()
  if (!k || k.length > LINE) return Promise.resolve(s)
  return new Promise(done => {
    const list = waiting.get(k) ?? []
    list.push(out => done(s.match(/^\s*/)![0] + out + s.match(/\s*$/)![0]))
    waiting.set(k, list)
    clearTimeout(timer)
    timer = setTimeout(flush, 120)
  })
}
export function useT() {
  const { state } = useStore()
  const features = useFeatures()
  const lang = computed<'vi' | 'en'>(() => (features.value.en && state.value.settings.lang === 'en' ? 'en' : 'vi'))
  const t = (s: string, p?: Params) => { void ver.value; return fill(s, p, lang.value === 'en' ? dict.value : undefined) }
  return { t, lang }
}
