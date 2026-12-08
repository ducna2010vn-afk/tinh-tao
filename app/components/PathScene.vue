<script setup lang="ts">
// Cảnh trang trí lộ trình vẽ bằng Rive (public/scenes/<tên>.riv, dựng bởi scripts/make-scenes-riv.mjs).
// Chỉ dựng Rive khi cảnh sắp vào màn hình, huỷ khi đã ra xa (lộ trình có tới 24 cảnh). Chạm: nảy kiểu thạch + âm riêng.
// Ảnh SVG cùng hình hiện trong lúc tải và khi bật giảm chuyển động.
import { Rive, RuntimeLoader, Layout, Fit, Alignment } from '@rive-app/canvas-lite'
import wasmUrl from '@rive-app/canvas-lite/rive.wasm?url'
const props = defineProps<{ name: string; size?: number }>()
const { play } = useSound()
const SOUND: Record<string, 'ring' | 'coin' | 'pop' | 'chirp'> = { piggy: 'coin', gold: 'coin', atm: 'coin', register: 'coin', vault: 'coin', videocall: 'ring', tv: 'ring', router: 'ring' }
RuntimeLoader.setWasmUrl(wasmUrl)
Rive.suppressDeprecationWarnings = ['state-machine-inputs']
const el = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
let rive: Rive | null = null, poke: any = null, io: IntersectionObserver | undefined

function mount() {
  if (rive || !canvas.value) return
  rive = new Rive({
    src: `/scenes/${props.name}.riv`, canvas: canvas.value, stateMachine: 'Scene', autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
    onLoad: () => {
      if (!rive) return
      rive.resizeDrawingSurfaceToCanvas()
      poke = rive.stateMachineInputs('Scene')?.find(i => i.name === 'poke') ?? null
      ready.value = true
    },
  })
}
function unmount() { rive?.cleanup(); rive = null; poke = null; ready.value = false }
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !el.value) return
  io = new IntersectionObserver(([e]) => (e!.isIntersecting ? mount() : unmount()), { rootMargin: '240px 0px' })
  io.observe(el.value)
})
onBeforeUnmount(() => { io?.disconnect(); unmount() })
function tap() { poke?.fire(); play(SOUND[props.name] ?? 'pop') }
</script>

<template>
  <span ref="el" class="scene" :style="{ width: (size ?? 110) + 'px', height: (size ?? 110) + 'px' }" aria-hidden="true" @click.stop="tap">
    <canvas ref="canvas" :class="{ on: ready }" />
    <img :src="`/scenes/${name}.svg`" alt="" :class="{ off: ready }" draggable="false">
  </span>
</template>

<style scoped>
.scene { position: relative; display: inline-block; cursor: pointer; -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none; }
canvas, img { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; transition: opacity 200ms var(--ease); }
canvas { opacity: 0; }
canvas.on { opacity: 1; }
img.off { opacity: 0; }
</style>
