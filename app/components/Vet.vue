<script lang="ts">
// Tải vet.riv một lần cho cả trang: các lần ló ra sau dựng ngay, không nháy từ ảnh tĩnh sang hoạt ảnh.
let file: Promise<ArrayBuffer> | null = null
const vetFile = () => (file ??= fetch('/vet.riv').then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('vet.riv')))).catch(e => { file = null; throw e }))
export type Mood = 'idle' | 'happy' | 'sad' | 'wave' | 'surprised' | 'think' | 'determined' | 'lookLeft' | 'lookRight' | 'sleep'
</script>

<script setup lang="ts">
import { Rive, RuntimeLoader, Layout, Fit, Alignment } from '@rive-app/canvas-lite'
import wasmUrl from '@rive-app/canvas-lite/rive.wasm?url'
// Vẹt Ớt vẽ bằng Rive (public/vet.riv, dựng bởi scripts/make-vet-riv.mjs). Máy trạng thái "Vet": số mood + kích hoạt poke.
// public/vet.svg là hình dự phòng trong lúc tải hoặc khi trình duyệt không chạy được Rive.
const MOODS: Mood[] = ['idle', 'happy', 'sad', 'wave', 'surprised', 'think', 'determined', 'lookLeft', 'lookRight', 'sleep'] // cùng thứ tự với make-vet-riv.mjs
// noTap: chỗ đặt vẹt tự xử lý cú chạm (vd. trang Học đổi sang vẫy cánh), để không chồng hai hoạt ảnh lên nhau.
// (prop boolean vắng mặt luôn là false trong Vue, nên đặt tên theo nghĩa phủ định)
const props = defineProps<{ mood?: Mood; size?: number; noTap?: boolean }>()
const { play } = useSound()
RuntimeLoader.setWasmUrl(wasmUrl)
Rive.suppressDeprecationWarnings = ['state-machine-inputs'] // máy trạng thái tự dựng dùng input, chưa dùng data binding
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
let rive: Rive | null = null
const inputs: Record<string, any> = {}
const setMood = (m?: Mood) => { if (inputs.mood) inputs.mood.value = MOODS.indexOf(m ?? 'idle') }
onMounted(async () => {
  const buffer = await vetFile().catch(() => null)
  if (!canvas.value || !buffer || gone) return // đã rời trang trong lúc chờ tải
  rive = new Rive({
    buffer, canvas: canvas.value, stateMachine: 'Vet', autoplay: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
    onLoad: () => {
      if (!rive) return
      rive.resizeDrawingSurfaceToCanvas()
      for (const i of rive.stateMachineInputs('Vet') ?? []) inputs[i.name] = i
      setMood(props.mood)
      ready.value = true
    },
  })
})
watch(() => props.mood, setMood)
watch(() => props.size, () => nextTick(() => rive?.resizeDrawingSurfaceToCanvas()))
let gone = false
onBeforeUnmount(() => { gone = true; rive?.cleanup(); rive = null })
// Chạm vào Ớt: kêu, nhảy lên, vỗ cánh.
let busy = false
function poke() {
  if (busy || props.noTap) return
  busy = true
  play('chirp')
  inputs.poke?.fire()
  setTimeout(() => (busy = false), 800)
}
</script>

<template>
  <span class="vet" :style="{ width: (size ?? 96) + 'px', height: (size ?? 96) + 'px' }" @click="poke">
    <!-- artboard 260×290; khung hiển thị ứng với vùng x 10–250, y 50–290 → canvas tràn ra ngoài để còn chỗ nhảy, giơ cánh -->
    <canvas ref="canvas" class="rive" :class="{ on: ready }" aria-hidden="true" />
    <img src="/vet.svg" alt="" class="still" :class="{ off: ready }" draggable="false">
  </span>
</template>

<style scoped>
.vet { position: relative; display: inline-block; flex: none; cursor: pointer; vertical-align: middle; }
.rive { position: absolute; left: calc(-100% * 10 / 240); top: calc(-100% * 50 / 240); width: calc(100% * 260 / 240); height: calc(100% * 290 / 240); pointer-events: none; opacity: 0; transition: opacity 220ms cubic-bezier(0.22, 1, 0.36, 1); }
.rive.on { opacity: 1; }
/* ảnh tĩnh mờ dần khi Rive đã vẽ, để không thấy chỗ đổi */
.still { position: absolute; inset: 0; width: 100%; height: 100%; transition: opacity 220ms cubic-bezier(0.22, 1, 0.36, 1); pointer-events: none; }
.still.off { opacity: 0; }
</style>
