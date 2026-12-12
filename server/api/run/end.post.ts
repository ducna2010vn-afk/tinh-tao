import { rewardCtx } from '../../../app/utils/lessons'
import { ADAPT_SIZE, endRun } from '../../../app/utils/reward'

export default defineEventHandler(async event => {
  localLimit(event, 'run-end', 240, 60_000)
  const b = await readBody(event).catch(() => null), now = Date.now()
  const run = await takeRun(b?.id)
  if (run) {
    const err = run.uid && (await sessionUid(event)) !== run.uid ? 403 : run.mode === 'ruong' && now - run.t0 < 10_000 ? 429 : 0
    if (err) { await saveRun(run); throw createError({ statusCode: err, message: err === 403 ? 'Không phải lượt của bạn' : 'Mở rương nhanh bất thường' }) }
  } else {
    const k = runKey(b?.id), done = k ? await useStorage('data').getItem(`done:${k}`) : null
    if (done) return done
    throw createError({ statusCode: 409, message: 'Lượt chơi không còn hiệu lực' })
  }
  const ev = Array.isArray(b?.events) && b.events.length ? () => saveEvents(event, b, run.uid).catch(() => 0) : async () => 0
  const spec = run.mode === 'ruong' ? null : run.mode === 'thich-ung' && run.items.length < ADAPT_SIZE ? [] : run.items.map(i => i.id)
  const input = { mode: run.mode, lesson: run.lesson, spec, answers: run.answers, win: run.mode === 'ruong' && !!b?.win, pirate: !!run.pirate?.won, from: run.redeem }
  const keep = async (result: { win: boolean; redeem?: number }) => {
    if (run.mode === 'ruong' || run.mode === 'sua-sai') return
    const items = redeemItems(run, result.win)
    if (!items.length) return
    await useStorage('data').setItem(`redeem:${run.id}`, { uid: run.uid, mode: run.mode, lesson: run.lesson, won: result.win, items } satisfies RedeemRec, { ttl: 3600 })
    result.redeem = items.length
  }
  if (!run.uid) {
    const p = guestProgress(b?.progress), who = typeof b?.player === 'string' ? b.player.slice(0, 20) : 'khach'
    const result = endRun(p, input, { ...rewardCtx(run.age, who, now), badges: () => [] })
    await keep(result)
    await useStorage('data').setItem(`done:runs:${run.id}`, { progress: p, result }, { ttl: 600 })
    return { progress: p, result, ev: await ev() }
  }
  const a = await loadAccount(run.uid)
  if (!a) throw createError({ statusCode: 409, message: 'Không tìm thấy tài khoản' })
  const u = a.u, p = progressOf(u)
  const result = endRun(p, input, rewardCtx(run.age, u.uid, now))
  u.progress = p
  await saveUser(u)
  await keep(result)
  await addXp(u.uid, shownName(u.name, a.prefs.settings?.shortName), p, now)
  return { progress: p, result, ev: await ev() }
})
