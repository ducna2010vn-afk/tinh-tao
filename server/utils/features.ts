import { inExperiment } from './pirate-guard.ts'

export const FLAGS = ['cai', 'phim', 'nhi', 'src', 'gopy', 'en'] as const
export type Flag = typeof FLAGS[number]
export type Features = Record<Flag, boolean>

export const flagsOn = (raw: string = String(useRuntimeConfig().features ?? '')): Flag[] =>
  raw.split(',').map(s => s.trim()).filter((s): s is Flag => (FLAGS as readonly string[]).includes(s))

export function featuresFor(ts: Parameters<typeof inExperiment>[0], on: readonly string[] = flagsOn()): Features {
  const exp = inExperiment(ts)
  return Object.fromEntries(FLAGS.map(f => [f, !exp && on.includes(f)])) as Features
}

export const switchOn = (v: unknown) => v === true || v === 1 || v === '1' || v === 'true'
