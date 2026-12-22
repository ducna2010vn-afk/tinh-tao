<script setup lang="ts">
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
  const r = await $fetch<{ resendIn: number }>('/api/auth/code', { method: 'POST', body: { ident: form.email } })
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
          <label v-else-if="mode === 'reset'">Email<input v-model="form.email" :readonly="busy" type="email" required maxlength="254" autocomplete="email" autocapitalize="none" spellcheck="false"></label>
          <label v-else>Tên đăng nhập<input v-model="form.name" :readonly="busy" required minlength="3" maxlength="20" pattern="[A-Za-z0-9._]{3,20}" autocomplete="username" autocapitalize="none" spellcheck="false"></label>
          <p v-if="mode === 'register'" class="hint">3–20 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới. Mỗi tên chỉ một người dùng.</p>
          <label v-if="mode === 'login'">Mật khẩu<input v-model="form.password" type="password" required maxlength="128" autocomplete="current-password"></label>
          <template v-if="mode === 'register'">
            <label>Mật khẩu
              <span class="pw"><input v-model="form.password" :type="show ? 'text' : 'password'" required minlength="8" maxlength="128" autocomplete="new-password"><button type="button" class="eye" :aria-label="show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'" @click="show = !show"><Icon :name="show ? 'eyeoff' : 'eye'" :size="20" /></button></span>
            </label>
            <span class="meter" :data-s="strength" aria-hidden="true"><i /><i /><i /></span>
            <p class="hint" :data-s="strength" aria-live="polite">{{ pwHint }}</p>
          </template>
          <p v-if="error" class="err" role="alert">{{ error }}</p>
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
        <p v-if="error" class="err" role="alert">{{ error }}</p>
        <button type="button" class="link" :disabled="wait > 0 || busy" @click="sendCode">{{ wait > 0 ? `Gửi lại (${wait}s)` : 'Gửi lại' }}</button>
        <p class="warn">Không đọc mã này cho bất kỳ ai.</p>
      </div>

      <form v-else key="pass" class="out form" @submit.prevent="finish">
        <h2>Mật khẩu mới</h2>
        <label>Mật khẩu
          <span class="pw"><input v-model="form.password" :type="show ? 'text' : 'password'" required minlength="8" maxlength="128" autocomplete="new-password"><button type="button" class="eye" :aria-label="show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'" @click="show = !show"><Icon :name="show ? 'eyeoff' : 'eye'" :size="20" /></button></span>
        </label>
        <span class="meter" :data-s="strength" aria-hidden="true"><i /><i /><i /></span>
        <p class="hint" :data-s="strength" aria-live="polite">{{ pwHint }}</p>
        <p v-if="error" class="err" role="alert">{{ error }}</p>
        <button class="btn shine" :disabled="busy || form.password.length < 8">{{ busy ? 'Đang xử lý…' : 'Xong' }}</button>
      </form>
    </Transition>
  </section>
</template>

<style scoped>
.acc { --e: var(--ease); background: var(--card); border: 2px solid var(--border); border-radius: 18px; box-shadow: 0 3px 0 var(--border); padding: 16px; margin-bottom: 18px; }
.me { display: flex; align-items: center; gap: 12px; }
.avatar { width: 48px; height: 48px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--brand); color: #fff; font-weight: 900; font-size: calc(22px * var(--k)); box-shadow: 0 3px 0 var(--brand-lip); }
.who { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.who b { color: var(--heading); font-size: calc(17px * var(--k)); }
.who small { color: var(--muted); font-size: calc(13px * var(--k)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.small { width: auto; min-height: 40px; padding: 0 14px; }
.out h2 { font-size: calc(19px * var(--k)); }
.lead { margin: 0; color: var(--muted); font-size: calc(14px * var(--k)); font-weight: 600; }
.lead b { color: var(--heading); }
.seg { position: relative; display: grid; grid-template-columns: 1fr 1fr; padding: 4px; border-radius: 14px; background: var(--surface); margin-bottom: 12px; }
.seg button { position: relative; z-index: 1; border: 0; background: none; padding: 9px; min-height: 44px; font-weight: 900; color: var(--muted); cursor: pointer; transition: color 160ms var(--e); }
.seg button.on { color: var(--brand-ink); }
.slider { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc(50% - 4px); border-radius: 10px; background: var(--card); box-shadow: 0 2px 0 var(--border); transition: transform 300ms var(--e); }
.slider.register { transform: translateX(100%); }
.form { display: flex; flex-direction: column; gap: 10px; }
.form label { display: flex; flex-direction: column; gap: 4px; font-weight: 800; color: var(--heading); font-size: calc(14px * var(--k)); }
.form input { padding: 12px 14px; border-radius: 14px; border: 2px solid var(--border); background: var(--bg); color: var(--text); font: inherit; font-weight: 700; transition: border-color 140ms; }
.form input:focus { outline: none; border-color: var(--brand); }
.err { margin: 0; color: var(--red-ink); font-weight: 700; font-size: calc(14px * var(--k)); }
.swap-enter-active, .swap-leave-active { transition: opacity 220ms var(--e), transform 280ms var(--e); }
.swap-enter-from { opacity: 0; transform: translateY(8px); } .swap-leave-to { opacity: 0; transform: translateY(-6px); }
.link { min-height: 44px; align-self: center; border: 0; background: none; color: color-mix(in oklab, var(--brand) 55%, var(--heading)); font: inherit; font-weight: 800; font-size: calc(14px * var(--k)); padding: 6px; cursor: pointer; }
.link:disabled { color: var(--faint); cursor: default; }
.link.inline { padding: 0 4px; }
.out { display: flex; flex-direction: column; gap: 10px; }
.otp { position: relative; display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
.otp input { position: absolute; inset: 0; width: 100%; opacity: 0; font-size: 16px; caret-color: transparent; }
.box { aspect-ratio: 5 / 6; max-height: 60px; display: grid; place-items: center; border: 2px solid var(--border); border-radius: 12px; background: var(--bg); color: var(--heading); font-weight: 900; font-size: calc(24px * var(--k)); transition: border-color 140ms; }
.otp:focus-within .box.cur { border-color: var(--brand); box-shadow: 0 0 0 3px color-mix(in oklab, var(--brand) 25%, transparent); }
.otp.bad .box { border-color: var(--red-ink); animation: shake 360ms; }
@keyframes shake { 20%, 60% { transform: translateX(-4px); } 40%, 80% { transform: translateX(4px); } }
.warn { margin: 0; text-align: center; color: var(--muted); font-weight: 700; font-size: calc(13px * var(--k)); }
.pw { position: relative; display: flex; }
.pw input { flex: 1; padding-right: 46px; }
.eye { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); border: 0; background: none; color: var(--muted); padding: 6px; cursor: pointer; display: grid; }
.meter { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: -4px; }
.meter i { height: 5px; border-radius: 3px; background: var(--border); transition: background 200ms; }
.meter[data-s="1"] i:nth-child(-n+1) { background: var(--red-ink); }
.meter[data-s="2"] i:nth-child(-n+2) { background: #f59e0b; }
.meter[data-s="3"] i { background: var(--brand); }
.hint { margin: -6px 0 0; color: var(--muted); font-size: calc(13px * var(--k)); font-weight: 600; }
.hint[data-s="1"] { color: var(--red-ink); }
.hint[data-s="3"] { color: var(--brand-ink); }
</style>
