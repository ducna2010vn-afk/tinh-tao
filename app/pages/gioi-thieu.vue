<script setup lang="ts">
// Bốn chương, mỗi chương mở bằng một cảnh cuộn. Kịch bản từng cảnh: docs/redesign/LANDING.md
import '~/assets/cuon.css'
import { STEPS, GROUPS } from '~/data/gioi-thieu'
useSeoMeta({ title: 'Giới thiệu CyberSafe', description: 'Trò chơi luyện mắt nhìn ra lừa đảo, kịch bản lấy từ bản án thật.' })
const CANH = ['sang', 'trua', 'chieu', 'dem', 'rang', 'ngay', 'ket']
const { state } = useStore()
const play = computed(() => (state.value.profile ? '/' : '/chao'))
const night = useNight(), small = useMedia(MAN_DOC)
const dem = computed(() => night.value ? '-dem' : '')
const g = ref(0)
const CHAPTERS = [['ban-an', 'Bản án thật', 'canh/giay-1'], ['sau-nhom', 'Sáu nhóm lừa', 'canh/cau-1'], ['trach-nhiem', 'Trách nhiệm', 'canh/luat-1'], ['vi-sao', 'Vì sao bị lừa', 'canh/cau-5']] as const
const CHANNEL = [['Gặp mặt', 55], ['Kết hợp', 24], ['Qua mạng', 19], ['Chưa rõ', 2]] as const
const PSYCH = [['Quan hệ, thiện cảm', 39, 5], ['Lợi lộc', 28, 4], ['Uy quyền', 24, 1]] as const
const TO = CHANNEL.flatMap(([, v], i) => Array<number>(v).fill(i)) // 100 tờ, mỗi tờ 1%
const AI = ['ba', 'nguoi-lon', 'teen', 'ba', 'nguoi-lon', 'teen'] as const // nhân vật đứng cạnh từng nhóm

const root = ref<HTMLElement | null>(null), mo = ref<HTMLElement | null>(null), choi = ref<HTMLElement | null>(null)
const { gan } = useCuon(mo, ({ tl, nho }) => {
  tl.to('.v1', { x: '-16vw', y: '-24vh', scale: 1.7, duration: 100 }, 0).to('.v2', { x: '14vw', y: '-34vh', scale: 2, duration: 100 }, 0).to('.v3', { x: '-20vw', y: '16vh', scale: 2.1, duration: 100 }, 0).to('.v4', { x: '16vw', y: '10vh', scale: 1.8, duration: 100 }, 0)
  if (!nho) tl.to('.dao', { y: '12vh', scale: 1.16, duration: 100 }, 0)
}, { end: 'bottom top' })
const { gan: ganChoi, buoc: choiBuoc } = useCuon(choi, ({ tl }) => { tl.from('.nv', { y: 160, duration: 40, stagger: 12, ease: 'back.out(1.3)' }, 10) }, { moc: [70], start: 'top 95%', end: 'top 25%' })

const o = ref(''), toi2 = ref(false) // toi2: đã tới chương 2 thì mới tải nhân vật
let motion = false
onMounted(() => {
  const el = root.value!
  const muc = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.value = e.target.id; if (o.value !== 'ban-an') toi2.value = true } }), { rootMargin: '-45% 0px -50% 0px' })
  el.querySelectorAll('.chuong').forEach(n => muc.observe(n))
  onBeforeUnmount(() => muc.disconnect())
  motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!motion) return
  el.querySelectorAll('[data-r="stagger"]').forEach(s => [...s.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i))))
  el.classList.add('anim')
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return
    e.target.classList.add('in')
    io.unobserve(e.target)
  }), { rootMargin: '0px 0px -12% 0px' })
  el.querySelectorAll('[data-r]').forEach(n => io.observe(n))
  onBeforeUnmount(() => io.disconnect())
})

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
  const n = String(Number(d.dataset.n ?? 0) + 1)
  d.dataset.n = n
  const a = body.animate({ height: [`${from}px`, `${to}px`], opacity: opening ? [0, 1] : [1, 0] }, { duration: opening ? 380 : 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  a.onfinish = () => { if (!opening && d.dataset.n === n) { d.open = false; delete d.dataset.closing } }
}
</script>

<template>
  <div ref="root" class="phim gt" :class="{ toi: night }">
    <CuonTroi :canh="CANH" />
    <header class="top cta">
      <NuxtLink to="/" class="logo"><img src="/vet.svg" alt="" width="40" height="40">CyberSafe</NuxtLink>
      <nav class="menu" aria-label="Các chương">
        <a v-for="[id, name] in CHAPTERS" :key="id" :href="`#${id}`" :aria-current="o === id || undefined">{{ name }}</a>
      </nav>
      <NuxtLink :to="play" class="btn gold small">Chơi ngay</NuxtLink>
    </header>

    <section ref="mo" class="mo" data-troi="sang">
      <div class="mo-chu">
        <h1>Trò chơi luyện mắt nhìn ra lừa đảo</h1>
        <p class="lead">Dành cho ông bà và các bạn học sinh.</p>
        <p>Mỗi màn là một chiếc điện thoại giả lập: tin nhắn đến, cuộc gọi reo, shipper gõ cửa, có người nhờ chuyển tiền. Bạn chọn làm theo, hỏi lại hay dừng lại.</p>
        <ul class="ticks">
          <li>Tin lừa trộn với tin thật để bạn tập phân biệt.</li>
          <li>Chọn đúng thì giữ được tiền, nghi oan người thật thì mất điểm uy tín.</li>
          <li>Hết màn, bạn biết mình bỏ sót dấu hiệu nào và kẻ lừa đánh vào tâm lý gì.</li>
        </ul>
      </div>
      <div class="mo-canh" aria-hidden="true">
        <div class="lop dao"><img :src="`/art/san/2${dem}.webp`" alt="" width="1100" height="640"><div class="ot"><Vet v-if="gan" mood="determined" :size="small ? 128 : 250" no-tap /></div></div>
        <div class="lop v v1"><img src="/art/icon/chat.webp" alt="" width="192" height="192"></div>
        <div class="lop v v2"><img src="/art/icon/goi.webp" alt="" width="192" height="192"></div>
        <div class="lop v v3"><img :src="`/art/dao/scooter${dem}.webp`" alt="" width="560" height="560"></div>
        <div class="lop v v4"><img src="/art/icon/tt-vi-tien.webp" alt="" width="192" height="192"></div>
      </div>
      <nav class="toc" aria-label="Các chương">
        <a v-for="([id, name, tranh], i) in CHAPTERS" :key="id" :href="`#${id}`" class="noi"><img :src="`/art/${tranh}.webp`" alt="" width="84" height="84"><span><b>{{ i + 1 }}</b>{{ name }}</span></a>
      </nav>
    </section>

    <section id="ban-an" class="chuong" data-troi="trua">
      <CuonBanAn />
      <div class="than">
        <ul class="ba" data-r="stagger">
          <li class="noi"><img src="/art/canh/giay-1.webp" alt="" width="420" height="566" loading="lazy">Bản án đã ẩn danh: không tên người, số điện thoại hay số tài khoản thật nào vào trò chơi.</li>
          <li class="noi"><img src="/art/icon/kinhlup.webp" alt="" width="192" height="192" loading="lazy">Mỗi bản án được tách thành kịch bản: tiếp cận thế nào, dựng chuyện gì, ép ra sao, lấy tiền bằng cách nào.</li>
          <li class="noi"><img src="/art/canh/ho-so-nho.webp" alt="" width="342" height="510" loading="lazy">Mỗi tình huống trong game ghép từ nhiều vụ.</li>
        </ul>

        <h3 class="to-h" data-r="up">Bản án nói gì? <small>sơ bộ, 4.084 bản án</small></h3>
        <div class="so-lon" data-r="stagger">
          <p><b>149 triệu</b>đồng bị chiếm đoạt, trung vị mỗi bản án</p>
          <p><b>~1.500</b>bản án có người mua, bán, thuê tài khoản ngân hàng, gần 4 trong 10</p>
        </div>
        <div class="bieu" data-r="stagger">
          <figure class="noi">
            <figcaption>Kênh lừa</figcaption>
            <div class="to100" aria-hidden="true"><i v-for="(k, i) in TO" :key="i" :class="`s${k}`" :style="{ '--j': i }" /></div>
            <ul class="legend"><li v-for="([k, v], i) in CHANNEL" :key="k"><i :class="`s${i}`" />{{ k }} <b>{{ v }}%</b></li></ul>
          </figure>
          <figure class="noi">
            <figcaption>Đòn tâm lý chính</figcaption>
            <div v-for="([k, v, c], i) in PSYCH" :key="k" class="row"><img :src="`/art/canh/cau-${c}.webp`" alt="" width="440" height="600" loading="lazy"><span>{{ k }}</span><b>{{ v }}%</b><i :style="{ '--v': v / 39, '--j': i }" /></div>
          </figure>
        </div>
        <ol class="hai" data-r="stagger">
          <li class="noi">Đòn mạnh nhất là <strong>lòng tin</strong>, mạnh hơn cả đe dọa. Kẻ lừa thường là "người quen", "người yêu", "người có quan hệ".</li>
          <li class="noi">Hơn một nửa là lừa gặp mặt, nhưng cứ 10 kịch bản thì hơn 4 có ít nhất một bước qua mạng hoặc điện thoại.</li>
        </ol>

        <div class="noi khoi" data-r="up">
          <h3>Bức tranh chung ở Việt Nam</h3>
          <ul class="ticks">
            <li>Bộ Công an ghi nhận hơn 6.000 vụ lừa đảo trực tuyến năm 2024 (thiệt hại hơn 12.000 tỷ đồng) và khoảng 4.200 vụ năm 2025 (gần 5.000 tỷ đồng).</li>
            <li>Khảo sát năm 2025 của Hiệp hội An ninh mạng quốc gia trên 60.300 người: mạo danh công an phổ biến nhất, chỉ 32% nạn nhân trình báo. Đây là số khảo sát, không cộng với số vụ của Bộ Công an được.</li>
          </ul>
        </div>

        <div class="noi khoi" data-r="up">
          <h3>Chúng tôi hứa gì, và không hứa gì</h3>
          <p>Hai thí nghiệm với hơn 19.500 và 12.500 người cho thấy học chống lừa đảo một lần rồi thôi gần như không có tác dụng. Nhắc lại nhiều lần thì hiệu quả hơn. Vì vậy trò chơi:</p>
          <ol class="rules">
            <li>Luyện bằng tình huống, mỗi lần chơi một biến thể mới.</li>
            <li>Trộn tin thật với tin lừa và chấm cả hai chiều: bắt được tin lừa, không nghi oan tin thật.</li>
            <li>Mời bạn chơi lại định kỳ để kỹ năng không mai một.</li>
          </ol>
          <p class="honest">Chơi xong vẫn có thể bị lừa. Mục tiêu là bạn nhận ra sớm hơn và quen dừng lại kiểm tra.</p>
        </div>
      </div>
    </section>

    <section id="sau-nhom" class="chuong" data-troi="chieu">
      <CuonSauBuoc />
      <div class="than sat">
        <div class="tabs" role="group" aria-label="Chọn nhóm lừa đảo">
          <button v-for="(x, i) in GROUPS" :key="x.tab" type="button" :aria-pressed="g === i" @click="g = i">{{ x.tab }}</button>
        </div>
        <div class="case-wrap" aria-live="polite">
          <Transition name="swap">
            <article :key="g" class="case noi">
              <header>
                <div><h3>{{ GROUPS[g]!.title }}</h3><p class="note">{{ GROUPS[g]!.note }}</p></div>
                <div class="ai"><FilmActor v-if="toi2" :who="AI[g]!" pose="phone" /></div>
              </header>
              <div class="cols2">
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

        <div class="again noi" data-r="up">
          <img src="/art/canh/cau-6.webp" alt="" width="440" height="600" loading="lazy">
          <div>
            <h3>Cẩn thận "lừa lần hai"</h3>
            <p>Đã bị lừa một lần, bạn dễ bị nhắm lại. Kẻ lừa giả luật sư, công an hoặc "dịch vụ lấy lại tiền" rồi đòi phí trước. Một nghiên cứu ở Mỹ trên 1,33 triệu người cho thấy người từng bị lừa dễ bị lừa lại, nhất là người lớn tuổi.</p>
            <p><strong>Ai bắt bạn nộp tiền để lấy lại tiền đều là kẻ lừa.</strong> Hãy trình báo công an.</p>
          </div>
        </div>
      </div>
    </section>

    <section id="trach-nhiem" class="chuong" data-troi="dem">
      <div class="than dau">
        <h2><b class="stt">3</b>Nâng cao nhận thức và trách nhiệm</h2>
        <p class="gt-p">Phần pháp lý dưới đây áp dụng cho người đã thành niên, cập nhật ngày 12/11/2026. Mức phạt cụ thể do cơ quan có thẩm quyền quyết định theo từng vụ.</p>
        <CuonBaDieu />

      <div class="faq" data-r="stagger">
        <details class="noi">
          <summary @click="toggle"><img src="/art/icon/dienthoai.webp" alt="" width="56" height="56" loading="lazy"><span>Mất ví, mất điện thoại, mất thẻ: làm gì trước?</span></summary>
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

        <details class="noi">
          <summary @click="toggle"><img src="/art/icon/khien.webp" alt="" width="56" height="56" loading="lazy"><span>Bảo vệ thông tin cá nhân và tài khoản</span></summary>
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

        <details class="noi">
          <summary @click="toggle"><img src="/art/icon/tt-vi-tien.webp" alt="" width="56" height="56" loading="lazy"><span>Không cho mượn, cho thuê tài khoản ngân hàng hay mạng xã hội</span></summary>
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

        <details class="noi">
          <summary @click="toggle"><img src="/art/icon/user.webp" alt="" width="56" height="56" loading="lazy"><span>Không cho mượn căn cước để "mở công ty", "vay hộ", "đứng tên ví"</span></summary>
          <div class="body">
            <p>Người đứng tên khoản vay, công ty hay ví là bạn, nên người ta tìm bạn trước. Danh tính của bạn còn có thể bị dùng để vay tiền, mở thẻ.</p>
            <ul>
              <li>Pháp luật cấm thuê, cho thuê, cầm cố căn cước và dùng trái phép căn cước người khác.</li>
              <li>Mở tài khoản, ví điện tử nặc danh hoặc mạo danh có thể bị phạt 200–250 triệu đồng.</li>
              <li>Biết đứng tên để lừa đảo mà vẫn làm thì có thể thành đồng phạm.</li>
            </ul>
          </div>
        </details>

        <details class="noi">
          <summary @click="toggle"><img src="/art/icon/matmang.webp" alt="" width="56" height="56" loading="lazy"><span>Mua bán SIM rác: người bán, người cho mượn cũng bị xử lý</span></summary>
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

    <section id="vi-sao" class="chuong">
      <div class="toi-dan nen-dem">
        <div class="than dau hep">
          <h2><b class="stt">4</b>Vì sao người ta bị lừa?</h2>
          <div class="khong" data-r="stagger">
            <div><h3>Không phải vì "dại"</h3><p class="gt-p">Ai cũng có thể bị lừa. Kẻ lừa đánh vào cảm xúc và thói quen nghĩ nhanh: mừng vì trúng thưởng, hoảng vì bị dọa bắt. Lúc vội, ta làm theo cảm giác. Dừng lại nghĩ chậm mới thấy chỗ vô lý.</p></div>
            <blockquote class="noi">Tim đập nhanh, bị giục là lúc nên dừng. Cúp máy, hít thở, rồi tự kiểm tra qua kênh chính thức.</blockquote>
          </div>
        </div>
      </div>
      <CuonLuoiCau data-troi="rang" />

      <div class="than" data-troi="ngay">
        <p class="noi khoi" data-r="up">Kẻ lừa còn dùng bằng chứng xã hội ("cả nhóm đã nhận tiền") và đánh lạc hướng (mượn máy lúc bạn đang bận). Trên ứng dụng chat, một tin thường gộp ba đòn: uy quyền, thiện cảm và bằng chứng xã hội.</p>

        <div class="noi khoi" data-r="up">
          <h3>Người già hay người trẻ dễ bị lừa hơn?</h3>
          <ul class="ticks">
            <li>Người trẻ báo mất tiền thường xuyên hơn, người cao tuổi mỗi lần mất nhiều tiền hơn.</li>
            <li>Người cao tuổi dễ bị lừa hơn khi cô đơn, khó khăn tài chính, chưa quen công nghệ hoặc từng bị lừa, và ít trình báo hơn người trẻ.</li>
            <li>Học sinh gặp rủi ro vì lướt mạng liều lĩnh, bị tống tiền bằng ảnh riêng tư hoặc bị rủ cho thuê tài khoản.</li>
            <li>Ở tuổi nào thì hiểu biết về các chiêu lừa cũng là thứ bảo vệ rõ nhất.</li>
          </ul>
        </div>

        <div ref="choi" class="cung">
          <div class="cung-c" aria-hidden="true">
            <img class="lop" :src="`/art/san/1${dem}.webp`" alt="" width="1100" height="640" loading="lazy">
            <div class="nv"><FilmActor v-if="ganChoi" who="ba" :pose="choiBuoc ? 'relieved' : 'think'" /></div><div class="nv"><Vet v-if="ganChoi" :mood="choiBuoc ? 'cheer' : 'happy'" :size="small ? 96 : 140" no-tap /></div><div class="nv"><FilmActor v-if="ganChoi" who="be" :pose="choiBuoc ? 'relieved' : 'point'" /></div>
          </div>
          <p>Ông bà và cháu nên chơi cùng nhau: cháu chỉ cách xem link, xem tên tài khoản, ông bà kể các chiêu "chạy việc", "vay hộ". Vì thế trò chơi có quyền trợ giúp "Gọi người thân".</p>
        </div>

        <div class="hai cuoi" data-r="stagger">
          <div class="noi">
            <h3>Mọi vụ lừa đều có kịch bản</h3>
            <p>Tội phạm học kể lại một vụ phạm tội thành chuỗi bước rồi tìm bước chặn được. Xếp các vụ lừa cạnh nhau thì thấy chúng đi cùng một đường. Đề tài này làm việc đó với bản án Việt Nam.</p>
            <p>Bạn không cần nhớ hàng trăm chiêu, chỉ cần biết mình đang ở bước nào. Bị gây áp lực, bị bảo chuyển tiền, đọc OTP hay cài ứng dụng là lúc phải dừng.</p>
          </div>
          <div class="noi">
            <h3>Lừa đảo cần cơ hội</h3>
            <p>Bớt cơ hội thì bớt tội phạm. Cơ hội của kẻ lừa là những thứ rất đời thường: một tài khoản cho thuê, một SIM rác, một mật khẩu là ngày sinh, một người ngại hỏi vì bị dặn giữ bí mật. Bớt được cái nào là kẻ lừa mất một mắt xích.</p>
          </div>
        </div>
      </div>
    </section>

    <CuonKet><NuxtLink :to="play" class="btn gold to">Chơi ngay</NuxtLink></CuonKet>

    <footer class="foot">
      <div class="nho">
        <p>Đề tài dự thi Khoa học Kỹ thuật 2026. Học sinh thực hiện: Nguyễn Anh Đức, Trường THPT Chuyên Ngoại ngữ, Trường Đại học Ngoại ngữ, Đại học Quốc gia Hà Nội</p>
        <p>Người hướng dẫn: CN. Phạm Phúc Đức Anh, Trường THPT Chuyên Ngoại ngữ - Trường Đại học Ngoại ngữ, Đại học Quốc gia Hà Nội.</p>
        <p>Hướng dẫn khoa học: TS. Đinh Tuấn Long, Trường Đại học Mở Hà Nội.</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.gt { line-height: 1.55; }
.menu { display: flex; gap: 4px; } .menu a { display: inline-flex; align-items: center; min-height: 46px; padding: 0 14px; border-radius: 14px; color: var(--heading); font-size: 18px; font-weight: 800; text-decoration: none; transition: background-color 120ms; } .menu a:hover { background: var(--surface); } .menu a[aria-current] { background: var(--brand-soft); color: var(--brand-ink); }
.gt :deep(.stt) { display: inline-grid; place-items: center; width: 1.22em; height: 1.22em; margin-right: 0.3em; border-radius: 0.34em; background: var(--gold); color: #3a2600; font-size: 0.78em; letter-spacing: 0; vertical-align: 0.06em; }

.mo { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); align-content: center; align-items: center; gap: 3vh 3vw; min-height: 100vh; padding: 104px var(--mep) 5vh; overflow-x: clip; }
.mo-chu { position: relative; z-index: 3; animation: len 700ms var(--ease) both; } @keyframes len { from { opacity: 0; transform: translateY(26px); } }
h1 { font-size: clamp(38px, 4.5vw, 80px); line-height: 1.07; letter-spacing: -0.03em !important; margin: 0 0 0.35em; text-wrap: balance; }
.mo p { margin: 0 0 14px; font-size: calc(clamp(18px, 1.35vw, 22px) * var(--k)); font-weight: 700; color: var(--chu-phu); max-width: 36em; } .mo .lead { font-size: calc(clamp(21px, 1.9vw, 30px) * var(--k)); font-weight: 900; color: var(--chu); }
.ticks { margin: 0; padding: 0; list-style: none; display: grid; gap: 10px; font-weight: 700; } .ticks li { position: relative; padding-left: 32px; max-width: 62ch; }
.ticks li::before { content: ''; position: absolute; left: 0; top: 0.18em; width: 22px; height: 22px; border-radius: 50%; background: #2fa84f; } .ticks li::after { content: ''; position: absolute; left: 7px; top: calc(0.18em + 4px); width: 6px; height: 10px; border: solid #fff; border-width: 0 3px 3px 0; rotate: 42deg; }
.mo .ticks { color: var(--chu-phu); font-size: calc(clamp(18px, 1.35vw, 22px) * var(--k)); }
.mo-canh { position: relative; height: min(64vh, 46vw); } .dao { width: 112%; left: -4%; bottom: -6%; } .dao .ot { position: absolute; left: 50%; bottom: 47%; translate: -50% 0; }
.v { width: clamp(76px, 9vw, 150px); } .v img { animation: noi 6s ease-in-out infinite alternate; } .v2 img { animation-duration: 7.6s; animation-delay: -3s; } .v3 img { animation-duration: 8.4s; animation-delay: -5s; } .v4 img { animation-delay: -2s; } @keyframes noi { from { transform: translateY(-10px) rotate(-3deg); } to { transform: translateY(10px) rotate(3deg); } }
.v1 { left: 2%; top: 6%; } .v2 { right: 4%; top: 0; } .v3 { width: clamp(110px, 15vw, 250px); left: -4%; top: 44%; } .v4 { right: -3%; top: 42%; }
.toc { grid-column: 1 / -1; position: relative; z-index: 4; display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.toc a { display: flex; align-items: center; gap: 14px; min-height: 84px; padding: 10px 18px 10px 14px; border-radius: 22px; color: var(--heading); font-size: calc(clamp(18px, 1.5vw, 23px) * var(--k)); font-weight: 900; line-height: 1.2; text-decoration: none; transition: transform 180ms var(--ease); } .toc img { flex: none; width: 62px; height: 62px; object-fit: contain; transition: transform 300ms var(--spring); }
.toc b { display: block; font-size: 18px; color: var(--brand-ink); } .toc a:hover { transform: translateY(-4px); } .toc a:hover img { transform: rotate(-8deg) scale(1.12); } .toc a:active { transform: translateY(1px); }

.than { max-width: calc(1120px + 2 * var(--mep)); margin: 0 auto; padding: 12vh var(--mep) 18vh; display: grid; gap: clamp(28px, 6vh, 64px); } .than > * { min-width: 0; margin: 0; }
.than.sat { padding-top: 6vh; } .than.dau { padding-top: 16vh; gap: 28px; } .than.hep { padding-bottom: 14vh; } .toi-dan { --chu: #fff; --chu-phu: #dbe5ff; }
/* chữ chạy ngang mặt trăng vẫn đọc được: viền chữ cùng màu trời đêm */
.toi .than > :is(h2, h3, p, .so-lon), .toi .cung p, #trach-nhiem :is(h2, .gt-p), .toi-dan :is(h2, h3, .gt-p) { text-shadow: 0 0 3px #15235c, 0 0 5px #15235c, 0 0 9px #15235c; } .noi, .noi :is(h3, p), .stt { text-shadow: none !important; }
.chuong { scroll-margin-top: 0; } .chuong h2 { max-width: 18em; }
.gt h3 { font-size: clamp(25px, 2.7vw, 40px); line-height: 1.18; margin: 0 0 0.5em; } .noi h3, .noi h4 { color: var(--heading); } .noi { color: var(--text); font-weight: 600; }
.gt h4 { font-size: 21px; font-weight: 900; margin: 26px 0 12px; } .than p { max-width: 62ch; } .noi p { margin: 0 0 14px; } .noi p:last-child { margin-bottom: 0; }
.gt-p { font-size: calc(clamp(19px, 1.5vw, 23px) * var(--k)); font-weight: 700; color: var(--chu-phu); margin: 0; }
.khoi { padding: clamp(22px, 3.4vw, 48px); font-size: calc(clamp(18px, 1.4vw, 21px) * var(--k)); } p.khoi { max-width: none !important; font-weight: 700; }

.ba { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; } .ba li { padding: 24px 26px 28px; font-size: calc(clamp(18px, 1.4vw, 21px) * var(--k)); font-weight: 700; } .ba img { height: 132px; width: auto; margin: -64px 0 16px; }
.to-h { margin-top: 6vh !important; font-size: clamp(34px, 4.4vw, 68px) !important; } .to-h small { display: block; font-size: 20px; font-weight: 700; letter-spacing: 0; color: var(--chu-phu); margin-top: 8px; }
.so-lon { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 5vw; } .so-lon p { margin: 0; font-size: calc(clamp(19px, 1.6vw, 24px) * var(--k)); font-weight: 700; color: var(--chu-phu); } .so-lon b { display: block; font-size: clamp(58px, 8.4vw, 132px); font-weight: 900; line-height: 1; letter-spacing: -0.045em; color: var(--chu); white-space: nowrap; margin-bottom: 10px; }
.bieu { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; } .bieu figure { margin: 0; padding: clamp(20px, 2.4vw, 34px); } figcaption { font-size: 23px; font-weight: 900; color: var(--heading); margin-bottom: 18px; }
.to100 { display: grid; grid-template-columns: repeat(20, 1fr); gap: 5px; } .to100 i { aspect-ratio: 3 / 4; border-radius: 3px; }
.s0 { background: #2470f2; } .s1 { background: #17b3a3; } .s2 { background: #ffc21a; } .s3 { background: #9aabbd; }
.legend { list-style: none; padding: 0; margin: 18px 0 0; display: flex; flex-wrap: wrap; gap: 8px 22px; font-size: 19px; font-weight: 700; } .legend i { display: inline-block; width: 15px; height: 19px; border-radius: 3px; margin-right: 8px; vertical-align: -3px; }
.row { display: grid; grid-template-columns: 60px 1fr auto; align-items: center; gap: 4px 14px; font-size: 20px; font-weight: 800; } .row + .row { margin-top: 14px; } .row img { grid-row: 1 / 3; width: 60px; height: 60px; object-fit: cover; object-position: 50% 82%; } .row b { font-size: 26px; font-weight: 900; color: var(--heading); } .row i { grid-column: 2 / 4; height: 18px; border-radius: 9px; background: #e93f3f; transform: scaleX(var(--v)); transform-origin: 0 50%; }
.hai { list-style: none; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; } .hai > * { padding: clamp(22px, 2.8vw, 40px); font-size: calc(clamp(18px, 1.45vw, 22px) * var(--k)); } li.noi { font-weight: 700; }
.than:has(.cuoi) { padding-bottom: 4vh; }
.rules { padding: 0; margin: 0 0 20px; list-style: none; counter-reset: r; display: grid; gap: 14px; } .rules li { counter-increment: r; display: flex; align-items: center; gap: 16px; font-weight: 800; } .rules li::before { content: counter(r); flex: none; width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; background: var(--gold); color: #3a2600; font-weight: 900; font-size: 21px; } .honest { font-weight: 900; color: var(--heading); }

.tabs { display: flex; flex-wrap: wrap; gap: 10px; }
.tabs button { min-height: 54px; padding: 0 22px; border-radius: 18px; border: 0; background: var(--card); color: var(--heading); box-shadow: 0 4px 0 rgba(90, 35, 19, 0.35); font: inherit; font-size: calc(19px * var(--k)); font-weight: 900; cursor: pointer; transition: background-color 160ms, color 160ms, transform 120ms var(--ease), box-shadow 120ms; } .tabs button:active { transform: translateY(4px); box-shadow: 0 0 0 rgba(90, 35, 19, 0.35); } .tabs button[aria-pressed='true'] { background: var(--brand); color: #fff; }
.tabs button:focus-visible, .toc a:focus-visible, .menu a:focus-visible, summary:focus-visible { outline: 4px solid var(--gold); outline-offset: 3px; }
.case-wrap { display: grid; margin-top: -8px; } .case { grid-area: 1 / 1; min-width: 0; padding: clamp(20px, 3.6vw, 52px); font-size: calc(clamp(18px, 1.35vw, 20px) * var(--k)); }
.case header { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; } .case header h3 { font-size: clamp(29px, 3.6vw, 54px); margin: 0 0 8px; } .ai { flex: none; width: clamp(110px, 14vw, 200px); aspect-ratio: 0.8; margin-top: calc(-5.5vw - 12px); } .ai .actor { width: 100%; }
.note { font-weight: 700; } .who { display: inline-block; margin-left: 6px; padding: 3px 14px; border-radius: 99px; background: var(--brand-soft); color: var(--brand-ink); font-size: 18px; font-weight: 800; }
.cols2 { display: grid; grid-template-columns: 1.15fr 1fr; gap: 12px clamp(24px, 4vw, 60px); align-items: start; }
.script { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; } .script li { display: grid; gap: 2px; padding: 12px 18px; border-radius: 18px; background: var(--surface); animation: step 420ms var(--ease) both; animation-delay: calc(80ms + var(--i) * 60ms); } .script b { color: var(--brand-ink); font-weight: 900; } .script li:nth-child(4), .script li:nth-child(5) { background: var(--red-soft); } .script li:nth-child(4) b, .script li:nth-child(5) b { color: var(--red-ink); } @keyframes step { from { opacity: 0; transform: translateY(14px); } }
.variants { margin: 0; } .variants dt { font-weight: 900; color: var(--heading); margin-top: 10px; } .variants dd { margin: 0; }
.stop { display: flex; align-items: center; gap: 24px; margin-top: 28px; padding: 22px 26px; border-radius: 22px; background: var(--red-soft); } .stop p { margin: 0; font-size: 1.08em; font-weight: 800; color: var(--red-ink); max-width: none; }
.stamp { flex: none; padding: 6px 18px; border: 4px solid #e0362b; border-radius: 12px; color: #d92f24; background: #fff; font-size: 25px; font-weight: 900; rotate: -8deg; animation: stamp 380ms var(--spring) 460ms both; } @keyframes stamp { from { opacity: 0; transform: scale(1.8); } }
.aside { margin-top: 18px !important; padding: 18px 22px; border-radius: 20px; background: var(--brand-soft); color: var(--heading); font-weight: 800; max-width: none !important; }
.swap-enter-active { transition: opacity 280ms var(--ease), transform 360ms var(--ease); } .swap-leave-active { transition: opacity 160ms ease-out, transform 160ms ease-out; pointer-events: none; } .swap-enter-from { opacity: 0; transform: translateY(16px) scale(0.98); } .swap-leave-to { opacity: 0; transform: translateY(-8px); }
.again { display: flex; align-items: center; gap: clamp(16px, 3vw, 48px); padding: clamp(20px, 3vw, 44px); font-size: calc(clamp(18px, 1.4vw, 21px) * var(--k)); } .again img { flex: none; width: clamp(96px, 13vw, 180px); height: auto; margin-block: -40px -8px; }

.faq { display: grid; gap: 14px; margin-top: 8vh !important; } details { border-radius: 24px; }
summary { display: flex; align-items: center; gap: 18px; min-height: 84px; padding: 12px 22px 12px 18px; font-size: calc(clamp(20px, 1.6vw, 24px) * var(--k)); font-weight: 900; line-height: 1.25; color: var(--heading); cursor: pointer; list-style: none; } summary::-webkit-details-marker { display: none; } summary span { flex: 1; } summary img { flex: none; }
summary::after { content: ''; flex: none; width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(currentColor 0 0) 50% / 18px 4px no-repeat, linear-gradient(currentColor 0 0) 50% / 4px 18px no-repeat, var(--surface); color: var(--brand-ink); transition: rotate 320ms var(--spring); } details[open]:not([data-closing]) summary::after { rotate: 135deg; }
.body { overflow: hidden; padding: 0 clamp(20px, 7vw, 92px) 28px; font-size: calc(clamp(18px, 1.35vw, 20px) * var(--k)); } .body > :first-child { margin-top: 0; } .body ol, .body ul { display: grid; gap: 10px; padding-left: 1.3em; } .body li { max-width: 66ch; }
.warn { padding: 14px 20px; border-radius: 18px; background: color-mix(in srgb, var(--gold) 20%, var(--card)); color: var(--gold-ink); font-weight: 800; }

.khong { display: grid; grid-template-columns: 1.25fr 1fr; gap: 5vw; align-items: center; } .khong h3 { font-size: clamp(26px, 2.8vw, 42px); } blockquote { margin: 0; padding: 28px 32px; font-size: calc(clamp(21px, 1.9vw, 30px) * var(--k)); font-weight: 900 !important; line-height: 1.35; color: var(--heading) !important; rotate: 1.5deg; }
.cung { display: grid; grid-template-columns: 1.1fr 1fr; align-items: center; gap: 4vw; } .cung p { margin: 0; font-size: calc(clamp(21px, 1.9vw, 30px) * var(--k)); font-weight: 800; line-height: 1.42; color: var(--chu); }
.cung-c { position: relative; aspect-ratio: 1100 / 700; } .cung-c > img { position: absolute; left: 0; bottom: 0; width: 100%; height: auto; } .nv { position: absolute; z-index: 2; bottom: 38%; left: 16%; width: 25%; } .nv + .nv { left: 50%; width: 140px; margin-left: -70px; bottom: 31%; z-index: 3; } .nv + .nv + .nv { left: 60%; width: 24%; margin: 0; bottom: 38%; } .nv .actor { width: 100%; }
.btn.to { width: min(100%, 360px); min-height: 70px; font-size: calc(24px * var(--k)); margin-top: 6px; }
.nho { max-width: 1120px; margin: 0 auto; display: grid; gap: 12px; } .phim .foot .nho p { max-width: none; } .phim .foot { padding-top: 48px; }

.anim [data-r='up']:not(.in), .anim [data-r='stagger']:not(.in) > * { opacity: 0; transform: translateY(44px); }
.anim [data-r='up'], .anim [data-r='stagger'] > * { transition: opacity 600ms var(--ease), transform 800ms var(--ease); transition-delay: calc(var(--i, 0) * 90ms); }
.to100 i { transition: transform 420ms var(--spring), opacity 200ms; transition-delay: calc(200ms + var(--j) * 11ms); } .anim .bieu:not(.in) .to100 i { opacity: 0; transform: translateY(-46px) rotate(-30deg); }
.row i { transition: transform 900ms var(--ease); transition-delay: calc(400ms + var(--j) * 140ms); } .anim .bieu:not(.in) .row i { transform: scaleX(0); }
@media (prefers-reduced-motion: no-preference) { :global(html:has(.gt)) { scroll-behavior: smooth; } }
@media (max-width: 1080px) { .menu { display: none; } }
@media (max-height: 500px) and (orientation: landscape) { .mo { padding-top: 84px; } h1 { font-size: clamp(25px, 4.1vw, 36px); } .mo-canh { height: 74vh; align-self: start; position: sticky; top: 76px; } .dao { width: 100%; left: 0; } .dao .ot { scale: 0.56; transform-origin: 50% 100%; } .v3 { width: 13vw; left: 7%; top: 52%; } .toc { gap: 10px; } .toc a { flex-direction: column; justify-content: center; gap: 4px; text-align: center; padding: 10px 6px; } .toc b { display: inline; margin-right: 6px; } }
@media (max-width: 900px) { .cols2, .ba, .bieu, .hai { grid-template-columns: 1fr; } .ba { gap: 76px; margin-top: 60px; } }
@media (max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1) {
  .mo { grid-template-columns: 1fr; padding: 96px 20px 40px; min-height: 0; gap: 20px; } h1 { font-size: clamp(28px, 9.1vw, 74px); } .mo-canh { height: 74vw; max-height: 60vh; margin: 0 -8px; } .mo-chu { display: contents; } .mo-chu > * { position: relative; z-index: 3; margin: 0 !important; } .mo-chu h1, .mo-chu .lead { order: 0; text-align: center; } .mo-canh { order: 1; } .mo-chu > p:not(.lead), .mo-chu .ticks { order: 2; } .toc { order: 3; grid-template-columns: 1fr 1fr; gap: 12px; }
  .toc a { flex-direction: column; justify-content: center; gap: 8px; padding: 14px 10px; text-align: center; } .toc b { display: inline; margin-right: 6px; } .dao { width: 104%; left: -2%; bottom: 0; }
  .v { width: 19vw; } .v3 { width: 32vw; left: -4%; top: 46%; } .v4 { right: 2%; top: 44%; }
}
@media (max-width: 760px), (max-aspect-ratio: 1/1) {
  .than { padding-inline: 20px; } .so-lon { grid-template-columns: 1fr; gap: 40px; } .so-lon b { font-size: clamp(58px, 19vw, 132px); } .khong, .cung { grid-template-columns: 1fr; gap: 28px; }
  .to100 { gap: 4px; } .legend { gap: 8px 18px; } .tabs { display: grid; grid-template-columns: repeat(auto-fit, minmax(calc(128px * var(--k)), 1fr)); } .tabs button { padding: 0 6px; white-space: nowrap; }
  .case { padding: 22px 18px; } .case header { flex-direction: column-reverse; align-items: flex-start; gap: 10px; } .ai { width: 112px; margin: -70px 0 0; align-self: flex-end; } .stop { flex-direction: column; align-items: flex-start; gap: 14px; padding: 18px; } .script li { padding: 12px 14px; }
  .again { flex-direction: column; align-items: flex-start; gap: 6px; } summary { gap: 12px; padding: 12px 14px; } summary img { width: 44px; height: 44px; } .body { padding: 0 18px 22px; } blockquote { padding: 22px 24px; }
}
</style>
