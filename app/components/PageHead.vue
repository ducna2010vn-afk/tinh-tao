<script setup lang="ts">
import type { Mood } from '~/components/Vet.vue'
const props = defineProps<{ title: string; mood?: Mood; size?: number; hi?: string }>()
const show = ref(false)
const roomy = useMedia('(min-width: 700px)')
onMounted(() => { if (props.hi) { setTimeout(() => (show.value = true), 400); setTimeout(() => (show.value = false), 2900) } })
</script>

<template>
  <header class="head">
    <Vet :size="(size ?? 80) * (roomy ? 1.4 : 1)" :mood="mood" />
    <div>
      <h1>{{ title }}</h1>
      <p><slot /></p>
    </div>
  </header>
  <Transition name="vetpop"><VetSay v-if="show && roomy" class="vet-pop" :text="hi!" mood="wave" /></Transition>
</template>

<style scoped>
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head > div { min-width: 0; }
.head h1 { font-size: calc(30px * var(--k)); line-height: 1.15; }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: calc(17px * var(--k)); line-height: 1.4; overflow-wrap: anywhere; }
@media (min-width: 700px) and (min-height: 600px) {
  .head { gap: 22px; margin-bottom: 26px; }
  .head h1 { font-size: calc(38px * var(--k)); }
  .head p { font-size: calc(18px * var(--k)); }
}
</style>
