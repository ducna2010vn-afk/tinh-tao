<script setup lang="ts">
// Thẻ tài khoản ở trang Hồ sơ: đăng nhập / tạo tài khoản bằng tên + mật khẩu, hoặc Google; đã đăng nhập thì hiện tên và nút đăng xuất.
const { user, login, register, google, logout } = useAccount()
const { public: { googleClientId } } = useRuntimeConfig()
const mode = ref<'login' | 'register'>('login')
const form = reactive({ username: '', password: '', name: '' })
const error = ref('')
const busy = ref(false)
const gBox = ref<HTMLElement | null>(null)

async function submit() {
  error.value = ''; busy.value = true
  try {
    if (mode.value === 'login') await login(form.username, form.password)
    else await register(form.username, form.password, form.name)
    form.password = ''
  } catch (e: any) { error.value = e?.statusMessage || e?.data?.statusMessage || 'Không kết nối được, thử lại nhé' } finally { busy.value = false }
}

// Nút Google (Google Identity Services): chỉ tải khi máy chủ đã cấu hình Client ID.
function mountGoogle() {
  if (!googleClientId || user.value || !gBox.value) return
  const draw = () => {
    const g = (window as any).google?.accounts?.id
    if (!g || !gBox.value) return
    g.initialize({ client_id: googleClientId, callback: async (r: any) => { error.value = ''; try { await google(r.credential) } catch (e: any) { error.value = e?.statusMessage || 'Đăng nhập Google thất bại' } } })
    g.renderButton(gBox.value, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(360, gBox.value.clientWidth || 320), locale: 'vi' })
  }
  if ((window as any).google?.accounts?.id) return draw()
  const sc = document.createElement('script')
  sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.onload = draw
  document.head.appendChild(sc)
}
onMounted(mountGoogle)
watch(user, u => { if (!u) nextTick(mountGoogle) })
const initial = computed(() => (user.value?.name || '?').trim().charAt(0).toUpperCase())
</script>

<template>
  <section id="tai-khoan" class="acc">
    <Transition name="swap" mode="out-in">
      <div v-if="user" key="in" class="me">
        <span class="avatar">{{ initial }}</span>
        <div class="who"><b>{{ user.name }}</b><small>{{ user.provider === 'google' ? user.email : '@' + user.username }} · tiến độ đã lưu</small></div>
        <button class="btn ghost small" type="button" @click="logout">Đăng xuất</button>
      </div>

      <div v-else key="out" class="out">
        <h2>Lưu tiến độ của bạn</h2>
        <p class="lead">Không đăng nhập vẫn chơi được, mọi bài đều mở sẵn. Đăng nhập để lưu tiến độ trên mọi máy và học theo lộ trình mở dần.</p>
        <div class="seg" role="tablist">
          <button type="button" role="tab" :aria-selected="mode === 'login'" :class="{ on: mode === 'login' }" @click="mode = 'login'; error = ''">Đăng nhập</button>
          <button type="button" role="tab" :aria-selected="mode === 'register'" :class="{ on: mode === 'register' }" @click="mode = 'register'; error = ''">Tạo tài khoản</button>
          <span class="slider" :class="mode" aria-hidden="true" />
        </div>
        <form class="form" @submit.prevent="submit">
          <Transition name="field">
            <label v-if="mode === 'register'">Tên hiển thị<input v-model="form.name" maxlength="40" autocomplete="nickname" placeholder="Ví dụ: Bà Lan"></label>
          </Transition>
          <label>Tên đăng nhập<input v-model="form.username" required minlength="3" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="chu_thuong_va_so"></label>
          <label>Mật khẩu<input v-model="form.password" type="password" required minlength="6" maxlength="128" :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"></label>
          <p v-if="error" class="err" role="alert">{{ error }}</p>
          <button class="btn shine" :disabled="busy">{{ busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản' }}</button>
        </form>
        <template v-if="googleClientId">
          <div class="or"><span>hoặc</span></div>
          <div ref="gBox" class="gbtn" />
        </template>
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.acc { --e: cubic-bezier(0.22, 1, 0.36, 1); background: var(--card); border: 2px solid var(--border); border-radius: 18px; box-shadow: 0 3px 0 var(--border); padding: 16px; margin-bottom: 18px; }
.me { display: flex; align-items: center; gap: 12px; }
.avatar { width: 48px; height: 48px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--brand); color: #fff; font-weight: 900; font-size: calc(22px * var(--k)); box-shadow: 0 3px 0 var(--brand-lip); }
.who { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.who b { color: var(--heading); font-size: calc(17px * var(--k)); }
.who small { color: var(--muted); font-size: calc(13px * var(--k)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.small { width: auto; min-height: 40px; padding: 0 14px; }
.out h2 { font-size: calc(19px * var(--k)); }
.lead { margin: 4px 0 12px; color: var(--muted); font-size: calc(14px * var(--k)); font-weight: 600; }
.seg { position: relative; display: grid; grid-template-columns: 1fr 1fr; padding: 4px; border-radius: 14px; background: var(--surface); margin-bottom: 12px; }
.seg button { position: relative; z-index: 1; border: 0; background: none; padding: 9px; font-weight: 900; color: var(--muted); cursor: pointer; transition: color 160ms var(--e); }
.seg button.on { color: var(--brand); }
.slider { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc(50% - 4px); border-radius: 10px; background: var(--card); box-shadow: 0 2px 0 var(--border); transition: transform 300ms var(--e); }
.slider.register { transform: translateX(100%); }
.form { display: flex; flex-direction: column; gap: 10px; }
.form label { display: flex; flex-direction: column; gap: 4px; font-weight: 800; color: var(--heading); font-size: calc(14px * var(--k)); }
.form input { padding: 12px 14px; border-radius: 14px; border: 2px solid var(--border); background: var(--bg); color: var(--text); font: inherit; font-weight: 700; transition: border-color 140ms; }
.form input:focus { outline: none; border-color: var(--brand); }
.err { margin: 0; color: var(--red-ink); font-weight: 700; font-size: calc(14px * var(--k)); }
.or { display: flex; align-items: center; gap: 10px; margin: 14px 0 10px; color: var(--faint); font-weight: 800; font-size: 13px; }
.or::before, .or::after { content: ''; flex: 1; height: 2px; background: var(--border); }
.gbtn { display: flex; justify-content: center; min-height: 44px; }
.swap-enter-active, .swap-leave-active { transition: opacity 220ms var(--e), transform 280ms var(--e); }
.swap-enter-from { opacity: 0; transform: translateY(8px); } .swap-leave-to { opacity: 0; transform: translateY(-6px); }
.field-enter-active, .field-leave-active { transition: opacity 200ms var(--e), transform 240ms var(--e); }
.field-enter-from, .field-leave-to { opacity: 0; transform: translateY(-6px); }
</style>
