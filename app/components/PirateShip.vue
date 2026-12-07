<script setup lang="ts">
// Tàu và vẹt hải tặc vẽ bằng Rive (public/pirate.riv, dựng bởi scripts/make-pirate-riv.mjs). Cách tải giống Vet.vue.
// mood: 0 lướt vào, 1 chờ, 2 đắc ý, 3 tức tối, 4 khoái chí. hit(): tàu rung. Giảm chuyển động: chỉ hiện ảnh tĩnh pirate.svg.
import { Rive, RuntimeLoader, Layout, Fit, Alignment } from '@rive-app/canvas-lite'
import wasmUrl from '@rive-app/canvas-lite/rive.wasm?url'
const props = defineProps<{ mood: number }>()
RuntimeLoader.setWasmUrl(wasmUrl)
Rive.suppressDeprecationWarnings = ['state-machine-inputs']
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
let rive: Rive | null = null, gone = false
const inputs: Record<string, any> = {}
onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !canvas.value) return
  rive = new Rive({
    src: '/pirate.riv', canvas: canvas.value, stateMachines: 'Pirate', autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
    onLoad: () => {
      if (!rive || gone) return
      rive.resizeDrawingSurfaceToCanvas()
      for (const i of rive.stateMachineInputs('Pirate') ?? []) inputs[i.name] = i
      if (inputs.mood) inputs.mood.value = props.mood
      ready.value = true
    },
  })
})
watch(() => props.mood, m => { if (inputs.mood) inputs.mood.value = m })
onBeforeUnmount(() => { gone = true; rive?.cleanup(); rive = null })
defineExpose({ hit: () => inputs.hit?.fire() })
</script>

<template>
  <div class="ship" aria-hidden="true">
    <canvas ref="canvas" :class="{ on: ready }" />
    <img src="/pirate.svg" alt="" :class="{ off: ready }" draggable="false">
  </div>
</template>

<style scoped>
.ship { position: relative; width: 100%; aspect-ratio: 420 / 320; }
canvas, img { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; transition: opacity 200ms var(--ease); }
canvas { opacity: 0; }
canvas.on { opacity: 1; }
img.off { opacity: 0; }
</style>
