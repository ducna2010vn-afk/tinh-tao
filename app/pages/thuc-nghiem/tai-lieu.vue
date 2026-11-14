<script setup lang="ts">
import { DOC_LEAD, DOC_SECTIONS, DOC_RULES, DOC_HOTLINE } from '~/data/tai-lieu'
// Nhóm đối chứng: đọc tài liệu cảnh báo dạng tờ rơi (chỉ có chữ, không tương tác), cùng sáu nhóm thủ đoạn với trò chơi.
// Đếm thời gian đọc khi trang đang hiện trên màn hình.
const { state, log } = useStore()
if (state.value.exp?.group !== 'doc') navigateTo('/thuc-nghiem', { replace: true })
// Nội dung tờ rơi nằm ở app/data/tai-lieu.ts.
const ms = ref(state.value.exp?.readMs ?? 0)
let timer: ReturnType<typeof setInterval> | undefined
// Lưu số phút cả khi trang bị ẩn (vuốt sang app khác, tắt màn hình, đóng tab): lúc đó trình duyệt có thể đóng trang mà không báo.
function persist() {
  if (!state.value.exp) return
  const add = ms.value - (state.value.exp.readMs ?? 0)
  state.value.exp.readMs = ms.value
  if (add > 0) log({ type: 'exp', step: 'read', durMs: add, xcode: state.value.exp.code, xgroup: 'doc' })
}
const onHide = () => { if (document.hidden) persist() }
onMounted(() => {
  timer = setInterval(() => { if (document.visibilityState === 'visible') ms.value += 1000 }, 1000)
  document.addEventListener('visibilitychange', onHide)
})
onBeforeUnmount(() => { clearInterval(timer); document.removeEventListener('visibilitychange', onHide); persist() })
</script>

<template>
  <div class="page">
    <header class="head">
      <NuxtLink to="/thuc-nghiem" class="back" aria-label="Quay lại"><Icon name="back" :size="22" /></NuxtLink>
      <h1>Cảnh báo lừa đảo trực tuyến</h1>
    </header>
    <p class="lead">{{ DOC_LEAD }}</p>
    <section v-for="(s, i) in DOC_SECTIONS" :key="i">
      <h2>{{ i + 1 }}. {{ s.t }}</h2>
      <p>{{ s.intro }}</p>
      <template v-if="s.ex?.length">
        <p class="label">Ví dụ</p>
        <blockquote v-for="(e, k) in s.ex" :key="k"><small>{{ e.from }}</small>{{ e.text }}</blockquote>
      </template>
      <p class="label">Dấu hiệu</p>
      <ul><li v-for="(x, k) in s.signs" :key="k">{{ x }}</li></ul>
      <p class="label">Cách xử lý</p>
      <ul><li v-for="(x, k) in s.do" :key="k">{{ x }}</li></ul>
    </section>
    <section>
      <h2>Ba bước khi gặp tin nhắn, cuộc gọi đáng ngờ</h2>
      <ol><li v-for="(x, k) in DOC_RULES" :key="k">{{ x }}</li></ol>
    </section>
    <section class="hot">
      <h2>Khi đã lỡ bị lừa</h2>
      <p>{{ DOC_HOTLINE }}</p>
    </section>
    <footer class="done">
      <span>Đã đọc {{ Math.floor(ms / 60000) }} phút</span>
      <NuxtLink to="/thuc-nghiem" class="btn">Xong</NuxtLink>
    </footer>
  </div>
</template>

<style scoped>
.page { max-width: 680px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 20px calc(40px + env(safe-area-inset-bottom)); font-size: calc(17px * var(--k)); line-height: 1.6; }
.head { display: flex; align-items: center; gap: 12px; }
.head h1 { font-size: 24px; line-height: 1.25; }
.back { color: var(--muted); display: grid; place-items: center; width: 40px; height: 40px; flex: none; }
.lead { color: var(--muted); }
section { padding: 16px 0; border-bottom: 1px solid var(--border); }
h2 { font-size: 19px; color: var(--heading); margin: 0 0 6px; }
.label { margin: 10px 0 2px; font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); }
ul, ol { margin: 0; padding-left: 1.2em; }
section > p + p, li + li { margin-top: 4px; }
blockquote { margin: 6px 0; padding: 10px 14px; border-left: 4px solid var(--border); background: var(--card, #fff); border-radius: 8px; }
blockquote small { display: block; color: var(--muted); font-weight: 800; }
p { margin: 0; }
.hot { border: 0; }
.done { position: sticky; bottom: 0; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 14px 0 max(8px, env(safe-area-inset-bottom)); background: var(--bg); }
.done span { color: var(--muted); font-weight: 800; }
.done .btn { width: auto; padding: 0 28px; }
</style>
