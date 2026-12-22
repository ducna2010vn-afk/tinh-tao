<script setup lang="ts">
import type { Item } from '~/utils/course'
import { bodyRegions, type Region } from '~/utils/grade'
import { trNow } from '~/composables/useT'
const props = defineProps<{ item: Item; tappable?: boolean; selected?: Set<string>; graded?: boolean; before?: { me?: boolean; text: string }[] }>()
const emit = defineEmits<{ tap: [id: string] }>()


const kind = computed(() => {
  const c = props.item.channel ?? ''
  if (c === 'email') return 'email'
  if (c === 'app') return 'app'
  if (/zalo|video|fanpage|messenger|mạng|telegram|game|facebook/i.test(c)) return 'zalo'
  return 'sms'
})
const name = computed(() => props.item.sender || props.item.channel || 'Người gửi')
const head2 = computed(() => {
  const c = props.item.channel ?? ''
  return /messenger/i.test(c) ? 'linear-gradient(90deg, #0a7cff, #a334fa)' : /telegram/i.test(c) ? '#2aabee' : /facebook|fanpage/i.test(c) ? '#1877f2' : /game/i.test(c) ? 'linear-gradient(90deg, #4c1d95, #7c3aed)' : 'linear-gradient(90deg, #0b6cff, #2a8bff)'
})
const appName = computed(() => (props.item.channel ?? '').match(/messenger|telegram|facebook|game/i)?.[0] ?? '')
const initial = computed(() => name.value.replace(/[^\p{L}\p{N}]/gu, '').charAt(0).toUpperCase() || '?')
const { t, lang } = useT()
const loc = lang.value === 'en' ? 'en-GB' : 'vi-VN'
const time = new Date().toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })
const sent = new Date(Date.now() - 4 * 60e3).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })
const hue = computed(() => [...name.value].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7))

const raw = computed<Region[]>(() => bodyRegions(props.item.message ?? '', props.item.marks ?? [
  ...(props.item.cues ?? []).map(s => ({ ...s, type: 'cue' as const })),
  ...(props.item.decoys ?? []).map(s => ({ ...s, type: 'decoy' as const })),
]))
// Tiếng Anh: dịch cả câu một lần rồi chia theo vùng ("‖" + câu trong en.json), không dịch từng mảnh.
const enText = computed<string[] | null>(() => {
  if (lang.value !== 'en') return null
  const m = props.item.message ?? ''
  const parts = trNow('‖' + m)?.split(/\s*‖\s*/)
  if (parts?.length === raw.value.length) return parts
  const one = !props.tappable && raw.value.every(r => r.type === 'plain') ? trNow(m) : null
  return one ? [one.trim()] : null
})
const body = computed<Region[]>(() => {
  const en = enText.value
  if (!en) return raw.value
  return en.length === raw.value.length ? raw.value.map((r, k) => ({ ...r, text: en[k]! })) : [{ id: 'b0', text: en[0]!, type: 'plain' }]
})
const head = computed<Region>(() => ({ id: 'sender', text: name.value, type: props.item.senderWhy ? 'cue' : props.item.senderDecoy ? 'decoy' : 'plain', why: props.item.senderWhy ?? props.item.senderDecoy }))
const from = computed<Region | null>(() => props.item.from ? { id: 'from', text: props.item.from, type: props.item.fromWhy ? 'cue' : 'plain', why: props.item.fromWhy } : null)
const cta = computed<Region | null>(() => props.item.cta ? { id: 'cta', text: props.item.cta, type: props.item.ctaWhy ? 'cue' : 'plain', why: props.item.ctaWhy } : null)
defineExpose({ regions: computed(() => [head.value, ...(from.value ? [from.value] : []), ...body.value, ...(cta.value ? [cta.value] : [])]) })

const LINK = /((?:https?:\/\/)?[\w-]+(?:\.[a-z][\w-]*)+(?:\/[\w./-]*)?)/gi
const parts = (t: string) => t.split(LINK).map((s, i) => ({ s, link: i % 2 === 1 }))

function cls(r: Region) {
  const on = props.selected?.has(r.id)
  if (!props.graded) return { on }
  return { on, hit: on && r.type === 'cue', miss: !on && r.type === 'cue', wrong: on && r.type !== 'cue' }
}
const zt = ref<HTMLElement | null>(null)
watch(() => [props.before?.length, props.item.message], () => nextTick(() => { if (zt.value && props.before?.length) zt.value.scrollTop = zt.value.scrollHeight }), { immediate: true })
const tap = (r: Region) => props.tappable && !props.graded && emit('tap', r.id)
const order = computed(() => [head.value, ...(from.value ? [from.value] : []), ...body.value, ...(cta.value ? [cta.value] : [])].filter(r => r.type === 'cue' || props.selected?.has(r.id)).map(r => r.id))
const attr = (r: Region) => ({
  class: cls(r), style: props.graded ? { '--g': order.value.indexOf(r.id) } : undefined, 'data-region': r.id, 'data-n': props.tappable && !props.graded && props.selected?.has(r.id) ? [...props.selected].indexOf(r.id) + 1 : undefined, 'data-no-tr': enText.value && r.id !== 'sender' && r.id !== 'from' && r.id !== 'cta' ? '' : undefined, ...(props.tappable ? { role: 'button', tabindex: 0 } : {}),
  onClick: () => tap(r), onKeydown: (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); tap(r) } },
})
</script>

<template>
  <div class="phone" :class="[kind, { tappable }]" :style="{ '--zh': head2 }" data-tr-all>
    <div class="status">
      <span>{{ time }}</span>
      <span class="island" />
      <span class="sys"><Icon name="signal" :size="13" /><Icon name="battery" :size="18" /></span>
    </div>

    <template v-if="kind === 'sms'">
      <header class="ios">
        <span class="back"><Icon name="chev" :size="22" /><b>3</b></span>
        <span class="ios-who">
          <span class="ava" :style="{ background: '#757b86' }">{{ initial }}</span>
          <span class="t name" v-bind="attr(head)">{{ head.text }}<span aria-hidden="true"> ›</span></span>
        </span>
      </header>
      <div class="thread ios-thread">
        <p class="meta">{{ t('Tin nhắn văn bản') }}<br>{{ t('Hôm nay') }} {{ sent }}</p>
        <div class="bubble ios-b">
          <template v-for="r in body" :key="r.id"><span class="t" v-bind="attr(r)"><template v-for="(p, k) in parts(r.text)" :key="k"><u v-if="p.link">{{ p.s }}</u><template v-else>{{ p.s }}</template></template></span>{{ ' ' }}</template>
        </div>
      </div>
      <footer class="ios-in"><span class="plus"><Icon name="plus" :size="18" /></span><span class="pill">{{ t('Tin nhắn văn bản') }}</span></footer>
    </template>

    <template v-else-if="kind === 'zalo'">
      <header class="zh">
        <Icon name="back" :size="22" />
        <span class="zwho">
          <span class="t name" v-bind="attr(head)">{{ head.text }}</span>
          <small>{{ /video/i.test(item.channel ?? '') ? 'Cuộc gọi video' : appName ? `Vừa truy cập ${item.channel}` : 'Vừa mới truy cập' }}</small>
        </span>
        <Icon name="phone" :size="20" /><Icon name="video" :size="22" /><Icon name="more" :size="20" />
      </header>
      <div ref="zt" class="thread zthread">
        <span class="chip">{{ t('Hôm nay') }}</span>
        <div v-for="(m, k) in before" :key="k" class="zrow" :class="{ me: m.me }">
          <span v-if="!m.me" class="ava sm" :style="{ background: `hsl(${hue} 55% 52%)` }">{{ initial }}</span>
          <div class="bubble zb">{{ m.text }}</div>
        </div>
        <div class="zrow">
          <span class="ava sm" :style="{ background: `hsl(${hue} 55% 52%)` }">{{ initial }}</span>
          <div class="bubble zb">
            <template v-for="r in body" :key="r.id"><span class="t" v-bind="attr(r)"><template v-for="(p, k) in parts(r.text)" :key="k"><u v-if="p.link">{{ p.s }}</u><template v-else>{{ p.s }}</template></template></span>{{ ' ' }}</template>
            <small class="ztime">{{ sent }}</small>
          </div>
        </div>
      </div>
      <footer class="zin"><Icon name="smile" :size="22" /><span>{{ t('Tin nhắn') }}</span><Icon name="more" :size="18" /><Icon name="mic" :size="20" /><Icon name="image" :size="20" /></footer>
    </template>

    <template v-else-if="kind === 'email'">
      <header class="gtop"><Icon name="back" :size="22" /><span class="flex" /><Icon name="archive" :size="20" /><Icon name="trash" :size="20" /><Icon name="mail" :size="20" /><Icon name="more" :size="20" /></header>
      <div class="gbody">
        <div class="gsubj"><h3>{{ item.subject }} <span class="label">Hộp thư đến</span></h3><Icon name="staro" :size="22" /></div>
        <div class="gfrom">
          <span class="ava" :style="{ background: `hsl(${hue} 60% 50%)` }">{{ initial }}</span>
          <span class="gwho">
            <span><span class="t name" v-bind="attr(head)">{{ head.text }}</span> <small>{{ sent }}</small></span>
            <small v-if="from" class="t addr" v-bind="attr(from)">{{ from.text }}</small>
            <small v-else>tới tôi ▾</small>
          </span>
          <Icon name="reply" :size="20" /><Icon name="more" :size="20" />
        </div>
        <div class="gtext">
          <template v-for="r in body" :key="r.id"><span class="t" v-bind="attr(r)"><template v-for="(p, k) in parts(r.text)" :key="k"><u v-if="p.link">{{ p.s }}</u><template v-else>{{ p.s }}</template></template></span>{{ ' ' }}</template>
          <button v-if="cta" class="cta t" :class="cls(cta)" type="button" @click="tap(cta)">{{ cta.text }}</button>
        </div>
      </div>
      <footer class="greply"><Icon name="attach" :size="20" /><span class="rpill"><Icon name="reply" :size="18" /> Trả lời</span><Icon name="forward" :size="20" /><Icon name="smile" :size="20" /></footer>
    </template>

    <template v-else>
      <header class="apph"><Icon name="back" :size="22" /><b class="t name" v-bind="attr(head)">{{ head.text }}</b></header>
      <div class="thread appthread">
        <div class="note">
          <span class="nhead"><Icon name="verified" :size="18" /> Thông báo<time>{{ sent }}</time></span>
          <div><template v-for="r in body" :key="r.id"><span class="t" v-bind="attr(r)">{{ r.text }}</span>{{ ' ' }}</template></div>
        </div>
      </div>
    </template>
    <span class="home" />
  </div>
</template>

<style scoped>
.phone { --ink: #111; position: relative; display: flex; flex-direction: column; width: min(100%, var(--phone-max, 310px)); aspect-ratio: 402 / 699; margin-inline: auto; border: 9px solid var(--frame, #16202b); border-radius: 48px; overflow: hidden; box-shadow: var(--phone-edge); background: #fff; color: var(--ink); font-family: -apple-system, 'Nunito', system-ui, sans-serif; font-weight: 500; animation: slideUp 420ms var(--ease) both; }
.status { display: flex; align-items: center; justify-content: space-between; padding: 8px 18px 4px; font-size: calc(13px * var(--k)); font-weight: 700; }
.phone::after { content: ''; position: absolute; inset: 0; z-index: 2; pointer-events: none; background: linear-gradient(118deg, rgba(255, 255, 255, 0.16) 0 17%, rgba(255, 255, 255, 0.05) 17.2% 29%, transparent 29.2%); }
.island { width: 84px; height: 22px; border-radius: 12px; background: #000; }
.sys { display: flex; gap: 4px; align-items: center; }
.home { position: absolute; bottom: 6px; left: 50%; width: 110px; height: 4px; border-radius: 2px; background: rgba(0, 0, 0, 0.35); transform: translateX(-50%); }
.phone > :is(.status, header, footer) { flex: none; }
.gbody { flex: 1; min-height: 0; overflow-y: auto; padding: 4px 16px 14px; }
.thread { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding: 10px 12px 14px; }
.bubble { max-width: 86%; padding: 9px 13px; line-height: 1.45; font-size: calc(17px * var(--k)); white-space: pre-line; overflow-wrap: anywhere; animation: arrive 460ms var(--spring) 180ms both; }
@keyframes arrive { from { opacity: 0; transform: translateY(10px) scale(0.9); } }
.ava { flex: none; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 700; font-size: calc(18px * var(--k)); }
.ava.sm { width: 34px; height: 34px; font-size: calc(14px * var(--k)); }
.flex { flex: 1; }
u { color: #0a5cc4; text-decoration-thickness: 1.5px; }
.ios { display: flex; align-items: flex-start; padding: 2px 10px 0; border-bottom: 1px solid #e6e6e9; background: #f6f6f8; }
.back { display: flex; align-items: center; color: #0a7aff; margin-top: 10px; }
.back b { min-width: 20px; height: 20px; border-radius: 10px; background: #0a7aff; color: #fff; font-size: calc(12px * var(--k)); display: grid; place-items: center; }
.ios-who { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; margin-right: 40px; }
.ios-who .name { margin-top: -10px; font-size: calc(15px * var(--k)); font-weight: 600; white-space: nowrap; }
.meta { margin: 6px 0; text-align: center; color: #66666b; font-size: calc(13px * var(--k)); }
.ios-b { align-self: flex-start; background: #e9e9eb; border-radius: 20px 20px 20px 6px; }
.ios-in { display: flex; align-items: center; gap: 8px; padding: 8px 12px 18px; }
.plus { width: 32px; height: 32px; border-radius: 50%; background: #e9e9eb; display: grid; place-items: center; color: #8a8a8e; }
.pill { flex: 1; border: 1px solid #d1d1d6; border-radius: 18px; padding: 6px 12px; color: #b0b0b5; font-size: calc(14px * var(--k)); }
.zalo { background: #e2e9f1; }
.zh { display: flex; align-items: center; gap: 12px; padding: 0 12px 10px; background: var(--zh); color: #fff; }
.zalo .status { background: var(--zh); color: #fff; }
.zalo .island { background: #001a4d; }
.zwho { flex: 1; min-width: 0; display: flex; flex-direction: column; line-height: 1.2; }
.zwho .name { font-weight: 700; font-size: calc(16px * var(--k)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; align-self: flex-start; max-width: 100%; }
.zwho small { margin-top: -10px; pointer-events: none; opacity: 0.85; font-size: calc(12px * var(--k)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.chip { align-self: center; padding: 2px 10px; border-radius: 10px; background: rgba(0, 0, 0, 0.18); color: #fff; font-size: calc(12px * var(--k)); }
.zrow { display: flex; align-items: flex-start; gap: 8px; }
.zrow.me { justify-content: flex-end; }
.zrow.me .zb { background: #e5efff; }
.zb { background: #fff; border-radius: 12px; box-shadow: 0 1px 1px rgba(0, 0, 0, 0.06); }
.ztime { display: block; margin-top: 4px; color: #64707c; font-size: calc(12px * var(--k)); }
.zin { display: flex; align-items: center; gap: 12px; padding: 10px 14px 20px; background: #fff; color: #7b8794; font-size: calc(15px * var(--k)); }
.zin span { flex: 1; }
.email { background: #f8fafd; }
.gtop { display: flex; align-items: center; gap: 18px; padding: 8px 16px; color: #444746; }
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
.app { background: #f2f4f7; }
.apph { display: flex; align-items: center; gap: 12px; padding: 8px 14px; background: #fff; border-bottom: 1px solid #e3e6ea; }
.note { background: #fff; border-radius: 16px; padding: 12px 14px; line-height: 1.5; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08); animation: arrive 460ms var(--spring) 160ms both; }
.nhead time { margin-left: auto; color: #6b7280; font-weight: 500; }
.nhead { display: flex; align-items: center; gap: 6px; color: #1a73e8; font-size: calc(13px * var(--k)); font-weight: 700; margin-bottom: 6px; }
.tappable .t { cursor: pointer; border-radius: 4px; -webkit-box-decoration-break: clone; box-decoration-break: clone; transition: background-color 160ms var(--ease), box-shadow 160ms; }
.t.on { color: #17242f; background: linear-gradient(#ffd84f, #ffd84f) no-repeat 0 / 100% 100%; box-shadow: 0 0 0 3px #ffd84f; border-radius: 6px; animation: mark 300ms cubic-bezier(0.65, 0, 0.35, 1); }
.t.on[data-n]::before { content: attr(data-n); display: inline-grid; place-items: center; width: 1.55em; height: 1.55em; margin-right: 0.3em; border-radius: 0.5em; background: #4a3000; color: #fff; font: 900 0.82em / 1 var(--font); vertical-align: 0.08em; box-shadow: 0 2px 0 rgba(0, 0, 0, 0.35); animation: stamp 380ms cubic-bezier(0.34, 1.56, 0.64, 1) 120ms both; }
@keyframes mark { from { background-size: 0 100%; box-shadow: 0 0 0 3px #ffd84f00; } 60% { box-shadow: 0 0 0 3px #ffd84f00; } }
@keyframes stamp { from { transform: scale(2.2) rotate(-24deg); opacity: 0; } }
.t.hit { color: #17242f; background: linear-gradient(#bff0a9, #bff0a9) no-repeat 0 / 100% 100%; box-shadow: 0 0 0 3px #bff0a9; animation: mark-ok 340ms cubic-bezier(0.65, 0, 0.35, 1) calc(var(--g, 0) * 110ms) both; }
@keyframes mark-ok { from { background-size: 0 100%; background-color: #ffd84f; } }
.t.miss { border-radius: 6px; box-shadow: inset 0 -4px 0 #ffb800; background: linear-gradient(#fff0b3, #fff0b3) no-repeat 0 / 100% 100%; animation: blinkMiss 420ms cubic-bezier(0.65, 0, 0.35, 1) calc(var(--g, 0) * 110ms + 360ms) both; }
.t.wrong { background: #ffd3cf; color: #17242f; box-shadow: 0 0 0 3px #ffd3cf; text-decoration: line-through #b3201f; }
.phone header .t.name { min-width: 44px; min-height: 44px; padding: 12px 8px; margin-inline: -8px; line-height: 1.4; border-radius: 16px; background-clip: content-box; box-shadow: none; }
@keyframes blinkMiss { from { background-size: 0 100%; box-shadow: inset 0 -4px 0 #ffb80000; } }
@container (max-height: 420px) {
  .phone { width: min(100%, 480px); height: 100%; aspect-ratio: auto; border-width: 5px; border-radius: 30px; }
  .status, .home, .phone > footer { display: none; }
}
</style>
