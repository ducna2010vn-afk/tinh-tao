<script setup lang="ts">
import { STEPS, GROUPS, HOOKS } from '~/data/gioi-thieu'
// Trang Giới thiệu: bốn chương theo noi-dung-landing.md. Mở được khi chưa có hồ sơ (xem middleware chao).
useSeoMeta({ title: 'Giới thiệu · CyberSafe', description: 'Trò chơi luyện mắt nhìn ra lừa đảo, kịch bản lấy từ bản án thật.' })
const { state } = useStore()
const play = computed(() => (state.value.profile ? '/' : '/chao'))
const g = ref(0)
const CHAPTERS = [['ban-an', 'Bản án thật'], ['sau-nhom', 'Sáu nhóm lừa'], ['trach-nhiem', 'Trách nhiệm'], ['vi-sao', 'Vì sao bị lừa']]
const CHANNEL = [['Gặp mặt', 55], ['Kết hợp', 24], ['Qua mạng', 19], ['Chưa rõ', 2]] as const
const PSYCH = [['Quan hệ, thiện cảm', 39], ['Lợi lộc', 28], ['Uy quyền', 24]] as const

// Hiện dần khi cuộn: phần tử có data-r được gắn lớp .in khi vào màn hình; CSS lo kiểu hiện (up, scale, side, wipe, stagger).
// Giảm chuyển động hoặc chưa chạy JS thì không ẩn gì cả.
const root = ref<HTMLElement | null>(null)
const small = ref(false)
let motion = false
onMounted(() => {
  small.value = matchMedia('(max-width: 760px)').matches
  motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!motion) return
  const el = root.value!
  el.querySelectorAll('[data-r="stagger"]').forEach(s => [...s.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i))))
  el.classList.add('anim')
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return
    e.target.classList.add('in')
    io.unobserve(e.target)
  }), { rootMargin: '0px 0px -8% 0px' })
  el.querySelectorAll('[data-r]').forEach(n => io.observe(n))
  onBeforeUnmount(() => io.disconnect())
})

// Mở/đóng mục chi tiết có trượt chiều cao; bấm lại giữa chừng thì đổi chiều từ đúng chỗ đang dừng.
function toggle(e: MouseEvent) {
  if (!motion) return
  e.preventDefault()
  const d = (e.currentTarget as HTMLElement).parentElement as HTMLDetailsElement
  const body = d.lastElementChild as HTMLElement
  const opening = !d.open || d.dataset.closing === '1'
  const from = d.open ? body.offsetHeight : 0
  body.getAnimations().forEach(a => a.cancel())
  delete d.dataset.closing
  d.open = true
  const to = opening ? body.scrollHeight : 0
  if (!opening) d.dataset.closing = '1'
  const n = String(Number(d.dataset.n ?? 0) + 1) // lần bấm mới nhất; lệnh đóng của lần bấm cũ không được đóng mục vừa mở lại
  d.dataset.n = n
  const a = body.animate({ height: [`${from}px`, `${to}px`], opacity: opening ? [0, 1] : [1, 0] }, { duration: opening ? 380 : 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  a.onfinish = () => { if (!opening && d.dataset.n === n) { d.open = false; delete d.dataset.closing } }
}
</script>

<template>
  <div ref="root" class="gt">
    <header class="top">
      <div class="wrap">
        <NuxtLink to="/" class="logo"><img src="/vet.svg" alt="" width="34" height="34">CyberSafe</NuxtLink>
        <NuxtLink :to="play" class="btn small">Chơi ngay</NuxtLink>
      </div>
    </header>

    <section class="hero wrap">
      <div>
        <h1 data-r="up">Trò chơi luyện mắt nhìn ra lừa đảo</h1>
        <p class="lead" data-r="up">Dành cho ông bà và các bạn học sinh.</p>
        <p data-r="up">Mỗi màn là một chiếc điện thoại giả lập: tin nhắn đến, cuộc gọi reo, shipper gõ cửa, có người nhờ chuyển tiền. Bạn chọn làm theo, hỏi lại hay dừng lại.</p>
        <ul class="ticks" data-r="stagger">
          <li>Tin lừa trộn với tin thật để bạn tập phân biệt.</li>
          <li>Chọn đúng thì giữ được tiền, nghi oan người thật thì mất điểm uy tín.</li>
          <li>Hết màn, bạn biết mình bỏ sót dấu hiệu nào và kẻ lừa đánh vào tâm lý gì.</li>
        </ul>
      </div>
      <div class="hero-vet" data-r="scale"><div class="bob"><Vet mood="determined" :size="small ? 140 : 220" no-tap /></div></div>
      <nav class="toc" aria-label="Các chương" data-r="stagger">
        <a v-for="([id, name], i) in CHAPTERS" :key="id" :href="`#${id}`"><b>{{ i + 1 }}</b>{{ name }}</a>
      </nav>
    </section>

    <!-- Chương 1 -->
    <section id="ban-an" class="act a1">
      <div class="wrap">
        <h2 data-r="wipe"><b>1</b>Kịch bản lấy từ bản án thật</h2>
        <div class="cols">
          <div>
            <p data-r="up">Nhóm thực hiện thu thập khoảng <strong>9.800 bản án</strong> lừa đảo đã công bố của Tòa án Việt Nam, được Tòa án nhân dân tối cao cho phép sử dụng.</p>
            <ul class="ticks" data-r="stagger">
              <li>Bản án đã ẩn danh: không tên người, số điện thoại hay số tài khoản thật nào vào trò chơi.</li>
              <li>Mỗi bản án được tách thành kịch bản: tiếp cận thế nào, dựng chuyện gì, ép ra sao, lấy tiền bằng cách nào.</li>
              <li>Mỗi tình huống trong game ghép từ nhiều vụ.</li>
            </ul>
          </div>
          <blockquote data-r="side">Chuyện trong bản án đã được tòa xác minh, không phải lời đồn trên mạng.</blockquote>
        </div>

        <h3 data-r="up">Bản án nói gì? <small>sơ bộ, 4.084 bản án</small></h3>
        <div class="data" data-r="stagger">
          <div class="big"><b>149 triệu</b><span>đồng bị chiếm đoạt, trung vị mỗi bản án</span></div>
          <div class="big"><b>~1.500</b><span>bản án có người mua, bán, thuê tài khoản ngân hàng, gần 4 trong 10</span></div>
          <figure class="bar-wrap">
            <figcaption>Kênh lừa</figcaption>
            <div class="stack">
              <span v-for="([k, v], i) in CHANNEL" :key="k" :class="`s${i}`" :style="{ flexGrow: v, '--j': i }" :title="`${k} ${v}%`" />
            </div>
            <ul class="legend"><li v-for="([k, v], i) in CHANNEL" :key="k"><i :class="`s${i}`" />{{ k }} <b>{{ v }}%</b></li></ul>
          </figure>
          <figure class="bar-wrap">
            <figcaption>Đòn tâm lý chính</figcaption>
            <div v-for="([k, v], i) in PSYCH" :key="k" class="row">
              <span>{{ k }}</span><i :style="{ width: v * 2 + '%', '--j': i }" /><b>{{ v }}%</b>
            </div>
          </figure>
        </div>
        <ol class="surprise" data-r="stagger">
          <li>Đòn mạnh nhất là <strong>lòng tin</strong>, mạnh hơn cả đe dọa. Kẻ lừa thường là "người quen", "người yêu", "người có quan hệ".</li>
          <li>Hơn một nửa là lừa gặp mặt, nhưng cứ 10 kịch bản thì hơn 4 có ít nhất một bước qua mạng hoặc điện thoại.</li>
        </ol>

        <h3 data-r="up">Bức tranh chung ở Việt Nam</h3>
        <ul class="ticks" data-r="stagger">
          <li>Bộ Công an ghi nhận hơn 6.000 vụ lừa đảo trực tuyến năm 2024 (thiệt hại hơn 12.000 tỷ đồng) và khoảng 4.200 vụ năm 2025 (gần 5.000 tỷ đồng).</li>
          <li>Khảo sát năm 2025 của Hiệp hội An ninh mạng quốc gia trên 60.300 người: mạo danh công an phổ biến nhất, chỉ 32% nạn nhân trình báo. Đây là số khảo sát, không cộng với số vụ của Bộ Công an được.</li>
        </ul>

        <h3 data-r="up">Chúng tôi hứa gì, và không hứa gì</h3>
        <p data-r="up">Hai thí nghiệm với hơn 19.500 và 12.500 người cho thấy học chống lừa đảo một lần rồi thôi gần như không có tác dụng. Nhắc lại nhiều lần thì hiệu quả hơn. Vì vậy trò chơi:</p>
        <ol class="rules" data-r="stagger">
          <li>Luyện bằng tình huống, mỗi lần chơi một biến thể mới.</li>
          <li>Trộn tin thật với tin lừa và chấm cả hai chiều: bắt được tin lừa, không nghi oan tin thật.</li>
          <li>Mời bạn chơi lại định kỳ để kỹ năng không mai một.</li>
        </ol>
        <p class="honest" data-r="up">Chơi xong vẫn có thể bị lừa. Mục tiêu là bạn nhận ra sớm hơn và quen dừng lại kiểm tra.</p>
      </div>
    </section>

    <!-- Chương 2: chọn nhóm nào thì kịch bản 6 bước chạy lại và con dấu "Dừng" đập xuống -->
    <section id="sau-nhom" class="act a2">
      <div class="wrap">
        <h2 data-r="wipe"><b>2</b>Sáu nhóm lừa đảo hay gặp</h2>
        <p data-r="up">Kẻ lừa có hàng trăm chiêu, nhưng gần như chiêu nào cũng đi qua 6 bước. Chặn được một bước là vụ lừa có thể đổ.</p>
        <ol class="chain" data-r="stagger"><li v-for="s in STEPS" :key="s">{{ s }}</li></ol>

        <div class="tabs" role="group" aria-label="Chọn nhóm lừa đảo" data-r="stagger">
          <button v-for="(x, i) in GROUPS" :key="x.tab" type="button" :aria-pressed="g === i" @click="g = i">{{ x.tab }}</button>
        </div>
        <!-- Hai thẻ chồng lên nhau trong lúc chuyển để chiều cao không sụt, trang không bị giật -->
        <div class="case-wrap" aria-live="polite" data-r="up">
          <Transition name="swap">
            <article :key="g" class="case">
              <h3>{{ GROUPS[g]!.title }}</h3>
              <p class="note">{{ GROUPS[g]!.note }}</p>
              <div class="cols">
                <div>
                  <h4>Kịch bản điển hình <span class="who">{{ GROUPS[g]!.who }}</span></h4>
                  <ol class="script">
                    <li v-for="(t, i) in GROUPS[g]!.script" :key="i" :style="{ '--i': i }"><b>{{ STEPS[i] }}</b>{{ t }}</li>
                  </ol>
                </div>
                <div>
                  <h4>Dấu hiệu nhận biết</h4>
                  <ul class="ticks">
                    <li v-for="s in GROUPS[g]!.signs" :key="s">{{ s }}</li>
                  </ul>
                  <h4>Biến thể hay gặp</h4>
                  <dl class="variants">
                    <template v-for="[k, v] in GROUPS[g]!.variants" :key="k"><dt>{{ k }}</dt><dd>{{ v }}</dd></template>
                  </dl>
                </div>
              </div>
              <div class="stop"><span class="stamp">Dừng</span><p>{{ GROUPS[g]!.stop }}</p></div>
              <p v-if="g === 3" class="aside">Bị dọa tung ảnh hay bị bảo rời nhà thì em không có lỗi. Báo ngay bố mẹ hoặc thầy cô: kẻ xấu cần em giữ bí mật, nên nói ra là cách thoát nhanh nhất.</p>
            </article>
          </Transition>
        </div>

        <div class="again" data-r="up">
          <h3>Cẩn thận "lừa lần hai"</h3>
          <p>Đã bị lừa một lần, bạn dễ bị nhắm lại. Kẻ lừa giả luật sư, công an hoặc "dịch vụ lấy lại tiền" rồi đòi phí trước. Một nghiên cứu ở Mỹ trên 1,33 triệu người cho thấy người từng bị lừa dễ bị lừa lại, nhất là người lớn tuổi.</p>
          <p><strong>Ai bắt bạn nộp tiền để lấy lại tiền đều là kẻ lừa.</strong> Hãy trình báo công an.</p>
        </div>
      </div>
    </section>

    <!-- Chương 3 -->
    <section id="trach-nhiem" class="act a3">
      <div class="wrap">
        <h2 data-r="wipe"><b>3</b>Nâng cao nhận thức và trách nhiệm</h2>
        <p data-r="up">Phần pháp lý dưới đây áp dụng cho người đã thành niên, cập nhật ngày 12/11/2026. Mức phạt cụ thể do cơ quan có thẩm quyền quyết định theo từng vụ.</p>
        <ol class="three" data-r="stagger">
          <li><b>OTP chỉ dành cho bạn.</b> Ai xin OTP là kẻ lừa.</li>
          <li><b>Ngân hàng không gửi link</b> qua tin nhắn hay email, trừ khi bạn yêu cầu.</li>
          <li><b>Đừng đặt mật khẩu là ngày sinh.</b> Mỗi ứng dụng một mật khẩu.</li>
        </ol>

        <div class="faq" data-r="stagger">
          <details>
            <summary @click="toggle">Mất ví, mất điện thoại, mất thẻ: làm gì trước?</summary>
            <div class="body">
              <p>Kẻ gian có máy, có thẻ thường chuyển tiền ngay, nên khóa tiền trước, làm giấy tờ sau:</p>
              <ol>
                <li>Khóa thẻ và tài khoản: gọi tổng đài in sau thẻ, hoặc mượn máy người thân đăng nhập ngân hàng.</li>
                <li>Báo nhà mạng khóa hoặc cấp lại SIM. Đây cũng là nghĩa vụ của chủ thuê bao.</li>
                <li>Khóa tài khoản VNeID: gọi 1900.0368 hoặc đến công an gần nhất.</li>
                <li>Dùng máy khác đổi mật khẩu Zalo, Facebook, email, và dặn người thân: "Nick tôi hỏi vay tiền thì đừng chuyển."</li>
                <li>Trình báo công an gần nhất, gọi 113 nếu khẩn cấp.</li>
                <li>Làm lại thẻ căn cước nếu mất.</li>
              </ol>
              <p class="warn">Cảnh giác với cuộc gọi kiểu "tôi nhặt được máy, chuyển tiền rồi tôi trả" hay "đọc OTP để tôi khóa thẻ cho".</p>
            </div>
          </details>

          <details>
            <summary @click="toggle">Bảo vệ thông tin cá nhân và tài khoản</summary>
            <div class="body">
              <ul>
                <li>Không đăng ảnh căn cước, vé máy bay, ảnh có mã QR lên mạng, không gửi ảnh hai mặt căn cước cho người lạ.</li>
                <li>Người gọi biết tên, ngày sinh, địa chỉ của bạn chưa chắc là người thật.</li>
                <li>Pháp luật cấm mua bán dữ liệu cá nhân và cấm cho người khác dùng dữ liệu của mình để làm việc trái pháp luật.</li>
                <li>Chuyển trên 10 triệu một lần hoặc trên 20 triệu một ngày phải xác thực khuôn mặt. Đừng để ai "xác thực hộ".</li>
                <li>Xem các số thuê bao đứng tên mình trên VNeID, có số lạ thì từ chối.</li>
                <li>Tra trang web đáng ngờ ở tinnhiemmang.vn. Báo tin nhắn rác qua 5656, cuộc gọi lừa qua 156.</li>
                <li>Máy bỗng mất sóng thì gọi nhà mạng ngay, có thể SIM đã bị làm lại.</li>
              </ul>
            </div>
          </details>

          <details>
            <summary @click="toggle">Không cho mượn, cho thuê tài khoản ngân hàng hay mạng xã hội</summary>
            <div class="body">
              <p>"Cho mượn tài khoản nhận tiền bán hàng, tháng trả 2 triệu", "mở hộ một tài khoản, có ngay 500 nghìn": kẻ lừa cần những tài khoản "sạch" như vậy để tiền chạy qua. Khoảng 1.500 trong 4.084 bản án có người mua, bán hoặc thuê tài khoản (sơ bộ).</p>
              <ul>
                <li>Pháp luật cấm mua, bán, thuê, cho thuê, mượn, cho mượn tài khoản thanh toán, ví điện tử và mở hộ thẻ.</li>
                <li>Phạt hành chính 100–150 triệu đồng nếu liên quan dưới 10 tài khoản, 150–200 triệu đồng từ 10 tài khoản, kèm nộp lại tiền thu lợi.</li>
                <li>Có thể bị xử lý hình sự nếu mua bán thông tin từ 20 tài khoản hoặc thu lợi từ 20 triệu (Điều 291 BLHS), nếu biết tài khoản dùng để lừa mà vẫn đưa (đồng phạm), hoặc nếu nhận, chuyển, rút tiền hộ khi biết hay có cơ sở để biết đó là tiền phạm tội (Điều 323, 324).</li>
                <li>Người thật sự không biết thường không bị xử, nhưng vẫn phải nộp lại tiền và làm việc với cơ quan điều tra.</li>
                <li>Nick mạng xã hội cho mượn có thể bị dùng để giả bạn đi lừa người thân.</li>
              </ul>
            </div>
          </details>

          <details>
            <summary @click="toggle">Không cho mượn căn cước để "mở công ty", "vay hộ", "đứng tên ví"</summary>
            <div class="body">
              <p>Người đứng tên khoản vay, công ty hay ví là bạn, nên người ta tìm bạn trước. Danh tính của bạn còn có thể bị dùng để vay tiền, mở thẻ.</p>
              <ul>
                <li>Pháp luật cấm thuê, cho thuê, cầm cố căn cước và dùng trái phép căn cước người khác.</li>
                <li>Mở tài khoản, ví điện tử nặc danh hoặc mạo danh có thể bị phạt 200–250 triệu đồng.</li>
                <li>Biết đứng tên để lừa đảo mà vẫn làm thì có thể thành đồng phạm.</li>
              </ul>
            </div>
          </details>

          <details>
            <summary @click="toggle">Mua bán SIM rác: người bán, người cho mượn cũng bị xử lý</summary>
            <div class="body">
              <p>Không có SIM rác và tài khoản thuê, kẻ lừa khó giấu mặt.</p>
              <ul>
                <li>Bán, cho thuê SIM kích hoạt sẵn khi không phải đại lý: cá nhân có thể bị phạt 15–20 triệu đồng.</li>
                <li>Dùng giấy tờ người khác đăng ký SIM, hoặc chuyển số cho người khác mà không làm lại hợp đồng: phạt tới 500.000 đồng mỗi số.</li>
                <li>Người gom và bán SIM cho kẻ lừa có thể bị xử là đồng phạm giúp sức.</li>
              </ul>
              <h4>Riêng các bạn học sinh</h4>
              <ul>
                <li>Từ đủ 16 tuổi, bạn chịu trách nhiệm hình sự về mọi tội. Từ đủ 14 đến dưới 16 tuổi, bạn chịu trách nhiệm về một số tội rất nghiêm trọng, trong đó có chiếm đoạt tài sản qua mạng (Điều 290, khoản 3 và 4).</li>
                <li>Có bản án xử người chưa thành niên vì mua SIM rác, cho mượn tài khoản, "ngồi làm tin" cho người lớn. Một bạn 16 tuổi chỉ "ngồi làm tin" vẫn bị truy tố là đồng phạm.</li>
              </ul>
              <p class="warn">Kẻ tuyển người cần bạn tin rằng "chỉ là cho mượn thôi mà".</p>
            </div>
          </details>
        </div>
      </div>
    </section>

    <!-- Chương 4 -->
    <section id="vi-sao" class="act a4">
      <div class="wrap">
        <h2 data-r="wipe"><b>4</b>Vì sao người ta bị lừa?</h2>
        <div class="cols">
          <div data-r="up">
            <h3>Không phải vì "dại"</h3>
            <p>Ai cũng có thể bị lừa. Kẻ lừa đánh vào cảm xúc và thói quen nghĩ nhanh: mừng vì trúng thưởng, hoảng vì bị dọa bắt. Lúc vội, ta làm theo cảm giác. Dừng lại nghĩ chậm mới thấy chỗ vô lý.</p>
          </div>
          <blockquote data-r="side">Tim đập nhanh, bị giục là lúc nên dừng. Cúp máy, hít thở, rồi tự kiểm tra qua kênh chính thức.</blockquote>
        </div>

        <h3 data-r="up">Bảy lưỡi câu tâm lý</h3>
        <table class="hooks" data-r="scale">
          <thead><tr><th>Lưỡi câu</th><th>Kẻ lừa nói</th><th>Bạn nghĩ lại</th></tr></thead>
          <tbody><tr v-for="[a, b, c] in HOOKS" :key="a"><th scope="row">{{ a }}</th><td>{{ b }}</td><td>{{ c }}</td></tr></tbody>
        </table>
        <p data-r="up">Kẻ lừa còn dùng bằng chứng xã hội ("cả nhóm đã nhận tiền") và đánh lạc hướng (mượn máy lúc bạn đang bận). Trên ứng dụng chat, một tin thường gộp ba đòn: uy quyền, thiện cảm và bằng chứng xã hội.</p>

        <h3 data-r="up">Người già hay người trẻ dễ bị lừa hơn?</h3>
        <ul class="ticks" data-r="stagger">
          <li>Người trẻ báo mất tiền thường xuyên hơn, người cao tuổi mỗi lần mất nhiều tiền hơn.</li>
          <li>Người cao tuổi dễ bị lừa hơn khi cô đơn, khó khăn tài chính, chưa quen công nghệ hoặc từng bị lừa, và ít trình báo hơn người trẻ.</li>
          <li>Học sinh gặp rủi ro vì lướt mạng liều lĩnh, bị tống tiền bằng ảnh riêng tư hoặc bị rủ cho thuê tài khoản.</li>
          <li>Ở tuổi nào thì hiểu biết về các chiêu lừa cũng là thứ bảo vệ rõ nhất.</li>
        </ul>
        <p class="aside" data-r="scale">Ông bà và cháu nên chơi cùng nhau: cháu chỉ cách xem link, xem tên tài khoản, ông bà kể các chiêu "chạy việc", "vay hộ". Vì thế trò chơi có quyền trợ giúp "Gọi người thân".</p>

        <div class="cols" data-r="stagger">
          <div>
            <h3>Mọi vụ lừa đều có kịch bản</h3>
            <p>Tội phạm học kể lại một vụ phạm tội thành chuỗi bước rồi tìm bước chặn được. Xếp các vụ lừa cạnh nhau thì thấy chúng đi cùng một đường. Đề tài này làm việc đó với bản án Việt Nam.</p>
            <p>Bạn không cần nhớ hàng trăm chiêu, chỉ cần biết mình đang ở bước nào. Bị gây áp lực, bị bảo chuyển tiền, đọc OTP hay cài ứng dụng là lúc phải dừng.</p>
          </div>
          <div>
            <h3>Lừa đảo cần cơ hội</h3>
            <p>Bớt cơ hội thì bớt tội phạm. Cơ hội của kẻ lừa là những thứ rất đời thường: một tài khoản cho thuê, một SIM rác, một mật khẩu là ngày sinh, một người ngại hỏi vì bị dặn giữ bí mật. Bớt được cái nào là kẻ lừa mất một mắt xích.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="end">
      <div data-r="scale" class="end-in">
        <Vet mood="wave" :size="140" no-tap />
        <NuxtLink :to="play" class="btn gold">Chơi ngay</NuxtLink>
      </div>
    </section>
    <footer class="wrap">Đề tài KHKT 2026. Học sinh thực hiện: Nguyễn Anh Đức. Người hướng dẫn: TS. Đinh Tuấn Long. Dữ liệu bản án dùng với sự đồng ý của Tòa án nhân dân tối cao, không công bố công khai.</footer>
  </div>
</template>

<style scoped>
.gt { --w: 1040px; --accent: color-mix(in srgb, var(--brand) 60%, var(--heading)); background: var(--card); color: var(--text); overflow-x: clip; font-size: 17px; line-height: 1.6; }
.wrap { max-width: var(--w); margin: 0 auto; padding: 0 24px; }
.top { position: sticky; top: 0; z-index: 20; background: var(--card); box-shadow: 0 2px 0 var(--border); padding-top: env(safe-area-inset-top); }
.top .wrap { display: flex; align-items: center; justify-content: space-between; height: 68px; }
.logo { display: flex; align-items: center; gap: 8px; font-size: 28px; font-weight: 900; color: var(--brand); letter-spacing: -0.5px; text-decoration: none; }
.logo img { transition: transform 300ms var(--spring); }
.logo:hover img { transform: rotate(-12deg) scale(1.1); }
.btn.small { width: auto; min-height: 42px; font-size: 13px; padding: 0 18px; }
a.btn { text-decoration: none; display: inline-flex; align-items: center; justify-content: center; }

.hero { display: grid; grid-template-columns: 1fr auto; gap: 24px 40px; align-items: center; padding-block: 56px 48px; }
h1 { font-size: clamp(30px, 5vw, 48px); line-height: 1.15; color: var(--heading); letter-spacing: -0.02em; margin: 0 0 16px; }
.lead { font-size: 20px; font-weight: 800; color: var(--accent); margin: 0 0 12px; }
.hero p { max-width: 38em; }
.bob { animation: bob 4s ease-in-out infinite; }
@keyframes bob { 50% { transform: translateY(-10px) rotate(-2deg); } }
.toc { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 10px; }
.toc a { display: flex; align-items: center; gap: 8px; padding: 8px 16px 8px 8px; border-radius: 999px; border: 2px solid var(--border); box-shadow: 0 3px 0 var(--border); color: var(--heading); font-weight: 800; text-decoration: none; transition: transform 140ms var(--ease), border-color 140ms, box-shadow 140ms; }
.toc a:hover { border-color: var(--brand); transform: translateY(-2px); box-shadow: 0 5px 0 var(--border); }
.toc a:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--border); }
.toc b { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--brand); color: #fff; font-size: 14px; }

.ticks { padding: 0; list-style: none; display: grid; gap: 8px; }
.ticks li { position: relative; padding-left: 26px; }
.ticks li::before { content: ''; position: absolute; left: 4px; top: 0.6em; width: 10px; height: 10px; border-radius: 3px; background: var(--brand); rotate: 45deg; }

/* Các chương cắt màu nền dứt khoát */
.act { padding-block: clamp(48px, 8vw, 96px); scroll-margin-top: 68px; }
.a1 { background: var(--bg); }
.a2 { background: var(--brand); color: #fff; }
.a3 { background: var(--card); }
.a4 { background: var(--surface); }
.act p, .act li { max-width: 68ch; }
h2 { display: flex; align-items: center; gap: 14px; font-size: clamp(26px, 4.4vw, 44px); line-height: 1.15; color: var(--heading); letter-spacing: -0.02em; margin: 0 0 24px; }
h2 b { flex: none; width: 1.3em; height: 1.3em; border-radius: 16px; display: grid; place-items: center; background: var(--brand); color: #fff; font-size: 0.8em; }
.a2 h2, .a2 h3 { color: #fff; }
.a2 h2 b { background: var(--gold); color: #3a2600; }
h3 { font-size: clamp(20px, 2.6vw, 24px); line-height: 1.25; color: var(--heading); margin: 48px 0 12px; }
h3 small { font-size: 14px; font-weight: 800; color: var(--muted); margin-left: 8px; }
h4 { font-size: 17px; margin: 20px 0 8px; color: inherit; }
.cols { display: grid; grid-template-columns: 1.3fr 1fr; gap: 40px; align-items: start; }
.cols h3 { margin-top: 32px; }
blockquote { margin: 24px 0 0; padding: 20px 24px; border-radius: 20px; background: var(--card); border: 2px solid var(--border); box-shadow: 0 4px 0 var(--border); font-size: 20px; font-weight: 800; line-height: 1.4; color: var(--heading); }

/* Số liệu */
.data { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.big, .bar-wrap { margin: 0; padding: 20px; border-radius: 20px; background: var(--card); border: 2px solid var(--border); }
.big b { display: block; font-size: clamp(32px, 5vw, 44px); line-height: 1.1; color: var(--accent); letter-spacing: -0.02em; }
.big span { color: var(--muted); font-weight: 700; }
figcaption { font-weight: 900; color: var(--heading); margin-bottom: 12px; }
.stack { display: flex; height: 28px; border-radius: 8px; overflow: hidden; gap: 2px; }
.stack span { transform-origin: left; }
.s0 { background: var(--brand); } .s1 { background: var(--c2); } .s2 { background: var(--gold); } .s3 { background: var(--faint); }
.legend { list-style: none; padding: 0; margin: 12px 0 0; display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 15px; }
.legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
.row { display: grid; grid-template-columns: minmax(7em, 9em) 1fr 3em; align-items: center; gap: 10px; font-size: 15px; margin-top: 8px; }
.row i { height: 16px; border-radius: 6px; background: var(--brand); transform-origin: left; }
.row b { color: var(--heading); }
.surprise { padding-left: 1.4em; display: grid; gap: 8px; margin-top: 20px; }
.rules { padding: 0; list-style: none; counter-reset: r; display: grid; gap: 10px; }
.rules li { counter-increment: r; display: flex; gap: 12px; }
.rules li::before { content: counter(r); flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--gold); color: #3a2600; font-weight: 900; }
.honest { font-weight: 800; color: var(--heading); }

/* Chương 2: chuỗi 6 bước và kịch bản từng nhóm */
.a2 p, .a2 li, .a2 dd { color: #fff; }
.chain { list-style: none; padding: 0; margin: 24px 0 32px; display: flex; flex-wrap: wrap; gap: 8px; counter-reset: c; }
.chain li { counter-increment: c; display: flex; align-items: center; gap: 8px; padding: 8px 14px 8px 8px; border-radius: 999px; background: rgba(255, 255, 255, 0.12); font-weight: 800; }
.chain li::before { content: counter(c); flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; background: #fff; color: var(--brand); font-size: 14px; }
.chain li:nth-child(4), .chain li:nth-child(5) { background: var(--red); }
.tabs { display: flex; flex-wrap: wrap; gap: 8px; }
.tabs button { min-height: 44px; padding: 0 18px; border-radius: 14px; border: 2px solid rgba(255, 255, 255, 0.35); background: transparent; color: #fff; font: inherit; font-weight: 800; cursor: pointer; transition: background-color 160ms, color 160ms, border-color 160ms, transform 120ms var(--ease); }
.tabs button:hover { border-color: #fff; }
.tabs button:active { transform: scale(0.95); }
.tabs button[aria-pressed='true'] { background: #fff; color: var(--brand); border-color: #fff; }
.tabs button:focus-visible, .toc a:focus-visible, summary:focus-visible { outline: 3px solid var(--gold); outline-offset: 3px; }
.case-wrap { display: grid; margin-top: 16px; }
.case { grid-area: 1 / 1; padding: clamp(18px, 3vw, 32px); border-radius: 24px; background: var(--card); color: var(--text); box-shadow: 0 6px 0 var(--brand-lip); }
.swap-enter-active { transition: opacity 280ms var(--ease), transform 360ms var(--ease); }
.swap-leave-active { transition: opacity 160ms ease-out, transform 160ms ease-out; pointer-events: none; }
.swap-enter-from { opacity: 0; transform: translateY(16px) scale(0.98); }
.swap-leave-to { opacity: 0; transform: translateY(-8px); }
.case h3 { margin: 0 0 4px; color: var(--heading); font-size: clamp(22px, 3vw, 28px); }
.case p, .case li, .case dd { color: var(--text); }
.case .note { color: var(--muted); margin: 0; }
.who { margin-left: 8px; padding: 2px 10px; border-radius: 999px; background: var(--brand-soft); color: var(--accent); font-size: 13px; font-weight: 800; white-space: nowrap; }
.script { list-style: none; padding: 0; display: grid; gap: 10px; }
.script li { display: grid; gap: 2px; padding: 10px 14px; border-radius: 14px; background: var(--surface); animation: step 420ms var(--ease) both; animation-delay: calc(120ms + var(--i) * 70ms); }
.script li:nth-child(4), .script li:nth-child(5) { background: var(--red-soft); }
.script b { font-size: 13px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--accent); }
.script li:nth-child(4) b, .script li:nth-child(5) b { color: var(--red-ink); }
@keyframes step { from { opacity: 0; transform: translateX(-12px) scale(0.97); } }
.variants { margin: 0; display: grid; gap: 2px; }
.variants dt { font-weight: 900; color: var(--heading); margin-top: 8px; }
.variants dd { margin: 0; color: var(--muted); }
.stop { display: flex; align-items: center; gap: 20px; margin-top: 24px; padding: 18px 20px; border-radius: 18px; background: var(--red-soft); }
.stop p { margin: 0; font-weight: 800; color: var(--red-ink); }
.stamp { flex: none; padding: 4px 12px; border: 3px solid var(--red); border-radius: 8px; color: var(--red); background: var(--card); font-weight: 900; text-transform: uppercase; letter-spacing: 1px; rotate: -10deg; animation: stamp 380ms var(--spring) 640ms both; }
@keyframes stamp { from { opacity: 0; transform: scale(1.8); } }
.aside { margin-top: 16px; padding: 14px 18px; border-radius: 16px; background: var(--brand-soft); color: var(--heading); font-weight: 700; }
.a2 .aside { color: var(--heading); }
.again { margin-top: 48px; }

/* Chương 3 */
.three { list-style: none; padding: 0; margin: 24px 0 32px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.three li { padding: 18px; border-radius: 18px; background: var(--brand-soft); color: var(--heading); }
.three b { display: block; font-size: 19px; color: var(--accent); }
details { border-top: 2px solid var(--border); }
details:last-child { border-bottom: 2px solid var(--border); }
summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 4px; font-size: 19px; font-weight: 900; color: var(--heading); cursor: pointer; list-style: none; transition: color 140ms; }
summary:hover { color: var(--accent); }
summary::-webkit-details-marker { display: none; }
summary::after { content: '+'; flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--accent); font-size: 22px; transition: rotate 320ms var(--spring), background-color 200ms, color 200ms; }
summary:hover::after { background: var(--brand-soft); }
details[open]:not([data-closing]) summary::after { rotate: 135deg; background: var(--brand); color: #fff; }
.body { overflow: hidden; padding: 0 4px 20px; }
.body > :first-child { margin-top: 0; }
details ol, details ul { display: grid; gap: 8px; padding-left: 1.3em; }
.warn { padding: 12px 16px; border-radius: 14px; background: color-mix(in srgb, var(--gold) 18%, var(--card)); color: var(--gold-ink); font-weight: 800; }

/* Chương 4 */
.hooks { width: 100%; border-collapse: collapse; background: var(--card); border-radius: 18px; overflow: hidden; }
.hooks th, .hooks td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--border); vertical-align: top; }
.hooks thead th { background: var(--brand); color: #fff; font-size: 14px; text-transform: uppercase; letter-spacing: 0.04em; }
.hooks tbody tr { transition: background-color 160ms; }
.hooks tbody tr:hover { background: var(--brand-soft); }
.hooks tbody th { color: var(--accent); font-weight: 900; white-space: nowrap; }
.hooks td:nth-child(2) { font-style: italic; color: var(--muted); }
.hooks tr:last-child > * { border-bottom: 0; }

.end { padding: 64px 24px; background: var(--brand); }
.end-in { display: flex; flex-direction: column; align-items: center; gap: 18px; }
.end .btn { width: min(100%, 330px); }
footer { padding-block: 24px calc(24px + env(safe-area-inset-bottom)); font-size: 14px; color: var(--muted); text-align: center; }

/* Thẻ nhích lên khi rê chuột (chỉ máy có chuột) */
@media (hover: hover) {
  .big, .bar-wrap, .three li, blockquote { transition: transform 180ms var(--ease), box-shadow 180ms; }
  .big:hover, .bar-wrap:hover, .three li:hover, blockquote:hover { transform: translateY(-4px); box-shadow: 0 8px 0 var(--border); }
}

/* Hiện dần khi cuộn. Dùng animation (không dùng transition) với fill backwards: chạy xong là trả lại style gốc,
   nên hiệu ứng rê chuột phía sau không bị trễ. Chỉ ẩn khi JS đã gắn .anim. */
.anim [data-r]:not([data-r='stagger']):not(.in), .anim [data-r='stagger']:not(.in) > * { opacity: 0; }
.anim [data-r='up'].in { animation: r-up 700ms var(--ease) backwards; }
.anim [data-r='scale'].in { animation: r-scale 700ms var(--ease) backwards; }
.anim [data-r='side'].in { animation: r-side 800ms var(--ease) backwards; }
.anim [data-r='wipe'].in { animation: r-wipe 900ms var(--ease) backwards; }
.anim [data-r='stagger'].in > * { animation: r-up 600ms var(--ease) backwards; animation-delay: calc(var(--i, 0) * 80ms); }
.anim .data.in > * { animation-name: r-scale; }
.anim .data.in .stack span, .anim .data.in .row i { animation: r-grow 900ms var(--ease) backwards; animation-delay: calc(500ms + var(--j) * 140ms); }
.anim details[open]:not([data-closing]) .body > * { animation: r-up 420ms var(--ease) backwards; }
.anim details[open] .body > :nth-child(2) { animation-delay: 60ms; }
.anim details[open] .body > :nth-child(3) { animation-delay: 120ms; }
.anim details[open] .body > :nth-child(n + 4) { animation-delay: 180ms; }
@keyframes r-up { from { opacity: 0; transform: translateY(28px); } }
@keyframes r-scale { from { opacity: 0; transform: scale(0.95); } }
@keyframes r-side { from { opacity: 0; transform: translateX(40px) rotate(2deg); } }
/* Khung cắt nới rộng trên dưới để dấu tiếng Việt không bị cắt */
@keyframes r-wipe { from { clip-path: inset(-30% 100% -30% 0); } to { clip-path: inset(-30% -5% -30% 0); } }
@keyframes r-grow { from { transform: scaleX(0); } }

@media (prefers-reduced-motion: no-preference) {
  :global(html:has(.gt)) { scroll-behavior: smooth; }
}
@media (prefers-reduced-motion: reduce) {
  .script li, .stamp, .bob { animation: none; }
  .swap-enter-active, .swap-leave-active { transition: none; }
}

/* Máy tính bảng: kịch bản và dấu hiệu xếp một cột */
@media (max-width: 900px) {
  .case .cols { grid-template-columns: 1fr; gap: 0; }
}
/* Điện thoại */
@media (max-width: 760px) {
  .gt { font-size: 16px; }
  .wrap { padding: 0 18px; }
  .hero { grid-template-columns: 1fr; padding-block: 24px 32px; gap: 16px; }
  .hero-vet { grid-row: 1; justify-self: center; }
  .toc { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .toc a { padding-right: 10px; font-size: 15px; }
  .cols, .data, .three { grid-template-columns: 1fr; gap: 12px; }
  .cols h3 { margin-top: 16px; }
  blockquote { font-size: 18px; padding: 16px 18px; }
  .logo { font-size: 24px; }
  .chain { display: grid; grid-template-columns: 1fr 1fr; }
  .chain li { font-size: 14px; }
  /* Sáu tab thành dải cuộn ngang, kéo sát mép màn hình */
  .tabs { flex-wrap: nowrap; overflow-x: auto; scroll-snap-type: x proximity; margin-inline: -18px; padding: 4px 18px 8px; scroll-padding-inline: 18px; scrollbar-width: none; }
  .tabs::-webkit-scrollbar { display: none; }
  .tabs button { flex: none; scroll-snap-align: start; }
  .case { border-radius: 20px; }
  .stop { flex-direction: column; align-items: flex-start; gap: 12px; padding: 16px; }
  summary { font-size: 17px; padding: 16px 2px; }
  .hooks thead { display: none; }
  .hooks tr { display: grid; padding: 12px 16px; border-bottom: 1px solid var(--border); }
  .hooks th, .hooks td { padding: 2px 0; border: 0; }
  .hooks tbody th { white-space: normal; }
  .end { padding: 48px 18px; }
}
</style>
