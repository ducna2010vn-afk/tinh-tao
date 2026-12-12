import { totalLessons } from '../../app/utils/course'
import { allItems } from '../../app/utils/lessons'
import { computeBadges } from '../../app/utils/badges'
import { freshProgress } from '../../app/utils/reward'
export default defineEventHandler(async event => {
  localLimit(event, 'badges', 120, 60_000)
  const a = await sessionAccount(event)
  const p = a ? progressOf(a.u) : freshProgress(), age = a?.prefs.profile?.age
  if (a) ensureCourse(p, inExperiment(a.ts) ? 1 : 2)
  return computeBadges({ ...p, age, bank: allItems(), totalLessons: totalLessons(p.cv) })
})
