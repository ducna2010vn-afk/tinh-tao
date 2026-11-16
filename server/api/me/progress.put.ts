// Lưu cài đặt và hồ sơ (tuổi, đồng ý nghiên cứu, chơi thong thả) vào khoá riêng prefs:<uid>.
// Tiến độ (KN, bài, chuỗi…) chỉ máy chủ ghi, qua /api/run; tách khoá nên đổi cài đặt không đè lên kết quả lượt vừa nộp.
const AGES = ['<13', '13-17', '18-59', '60+']
export default defineEventHandler(async event => {
  await rateLimit(event, 'progress', 300, 60_000)
  const u = await requireUser(event)
  const { settings, profile } = await readBody(event).catch(() => null) ?? {}
  const old = await getPrefs(u.uid), next = { ...old }
  if (settings && typeof settings === 'object' && !Array.isArray(settings) && JSON.stringify(settings).length < 2000) next.settings = settings
  if (profile && AGES.includes(profile.age)) next.profile = { age: profile.age, consent: !!profile.consent, slow: !!profile.slow, asked: !!profile.asked || !!old.profile?.asked } // asked: đã hỏi đồng ý nghiên cứu sau khi đăng nhập
  if (JSON.stringify(next) !== JSON.stringify(old)) await useStorage('data').setItem(`prefs:${u.uid}`, next)
  return { ok: true }
})
