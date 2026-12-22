export default defineNuxtRouteMiddleware(to => {
  const { state } = useStore()
  if (!state.value.profile && !['/', '/chao', '/hoi', '/admin', '/gioi-thieu', '/xem-hoat-anh'].includes(to.path) && !to.path.startsWith('/admin/')) return navigateTo('/chao')
})
