import { flagsOn } from '../utils/features.ts'
import { headEn } from '../utils/head-en.ts'

// Trang là SPA, thân trang do máy khách dựng; phần chữ duy nhất trong HTML gốc là lang, tiêu đề và mô tả, trả đúng ngôn ngữ ngay tại đây
export default defineNitroPlugin(nitro => {
  nitro.hooks.hook('render:html', (html, { event }) => {
    if (getCookie(event, 'cs-lang') !== 'en' || !flagsOn().includes('en')) return
    html.htmlAttrs = html.htmlAttrs.map(headEn)
    html.head = html.head.map(headEn)
  })
})
