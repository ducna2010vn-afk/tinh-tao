<script setup lang="ts">
import { curLang, useT } from '~/composables/useT'
import type { Mood } from './Vet.vue'
type Msg = { role: 'user' | 'model'; text: string; err?: boolean }
const { t } = useT()
const KEY = 'tinhtao:chat'
const open = ref(false)
const msgs = ref<Msg[]>([])
const input = ref('')
const busy = ref(false)
const mood = ref<Mood>('wave')
const list = ref<HTMLElement | null>(null)
const field = ref<HTMLTextAreaElement | null>(null)
const SUGGEST = ['Tin nhắn này có phải lừa đảo không?', 'Lỡ bấm vào link lạ thì làm gì?', 'Cách nhận ra cuộc gọi giả công an?']

onMounted(() => { try { msgs.value = JSON.parse(sessionStorage.getItem(KEY) || '[]') } catch {  } })
watch(msgs, m => { try { sessionStorage.setItem(KEY, JSON.stringify(m.slice(-30))) } catch {  } }, { deep: true })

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
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: msgs.value.filter(m => !m.err).slice(-12), lang: curLang.value }) })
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
    if (!reply.text.trim()) reply.text = t('Ớt chưa nghĩ ra câu trả lời, bạn hỏi lại cách khác nhé.')
    setMood('happy', 1800)
  } catch (e: any) {
    if (!msgs.value.includes(reply)) msgs.value.push(reply)
    reply.text = e?.message || 'Mất kết nối rồi, thử lại nhé'; reply.err = true
    setMood('sad', 2200)
  } finally { busy.value = false; scrollEnd() }
}
function onEnter(e: KeyboardEvent) { if (!e.shiftKey && !e.isComposing) { e.preventDefault(); send() } }

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const LEVEL: Record<string, string> = { 'thấp': 'lv1', 'cần kiểm chứng': 'lv2', 'cao': 'lv3', 'khẩn cấp': 'lv4', low: 'lv1', 'needs checking': 'lv2', high: 'lv3', urgent: 'lv4' }
function render(t: string) {
  return esc(t).replace(/^\s*\**(Mức cảnh báo|Alert level):?\**\s*\**(Thấp|Cần kiểm chứng|Cao|Khẩn cấp|Low|Needs checking|High|Urgent)\**\.?\s*$/im, (_, h: string, l: string) => `<span class="lvl ${LEVEL[l.toLowerCase()]}">${h}: ${l}</span>`).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n').map(l => /^\s*[-*•]\s+/.test(l) ? `<span class="li">${l.replace(/^\s*[-*•]\s+/, '')}</span>` : l).join('<br>')
}
</script>

<template>
  <div class="vchat" :class="{ open, end: $route.path !== '/' }">
    <button class="ask" type="button" aria-label="Hỏi vẹt Ớt" :tabindex="open ? -1 : 0" :aria-hidden="open" @click="toggle(true)">
      <Art name="chat" :size="36" /><span class="lbl">Hỏi Ớt</span>
    </button>

    <Transition name="vc">
      <section v-if="open" class="panel" role="dialog" aria-modal="false" aria-label="Hỏi vẹt Ớt">
        <div class="perch"><Vet :size="70" :mood="mood" no-tap /></div>
        <header class="head">
          <div><b>Hỏi Ớt</b><small>{{ busy ? 'Ớt đang suy nghĩ…' : 'Hỏi về tin nhắn, cuộc gọi đáng ngờ' }}</small></div>
          <button v-if="msgs.length" class="icon-btn" type="button" aria-label="Xóa cuộc trò chuyện" @click="msgs = []"><Icon name="trash" :size="20" /></button>
          <button class="icon-btn" type="button" aria-label="Đóng" @click="toggle(false)"><Icon name="close" :size="22" /></button>
        </header>

        <div ref="list" class="msgs" aria-live="polite">
          <div class="m model intro"><p>Chào bạn! Mình là Ớt. Dán tin nhắn hay kể cuộc gọi bạn thấy lạ, mình xem giúp nhé.</p></div>
          <TransitionGroup name="msg">
            <div v-for="(m, i) in msgs" :key="i" class="m" :class="[m.role, { err: m.err }]" :data-no-tr="m.err ? undefined : ''">
              <p v-if="m.text" v-html="render(m.text)" />
            </div>
          </TransitionGroup>
          <div v-if="busy && msgs.at(-1)?.role === 'user'" class="m model typing" aria-label="Ớt đang trả lời"><i /><i /><i /></div>
          <div v-if="!msgs.length" class="chips">
            <button v-for="(q, i) in SUGGEST" :key="q" type="button" class="chip" :style="{ '--i': i }" @click="send(t(q))">{{ q }}</button>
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
.vchat { --e: var(--ease); position: fixed; right: 0; bottom: calc(104px + env(safe-area-inset-bottom)); z-index: 20; pointer-events: none; }
.vchat > * { pointer-events: auto; }
/* trang nhiều chữ và số: nút nằm ở khoảng trống cuối trang (.shell.tab .page trong app.vue), không trôi đè lên nội dung */
@media (max-width: 1199px) { .vchat.end { position: absolute; } .vchat.end:not(.open) { z-index: 5; } }
.ask { position: absolute; right: 12px; bottom: 4px; display: flex; align-items: center; gap: 10px; height: 64px; padding: 0 12px; border: 2px solid var(--edge); border-radius: 22px; background: var(--card); color: var(--heading); font: inherit; font-weight: 800; font-size: calc(19px * var(--k)); white-space: nowrap; cursor: pointer; box-shadow: 0 5px 0 var(--edge); transition: transform 90ms var(--e), box-shadow 90ms var(--e), opacity 160ms; touch-action: manipulation; }
@media (hover: hover) { .ask:hover { background: var(--surface); } }
.ask:active { transform: translateY(5px); box-shadow: 0 0 0 var(--edge); }
.lbl { display: none; }
@media (min-width: 700px) { .ask { padding: 0 20px; right: 24px; } .lbl { display: block; } }
.open .ask { opacity: 0; pointer-events: none; }
/* điện thoại: hộp bài học đang mở thì nút chat nhường chỗ cho nút Bắt đầu */
@media (max-width: 699px) { :global(html:has(.popover) .vchat .ask) { opacity: 0; pointer-events: none; } }
.panel { position: fixed; right: 10px; left: 10px; bottom: calc(104px + env(safe-area-inset-bottom)); height: min(68vh, 540px); display: flex; flex-direction: column; background: var(--card); border: 2px solid var(--edge); border-radius: 24px; transform-origin: 100% 85%; }
@media (min-width: 640px) { .panel { left: auto; width: 380px; right: 20px; } }
.perch { position: absolute; top: -16px; left: 10px; z-index: 2; pointer-events: auto; }
.head { display: flex; align-items: center; gap: 2px; min-height: 72px; padding: 10px 8px 10px 90px; border-bottom: 2px solid var(--border); }
.head div { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.head b { color: var(--heading); font-weight: 900; font-size: calc(20px * var(--k)); }
.head small { color: var(--muted); font-weight: 500; font-size: calc(16px * var(--k)); line-height: 1.3; }
.icon-btn { width: 48px; height: 48px; flex: none; display: grid; place-items: center; border: 0; border-radius: 12px; background: none; color: var(--muted); cursor: pointer; transition: background-color 140ms var(--e), color 140ms; }
.icon-btn:hover { background: var(--surface); color: var(--heading); }
.msgs { flex: 1; overflow-y: auto; padding: 14px 14px 6px; display: flex; flex-direction: column; gap: 8px; overscroll-behavior: contain; }
.m { max-width: 86%; }
.m p { margin: 0; padding: 9px 13px; border-radius: 18px; line-height: 1.45; font-size: calc(17px * var(--k)); overflow-wrap: anywhere; }
.m.model p { background: var(--surface); color: var(--text); border-bottom-left-radius: 6px; }
.m.user { align-self: flex-end; } .m.user p { background: var(--brand); color: #fff; border-bottom-right-radius: 6px; }
.m.err p { background: var(--red-soft); color: var(--red-ink); }
.m p :deep(.li) { display: block; padding-left: 14px; position: relative; } .m p :deep(.li)::before { content: ''; position: absolute; left: 3px; top: 0.6em; width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: 0.6; }
.typing { display: flex; gap: 5px; padding: 12px 14px; border-radius: 18px; background: var(--surface); width: fit-content; }
.typing i { width: 7px; height: 7px; border-radius: 50%; background: var(--muted); animation: dot 1s var(--e) infinite; } .typing i:nth-child(2) { animation-delay: 0.15s; } .typing i:nth-child(3) { animation-delay: 0.3s; }
@keyframes dot { 0%, 60%, 100% { transform: translateY(0); opacity: 0.5; } 30% { transform: translateY(-5px); opacity: 1; } }
.chips { display: flex; flex-direction: column; gap: 10px; margin-top: 6px; }
.chip { min-height: 48px; box-shadow: 0 4px 0 var(--border); margin-bottom: 4px; border: 2px solid var(--border); background: var(--card); color: var(--brand-ink); border-radius: 14px; padding: 8px 14px; line-height: 1.3; font-weight: 700; font-size: calc(16px * var(--k)); cursor: pointer; text-align: left; animation: chip 380ms var(--e) both; animation-delay: calc(520ms + var(--i) * 70ms); transition: transform 90ms var(--e), box-shadow 90ms var(--e); }
.chip:active { transform: translateY(4px); box-shadow: 0 0 0 var(--border); }
@keyframes chip { from { opacity: 0; transform: translateX(12px); } }
.compose { display: flex; align-items: flex-end; gap: 8px; padding: 8px 12px 4px; }
.compose textarea { flex: 1; resize: none; max-height: 120px; min-height: 52px; padding: 11px 14px; border-radius: 16px; border: 2px solid var(--border); background: var(--bg); color: var(--text); font: inherit; transition: border-color 140ms; field-sizing: content; }
.compose textarea:focus { outline: none; border-color: var(--brand); }
.send { width: 52px; height: 48px; margin-bottom: 4px; flex: none; border: 0; border-radius: 14px; background: var(--brand); color: #fff; display: grid; place-items: center; cursor: pointer; box-shadow: 0 4px 0 var(--brand-lip); transition: transform 90ms var(--e), box-shadow 90ms var(--e); }
.send:active:not(:disabled) { transform: translateY(4px); box-shadow: 0 0 0 var(--brand-lip); }
.send:disabled { background: var(--locked); color: var(--locked-ink); box-shadow: 0 4px 0 var(--locked-lip); cursor: default; }
.fine { margin: 0; padding: 4px 16px 12px; color: var(--muted); font-size: calc(16px * var(--k)); line-height: 1.35; }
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
  .vc-enter-from, .vc-leave-to { transform: none; }
}
.msgs :deep(.lvl) { display: inline-block; margin-bottom: 4px; padding: 3px 10px; border-radius: 999px; font-weight: 800; font-size: calc(16px * var(--k)); }
.msgs :deep(.lv1) { background: var(--green-soft); color: var(--green-ink); }
.msgs :deep(.lv2) { background: var(--gold-soft); color: var(--gold-ink); }
.msgs :deep(.lv3) { background: var(--red-soft); color: var(--red-ink); }
.msgs :deep(.lv4) { background: var(--red); color: #fff; }
</style>
