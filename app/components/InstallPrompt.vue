<script setup lang="ts">
const { state } = useStore()
const ev = useState<any>('cai', () => null)
const open = ref(false)
const copied = ref(false)
const sheet = ref<HTMLElement | null>(null)
watch(open, v => { if (v) nextTick(() => sheet.value?.querySelector<HTMLElement>('button')?.focus()) })
const KEY = 'cai:hoi'
const ua = navigator.userAgent
const inApp = /FBAN|FBAV|FB_IAB|Instagram|Zalo/i.test(ua)
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
const mode = computed(() => (inApp ? 'app' : ev.value ? 'android' : ios ? 'ios' : null))
const dem = (k: string) => $fetch('/api/dem', { method: 'POST', body: { k } }).catch(() => {})

onMounted(() => {
  const installed = matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true
  const last = Number(localStorage.getItem(KEY) || 0)
  if (installed || !matchMedia('(pointer: coarse)').matches || Object.keys(state.value.done).length < 1 || Date.now() - last < 14 * 864e5) return
  setTimeout(() => {
    if (!mode.value) return
    open.value = true
    localStorage.setItem(KEY, String(Date.now()))
    dem('cai:hoi')
  }, 1200)
})

function no() { open.value = false; dem('cai:tu-choi') }
async function yes() {
  if (mode.value === 'android') {
    const e = ev.value
    ev.value = null
    open.value = false
    await e.prompt()
    const r = await e.userChoice.catch(() => null)
    dem(r?.outcome === 'accepted' ? 'cai:dong-y' : 'cai:tu-choi')
    return
  }
  dem('cai:dong-y')
  open.value = false
}
async function copy() {
  await navigator.clipboard?.writeText(location.origin).catch(() => {})
  copied.value = true
  dem('cai:dong-y')
}
</script>

<template>
  <Teleport to="body">
  <Transition name="sheet">
    <div v-if="open" class="modal" @click="no">
      <div ref="sheet" class="sheet" role="dialog" aria-modal="true" aria-labelledby="cai-h" tabindex="-1" @click.stop @keydown.esc="no">
        <Vet :size="72" mood="happy" />
        <h2 id="cai-h">Đưa CyberSafe ra màn hình chính</h2>
        <template v-if="mode === 'android'">
          <p>Mở nhanh như một ứng dụng, không cần tải từ chợ ứng dụng.</p>
          <button class="btn" @click="yes">Cài vào máy</button>
        </template>
        <template v-else-if="mode === 'ios'">
          <ol class="steps">
            <li>
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /><path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              <span>Bấm nút <b>Chia sẻ</b> ở thanh dưới của Safari.</span>
            </li>
            <li>
              <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              <span>Chọn <b>Thêm vào MH chính</b>.</span>
            </li>
          </ol>
          <button class="btn" @click="yes">Đã hiểu</button>
        </template>
        <template v-else>
          <p>Ứng dụng này đang mở trang trong khung riêng. Mở bằng Chrome hoặc Safari để cài.</p>
          <button class="btn" @click="copy">{{ copied ? 'Đã chép, dán vào trình duyệt' : 'Chép đường dẫn' }}</button>
        </template>
        <button class="later" @click="no">Để sau</button>
      </div>
    </div>
  </Transition>
  </Teleport>
</template>

<style scoped>
.modal { position: fixed; inset: 0; z-index: 30; background: rgba(11, 34, 38, 0.55); display: flex; align-items: flex-end; }
.sheet { width: 100%; max-width: 640px; margin: 0 auto; background: var(--card); border-radius: 24px 24px 0 0; padding: 18px 18px max(20px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
.sheet h2 { margin: 0; color: var(--heading); font-size: calc(20px * var(--k)); }
.sheet p { margin: 0 0 6px; color: var(--muted); font-weight: 700; }
.steps { list-style: none; padding: 0; margin: 4px 0 8px; display: flex; flex-direction: column; gap: 10px; align-self: stretch; text-align: left; }
.steps li { display: flex; gap: 12px; align-items: center; padding: 10px 12px; border-radius: 14px; background: var(--surface); font-weight: 700; color: var(--heading); }
.steps svg { flex: none; color: var(--brand-ink); }
.btn { align-self: stretch; }
.later { min-height: 44px; border: 0; background: none; color: var(--muted); font: inherit; font-weight: 800; cursor: pointer; }
.sheet-enter-active, .sheet-leave-active { transition: opacity 220ms; }
.sheet-enter-active .sheet { transition: transform 320ms var(--ease); }
.sheet-leave-active .sheet { transition: transform 200ms var(--ease); }
.sheet-enter-from, .sheet-leave-to { opacity: 0; }
.sheet-enter-from .sheet, .sheet-leave-to .sheet { transform: translateY(100%); }
</style>
