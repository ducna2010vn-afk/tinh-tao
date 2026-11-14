// Người tham gia thực nghiệm chưa được chơi (xem expLocked) thì các trang game đưa về trang thực nghiệm.
const GAME = ['/', '/choi', '/thu-thach', '/giai-lao']
export default defineNuxtRouteMiddleware(to => {
  const { state } = useStore()
  if (GAME.includes(to.path) && expLocked(state.value.exp)) return navigateTo('/thuc-nghiem', { replace: true })
  // Trong thực nghiệm không có hệ thống level: không vào trang nhiệm vụ, xếp hạng.
  if (expActive(state.value.exp) && NAV.some(i => i.lv && i.to === to.path)) return navigateTo('/', { replace: true })
})
