// Người tham gia thực nghiệm chưa được chơi (xem expLocked) thì các trang game đưa về trang thực nghiệm.
const GAME = ['/', '/choi', '/thu-thach', '/giai-lao']
export default defineNuxtRouteMiddleware(to => {
  const { state } = useStore()
  if (GAME.includes(to.path) && expLocked(state.value.exp)) return navigateTo('/thuc-nghiem', { replace: true })
})
