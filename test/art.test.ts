import { test } from 'node:test'
import assert from 'node:assert'
import { existsSync } from 'node:fs'
import { CHALLENGES, freshProgress, MILESTONES, QUESTS, TITLES } from '../app/utils/reward.ts'
import { computeBadges } from '../app/utils/badges.ts'

const co = (...ten: string[]) => assert.deepEqual(ten.filter(t => !existsSync(new URL(`../public/art/${t}.webp`, import.meta.url))), [])

test('thêm nhiệm vụ, thử thách, huy hiệu, danh hiệu thì phải có ảnh đi kèm', () => {
  co(...QUESTS.map(q => `icon/nv-${q.id}`), ...['thich-ung', ...CHALLENGES].map(c => `icon/tt-${c}`), ...[2, 3, 4, 5, 6].map(t => `icon/td-${t}`))
  co(...computeBadges({ ...freshProgress(), bank: [] }).map(b => `hieu/${b.id}`), ...MILESTONES.map(m => `hieu/lv${m}`))
  co(...TITLES.flatMap((_, i) => [`thuong/huy-${i + 1}`, `thuong/bang-${i + 1}`]), ...Array.from({ length: 10 }, (_, i) => `so/${i}`))
  co(...['be', 'teen', 'nguoi-lon', 'ba'].map(w => `tuoi/${w}`))
})
