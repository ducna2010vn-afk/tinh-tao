<script setup lang="ts">
import { NGUOI, NGUOI_POSES, type Pose, type Who } from '~/utils/nguoiRig'
import type { Mood } from '~/components/Vet.vue'
if (!import.meta.dev) navigateTo('/')
const route = useRoute()
// ?f=vet | nguoi | nguoi/<ai> | hai-tac
const f = computed(() => String(route.query.f ?? 'vet'))
const who = computed(() => f.value.replace(/^nguoi\//, '') as Who)
const pose = ref<Pose>((route.query.pose as Pose) ?? 'idle')
const talk = ref(route.query.talk === '1')
const TEN: Record<Who, string> = { be: 'Bé', teen: 'Lan', 'teen-nam': 'Minh, Hùng', 'nguoi-lon': 'Anh Tuấn', 'nguoi-lon-nu': 'Chị Mai', ba: 'Bà Hoa' }
const TU_THE: Record<Pose, string> = { idle: 'đứng nghỉ', phone: 'xem điện thoại', surprised: 'ngạc nhiên', worried: 'lo lắng', think: 'suy nghĩ', relieved: 'nhẹ nhõm', no: 'từ chối', point: 'chỉ' }
const TAU = ['đang tới', 'chờ trả lời', 'đắc ý', 'thua', 'thắng']
const tau = ref(Number(route.query.mood) || 0)
const ship = ref<{ hit: () => void } | null>(null)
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
    <template v-else-if="f === 'hai-tac'">
      <div class="tau"><PirateShip ref="ship" :mood="tau" /></div>
      <div class="row"><button v-for="(ten, i) in TAU" :key="i" :class="{ on: i === tau }" :data-mood="i" @click="tau = i">{{ ten }}</button><button data-hit @click="ship?.hit(); tau = 3">trúng đạn</button></div>
      <div v-for="nen in ['sang', 'toi']" :key="nen" class="all" :class="nen"><figure v-for="(ten, i) in TAU" :key="i"><PirateShip :mood="i" /><figcaption>{{ ten }}</figcaption></figure></div>
    </template>
    <template v-else>
      <div class="row">
        <button v-for="p in NGUOI_POSES" :key="p" :class="{ on: p === pose }" :data-pose="p" @click="pose = p">{{ TU_THE[p] }}</button>
        <button :class="{ on: talk }" data-talk @click="talk = !talk">nói</button>
      </div>
      <FilmActor v-if="f !== 'nguoi'" class="stage" :who="who" :pose="pose" :talk="talk" />
      <div v-for="nen in f === 'nguoi' ? ['sang', 'toi'] : []" :key="nen" class="all six" :class="nen"><figure v-for="w in NGUOI" :key="w"><FilmActor :who="w" :pose="pose" :talk="talk" /><figcaption>{{ TEN[w] }}</figcaption></figure></div>
      <div v-for="nen in f === 'nguoi' ? ['sang'] : []" :key="`${nen}-het`" class="all eight" :class="nen"><template v-for="w in NGUOI" :key="w"><FilmActor v-for="p in NGUOI_POSES" :key="p" :who="w" :pose="p" /></template></div>
    </template>
  </div>
</template>

<style scoped>
.xem { min-height: 100dvh; display: grid; place-items: center; align-content: center; gap: 16px; padding: 16px; background: #f3fbfe; }
.big { padding: 48px 48px 16px; }
.sizes { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 18px; padding: 28px 24px 14px; border-radius: 20px; }
.all { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 28px 8px; align-items: end; width: min(100%, 1120px); padding: 40px 16px 20px; border-radius: 20px; }
.all figure { display: grid; justify-items: center; gap: 6px; margin: 0; font-weight: 700; }
.sang { background: #fff; color: #1c2b36; }
.toi { background: #101a22; color: #eaf2f7; }
.xanh { background: #1a6bee; }
.stage { width: min(80vw, 320px); background: #e3f6fc; border-radius: 16px; }
.tau { width: min(100%, 760px); background: #14507a; border-radius: 20px; }
.six { grid-template-columns: repeat(6, 1fr); }
.six .actor { width: 100%; }
.eight { grid-template-columns: repeat(8, 1fr); }
.eight .actor { width: 100%; }
.row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.row button { min-height: 44px; padding: 0 14px; border-radius: 12px; border: 2px solid #cbe8f2; background: #fff; font: inherit; font-weight: 800; cursor: pointer; }
.row button.on { border-color: #00577c; color: #00577c; }
</style>
