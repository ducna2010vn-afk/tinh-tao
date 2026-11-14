// Nhận một phiếu khảo sát (ẩn danh). Mỗi phiếu là một khóa riêng; có giới hạn số phiếu mỗi máy và cả trang.
import { cleanSurvey } from '../../app/utils/survey.js'
const AGES = ['13-17', '18-59', '60+'] // dưới 12 tuổi không thuộc đối tượng khảo sát
export default defineEventHandler(async event => {
  await rateLimit(event, 'survey', 300, 60 * 60_000, 'Bạn gửi nhiều phiếu quá, thử lại sau nhé') // theo IP: cả lớp chung Wi-Fi vẫn gửi đủ
  await rateLimit(event, 'survey-all', 3000, 864e5, 'Hôm nay đã nhận đủ phiếu, mai gửi tiếp nhé', 'all')
  const b = await readBody(event).catch(() => null)
  const answers = cleanSurvey(b?.answers)
  if (!answers || !AGES.includes(b?.age) || typeof b?.player !== 'string' || !/^p_[a-z0-9]{4,12}$/.test(b.player))
    throw createError({ statusCode: 400, message: 'Phiếu chưa trả lời đủ' })
  await rateLimit(event, 'survey-player', 3, 60 * 60_000, 'Bạn vừa gửi phiếu rồi, cảm ơn bạn!', 'p:' + b.player) // một người không gửi lặp
  const row = { at: new Date().toISOString(), player: b.player, age: b.age, xcode: normCode(b.xcode) ?? undefined, ...answers }
  await useStorage('data').setItem(`survey:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, row)
  return { ok: true }
})
