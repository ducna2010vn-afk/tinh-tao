export default defineEventHandler(async event => {
  await rateLimit(event, 'login', 150, 10 * 60_000)
  const { ident, password } = await readBody(event).catch(() => null) ?? {}
  const raw = String(ident ?? '').slice(0, 254), email = raw.includes('@') ? normalizeEmail(raw) : null
  const key = email ? '' : loginKey(raw)
  await rateLimit(event, 'login|' + (email ?? key), 5, 5 * 60_000, 'Sai quá nhiều lần, thử lại sau 5 phút')
  const pw = String(password ?? '')
  let uid: string | null = email ? emailUid(email) : null
  if (!email && key && (await ensureNameIndex())) uid = await uidByName(key)
  if (uid === '!') throw createError({ statusCode: 401, message: 'Tên này trùng với tài khoản khác, đăng nhập bằng email nhé' })
  const a = uid && pw.length <= 128 ? await loadAccount(uid) : null
  const ok = await verifyPassword(pw.slice(0, 128), a?.u.pass ?? DUMMY_HASH)
  if (!a || !ok) throw createError({ statusCode: 401, message: 'Sai tên, email hoặc mật khẩu' })
  await (await userSession(event)).update({ uid: a.u.uid, v: a.u.sv ?? 0 })
  return accountPayload(a)
})
