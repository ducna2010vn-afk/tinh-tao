// Tài khoản đang tham gia nghiên cứu chưa làm Pre-test (hoặc tới hạn Post-test) thì mọi trang trò chơi đưa về trang làm bài.
// Máy chủ cũng chặn /api/run, nên gõ thẳng đường dẫn trò chơi vẫn không chơi được.
export default defineNuxtRouteMiddleware(to => {
  const r = pretestRedirect(to.path, useStore().state.value.profile)
  if (r && r !== to.fullPath) return navigateTo(r, { replace: true })
})
