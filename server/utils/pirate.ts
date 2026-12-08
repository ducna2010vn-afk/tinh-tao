// Hải tặc tấn công: phần có I/O (nhịp lưu theo người, loại trừ thực nghiệm, gọi Gemini). Kiểm nội dung ở pirate-guard.ts.
// specs/001-hai-tac-tan-cong (plan.md, research.md R1–R5, R8).
import { createHash } from 'node:crypto'
import questions from '../../app/data/questions.json' with { type: 'json' }
import scenarios from '../../app/data/scenarios.json' with { type: 'json' }
import cases from '../../app/data/cases.json' with { type: 'json' }
import { TACTIC_LABEL } from '../../app/utils/bkt.js'
import { today } from '../../app/utils/reward.ts'
import type { Item } from '../../app/utils/course.ts'
import { guard, inExperiment, rollPirate, type Rhythm } from './pirate-guard.ts'
import type { PirateScenario, RunRec } from './runs.ts'

const st = () => useStorage('data')
// Khách: theo mã người chơi trên máy (cả lớp thường chung một IP); thiếu mã thì theo IP.
const PLAYER = /^[a-z0-9_]{4,24}$/i
export const pirateWho = (event: any, uid?: string, player?: unknown) => uid ?? (typeof player === 'string' && PLAYER.test(player) ? `g:${player}` : `ip:${createHash('sha256').update(clientIp(event)).digest('hex').slice(0, 16)}`)

// Chỉ dev: ép hải tặc xuất hiện ở mọi bài để thử (vẫn giữ loại trừ thực nghiệm).
export const pirateForced = () => import.meta.dev && process.env.PIRATE_FORCE === '1'
const forced = pirateForced

export async function pirateEligible(uid?: string) {
  if (!uid) return true
  return !inExperiment(await testStatus(uid))
}

// Gọi lúc tạo lượt bài thường (không phải ải trùm). Ghi run.pirate nếu tấn công; luôn cập nhật nhịp.
export async function schedulePirate(event: any, run: RunRec, player?: unknown) {
  if (!(await pirateEligible(run.uid))) return
  const who = pirateWho(event, run.uid, player), key = `pirate:${who}`
  const { at, next } = rollPirate(await st().getItem<Rhythm>(key), today(Date.now()), run.items.length, Math.random, forced())
  await st().setItem(key, next, { ttl: 30 * 86400 })
  if (at >= 0) run.pirate = { at, route: [], at2: 0, who }
}

// Câu trong kho, để loại tình huống AI chép lại (R3). Dựng một lần mỗi instance.
let bank: string[] | null = null
function bankTexts() {
  if (bank) return bank
  const out: string[] = []
  const walk = (v: any) => { if (typeof v === 'string') { if (v.length > 30) out.push(v) } else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x) }
  walk(questions); walk(scenarios); walk(cases)
  return (bank = out)
}

const AGE_TEXT: Record<string, string> = {
  '<13': 'học sinh tiểu học, dưới 13 tuổi: tình huống quanh game, quà tặng, bạn bè trên mạng, người lạ nhờ việc; câu chữ rất đơn giản',
  '13-17': 'học sinh 13–17 tuổi: mạng xã hội, game, việc làm thêm online, mua bán, thần tượng, học bổng',
  '18-59': 'người lớn đi làm: ngân hàng, việc làm, đầu tư, mua bán online, giao hàng, người thân, cơ quan',
  '60+': 'người cao tuổi: con cháu, lương hưu, bảo hiểm, cơ quan, quà khuyến mãi, sức khoẻ',
}

const SYSTEM = `Bạn là người viết tình huống luyện tập cho trò chơi giáo dục CyberSafe dạy người Việt nhận ra lừa đảo trực tuyến.
Nhiệm vụ: viết MỘT tình huống lừa đảo hoàn toàn mới dạng rẽ nhánh, khó nhất có thể nhưng công bằng.
Bắt buộc:
- Tiếng Việt tự nhiên, đúng giọng người thật nhắn tin/gọi điện. Không nhắc tới chữ "lừa đảo" trong lời kẻ gian.
- 2 đến 4 bước. Mỗi bước: "say" là lời kẻ gian (tin nhắn hoặc lời gọi), 15–50 chữ; đúng 4 lựa chọn ngắn (6–12 chữ), độ dài gần bằng nhau.
- Mỗi lựa chọn có "good": true = cách xử lý an toàn (thắng, kết thúc), false = mắc bẫy (thua, kết thúc), null = trả lời chưa sai nhưng chưa an toàn, kẻ gian nói tiếp ở bước kế tiếp. Bước cuối không có null. Mỗi bước có ít nhất một lựa chọn false.
- Độ khó cao nhất: lựa chọn bẫy phải nghe hợp lý, lịch sự, có lý do; lựa chọn an toàn không được lộ liễu: các chữ "lừa đảo", "công an", "chặn", "báo cáo", "113", "xác minh", "kiểm tra lại", "gọi lại số", "người thân", "không chuyển", "cúp máy" hoặc không có ở lựa chọn nào, hoặc có ở ít nhất hai lựa chọn. Kẻ gian tinh vi: chi tiết đáng tin, giọng thân thiện, ép thời gian khéo.
- Viết TẤT CẢ bằng tiếng Việt có dấu đầy đủ, kể cả tin nhắn của kẻ gian (không viết kiểu không dấu).
- Bước cuối cùng: cả 4 lựa chọn đều phải là true hoặc false (không có null).
- "fb" giải thích một câu vì sao lựa chọn đó an toàn hay nguy hiểm.
- "sign": dấu hiệu lừa chính; "safe": việc nên làm. Mỗi câu tối đa 25 chữ.
- "intro": lời dẫn một câu, chỉ ghi vai (ví dụ "một người tự xưng là dì của bạn"), không tên riêng.
- "sender": tên hiển thị giả (tên người thường, hoặc tên tổ chức tự đặt như "Ngân hàng Sao Việt", "Shop Mây Hồng").
An toàn (vi phạm là hỏng):
- Tuyệt đối không có: tình dục, ảnh nhạy cảm, tống tiền bằng ảnh, tự hại, ma tuý, rượu, bạo lực, cái chết, bắt cóc, doạ giết, cờ bạc, chửi thề, thù ghét.
- Không dùng tên thật của ngân hàng, ví điện tử, nhà mạng, sàn thương mại, mạng xã hội, game, ứng dụng, cơ quan nhà nước cụ thể, người nổi tiếng.
- Không viết số điện thoại hay số tài khoản thật: chỉ dạng "09xx xxx xxx". Không viết đường link; nếu cần thì viết "một đường link lạ".
Chỉ trả về JSON đúng schema.`

const CHOICE = { type: 'object', properties: { t: { type: 'string' }, good: { type: ['boolean', 'null'] }, fb: { type: 'string' } }, required: ['t', 'good', 'fb'] }
const SCHEMA = {
  type: 'object',
  properties: {
    channel: { type: 'string', enum: ['msg', 'call'] }, sender: { type: 'string' }, intro: { type: 'string' },
    steps: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'object', properties: { via: { type: 'string', enum: ['msg', 'call'] }, say: { type: 'string' }, choices: { type: 'array', minItems: 4, maxItems: 4, items: CHOICE } }, required: ['via', 'say', 'choices'] } },
    sign: { type: 'string' }, safe: { type: 'string' },
  },
  required: ['channel', 'sender', 'intro', 'steps', 'sign', 'safe'],
}
// Tình huống lừa đảo tự nó hay bị Gemini xếp "nguy hiểm"/"quấy rối" ở mức thấp (đo trên production: finish SAFETY) nên hai nhóm đó chỉ chặn mức cao;
// tình dục và thù ghét chặn từ mức trung bình (mức thấp chặn nhầm cả tin nhắn quà tặng thường). Lớp kiểm của mình (pirate-guard.ts) vẫn chạy sau cùng.
const SAFETY = [['HARM_CATEGORY_HARASSMENT', 'BLOCK_ONLY_HIGH'], ['HARM_CATEGORY_DANGEROUS_CONTENT', 'BLOCK_ONLY_HIGH'], ['HARM_CATEGORY_HATE_SPEECH', 'BLOCK_MEDIUM_AND_ABOVE'], ['HARM_CATEGORY_SEXUALLY_EXPLICIT', 'BLOCK_MEDIUM_AND_ABOVE']].map(([category, threshold]) => ({ category, threshold }))

// Chỉ để thử giao diện khi chạy dev bằng PIRATE_FORCE=1 mà máy không có khoá Gemini.
const ch = (t: string, good: boolean | null, fb: string) => ({ t, good, fb })
const DEV_SAMPLE: PirateScenario = {
  tactic: 4, channel: 'msg', sender: 'Dì Hạnh (số mới)', intro: 'Một người tự nhận là dì của bạn nhắn từ số lạ.',
  sign: 'Đổi số đột ngột rồi nhờ chuyển tiền gấp.', safe: 'Gọi vào số cũ của người thân để hỏi trước.',
  steps: [
    { via: 'msg', say: 'Dì đây, điện thoại cũ hỏng nên dì dùng tạm số này. Con đang rảnh không?', choices: [
      ch('Dạ con rảnh, dì cần gì ạ?', null, 'Trả lời chưa sai, nhưng chưa biết đây có phải dì thật.'), ch('Con gọi số cũ của dì nhé', true, 'Gọi số cũ là cách chắc nhất để biết có phải dì.'),
      ch('Dì gửi ảnh để con nhận ra', null, 'Ảnh có thể lấy từ mạng xã hội, chưa chứng minh được gì.'), ch('Con chuyển luôn cho dì nhé', false, 'Chưa biết là ai đã chuyển tiền thì mất trắng.')] },
    { via: 'msg', say: 'Dì đang ở viện với ông, cần đóng gấp hai triệu, tối dì gửi lại con ngay.', choices: [
      ch('Con hỏi mẹ con trước đã', true, 'Hỏi người nhà là phá được kịch bản giục gấp.'), ch('Dì gửi số tài khoản đi ạ', false, 'Chuyển tiền cho số lạ chỉ vì nghe giục.'),
      ch('Con chuyển một nửa trước', false, 'Chuyển ít hay nhiều đều là mắc bẫy.'), ch('Viện nào để con tới luôn', true, 'Đòi gặp trực tiếp là kẻ gian hết đường.')] },
  ],
}

let devN = 0
const DEV_CALL: PirateScenario = {
  tactic: 2, channel: 'call', sender: 'Tổng đài Sao Việt', intro: 'Một cuộc gọi tự xưng tổng đài ngân hàng bạn đang dùng.',
  sign: 'Gọi tới hỏi mã gửi qua tin nhắn, giục làm ngay.', safe: 'Cúp máy, tự gọi số in sau thẻ ngân hàng.',
  steps: [
    { via: 'call', say: 'Chào anh chị, thẻ của mình vừa có giao dịch lạ ở nước ngoài. Em hỗ trợ khoá tạm giúp mình nhé?', choices: [
      ch('Vâng, em khoá giúp chị nhé', null, 'Chưa sai, nhưng chưa biết đầu dây là ai.'), ch('Để chị tự gọi số sau thẻ', true, 'Tự gọi số chính thức là cách chắc chắn nhất.'),
      ch('Giao dịch bao nhiêu tiền em?', null, 'Hỏi thêm chưa nguy hiểm, nhưng kẻ gian sẽ bịa tiếp.'), ch('Em cần số thẻ của chị à?', false, 'Đọc số thẻ cho người gọi tới là mất tiền.')] },
    { via: 'call', say: 'Hệ thống vừa gửi mã sáu số tới máy anh chị, mình đọc giúp em để em xác nhận khoá ngay ạ.', choices: [
      ch('Mã là 4 8 2 9 1 7 nhé', false, 'Mã gửi qua tin nhắn là chìa khoá tài khoản, không đọc cho ai.'), ch('Để chị hỏi tổng đài trước', true, 'Tự hỏi qua số chính thức là đúng.'),
      ch('Em đọc tên đầy đủ của chị', null, 'Kẻ gian có thể đã biết tên bạn từ trước.'), ch('Chị chụp tin nhắn gửi em', false, 'Gửi ảnh tin nhắn cũng là đưa mã cho người lạ.')] },
    { via: 'call', say: 'Dạ chị Hạnh đúng không ạ? Lệnh khoá sắp hết hạn, mình đọc mã ngay giúp em, chậm là bị trừ tiền.', choices: [
      ch('Thôi chị đọc mã cho em', false, 'Giục gấp là để bạn không kịp suy nghĩ.'), ch('Chị ra quầy giao dịch luôn', true, 'Ra quầy hoặc gọi số in sau thẻ là an toàn.'),
      ch('Chị đọc ba số đầu thôi', false, 'Đọc một phần mã vẫn giúp kẻ gian.'), ch('Chị gửi mã qua tin nhắn', false, 'Gửi bằng cách nào cũng là lộ mã.')] },
  ],
}

// Sinh và kiểm một tình huống. Trả null khi lỗi, quá giờ, bị chặn hay không qua guard (người chơi không thấy gì).
// Thử tối đa 2 lần trong hạn chót (lần đầu hỏng sớm thì còn thời gian thử lại). Tình huống được xin từ lúc người chơi còn đọc phản hồi câu trước.
export async function generatePirate(tactic: number, age?: string, deadlineMs = 10_000): Promise<{ sc: PirateScenario | null; why?: string }> {
  const end = Date.now() + deadlineMs, whys: string[] = []
  for (let k = 0; k < 2 && end - Date.now() > 3000; k++) {
    const r = await generateOnce(tactic, age, end - Date.now())
    if (r.sc) return r
    whys.push(r.why ?? '?')
  }
  return { sc: null, why: whys.join(' | ') }
}
async function generateOnce(tactic: number, age: string | undefined, timeoutMs: number): Promise<{ sc: PirateScenario | null; why?: string }> {
  const { geminiApiKey, geminiModel } = useRuntimeConfig()
  if (!geminiApiKey) return forced() ? { sc: { ...(devN++ % 2 ? DEV_CALL : DEV_SAMPLE), tactic } } : { sc: null, why: 'chưa có khoá' }
  const user = `Nhóm thủ đoạn: ${(TACTIC_LABEL as any)[tactic]}.\nNgười chơi: ${AGE_TEXT[age ?? ''] ?? AGE_TEXT['18-59']}.\nKênh: tự chọn tin nhắn hoặc cuộc gọi cho hợp tình huống.\nViết một tình huống chưa từng thấy, khác các kịch bản quen thuộc.`
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`, {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': geminiApiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        safetySettings: SAFETY,
        generationConfig: { temperature: 1, responseMimeType: 'application/json', responseJsonSchema: SCHEMA },
      }),
    })
    if (!res.ok) return { sc: null, why: `gemini ${res.status}` }
    const data: any = await res.json()
    if (data?.promptFeedback?.blockReason) return { sc: null, why: 'bị chặn' }
    const cand = data?.candidates?.[0]
    if (!cand || (cand.finishReason && cand.finishReason !== 'STOP')) return { sc: null, why: `finish ${cand?.finishReason} ${JSON.stringify((cand?.safetyRatings ?? []).filter((r: any) => r.probability !== 'NEGLIGIBLE').map((r: any) => `${r.category}:${r.probability}`))}` }
    const text = cand.content?.parts?.map((p: any) => p.text ?? '').join('') ?? ''
    const sc = { ...JSON.parse(text), tactic }
    for (const s of sc.steps ?? []) for (const c of s.choices ?? []) { delete c.to; if (typeof c.t === 'string') c.t = c.t.trim().replace(/\.$/, '') } // nút không có dấu chấm cuối, đều nhau  // luôn sang bước kế: mô hình hay đánh số bước lệch (đo trên production)
    const err = guard(sc, bankTexts())
    return err ? { sc: null, why: `${err} :: ${text.slice(0, 240)}` } : { sc }
  } catch (e: any) {
    return { sc: null, why: e?.name === 'AbortError' ? 'quá giờ' : 'lỗi' }
  } finally { clearTimeout(t) }
}

// Ánh xạ sang dạng câu rẽ nhánh có sẵn để dùng lại redact / callStep / QCall.
export function toItem(sc: PirateScenario): Item {
  return {
    id: 'pirate', kind: 'branch', chapter: 0, diff: 3, scam: true, intro: sc.intro, feedback: sc.sign,
    steps: sc.steps.map(s => ({ via: s.via, say: s.say, sender: sc.sender, channel: s.via === 'msg' ? 'Tin nhắn' : undefined, choices: s.choices })),
  } as any
}

// Nhóm thủ đoạn cho người không gửi kèm (hoặc gửi sai): tỉ lệ đúng làm mịn thấp nhất; người mới theo chương.
const CHAPTER_TACTIC: Record<number, number> = { 1: 2, 2: 5, 3: 6, 4: 4, 5: 5, 6: 3 }
export function pickTactic(sent: unknown, tac: Record<string, [number, number]> | undefined, lesson?: string) {
  const n = Number(sent)
  if (Number.isInteger(n) && n >= 1 && n <= 6) return n
  const rows = Object.entries(tac ?? {}).filter(([k, v]) => Number(k) >= 1 && Number(k) <= 6 && v[0] >= 3)
  if (rows.length) return Number(rows.sort((a, b) => (a[1][1] + 1) / (a[1][0] + 2) - (b[1][1] + 1) / (b[1][0] + 2))[0]![0])
  return CHAPTER_TACTIC[Number(lesson?.split('-')[0])] ?? 2
}
