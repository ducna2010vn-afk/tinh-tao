import { enNumText } from '~/utils/i18n'
import { curLang, hasDict, hasVi, loadLang, trAsync, trNow, useT } from '~/composables/useT'

const SKIP = 'script,style,textarea,input,code,[data-no-tr],[contenteditable="true"]'
// trang có dữ liệu người chơi: chỉ tra từ điển, không gửi chữ đi dịch máy
const DICT_ONLY = '[data-tr-dict]'
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt']
const mine = new WeakMap<Node, string>()
const mineAttr = new WeakMap<Element, Record<string, string>>()

function put(node: Text, s: string, out: string) {
  if (node.nodeValue !== s || out === s) return
  mine.set(node, out)
  node.nodeValue = out
}
function text(node: Text) {
  const s = node.nodeValue
  if (!s || mine.get(node) === s) return
  const el = node.parentElement
  if (!el || el.closest(SKIP)) return
  if (!/\p{L}/u.test(s)) return put(node, s, enNumText(s))
  const hit = trNow(s)
  if (hit != null) return put(node, s, hit)
  if (hasVi(s) && !el.closest(DICT_ONLY)) trAsync(s).then(out => put(node, s, out))
}
function attr(el: Element, name: string) {
  const s = el.getAttribute(name)
  const done = mineAttr.get(el) ?? {}
  if (!s || done[name] === s || el.closest('[data-no-tr]')) return
  const set = (out: string) => { if (el.getAttribute(name) !== s || out === s) return; done[name] = out; mineAttr.set(el, done); el.setAttribute(name, out) }
  const hit = trNow(s)
  if (hit != null) set(hit)
  else if (hasVi(s) && !el.closest(DICT_ONLY)) trAsync(s).then(set)
}
function tree(root: Node) {
  if (root.nodeType === 3) return text(root as Text)
  if (root.nodeType !== 1) return
  const el = root as Element
  if (el.closest(SKIP)) return
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = w.nextNode(); n; n = w.nextNode()) text(n as Text)
  for (const a of ATTRS) { if (el.hasAttribute(a)) attr(el, a); el.querySelectorAll(`[${a}]`).forEach(x => attr(x, a)) }
}

// Nuxt chờ plugin này rồi mới dựng trang: bản Anh có đủ cờ và từ điển trước khung hình đầu, không vẽ tiếng Việt rồi mới đổi
export default defineNuxtPlugin(async () => {
  const { lang } = useT()
  // phải qua useHead: unhead đè gán tay vào documentElement.lang bằng htmlAttrs trong nuxt.config
  useHead({ htmlAttrs: { lang } })
  if (useStore().state.value.settings.lang === 'en') {
    const hen = new Promise(r => setTimeout(r, 6000)) // mạng treo thì vẫn phải mở được trang
    if (!useFeatures().value.en) await Promise.race([useAccount().init(), hen])
    if (lang.value === 'en') await Promise.race([loadLang('en').catch(() => {}), hen])
  }
  let obs: MutationObserver | null = null
  const title = () => { const s = document.title; const hit = trNow(s); if (hit) document.title = hit; else if (hasVi(s)) trAsync(s).then(o => { if (document.title === s) document.title = o }) }
  watch(lang, async (l, old) => {
    curLang.value = l
    document.cookie = `cs-lang=${l};path=/;max-age=31536000;samesite=lax` // server/plugins/lang.ts đọc để trả đúng <html lang> và tiêu đề
    if (l === 'en') {
      obs ??= new MutationObserver(list => {
        for (const m of list) {
          if (m.type === 'characterData') text(m.target as Text)
          else if (m.type === 'attributes') attr(m.target as Element, m.attributeName!)
          else m.addedNodes.forEach(tree)
        }
      })
      if (!hasDict()) await loadLang('en').catch(() => {})
      tree(document.body)
      title()
      obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS })
      new MutationObserver(title).observe(document.head, { subtree: true, childList: true, characterData: true })
    } else if (old === 'en') {
      // chống tải lại lặp: nếu không ghi được cờ mới, lần tải sau vẫn đọc en cũ rồi lại tải lại
      let go = false
      try { go = Date.now() - Number(sessionStorage.getItem('tinhtao:lang-reload') ?? 0) > 30_000; sessionStorage.setItem('tinhtao:lang-reload', String(Date.now())) } catch {}
      if (go) setTimeout(() => location.reload(), 60)
    }
  }, { immediate: true })
})
