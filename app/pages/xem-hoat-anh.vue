<script setup lang="ts">
import { NGUOI_POSES, type Pose, type Who } from '~/components/FilmActor.vue'
import type { Mood } from '~/components/Vet.vue'
if (!import.meta.dev) navigateTo('/')
const route = useRoute()
const f = computed(() => String(route.query.f ?? 'nguoi/be'))
const who = computed(() => f.value.replace(/^nguoi\//, '') as Who)
const pose = ref<Pose>((route.query.pose as Pose) ?? 'idle')
const talk = ref(route.query.talk === '1')
const MOODS = Object.entries({
  idle: 'đứng nghỉ', happy: 'vui', cheer: 'ăn mừng', wave: 'chào', think: 'suy nghĩ', surprised: 'ngạc nhiên',
  determined: 'quyết tâm', sad: 'buồn', sleep: 'ngủ', lookLeft: 'nhìn trái', lookRight: 'nhìn phải',
} satisfies Record<Mood, string>) as [Mood, string][]
const mood = ref<Mood>((route.query.mood as Mood) ?? 'idle')
const SIZES = [34, 40, 52, 72, 96, 124, 150]
</script>

<template>
  <div class="xem">
    <template v-if="f === 'vet'">
      <div class="big"><Vet :size="320" :mood="mood" /></div>
      <div class="row"><button v-for="[m, ten] in MOODS" :key="m" :class="{ on: m === mood }" :data-mood="m" @click="mood = m">{{ ten }}</button></div>
      <div v-for="nen in ['sang', 'toi', 'xanh']" :key="nen" class="sizes" :class="nen"><Vet v-for="s in SIZES" :key="s" :size="s" :mood="mood" /></div>
      <div v-for="nen in ['sang', 'toi']" :key="nen" class="all" :class="nen"><figure v-for="[m, ten] in MOODS" :key="m"><Vet :size="150" :mood="m" /><figcaption>{{ ten }}</figcaption></figure></div>
    </template>
    <template v-else>
      <FilmActor class="stage" :who="who" :pose="pose" :talk="talk" />
      <div class="row">
        <button v-for="p in NGUOI_POSES" :key="p" :class="{ on: p === pose }" :data-pose="p" @click="pose = p">{{ p }}</button>
        <button :class="{ on: talk }" data-talk @click="talk = !talk">talk</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.xem { min-height: 100dvh; display: grid; place-items: center; align-content: center; gap: 16px; padding: 16px; background: #f3fbfe; }
.big { padding: 48px 48px 16px; }
.sizes { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 18px; padding: 28px 24px 14px; border-radius: 20px; }
.all { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 28px 8px; width: min(100%, 1120px); padding: 40px 16px 20px; border-radius: 20px; }
.all figure { display: grid; justify-items: center; gap: 6px; margin: 0; font-weight: 700; }
.sang { background: #fff; color: #1c2b36; }
.toi { background: #101a22; color: #eaf2f7; }
.xanh { background: #1a6bee; }
.stage { width: min(80vw, 320px); background: #e3f6fc; border-radius: 16px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.row button { min-height: 44px; padding: 0 14px; border-radius: 12px; border: 2px solid #cbe8f2; background: #fff; font: inherit; font-weight: 800; cursor: pointer; }
.row button.on { border-color: #00577c; color: #00577c; }
</style>
