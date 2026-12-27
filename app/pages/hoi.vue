<script setup lang="ts">
type Case = { k?: string; c?: string; s?: string; m?: string; x?: string }
const route = useRoute()
const d = ref<Case>({})
const { t } = useT()
const state = ref<'loading' | 'ok' | 'bad'>('loading')
onMounted(async () => {
  const id = route.query.id as string | undefined
  try {
    d.value = id ? await $fetch<Case>(`/api/help/${encodeURIComponent(id)}`) : JSON.parse(decodeURIComponent(location.hash.slice(1)))
    state.value = typeof d.value.m === 'string' && d.value.m.length < 4000 ? 'ok' : 'bad'
  } catch { state.value = 'bad' }
})
const verdict = ref<'' | 'LỪA ĐẢO' | 'AN TOÀN'>('')
const reply = computed(() => verdict.value === 'LỪA ĐẢO' ? 'Cái này LỪA ĐẢO đấy! Đừng bấm link, đừng chuyển tiền, đừng đọc mã cho ai nhé.' : 'Mình xem rồi, cái này AN TOÀN, cứ yên tâm nhé.')
const sent = ref(false)
const night = useNight()
const out = ref<HTMLElement | null>(null)
watch(verdict, () => nextTick(() => out.value?.scrollIntoView({ block: 'nearest' })))
async function send() {
  try { if (navigator.share) await navigator.share({ text: t(reply.value) }); else await navigator.clipboard.writeText(t(reply.value)) } catch {  }
  sent.value = true
}
</script>

<template>
  <div class="helper" :class="{ duo: state === 'ok' }">
    <header><span class="isle"><img :src="`/art/be/1${night ? '-dem' : ''}.webp`" alt=""><Vet :size="84" mood="think" no-shadow /></span><div><h1>Người thân nhờ bạn xem giúp</h1><small>Không cần cài đặt, không cần đăng nhập</small></div></header>
    <p v-if="state === 'loading'" class="note">Đang mở tình huống…</p>
    <div v-else-if="state === 'bad'" class="bad panel-3d"><img src="/art/thuong/pop-nguoi-than.webp" alt=""><p>Link đã hết hạn hoặc không đúng. Nhờ người gửi bấm gửi lại nhé.</p></div>
    <template v-else>
      <p v-if="d.x" class="note say">{{ d.x }}</p>
      <PhoneScene v-if="d.k !== 'call'" :item="{ channel: d.c, sender: d.s, message: d.m } as any" />
      <div v-else class="callbox"><small><Art name="goi" :size="40" /> Cuộc gọi từ {{ d.s || 'số lạ' }}</small><p>“{{ d.m }}”</p></div>

      <div class="side">
      <h2>Kết luận của bạn</h2>
      <div class="row">
        <button class="btn red" :aria-pressed="verdict === 'LỪA ĐẢO'" :class="{ dim: verdict === 'AN TOÀN' }" @click="verdict = 'LỪA ĐẢO'"><Icon name="warn" :size="20" /> Lừa đảo</button>
        <button class="btn green" :aria-pressed="verdict === 'AN TOÀN'" :class="{ dim: verdict === 'LỪA ĐẢO' }" @click="verdict = 'AN TOÀN'"><Icon name="shield" :size="20" /> An toàn</button>
      </div>
      <div v-if="verdict" ref="out" class="out">
        <p class="reply pop panel-3d">“{{ reply }}”</p>
        <button class="btn shine" @click="send"><Icon name="forward" :size="20" /> {{ sent ? 'Đã chép, gửi lại lần nữa' : 'Gửi trả lời' }}</button>
      </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.helper { max-width: 600px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px var(--pad-b); display: flex; flex-direction: column; gap: 16px; }
header { display: flex; align-items: center; gap: 14px; }
.isle { position: relative; flex: none; width: 114px; height: 120px; margin-left: -6px; }
.isle img { position: absolute; left: 0; bottom: 0; width: 100%; }
.isle .vet { position: absolute; left: 50%; bottom: 30px; translate: -50% 0; }
h1 { font-size: calc(27px * var(--k)); line-height: 1.2; }
header small { display: block; margin-top: 4px; color: var(--muted); font-size: calc(17px * var(--k)); line-height: 1.35; }
h2 { font-size: calc(24px * var(--k)); margin-top: 8px; text-align: center; }
.note { position: relative; margin: 0; padding: 16px 20px; border-radius: 22px; background: var(--card); box-shadow: var(--float); color: var(--heading); font-weight: 700; }
.side { display: grid; gap: 16px; }
.bad { display: grid; justify-items: center; gap: 12px; padding: 24px 22px; text-align: center; }
.bad { padding-top: 0; margin-top: 44px; } .bad img { width: 260px; max-width: 86%; margin-top: -44px; } .bad p { margin: 0; font-size: calc(20px * var(--k)); font-weight: 700; }
.callbox { border-radius: 26px; box-shadow: var(--float); padding: 20px; background: var(--card); }
.callbox small { display: flex; gap: 12px; align-items: center; color: var(--muted); font-size: calc(17px * var(--k)); font-weight: 700; } .callbox p { margin: 10px 0 0; font-size: calc(21px * var(--k)); }
.row { display: grid; grid-template-columns: repeat(auto-fit, minmax(calc(136px * var(--k)), 1fr)); gap: 12px; }
.row .btn { min-height: 64px; padding-inline: 10px; }
/* câu không chọn lùi lại thành nút trắng, chữ vẫn đọc được */
.btn.dim { --c: var(--card); --lip: var(--edge); --ink: var(--muted); box-shadow: inset 0 0 0 2px var(--border), 0 var(--h) 0 var(--lip); }
.out { display: grid; gap: 14px; scroll-margin-bottom: var(--pad-b); }
.reply { margin: 0; padding: 18px 20px; text-align: center; font-size: calc(20px * var(--k)); font-weight: 700; color: var(--heading); }
@media (min-width: 900px) and (min-height: 560px) {
  .duo { max-width: 1040px; min-height: 100dvh; display: grid; grid-template: auto auto 1fr / minmax(0, 420px) minmax(0, 1fr); gap: 20px 64px; align-content: center; padding-block: 32px; }
  .duo > * { grid-column: 2; }
  .duo > .phone { grid-area: 1 / 1 / 4 / 2; align-self: center; justify-self: center; max-height: calc(100dvh - 64px); }
  .duo > .callbox { grid-column: 2; }
  .duo:has(> .callbox) { max-width: 640px; grid-template-columns: 1fr; } .duo:has(> .callbox) > * { grid-column: 1; }
  .duo .side { align-self: start; }
  h1 { font-size: calc(34px * var(--k)); }
}
</style>
