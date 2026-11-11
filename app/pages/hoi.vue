<script setup lang="ts">
// Máy người thân: mở từ link do người chơi gửi. Xem tình huống (không có đáp án), tra cứu, rồi gửi lời khuyên lại.
type Fact = { tool: string; q: string; a: string; bad: boolean }
let d: { k?: string; c?: string; s?: string; m?: string; x?: string; f?: Fact[] } = {}
try { d = JSON.parse(decodeURIComponent(location.hash.slice(1))) } catch { /* link hỏng: hiện thông báo bên dưới */ }
const ok = typeof d.m === 'string' && d.m.length < 4000
const HANDBOOK: Fact = { tool: 'Sổ tay dấu hiệu', q: '', a: 'Dấu hiệu lừa đảo thường gặp: giục gấp, dọa nạt, đòi chuyển tiền hoặc mã OTP, gửi link lạ, bắt giữ bí mật với người nhà.', bad: false }
const tools = [...(Array.isArray(d.f) ? d.f.slice(0, 4) : []), HANDBOOK]
const open = ref<number | null>(null)
const loading = ref(false)
function look(i: number) {
  loading.value = true; open.value = i
  setTimeout(() => (loading.value = false), 900) // giả lập thời gian tra cứu
}
const verdict = ref<'' | 'LỪA ĐẢO' | 'AN TOÀN'>('')
const reply = computed(() => verdict.value === 'LỪA ĐẢO' ? 'Cái này LỪA ĐẢO đấy! Đừng bấm link, đừng chuyển tiền, đừng đọc mã cho ai nhé.' : 'Mình xem rồi, cái này AN TOÀN, cứ yên tâm nhé.')
const sent = ref(false)
async function send() {
  try { if (navigator.share) await navigator.share({ text: reply.value }); else await navigator.clipboard.writeText(reply.value) } catch { /* hủy chia sẻ */ }
  sent.value = true
}
</script>

<template>
  <div class="helper">
    <header><Vet :size="56" mood="think" /><div><h1>Người thân nhờ bạn xem giúp</h1><small>Không cần cài đặt, không cần đăng nhập</small></div></header>
    <p v-if="!ok" class="note">Link không đọc được. Nhờ người gửi bấm gửi lại nhé.</p>
    <template v-else>
      <p v-if="d.x" class="note">{{ d.x }}</p>
      <PhoneScene v-if="d.k !== 'call'" :item="{ channel: d.c, sender: d.s, message: d.m } as any" />
      <div v-else class="callbox"><small><Icon name="phone" :size="16" /> Cuộc gọi từ {{ d.s || 'số lạ' }}</small><p>“{{ d.m }}”</p></div>

      <h2>Công cụ tra cứu</h2>
      <div class="tools">
        <button v-for="(t, i) in tools" :key="i" class="card" :class="{ on: open === i }" @click="look(i)">{{ t.tool }}</button>
      </div>
      <p v-if="open !== null" class="result pop" :class="{ bad: tools[open]!.bad }">{{ loading ? 'Đang tra…' : tools[open]!.a }}</p>

      <h2>Kết luận của bạn</h2>
      <div class="row">
        <button class="btn red" :class="{ dim: verdict === 'AN TOÀN' }" @click="verdict = 'LỪA ĐẢO'"><Icon name="warn" :size="20" /> Lừa đảo</button>
        <button class="btn green" :class="{ dim: verdict === 'LỪA ĐẢO' }" @click="verdict = 'AN TOÀN'"><Icon name="shield" :size="20" /> An toàn</button>
      </div>
      <template v-if="verdict">
        <p class="reply pop">“{{ reply }}”</p>
        <button class="btn shine" @click="send"><Icon name="forward" :size="20" /> {{ sent ? 'Đã chép, gửi lại lần nữa' : 'Gửi trả lời' }}</button>
      </template>
    </template>
  </div>
</template>

<style scoped>
.helper { max-width: 560px; margin: 0 auto; padding: max(18px, env(safe-area-inset-top)) 16px 28px; display: flex; flex-direction: column; gap: 12px; }
header { display: flex; align-items: center; gap: 12px; }
h1 { font-size: calc(20px * var(--k)); } header small { color: var(--muted); font-size: calc(13px * var(--k)); }
h2 { font-size: calc(18px * var(--k)); margin-top: 8px; }
.note { margin: 0; padding: 10px 12px; border-radius: 14px; background: var(--brand-soft); color: var(--brand); font-size: calc(15px * var(--k)); }
.callbox { border: 2px solid var(--border); border-radius: 18px; padding: 12px 14px; background: var(--card); }
.callbox small { display: flex; gap: 6px; align-items: center; color: var(--muted); } .callbox p { margin: 6px 0 0; }
.tools { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .tools .card { justify-content: center; text-align: center; font-size: calc(15px * var(--k)); }
.result { margin: 0; padding: 12px; border-radius: 14px; background: var(--green-soft); color: var(--green-ink); }
.result.bad { background: var(--red-soft); color: var(--red-ink); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; } .dim { opacity: 0.4; }
.reply { margin: 4px 0 0; text-align: center; color: var(--muted); }
</style>
