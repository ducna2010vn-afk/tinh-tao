export function useMedia(query: string) {
  const on = ref(false)
  let m: MediaQueryList | undefined
  const set = (e: { matches: boolean }) => { on.value = e.matches }
  onMounted(() => { m = matchMedia(query); set(m); m.addEventListener('change', set) })
  onBeforeUnmount(() => m?.removeEventListener('change', set))
  return on
}
