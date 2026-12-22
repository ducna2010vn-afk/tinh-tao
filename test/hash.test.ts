import { test } from 'node:test'
import assert from 'node:assert'
import { fnv } from '../app/utils/hash.ts'

test('fnv: cố định, phân biệt, nhận chữ có dấu', () => {
  assert.equal(fnv(''), (0x811c9dc5).toString(36))
  assert.notEqual(fnv('lừa đảo'), fnv('lua dao'))
  assert.equal(fnv('Ớt'), fnv('Ớt'))
})
