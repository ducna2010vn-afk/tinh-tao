<script setup lang="ts">
// Mini game "Lướt thông báo": thông báo trôi xuống màn hình khóa; chạm để chặn tin lừa đảo,
// bỏ qua tin thật. Tin giả trôi tới đáy = sai; chạm nhầm tin thật = sai.
const emit = defineEmits<{ finish: [{ right: number; total: number; hearts: number }] }>()
const { log } = useStore()
const { play } = useSound()

type Noti = { id: number; app: string; sender: string; text: string; scam: boolean; why: string }
// 28 thông báo: 14 giả + 14 thật, chỉ dùng thương hiệu hư cấu và dịch vụ công thật.
const POOL: Noti[] = [
  { id: 1, app: 'ABCBank', sender: 'ABCBank', text: 'Cảnh báo: tài khoản của bạn cần cập nhật vân tay. Mở ngay để giữ tiền an toàn:', scam: true, why: 'Ngân hàng không bao giờ gửi link yêu cầu cập nhật vân tay' },
  { id: 2, app: 'SaoVietBank', sender: 'SaoVietBank', text: 'Giao dịch 450.000đ tại ATM Q.1 lúc 09:12. Nếu không phải bạn, gọi tổng đài 1900 ngay.', scam: false, why: 'Thông báo giao dịch thật không có link bấm vào' },
  { id: 3, app: 'Tin nhắn', sender: 'Số lạ', text: 'Chào bạn, con là Lan ở Đà Lạt. Con cần 2 triệugấp, chuyển ngay, bấm link nhận tiền sau:', scam: true, why: 'Người thân nhờ chuyển tiền qua số lạ + link = lừa đảo' },
  { id: 4, app: 'GiaoNhanh', sender: 'GiaoNhanh', text: 'Đơn 8842 đã đến kho quận 7, sẽ giao chiều nay. Không cần làm gì thêm.', scam: false, why: 'Cập nhật đơn hàng thật không đòi bấm link trả phí' },
  { id: 5, app: 'Zalo', sender: 'Đào Tin Đắng', text: 'Em ơi anh vừa trúng xổ số 2 tỷ, nhờ em giữ hộ 500 triệu qua link này giúp anh:', scam: true, why: 'Tin "trúng thưởng" nhờ giữ tiền qua link là lừa đảo' },
  { id: 6, app: 'HongHaBank', sender: 'HongHaBank', text: 'OTP của bạn là 482913. Đây là mã xác nhận bạn vừa yêu cầu. Không chia sẻ cho ai.', scam: false, why: 'OTP thật luôn kèm lời cảnh báo không chia sẻ' },
  { id: 7, app: 'Email', sender: 'ShopVui Sale', text: 'TRUNG THƯNG! Bạn được chọn vào 1.000 người may mắn nhận iPhone. Bấm để nhận ngay:', scam: true, why: 'Quà tặng rơi từ trời qua email là chiêu lừa điển hình' },
  { id: 8, app: 'Zalo', sender: 'Mẹ', text: 'Con ơi tối nay về ăn cơm không? Mẹ nấu canh chua. Nhớ mang ô, trời sắp mưa.', scam: false, why: 'Tin nhắn gia đình bình thường, không có link hay yêu cầu tiền' },
  { id: 9, app: 'Tin nhắn', sender: 'Công an quận 3', text: 'Số điện thoại của bạn dùng để thực hiện hành vi lừa đảo. Gọi ngay 09xx để giải trình, nếu không sẽ bị bắt.', scam: true, why: 'Cơ quan công an không đe dọa qua tin nhắn số lạ' },
  { id: 10, app: 'GiaoNhanh', sender: 'GiaoNhanh', text: 'Đơn 9102 chờ thanh toán COD. Bấm link để trả phí giao 35.000đ trước khi nhận hàng:', scam: true, why: 'Đơn COD thật không yêu cầu trả tiền qua link trước' },
  { id: 11, app: 'Messenger', sender: 'Nhóm lớp 12A', text: 'Minh: Mai sinh nhật Tuấn, nhóm mình góp 50k/người nha. Ai chưa báo thì tối nay chốt nhé.', scam: false, why: 'Tin nhóm bạn bè bình thường, không có link lạ' },
  { id: 12, app: 'ABCBank', sender: 'ABCBank', text: 'Số dư tài khoản 0123-4567 của bạn hiện là 12.345.000đ. Cảm ơn bạn đã tin dùng.', scam: false, why: 'Thông báo số dư thật không kèm link bấm vào' },
  { id: 13, app: 'Zalo', sender: 'Việc làm Plus', text: 'Cơ hội kiếm 500k/ngày! Chỉ cần like và share bài. Bấm đăng ký và đóng phí 200k để nhận việc:', scam: true, why: 'Công việc trả tiền cho like + thu phí trước = lừa đảo' },
  { id: 14, app: 'VNeID', sender: 'VNeID', text: 'Nhắc hẹn: giấy phép lái xe của bạn hết hạn ngày 28/11. Gia hạn tại cổng dịch vụ công, không cần qua trung gian.', scam: false, why: 'VNeID chỉ nhắc việc, không gửi link yêu cầu mật khẩu' },
  { id: 15, app: 'SaoVietBank', sender: 'SaoVietBank', text: 'Khách hàng thân mến, hệ thống ngân hàng nâng cấp. Cập nhật thông tin thẻ tại link bên dưới để không bị khóa:', scam: true, why: 'Ngân hàng thật không gửi link "cập nhật thẻ" qua tin nhắn' },
  { id: 16, app: 'Email', sender: 'Cổng dịch vụ công', text: 'Hồ sơ đăng ký kinh doanh của bạn đã được tiếp nhận, mã hồ sơ 2026-118. Tra cứu trạng thái tại dichvucong.gov.vn.', scam: false, why: 'Cơ quan nhà nước chỉ hướng dẫn tới trang chính thức' },
  { id: 17, app: 'Tin nhắn', sender: 'Số lạ', text: 'Chào anh/chị, bên em có gói trả nợ nhanh, duyệt trong 5 phút. Bấm link để đăng ký và nhận tiền:', scam: true, why: 'Gói vay qua tin nhắn số lạ + link = lừa đảo' },
  { id: 18, app: 'HongHaBank', sender: 'HongHaBank', text: 'Giao dịch thẻ 120.000đ tại ShopVui lúc 14:30. Nếu không phải bạn, gọi 1900 để khóa thẻ ngay.', scam: false, why: 'Thông báo giao dịch thật không có link, chỉ có số tổng đài' },
  { id: 19, app: 'Zalo', sender: 'Chị Ba', text: 'Em ơi chị chuyển 300k vào tài khoản con rồi nha, con nhớ rút ra mua sữa. Chị đi làm về muộn.', scam: false, why: 'Tin người thân quen trong danh bạ, nội dung bình thường' },
  { id: 20, app: 'Messenger', sender: 'Hỗ trợ tài khoản', text: 'Tài khoản của bạn vi phạm chính sách. Bấm xác minh danh tính ngay trong 24h hoặc tài khoản sẽ bị khóa:', scam: true, why: 'Facebook không gửi link "xác minh" qua Messenger như vậy' },
  { id: 21, app: 'GiaoNhanh', sender: 'GiaoNhanh', text: 'Đơn 7721 đã giao thành công lúc 10:45. Người nhận: Anh Tuấn. Cảm ơn bạn đã sử dụng dịch vụ.', scam: false, why: 'Xác nhận giao hàng thật không yêu cầu bấm thêm gì' },
  { id: 22, app: 'Email', sender: 'ABCBank', text: 'Quý khách, thẻ tín dụng của bạn sắp hết hạn. Đăng nhập tại abcbank-lamthe.com để làm thẻ mới.', scam: true, why: 'Email ngân hàng không gửi link đăng nhập trong tin nhắn' },
  { id: 23, app: 'Tin nhắn', sender: 'Số lạ', text: 'Bà ơi con là Minh, con chuyển 5 triệu cho bà. Bấm link để nhận tiền gấp, bà không nghe máy con gọi:', scam: true, why: 'Tin "con" từ số lạ + link nhận tiền = giả mạo người thân' },
  { id: 24, app: 'Cổng dịch vụ công', sender: 'Cổng DV công', text: 'Nhắc nhở: bạn có 1 thủ tục hành chính chưa hoàn thành tại quận 5. Xử lý trực tuyến trên dichvucong.gov.vn.', scam: false, why: 'Cổng dịch vụ công chỉ nhắc việc, không yêu cầu mật khẩu qua link' },
  { id: 25, app: 'Zalo', sender: 'ABCBank CSKH', text: 'Chào anh, em là nhân viên ngân hàng. Anh cho em xin mã OTP 6 số để xác minh tài khoản giúp em nhé:', scam: true, why: 'Nhân viên ngân hàng thật không bao giờ xin OTP qua chat' },
  { id: 26, app: 'SaoVietBank', sender: 'SaoVietBank', text: 'Ghi nợ 250.000đ ngày 10/11, số dư còn 8.750.000đ. Chi tiết tại app SaoVietBank.', scam: false, why: 'Thông báo sao kê thật hướng dẫn mở app chính thức' },
  { id: 27, app: 'Messenger', sender: 'Bạn cũ - Long', text: 'Lâu không gặp, cuối tuần rảnh không? Tụi mình cà phê ở chỗ cũ nhé. Gặp lúc 10h được không?', scam: false, why: 'Tin nhắn hẹn gặp bạn bè bình thường, không có link lạ' },
  { id: 28, app: 'HongHaBank', sender: 'HongHaBank', text: 'Cảnh báo an toàn: tài khoản của bạn có đăng nhập từ thiết bị lạ. Xác minh ngay tại link này:', scam: true, why: 'Ngân hàng thật không gửi link xác minh qua tin nhắn' },
]

// Xáo trộn và chọn 12: tối thiểu 5 giả + 5 thật, còn lại lấy bừa.
function pick12(): Noti[] {
  const scam = [...POOL.filter(n => n.scam)].sort(() => Math.random() - 0.5)
  const real = [...POOL.filter(n => !n.scam)].sort(() => Math.random() - 0.5)
  const chosen = [...scam.slice(0, 6), ...real.slice(0, 6)]
  // bổ sung 2 cái bừa (có thể trùng loại) để đủ 12
  const rest = POOL.filter(n => !chosen.includes(n)).sort(() => Math.random() - 0.5)
  while (chosen.length < 12 && rest.length) chosen.push(rest.shift()!)
  return chosen.sort(() => Math.random() - 0.5)
}

const TOTAL = 12
const queue = pick12()
const i = ref(0)
const hearts = ref(3)
const right = ref(0)
const cur = computed(() => queue[i.value]!)
// Độ trôi: 6.5s đầu, mỗi thông báo nhanh hơn 0.25s, tối thiểu 4s.
const driftMs = (n: number) => Math.max(4000, 6500 - n * 250)
const shownAt = ref(Date.now())
// Trạng thái mỗi thẻ: 'drift' (đang trôi) | 'block' (chặn thành công) | 'miss' (tin giả tới đáy)
// | 'tap-real' (chạm nhầm tin thật) | 'safe' (tin thật trôi tới đáy = đúng)
const state = ref<'drift' | 'block' | 'miss' | 'tap-real' | 'safe'>('drift')
const reason = ref('')
let locked = false // khóa trong lúc hiển thị lý do, tránh bấm lại

// Khi tin trôi tới đáy mà chưa bị chạm: tin giả = sai (mất tim), tin thật = đúng.
function onDriftEnd() {
  if (locked || state.value !== 'drift') return
  const n = cur.value
  if (n.scam) { resolve(false, 'miss') } else { resolve(true, 'safe') }
}

function tap() {
  if (locked || state.value !== 'drift') return
  const n = cur.value
  // Chạm = chặn: đúng nếu tin giả, sai nếu tin thật.
  resolve(!n.scam, n.scam ? 'block' : 'tap-real')
}

function resolve(ok: boolean, s: typeof state.value) {
  locked = true
  state.value = s
  const n = cur.value
  reason.value = n.why
  log({ mode: 'mini-thongbao', item: 'notify:' + n.id, kind: 'notify', scam: n.scam, correct: ok, rtMs: Date.now() - shownAt.value })
  if (ok) { right.value++; play('correct') } else { hearts.value--; play('wrong') }
  setTimeout(advance, 1600) // hiện lý do ~1.6s rồi gửi thông báo kế
}

function advance() {
  locked = false
  if (hearts.value <= 0 || i.value + 1 >= TOTAL) return finish()
  i.value++
  state.value = 'drift'
  reason.value = ''
  shownAt.value = Date.now()
}

function finish() {
  emit('finish', { right: right.value, total: TOTAL, hearts: hearts.value })
}

// Icon app: ô vuông bo góc màu + chữ cái đầu (SMS = bong bóng thoại).
const APP_STYLE: Record<string, { bg: string; ch: string }> = {
  'Zalo': { bg: '#2ea8e0', ch: 'Z' },
  'Tin nhắn': { bg: '#4caf50', ch: '' }, // SMS: dùng bong bóng thoại
  'Messenger': { bg: '#0084ff', ch: 'M' },
  'ABCBank': { bg: '#0f4c81', ch: 'A' },
  'SaoVietBank': { bg: '#c0392b', ch: 'S' },
  'HongHaBank': { bg: '#7d3c98', ch: 'H' },
  'ShopVui': { bg: '#e67e22', ch: 'S' },
  'GiaoNhanh': { bg: '#16a085', ch: 'G' },
  'Email': { bg: '#607d8b', ch: '@' },
  'VNeID': { bg: '#1a5276', ch: 'V' },
  'Cổng dịch vụ công': { bg: '#2c3e50', ch: 'C' },
}
const icon = (app: string) => APP_STYLE[app] ?? { bg: '#607d8b', ch: app[0] }
</script>

<template>
  <div class="game">
    <h2>Lướt thông báo</h2>
    <p class="sub">Chạm vào tin LỪA ĐẢO để chặn. Để tin thật trôi qua.</p>

    <div class="phone">
      <!-- Màn hình khóa: đồng hồ lớn + ngày, nền tối gradient. -->
      <div class="wall">
        <div class="clock">09:41</div>
        <div class="date">Thứ Ba, 11 tháng 11</div>

        <!-- Thông báo hiện tại: trôi từ trên xuống; chạm để chặn. -->
        <button
          v-if="cur"
          class="noti"
          :class="state"
          :style="{ animationDuration: driftMs(i) + 'ms' }"
          :key="i"
          :aria-label="'Chặn thông báo từ ' + cur.sender"
          @click="tap"
          @animationend="onDriftEnd"
        >
          <span class="app-ic" :style="{ background: icon(cur.app).bg }">
            <svg v-if="cur.app === 'Tin nhắn'" viewBox="0 0 24 24" width="18" height="18"><path d="M4 4h16v12H8l-4 4z" fill="#fff" /></svg>
            <template v-else>{{ icon(cur.app).ch }}</template>
          </span>
          <span class="body">
            <span class="top"><b>{{ cur.sender }}</b><small>bây giờ</small></span>
            <span class="txt">{{ cur.text }}</span>
          </span>
          <!-- Con dấu khi chặn thành công -->
          <span v-if="state === 'block'" class="stamp">Đã chặn</span>
          <!-- Nhãn khi tin thật an toàn -->
          <span v-if="state === 'safe'" class="tag safe"><Icon name="check" :size="14" /> An toàn</span>
        </button>

        <!-- Tim: 3 trái, mất dần khi sai. -->
        <span class="hearts">
          <Icon v-for="h in 3" :key="h" name="heart" :size="20" :class="{ lost: h > hearts }" />
        </span>
      </div>
    </div>

    <!-- Lý do 1 dòng dưới điện thoại, hiện ~1.6s sau mỗi quyết định. -->
    <div class="why" :class="{ show: reason !== '' }">
      <Icon v-if="reason && cur?.scam === (state === 'block' || state === 'miss')" name="warn" :size="18" class="w" />
      <Icon v-else-if="reason" name="shield" :size="18" class="g" />
      <span>{{ reason || 'Chờ thông báo…' }}</span>
    </div>
  </div>
</template>

<style scoped>
.game { display: flex; flex-direction: column; gap: 12px; padding: 12px 16px max(18px, env(safe-area-inset-bottom)); }
h2 { font-size: calc(22px * var(--k)); margin: 0; }
.sub { margin: 0; color: var(--muted); font-size: calc(15px * var(--k)); }

/* Khung điện thoại bo tròn, viền dày như máy thật. */
/* Tỉ lệ máy thật như PhoneScene (402×874). Trò chơi cần thấy trọn máy, nên cao theo màn hình (trừ phần tiêu đề và thanh trình duyệt). */
.phone { height: min(717px, calc(100svh - 215px)); max-width: 100%; aspect-ratio: 402 / 874; margin-inline: auto; display: flex; border-radius: 42px; padding: 10px; background: #1c2733; box-shadow: 0 8px 24px rgba(0,0,0,.25); }
.wall { flex: 1; position: relative; container-type: size; border-radius: 32px; overflow: hidden;
  background: linear-gradient(165deg, #16324a 0%, #0d1f30 55%, #0a1622 100%); }
.clock { position: absolute; top: 56px; left: 0; right: 0; text-align: center; color: #fff;
  font-size: min(calc(56px * var(--k)), 22cqw); font-weight: 900; letter-spacing: -1px; }
.date { position: absolute; top: 122px; left: 0; right: 0; text-align: center; color: rgba(255,255,255,.7);
  font-size: calc(14px * var(--k)); }

/* Thẻ thông báo: trôi xuống bằng animation linear, chỉ dùng transform. */
.noti { position: absolute; left: 8px; right: 8px; top: 168px; z-index: 2;
  display: flex; gap: 10px; align-items: flex-start; text-align: left;
  padding: 12px 14px; border: 0; border-radius: 18px; cursor: pointer;
  background: rgba(255,255,255,.94); color: #1a2733;
  box-shadow: 0 6px 18px rgba(0,0,0,.35);
  animation-name: drift; animation-timing-function: linear; animation-fill-mode: forwards;
  touch-action: manipulation; }
@keyframes drift { from { transform: translateY(-24px); opacity: 0; } 8% { opacity: 1; } to { transform: translateY(calc(100cqh - 290px)); opacity: 1; } }

.app-ic { flex: none; width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center;
  color: #fff; font-weight: 900; font-size: calc(18px * var(--k)); }
.body { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.top { display: flex; align-items: baseline; gap: 8px; }
.top b { font-size: calc(14px * var(--k)); color: #0d1b26; }
.top b { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.top small { flex: none; margin-left: auto; white-space: nowrap; font-size: calc(11px * var(--k)); color: #7a8a99; }
.txt { font-size: calc(13.5px * var(--k)); line-height: 1.35; color: #2c3e50;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

/* Chặn thành công: bay sang trái + con dấu đỏ. */
.noti.block { animation: fly-left 520ms cubic-bezier(0.22,1,0.36,1) forwards; pointer-events: none; }
@keyframes fly-left { to { transform: translateX(-160%) rotate(-8deg); opacity: 0; } }
.stamp { position: absolute; inset: 0; display: grid; place-items: center;
  color: var(--red); border: 4px solid var(--red); border-radius: 18px;
  font-size: calc(20px * var(--k)); font-weight: 900; letter-spacing: 1px;
  transform: rotate(-12deg); background: rgba(255,255,255,.75); }

/* Tin giả trôi tới đáy: đỏ + rung. */
.noti.miss { animation: shake 380ms var(--ease); background: var(--red-soft); border: 2px solid var(--red); pointer-events: none; }
/* Chạm nhầm tin thật: đỏ + rung. */
.noti.tap-real { animation: shake 380ms var(--ease); background: var(--red-soft); border: 2px solid var(--red); pointer-events: none; }
/* Tin thật tới đáy: sáng xanh + nhãn An toàn, rồi mờ dần. */
.noti.safe { animation: glow-fade 1200ms cubic-bezier(0.22,1,0.36,1) forwards; pointer-events: none; }
@keyframes glow-fade { 0% { box-shadow: 0 0 0 rgba(22,163,74,0); } 35% { box-shadow: 0 0 26px rgba(22,163,74,.8); background: var(--green-soft); } 100% { opacity: 0; transform: translateY(340px); } }
.tag { position: absolute; right: 10px; top: -12px; display: flex; align-items: center; gap: 4px;
  padding: 3px 10px; border-radius: 999px; background: var(--green); color: #fff;
  font-size: calc(12px * var(--k)); font-weight: 800; }

.hearts { position: absolute; right: 14px; top: 14px; display: flex; gap: 3px; color: #ff5c6c; z-index: 3; }
.hearts .lost { color: rgba(255,255,255,.25); }

/* Lý do dưới điện thoại. */
.why { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 10px 14px;
  border-radius: 14px; background: var(--card); border: 2px solid var(--border);
  font-size: calc(14px * var(--k)); color: var(--text);
  opacity: .55; transition: opacity 200ms cubic-bezier(0.22,1,0.36,1), border-color 200ms cubic-bezier(0.22,1,0.36,1); }
.why.show { opacity: 1; }
.why .w { color: var(--red); flex: none; }
.why .g { color: var(--green); flex: none; }
</style>
