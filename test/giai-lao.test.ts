import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { compileScript, parse } from 'vue/compiler-sfc'
import * as vue from 'vue'
import { linkPool } from '../app/utils/links.js'
import { rng } from '../app/utils/course.ts'

// bỏ hai tên 'default' và 'module.exports' mà Node thêm vào, không đặt làm tham số được
const api = Object.fromEntries(Object.entries(vue).filter(([k]) => /^\w+$/.test(k) && k !== 'default'))
// Chạy phần <script setup> thật của trò chơi, thay các hàm Nuxt tự nạp bằng bản giả, trả về hàm bên trong và nhật ký đã ghi
function play(name: string) {
  const file = new URL(`../app/components/games/${name}.vue`, import.meta.url)
  const { descriptor } = parse(readFileSync(file, 'utf8'))
  const js = stripTypeScriptTypes(compileScript(descriptor, { id: name, genDefaultAs: 'comp' }).content).replace(/^import .*$/gm, '')
  const logs: any[] = []
  const env: Record<string, unknown> = { ...api, _defineComponent: (c: unknown) => c, onMounted() {}, setTimeout() {}, linkPool, rng,
    useStore: () => ({ log: (e: unknown) => logs.push(e) }), useSound: () => ({ play() {} }), useNight: () => vue.ref(false), useMedia: () => vue.ref(false), getComputedStyle: () => ({ transform: 'none' }) }
  const comp = new Function(...Object.keys(env), `${js}\nreturn comp`)(...Object.values(env))
  return { logs, game: comp.setup({}, { expose() {}, emit() {} }) }
}
const e = { currentTarget: { style: { setProperty() {} } } }
// bộ câu trộn ngẫu nhiên: chơi lại tới khi gặp tin cần thử
function until(name: string, scam: boolean, bad: (g: any) => boolean) {
  for (let i = 0; i < 500; i++) { const p = play(name); if (bad(p.game) === scam) return p }
  throw new Error('không gặp tin cần thử')
}

test('Lướt thông báo: chạm tin lừa hoặc để tin thật trôi là đúng, ngược lại mất tim', () => {
  for (const scam of [true, false]) for (const act of ['tap', 'onDriftEnd']) {
    const { logs, game } = until('GameNotify', scam, g => g.cur.value.scam)
    game[act](e)
    const ok = scam === (act === 'tap')
    assert.deepEqual([logs[0].scam, logs[0].correct, game.right.value, game.hearts.value], [scam, ok, ok ? 1 : 0, ok ? 3 : 2], `${act}, lừa: ${scam}`)
  }
})

test('Gác cổng: chặn xe giả hoặc mở cho xe thật là đúng, chỉ mất tim khi mở cho xe giả', () => {
  for (const scam of [true, false]) for (const open of [true, false]) {
    const { logs, game } = until('GameGate', scam, g => !!g.car.value.bad)
    game.arrived(); game.judge(open)
    assert.deepEqual([logs[0].scam, logs[0].correct, game.hearts.value], [scam, open !== scam, open && scam ? 2 : 3], `mở: ${open}, lừa: ${scam}`)
  }
})

// notify-fix.ts nhận ra bản cũ nhờ bản mới không bao giờ để tin trôi hết trước 4 giây
test('Lướt thông báo: không tin nào trôi nhanh hơn 4 giây, kể cả khi giảm chuyển động', () => {
  const { game } = play('GameNotify')
  for (let i = 0; i < 12; i++) assert.ok(game.driftMs(i) >= 4000, `tin ${i}`)
  const src = readFileSync(new URL('../app/components/games/GameNotify.vue', import.meta.url), 'utf8')
  assert.match(src, /'--ms': driftMs\(i\) \+ 'ms'/)
  assert.match(src, /\n\.noti \{[^}]*animation-name: drift; animation-duration: var\(--ms\);/)
  assert.match(src, /prefers-reduced-motion: reduce\) \{ \.noti\.drift \{[^}]*animation-duration: var\(--ms\) !important/)
})
