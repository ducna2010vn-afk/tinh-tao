<script lang="ts">
import type { Atlas } from '~/utils/rig'
const tranh = import.meta.glob<string>('../assets/nguoi/*.webp', { query: '?url', import: 'default', eager: true })
const khung = import.meta.glob<Atlas>('../assets/nguoi/*.json', { import: 'default' })
// khung nhân vật trong ảnh 800 × 800; canvas rộng hơn để tay chỉ không bị cắt
const BOX = { x: 110, y: 75, w: 580, h: 725 }
</script>

<script setup lang="ts">
import { nguoiDraw, nguoiPose, nguoiState, nguoiStep, type Pose, type Who } from '~/utils/nguoiRig'
const props = defineProps<{ who: Who; pose?: Pose; talk?: boolean; paused?: boolean }>()
const calm = useMedia('(prefers-reduced-motion: reduce)')
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
const state = nguoiState(props.pose)
let img: HTMLImageElement | null = null, atlas: Atlas | null = null, turn = 0, ro: ResizeObserver | undefined
const loop = useRigLoop(canvas, (dt) => { nguoiStep(state, dt); paint() })

function paint() {
  const c = canvas.value, g = c?.getContext('2d')
  if (!c || !g || !img || !atlas) return
  const px = Math.min(1100, Math.round(c.clientWidth * 2)) || 400
  if (c.height !== px) c.width = c.height = px
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px); g.imageSmoothingQuality = 'high'; g.scale(px / atlas.px, px / atlas.px)
  nguoiDraw(g, img, atlas, calm.value ? nguoiState(props.pose, 1) : state)
  ready.value = true
}
const sync = () => { loop.run(!!img && !calm.value && !props.paused); paint() }
async function load() {
  const me = ++turn; ready.value = false; img = null; loop.run(false)
  const at = `../assets/nguoi/${props.who}`
  const got = await Promise.all([sheet(tranh[`${at}.webp`]!), khung[`${at}.json`]!()]).catch(() => null)
  if (me !== turn || !got) return
  [img, atlas] = got; sync()
}
onMounted(() => { load(); ro = new ResizeObserver(paint); ro.observe(canvas.value!) })
watch(() => props.who, load)
watch(() => props.pose, (p) => { nguoiPose(state, p ?? 'idle'); loop.wake(); if (calm.value) paint() })
watch(() => props.talk, (v) => { state.talk = !!v }, { immediate: true })
watch([calm, () => props.paused], sync)
onBeforeUnmount(() => { turn++; ro?.disconnect() })
</script>

<template>
  <span class="actor"><canvas ref="canvas" :class="{ on: ready }" aria-hidden="true" /></span>
</template>

<style scoped>
.actor { position: relative; display: inline-block; aspect-ratio: v-bind('`${BOX.w} / ${BOX.h}`'); }
canvas { position: absolute; left: v-bind('`${-100 * BOX.x / BOX.w}%`'); top: v-bind('`${-100 * BOX.y / BOX.h}%`'); width: v-bind('`${80000 / BOX.w}%`'); height: v-bind('`${80000 / BOX.h}%`'); pointer-events: none; opacity: 0; transition: opacity 200ms var(--ease); }
canvas.on { opacity: 1; }
</style>
