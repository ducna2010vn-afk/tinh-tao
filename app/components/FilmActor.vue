<script lang="ts">
export const NGUOI_POSES = ['idle', 'phone', 'surprised', 'worried', 'think', 'relieved', 'no', 'point'] as const
export type Pose = (typeof NGUOI_POSES)[number]
export type Who = 'be' | 'teen' | 'nguoi-lon' | 'ba'
const files = new Map<string, Promise<ArrayBuffer>>()
const load = (who: string) => {
  if (!files.has(who)) files.set(who, fetch(`/nguoi/${who}.riv`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(who)))).catch(e => { files.delete(who); throw e }))
  return files.get(who)!
}
</script>
<script setup lang="ts">
import { Rive, RuntimeLoader, Layout, Fit, Alignment } from '@rive-app/canvas-lite'
import wasmUrl from '@rive-app/canvas-lite/rive.wasm?url'
const props = defineProps<{ who: Who; pose?: Pose; talk?: boolean; paused?: boolean }>()
RuntimeLoader.setWasmUrl(wasmUrl)
Rive.suppressDeprecationWarnings = ['state-machine-inputs']
const still = useMedia('(prefers-reduced-motion: reduce)')
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
let rive: Rive | null = null
let gone = false
const inputs: Record<string, any> = {}
const apply = () => {
  if (inputs.pose) inputs.pose.value = Math.max(0, NGUOI_POSES.indexOf(props.pose ?? 'idle'))
  if (inputs.talk) inputs.talk.value = props.talk ? 1 : 0
}
let seq = 0
async function start() {
  const my = ++seq
  rive?.cleanup(); rive = null; ready.value = false
  if (still.value) return
  const buffer = await load(props.who).catch(() => null)
  if (my !== seq || !canvas.value || !buffer || gone) return
  rive = new Rive({
    buffer, canvas: canvas.value, stateMachine: 'Nguoi', autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }),
    onLoad: () => {
      if (!rive) return
      rive.resizeDrawingSurfaceToCanvas(Math.min(2, devicePixelRatio || 1))
      for (const i of rive.stateMachineInputs('Nguoi') ?? []) inputs[i.name] = i
      apply()
      if (props.paused) rive.pause()
      ready.value = true
    },
  })
}
const fit = () => rive?.resizeDrawingSurfaceToCanvas(Math.min(2, devicePixelRatio || 1))
let ro: ResizeObserver | undefined
onMounted(() => { start(); if (canvas.value) { ro = new ResizeObserver(() => { if (ready.value) fit() }); ro.observe(canvas.value) } })
watch(() => props.who, start)
watch(still, start)
watch(() => [props.pose, props.talk], apply)
watch(() => props.paused, p => { if (!rive || !ready.value) return; if (p) rive.pause(); else rive.play() })
onBeforeUnmount(() => { gone = true; ro?.disconnect(); rive?.cleanup(); rive = null })
defineExpose({ resize: fit })
</script>

<template>
  <span class="actor">
    <canvas ref="canvas" class="rive" :class="{ on: ready }" aria-hidden="true" />
    <img :src="`/nguoi/${who}.svg`" alt="" class="still" :class="{ off: ready }" draggable="false">
  </span>
</template>

<style scoped>
.actor { position: relative; display: inline-block; aspect-ratio: 240 / 300; }
.rive, .still { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; transition: opacity 220ms var(--ease); }
.rive { opacity: 0; }
.rive.on { opacity: 1; }
.still.off { opacity: 0; }
</style>
