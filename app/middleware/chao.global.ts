// Lần đầu mở game: trang chủ hiện landing, các trang khác đi qua màn chào để chọn nhóm tuổi. Trang người thân, giới thiệu và admin không cần.
export default defineNuxtRouteMiddleware(to => {
  const { state } = useStore()
  if (!state.value.profile && !['/', '/chao', '/hoi', '/admin', '/gioi-thieu'].includes(to.path) && !to.path.startsWith('/admin/')) return navigateTo(to.path.startsWith('/thuc-nghiem') || to.path === '/khao-sat' ? { path: '/chao', query: { next: to.fullPath } } : '/chao')
})
