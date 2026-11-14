<script setup lang="ts">
import type { Mood } from './Vet.vue'
// Hỏi Ớt: lúc đóng chỉ ló chóp đuôi vẹt ở mép phải; bấm vào thì vẹt ngó vào và kéo khung chat theo.
// Câu trả lời từ Gemini (qua /api/chat) hiện dần từng đoạn.
type Msg = { role: 'user' | 'model'; text: string; err?: boolean }
const KEY = 'tinhtao:chat'
const open = ref(false)
const msgs = ref<Msg[]>([])
const input = ref('')
const busy = ref(false)
const mood = ref<Mood>('wave')
const list = ref<HTMLElement | null>(null)
const field = ref<HTMLTextAreaElement | null>(null)
// Nhiều người không để ý chiếc đuôi ở góc: thỉnh thoảng (lần đầu sau 6 giây, rồi mỗi 30 giây) ló chữ "Hỏi Ớt" ra khoảng 2 giây.
const shout = ref(false)
if (import.meta.client) {
  let t: ReturnType<typeof setTimeout> | undefined
  const cycle = (wait: number) => { t = setTimeout(() => { if (!open.value && !matchMedia('(prefers-reduced-motion: reduce)').matches) { shout.value = true; setTimeout(() => (shout.value = false), 2000) } cycle(30_000) }, wait) }
  onMounted(() => cycle(6000))
  onBeforeUnmount(() => clearTimeout(t))
}
const SUGGEST = ['Tin nhắn này có phải lừa đảo không?', 'Lỡ bấm vào link lạ thì làm gì?', 'Cách nhận ra cuộc gọi giả công an?']

onMounted(() => { try { msgs.value = JSON.parse(sessionStorage.getItem(KEY) || '[]') } catch { /* bỏ qua */ } })
watch(msgs, m => sessionStorage.setItem(KEY, JSON.stringify(m.slice(-30))), { deep: true })

let moodTimer: ReturnType<typeof setTimeout> | undefined
const setMood = (m: Mood, back?: number) => { mood.value = m; clearTimeout(moodTimer); if (back) moodTimer = setTimeout(() => (mood.value = 'idle'), back) }
function toggle(v = !open.value) {
  open.value = v
  if (v) { setMood('wave', 1600); nextTick(() => setTimeout(() => field.value?.focus({ preventScroll: true }), 420)); scrollEnd() }
}
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && open.value) toggle(false) }
onMounted(() => addEventListener('keydown', onKey))
onBeforeUnmount(() => removeEventListener('keydown', onKey))

function scrollEnd() { nextTick(() => list.value?.scrollTo({ top: list.value.scrollHeight, behavior: 'smooth' })) }

async function send(text = input.value) {
  text = text.trim()
  if (!text || busy.value) return
  input.value = ''
  msgs.value.push({ role: 'user', text })
  const reply: Msg = reactive({ role: 'model', text: '' })
  busy.value = true; setMood('think'); scrollEnd()
  try {
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: msgs.value.filter(m => !m.err).slice(-12) }) })
    if (!res.ok || !res.body) {
      const j = await res.json().catch(() => null)
      throw new Error(j?.message || 'Ớt chưa trả lời được, thử lại nhé')
    }
    msgs.value.push(reply)
    const reader = res.body.getReader(), dec = new TextDecoder()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      reply.text += dec.decode(value, { stream: true })
      scrollEnd()
    }
    if (!reply.text.trim()) reply.text = 'Ớt chưa nghĩ ra câu trả lời, bạn hỏi lại cách khác nhé.'
    setMood('happy', 1800)
  } catch (e: any) {
    if (!msgs.value.includes(reply)) msgs.value.push(reply)
    reply.text = e?.message || 'Mất kết nối rồi, thử lại nhé'; reply.err = true
    setMood('sad', 2200)
  } finally { busy.value = false; scrollEnd() }
}
function onEnter(e: KeyboardEvent) { if (!e.shiftKey && !e.isComposing) { e.preventDefault(); send() } }
function clear() { msgs.value = [] }

// Hiển thị an toàn: thoát HTML trước, rồi mới thêm **đậm** và gạch đầu dòng.
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
// Dòng "Mức cảnh báo: …" (Thấp, Cần kiểm chứng, Cao, Khẩn cấp) hiện thành nhãn màu.
const LEVEL: Record<string, string> = { 'thấp': 'lv1', 'cần kiểm chứng': 'lv2', 'cao': 'lv3', 'khẩn cấp': 'lv4' }
function render(t: string) {
  return esc(t).replace(/^\s*\**Mức cảnh báo:?\**\s*\**(Thấp|Cần kiểm chứng|Cao|Khẩn cấp)\**\.?\s*$/im, (_, l: string) => `<span class="lvl ${LEVEL[l.toLowerCase()]}">Mức cảnh báo: ${l}</span>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n').map(l => /^\s*[-*•]\s+/.test(l) ? `<span class="li">${l.replace(/^\s*[-*•]\s+/, '')}</span>` : l).join('<br>')
}
</script>

<template>
  <div class="vchat" :class="{ open }">
    <!-- Chóp đuôi vẹt ló ra ở mép màn hình -->
    <button class="tail" :class="{ shout }" type="button" aria-label="Hỏi vẹt Ớt" :tabindex="open ? -1 : 0" :aria-hidden="open" @click="toggle(true)">
      <span class="hint">Hỏi Ớt</span>
      <svg viewBox="0 0 64 64" width="92" height="92" aria-hidden="true">
        <g class="feathers">
          <path d="M64 30 C46 24 30 26 18 36 C30 40 46 40 64 38 Z" fill="#2a9d8f" />
          <path d="M64 36 C48 36 34 42 24 54 C38 54 52 48 64 44 Z" fill="#d12f3a" />
          <path d="M64 31 C52 28 40 30 30 35" stroke="#7fe0d3" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.7" />
        </g>
      </svg>
    </button>

    <Transition name="vc">
      <section v-if="open" class="panel" role="dialog" aria-modal="false" aria-label="Hỏi vẹt Ớt">
        <!-- Ớt đậu trên mép khung: vào trước, khung chạy theo sau -->
        <div class="perch"><Vet :size="70" :mood="mood" no-tap /></div>
        <header class="head">
          <div><b>Hỏi Ớt</b><small>{{ busy ? 'Ớt đang suy nghĩ…' : 'Hỏi về tin nhắn, cuộc gọi đáng ngờ' }}</small></div>
          <button v-if="msgs.length" class="icon-btn" type="button" aria-label="Xóa cuộc trò chuyện" @click="clear"><Icon name="trash" :size="20" /></button>
          <button class="icon-btn" type="button" aria-label="Đóng" @click="toggle(false)"><Icon name="close" :size="22" /></button>
        </header>

        <div ref="list" class="msgs" aria-live="polite">
          <div class="m model intro"><p>Chào bạn! Mình là Ớt. Dán tin nhắn hay kể cuộc gọi bạn thấy lạ, mình xem giúp nhé.</p></div>
          <TransitionGroup name="msg">
            <div v-for="(m, i) in msgs" :key="i" class="m" :class="[m.role, { err: m.err }]">
              <p v-if="m.text" v-html="render(m.text)" />
            </div>
          </TransitionGroup>
          <div v-if="busy && msgs.at(-1)?.role === 'user'" class="m model typing" aria-label="Ớt đang trả lời"><i /><i /><i /></div>
          <div v-if="!msgs.length" class="chips">
            <button v-for="(q, i) in SUGGEST" :key="q" type="button" class="chip" :style="{ '--i': i }" @click="send(q)">{{ q }}</button>
          </div>
        </div>

        <form class="compose" @submit.prevent="send()">
          <textarea ref="field" v-model="input" rows="1" maxlength="1500" placeholder="Nhập câu hỏi…" aria-label="Câu hỏi cho Ớt" @keydown.enter="onEnter" />
          <button class="send" type="submit" :disabled="busy || !input.trim()" aria-label="Gửi"><Icon name="forward" :size="22" /></button>
        </form>
        <p class="fine">Ớt dùng AI nên có thể nhầm. Không gửi mật khẩu, OTP, số tài khoản.</p>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.vchat { --e: cubic-bezier(0.22, 1, 0.36, 1); position: fixed; right: 0; bottom: calc(92px + env(safe-area-inset-bottom)); z-index: 20; pointer-events: none; }
.vchat > * { pointer-events: auto; }

/* Đuôi: ló 38px khỏi mép, ngoe nguẩy định kỳ; rê/chạm thì ló thêm */
.tail { position: absolute; right: 0; bottom: 0; display: flex; align-items: center; border: 0; padding: 0; background: none; cursor: pointer; transform: translateX(26px); transition: transform 260ms var(--e), opacity 200ms var(--e); -webkit-tap-highlight-color: transparent; animation: peek 7s var(--e) 2s infinite; }
/* cứ vài giây đuôi thò ra thêm một chút rồi rụt lại, để người chơi để ý */
@keyframes peek { 0%, 78%, 100% { translate: 0; } 84%, 90% { translate: -16px 0; } }
.tail:hover, .tail:focus-visible { transform: translateX(8px); outline: none; animation-play-state: paused; }
.tail svg { filter: drop-shadow(-2px 3px 4px rgba(0, 0, 0, 0.18)); }
.tail:focus-visible svg { filter: drop-shadow(0 0 0 3px var(--brand)); }
.feathers { transform-origin: 64px 36px; animation: wag 4.2s var(--e) infinite; }
@keyframes wag { 0%, 70%, 100% { transform: rotate(0); } 76% { transform: rotate(-9deg); } 82% { transform: rotate(6deg); } 88% { transform: rotate(-4deg); } 94% { transform: rotate(2deg); } }
.hint { margin-right: -6px; padding: 5px 10px; border-radius: 12px; background: var(--card); border: 2px solid var(--border); color: var(--heading); font-weight: 900; font-size: calc(13px * var(--k)); white-space: nowrap; opacity: 0; transform: translateX(8px); transition: opacity 200ms var(--e), transform 260ms var(--e); }
.tail:hover .hint, .tail:focus-visible .hint, .tail.shout .hint { opacity: 1; transform: none; }
.tail.shout { transform: translateX(8px); animation-play-state: paused; }
/* Máy tính màn rộng: lúc tự hiện thì chữ to hẳn để kéo sự chú ý; rê chuột vẫn là cỡ nhỏ */
@media (min-width: 900px) and (pointer: fine) {
  .tail.shout .hint { font-size: calc(22px * var(--k)); padding: 12px 22px; border-radius: 18px; border-width: 3px; margin-right: 0; box-shadow: 0 6px 0 var(--border), 0 12px 28px rgba(1, 30, 45, 0.16); animation: hint-pop 520ms var(--spring, cubic-bezier(0.34, 1.56, 0.64, 1)); }
  @keyframes hint-pop { 0% { transform: translateX(16px) scale(0.6); } 100% { transform: none; } }
}
.open .tail { transform: translateX(100px); opacity: 0; pointer-events: none; animation: none; }

/* Khung chat */
.panel { position: fixed; right: 10px; left: 10px; bottom: calc(92px + env(safe-area-inset-bottom)); height: min(68vh, 540px); display: flex; flex-direction: column; background: var(--card); border: 2px solid var(--border); border-radius: 24px; box-shadow: 0 4px 0 var(--border), 0 24px 60px -24px rgba(0, 0, 0, 0.45); transform-origin: 100% 85%; }
@media (min-width: 640px) { .panel { left: auto; width: 380px; right: 20px; } }
.perch { position: absolute; top: -52px; right: 26px; z-index: 2; pointer-events: auto; }
.head { display: flex; align-items: center; gap: 6px; padding: 14px 104px 10px 16px; border-bottom: 2px solid var(--border); }
.head div { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.head b { color: var(--heading); font-size: calc(18px * var(--k)); }
.head small { color: var(--muted); font-weight: 700; font-size: calc(12px * var(--k)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.icon-btn { width: 40px; height: 40px; flex: none; display: grid; place-items: center; border: 0; border-radius: 12px; background: none; color: var(--muted); cursor: pointer; transition: background-color 140ms var(--e), color 140ms; }
.icon-btn:hover { background: var(--surface); color: var(--heading); }
.msgs { flex: 1; overflow-y: auto; padding: 14px 14px 6px; display: flex; flex-direction: column; gap: 8px; overscroll-behavior: contain; }
.m { max-width: 86%; }
.m p { margin: 0; padding: 9px 13px; border-radius: 18px; line-height: 1.45; font-weight: 600; font-size: calc(15px * var(--k)); overflow-wrap: anywhere; }
.m.model p { background: var(--surface); color: var(--text); border-bottom-left-radius: 6px; }
.m.user { align-self: flex-end; } .m.user p { background: var(--brand); color: #fff; border-bottom-right-radius: 6px; }
.m.err p { background: var(--red-soft); color: var(--red-ink); }
.m p :deep(.li) { display: block; padding-left: 14px; position: relative; } .m p :deep(.li)::before { content: ''; position: absolute; left: 3px; top: 0.6em; width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: 0.6; }
.typing { display: flex; gap: 5px; padding: 12px 14px; border-radius: 18px; background: var(--surface); width: fit-content; }
.typing i { width: 7px; height: 7px; border-radius: 50%; background: var(--muted); animation: dot 1s var(--e) infinite; } .typing i:nth-child(2) { animation-delay: 0.15s; } .typing i:nth-child(3) { animation-delay: 0.3s; }
@keyframes dot { 0%, 60%, 100% { transform: translateY(0); opacity: 0.5; } 30% { transform: translateY(-5px); opacity: 1; } }
.chips { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 4px; }
.chip { border: 2px solid var(--border); background: var(--card); color: var(--brand); border-radius: 14px; padding: 7px 12px; font-weight: 800; font-size: calc(13px * var(--k)); cursor: pointer; text-align: left; animation: chip 380ms var(--e) both; animation-delay: calc(520ms + var(--i) * 70ms); transition: border-color 140ms, transform 120ms var(--e); }
.chip:hover { border-color: var(--brand); } .chip:active { transform: scale(0.97); }
@keyframes chip { from { opacity: 0; transform: translateX(12px); } }
.compose { display: flex; align-items: flex-end; gap: 8px; padding: 8px 12px 4px; }
.compose textarea { flex: 1; resize: none; max-height: 120px; min-height: 44px; padding: 11px 14px; border-radius: 16px; border: 2px solid var(--border); background: var(--bg); color: var(--text); font: inherit; font-weight: 600; transition: border-color 140ms; field-sizing: content; }
.compose textarea:focus { outline: none; border-color: var(--brand); }
.send { width: 44px; height: 44px; flex: none; border: 0; border-radius: 14px; background: var(--brand); color: #fff; display: grid; place-items: center; cursor: pointer; box-shadow: 0 3px 0 var(--brand-lip); transition: transform 120ms var(--e), opacity 140ms; }
.send:active:not(:disabled) { transform: translateY(3px); box-shadow: none; }
.send:disabled { opacity: 0.45; cursor: default; }
.fine { margin: 0; padding: 2px 14px 10px; color: var(--faint); font-size: 11px; font-weight: 600; }

/* Mở: vẹt ngó vào trước (nghiêng rồi đứng thẳng), khung trượt theo sau, nội dung hiện sau cùng. Đóng: ngược lại, nhanh hơn. */
.vc-enter-active { transition: transform 540ms var(--e) 60ms, opacity 260ms var(--e) 60ms; }
.vc-enter-active .perch { transition: transform 480ms var(--e); }
.vc-enter-active .head, .vc-enter-active .msgs, .vc-enter-active .compose { transition: opacity 300ms var(--e) 320ms, transform 360ms var(--e) 320ms; }
.vc-enter-from { transform: translateX(calc(100% + 30px)) rotate(3deg); opacity: 0.4; }
.vc-enter-from .perch { transform: translateX(110px) rotate(-14deg); }
.vc-enter-from .head, .vc-enter-from .msgs, .vc-enter-from .compose { opacity: 0; transform: translateY(8px); }
.vc-leave-active { transition: transform 340ms var(--e) 40ms, opacity 240ms var(--e) 80ms; }
.vc-leave-active .perch { transition: transform 300ms var(--e); }
.vc-leave-to { transform: translateX(calc(100% + 30px)) rotate(2deg); opacity: 0; }
.vc-leave-to .perch { transform: translateX(90px) rotate(10deg); }
.msg-enter-active { transition: opacity 260ms var(--e), transform 320ms var(--e); }
.msg-enter-from { opacity: 0; transform: translateY(10px) scale(0.98); }
.m.user.msg-enter-from { transform: translateX(14px); }

@media (min-width: 1024px) {
  .vchat { bottom: 28px; }
  .panel { bottom: 28px; right: 28px; height: min(72vh, 600px); width: 400px; }
}
@media (prefers-reduced-motion: reduce) {
  .feathers, .tail { animation: none; }
  .vc-enter-from, .vc-leave-to { transform: none; }
}
.msgs :deep(.lvl) { display: inline-block; margin-bottom: 4px; padding: 3px 10px; border-radius: 999px; font-weight: 900; font-size: 13px; }
.msgs :deep(.lv1) { background: var(--green-soft); color: var(--green-ink); }
.msgs :deep(.lv2) { background: #fff6dd; color: #8a5a00; }
.msgs :deep(.lv3) { background: var(--red-soft); color: var(--red-ink); }
.msgs :deep(.lv4) { background: var(--red); color: #fff; }
</style>
