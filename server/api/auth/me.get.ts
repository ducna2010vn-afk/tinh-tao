// Tài khoản hiện tại theo phiên, hoặc null nếu chưa đăng nhập.
import { publicUser, sessionUser } from '../../utils/users'
export default defineEventHandler(async event => {
  localLimit(event, 'me', 120, 60_000)
  const u = await sessionUser(event)
  return { user: u ? publicUser(u) : null }
})
