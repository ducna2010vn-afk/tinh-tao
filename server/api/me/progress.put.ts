export default defineEventHandler(async event => {
  localLimit(event, 'progress', 300, 60_000)
  const u = await requireUser(event)
  const { settings, profile } = await readBody(event).catch(() => null) ?? {}
  const old = await getPrefs(u.uid), next = { ...old }
  if (settings && typeof settings === 'object' && !Array.isArray(settings) && JSON.stringify(settings).length < 2000) next.settings = settings
  if (profile && AGES.includes(profile.age)) next.profile = { age: profile.age, consent: !!profile.consent, slow: !!profile.slow, asked: !!profile.asked || !!old.profile?.asked }
  if (JSON.stringify(next) !== JSON.stringify(old)) await useStorage('data').setItem(`prefs:${u.uid}`, next)
  if (next.settings?.shortName !== old.settings?.shortName) await setRankName(u.uid, shownName(u.name, next.settings?.shortName))
  return { ok: true }
})
