<script setup lang="ts">
const emit = defineEmits<{ finish: [{ right: number; total: number; hearts: number }] }>()
const { log } = useStore()
const { play } = useSound()

type Noti = { id: number; app: string; sender: string; text: string; scam: boolean; why: string }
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

function pick12(): Noti[] {
  const scam = [...POOL.filter(n => n.scam)].sort(() => Math.random() - 0.5)
  const real = [...POOL.filter(n => !n.scam)].sort(() => Math.random() - 0.5)
  return [...scam.slice(0, 6), ...real.slice(0, 6)].sort(() => Math.random() - 0.5)
}

const TOTAL = 12
const queue = pick12()
const dem = useNight()
const i = ref(0)
const hearts = ref(3)
const right = ref(0)
const cur = computed(() => queue[i.value]!)
const driftMs = (n: number) => Math.max(4000, 6500 - n * 250)
const shownAt = ref(Date.now())
const state = ref<'drift' | 'block' | 'miss' | 'tap-real' | 'safe'>('drift')
const reason = ref('')
let locked = false

// giữ tin ở đúng chỗ đang đứng khi đổi sang hoạt cảnh đúng/sai
const hold = (e: Event) => { const el = e.currentTarget as HTMLElement; el.style.setProperty('--at', getComputedStyle(el).transform) }

function onDriftEnd(e: Event) {
  if (locked || state.value !== 'drift') return
  hold(e)
  resolve(!cur.value.scam, cur.value.scam ? 'miss' : 'safe')
}

function tap(e: Event) {
  if (locked || state.value !== 'drift') return
  const n = cur.value
  hold(e)
  resolve(!n.scam, n.scam ? 'block' : 'tap-real')
}

function resolve(ok: boolean, s: typeof state.value) {
  locked = true
  state.value = s
  const n = cur.value
  reason.value = n.why
  log({ mode: 'mini-thongbao', item: 'notify:' + n.id, kind: 'notify', scam: n.scam, correct: ok, rtMs: Date.now() - shownAt.value })
  if (ok) { right.value++; play('correct') } else { hearts.value--; play('wrong') }
  setTimeout(advance, 1600)
}

function advance() {
  locked = false
  if (hearts.value <= 0 || i.value + 1 >= TOTAL) return emit('finish', { right: right.value, total: TOTAL, hearts: hearts.value })
  i.value++
  state.value = 'drift'
  reason.value = ''
  shownAt.value = Date.now()
}

const APP_STYLE: Record<string, { bg: string; ch: string }> = {
  'Zalo': { bg: '#2ea8e0', ch: 'Z' },
  'Tin nhắn': { bg: '#4caf50', ch: '' },
  'Messenger': { bg: '#0084ff', ch: 'M' },
  'ABCBank': { bg: '#0f4c81', ch: 'A' },
  'SaoVietBank': { bg: '#c0392b', ch: 'S' },
  'HongHaBank': { bg: '#7d3c98', ch: 'H' },
  'GiaoNhanh': { bg: '#16a085', ch: 'G' },
  'Email': { bg: '#607d8b', ch: '@' },
  'VNeID': { bg: '#1a5276', ch: 'V' },
  'Cổng dịch vụ công': { bg: '#2c3e50', ch: 'C' },
}
const icon = (app: string) => APP_STYLE[app] ?? { bg: '#607d8b', ch: app[0] }
</script>

<template>
  <div class="game">
    <div class="lead">
      <div class="head"><h2>Lướt thông báo</h2><span class="hearts" aria-label="Số tim"><Art v-for="h in 3" :key="h" :name="h > hearts ? 'heartoff' : 'heart'" :size="28" /></span></div>
      <p class="sub">Chạm vào tin LỪA ĐẢO để chặn. Để tin thật trôi qua.</p>
    </div>

    <div class="phone">
      <div class="wall" :class="{ dem }">
        <i class="cloud c1" /><i class="cloud c2" />
        <div class="clock">09:41</div>
        <div class="date">Thứ Ba, 11 tháng 11</div>

        <button
          v-if="cur"
          class="noti"
          :class="state"
          :style="{ '--ms': driftMs(i) + 'ms' }"
          :key="i"
          :aria-label="'Chặn thông báo từ ' + cur.sender"
          @click="tap"
          @animationend.self="onDriftEnd"
        >
          <span class="app-ic" :style="{ background: icon(cur.app).bg }">
            <svg v-if="cur.app === 'Tin nhắn'" viewBox="0 0 24 24" width="18" height="18"><path d="M4 4h16v12H8l-4 4z" fill="#fff" /></svg>
            <template v-else>{{ icon(cur.app).ch }}</template>
          </span>
          <span class="from"><b>{{ cur.sender }}</b><small>bây giờ</small></span>
          <span class="txt">{{ cur.text }}</span>
          <span v-if="state === 'block'" class="stamp"><span>Đã chặn</span></span>
          <span v-if="state === 'safe'" class="tag"><Icon name="check" :size="18" /> An toàn</span>
        </button>
      </div>
    </div>

    <div class="why" :class="reason ? (state === 'block' || state === 'safe' ? 'ok' : 'bad') : ''" role="status">
      <i v-if="reason" class="mark"><Icon :name="state === 'block' || state === 'safe' ? 'check' : 'close'" :size="18" /></i>
      <span><b v-if="reason && state !== 'block' && state !== 'safe'" class="wrong">Chưa đúng</b>{{ reason || 'Chờ thông báo…' }}</span>
    </div>
  </div>
</template>

<style scoped>
.game { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; width: 100%; max-width: 560px; margin: 0 auto; }
.head { display: flex; align-items: center; gap: 10px; }
h2 { flex: 1; font-size: calc(26px * var(--k)); }
.hearts { display: flex; gap: 2px; }
.sub { margin: 4px 0 0; color: var(--text); font-size: calc(17px * var(--k)); line-height: 1.4; }
.phone { --k: min(var(--ku), 1.15); flex: 1 0 380px; min-height: 0; width: min(100%, 400px); margin: 5px auto; padding: 9px; display: flex; border-radius: 42px; background: #17212d; box-shadow: var(--phone-edge); }
/* hình nền điện thoại: trời hai mảng màu và mây, không chuyển màu */
.wall { flex: 1; position: relative; container-type: size; border-radius: 33px; overflow: hidden; background: #1c5fc4; --cl: #4b8ce8; }
.wall::after { content: ''; position: absolute; left: -20%; right: -20%; bottom: -12cqh; height: 38cqh; border-radius: 50% 50% 0 0; background: #1a4fa6; }
.wall.dem { background: #14244d; --cl: #2c437c; } .wall.dem::after { background: #0f1b3b; }
.cloud { position: absolute; width: 58cqw; aspect-ratio: 640 / 289; background: var(--cl); -webkit-mask: var(--m) center / 100% 100% no-repeat; mask: var(--m) center / 100% 100% no-repeat; }
.c1 { --m: url(/art/may/1.webp); left: -14cqw; top: 34cqh; } .c2 { --m: url(/art/may/3.webp); right: -16cqw; top: 52cqh; }
.clock { position: absolute; top: 14px; left: 0; right: 0; text-align: center; color: #fff; font-size: min(calc(56px * var(--k)), 13cqh); font-weight: 900; line-height: 1.1; letter-spacing: -1px; }
.date { position: absolute; top: calc(16px + min(calc(62px * var(--k)), 14.4cqh)); left: 0; right: 0; text-align: center; color: #fff; font-size: calc(16px * var(--k)); font-weight: 700; }
.noti { --from: calc(52px + min(calc(62px * var(--k)), 14.4cqh)); position: absolute; left: 8px; right: 8px; top: var(--from); z-index: 2; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: 6px 10px; text-align: left; padding: 12px 14px 14px; border: 3px solid #fff; border-radius: 22px; cursor: pointer; background: #fff; color: #1a2733; box-shadow: 0 5px 0 #a9c1e2; animation-name: drift; animation-duration: var(--ms); animation-timing-function: linear; animation-fill-mode: forwards; touch-action: manipulation; }
@keyframes drift { from { transform: translateY(-24px); opacity: 0; } 8% { opacity: 1; } to { transform: translateY(max(24px, calc(100cqh - var(--from) - 100% - 18px))); opacity: 1; } }
.app-ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: #fff; font-weight: 900; font-size: 20px; }
.from { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
.from b { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: #0d1b26; font-size: calc(17px * var(--k)); }
.from small { flex: none; margin-left: auto; color: #566573; font-size: calc(14px * var(--k)); }
.txt { grid-column: 1 / -1; color: #22313f; font-size: calc(17px * var(--k)); font-weight: 500; line-height: 1.35; overflow-wrap: anywhere; }
.noti.block, .noti.miss, .noti.tap-real, .noti.safe { pointer-events: none; }
.noti.block { animation: fly-left 900ms var(--ease) forwards; }
@keyframes fly-left { 0%, 55% { transform: var(--at); opacity: 1; } 100% { transform: translateX(-120%) var(--at) rotate(-8deg); opacity: 0; } }
.stamp { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 18px; background: rgba(255, 255, 255, 0.7); }
.stamp span { padding: 6px 18px; border: 4px solid #e93f3f; border-radius: 14px; background: #fff; color: #b3201f; font-size: calc(24px * var(--k)); font-weight: 900; rotate: -8deg; animation: stamp 220ms var(--spring) both; }
@keyframes stamp { from { transform: scale(1.7); opacity: 0; } }
.noti.miss, .noti.tap-real { transform: var(--at); animation: jolt 380ms var(--ease); background: #ffe3e0; border-color: #e93f3f; box-shadow: 0 5px 0 #b82a2a; }
@keyframes jolt { 20%, 60% { transform: translateX(-6px) var(--at); } 40%, 80% { transform: translateX(6px) var(--at); } }
.noti.safe { animation: settle 1200ms var(--ease) forwards; background: #def7d2; border-color: #2f9f22; box-shadow: 0 5px 0 #217a17; }
@keyframes settle { 0%, 60% { transform: var(--at); opacity: 1; } 100% { opacity: 0; transform: translateY(40px) var(--at); } }
.tag { position: absolute; right: 12px; top: -18px; display: flex; align-items: center; gap: 4px; padding: 3px 12px; border-radius: 999px; background: #217a17; color: #fff; font-size: calc(17px * var(--k)); font-weight: 800; }
.why { display: flex; align-items: center; gap: 12px; min-height: calc(76px * var(--k)); padding: 12px 16px; border-radius: 22px; background: var(--card); box-shadow: var(--float); color: var(--muted); font-size: calc(17px * var(--k)); font-weight: 700; line-height: 1.35; }
.why.ok { background: var(--green-soft); color: var(--green-ink); } .why.bad { background: var(--red-soft); color: var(--red-ink); }
.wrong { display: block; }
.mark { flex: none; width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: var(--green); color: #fff; } .bad .mark { background: var(--red); }
/* rộng: điện thoại bên trái, lời dẫn và lời giải thích bên phải */
@media (min-width: 900px), (orientation: landscape) and (max-height: 500px) {
  .game { display: grid; grid-template-columns: auto minmax(0, 420px); grid-template-rows: auto 1fr; justify-content: center; gap: 18px clamp(24px, 6vw, 72px); max-width: none; }
  .phone { grid-area: 1 / 1 / 3 / 2; width: min(400px, 44vw); height: 100%; max-height: 720px; margin: 5px; align-self: center; }
  .lead { align-self: end; } .why { align-self: start; }
}
@media (min-width: 900px) and (min-height: 700px) { .lead { padding-top: 22vh; } h2 { font-size: calc(36px * var(--k)); } .sub { font-size: calc(21px * var(--k)); } .why { font-size: calc(20px * var(--k)); padding: 18px 20px; } }
@media (max-height: 640px) { .phone { flex-basis: 250px; } .clock, .date { display: none; } .noti { --from: 20px; } }
@media (max-height: 640px) and (orientation: portrait) { .sub { display: none; } }
/* giảm chuyển động: tin đứng yên nhưng vẫn chờ đủ thời gian đọc (quy tắc chung rút mọi hoạt cảnh còn 1 ms) */
@media (prefers-reduced-motion: reduce) { .noti.drift { animation-name: still; animation-duration: var(--ms) !important; } @keyframes still { to { opacity: 1; } } }
</style>
