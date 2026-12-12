import { randomBytes } from 'node:crypto'
export type HelpCase = { k: 'msg' | 'call'; c?: string; s?: string; m: string; x?: string; t: number }
export const HELP_DAYS = 30
const ABC = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const newHelpId = () => [...randomBytes(6)].map(b => ABC[b % ABC.length]).join('')
export const HELP_ID = /^[a-zA-Z2-9]{6}$/
export async function getHelp(id: string): Promise<HelpCase | null> {
  if (!HELP_ID.test(id)) return null
  const h = await useStorage('data').getItem<HelpCase>(`help:${id}`)
  return h && Date.now() - h.t < HELP_DAYS * 864e5 ? h : null
}
