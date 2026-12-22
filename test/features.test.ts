import { test } from 'node:test'
import assert from 'node:assert'

Object.assign(globalThis, { useRuntimeConfig: () => ({ features: 'phim, ,xx,en' }) })
const { featuresFor, flagsOn, FLAGS } = await import('../server/utils/features.ts')

test('cờ: đọc biến môi trường, bỏ tên lạ', () => {
  assert.deepEqual(flagsOn(), ['phim', 'en'])
  assert.deepEqual(flagsOn(''), [])
})

test('cờ: luôn tắt với tài khoản đang thực nghiệm', () => {
  assert.equal(featuresFor(null, ['phim']).phim, true)
  assert.equal(featuresFor(null, ['phim']).nhi, false)
  assert.ok(Object.values(featuresFor({ research: true, post: null }, FLAGS)).every(v => v === false))
  assert.ok(Object.values(featuresFor({ research: true, post: '2027-01-08' }, FLAGS)).every(v => v === true))
  assert.ok(Object.values(featuresFor({ research: false, post: null }, FLAGS)).every(v => v === true))
})
