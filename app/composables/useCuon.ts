import type { Ref } from 'vue'
import type { gsap as Gsap } from 'gsap'

// Cảnh phim theo tay cuộn. Ghim bằng CSS position: sticky, trang vẫn cuộn như thường, không chặn cuộn; GSAP chỉ tua timeline.
// Không có GSAP (lỗi mạng) hoặc máy bật "giảm chuyển động": khối .phim không có data-chay, CSS hiện cảnh ở trạng thái cuối, đọc được đủ.
export interface Dung { gsap: typeof Gsap; tl: gsap.core.Timeline; nho: boolean }

const load = () => Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([a, b]) => { a.gsap.registerPlugin(b.ScrollTrigger); return { gsap: a.gsap, ScrollTrigger: b.ScrollTrigger } })
let kho: ReturnType<typeof load> | undefined
/** Màn đứng hoặc hẹp thì chữ trên, cảnh dưới. Trùng điều kiện @media trong cuon.css. */
export const MAN_DOC = '(max-width: 760px) and (min-height: 501px), (max-aspect-ratio: 1/1)'

/** Timeline dài 100, chạy từ lúc cảnh chạm đỉnh màn hình tới lúc nhả ghim. buoc: số mốc đã đi qua. */
export function useCuon(el: Ref<HTMLElement | null>, dung: (k: Dung) => void | (() => void), { moc = [] as number[], start = 'top top', end = 'bottom bottom' } = {}) {
  const buoc = ref(0), gan = ref(false), chay = ref(false)
  let mm: gsap.MatchMedia | undefined, io: IntersectionObserver | undefined, het = false
  onMounted(async () => {
    io = new IntersectionObserver((e) => { if (e.some(x => x.isIntersecting)) { gan.value = true; io?.disconnect() } }, { rootMargin: '120% 0px' })
    io.observe(el.value!)
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    if (calm.matches) { buoc.value = moc.length; return }
    const goc = el.value!.closest<HTMLElement>('.phim')!
    goc.dataset.chay = '' // đặt trước khi tải GSAP để chiều cao trang đúng ngay, link tới giữa trang không bị lệch
    const g = await (kho ??= load()).catch(() => { kho = undefined; return null })
    if (het) return
    if (!g) { delete goc.dataset.chay; buoc.value = moc.length; return }
    mm = g.gsap.matchMedia()
    mm.add({ dong: '(prefers-reduced-motion: no-preference)', nho: MAN_DOC }, (c) => {
      const { dong, nho } = c.conditions as { dong: boolean; nho: boolean }
      chay.value = dong
      if (!dong) { delete goc.dataset.chay; buoc.value = moc.length; return }
      goc.dataset.chay = ''
      const tl = g.gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el.value!, start, end, scrub: 0.5, invalidateOnRefresh: true },
        onUpdate: () => { const t = tl.time(); buoc.value = moc.filter(m => t >= m).length },
      })
      const don = dung({ gsap: g.gsap, tl, nho })
      tl.set({}, {}, 100)
      return () => don?.()
    }, el.value!)
    // chữ tải xong thì chiều cao các đoạn thường đổi, đo lại chỗ ghim
    document.fonts?.ready.then(() => { if (!het) g.ScrollTrigger.refresh() })
    setTimeout(() => { if (!het) g.ScrollTrigger.refresh() }, 700) // hết chuyển cảnh giữa hai trang
  })
  onBeforeUnmount(() => { het = true; io?.disconnect(); mm?.revert() })
  return { buoc, gan, chay }
}
