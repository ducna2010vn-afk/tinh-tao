<script setup lang="ts">
import type { Film } from '~/utils/film'
const route = useRoute()
const router = useRouter()
const { state } = useStore()
const { user, ready } = useAccount()
const features = useFeatures()
const { lang } = useT()
const c = Number(route.query.c)
const tiep = typeof route.query.tiep === 'string' && /^\d{1,2}-\d{1,2}$/.test(route.query.tiep) ? route.query.tiep : ''
const film = ref<Film | null>(null)
const err = ref('')
const id = `c${c}`
const cacheKey = () => `phim:${id}:${lang.value}`


const send = (body: Record<string, unknown>) => $fetch(`/api/phim/${id}/xem`, { method: 'POST', body: user.value ? body : { ...body, guest: { player: state.value.player, age: state.value.profile?.age, consent: !!state.value.profile?.consent } } }).catch(() => {})
function mark(pct: number) {
  const s = state.value as any
  s.seen = { ...s.seen, [id]: Math.max(s.seen?.[id] ?? 0, pct) }
}
onMounted(async () => {
  if (!ready.value) await new Promise<void>(r => { const stop = watch(ready, v => { if (v) { stop(); r() } }) })
  if (!features.value.phim || (c >= 7 && !features.value.nhi) || !(c >= 1 && c <= 10)) return router.replace('/')
  try {
    const f = await $fetch<Film & { v: number }>(`/api/phim/${id}`, { query: lang.value === 'en' ? { lang: 'en' } : {} })
    film.value = f
    try { localStorage.setItem(cacheKey(), JSON.stringify(f)) } catch {}
  } catch (e: any) {
    const saved = localStorage.getItem(cacheKey())
    try { if (saved && !e?.response) film.value = JSON.parse(saved) } catch {}
    if (!film.value) return leave()
  }
  send({ pct: 0 })
})
function leave() { router.replace(tiep ? { path: '/choi', query: { bai: tiep } } : '/') }
let done = false
function finished() { if (done) return; done = true; mark(100); send({ pct: 100 }) }
function ended() { finished(); leave() }
function skipped(sec: number, pct: number) { mark(Math.max(1, pct)); send({ pct, bo: sec }); leave() }
</script>

<template>
  <FilmPlayer v-if="film" :film="film" :next="tiep" @done="finished" @end="ended" @skip="skipped" />
  <div v-else class="wait" aria-busy="true" />
</template>

<style scoped>
.wait { position: fixed; inset: 0; background: color-mix(in srgb, var(--brand) 14%, #0b1416); }
</style>
