<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const lost = computed(() => props.error.statusCode === 404)
const night = useNight()
const size = useMedia('(min-width: 900px) and (min-height: 620px)')
const home = () => clearError({ redirect: '/' })
const reload = () => location.reload()
useHead({ title: () => (lost.value ? 'Không tìm thấy trang này' : 'Có trục trặc rồi') })
</script>

<template>
  <div class="err">
    <SkyBg />
    <div class="scene" aria-hidden="true">
      <img v-if="lost" class="n l" src="/art/so/4.webp" alt="">
      <div class="isle"><img :src="`/art/be/1${night ? '-dem' : ''}.webp`" alt=""><Vet :mood="lost ? 'think' : 'sad'" :size="size ? 260 : 168" no-tap no-shadow /><Art v-if="!lost" class="may" name="matmang" :size="size ? 170 : 110" /></div>
      <img v-if="lost" class="n r" src="/art/so/4.webp" alt="">
    </div>
    <main>
      <h1>{{ lost ? 'Không tìm thấy trang này' : 'Có trục trặc rồi' }}</h1>
      <p>{{ lost ? 'Đường link có thể đã cũ hoặc gõ nhầm.' : 'Tải lại trang là thường chạy tiếp được.' }}</p>
      <button v-if="!lost" class="btn" @click="reload">Tải lại trang</button>
      <button class="btn" :class="{ ghost: !lost }" @click="home">Về trang chính</button>
    </main>
  </div>
</template>

<style scoped>
.err { min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; padding: max(20px, env(safe-area-inset-top)) 20px var(--pad-b); }
.scene { --v: 168px; display: flex; align-items: center; justify-content: center; width: 100%; }
.isle { position: relative; z-index: 1; flex: none; width: calc(var(--v) * 1.3); height: calc(var(--v) * 1.4); margin: 0 calc(var(--v) * -0.16); animation: bob 6s ease-in-out infinite alternate; }
.isle img { position: absolute; left: 0; bottom: 0; width: 100%; }
.isle .vet { position: absolute; left: 50%; bottom: calc(var(--v) * 0.34); translate: -50% 0; }
.n { flex: none; animation: bob 5s ease-in-out -2s infinite alternate; }
img.n { width: calc(var(--v) * 0.52); }
.isle .may { left: auto; bottom: auto; right: -30%; top: -8%; z-index: 1; width: 58%; height: auto; }
.l { rotate: -8deg; } .r { rotate: 8deg; animation-delay: -4s; }
@keyframes bob { from { transform: translateY(-5px); } to { transform: translateY(6px); } }
main { display: flex; flex-direction: column; align-items: center; gap: 10px; width: 100%; max-width: 420px; text-align: center; }
h1 { font-size: calc(30px * var(--k)); }
p { margin: 0 0 12px; font-weight: 600; font-size: calc(19px * var(--k)); }
@media (max-width: 359px) { .scene { zoom: 0.84; } }
@media (min-width: 900px) and (min-height: 620px) { .scene { --v: 260px; } h1 { font-size: calc(42px * var(--k)); } p { font-size: calc(21px * var(--k)); } }
@media (max-height: 500px) and (orientation: landscape) { .err { flex-direction: row; gap: 64px; } .scene { width: auto; zoom: 0.8; } main { max-width: 360px; } }
</style>
