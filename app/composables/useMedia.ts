// Khớp media query (ví dụ '(min-width: 900px)'), cập nhật khi đổi cỡ màn. Dùng v-if thay vì display:none cho khối chỉ hiện
// trên màn rộng, để trên điện thoại không dựng (Rive, ảnh) cái người chơi không thấy.
export function useMedia(query: string) {
  const on = ref(false)
  let m: MediaQueryList | undefined
  const set = (e: { matches: boolean }) => { on.value = e.matches }
  onMounted(() => { m = matchMedia(query); set(m); m.addEventListener('change', set) })
  onBeforeUnmount(() => m?.removeEventListener('change', set))
  return on
}
