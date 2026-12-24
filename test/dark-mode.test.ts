import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync, readdirSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const css = read('app/assets/main.css')
const conf = read('nuxt.config.ts')

test('chế độ màu: script đầu trang đặt data-mode theo lựa chọn đã lưu', () => {
  assert.doesNotMatch(conf, /htmlAttrs:.*data-mode/, 'data-mode đặt cứng sẽ đè lựa chọn đã lưu')
  const src = conf.match(/innerHTML: "([^"]+)"/)![1]
  const run = (saved: string | null, pathname = '/') => {
    const dataset: Record<string, string> = {}
    new Function('localStorage', 'document', 'location', src)({ getItem: (k: string) => k === 'tinhtao:v2' ? saved : null }, { documentElement: { dataset, classList: { toggle: (c: string, on: boolean) => { if (on) dataset.cu = c } } } }, { pathname })
    return pathname === '/' ? dataset.mode : [dataset.mode, dataset.cu]
  }
  for (const m of ['dark', 'light', 'auto']) assert.equal(run(JSON.stringify({ settings: { mode: m } })), m)
  for (const s of [null, '{}', '{"settings":{}}', 'hỏng']) assert.equal(run(s), 'light')
  assert.deepEqual(run('{"settings":{"mode":"dark"}}', '/pre-test'), ['light', undefined], 'trang pre-test luôn sáng, giao diện mới')
  assert.deepEqual(run('{"settings":{"mode":"dark"}}', '/admin'), ['dark', 'cu'], 'admin giữ giao diện cũ')
  assert.match(read('app/pages/admin/index.vue'), /^useOldLook\(\)$/m)
  assert.match(read('app/composables/useNight.ts'), /if \(forceLight\.value\) return false/, 'pre-test không được lấy tranh ban đêm')
  assert.match(read('app/pages/pre-test.vue'), /forceLight\.value = true/)
})

type Rgb = number[]
const hex = (h: string): Rgb => (h.length === 4 ? [...h.slice(1)].map(c => c + c) : h.slice(1).match(/../g)!).map(x => parseInt(x, 16))
const mix = (a: Rgb, p: number, b: Rgb) => a.map((v, i) => v * p + b[i]! * (1 - p))
const lum = (c: Rgb) => c.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0)
const contrast = (a: Rgb, b: Rgb) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x! + 0.05) / (y! + 0.05) }

const vars = (block: string) => Object.fromEntries([...block.matchAll(/(--[\w-]+): (#\w{3,6});/g)].map(m => [m[1]!, hex(m[2]!)]))
const body = (from: string) => { const s = css.slice(css.indexOf(from)); return s.slice(0, s.indexOf('\n}')) }

test('bảng màu: chữ đạt AA, chữ trắng to trên nút và màu chương đạt 3:1, ở Sáng, Tối và Theo máy', () => {
  const light = body(':root {')
  const dark = [body('@media (prefers-color-scheme: dark)'), body(":root[data-mode='dark']")]
  assert.deepEqual(vars(dark[0]!), vars(dark[1]!), '"Tối" và "Theo máy" phải cùng một bảng màu')
  const brands = [...css.matchAll(/data-theme='(\w+)'\] \{ --brand: (#\w+)/g)].map(m => [m[1]!, hex(m[2]!)] as const)
  assert.equal(brands.length, 4)
  const white = hex('#ffffff')
  for (const block of [light, dark[0]!]) {
    const v: Record<string, Rgb> = { ...vars(light), ...vars(block) }
    const ok = (ink: string | Rgb, back: string | Rgb, min: number, name: string) => {
      const c = contrast(typeof ink === 'string' ? v[ink]! : ink, typeof back === 'string' ? v[back]! : back)
      assert.ok(c >= min, `${name}: ${c.toFixed(2)} < ${min}`)
    }
    const pages = ['--bg', '--card', '--surface']
    for (const bg of pages) for (const ink of ['--text', '--heading', '--muted', '--green-ink', '--red-ink', '--gold-ink', '--flame-ink']) ok(ink, bg, 4.5, `${ink} trên ${bg}`)
    for (const t of ['green', 'red', 'gold']) ok(`--${t}-ink`, `--${t}-soft`, 4.5, `chữ ${t} trên nền nhạt`)
    const p = Number(block.match(/--ink-mix: (\d+)%/)![1]) / 100, to = hex(block.match(/--ink-to: (#\w+)/)![1]!)
    const [, q, base] = block.match(/--brand-soft: color-mix\(in srgb, var\(--brand\) (\d+)%, (#\w+)\)/)!
    for (const [name, c] of brands) {
      ok(white, c, 4.5, `chữ trắng trên nút ${name}`)
      for (const bg of [...pages, mix(c, Number(q) / 100, hex(base!))]) ok(mix(c, p, to), bg, 4.5, `--brand-ink ${name} trên ${bg}`)
    }
    for (const n of [1, 2, 3, 4, 5, 6]) {
      ok(white, `--c${n}`, 3, `chữ trắng to trên chương ${n}`)
      ok(mix(v[`--c${n}`]!, p, to), '--bg', 4.5, `tên chương ${n}`)
    }
    for (const t of ['--green', '--red']) ok(white, t, 3, `chữ trắng to trên ${t}`)
  }
})

test('bầu trời sáu phần học: chữ nằm thẳng trên trời đạt AA, ngày và đêm', () => {
  const rules = [...css.matchAll(/(:root(?:\[data-night\])?)\[data-sky='\d'\] \{ --sa: (#\w+); --sb: (#\w+); \}/g)]
  assert.equal(rules.length, 10) // phần 1 dùng màu gốc của :root
  const light = vars(body(':root {')), dark = { ...light, ...vars(body(":root[data-mode='dark']")) }
  const skies = [[light, light['--sa']!], [light, light['--sb']!], [dark, dark['--sa']!], [dark, dark['--sb']!], ...rules.flatMap(r => [r[2]!, r[3]!].map(h => [r[1]!.includes('night') ? dark : light, hex(h)] as const))] as const
  for (const [v, sky] of skies) for (const ink of ['--text', '--heading', '--muted']) assert.ok(contrast(v[ink]!, sky) >= 4.5, `${ink} trên trời ${sky}: ${contrast(v[ink]!, sky).toFixed(2)}`)
})

test('giao diện: chữ dùng --brand-ink, --brand chỉ dành cho nền và viền', () => {
  for (const f of readdirSync(new URL('../app', import.meta.url), { recursive: true }) as string[]) {
    if (!/\.(vue|css)$/.test(f)) continue
    for (const line of read('app/' + f).split('\n'))
      for (const rule of line.split('}'))
        if (/(^|[^-\w])color: var\(--brand\)/.test(rule)) assert.match(rule, /background: #fff/, `${f}: ${rule.trim().slice(0, 80)}`)
  }
})
