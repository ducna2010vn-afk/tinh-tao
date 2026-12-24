// Đang hiện chế độ tối hay không, để chọn ảnh ban ngày hoặc ban đêm
export function useNight() {
  const { state } = useStore()
  const sys = useMedia('(prefers-color-scheme: dark)')
  return computed(() => { if (forceLight.value) return false; const m = state.value.settings.mode as string | undefined; return m === 'dark' || (!!m && m !== 'light' && sys.value) })
}
