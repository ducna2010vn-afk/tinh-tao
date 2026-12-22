import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const C = {
  red: '#ff4d42', redDark: '#d6322a', wing: '#d6322a', blue: '#2b7fff', yellow: '#ffc21a',
  belly: '#ffd86b', scallop: '#f2b52c', cheek: '#ff9a92', patch: '#fff7ec', beak: '#ffb20f', beakDark: '#e07f00', mouth: '#7a1f2b', tongue: '#ff7b8a',
  pupil: '#22303a', brow: '#9e1c16', feet: '#ff9226', shadow: '#0b3b40', tear: '#6bb8ff',
}
export const D = {
  tailB: 'M126 226 C146 236 168 246 190 244 C186 258 158 268 128 254 Z', tailR: 'M120 236 C138 250 154 260 174 262 C164 272 136 272 116 256 Z',
  crest1: 'M94 98 C72 94 62 78 68 62 C86 64 99 80 100 98 Z', crest2: 'M88 98 C82 74 91 54 109 46 C122 60 121 82 112 98 Z', crest3: 'M103 98 C106 82 118 71 136 71 C137 86 126 98 111 101 Z',
  torso: 'M100 86 C146 86 168 120 168 162 L168 198 C168 238 140 260 100 260 C60 260 32 238 32 198 L32 162 C32 120 54 86 100 86 Z',
  shade: 'M32 190 L32 198 C32 238 60 260 100 260 C140 260 168 238 168 198 L168 190 C161 226 134 246 100 246 C66 246 39 226 32 190 Z',
  scallops: 'M80 204 Q86 212 92 204 M108 204 Q114 212 120 204 M94 220 Q100 228 106 220',
  beak: 'M100 143 C114 143 121 151 121 163 C121 177 110 187 100 194 C90 187 79 177 79 163 C79 151 86 143 100 143 Z',
  shine: 'M90 154 Q96 149 103 151',
  wing: { L: ['M46 150 C20 163 12 206 30 242 C54 234 68 204 66 172 Z', 'M46 150 C25 160 16 188 19 212 C34 220 52 216 61 204 C66 193 67 182 66 172 Z', 'M46 150 C30 158 20 174 18 193 C34 202 53 199 64 188 C66 182 66 177 66 172 Z'] },
}
D.wing.R = D.wing.L.map(d => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${200 - x} ${y}`))
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`
const rot = (deg, x, y) => `rotate(${deg} ${x} ${y})`

const tail = (dx = 0) => `<g transform="translate(${dx} 0)">${P(D.tailB, C.blue)}${P(D.tailR, C.redDark)}</g>`
const wingShape = side => D.wing[side].map((d, i) => P(d, [C.blue, C.yellow, C.wing][i])).join('')
const wing = (side, up = 0, dx = 0, scale = 1) => {
  const [px, py] = side === 'L' ? [46, 170] : [154, 170]
  const deg = side === 'L' ? up : -up
  return `<g transform="translate(${dx} 0) ${rot(deg, px, py)} translate(${px} ${py}) scale(${scale} 1) translate(${-px} ${-py})">${wingShape(side)}</g>`
}
const crest = (lean = 0, dx = 0) => `<g transform="translate(${dx} 0) ${rot(lean, 100, 96)}">${P(D.crest1, C.blue)}${P(D.crest3, C.yellow)}${P(D.crest2, C.red)}</g>`
const body = () => P(D.torso, C.red) + P(D.shade, C.redDark)
const belly = (dx = 0) => `<g transform="translate(${dx} 0)"><ellipse cx="100" cy="212" rx="${42 - Math.abs(dx) / 3}" ry="33" fill="${C.belly}"/><path d="${D.scallops}" stroke="${C.scallop}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`
const feet = (dx = 0) => `<rect x="${66 + dx}" y="253" width="28" height="13" rx="6.5" fill="${C.feet}"/><rect x="${106 + dx}" y="253" width="28" height="13" rx="6.5" fill="${C.feet}"/>`
function eye(cx, cy, { kind = 'open', look = [2, 2], r = 24, sx = 1 } = {}) {
  const t = `translate(${cx} ${cy}) scale(${sx} 1)`, patch = `<circle r="${kind === 'wide' ? r + 2 : r}" fill="${C.patch}"/>`
  if (kind === 'happy') return `<g transform="${t}">${patch}<path d="M-13 6 Q0 -12 13 6" stroke="${C.pupil}" stroke-width="7" fill="none" stroke-linecap="round"/></g>`
  if (kind === 'closed') return `<g transform="${t}">${patch}<path d="M-13 0 Q0 10 13 0" stroke="${C.pupil}" stroke-width="6.5" fill="none" stroke-linecap="round"/></g>`
  return `<g transform="${t}">${patch}<circle cx="${look[0]}" cy="${look[1]}" r="${kind === 'wide' ? 9 : 13}" fill="${C.pupil}"/><circle cx="${look[0] + 4}" cy="${look[1] - 5}" r="4.5" fill="#fff"/></g>`
}
function brows(lx, rx, y, mood = 'normal') {
  const a = { normal: [-6, 6], sad: [-16, 16], up: [-10, 10], determined: [12, -12] }[mood]
  const dy = mood === 'up' ? -8 : mood === 'sad' ? 2 : 0
  const br = (x, deg) => `<path d="M${x - 12} ${y + dy} q12 -8 24 0" stroke="${C.brow}" stroke-width="7" fill="none" stroke-linecap="round" transform="${rot(deg, x, y + dy)}"/>`
  return br(lx, a[0]) + br(rx, a[1])
}
function beak(dx = 0, open = false) {
  const g = x => `<g transform="translate(${dx} 0)">${x}</g>`
  const up = P(D.beak, C.beak) + `<path d="${D.shine}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.85"/>`
  if (!open) return g(`<ellipse cx="100" cy="176" rx="13" ry="12" fill="${C.beakDark}"/>` + up)
  return g(`${P('M80 176 Q100 238 120 176 Z', C.beakDark)}${P('M85 180 Q100 227 115 180 Z', C.mouth)}<ellipse cx="100" cy="200" rx="7.5" ry="4" fill="${C.tongue}"/>` + up)
}
const cheeks = (dx = 0, far = 1) => `<ellipse cx="${52 + dx}" cy="170" rx="${10 * (dx > 0 ? far : 1)}" ry="7" fill="${C.cheek}"/><ellipse cx="${148 + dx}" cy="170" rx="${10 * (dx < 0 ? far : 1)}" ry="7" fill="${C.cheek}"/>`
const shadow = (rx = 48) => `<ellipse cx="100" cy="266" rx="${rx}" ry="7" fill="${C.shadow}" opacity="0.12"/>`

export function parrot(o = {}) {
  const { turn = 0, wingL = 0, wingR = 0, eyes = 'open', look, browMood = 'normal', open = false, lift = 0, squash = 1, tilt = 0 } = o
  const fx = turn * 16, far = 1 - Math.abs(turn) * 0.25
  const lk = look ?? [2 + turn * 5, 2]
  const eL = eye(76 + fx * 1.2, 138, { kind: eyes, look: lk, sx: turn > 0 ? far : 1 })
  const eR = eye(124 + fx * 0.8, 138, { kind: eyes, look: lk, sx: turn < 0 ? far : 1 })
  const backWing = turn < 0 ? wing('L', wingL, 8, 0.8) : turn > 0 ? wing('R', wingR, -8, 0.8) : ''
  const frontWings = turn < 0 ? wing('R', wingR, 4) : turn > 0 ? wing('L', wingL, -4) : wing('L', wingL) + wing('R', wingR)
  return `<g transform="translate(0 ${-lift}) ${rot(tilt, 100, 258)} translate(100 258) scale(${2 - squash} ${squash}) translate(-100 -258)">
    ${tail(-turn * 10)}${backWing}${crest(turn * 10, fx * 0.5)}${body()}${belly(fx * 0.5)}${frontWings}
    ${cheeks(fx, far)}${eL}${eR}${brows(74 + fx * 1.2, 126 + fx * 0.8, 107, browMood)}${beak(fx * 1.1, open)}${feet(fx * 0.3)}</g>`
}
export function profile({ wingUp = 0, open = false } = {}) {
  return `${P('M70 226 C52 238 44 254 46 264 C58 258 70 248 78 236 Z', C.teal)}${P('M76 230 C62 244 58 258 62 266 C72 258 82 246 86 236 Z', C.redDark)}
    <g transform="${rot(-12, 100, 96)}">${P('M74 100 C62 88 58 74 64 64 C72 74 80 86 84 98 Z', C.redDark)}${P('M84 96 C76 74 82 56 98 50 C108 48 114 56 108 62 C102 66 96 62 98 58 C90 64 90 80 94 94 Z', C.red)}</g>
    ${P('M104 90 C144 90 162 122 162 162 L160 198 C158 238 132 258 98 258 C64 258 42 236 42 198 L44 160 C46 118 66 90 104 90 Z', C.red)}
    ${P('M42 190 L42 198 C42 236 64 258 98 258 C132 258 158 238 160 198 L160 190 C152 224 128 240 98 240 C70 240 50 224 42 190 Z', C.redDark)}
    <ellipse cx="118" cy="212" rx="30" ry="32" fill="${C.belly}"/>
    <ellipse cx="146" cy="160" rx="9" ry="6" fill="${C.cheek}"/>
    ${eye(128, 134, { look: [4, 2], r: 16 })}
    <path d="M114 106 q14 -8 26 0" stroke="${C.brow}" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${open ? `<path d="M150 158 C162 162 170 172 166 182 C158 180 150 172 148 164 Z" fill="${C.beakDark}"/>` : `<path d="M150 160 C160 164 164 170 162 176 C156 176 150 170 148 164 Z" fill="${C.beakDark}"/>`}
    <path d="M144 134 C158 132 174 140 178 156 C180 166 176 176 170 180 C170 170 164 162 152 162 C146 162 142 150 144 134 Z" fill="${C.beak}"/>
    <g transform="${rot(-wingUp, 92, 160)}">${P('M92 156 C68 160 56 190 66 222 C84 220 104 200 108 176 Z', C.wing)}${P('M60 206 C62 216 64 220 66 222 C78 220 88 212 94 204 C82 208 70 208 60 206 Z', C.teal)}</g>
    <rect x="82" y="252" width="26" height="10" rx="5" fill="${C.feet}"/>`
}
const peek = () => `<clipPath id="pk"><rect x="-40" y="0" width="280" height="236"/></clipPath><g clip-path="url(#pk)"><g transform="translate(0 66)">${parrot({ wingR: 100, eyes: 'happy', open: true, tilt: -8 })}</g></g>
  <rect x="4" y="232" width="192" height="40" rx="14" fill="#e8f6fb" stroke="#bfe3ef" stroke-width="3"/><text x="100" y="258" text-anchor="middle" font-size="15" font-weight="800" fill="#0b3b55">Giỏi lắm!</text>`

const POSES = [
  ['Đứng nghỉ', 'thở, chớp mắt, đảo mắt', parrot()],
  ['Vẫy cánh chào', 'xuất hiện / chào đầu bài', parrot({ wingR: 115, eyes: 'happy', open: true, tilt: 4 })],
  ['Cổ vũ', 'đúng liên tiếp, xong bài', parrot({ wingL: 105, wingR: 105, eyes: 'happy', open: true, lift: 14 })],
  ['Quay trái ¾', 'nhìn về câu hỏi bên trái', parrot({ turn: -1, wingL: 10 })],
  ['Quay phải ¾', 'nhìn nút Tiếp tục', parrot({ turn: 1, wingR: 25, look: [7, 0] })],
  ['Nghiêng', 'đi bộ / bay ra vào màn hình', profile({ wingUp: 40, open: false })],
  ['Ngạc nhiên', 'phát hiện dấu hiệu lừa', parrot({ eyes: 'wide', browMood: 'up', open: true, wingL: 40, wingR: 40, look: [0, 0] })],
  ['Suy nghĩ', 'chờ trả lời, gợi ý', parrot({ turn: -0.5, wingR: -100, look: [4, -7], browMood: 'up' })],
  ['Buồn', 'trả lời sai, hết tim', parrot({ eyes: 'open', look: [0, 6], browMood: 'sad', wingL: -8, wingR: -8, squash: 0.95 }) + `<path d="M66 152 q-5 9 0 13 q5 -4 0 -13z" fill="#7cc8f0"/>`],
  ['Kiên quyết', 'ải trùm, cảnh báo', parrot({ browMood: 'determined', wingL: 25, wingR: 25, look: [0, 2] })],
  ['Ló ra', 'hiện từ mép thẻ khi động viên', peek()],
  ['Ngủ gật', 'lâu không chơi, nhắc chuỗi ngày', parrot({ eyes: 'closed', squash: 0.97, tilt: -6 }) + `<text x="140" y="92" font-size="22" font-weight="900" fill="#8aa4b4">z</text><text x="156" y="72" font-size="16" font-weight="900" fill="#8aa4b4">z</text>`],
]
if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const W = 220, H = 380, cols = 4
  const cells = POSES.map(([t, d, svg], i) => {
    const x = (i % cols) * W, y = 70 + Math.floor(i / cols) * H
    return `<g transform="translate(${x} ${y})"><rect x="8" y="0" width="${W - 16}" height="${H - 16}" rx="22" fill="#fff" stroke="#d7e3e8" stroke-width="2"/>
      <g transform="translate(10 6)">${svg.includes('cy="266"') ? '' : shadow()}${svg}</g>
      <text x="${W / 2}" y="${H - 64}" text-anchor="middle" font-size="18" font-weight="900" fill="#0b3b55">${t}</text>
      <text x="${W / 2}" y="${H - 40}" text-anchor="middle" font-size="13" fill="#4a6a7a">${d}</text></g>`
  }).join('\n')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * cols} ${70 + H * 3 + 10}" font-family="Nunito, Arial, sans-serif">
  <rect width="100%" height="100%" fill="#f3fbfe"/>
  <text x="${W * cols / 2}" y="44" text-anchor="middle" font-size="26" font-weight="900" fill="#0b3b55">Vẹt mũm mĩm — các tư thế và biểu cảm</text>
  ${cells}</svg>`
  writeFileSync(new URL('../../thiet-ke/vet-tu-the.svg', import.meta.url), svg)
  console.log('đã ghi thiet-ke/vet-tu-the.svg')
}
