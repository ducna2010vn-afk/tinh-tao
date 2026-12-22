<script setup lang="ts">
// Ớt đứng trên mỏm đất hỏi câu hỏi. Điện thoại: chỉ còn chữ, trừ khi `always` (Ớt nhỏ cạnh bong bóng)
const props = defineProps<{ title: string; ctx?: string; mood?: string; always?: boolean }>()
const roomy = useMedia('(min-width: 900px) and (min-height: 600px)')
const big = useMedia('(min-width: 1280px) and (min-height: 760px)')
const size = computed(() => big.value ? 156 : roomy.value ? 104 : 84)
const night = useNight()
const sky = useState('sky', () => 1)
const vet = computed(() => roomy.value || props.always)
</script>

<template>
  <div class="ask" :class="{ 'qa-lead': vet, bare: !vet, roomy }" :style="{ '--vet': `${size}px` }">
    <span v-if="vet" class="who"><img v-if="roomy" class="be" :src="`/art/be/${sky}${night ? '-dem' : ''}.webp`" alt=""><Vet :mood="(mood ?? 'lookRight') as any" :size="size" no-tap :no-shadow="roomy" /></span>
    <div class="say">
      <h2>{{ title }}</h2>
      <p v-if="ctx && vet" class="ctx">{{ ctx }}</p>
    </div>
    <slot name="end" />
  </div>
</template>

<style scoped>
.ask { display: flex; align-items: center; gap: 14px; animation: rise 320ms var(--ease) both; }
.who { position: relative; flex: none; display: grid; justify-items: center; margin: 0 -4px 0 -4px; }
.who > * { grid-area: 1 / 1; }
.be { width: calc(var(--vet) * 1.2); align-self: end; margin: 0 calc(var(--vet) * -0.09) calc(var(--vet) * -0.45); animation: bob 6s ease-in-out infinite alternate; }
.who :deep(.vet) { position: relative; z-index: 1; align-self: end; animation: bob 6s ease-in-out infinite alternate; }
@keyframes bob { from { transform: translateY(-4px); } to { transform: translateY(5px); } }
.say { position: relative; flex: 1; min-width: 0; padding: 16px 20px; border-radius: 24px; background: var(--card); box-shadow: var(--float); }
.say::before { content: ''; position: absolute; left: -11px; top: 50%; width: 14px; height: 24px; background: var(--card); clip-path: polygon(100% 0, 100% 100%, 0 50%); translate: 0 -50%; }
.say h2 { font-size: calc(23px * var(--k)); }
.ctx { margin: 4px 0 0; color: var(--muted); font-size: calc(17px * var(--k)); line-height: 1.4; }
.roomy { margin-bottom: 54px; }
.bare .say { padding: 0; background: none; box-shadow: none; text-align: center; }
.bare .say::before { display: none; }
.bare .say h2 { font-size: calc(var(--fs) + 2px); }
@media (max-width: 899px) {
  .ask { gap: 10px; }
  .ask:not(.bare) .say { padding: 12px 16px; border-radius: 20px; }
  .ask:not(.bare) .say h2 { font-size: calc(20px * var(--k)); }
}
</style>
