// Vẹt mũm mĩm 2D phẳng: ghép từ bộ phận, dựng tư thế bằng tham số.
// node scripts/parrot.mjs → ../thiet-ke/vet-tu-the.svg (bảng tư thế để duyệt)
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const C = {
  red: '#ef4444', redDark: '#d12f3a', wing: '#c81d32', teal: '#2a9d8f', tealDark: '#21867a',
  belly: '#ffd3a5', cheek: '#ff9f9f', beak: '#ffb703', beakDark: '#fb8500', mouth: '#7a1f2b', tongue: '#ff7b8a',
  eye: '#ffffff', pupil: '#22303a', brow: '#9b1c27', feet: '#ffb703', shadow: '#0b3b40',
}
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`
const rot = (deg, x, y) => `rotate(${deg} ${x} ${y})`

// ---- bộ phận (khung 200×300, tâm thân x=100) ----
const tail = (dx = 0) => `<g transform="translate(${dx} 0)">${P('M88 232 C82 246 85 258 92 263 C96 254 98 244 98 232 Z', C.teal)}${P('M102 232 C106 246 104 258 98 263 C110 258 114 246 110 232 Z', C.redDark)}</g>`
const wingShape = side => side === 'L'
  ? P('M44 156 C26 172 25 208 40 230 C56 224 64 202 62 176 Z', C.wing) + P('M31 204 C32 218 35 225 40 230 C50 226 56 218 58 208 C48 210 38 209 31 204 Z', C.teal)
  : P('M156 156 C174 172 175 208 160 230 C144 224 136 202 138 176 Z', C.wing) + P('M169 204 C168 218 165 225 160 230 C150 226 144 218 142 208 C152 210 162 209 169 204 Z', C.teal)
// góc dương = giơ cánh lên (tính sẵn chiều cho từng bên)
const wing = (side, up = 0, dx = 0, scale = 1) => {
  const [px, py] = side === 'L' ? [46, 170] : [154, 170]
  const deg = side === 'L' ? up : -up
  return `<g transform="translate(${dx} 0) ${rot(deg, px, py)} translate(${px} ${py}) scale(${scale} 1) translate(${-px} ${-py})">${wingShape(side)}</g>`
}
const crest = (lean = 0, dx = 0) => `<g transform="translate(${dx} 0) ${rot(lean, 100, 96)}">${P('M84 96 C76 82 78 68 88 62 C92 74 96 86 96 96 Z', C.redDark)}${P('M94 94 C90 72 98 56 114 52 C124 50 130 58 124 64 C118 68 112 64 114 60 C106 66 104 80 106 94 Z', C.red)}${P('M106 96 C112 84 122 78 132 80 C128 90 120 96 112 100 Z', C.redDark)}</g>`
const body = (sx = 1) => `<g transform="translate(100 0) scale(${sx} 1) translate(-100 0)">${P('M100 90 C140 90 164 120 164 162 L164 196 C164 236 138 258 100 258 C62 258 36 236 36 196 L36 162 C36 120 60 90 100 90 Z', C.red)}${P('M36 190 L36 196 C36 236 62 258 100 258 C138 258 164 236 164 196 L164 190 C156 224 132 240 100 240 C68 240 44 224 36 190 Z', C.redDark)}</g>`
const belly = (dx = 0) => `<ellipse cx="${100 + dx}" cy="210" rx="${40 - Math.abs(dx) / 3}" ry="34" fill="${C.belly}"/>`
const feet = (dx = 0) => `<rect x="${70 + dx}" y="252" width="24" height="10" rx="5" fill="${C.feet}"/><rect x="${106 + dx}" y="252" width="24" height="10" rx="5" fill="${C.feet}"/>`
// mắt: kiểu open | happy (^^) | closed | wide; look = [dx, dy] của con ngươi; r = bán kính tròng trắng
function eye(cx, cy, { kind = 'open', look = [2, 2], r = 17, sx = 1 } = {}) {
  const t = `translate(${cx} ${cy}) scale(${sx} 1)`
  if (kind === 'happy') return `<g transform="${t}"><path d="M-12 4 Q0 -10 12 4" stroke="${C.pupil}" stroke-width="5.5" fill="none" stroke-linecap="round"/></g>`
  if (kind === 'closed') return `<g transform="${t}"><path d="M-12 0 Q0 8 12 0" stroke="${C.pupil}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`
  const pr = kind === 'wide' ? 6.5 : 9
  return `<g transform="${t}"><circle r="${kind === 'wide' ? r + 2 : r}" fill="${C.eye}"/><circle cx="${look[0]}" cy="${look[1]}" r="${pr}" fill="${C.pupil}"/><circle cx="${look[0] + 3}" cy="${look[1] - 4}" r="3.5" fill="#fff"/></g>`
}
// mày: mood normal | sad | up (ngạc nhiên) | determined
function brows(lx, rx, y, mood = 'normal') {
  const a = { normal: [-6, 6], sad: [14, -14], up: [-10, 10], determined: [12, -12] }[mood]
  const dy = mood === 'up' ? -8 : mood === 'sad' ? 2 : 0
  const br = (x, deg) => `<path d="M${x - 13} ${y + dy} q13 -9 26 0" stroke="${C.brow}" stroke-width="5" fill="none" stroke-linecap="round" transform="${rot(deg, x, y + dy)}"/>`
  return br(lx, a[0]) + br(rx, a[1])
}
// mỏ chính diện: open = há miệng
function beak(dx = 0, open = false, y = 146) {
  const up = `<path d="M${100 + dx} ${y} C${110 + dx} ${y} ${116 + dx} ${y + 8} ${116 + dx} ${y + 18} C${116 + dx} ${y + 30} ${108 + dx} ${y + 40} ${100 + dx} ${y + 48} C${92 + dx} ${y + 40} ${84 + dx} ${y + 30} ${84 + dx} ${y + 18} C${84 + dx} ${y + 8} ${90 + dx} ${y} ${100 + dx} ${y} Z" fill="${C.beak}"/><path d="M${92 + dx} ${y + 10} q8 -5 16 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`
  if (!open) return `<ellipse cx="${100 + dx}" cy="${y + 26}" rx="10" ry="9" fill="${C.beakDark}"/>` + up
  return `<path d="M${86 + dx} ${y + 34} Q${100 + dx} ${y + 70} ${114 + dx} ${y + 34} Z" fill="${C.beakDark}"/><path d="M${89 + dx} ${y + 36} Q${100 + dx} ${y + 62} ${111 + dx} ${y + 36} Z" fill="${C.mouth}"/><ellipse cx="${100 + dx}" cy="${y + 50}" rx="6" ry="4" fill="${C.tongue}"/>` + up
}
const cheeks = (dx = 0, far = 1) => `<ellipse cx="${62 + dx}" cy="160" rx="${11 * (dx > 0 ? far : 1)}" ry="7" fill="${C.cheek}"/><ellipse cx="${138 + dx}" cy="160" rx="${11 * (dx < 0 ? far : 1)}" ry="7" fill="${C.cheek}"/>`
const shadow = (rx = 48) => `<ellipse cx="100" cy="266" rx="${rx}" ry="7" fill="${C.shadow}" opacity="0.12"/>`

// ---- dựng tư thế chính diện / 3/4 ----
export function parrot(o = {}) {
  const { turn = 0, wingL = 0, wingR = 0, eyes = 'open', look, browMood = 'normal', open = false, lift = 0, squash = 1, tilt = 0 } = o
  // turn: -1 (quay sang trái người xem) … 0 … 1; các bộ phận mặt trượt theo hướng quay, mắt phía xa hẹp lại
  const fx = turn * 16, far = 1 - Math.abs(turn) * 0.25
  const lk = look ?? [2 + turn * 5, 2]
  const eL = eye(78 + fx * 1.2, 138, { kind: eyes, look: lk, sx: turn > 0 ? far : 1 })
  const eR = eye(122 + fx * 0.8, 138, { kind: eyes, look: lk, sx: turn < 0 ? far : 1 })
  const backWing = turn < 0 ? wing('L', wingL, 8, 0.8) : turn > 0 ? wing('R', wingR, -8, 0.8) : ''
  const frontWings = turn < 0 ? wing('R', wingR, 4) : turn > 0 ? wing('L', wingL, -4) : wing('L', wingL) + wing('R', wingR)
  return `<g transform="translate(0 ${-lift}) ${rot(tilt, 100, 258)} translate(100 258) scale(${2 - squash} ${squash}) translate(-100 -258)">
    ${tail(-turn * 10)}${backWing}${crest(turn * 10, fx * 0.5)}${body()}${belly(fx * 0.5)}${frontWings}
    ${cheeks(fx, far)}${eL}${eR}${brows(78 + fx * 1.2, 122 + fx * 0.8, 112, browMood)}${beak(fx * 1.1, open)}${feet(fx * 0.3)}</g>`
}
// ---- nhìn nghiêng (quay phải) ----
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

// ---- bảng tư thế ----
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
