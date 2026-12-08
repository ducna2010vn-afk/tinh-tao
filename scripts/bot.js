// Bot tự chơi một ván trong trình duyệt để dò lỗi (dán vào console ở trang /choi, hoặc chạy qua công cụ kiểm thử).
// Trả về { end, steps, errors, stuck }. Chọn ngẫu nhiên; skill = xác suất chọn đúng khi biết đáp án.
// god = true: bơm lại tim/ví để đi tới màn thắng (kiểm tra nhánh hoàn thành bài, streak, mở khóa).
window.__bot = async function bot({ maxSteps = 400, wait = 260, god = false } = {}) {
  const errors = window.__errs ?? (window.__errs = [])
  if (!window.__hooked) {
    window.__hooked = true
    window.addEventListener('error', e => errors.push('error: ' + e.message))
    window.addEventListener('unhandledrejection', e => errors.push('reject: ' + (e.reason?.message ?? e.reason)))
    const ce = console.error, cw = console.warn
    console.error = (...a) => { errors.push('console.error: ' + a.map(String).join(' ').slice(0, 300)); ce(...a) }
    console.warn = (...a) => { const s = a.map(String).join(' '); if (s.includes('[Vue warn]')) errors.push('vue warn: ' + s.slice(0, 300)); cw(...a) }
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
  const rnd = a => a[Math.floor(Math.random() * a.length)]
  const btn = t => $$('button').find(b => b.offsetParent && !b.disabled && b.textContent.trim().toLowerCase().includes(t))
  let last = '', same = 0
  for (let step = 0; step < maxSteps; step++) {
    await sleep(wait)
    // god: trả lời đúng thẳng qua trạng thái trang (các dạng câu đã được thử ở chế độ ngẫu nhiên)
    if (god) { const s = $('.player')?.__vueParentComponent?.setupState; if (s && !s.fb && !s.over && s.item) { s.onAnswer({ correct: true, detail: { bot: true } }); continue } }
    if ($('.streak, .lvup')) { btn('tiếp tục')?.click(); await sleep(400); continue } // màn chuỗi ngày, lên level
    if ($('.boost')) { btn('tuyệt vời')?.click(); await sleep(400); continue } // màn nhân đôi KN
    const h1 = $('.result h1, h1.pop, .end h1'), bestline = $('.bestline') // .end: màn kết mini game
    if ((h1 && !$('.player .foot')) || bestline) return { end: (h1?.textContent || bestline?.textContent || '').trim(), steps: step, errors: [...errors] }
    // trạng thái để phát hiện kẹt
    const sig = location.pathname + ($('#__nuxt')?.innerText.slice(0, 400) ?? '') + ($('.timer b')?.textContent ?? '') // cả trang: mini game không có .body
    same = sig === last ? same + 1 : 0; last = sig
    if (same > 60) return { end: 'KẸT', steps: step, errors: [...errors], stuck: sig.slice(0, 200), html: $('.body')?.innerHTML.slice(0, 400) }
    if ($('.modal')) { rnd([btn('lừa đảo'), btn('an toàn'), btn('không liên lạc')].filter(Boolean))?.click(); continue }
    const cont = $('.foot .btn.green, .foot .btn.red'); if (cont) { cont.click(); continue }
    const chk = $$('.foot .btn').find(b => !b.disabled && b.textContent.includes('Kiểm tra')); if (chk) { chk.click(); continue }
    const gate = [btn('chặn'), btn('mở cổng')].filter(Boolean); if (gate.length && location.pathname === '/giai-lao') { rnd(gate).click(); await sleep(1600); continue }
    if (Math.random() < 0.05) { $('.helpbtn')?.click(); await sleep(wait); btn('đã hỏi trực tiếp')?.click(); continue }
    // trả lời theo dạng câu
    const callOpts = $$('.call .opts .card'); if (callOpts.length) { rnd(callOpts).click(); continue }
    const inbox = $$('.body .btn.red, .body .btn.green').filter(b => !b.disabled); if (inbox.length) { rnd(inbox).click(); continue }
    const pool = $$('.body .card:not(.pick):not(.used)').filter(b => !b.disabled)
    const isOrder = $('.body .card.pick') || $$('.body .card').some(b => b.classList.contains('used')) || /sắp xếp|thứ tự/i.test($('.body')?.textContent ?? '')
    if (pool.length && isOrder) { rnd(pool).click(); continue }
    if (pool.length) { rnd(pool).click(); continue }
    const taps = $$('.body .t'); if (taps.length) { rnd(taps).click(); continue }
  }
  return { end: 'HẾT BƯỚC', steps: maxSteps, errors: [...errors] }
}
