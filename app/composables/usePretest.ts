// Trạng thái Pre-test / Post-test của tài khoản đang đăng nhập; máy chủ quyết định lần nào tới lượt (need).
export type PretestStatus = { research: boolean; asked: boolean; need: 'pre' | 'post' | null; pre: string | null; post: string | null; dueAt: string | null }
const status = ref<PretestStatus | null>(null)
// Trang vẫn mở khi chưa làm bài: màn chào (hỏi đồng ý), hồ sơ (đổi ý, đăng xuất), trang người thân, giới thiệu, admin.
const FREE = ['/pre-test', '/chao', '/ho-so', '/hoi', '/gioi-thieu']
// Đăng nhập mà chưa làm Pre-test thì hỏi lại đồng ý nghiên cứu một lần; đồng ý thì bắt làm Pre-test, tới hạn thì bắt làm Post-test.
export function pretestRedirect(path: string, profile?: { asked?: boolean }): string | null {
  const s = status.value
  if (!s || FREE.includes(path) || path.startsWith('/admin')) return null
  if (!s.pre && !profile?.asked) return '/chao?dong-y=1'
  return s.need ? '/pre-test' : null
}
export function usePretest() {
  async function refresh() { status.value = await $fetch<PretestStatus>('/api/pretest').catch(() => null); return status.value }
  return { status, refresh, clear: () => { status.value = null } }
}
