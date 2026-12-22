export type PretestStatus = { research: boolean; asked: boolean; need: 'pre' | 'mid' | 'post' | null; pre: string | null; mid: string | null; post: string | null; midAt: string | null; dueAt: string | null }
const status = ref<PretestStatus | null>(null)
const FREE = ['/pre-test', '/chao', '/ho-so', '/hoi', '/gioi-thieu', '/ve-cybersafe']
export function pretestRedirect(path: string, profile?: { asked?: boolean }): string | null {
  const s = status.value
  if (!s || FREE.includes(path) || path.startsWith('/admin')) return null
  if (!s.pre && !profile?.asked) return '/chao?dong-y=1'
  return s.need ? '/pre-test' : null
}
const put = (v: PretestStatus | null) => {
  status.value = v
  if (v?.research && !v.post) setFeatures({})
}
export function usePretest() {
  async function refresh() { put(await $fetch<PretestStatus>('/api/pretest').catch(() => null)); return status.value }
  return { status, refresh, set: put, clear: () => { status.value = null } }
}
