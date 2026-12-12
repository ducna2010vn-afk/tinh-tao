<script setup lang="ts">
import type { Mood } from '~/components/Vet.vue'
const props = defineProps<{ title: string; mood?: Mood; size?: number; hi?: string }>()
const show = ref(false)
const roomy = useMedia('(min-width: 700px)')
onMounted(() => { if (props.hi) { setTimeout(() => (show.value = true), 400); setTimeout(() => (show.value = false), 2900) } })
</script>

<template>
  <header class="head">
    <Vet :size="size ?? 72" :mood="mood" />
    <div>
      <h1>{{ title }}</h1>
      <p><slot /></p>
    </div>
  </header>
  <Transition name="vetpop"><VetSay v-if="show && roomy" class="vet-pop" :text="hi!" mood="wave" /></Transition>
</template>

<style scoped>
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head h1 { font-size: calc(26px * var(--k)); }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: calc(15px * var(--k)); }
</style>
