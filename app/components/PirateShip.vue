<script setup lang="ts">
import tranh from '~/assets/hai-tac.webp'
import khung from '~/assets/hai-tac.json'
import type { Atlas } from '~/utils/rig'
import { haiTacDraw, haiTacHit, haiTacMood, haiTacState, haiTacStep } from '~/utils/haiTacRig'
const props = defineProps<{ mood: number }>()
const atlas = khung as unknown as Atlas, [W, H] = atlas.info.tau.khung as [number, number]
const calm = useMedia('(prefers-reduced-motion: reduce)')
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
const state = haiTacState(props.mood)
let img: HTMLImageElement | null = null, ro: ResizeObserver | undefined
const loop = useRigLoop(canvas, (dt) => { haiTacStep(state, dt); paint() })

function paint() {
  const c = canvas.value, g = c?.getContext('2d')
  if (!c || !g || !img) return
  const px = Math.min(1520, Math.round(c.clientWidth * 2)) || W
  if (c.width !== px || c.height !== Math.round(px * H / W)) { c.width = px; c.height = Math.round(px * H / W) }
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.scale(px / W, px / W)
  haiTacDraw(g, img, atlas, calm.value ? haiTacState(props.mood, 1) : state)
  ready.value = true
}
const sync = () => { loop.run(!!img && !calm.value); paint() }
onMounted(async () => {
  ro = new ResizeObserver(paint); ro.observe(canvas.value!)
  img = await sheet(tranh).catch(() => null); if (canvas.value) sync()
})
watch(() => props.mood, (m) => { haiTacMood(state, m); loop.wake(); if (calm.value) paint() })
watch(calm, sync)
onBeforeUnmount(() => ro?.disconnect())
defineExpose({ hit: () => { haiTacHit(state); loop.wake() } })
</script>

<template>
  <canvas ref="canvas" class="ship" :class="{ on: ready }" :style="{ aspectRatio: `${W} / ${H}` }" aria-hidden="true" />
</template>

<style scoped>
.ship { display: block; width: 100%; opacity: 0; transition: opacity 200ms var(--ease); }
.ship.on { opacity: 1; }
</style>
