// Lần đầu mở game: đi qua màn chào để chọn nhóm tuổi. Trang người thân và admin không cần.
export default defineNuxtRouteMiddleware(to => {
  const { state } = useStore()
  if (!state.value.profile && !['/chao', '/hoi', '/admin'].includes(to.path)) return navigateTo('/chao')
})
