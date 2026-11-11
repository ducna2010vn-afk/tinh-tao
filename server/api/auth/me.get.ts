// Tài khoản hiện tại theo phiên, hoặc null nếu chưa đăng nhập.
import { getUser, publicUser, userSession } from '../../utils/users'
export default defineEventHandler(async event => {
  const s = await userSession(event)
  const u = s.data.uid ? await getUser(s.data.uid) : null
  return { user: u ? publicUser(u) : null }
})
