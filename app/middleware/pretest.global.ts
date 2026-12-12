export default defineNuxtRouteMiddleware(to => {
  const r = pretestRedirect(to.path, useStore().state.value.profile)
  if (r && r !== to.fullPath) return navigateTo(r, { replace: true })
})
