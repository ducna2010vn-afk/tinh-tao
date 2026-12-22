<script lang="ts">
import atlas from '~/assets/vet/atlas.json'
import big from '~/assets/vet/atlas-640.webp'
import small from '~/assets/vet/atlas-320.webp'
export type { Mood } from '~/utils/vetRig'
// canvas rộng hơn khung để cánh dang và cú nhảy không bị cắt: chừa 10% hai bên, 17% phía trên, 3% phía dưới
const PAD = { x: 64, top: 108, side: 768 }
</script>

<script setup lang="ts">
import { VET_MOODS, vetDraw, vetMood, vetPoke, vetState, vetStep, type Mood, type VetAtlas } from '~/utils/vetRig'
const props = defineProps<{ mood?: Mood; size?: number; noTap?: boolean; noShadow?: boolean }>()
const { play } = useSound()
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
const calm = useMedia('(prefers-reduced-motion: reduce)')
const px = computed(() => props.size ?? 96)
const mood = computed<Mood>(() => (VET_MOODS.includes(props.mood!) ? props.mood! : 'idle'))
const mini = computed(() => px.value <= 60)
const still = computed(() => mini.value || calm.value)
const state = vetState(mood.value)
let img: HTMLImageElement | null = null, g: CanvasRenderingContext2D | null = null, turn = 0
const loop = useRigLoop(canvas, (dt) => { vetStep(state, dt); paint() })

function paint() {
  const c = canvas.value
  if (!c || !g || !img) return
  const k = c.width / PAD.side
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height)
  g.setTransform(k, 0, 0, k, PAD.x * k, PAD.top * k)
  vetDraw(g, img, atlas as unknown as VetAtlas, state, img.naturalWidth / 2048, { shadow: !props.noShadow })
  ready.value = true
}
async function setup() {
  const me = ++turn
  loop.run(false); ready.value = false; g = null
  await nextTick()
  const c = canvas.value
  if (!c || still.value) return
  c.width = c.height = Math.round(px.value * 2 * PAD.side / atlas.px) // luôn vẽ gấp đôi: đủ nét cho màn 2x, đỡ răng cưa ở màn 1x
  img = await sheet(px.value > 180 ? big : small).catch(() => null)
  if (me !== turn || !img) return
  g = c.getContext('2d')
  if (!g) return
  g.imageSmoothingQuality = 'high'; state.t = 0; loop.run(true)
}
onMounted(setup)
watch([px, still], setup)
watch(mood, (m) => { vetMood(state, m); loop.wake() })
onBeforeUnmount(() => { turn++ })
let resting = false
function poke() {
  if (resting || props.noTap) return
  resting = true; play('chirp'); vetPoke(state); loop.wake(1500)
  setTimeout(() => (resting = false), 1000)
}
</script>

<template>
  <span class="vet" :style="{ width: px + 'px', height: px + 'px' }" @click="poke">
    <img v-if="mini" :src="`/vet/mini-${mood}.webp`" alt="" draggable="false">
    <template v-else>
      <img v-show="!ready" :src="`/vet/${mood}-320.webp`" :srcset="`/vet/${mood}-320.webp 320w, /vet/${mood}-640.webp 640w`" :sizes="px + 'px'" alt="" draggable="false">
      <canvas v-if="!still" ref="canvas" :class="{ on: ready }" aria-hidden="true" />
    </template>
  </span>
</template>

<style scoped>
.vet { position: relative; display: inline-block; flex: none; cursor: pointer; vertical-align: middle; }
img { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
canvas { position: absolute; left: -10%; top: -16.875%; width: 120%; height: 120%; pointer-events: none; opacity: 0; }
canvas.on { opacity: 1; }
</style>
