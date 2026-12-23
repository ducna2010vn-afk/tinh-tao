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
    new Function('localStorage', 'document', 'location', src)({ getItem: (k: string) => k === 'tinhtao:v2' ? saved : null }, { documentElement: { dataset } }, { pathname })
    return dataset.mode
  }
  for (const m of ['dark', 'light', 'auto']) assert.equal(run(JSON.stringify({ settings: { mode: m } })), m)
  for (const s of [null, '{}', '{"settings":{}}', 'hỏng']) assert.equal(run(s), 'light')
  assert.equal(run('{"settings":{"mode":"dark"}}', '/pre-test'), 'light', 'trang pre-test luôn sáng')
  assert.match(read('app/pages/pre-test.vue'), /forceLight\.value = true/)
})

type Rgb = number[]
const hex = (h: string): Rgb => (h.length === 4 ? [...h.slice(1)].map(c => c + c) : h.slice(1).match(/../g)!).map(x => parseInt(x, 16))
const mix = (a: Rgb, p: number, b: Rgb) => a.map((v, i) => v * p + b[i]! * (1 - p))
const lum = (c: Rgb) => c.map(v => v / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0)
const contrast = (a: Rgb, b: Rgb) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x! + 0.05) / (y! + 0.05) }

test('chế độ tối: chữ màu thương hiệu và màu chương đạt AA ở mọi bảng màu, cả "Tối" lẫn "Theo máy"', () => {
  const blocks = css.split('\n:root[data-mode=\'dark\']').map((s, i) => i ? s.slice(0, s.indexOf('\n}')) : s.slice(s.indexOf('@media (prefers-color-scheme: dark)')))
  assert.equal(blocks.length, 2)
  const themes = [...css.matchAll(/data-theme='(\w+)'\] \{([^}]+)\}/g)]
  assert.equal(themes.length, 4)
  for (const dark of blocks) {
    const p = Number(dark.match(/--ink-mix: (\d+)%/)![1]) / 100
    for (const [, name, body] of themes) {
      const brand = hex(body!.match(/--brand: (#\w+)/)![1]!)
      const inks = [brand, ...[...body!.matchAll(/--c\d: (#\w+)/g)].map(m => hex(m[1]!))].map(c => mix(c, p, [255, 255, 255]))
      for (const bg of ['bg', 'card', 'surface', 'brand-soft']) {
        const [, q, base] = dark.match(new RegExp(`--${bg}: color-mix\\(in srgb, var\\(--brand\\) (\\d+)%, (#\\w+)\\)`))!
        const back = mix(brand, Number(q) / 100, hex(base!))
        for (const ink of inks) assert.ok(contrast(ink, back) >= 4.5, `${name} trên --${bg}: ${contrast(ink, back).toFixed(2)}`)
      }
    }
  }
})

test('giao diện: chữ dùng --brand-ink, --brand chỉ dành cho nền và viền', () => {
  for (const f of readdirSync(new URL('../app', import.meta.url), { recursive: true }) as string[]) {
    if (!/\.(vue|css)$/.test(f)) continue
    for (const line of read('app/' + f).split('\n'))
      for (const rule of line.split('}'))
        if (/(^|[^-\w])color: var\(--brand\)/.test(rule)) assert.match(rule, /background: #fff/, `${f}: ${rule.trim().slice(0, 80)}`)
  }
})
