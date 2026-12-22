<script setup lang="ts">
// Popup chung: tấm giấy có cảnh ở đầu (trời, mây, vật, Ớt nhô khỏi mép). Nội dung vào slot, vật khác ảnh thì vào slot art
import type { Mood } from './Vet.vue'
withDefaults(defineProps<{ label: string; art?: string; mood?: Mood; tone?: 'troi' | 'vang' | 'hong' | 'tim' }>(), { mood: 'happy', tone: 'troi' })
const emit = defineEmits<{ close: [] }>()
const card = ref<HTMLElement | null>(null)
let back: Element | null = null
onMounted(() => { back = document.activeElement; card.value?.focus({ preventScroll: true }) })
onBeforeUnmount(() => (back as HTMLElement | null)?.focus?.({ preventScroll: true }))
</script>

<template>
  <div class="popup" @click.self="emit('close')" @keydown.esc="emit('close')">
    <div ref="card" class="pop-card" role="dialog" aria-modal="true" :aria-label="label" tabindex="-1">
      <div class="pop-scene" :class="tone" aria-hidden="true">
        <div class="pop-sky"><i class="c1" /><i class="c2" /></div>
        <div class="pop-art"><slot name="art"><img v-if="art" :src="`/art/${art}.webp`" alt=""></slot></div>
        <Vet class="pop-vet" :mood="mood" :size="138" no-tap no-shadow />
        <i class="pop-edge" />
      </div>
      <div class="pop-body"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.popup { position: fixed; inset: 0; z-index: 60; display: flex; align-items: flex-end; justify-content: center; padding-top: 72px; background: rgba(10, 22, 54, 0.6); overflow-y: auto; overscroll-behavior: contain; }
.pop-card { position: relative; width: 100%; max-width: 640px; margin-top: auto; border-radius: 32px 32px 0 0; background: var(--card); color: var(--text); outline: 0; }
.pop-scene { position: relative; height: 138px; }
.troi { --s1: #5db4ff; --s2: #c9ebff; --cl: #ffffff; } .vang { --s1: #ffbf3d; --s2: #ffe9ae; --cl: #fff8e3; } .hong { --s1: #ff8f6b; --s2: #ffd9bd; --cl: #fff0e6; } .tim { --s1: #7d5cf5; --s2: #cdbfff; --cl: #efe9ff; }
:root[data-night] .troi { --s1: #17357c; --s2: #3b64b8; --cl: #7f9fdc; } :root[data-night] .vang { --s1: #7a4a08; --s2: #c98a1e; --cl: #f0c778; } :root[data-night] .hong { --s1: #6d2540; --s2: #c8604c; --cl: #f0a58a; } :root[data-night] .tim { --s1: #35208a; --s2: #6d50d6; --cl: #a895f0; }
.pop-sky { position: absolute; inset: 0; border-radius: inherit; border-radius: 32px 32px 0 0; overflow: hidden; background: linear-gradient(180deg, var(--s1), var(--s2)); }
.pop-sky i { position: absolute; width: 150px; aspect-ratio: 640 / 289; background: var(--cl); opacity: 0.75; -webkit-mask: var(--m) center / 100% 100% no-repeat; mask: var(--m) center / 100% 100% no-repeat; animation: pop-drift 700ms cubic-bezier(0.16, 1, 0.3, 1) 120ms both; }
.c1 { --m: url(/art/may/1.webp); --from: -90px; left: -26px; top: 22px; } .c2 { --m: url(/art/may/3.webp); --from: 90px; right: -34px; top: 10px; }
@keyframes pop-drift { from { transform: translateX(var(--from)); opacity: 0; } }
.pop-art { position: absolute; left: 50%; bottom: 14px; width: 168px; height: 168px; margin-left: -150px; display: grid; place-items: center; animation: pop-drop 560ms cubic-bezier(0.2, 1.3, 0.4, 1) 140ms both; }
.pop-art img { width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; }
@keyframes pop-drop { from { transform: translateY(-46px) rotate(-7deg) scale(0.86); opacity: 0; } }
.pop-vet { position: absolute !important; left: 50%; bottom: 14px; margin-left: 4px; animation: pop-up 520ms cubic-bezier(0.2, 1.4, 0.4, 1) 240ms both; }
@keyframes pop-up { from { transform: translateY(70%); } }
.pop-edge { position: absolute; left: 0; right: 0; bottom: -1px; height: 46px; background: var(--card); -webkit-mask: url(/art/thuong/may-1.webp) 30% 0 / 660px auto; mask: url(/art/thuong/may-1.webp) 30% 0 / 660px auto; }
.pop-body { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 8px 22px max(20px, env(safe-area-inset-bottom)); text-align: center; }
.pop-body :deep(h2) { margin: 0; color: var(--heading); font-size: calc(25px * var(--k)); line-height: 1.2; letter-spacing: -0.015em; text-wrap: balance; }
.pop-body :deep(p) { margin: 0; color: var(--muted); font-size: calc(18px * var(--k)); line-height: 1.45; text-wrap: pretty; }
.pop-body :deep(.btn) { width: 100%; }
.pop-body :deep(p + .btn), .pop-body :deep(ul + .btn), .pop-body :deep(ol + .btn) { margin-top: 8px; }
.pop-body :deep(.later) { min-height: 48px; padding: 0 20px; border: 0; background: none; color: var(--muted); font: inherit; font-size: calc(18px * var(--k)); font-weight: 800; cursor: pointer; }
.pop-body > :deep(*) { animation: pop-rise 380ms cubic-bezier(0.16, 1, 0.3, 1) 200ms both; } .pop-body > :deep(* + *) { animation-delay: 240ms; } .pop-body > :deep(* + * + *) { animation-delay: 280ms; } .pop-body > :deep(* + * + * + *) { animation-delay: 320ms; }
@keyframes pop-rise { from { opacity: 0; transform: translateY(12px); } }
@media (min-width: 700px) { .popup { align-items: center; } .pop-card { max-width: 500px; margin: auto; border-radius: 32px; } .pop-scene { height: 156px; } .pop-body { padding: 10px 34px 30px; } }
@media (max-height: 560px) { .pop-scene { height: 96px; } .pop-art { width: 108px; height: 108px; margin-left: -110px; } }
.pop-enter-active, .pop-leave-active { transition: opacity 200ms; }
.pop-enter-active .pop-card { transition: transform 420ms cubic-bezier(0.2, 1.15, 0.35, 1); }
.pop-leave-active .pop-card { transition: transform 180ms ease-in; }
.pop-enter-from, .pop-leave-to { opacity: 0; }
.pop-enter-from .pop-card { transform: translateY(90px); } .pop-leave-to .pop-card { transform: translateY(40px); }
@media (prefers-reduced-motion: reduce) { .pop-sky i, .pop-art, .pop-vet, .pop-body > :deep(*) { animation: none; } }
</style>
