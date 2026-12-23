import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL('../app/' + p, import.meta.url), 'utf8')

test('nút Hỏi Ớt: ngoài màn Học thì nằm cuối trang, trang chừa đủ chỗ nên không đè chữ', () => {
  const chat = read('components/VetChat.vue'), app = read('app.vue')
  assert.match(chat, /end: \$route\.path !== '\/'/)
  assert.match(chat, /\(max-width: 1199px\) \{ \.vchat\.end \{ position: absolute; \}/)
  assert.match(app, /#__nuxt \{ position: relative; min-height: 100dvh; \}/)
  const px = (s: string, re: RegExp) => Number(s.match(re)![1])
  const top = px(chat, /\.vchat \{[^}]*bottom: calc\((\d+)px/) + px(chat, /\.ask \{[^}]*bottom: (\d+)px/) + px(chat, /\.ask \{[^}]*height: (\d+)px/)
  assert.ok(px(app, /\.shell\.tab \.page \{ padding-bottom: calc\((\d+)px/) > top)
})

test('tấm chấm: hiện lên thì cuộn tới hàng đáp án, không cắt ngang nút', () => {
const src = read('pages/choi.vue')
  assert.match(src, /const showPick = .*fb\.value && qa\) qa\.scrollTo\(\{ top: qa\.scrollHeight \}\)/)
  assert.match(src, /watch\(footH, showPick, \{ flush: 'post' \}\)/)
  assert.match(read('assets/main.css'), /\n\.qa \{ overflow-anchor: none;/)
})
