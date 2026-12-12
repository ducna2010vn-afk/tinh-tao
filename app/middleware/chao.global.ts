export default defineNuxtRouteMiddleware(to => {
  const { state } = useStore()
  if (!state.value.profile && !['/', '/chao', '/hoi', '/admin', '/gioi-thieu'].includes(to.path) && !to.path.startsWith('/admin/')) return navigateTo('/chao')
})
