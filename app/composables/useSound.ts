// Âm thanh tổng hợp bằng Web Audio: không cần file, không vướng bản quyền.
let ctx: AudioContext | null = null

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', vol = 0.18) {
  const c = ctx!
  const o = c.createOscillator(), g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, c.currentTime + at)
  g.gain.setValueAtTime(0.0001, c.currentTime + at)
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + at + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + at)
  o.stop(c.currentTime + at + dur + 0.05)
}

const SOUNDS = {
  tap: () => tone(660, 0, 0.06, 'triangle', 0.08),
  correct: () => { tone(784, 0, 0.12, 'triangle'); tone(1175, 0.09, 0.22, 'triangle') },
  wrong: () => { tone(220, 0, 0.18, 'square', 0.07); tone(165, 0.12, 0.25, 'square', 0.07) },
  done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.16)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.15)),
  ring: () => { for (let i = 0; i < 4; i++) { tone(880, i * 0.18, 0.08, 'sine', 0.1); tone(988, i * 0.18 + 0.08, 0.08, 'sine', 0.1) } },
}

export function useSound() {
  const { state } = useStore()
  const play = (name: keyof typeof SOUNDS) => {
    if (!state.value.settings.sound) return
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    SOUNDS[name]()
  }
  // Đọc to bằng giọng tiếng Việt có sẵn trên máy (nếu có).
  const speak = (text: string, force = false) => {
    if ((!state.value.settings.speak && !force) || !('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'vi-VN'
    u.voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('vi')) ?? null
    u.rate = 0.95
    speechSynthesis.speak(u)
  }
  return { play, speak }
}
