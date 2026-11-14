<script setup lang="ts">
// Nhóm đối chứng: đọc tài liệu cảnh báo dạng tờ rơi (chỉ có chữ, không tương tác), cùng sáu nhóm thủ đoạn với trò chơi.
// Đếm thời gian đọc khi trang đang hiện trên màn hình.
const { state, log } = useStore()
if (state.value.exp?.group !== 'doc') navigateTo('/thuc-nghiem', { replace: true })
const SECTIONS = [
  { t: 'Giả danh cơ quan, tổ chức', signs: ['Tự xưng công an, viện kiểm sát, tòa án, ngân hàng, nhà mạng, nhà trường qua điện thoại hoặc Zalo.', 'Báo bạn liên quan vụ án, tài khoản bị khóa, hồ sơ có lỗi.', 'Yêu cầu chuyển tiền vào "tài khoản tạm giữ", cài ứng dụng, giữ bí mật với gia đình.'], do: 'Cơ quan nhà nước không làm việc qua điện thoại, không yêu cầu chuyển tiền. Cúp máy, tự gọi số tổng đài chính thức hoặc đến trụ sở.' },
  { t: 'Hứa lợi nhuận, quà tặng, việc làm', signs: ['Việc nhẹ lương cao, làm nhiệm vụ online, đầu tư lãi cao, trúng thưởng.', 'Cho rút lãi nhỏ lúc đầu, sau đó đòi nạp thêm hoặc đóng phí.', 'Bán hàng giá rẻ bất thường, đòi chuyển khoản đặt cọc trước.'], do: 'Không nạp tiền, không đóng phí để nhận thưởng hay nhận việc. Mua hàng nên nhận rồi mới trả tiền.' },
  { t: 'Đánh vào tình cảm, lòng tin', signs: ['Tài khoản người thân, bạn bè nhắn vay tiền gấp.', 'Người quen trên mạng chưa từng gặp, nói chuyện tình cảm rồi nhắc đến tiền.', 'Gọi báo người nhà gặp nạn, cần tiền ngay.'], do: 'Gọi điện trực tiếp (gọi thường hoặc gọi video) cho người thân để xác minh trước khi chuyển tiền.' },
  { t: 'Đòi OTP, mật khẩu, giấy tờ', signs: ['Xin mã OTP, mật khẩu, ảnh căn cước, ảnh chân dung.', 'Nhờ đọc giúp mã vừa gửi tới điện thoại.', 'Đề nghị đổi SIM, cập nhật thông tin qua đường link.'], do: 'Không đưa mã OTP và mật khẩu cho bất kỳ ai. Không gửi ảnh giấy tờ cho người lạ.' },
  { t: 'Đường dẫn, ứng dụng, chứng từ giả', signs: ['Tên miền lạ, nhái tên ngân hàng hoặc cơ quan (thêm chữ, đuôi .top, .xyz...).', 'Gửi file .apk, yêu cầu bật quyền Trợ năng, cài ứng dụng điều khiển từ xa.', 'Ảnh chụp "bill chuyển khoản" để chứng minh đã trả tiền.'], do: 'Chỉ cài ứng dụng từ CH Play hoặc App Store. Kiểm tra số dư trong ứng dụng ngân hàng, không tin ảnh bill.' },
  { t: 'Hối thúc, ép thời gian', signs: ['"Trong 30 phút", "trước 17h hôm nay", "nếu không sẽ bị khóa / bị bắt".', 'Không cho cúp máy, không cho hỏi người khác.'], do: 'Càng bị giục, càng phải dừng lại. Hỏi người thân hoặc gọi đường dây nóng trước khi làm theo.' },
]
const ms = ref(state.value.exp?.readMs ?? 0)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => { timer = setInterval(() => { if (document.visibilityState === 'visible') ms.value += 1000 }, 1000) })
function save() {
  clearInterval(timer)
  if (!state.value.exp) return
  const add = ms.value - (state.value.exp.readMs ?? 0)
  state.value.exp.readMs = ms.value
  if (add > 0) log({ type: 'exp', step: 'read', durMs: add, xcode: state.value.exp.code, xgroup: 'doc' })
}
onBeforeUnmount(save)
</script>

<template>
  <div class="page">
    <header class="head">
      <NuxtLink to="/thuc-nghiem" class="back" aria-label="Quay lại"><Icon name="back" :size="22" /></NuxtLink>
      <h1>Cảnh báo lừa đảo trực tuyến</h1>
    </header>
    <p class="lead">Các thủ đoạn lừa đảo qua mạng thường gặp và cách phòng tránh.</p>
    <section v-for="(s, i) in SECTIONS" :key="i">
      <h2>{{ i + 1 }}. {{ s.t }}</h2>
      <p class="label">Dấu hiệu</p>
      <ul><li v-for="(x, k) in s.signs" :key="k">{{ x }}</li></ul>
      <p class="label">Cách xử lý</p>
      <p>{{ s.do }}</p>
    </section>
    <section class="hot">
      <h2>Khi nghi ngờ bị lừa</h2>
      <p>Gọi Công an nơi gần nhất hoặc đường dây nóng 113. Báo ngay cho ngân hàng để khóa tài khoản. Trẻ em gặp chuyện gọi Tổng đài 111.</p>
    </section>
    <footer class="done">
      <span>Đã đọc {{ Math.floor(ms / 60000) }} phút</span>
      <NuxtLink to="/thuc-nghiem" class="btn">Xong</NuxtLink>
    </footer>
  </div>
</template>

<style scoped>
.page { max-width: 680px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 20px calc(40px + env(safe-area-inset-bottom)); font-size: calc(17px * var(--k)); line-height: 1.6; }
.head { display: flex; align-items: center; gap: 12px; }
.head h1 { font-size: 24px; line-height: 1.25; }
.back { color: var(--muted); display: grid; place-items: center; width: 40px; height: 40px; flex: none; }
.lead { color: var(--muted); }
section { padding: 16px 0; border-bottom: 1px solid var(--border); }
h2 { font-size: 19px; color: var(--heading); margin: 0 0 6px; }
.label { margin: 10px 0 2px; font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px; color: var(--muted); }
ul { margin: 0; padding-left: 1.2em; }
p { margin: 0; }
.hot { border: 0; }
.done { position: sticky; bottom: 0; display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 14px 0 max(8px, env(safe-area-inset-bottom)); background: var(--bg); }
.done span { color: var(--muted); font-weight: 800; }
.done .btn { width: auto; padding: 0 28px; }
</style>
