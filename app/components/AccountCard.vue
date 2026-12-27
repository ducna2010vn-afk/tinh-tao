<script setup lang="ts">
import { curLang } from '~/composables/useT'
const { user, login, register, signedIn, logout } = useAccount()
const mode = ref<'login' | 'register' | 'reset'>('login')
const step = ref<'email' | 'code' | 'pass'>('email')
const form = reactive({ email: '', password: '', name: '', code: '' })
const error = ref('')
const busy = ref(false)
const shake = ref(0)
const show = ref(false)
const ticket = ref(''), wait = ref(0)
const vFocus = { mounted: (el: HTMLElement) => el.focus() }
let timer: ReturnType<typeof setInterval> | undefined
onBeforeUnmount(() => clearInterval(timer))

const msg = (e: any) => e?.data?.message || 'Không kết nối được, thử lại nhé'
async function run(fn: () => Promise<void>) {
  error.value = ''; busy.value = true
  try { await fn() } catch (e: any) { error.value = msg(e) } finally { busy.value = false }
}
function go(m: typeof mode.value) { mode.value = m; step.value = 'email'; error.value = ''; form.password = '' }
function countdown(sec: number) {
  wait.value = sec; clearInterval(timer)
  timer = setInterval(() => { if (--wait.value <= 0) clearInterval(timer) }, 1000)
}
const sendCode = () => run(async () => {
  const r = await $fetch<{ resendIn: number }>('/api/auth/code', { method: 'POST', body: { ident: form.email, lang: curLang.value } })
  form.code = ''; step.value = 'code'; countdown(r.resendIn)
})
function onCode(e: Event) {
  form.code = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 6)
  if (form.code.length === 6 && !busy.value) verify()
}
const verify = () => run(async () => {
  try {
    const r = await $fetch<{ ticket: string; exists: boolean }>('/api/auth/verify', { method: 'POST', body: { ident: form.email, code: form.code } })
    ticket.value = r.ticket; step.value = 'pass'
  } catch (e) { form.code = ''; shake.value++; throw e }
})
const finish = () => run(async () => {
  await signedIn(await $fetch<any>('/api/auth/complete', { method: 'POST', body: { ticket: ticket.value, password: form.password } }))
  form.password = ''; go('login')
})
const doLogin = () => run(async () => { await login(form.email, form.password); form.password = '' })
const doRegister = () => run(async () => { await register(form.name, form.password); form.password = ''; go('login') })

const masked = computed(() => form.email.trim().replace(/^(.)[^@]*(@.*)$/, '$1•••$2'))
const strength = computed(() => { const p = form.password; return !p ? 0 : (p.length >= 8 ? 1 : 0) + (/[a-zA-Z]/.test(p) && /\d/.test(p) ? 1 : 0) + (/[^a-zA-Z\d]/.test(p) || p.length >= 14 ? 1 : 0) })
const pwHint = computed(() => {
  const p = form.password
  if (!p) return 'Ít nhất 8 ký tự, nên có cả chữ và số.'
  if (p.length < 8) return `Còn thiếu ${8 - p.length} ký tự.`
  return ['', 'Yếu: nên có cả chữ và số.', 'Trung bình: thêm ký hiệu hoặc dùng từ 14 ký tự.', 'Mạnh.'][strength.value]
})
// lỗi về tên thì nằm dưới ô tên, còn lại nằm dưới ô cuối
const nameErr = computed(() => mode.value === 'register' && step.value === 'email' && error.value.startsWith('Tên'))
const initial = computed(() => (user.value?.name || '?').trim().charAt(0).toUpperCase())
</script>

<template>
  <section id="tai-khoan" class="acc">
    <Transition name="swap" mode="out-in">
      <div v-if="user" key="in" class="me">
        <span class="avatar">{{ initial }}</span>
        <div class="who" data-no-tr><b>{{ user.name }}</b><small v-if="user.email">{{ user.email }}</small></div>
        <button class="btn ghost small" type="button" @click="logout">Đăng xuất</button>
      </div>

      <div v-else-if="step === 'email' || mode === 'login'" key="out" class="out">
        <h2>{{ mode === 'reset' ? 'Quên mật khẩu' : 'Lưu tiến độ' }}</h2>
        <div v-if="mode !== 'reset'" class="seg" role="tablist">
          <button type="button" role="tab" :aria-selected="mode === 'login'" :class="{ on: mode === 'login' }" @click="go('login')">Đăng nhập</button>
          <button type="button" role="tab" :aria-selected="mode === 'register'" :class="{ on: mode === 'register' }" @click="go('register')">Tạo tài khoản</button>
          <span class="slider" :class="mode" aria-hidden="true" />
        </div>
        <form class="form" @submit.prevent="mode === 'login' ? doLogin() : mode === 'register' ? doRegister() : sendCode()">
          <label v-if="mode === 'login'">Email hoặc tên<input v-model="form.email" :readonly="busy" type="text" required maxlength="254" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
          <label v-else-if="mode === 'reset'">Email<input v-model="form.email" :readonly="busy" type="email" required maxlength="254" autocomplete="email" autocapitalize="none" spellcheck="false" :aria-invalid="!!error" :aria-describedby="error ? 'acc-err' : undefined"></label>
          <label v-else>Tên đăng nhập<input v-model="form.name" :readonly="busy" required minlength="3" maxlength="20" pattern="[A-Za-z0-9._]{3,20}" autocomplete="username" autocapitalize="none" spellcheck="false" :aria-invalid="nameErr" :aria-describedby="nameErr ? 'acc-err' : undefined"></label>
          <p v-if="error && nameErr" id="acc-err" class="err" role="alert"><Icon name="warn" :size="20" /><span>{{ error }}</span></p>
          <p v-if="mode === 'register'" class="hint">3–20 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới. Mỗi tên chỉ một người dùng.</p>
          <label v-if="mode === 'login'">Mật khẩu<input v-model="form.password" type="password" required maxlength="128" autocomplete="current-password" :aria-invalid="!!error" :aria-describedby="error ? 'acc-err' : undefined"></label>
          <template v-if="mode === 'register'">
            <label>Mật khẩu
              <span class="pw"><input v-model="form.password" :type="show ? 'text' : 'password'" required minlength="8" maxlength="128" autocomplete="new-password" :aria-invalid="!!error && !nameErr" :aria-describedby="error && !nameErr ? 'acc-err' : undefined"><button type="button" class="eye" :aria-label="show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'" @click="show = !show"><Icon :name="show ? 'eyeoff' : 'eye'" :size="26" /></button></span>
            </label>
            <p v-if="error && !nameErr" id="acc-err" class="err" role="alert"><Icon name="warn" :size="20" /><span>{{ error }}</span></p>
            <span class="meter" :data-s="strength" aria-hidden="true"><i /><i /><i /></span>
            <p class="hint" :data-s="strength" aria-live="polite">{{ pwHint }}</p>
          </template>
          <p v-if="error && mode !== 'register'" id="acc-err" class="err" role="alert"><Icon name="warn" :size="20" /><span>{{ error }}</span></p>
          <button class="btn shine" :disabled="busy || (mode === 'register' && form.password.length < 8)">{{ busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : mode === 'register' ? 'Tạo tài khoản' : 'Gửi mã' }}</button>
          <button v-if="mode === 'login'" type="button" class="link" @click="go('reset')">Quên mật khẩu?</button>
          <button v-else-if="mode === 'reset'" type="button" class="link" @click="go('login')">Đăng nhập</button>
        </form>
      </div>

      <div v-else-if="step === 'code'" key="code" class="out">
        <h2>Nhập mã</h2>
        <p class="lead">Đã gửi tới <b>{{ masked }}</b> <button type="button" class="link inline" @click="step = 'email'">Đổi</button></p>
        <label :key="shake" class="otp" :class="{ bad: shake && !form.code }">
          <input v-focus :value="form.code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="\d{6}" aria-label="Mã xác minh" :readonly="busy" @input="onCode">
          <span v-for="i in 6" :key="i" class="box" :class="{ cur: form.code.length === i - 1 }" aria-hidden="true">{{ form.code[i - 1] ?? '' }}</span>
        </label>
        <p v-if="error" id="acc-err" class="err" role="alert"><Icon name="warn" :size="20" /><span>{{ error }}</span></p>
        <button type="button" class="link" :disabled="wait > 0 || busy" @click="sendCode">{{ wait > 0 ? `Gửi lại (${wait}s)` : 'Gửi lại' }}</button>
        <p class="warn">Không đọc mã này cho bất kỳ ai.</p>
      </div>

      <form v-else key="pass" class="out form" @submit.prevent="finish">
        <h2>Mật khẩu mới</h2>
        <label>Mật khẩu
          <span class="pw"><input v-model="form.password" :type="show ? 'text' : 'password'" required minlength="8" maxlength="128" autocomplete="new-password" :aria-invalid="!!error" :aria-describedby="error ? 'acc-err' : undefined"><button type="button" class="eye" :aria-label="show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'" @click="show = !show"><Icon :name="show ? 'eyeoff' : 'eye'" :size="26" /></button></span>
        </label>
        <p v-if="error" id="acc-err" class="err" role="alert"><Icon name="warn" :size="20" /><span>{{ error }}</span></p>
        <span class="meter" :data-s="strength" aria-hidden="true"><i /><i /><i /></span>
        <p class="hint" :data-s="strength" aria-live="polite">{{ pwHint }}</p>
        <button class="btn shine" :disabled="busy || form.password.length < 8">{{ busy ? 'Đang xử lý…' : 'Xong' }}</button>
      </form>
    </Transition>
  </section>
</template>

<style scoped>
.acc { --e: var(--ease); background: var(--card); border-radius: 26px; box-shadow: var(--float); padding: 20px 18px; margin-bottom: 20px; }
.me { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
.avatar { width: 60px; height: 60px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--brand); color: #fff; font-weight: 900; font-size: calc(28px * var(--k)); }
.who { flex: 1 1 150px; min-width: 0; display: flex; flex-direction: column; }
.who b { color: var(--heading); font-size: calc(21px * var(--k)); line-height: 1.25; overflow-wrap: anywhere; }
.who small { color: var(--muted); font-size: calc(16px * var(--k)); overflow-wrap: anywhere; }
.small { width: auto; min-height: 50px; padding: 4px 18px; font-size: calc(18px * var(--k)); }
.out { display: flex; flex-direction: column; gap: 14px; }
.out h2 { margin: 0; font-size: calc(24px * var(--k)); }
.lead { margin: 0; color: var(--muted); font-size: calc(17px * var(--k)); font-weight: 600; }
.lead b { color: var(--heading); }
.seg { position: relative; display: grid; grid-template-columns: 1fr 1fr; padding: 5px; border-radius: 20px; background: var(--surface); }
.seg button { position: relative; z-index: 1; border: 0; background: none; padding: 8px 4px; min-height: 52px; font-weight: 800; font-size: calc(18px * var(--k)); line-height: 1.2; color: var(--muted); cursor: pointer; transition: color 160ms var(--e); }
.seg button.on { color: var(--brand-ink); }
.slider { position: absolute; top: 5px; bottom: 9px; left: 5px; width: calc(50% - 5px); border-radius: 16px; background: var(--card); box-shadow: 0 4px 0 var(--edge); transition: transform 300ms var(--e); }
.slider.register { transform: translateX(100%); }
.form { display: flex; flex-direction: column; gap: 12px; }
.form label { display: flex; flex-direction: column; gap: 6px; font-weight: 800; color: var(--heading); font-size: calc(17px * var(--k)); }
.form input { width: 100%; min-height: 56px; padding: 10px 16px; border-radius: 18px; border: 2px solid var(--faint); background: var(--bg); color: var(--text); font: inherit; font-size: calc(19px * var(--k)); font-weight: 700; transition: border-color 140ms; }
.form input:focus { outline: 4px solid color-mix(in srgb, var(--brand) 30%, transparent); border-color: var(--brand); }
.form input[aria-invalid='true'] { border-color: var(--red); }
.err { display: flex; align-items: flex-start; gap: 8px; margin: -4px 0 0; color: var(--red-ink); font-weight: 700; font-size: calc(17px * var(--k)); line-height: 1.35; }
.err .icon { flex: none; margin-top: 2px; }
.swap-enter-active, .swap-leave-active { transition: opacity 220ms var(--e), transform 280ms var(--e); }
.swap-enter-from { opacity: 0; transform: translateY(8px); } .swap-leave-to { opacity: 0; transform: translateY(-6px); }
.link { min-height: 48px; align-self: center; border: 0; background: none; color: var(--brand-ink); font: inherit; font-weight: 800; font-size: calc(18px * var(--k)); padding: 6px 12px; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.link:disabled { color: var(--muted); text-decoration: none; cursor: default; }
.link.inline { padding: 0 6px; }
.otp { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
.otp input { position: absolute; inset: 0; width: 100%; opacity: 0; font-size: 16px; caret-color: transparent; }
.box { height: 64px; display: grid; place-items: center; border: 2px solid var(--faint); border-radius: 16px; background: var(--bg); color: var(--heading); font-weight: 900; font-size: calc(28px * var(--k)); transition: border-color 140ms; }
.otp:focus-within .box.cur { border-color: var(--brand); outline: 4px solid color-mix(in srgb, var(--brand) 30%, transparent); }
.otp.bad .box { border-color: var(--red); animation: shake 360ms; }
@keyframes shake { 20%, 60% { transform: translateX(-4px); } 40%, 80% { transform: translateX(4px); } }
.warn { margin: 0; padding: 12px 16px; border-radius: 18px; text-align: center; background: var(--gold-soft); color: var(--gold-ink); font-weight: 800; font-size: calc(18px * var(--k)); }
.pw { position: relative; display: flex; }
.pw input { flex: 1; padding-right: 60px; }
.eye { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 48px; height: 48px; place-items: center; border: 0; border-radius: 14px; background: none; color: var(--muted); cursor: pointer; display: grid; }
.meter { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.meter i { height: 8px; border-radius: 4px; background: var(--locked); transition: background 200ms; }
.meter[data-s="1"] i:nth-child(-n+1) { background: var(--red); }
.meter[data-s="2"] i:nth-child(-n+2) { background: var(--gold); }
.meter[data-s="3"] i { background: var(--green); }
.hint { margin: -4px 0 0; color: var(--muted); font-size: calc(16px * var(--k)); font-weight: 600; line-height: 1.4; }
.hint[data-s="1"] { color: var(--red-ink); }
.hint[data-s="3"] { color: var(--green-ink); }
@media (min-width: 700px) { .acc { padding: 26px 28px; } }
</style>
