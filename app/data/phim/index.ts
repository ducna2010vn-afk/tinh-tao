import type { Film } from '../../utils/film.ts'
import c1 from './c1.json' with { type: 'json' }
import c2 from './c2.json' with { type: 'json' }
import c3 from './c3.json' with { type: 'json' }
import c4 from './c4.json' with { type: 'json' }
import c5 from './c5.json' with { type: 'json' }
import c6 from './c6.json' with { type: 'json' }
export const FILMS: Record<string, Film> = Object.fromEntries([c1, c2, c3, c4, c5, c6].map(f => [f.id, f as Film]))
