import type { Features } from '../../server/utils/features'

const OFF: Features = { cai: false, phim: false, nhi: false, src: false, gopy: false, en: false }
const SAVED = 'tinhtao:co'

export function useFeatures() {
  return useState<Features>('features', () => {
    try { return { ...OFF, ...JSON.parse(localStorage.getItem(SAVED) || '{}') } } catch { return { ...OFF } }
  })
}

export function setFeatures(f?: Partial<Features> | null) {
  if (!f) return
  const s = useFeatures()
  s.value = { ...OFF, ...f }
  try { localStorage.setItem(SAVED, JSON.stringify(s.value)) } catch {}
}
