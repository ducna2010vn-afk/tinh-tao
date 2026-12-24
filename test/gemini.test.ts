import { test, beforeEach } from 'node:test'
import assert from 'node:assert'

let key = 'k1,k2'
Object.assign(globalThis, { useRuntimeConfig: () => ({ geminiApiKey: key }) })
const G = await import('../server/utils/gemini.ts')
const calls: string[] = []
let plan: (model: string, key: string) => number | 'net'
globalThis.fetch = (async (url: string, init: any) => {
  const model = decodeURIComponent(url.split('/models/')[1]!.split(':')[0]!), k = init.headers['x-goog-api-key']
  calls.push(model + '|' + k)
  const r = plan(model, k)
  if (r === 'net') throw new TypeError('fetch failed')
  return new Response(r === 200 ? '{"ok":1}' : '{}', { status: r })
}) as any
beforeEach(() => { G.resetGeminiRoutes(); calls.length = 0; key = 'k1,k2' })
const opt = { deadlineMs: 10_000, tryMs: 5000 }

test('chia đều hai khoá theo lượt', async () => {
  plan = () => 200
  for (let i = 0; i < 4; i++) await G.gemini(['m'], 'generateContent', {}, opt)
  assert.deepEqual(calls, ['m|k1', 'm|k2', 'm|k1', 'm|k2'])
})

test('khoá bị 429 thì chuyển ngay khoá kia và tạm nghỉ khoá đó', async () => {
  plan = (_, k) => (k === 'k1' ? 429 : 200)
  const r = await G.gemini(['m'], 'generateContent', {}, opt)
  assert.equal(r.res?.status, 200)
  assert.deepEqual(calls, ['m|k1', 'm|k2'])
  calls.length = 0
  for (let i = 0; i < 3; i++) await G.gemini(['m'], 'generateContent', {}, opt)
  assert.deepEqual(calls, ['m|k2', 'm|k2', 'm|k2'])
})

test('cả hai khoá hết hạn mức model chính thì xuống model dự phòng', async () => {
  plan = m => (m === 'chinh' ? 429 : 200)
  const r = await G.gemini(['chinh', 'du-phong'], 'generateContent', {}, opt)
  assert.equal(r.model, 'du-phong')
  assert.deepEqual(calls, ['chinh|k1', 'chinh|k2', 'du-phong|k1'])
  calls.length = 0
  await G.gemini(['chinh', 'du-phong'], 'generateContent', {}, opt)
  assert.equal(calls[0], 'du-phong|k2')
})

test('lỗi mạng hay 503 cũng chuyển khoá; 400 là lỗi yêu cầu nên trả luôn', async () => {
  plan = (_, k) => (k === 'k1' ? 'net' : 200)
  assert.equal((await G.gemini(['m'], 'generateContent', {}, opt)).res?.status, 200)
  G.resetGeminiRoutes(); calls.length = 0
  plan = () => 400
  const r = await G.gemini(['m', 'n'], 'generateContent', {}, opt)
  assert.equal(r.res?.status, 400)
  assert.equal(calls.length, 1)
})

test('mọi đường đều nghỉ thì vẫn thử đường sắp hồi nhất, không báo lỗi oan', async () => {
  plan = () => 429
  await G.gemini(['m'], 'generateContent', {}, opt)
  calls.length = 0
  plan = () => 200
  const r = await G.gemini(['m'], 'generateContent', {}, opt)
  assert.equal(r.res?.status, 200)
  assert.equal(calls.length, 1)
})

test('tôn trọng retry-after và khoá viết cách nhau bằng dấu phẩy hoặc xuống dòng', () => {
  key = ' a ,b\nc '
  assert.deepEqual(G.geminiKeys(), ['a', 'b', 'c'])
  G.restRoute('m', 'a', 429, '2', 0)
  assert.deepEqual(G.geminiRoutes(['m'], ['a', 'b'], 1000, 0).map(r => r.key), ['b', 'a'])
  assert.deepEqual(G.geminiRoutes(['m'], ['a', 'b'], 2500, 0).map(r => r.key), ['a', 'b'])
})

test('mọi đường hỏng thì ghi nhật ký mã lỗi, không lộ khoá', async t => {
  const lines: string[] = []
  t.mock.method(console, 'warn', (s: string) => lines.push(s))
  t.mock.method(console, 'error', (s: string) => lines.push(s))
  key = 'bi-mat'
  const real = globalThis.fetch
  globalThis.fetch = (async () => new Response('{"error":{"status":"PERMISSION_DENIED","message":"key bi-mat suspended"}}', { status: 403 })) as any
  await G.gemini(['m'], 'generateContent', {}, opt)
  globalThis.fetch = real
  assert.match(lines.join('\n'), /m khoá#1: HTTP 403 PERMISSION_DENIED key \*\*\* suspended/)
  assert.match(lines.join('\n'), /KHÔNG có đường nào/)
  assert.doesNotMatch(lines.join('\n'), /bi-mat/)
})

test('quá giờ hay 5xx thì sang model dự phòng trước, lý do trả ra không có khoá', async t => {
  t.mock.method(console, 'warn', () => {})
  plan = m => (m === 'chinh' ? 503 : 200)
  const r = await G.gemini(['chinh', 'du-phong'], 'generateContent', {}, opt)
  assert.deepEqual(calls, ['chinh|k1', 'du-phong|k1'])
  assert.deepEqual(r.fails.map(f => [f.model, f.code]), [['chinh', '503']])
  assert.deepEqual(Object.keys(r.fails[0]!), ['model', 'code', 'ms'])

  G.resetGeminiRoutes()
  const real = globalThis.fetch, seen: string[] = []
  globalThis.fetch = ((url: string, init: any) => {
    seen.push(url.includes('/chinh:') ? 'chinh' : 'du-phong')
    return new Promise((ok, no) => {
      if (url.includes('/chinh:')) init.signal.addEventListener('abort', () => no(new Error('aborted')))
      else ok(new Response('{}'))
    })
  }) as any
  const s = await G.gemini(['chinh', 'du-phong'], 'generateContent', {}, { deadlineMs: 10_000, tryMs: 30 })
  globalThis.fetch = real
  assert.deepEqual(seen, ['chinh', 'du-phong'])
  assert.equal(s.fails[0]!.code, 'timeout')
})
