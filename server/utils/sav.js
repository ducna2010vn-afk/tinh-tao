const enc = new TextEncoder()
const MEASURE = { nominal: 1, ordinal: 2, scale: 3 }

export function writeSav(vars, rows, fileLabel = '') {
  const parts = []
  const i32 = v => { const b = Buffer.alloc(4); b.writeInt32LE(v); parts.push(b) }
  const f64 = v => { const b = Buffer.alloc(8); b.writeDoubleLE(v); parts.push(b) }
  const raw = b => parts.push(Buffer.from(b))
  const fixed = (s, n) => { const b = Buffer.alloc(n, 0x20); const src = utf8Cut(s, n); src.copy(b); return b }

  const SYSMIS = -Number.MAX_VALUE
  const used = new Set()
  const meta = vars.map((v, k) => {
    const name = String(v.name).replace(/[^A-Za-z0-9_.@#$]/g, '_').replace(/^[^A-Za-z@]/, 'V')
    let short = name.slice(0, 8).toUpperCase()
    for (let n = 1; used.has(short); n++) short = (name.slice(0, 8 - String(n).length) + n).toUpperCase()
    used.add(short)
    const width = v.type === 'str' ? Math.min(255, Math.max(1, v.width ?? 8)) : 0
    return { ...v, name, short, width, slots: v.type === 'str' ? Math.ceil(width / 8) : 1, idx: 0, k }
  })
  let slot = 1
  for (const m of meta) { m.idx = slot; slot += m.slots }
  const caseSize = slot - 1

  raw(fixed('$FL2', 4)); raw(fixed('@(#) SPSS DATA FILE CyberSafe export', 60))
  i32(2); i32(caseSize); i32(0); i32(0); i32(rows.length); f64(100)
  const now = new Date(), MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], p2 = n => String(n).padStart(2, '0')
  raw(fixed(`${p2(now.getDate())} ${MON[now.getMonth()]} ${p2(now.getFullYear() % 100)}`, 9)); raw(fixed(`${p2(now.getHours())}:${p2(now.getMinutes())}:${p2(now.getSeconds())}`, 8))
  raw(fixed(fileLabel, 64)); raw(Buffer.alloc(3))

  for (const m of meta) {
    const fmt = m.type === 'str' ? (1 << 16) | (m.width << 8) : (5 << 16) | (Math.min(40, m.displayWidth ?? 8) << 8) | (m.decimals ?? 0)
    const label = m.label ? utf8Cut(m.label, 255) : null
    i32(2); i32(m.width); i32(label ? 1 : 0); i32(0); i32(fmt); i32(fmt); raw(fixed(m.short, 8))
    if (label) { i32(label.length); const pad = Buffer.alloc(Math.ceil(label.length / 4) * 4); label.copy(pad); raw(pad) }
    for (let c = 1; c < m.slots; c++) { i32(2); i32(-1); i32(0); i32(0); i32(0x011d0100); i32(0x011d0100); raw(fixed('', 8)) }
  }
  for (const m of meta) {
    if (!m.values || m.type === 'str') continue
    const entries = Object.entries(m.values)
    i32(3); i32(entries.length)
    for (const [val, lab] of entries) {
      f64(Number(val))
      const lb = utf8Cut(lab, 120)
      const total = Math.ceil((lb.length + 1) / 8) * 8
      const b = Buffer.alloc(total, 0x20); b[0] = lb.length; lb.copy(b, 1); raw(b)
    }
    i32(4); i32(1); i32(m.idx)
  }
  i32(7); i32(3); i32(4); i32(8); for (const v of [27, 0, 0, -1, 1, 1, 2, 65001]) i32(v)
  i32(7); i32(4); i32(8); i32(3); f64(SYSMIS); f64(Number.MAX_VALUE); raw(Buffer.from([0xfe, 0xff, 0xff, 0xff, 0xff, 0xff, 0xef, 0xff]))
  i32(7); i32(11); i32(4); i32(meta.length * 3)
  for (const m of meta) { i32(MEASURE[m.measure ?? (m.type === 'str' ? 'nominal' : 'scale')]); i32(m.type === 'str' ? Math.min(m.width, 24) : 8); i32(m.type === 'str' ? 0 : 1) }
  const ln = enc.encode(meta.map(m => `${m.short}=${m.name}`).join('\t'))
  i32(7); i32(13); i32(1); i32(ln.length); raw(ln)
  const ce = enc.encode('UTF-8'); i32(7); i32(20); i32(1); i32(ce.length); raw(ce)
  i32(999); i32(0)

  for (const row of rows) {
    for (const m of meta) {
      const v = row[m.k]
      if (m.type === 'str') raw(fixed(v == null ? '' : String(v), m.slots * 8))
      else f64(v == null || v === '' || !Number.isFinite(Number(v)) ? SYSMIS : Number(v))
    }
  }
  return Buffer.concat(parts)
}

function utf8Cut(s, n) {
  const b = Buffer.from(String(s ?? ''), 'utf8')
  if (b.length <= n) return b
  let end = n
  while (end > 0 && (b[end] & 0xc0) === 0x80) end--
  return b.subarray(0, end)
}
