<script setup lang="ts">
const { state } = useStore()
const features = useFeatures()
const { lang } = useT()
const open = ref(false)
const btn = ref<HTMLElement | null>(null)
const pos = ref({ top: 0, left: 0 })
const LANGS = [{ id: 'vi', name: 'Tiếng Việt', code: 'VI' }, { id: 'en', name: 'English', code: 'EN' }] as const

function toggle() {
  open.value = !open.value
  if (!open.value || !btn.value) return
  const r = btn.value.getBoundingClientRect()
  pos.value = { top: r.bottom + 8, left: Math.min(Math.max(8, r.right - 200), innerWidth - 208) }
  nextTick(() => document.querySelector<HTMLElement>('.lang-menu [aria-checked="true"]')?.focus())
}
function nav(e: KeyboardEvent) {
  const items = [...document.querySelectorAll<HTMLElement>('.lang-menu button')]
  const k = items.indexOf(document.activeElement as HTMLElement)
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(k + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus() }
  else if (e.key === 'Escape' || e.key === 'Tab') { open.value = false; if (e.key === 'Escape') btn.value?.focus() }
}
function pick(l: 'vi' | 'en') {
  open.value = false
  if (l === lang.value) return
  state.value.settings.lang = l
  $fetch('/api/dem', { method: 'POST', body: { k: `doi:${l}` } }).catch(() => {})
}
const close = (e: Event) => { if (open.value && !(e.target as Element).closest?.('.lang-menu, .lang-btn')) open.value = false }
onMounted(() => addEventListener('pointerdown', close))
onBeforeUnmount(() => removeEventListener('pointerdown', close))
</script>

<template>
  <span v-if="features.en" class="lang" data-no-tr>
    <button ref="btn" type="button" class="lang-btn" :aria-expanded="open" aria-haspopup="menu" :aria-label="lang === 'en' ? 'Language: English' : 'Ngôn ngữ: Tiếng Việt'" @click="toggle">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9S9.4 5.5 12 3z" /></svg>
      <b>{{ lang === 'en' ? 'EN' : 'VI' }}</b>
    </button>
    <Teleport to="body"><Transition name="lang-pop">
      <div v-if="open" class="lang-menu" role="menu" @keydown="nav" :style="{ top: pos.top + 'px', left: pos.left + 'px' }" data-no-tr>
        <button v-for="l in LANGS" :key="l.id" type="button" role="menuitemradio" :aria-checked="lang === l.id" @click="pick(l.id)">
          <span class="code">{{ l.code }}</span>{{ l.name }}
          <svg v-if="lang === l.id" class="tick" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
        </button>
      </div>
    </Transition></Teleport>
  </span>
</template>

<style scoped>
.lang { display: inline-flex; }
.lang-btn { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; height: 38px; padding: 0 12px 0 10px; border-radius: 999px; font: inherit; cursor: pointer;
  color: var(--heading); border: 2px solid var(--border); background: var(--card); box-shadow: 0 3px 0 var(--border);
  transition: transform 120ms var(--ease), box-shadow 120ms var(--ease), border-color 160ms var(--ease); }
.lang-btn:hover, .lang-btn[aria-expanded='true'] { border-color: color-mix(in srgb, var(--brand) 45%, var(--border)); }
.lang-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--border); }
.lang-btn b { font-weight: 900; font-size: calc(15px * var(--k)); letter-spacing: 0.02em; }
.lang-btn svg { color: var(--brand-ink); }
@media (max-width: 400px) { .lang-btn { padding: 0 9px; gap: 4px; } }
@media (max-width: 379px) { .lang-btn svg { display: none; } .lang-btn { padding: 0 10px; min-width: 44px; justify-content: center; } }
.lang-btn:focus-visible, .lang-menu button:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
</style>

<style>
.lang-menu { position: fixed; z-index: 60; width: 200px; padding: 6px; border-radius: 16px; background: var(--card); border: 1px solid var(--border); box-shadow: 0 18px 40px -12px rgba(0, 0, 0, 0.35), 0 2px 8px rgba(0, 0, 0, 0.12); }
.lang-menu button { width: 100%; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 10px; border: 0; border-radius: 10px; background: none; color: var(--heading); font: inherit; font-weight: 800; text-align: left; cursor: pointer; transition: background-color 120ms var(--ease); }
.lang-menu button:hover { background: var(--surface); }
.lang-menu .code { width: 30px; height: 22px; display: grid; place-items: center; border-radius: 6px; background: var(--surface); color: var(--text); font-size: 12px; font-weight: 900; letter-spacing: 0.04em; }
.lang-menu .tick { margin-left: auto; color: var(--brand-ink); }
.lang-pop-enter-active, .lang-pop-leave-active { transition: opacity 160ms var(--ease), transform 160ms var(--ease); transform-origin: top right; }
.lang-pop-enter-from, .lang-pop-leave-to { opacity: 0; transform: scale(0.96) translateY(-4px); }
</style>
