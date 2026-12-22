import type { Ref } from 'vue'

const sheets = new Map<string, Promise<HTMLImageElement>>()
/** Tải một tờ ảnh, dùng chung cho mọi nhân vật trên trang. */
export function sheet(src: string) {
  if (!sheets.has(src)) {
    const img = new Image(); img.src = src
    sheets.set(src, img.decode().then(() => img).catch((e) => { sheets.delete(src); throw e }))
  }
  return sheets.get(src)!
}

/** Vòng vẽ của một nhân vật: 60 hình/giây ngay sau khi đổi tư thế, 30 lúc đứng yên cho đỡ pin, dừng hẳn khi ra khỏi màn hình. */
export function useRigLoop(el: Ref<HTMLElement | null>, frame: (dt: number) => void) {
  let raf = 0, last = 0, busy = 0, on = false, seen = false, io: IntersectionObserver | undefined
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    if (now > busy && now - last < 30) return
    const dt = last ? (now - last) / 1000 : 0.016; last = now
    frame(dt)
  }
  const sync = () => { cancelAnimationFrame(raf); last = 0; if (on && seen) raf = requestAnimationFrame(tick) }
  const wake = (ms = 2500) => { busy = performance.now() + ms }
  function run(v: boolean) {
    on = v; io?.disconnect(); io = undefined
    if (v && el.value) { wake(); io = new IntersectionObserver((e) => { seen = e.at(-1)!.isIntersecting; sync() }, { rootMargin: '40px' }); io.observe(el.value) }
    sync()
  }
  onBeforeUnmount(() => { io?.disconnect(); cancelAnimationFrame(raf) })
  return { run, wake }
}
