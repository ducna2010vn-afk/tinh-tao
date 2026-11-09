<script setup lang="ts">
import type { Item, Span } from '~/utils/course'
// Màn hình điện thoại thật (SMS / Zalo / Email / thông báo ứng dụng).
// Ở chế độ chạm: tên người gửi, địa chỉ email, nút trong thư và từng cụm chữ đều chạm được,
// nhưng trông như tin nhắn bình thường để không lộ đâu là dấu hiệu.
const props = defineProps<{ item: Item; tappable?: boolean; selected?: Set<string>; graded?: boolean }>()
const emit = defineEmits<{ tap: [id: string] }>()

type Region = { id: string; text: string; type: 'cue' | 'decoy' | 'plain' | 'punct'; why?: string }

const kind = computed(() => {
  const c = props.item.channel ?? ''
  if (c === 'email') return 'email'
  if (c === 'app') return 'app'
  if (/zalo|video|fanpage|messenger|mạng/i.test(c)) return 'zalo'
  return 'sms'
})
const name = computed(() => props.item.sender || props.item.channel || 'Người gửi')
const label = computed(() => ({ sms: 'Tin nhắn', zalo: /video/i.test(props.item.channel ?? '') ? 'Cuộc gọi video' : 'Zalo', email: 'Hộp thư đến', app: 'Thông báo' })[kind.value])
const initial = computed(() => name.value.replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '?')
const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })

// Tách nội dung thành vùng: dấu hiệu, chi tiết nhiễu, cụm chữ thường (theo dấu câu).
const body = computed<Region[]>(() => {
  const msg = props.item.message ?? ''
  const marks: (Span & { type: Region['type'] })[] = [
    ...(props.item.cues ?? []).map(s => ({ ...s, type: 'cue' as const })),
    ...(props.item.decoys ?? []).map(s => ({ ...s, type: 'decoy' as const })),
  ].sort((a, b) => a.start - b.start)
  const out: Region[] = []
  // Dấu câu đứng riêng gắn vào cụm trước để không thành ô chạm và không thừa dấu cách.
  const plain = (t: string) => t.split(/(?<=[,.:;!?])\s+/).forEach(p => {
    if (!p) return
    if (/^[\s\p{P}]+$/u.test(p) && out.length) out[out.length - 1]!.text += p.trim()
    else out.push({ id: `b${out.length}`, text: p.trim(), type: 'plain' })
  })
  let at = 0
  for (const m of marks) {
    if (m.start < at) continue
    plain(msg.slice(at, m.start))
    out.push({ id: `b${out.length}`, text: msg.slice(m.start, m.end), type: m.type, why: m.why })
    at = m.end
  }
  plain(msg.slice(at))
  return out
})
const head = computed<Region>(() => ({ id: 'sender', text: name.value, type: props.item.senderWhy ? 'cue' : props.item.senderDecoy ? 'decoy' : 'plain', why: props.item.senderWhy ?? props.item.senderDecoy }))
const from = computed<Region | null>(() => props.item.from ? { id: 'from', text: props.item.from, type: props.item.fromWhy ? 'cue' : 'plain', why: props.item.fromWhy } : null)
const cta = computed<Region | null>(() => props.item.cta ? { id: 'cta', text: props.item.cta, type: props.item.ctaWhy ? 'cue' : 'plain', why: props.item.ctaWhy } : null)
defineExpose({ regions: computed(() => [head.value, ...(from.value ? [from.value] : []), ...body.value, ...(cta.value ? [cta.value] : [])]) })

// Đường link trong tin nhắn hiện như link thật.
const LINK = /((?:https?:\/\/)?[\w-]+(?:\.[a-z][\w-]*)+(?:\/[\w./-]*)?)/gi // đuôi phải có chữ để không nhầm số tiền 15.000
const parts = (t: string) => t.split(LINK).map((s, i) => ({ s, link: i % 2 === 1 }))

function cls(r: Region) {
  const on = props.selected?.has(r.id)
  if (!props.graded) return { on }
  return { on, hit: on && r.type === 'cue', miss: !on && r.type === 'cue', wrong: on && r.type !== 'cue' }
}
const tap = (r: Region) => props.tappable && !props.graded && emit('tap', r.id)
</script>

<template>
  <div class="device" :class="[kind, { tappable }]">
    <div class="status">
      <span>{{ time }}</span>
      <span class="sys"><Icon name="signal" :size="14" /><Icon name="battery" :size="18" /></span>
    </div>

    <!-- Đầu trang theo từng ứng dụng -->
    <header v-if="kind !== 'email'" class="bar">
      <Icon name="back" :size="20" class="dim" />
      <span class="avatar">{{ initial }}</span>
      <span class="who">
        <span class="name t" :class="cls(head)" :role="tappable ? 'button' : undefined" :tabindex="tappable ? 0 : undefined" @click="tap(head)" @keydown.enter.prevent="tap(head)">{{ head.text }}</span>
        <small>{{ label }}</small>
      </span>
      <Icon :name="kind === 'zalo' ? 'video' : 'phone'" :size="20" class="dim" />
      <Icon name="more" :size="20" class="dim" />
    </header>
    <header v-else class="mailbar">
      <Icon name="back" :size="20" class="dim" />
      <span class="flex" />
      <Icon name="attach" :size="20" class="dim" />
      <Icon name="more" :size="20" class="dim" />
    </header>

    <div class="screen">
      <template v-if="kind === 'email'">
        <h3 class="subject">{{ item.subject }}</h3>
        <div class="mailfrom">
          <span class="avatar">{{ initial }}</span>
          <span class="who">
            <span class="name t" :class="cls(head)" :role="tappable ? 'button' : undefined" :tabindex="tappable ? 0 : undefined" @click="tap(head)">{{ head.text }}</span>
            <small v-if="from" class="t" :class="cls(from)" :role="tappable ? 'button' : undefined" :tabindex="tappable ? 0 : undefined" @click="tap(from)">{{ from.text }}</small>
          </span>
          <small class="dim">{{ time }}</small>
        </div>
      </template>
      <div v-else-if="kind !== 'app'" class="day">Hôm nay</div>

      <div class="msg" :class="{ mail: kind === 'email', note: kind === 'app' }">
        <template v-for="r in body" :key="r.id">
          <span v-if="r.type === 'punct'">{{ r.text }}</span>
          <span
            v-else class="t" :class="cls(r)" :role="tappable ? 'button' : undefined" :tabindex="tappable ? 0 : undefined"
            @click="tap(r)" @keydown.enter.prevent="tap(r)"
          ><template v-for="(p, k) in parts(r.text)" :key="k"><u v-if="p.link">{{ p.s }}</u><template v-else>{{ p.s }}</template></template></span>{{ ' ' }}
        </template>
        <button v-if="cta" class="cta t" :class="cls(cta)" type="button" @click="tap(cta)">{{ cta.text }}</button>
      </div>
      <small v-if="kind === 'sms' || kind === 'zalo'" class="stamp">{{ time }}</small>
    </div>

    <footer v-if="kind === 'sms'" class="foot">Không thể trả lời tin nhắn từ người gửi này</footer>
    <footer v-else-if="kind === 'zalo'" class="input"><span>Tin nhắn</span><Icon name="mic" :size="20" class="dim" /></footer>
    <footer v-else-if="kind === 'email'" class="mailact"><span><Icon name="reply" :size="18" /> Trả lời</span><span>Chuyển tiếp</span></footer>
  </div>
</template>

<style scoped>
.device { --head: var(--card); --headInk: var(--heading); border: 3px solid #0b3b40; border-radius: 28px; overflow: hidden; background: var(--card); box-shadow: 0 6px 0 rgba(11, 59, 64, 0.18), 0 18px 36px -18px rgba(11, 59, 64, 0.45); animation: slideUp 420ms var(--ease) both; }
@keyframes slideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } }
.zalo { --head: #0068ff; --headInk: #fff; }
.status { display: flex; justify-content: space-between; align-items: center; padding: 6px 16px 2px; font-size: 13px; font-weight: 800; background: var(--head); color: var(--headInk); }
.sys { display: flex; gap: 4px; align-items: center; }
.bar, .mailbar { display: flex; align-items: center; gap: 10px; padding: 8px 14px 10px; background: var(--head); color: var(--headInk); border-bottom: 1px solid var(--border); }
.zalo .bar { border-bottom: 0; }
.dim { opacity: 0.6; }
.flex { flex: 1; }
.avatar { flex: none; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; font-weight: 900; background: #6b8a8d; color: #fff; }
.zalo .avatar { background: #fff; color: #0068ff; }
.who { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.2; }
.name { font-weight: 900; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; align-self: flex-start; max-width: 100%; }
.who small { font-size: 12px; opacity: 0.75; font-weight: 700; }
.screen { padding: 12px 14px 8px; background: var(--surface); min-height: 170px; display: flex; flex-direction: column; gap: 6px; }
.email .screen, .app .screen { background: var(--card); }
.day { align-self: center; font-size: 12px; color: var(--muted); padding: 2px 10px; border-radius: 999px; background: var(--card); }
.msg { align-self: flex-start; max-width: 92%; padding: 11px 14px; border-radius: 18px 18px 18px 6px; background: var(--card); font-weight: 600; line-height: 1.5; white-space: pre-line; overflow-wrap: anywhere; box-shadow: 0 1px 0 var(--border); animation: arrive 460ms var(--spring) 180ms both; }
.zalo .msg { border-radius: 6px 18px 18px 18px; }
.msg.mail { max-width: 100%; padding: 0; background: none; box-shadow: none; animation-delay: 120ms; }
.msg.note { max-width: 100%; border: 2px solid var(--border); border-radius: 16px; }
@keyframes arrive { from { opacity: 0; transform: translateY(10px) scale(0.9); transform-origin: left bottom; } }
.stamp { font-size: 11px; color: var(--faint); padding-left: 6px; }
.subject { font-size: calc(var(--fs) + 2px); margin: 2px 0 10px; }
.mailfrom { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.mailfrom .who small { opacity: 1; color: var(--muted); }
.cta { display: block; margin-top: 12px; border: 0; border-radius: 10px; padding: 10px 14px; background: #1a73e8; color: #fff; font-weight: 900; letter-spacing: 0.4px; cursor: pointer; }
u { color: #1a73e8; text-decoration-thickness: 1.5px; }
.zalo u { color: #0068ff; }
.foot { padding: 10px; text-align: center; font-size: 12px; color: var(--muted); border-top: 1px solid var(--border); }
.input { display: flex; justify-content: space-between; align-items: center; margin: 8px 12px 12px; padding: 8px 14px; border-radius: 999px; background: var(--surface); color: var(--faint); font-size: 14px; }
.mailact { display: flex; gap: 10px; padding: 10px 14px 14px; }
.mailact span { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--border); border-radius: 999px; padding: 6px 14px; font-size: 14px; color: var(--muted); }

/* Vùng chạm: không đóng khung, chỉ đổi màu khi chạm (bút dạ quang) */
.tappable .t { cursor: pointer; border-radius: 4px; -webkit-box-decoration-break: clone; box-decoration-break: clone; transition: background-color 160ms var(--ease), color 160ms, box-shadow 160ms; }
.t.on { background: rgba(255, 176, 32, 0.45); box-shadow: 0 0 0 2px rgba(255, 176, 32, 0.45); animation: mark 260ms var(--spring); }
.name.on, .cta.on { box-shadow: 0 0 0 3px #ffb020; }
@keyframes mark { from { box-shadow: 0 0 0 8px rgba(255, 176, 32, 0); } }
.t.hit { background: rgba(22, 163, 74, 0.25); box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.5); }
.t.miss { box-shadow: inset 0 -3px 0 rgba(22, 163, 74, 0.8); animation: blinkMiss 900ms ease-in-out 2; }
.t.wrong { background: rgba(234, 88, 12, 0.22); text-decoration: line-through rgba(234, 88, 12, 0.8); }
@keyframes blinkMiss { 50% { background: rgba(22, 163, 74, 0.2); } }
</style>
