export default defineEventHandler(async event => { await (await adminSession(event)).clear(); return { ok: true } })
