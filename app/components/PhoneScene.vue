<script setup lang="ts">
import type { Item, Span } from '~/utils/course'
// Màn hình điện thoại thật (SMS / Zalo / Email / thông báo ứng dụng).
// Ở chế độ chạm: tên người gửi, địa chỉ email, nút trong thư và từng cụm chữ đều chạm được,
// nhưng trông như tin nhắn bình thường để không lộ đâu là dấu hiệu.
// before: các tin trước đó trong cùng cuộc trò chuyện (tình huống rẽ nhánh), me = tin người chơi gửi.
const props = defineProps<{ item: Item; tappable?: boolean; selected?: Set<string>; graded?: boolean; before?: { me?: boolean; text: string }[] }>()
const emit = defineEmits<{ tap: [id: string] }>()

type Region = { id: string; text: string; type: 'cue' | 'decoy' | 'plain' | 'punct'; why?: string }

const kind = computed(() => {
  const c = props.item.channel ?? ''
  if (c === 'email') return 'email'
  if (c === 'app') return 'app'
  if (/zalo|video|fanpage|messenger|mạng|telegram|game|facebook/i.test(c)) return 'zalo'
  return 'sms'
})
const name = computed(() => props.item.sender || props.item.channel || 'Người gửi')
// Màu thanh tiêu đề theo ứng dụng chat (bố cục chung kiểu Zalo).
const head2 = computed(() => {
  const c = props.item.channel ?? ''
  return /messenger/i.test(c) ? 'linear-gradient(90deg, #0a7cff, #a334fa)' : /telegram/i.test(c) ? '#2aabee' : /facebook|fanpage/i.test(c) ? '#1877f2' : /game/i.test(c) ? 'linear-gradient(90deg, #4c1d95, #7c3aed)' : 'linear-gradient(90deg, #0b6cff, #2a8bff)'
})
const appName = computed(() => (props.item.channel ?? '').match(/messenger|telegram|facebook|game/i)?.[0] ?? '')
const initial = computed(() => name.value.replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '?')
const time = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
const sent = new Date(Date.now() - 4 * 60e3).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
// Màu avatar cố định theo tên, như các ứng dụng thật.
const hue = computed(() => [...name.value].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7))
const attr = (r: Region) => props.tappable ? { role: 'button', tabindex: 0 } : {}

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
// Hội thoại nhiều tin: luôn cuộn xuống tin mới nhất như ứng dụng thật.
const zt = ref<HTMLElement | null>(null)
watch(() => [props.before?.length, props.item.message], () => nextTick(() => { if (zt.value && props.before?.length) zt.value.scrollTop = zt.value.scrollHeight }), { immediate: true })
const tap = (r: Region) => props.tappable && !props.graded && emit('tap', r.id)
</script>

<template>
  <div class="phone" :class="[kind, { tappable }]" :style="{ '--zh': head2 }">
    <div class="status">
      <span>{{ time }}</span>
      <span class="island" />
      <span class="sys"><Icon name="signal" :size="13" /><Icon name="battery" :size="18" /></span>
    </div>

    <!-- SMS kiểu iMessage -->
    <template v-if="kind === 'sms'">
      <header class="ios">
        <span class="back"><Icon name="chev" :size="22" /><b>3</b></span>
        <span class="ios-who">
          <span class="ava" :style="{ background: `linear-gradient(#a7adb6, #858b95)` }">{{ initial }}</span>
          <span class="t name" :class="cls(head)" v-bind="attr(head)" @click="tap(head)" @keydown.enter.prevent="tap(head)">{{ head.text }} ›</span>
        </span>
      </header>
      <div class="thread ios-thread">
        <p class="meta">Tin nhắn văn bản<br>Hôm nay {{ sent }}</p>
        <div class="bubble ios-b">
          <template v-for="r in body" :key="r.id"><span class="t" :class="cls(r)" v-bind="attr(r)" @click="tap(r)" @keydown.enter.prevent="tap(r)"><template v-for="(p, k) in parts(r.text)" :key="k"><u v-if="p.link">{{ p.s }}</u><template v-else>{{ p.s }}</template></template></span>{{ ' ' }}</template>
        </div>
      </div>
      <footer class="ios-in"><span class="plus"><Icon name="plus" :size="18" /></span><span class="pill">Tin nhắn văn bản</span></footer>
    </template>

    <!-- Zalo -->
    <template v-else-if="kind === 'zalo'">
      <header class="zh">
        <Icon name="back" :size="22" />
        <span class="zwho">
          <span class="t name" :class="cls(head)" v-bind="attr(head)" @click="tap(head)" @keydown.enter.prevent="tap(head)">{{ head.text }}</span>
          <small>{{ /video/i.test(item.channel ?? '') ? 'Cuộc gọi video' : appName ? `${item.channel} · vừa truy cập` : 'Vừa mới truy cập' }}</small>
        </span>
        <Icon name="phone" :size="20" /><Icon name="video" :size="22" /><Icon name="more" :size="20" />
      </header>
      <div ref="zt" class="thread zthread">
        <span class="chip">Hôm nay</span>
        <div v-for="(m, k) in before" :key="k" class="zrow" :class="{ me: m.me }">
          <span v-if="!m.me" class="ava sm" :style="{ background: `hsl(${hue} 55% 52%)` }">{{ initial }}</span>
          <div class="bubble zb">{{ m.text }}</div>
        </div>
        <div class="zrow">
          <span class="ava sm" :style="{ background: `hsl(${hue} 55% 52%)` }">{{ initial }}</span>
          <div class="bubble zb">
            <template v-for="r in body" :key="r.id"><span class="t" :class="cls(r)" v-bind="attr(r)" @click="tap(r)" @keydown.enter.prevent="tap(r)"><template v-for="(p, k) in parts(r.text)" :key="k"><u v-if="p.link">{{ p.s }}</u><template v-else>{{ p.s }}</template></template></span>{{ ' ' }}</template>
            <small class="ztime">{{ sent }}</small>
          </div>
        </div>
      </div>
      <footer class="zin"><Icon name="smile" :size="22" /><span>Tin nhắn</span><Icon name="more" :size="18" /><Icon name="mic" :size="20" /><Icon name="image" :size="20" /></footer>
    </template>

    <!-- Gmail Android -->
    <template v-else-if="kind === 'email'">
      <header class="gtop"><Icon name="back" :size="22" /><span class="flex" /><Icon name="archive" :size="20" /><Icon name="trash" :size="20" /><Icon name="mail" :size="20" /><Icon name="more" :size="20" /></header>
      <div class="gbody">
        <div class="gsubj"><h3>{{ item.subject }} <span class="label">Hộp thư đến</span></h3><Icon name="staro" :size="22" /></div>
        <div class="gfrom">
          <span class="ava" :style="{ background: `hsl(${hue} 60% 50%)` }">{{ initial }}</span>
          <span class="gwho">
            <span><span class="t name" :class="cls(head)" v-bind="attr(head)" @click="tap(head)" @keydown.enter.prevent="tap(head)">{{ head.text }}</span> <small>{{ sent }}</small></span>
            <small v-if="from" class="t addr" :class="cls(from)" v-bind="attr(from)" @click="tap(from)" @keydown.enter.prevent="tap(from)">{{ from.text }}</small>
            <small v-else>tới tôi ▾</small>
          </span>
          <Icon name="reply" :size="20" /><Icon name="more" :size="20" />
        </div>
        <div class="gtext">
          <template v-for="r in body" :key="r.id"><span class="t" :class="cls(r)" v-bind="attr(r)" @click="tap(r)" @keydown.enter.prevent="tap(r)"><template v-for="(p, k) in parts(r.text)" :key="k"><u v-if="p.link">{{ p.s }}</u><template v-else>{{ p.s }}</template></template></span>{{ ' ' }}</template>
          <button v-if="cta" class="cta t" :class="cls(cta)" type="button" @click="tap(cta)">{{ cta.text }}</button>
        </div>
      </div>
      <footer class="greply"><Icon name="attach" :size="20" /><span class="rpill"><Icon name="reply" :size="18" /> Trả lời</span><Icon name="forward" :size="20" /><Icon name="smile" :size="20" /></footer>
    </template>

    <!-- Thông báo trong ứng dụng -->
    <template v-else>
      <header class="apph"><Icon name="back" :size="22" /><b class="t name" :class="cls(head)" v-bind="attr(head)" @click="tap(head)">{{ head.text }}</b></header>
      <div class="thread appthread">
        <div class="note">
          <span class="nhead"><Icon name="verified" :size="18" /> Thông báo · {{ sent }}</span>
          <div><template v-for="r in body" :key="r.id"><span class="t" :class="cls(r)" v-bind="attr(r)" @click="tap(r)" @keydown.enter.prevent="tap(r)">{{ r.text }}</span>{{ ' ' }}</template></div>
        </div>
      </div>
    </template>
    <span class="home" />
  </div>
</template>

<style scoped>
/* Khung máy: viền đen, tai thỏ, thanh home. Màn hình dùng màu thật của từng ứng dụng (luôn sáng). */
/* Khung cố định: không giãn theo màn hình to; cao theo màn hình trong một khoảng để trên điện thoại vẫn thấy lựa chọn bên dưới. Nội dung dài thì cuộn bên trong như máy thật. */
.phone { --ink: #111; position: relative; display: flex; flex-direction: column; width: min(100%, 360px); height: var(--ph, clamp(380px, 60svh, 560px)); margin-inline: auto; border: 10px solid #15191c; border-radius: 42px; overflow: hidden; background: #fff; color: var(--ink); font-family: -apple-system, 'Nunito', system-ui, sans-serif; font-weight: 500; box-shadow: 0 0 0 2px #3a4248, 0 22px 40px -22px rgba(0, 0, 0, 0.55); animation: slideUp 420ms var(--ease) both; }
@keyframes slideUp { from { opacity: 0; transform: translateY(18px) scale(0.98); } }
.status { display: flex; align-items: center; justify-content: space-between; padding: 8px 18px 4px; font-size: calc(13px * var(--k)); font-weight: 700; }
.island { width: 84px; height: 22px; border-radius: 12px; background: #000; }
.sys { display: flex; gap: 4px; align-items: center; }
.home { position: absolute; bottom: 6px; left: 50%; width: 110px; height: 4px; border-radius: 2px; background: rgba(0, 0, 0, 0.35); transform: translateX(-50%); }
.phone > :is(.status, header, footer) { flex: none; }
.gbody { flex: 1; min-height: 0; overflow-y: auto; }
.thread { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding: 10px 12px 14px; }
.bubble { max-width: 86%; padding: 9px 13px; line-height: 1.4; font-size: calc(15px * var(--k)); white-space: pre-line; overflow-wrap: anywhere; animation: arrive 460ms var(--spring) 180ms both; }
@keyframes arrive { from { opacity: 0; transform: translateY(10px) scale(0.9); } }
.ava { flex: none; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 700; font-size: calc(18px * var(--k)); }
.ava.sm { width: 34px; height: 34px; font-size: calc(14px * var(--k)); }
.flex { flex: 1; }
u { color: #0a66d6; text-decoration-thickness: 1.5px; }

/* iMessage */
.sms { background: #fff; }
.ios { display: flex; align-items: flex-start; padding: 2px 10px 8px; border-bottom: 1px solid #e6e6e9; background: #f6f6f8; }
.back { display: flex; align-items: center; color: #0a7aff; margin-top: 10px; }
.back b { min-width: 20px; height: 20px; border-radius: 10px; background: #0a7aff; color: #fff; font-size: calc(12px * var(--k)); display: grid; place-items: center; }
.ios-who { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; margin-right: 40px; }
.ios-who .name { font-size: calc(13px * var(--k)); font-weight: 500; }
.meta { margin: 6px 0; text-align: center; color: #8a8a8e; font-size: calc(12px * var(--k)); }
.ios-b { align-self: flex-start; background: #e9e9eb; border-radius: 20px 20px 20px 6px; }
.ios-in { display: flex; align-items: center; gap: 8px; padding: 8px 12px 18px; }
.plus { width: 32px; height: 32px; border-radius: 50%; background: #e9e9eb; display: grid; place-items: center; color: #8a8a8e; }
.pill { flex: 1; border: 1px solid #d1d1d6; border-radius: 18px; padding: 6px 12px; color: #b0b0b5; font-size: calc(14px * var(--k)); }

/* Zalo */
.zalo { background: #e2e9f1; }
.zh { display: flex; align-items: center; gap: 12px; padding: 8px 12px 10px; background: var(--zh); color: #fff; }
.zalo .status { background: var(--zh); color: #fff; }
.zalo .island { background: #001a4d; }
.zwho { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.2; }
.zwho .name { font-weight: 700; font-size: calc(16px * var(--k)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; align-self: flex-start; max-width: 100%; }
.zwho small { opacity: 0.85; font-size: calc(12px * var(--k)); }
.chip { align-self: center; padding: 2px 10px; border-radius: 10px; background: rgba(0, 0, 0, 0.18); color: #fff; font-size: calc(12px * var(--k)); }
.zrow { display: flex; align-items: flex-start; gap: 8px; }
.zrow.me { justify-content: flex-end; }
.zrow.me .zb { background: #e5efff; }
.zb { background: #fff; border-radius: 12px; box-shadow: 0 1px 1px rgba(0, 0, 0, 0.06); }
.ztime { display: block; margin-top: 4px; color: #8a96a3; font-size: calc(11px * var(--k)); }
.zin { display: flex; align-items: center; gap: 12px; padding: 10px 14px 20px; background: #fff; color: #7b8794; font-size: calc(15px * var(--k)); }
.zin span { flex: 1; }

/* Gmail */
.email { background: #f8fafd; }
.gtop { display: flex; align-items: center; gap: 18px; padding: 8px 16px; color: #444746; }
.gbody { flex: 1; padding: 4px 16px 14px; }
.gsubj { display: flex; gap: 10px; align-items: flex-start; color: #444746; }
.gsubj h3 { flex: 1; color: #1f1f1f; font-size: calc(20px * var(--k)); font-weight: 500; line-height: 1.3; }
.label { display: inline-block; vertical-align: middle; padding: 1px 6px; border-radius: 4px; background: #e1e3e1; color: #444746; font-size: calc(11px * var(--k)); font-weight: 500; }
.gfrom { display: flex; align-items: center; gap: 10px; margin: 14px 0; color: #444746; }
.gwho { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.3; }
.gwho .name { font-weight: 700; color: #1f1f1f; }
.gwho small { color: #5f6368; font-size: calc(12px * var(--k)); }
.addr { align-self: flex-start; }
.gtext { color: #1f1f1f; line-height: 1.5; font-size: calc(15px * var(--k)); animation: arrive 460ms var(--ease) 120ms both; }
.cta { display: block; margin-top: 14px; border: 0; border-radius: 20px; padding: 10px 18px; background: #0b57d0; color: #fff; font-weight: 700; cursor: pointer; }
.greply { display: flex; align-items: center; gap: 14px; padding: 10px 14px 20px; color: #444746; }
.rpill { flex: 1; display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 20px; background: #d3e3fd; color: #0b57d0; font-size: calc(14px * var(--k)); }

/* Thông báo ứng dụng */
.app { background: #f2f4f7; }
.apph { display: flex; align-items: center; gap: 12px; padding: 8px 14px; background: #fff; border-bottom: 1px solid #e3e6ea; }
.note { background: #fff; border-radius: 16px; padding: 12px 14px; line-height: 1.5; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08); animation: arrive 460ms var(--spring) 160ms both; }
.nhead { display: flex; align-items: center; gap: 6px; color: #1a73e8; font-size: calc(13px * var(--k)); font-weight: 700; margin-bottom: 6px; }

/* Vùng chạm: không đóng khung, chỉ tô khi chạm (bút dạ quang). */
.tappable .t { cursor: pointer; border-radius: 4px; -webkit-box-decoration-break: clone; box-decoration-break: clone; transition: background-color 160ms var(--ease), box-shadow 160ms; }
.t.on { background: rgba(255, 196, 0, 0.5); box-shadow: 0 0 0 2px rgba(255, 196, 0, 0.5); animation: mark 260ms var(--spring); }
@keyframes mark { from { box-shadow: 0 0 0 8px rgba(255, 196, 0, 0); } }
.t.hit { background: rgba(22, 163, 74, 0.28); box-shadow: 0 0 0 2px rgba(22, 163, 74, 0.55); }
.t.miss { box-shadow: inset 0 -3px 0 rgba(22, 163, 74, 0.85); animation: blinkMiss 900ms ease-in-out 2; }
.t.wrong { background: rgba(226, 88, 62, 0.22); text-decoration: line-through rgba(226, 88, 62, 0.85); }
@keyframes blinkMiss { 50% { background: rgba(22, 163, 74, 0.22); } }
</style>
