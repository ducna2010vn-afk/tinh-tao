import { curLang, hasVi, trAsync } from './useT'
let ctx: AudioContext | null = null
let gen = 0, cutAt = -1e9
export function hushSpeech() {
  gen++
  if (!('speechSynthesis' in window)) return
  if (speechSynthesis.speaking || speechSynthesis.pending) cutAt = performance.now()
  speechSynthesis.cancel()
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', vol = 0.18, to?: number) {
  const c = ctx!, t = c.currentTime + at
  const o = c.createOscillator(), g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}
function noise(at: number, dur: number, vol: number, from: number, to: number) {
  const c = ctx!, t = c.currentTime + at
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  src.buffer = buf
  f.type = 'bandpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.value = vol
  src.connect(f).connect(g).connect(c.destination)
  src.start(t)
}
const bell = (f: number, at: number, vol = 0.14) => { tone(f, at, 0.5, 'sine', vol); tone(f * 2, at, 0.25, 'sine', vol * 0.35); tone(f * 3.01, at, 0.12, 'triangle', vol * 0.12) }

const SOUNDS = {
  tap: () => tone(520, 0, 0.07, 'sine', 0.09, 380),
  pop: () => { tone(300, 0, 0.09, 'sine', 0.16, 900); tone(1200, 0.05, 0.06, 'triangle', 0.05) },
  correct: () => { bell(1046, 0); bell(1568, 0.1) },
  wrong: () => { tone(310, 0, 0.32, 'square', 0.06, 160); tone(155, 0.02, 0.32, 'sine', 0.14, 90) },
  combo: () => [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * 0.06, 0.08)),
  done: () => { [523, 659, 784].forEach((f, i) => bell(f, i * 0.12, 0.13)); bell(1047, 0.38, 0.16); bell(1319, 0.38, 0.1) },
  lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.18, 0.34, 'triangle', 0.13, f * 0.97)),
  ring: () => { for (let i = 0; i < 4; i++) { tone(880, i * 0.18, 0.08, 'sine', 0.1); tone(988, i * 0.18 + 0.08, 0.08, 'sine', 0.1) } },
  chirp: () => { tone(1250, 0, 0.07, 'triangle', 0.12, 1900); tone(1500, 0.09, 0.06, 'triangle', 0.1, 2300); tone(1350, 0.17, 0.09, 'triangle', 0.11, 1700) },
  coin: () => { bell(1976, 0, 0.1); bell(2637, 0.08, 0.1) },
  shatter: () => { noise(0, 0.6, 0.5, 6000, 1500); [3520, 4186, 2960, 3951, 4699].forEach((f, i) => tone(f, 0.05 + i * 0.06 + Math.random() * 0.04, 0.18, 'triangle', 0.05)) },
  crack: () => { tone(85, 0, 0.22, 'sine', 0.4, 38); noise(0, 0.09, 0.4, 5200, 2200) },
  engine: () => { tone(55, 0, 1.1, 'sawtooth', 0.05, 38); tone(110, 0, 1.1, 'square', 0.015, 70); noise(0, 1.0, 0.12, 180, 90) },
  rev: () => { tone(60, 0, 0.9, 'sawtooth', 0.06, 150); tone(120, 0.05, 0.8, 'square', 0.02, 260); noise(0, 0.9, 0.16, 200, 900) },
  horn: () => { tone(392, 0, 0.32, 'square', 0.05); tone(494, 0, 0.32, 'square', 0.04); tone(392, 0.38, 0.22, 'square', 0.05); tone(494, 0.38, 0.22, 'square', 0.04) },
  gate: () => { noise(0, 0.12, 0.25, 3000, 1500); tone(900, 0, 0.06, 'triangle', 0.06, 600) },
  fire: () => { noise(0, 0.9, 0.35, 300, 2400); [523, 784, 1047].forEach((f, i) => bell(f, 0.3 + i * 0.1, 0.1)) },
}

export function useSound() {
  const { state } = useStore()
  const play = (name: keyof typeof SOUNDS) => {
    if (!state.value.settings.sound) return
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    SOUNDS[name]()
  }
  const speak = (text: string, force = false, lang: 'vi' | 'en' = curLang.value, rate = 0.95, onWord?: (char: number) => void) => new Promise<void>(async done => {
    if ((!state.value.settings.speak && !force) || !('speechSynthesis' in window) || !text.trim()) return done()
    hushSpeech()
    const g = gen
    const src = text
    if (lang === 'en' && hasVi(text)) text = await trAsync(text)
    const wait = 80 - (performance.now() - cutAt)
    if (wait > 0) await new Promise(r => setTimeout(r, wait))
    if (g !== gen) return done()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'en' ? 'en-US' : 'vi-VN'
    u.voice = speechSynthesis.getVoices().find(v => v.lang.startsWith(lang)) ?? null
    u.rate = rate
    u.onend = () => done()
    u.onerror = () => done()
    if (onWord && text === src) u.onboundary = e => { if (e.name !== 'sentence') onWord(e.charIndex) }
    speechSynthesis.speak(u)
  })
  return { play, speak }
}
