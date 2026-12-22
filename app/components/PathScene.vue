<script setup lang="ts">
// Đảo bay trên lộ trình (scripts/3d/scenes.py). Chạm vào thì nảy và văng ra vài món.
const props = defineProps<{ name: string; size?: number }>()
const { play } = useSound()
const night = useNight()
const FX: Record<string, { art: string; sound: 'ring' | 'coin' | 'pop' }> = {
  ...Object.fromEntries(['bank', 'atm', 'vault', 'piggy', 'chart', 'gold', 'briefcase', 'register', 'shop', 'cart'].map(k => [k, { art: 'coin', sound: 'coin' as const }])),
  ...Object.fromEntries(['family', 'videocall', 'cake', 'chat', 'profile'].map(k => [k, { art: 'heart', sound: 'pop' as const }])),
  tv: { art: 'bolt', sound: 'ring' }, router: { art: 'bolt', sound: 'ring' },
}
const el = ref<HTMLElement | null>(null)
const live = ref(false)
let io: IntersectionObserver | undefined
onMounted(() => { io = new IntersectionObserver(([e]) => { live.value = e!.isIntersecting }, { rootMargin: '160px 0px' }); io.observe(el.value!) })
onBeforeUnmount(() => io?.disconnect())
function tap() {
  const fx = FX[props.name] ?? { art: 'sao', sound: 'pop' as const }
  play(fx.sound)
  const box = el.value!, body = box.firstElementChild!
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  body.animate([{ scale: '1' }, { scale: '1.08 0.88', offset: 0.22 }, { scale: '0.95 1.07', offset: 0.5 }, { scale: '1.02 0.98', offset: 0.75 }, { scale: '1' }], { duration: 520, easing: 'ease-out' })
  burst(box, [fx.art], { r: 0.5 })
}
</script>

<template>
  <span ref="el" class="scene" :class="{ live }" :style="{ width: (size ?? 110) + 'px', height: (size ?? 110) + 'px' }" aria-hidden="true" @click.stop="tap">
    <img class="body" :src="`/art/dao/${name}${night ? '-dem' : ''}.webp`" alt="" draggable="false" decoding="async" loading="lazy">
  </span>
</template>

<style scoped>
.scene { position: relative; display: block; cursor: pointer; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
.body { display: block; width: 100%; height: 100%; object-fit: contain; transform-origin: 50% 80%; }
.live .body { animation: float 6.5s ease-in-out infinite alternate; animation-delay: var(--fd, 0s); }
@keyframes float { from { translate: 0 -5px; rotate: -0.6deg; } to { translate: 0 6px; rotate: 0.6deg; } }
</style>
