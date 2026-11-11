// Đăng xuất: xoá phiên.
import { userSession } from '../../utils/users'
export default defineEventHandler(async event => {
  await (await userSession(event)).clear()
  return { ok: true }
})
