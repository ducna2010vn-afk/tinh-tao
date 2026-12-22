import { curLang, hasVi, isEn, loadLang, trAsync, trNow, useT } from '~/composables/useT'

const SKIP = 'script,style,textarea,input,select,code,[data-no-tr],[contenteditable="true"]'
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
  if (!s || mine.get(node) === s || !/\p{L}/u.test(s)) return
  const el = node.parentElement
  if (!el || el.closest(SKIP)) return
  const hit = trNow(s)
  if (hit != null) return put(node, s, hit)
  if (hasVi(s) || /\p{L}{2}/u.test(s) && !isEn(s) && el.closest('[data-tr-all]')) trAsync(s).then(out => put(node, s, out))
}
function attr(el: Element, name: string) {
  const s = el.getAttribute(name)
  const done = mineAttr.get(el) ?? {}
  if (!s || done[name] === s || !hasVi(s) || el.closest('[data-no-tr]')) return
  const set = (out: string) => { if (el.getAttribute(name) !== s || out === s) return; done[name] = out; mineAttr.set(el, done); el.setAttribute(name, out) }
  const hit = trNow(s)
  if (hit != null) set(hit)
  else trAsync(s).then(set)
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

export default defineNuxtPlugin(() => {
  const { lang } = useT()
  const router = useRouter()
  let obs: MutationObserver | null = null
  const title = () => { const s = document.title; const hit = trNow(s); if (hit) document.title = hit; else if (hasVi(s)) trAsync(s).then(o => { if (document.title === s) document.title = o }) }
  watch(lang, async (l, old) => {
    curLang.value = l
    document.documentElement.lang = l
    if (l === 'en') {
      await loadLang('en')
      tree(document.body)
      title()
      obs ??= new MutationObserver(list => {
        for (const m of list) {
          if (m.type === 'characterData') text(m.target as Text)
          else if (m.type === 'attributes') attr(m.target as Element, m.attributeName!)
          else m.addedNodes.forEach(tree)
        }
      })
      obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS })
      router.afterEach(() => nextTick(title))
    } else if (old === 'en') {
      // chống tải lại lặp: nếu không ghi được cờ mới, lần tải sau vẫn đọc en cũ rồi lại tải lại
      let go = false
      try { go = Date.now() - Number(sessionStorage.getItem('tinhtao:lang-reload') ?? 0) > 30_000; sessionStorage.setItem('tinhtao:lang-reload', String(Date.now())) } catch {}
      if (go) setTimeout(() => location.reload(), 60)
    }
  }, { immediate: true })
})
