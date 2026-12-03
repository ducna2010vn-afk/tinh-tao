<script setup lang="ts">
// Biểu đồ SVG gọn cho trang admin: cột (1–2 chuỗi), đường, chấm. Một trục y, lưới mờ, chú thích khi ≥2 chuỗi, tooltip khi rê/chạm.
type Series = { name: string; values: (number | null)[] }
const props = defineProps<{
  type: 'bar' | 'line' | 'scatter'
  labels?: string[] // nhãn trục x (bar/line)
  series?: Series[]
  points?: { x: number; y: number; label: string }[] // scatter
  yMin?: number; yMax?: number; xMin?: number; xMax?: number
  fmt?: (v: number) => string; xfmt?: (v: number) => string
  xTitle?: string; yTitle?: string; height?: number
  ref0?: number // vạch tham chiếu ngang (vd. d′ = 0, mức đoán mò 50%)
}>()
const W = 640, H = computed(() => props.height ?? 220), M = { l: 44, r: 12, t: 12, b: 36 }
const iw = W - M.l - M.r, ih = computed(() => H.value - M.t - M.b)
// mặc định: dữ liệu đếm (số nguyên) thì nhãn cũng là số nguyên
const f = (v: number) => (props.fmt ? props.fmt(v) : vals.value.every(Number.isInteger) ? Math.round(v).toLocaleString('vi-VN') : String(Math.round(v * 100) / 100))
const vals = computed(() => props.type === 'scatter' ? (props.points ?? []).map(p => p.y) : (props.series ?? []).flatMap(s => s.values).filter((v): v is number => v != null))
const lo = computed(() => props.yMin ?? Math.min(0, ...vals.value))
const hi = computed(() => { const m = props.yMax ?? Math.max(...vals.value, lo.value + 1e-9); return m === lo.value ? lo.value + 1 : m })
const y = (v: number) => M.t + ih.value - ((v - lo.value) / (hi.value - lo.value)) * ih.value
const ticks = computed(() => Array.from({ length: 5 }, (_, i) => lo.value + ((hi.value - lo.value) * i) / 4))
const n = computed(() => props.labels?.length ?? 0)
const band = computed(() => iw / Math.max(1, n.value))
const cx = (i: number) => M.l + band.value * (i + 0.5)
const xlo = computed(() => props.xMin ?? Math.min(...(props.points ?? []).map(p => p.x))), xhi = computed(() => props.xMax ?? Math.max(...(props.points ?? []).map(p => p.x), xlo.value + 1e-9))
const sx = (v: number) => M.l + ((v - xlo.value) / (xhi.value - xlo.value || 1)) * iw
// chỉ hiện bớt nhãn x khi quá dày
const showLabel = (i: number) => n.value <= 12 || i % Math.ceil(n.value / 12) === 0
const COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)']
const ns = computed(() => props.series?.length ?? 0)
const bw = computed(() => Math.min(36, (band.value - 8) / Math.max(1, ns.value) - 2))
const tip = ref<{ x: number; y: number; html: string } | null>(null)
// Nhãn có thể đến từ dữ liệu người chơi gửi lên (mã câu, chế độ): luôn thoát HTML trước khi ghép vào tooltip.
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
function hover(i: number) {
  const lines = (props.series ?? []).map(s => `${ns.value > 1 ? esc(s.name) + ': ' : ''}<b>${s.values[i] == null ? '–' : esc(f(s.values[i]!))}</b>`)
  const top = Math.min(...(props.series ?? []).map(s => (s.values[i] == null ? Infinity : y(s.values[i]!))))
  tip.value = { x: cx(i), y: Number.isFinite(top) ? top : M.t, html: `${esc(props.labels?.[i])}<br>${lines.join('<br>')}` }
}
const path = (s: Series) => s.values.map((v, i) => (v == null ? '' : `${i && s.values[i - 1] != null ? 'L' : 'M'}${cx(i)} ${y(v)}`)).join(' ')
</script>

<template>
  <div class="chart">
    <ul v-if="ns > 1" class="legend"><li v-for="(s, k) in series" :key="s.name"><i :style="{ background: COLORS[k] }" />{{ s.name }}</li></ul>
    <div class="wrap">
      <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="yTitle" @mouseleave="tip = null">
        <g class="grid"><template v-for="t in ticks" :key="t"><line :x1="M.l" :x2="W - M.r" :y1="y(t)" :y2="y(t)" /><text :x="M.l - 6" :y="y(t) + 4" text-anchor="end">{{ f(t) }}</text></template></g>
        <line v-if="ref0 != null && ref0 >= lo && ref0 <= hi" class="ref" :x1="M.l" :x2="W - M.r" :y1="y(ref0)" :y2="y(ref0)" />
        <template v-if="type === 'bar'">
          <template v-for="(s, k) in series" :key="s.name">
            <template v-for="(v, i) in s.values" :key="i">
              <path v-if="v != null" :fill="COLORS[k]" :d="(() => { const x = cx(i) - (ns * (bw + 2)) / 2 + k * (bw + 2) + 1, y0 = y(Math.max(lo, 0)), y1 = y(v), r = Math.min(4, Math.abs(y0 - y1)); return y1 < y0 ? `M${x} ${y0}V${y1 + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${y0}Z` : `M${x} ${y0}V${y1}h${bw}V${y0}Z` })()" />
            </template>
          </template>
        </template>
        <template v-else-if="type === 'line'">
          <template v-for="(s, k) in series" :key="s.name">
            <path :d="path(s)" fill="none" :stroke="COLORS[k]" stroke-width="2" stroke-linejoin="round" />
            <template v-for="(v, i) in s.values" :key="i"><circle v-if="v != null" :cx="cx(i)" :cy="y(v)" r="4" :fill="COLORS[k]" stroke="var(--card)" stroke-width="2" /></template>
          </template>
        </template>
        <template v-else>
          <circle v-for="(p, i) in points" :key="i" :cx="sx(p.x)" :cy="y(p.y)" r="5" fill="var(--series-1)" fill-opacity="0.75" stroke="var(--card)" stroke-width="2"
            @mouseenter="tip = { x: sx(p.x), y: y(p.y), html: `${esc(p.label)}<br>${esc(xTitle)}: <b>${esc(xfmt ? xfmt(p.x) : p.x)}</b><br>${esc(yTitle)}: <b>${esc(f(p.y))}</b>` }" />
          <g class="grid"><text v-for="k in 5" :key="k" :x="M.l + (iw * (k - 1)) / 4" :y="H - 16" text-anchor="middle">{{ xfmt ? xfmt(xlo + ((xhi - xlo) * (k - 1)) / 4) : '' }}</text></g>
        </template>
        <g v-if="type !== 'scatter'" class="grid">
          <template v-for="(l, i) in labels" :key="i"><text v-if="showLabel(i)" :x="cx(i)" :y="H - 16" text-anchor="middle">{{ l }}</text></template>
          <rect v-for="(l, i) in labels" :key="'h' + i" :x="cx(i) - band / 2" :y="M.t" :width="band" :height="ih" fill="transparent" @mouseenter="hover(i)" @click="hover(i)" />
          <line v-if="tip && type === 'line'" class="cross" :x1="tip.x" :x2="tip.x" :y1="M.t" :y2="M.t + ih" />
        </g>
        <text v-if="xTitle" class="axis" :x="M.l + iw / 2" :y="H - 2" text-anchor="middle">{{ xTitle }}</text>
      </svg>
      <div v-if="tip" class="tip" :style="{ left: (tip.x / W) * 100 + '%', top: (tip.y / H) * 100 + '%' }" v-html="tip.html" />
    </div>
  </div>
</template>

<style scoped>
.chart { position: relative; }
.wrap { position: relative; }
svg { display: block; width: 100%; height: auto; overflow: visible; }
.grid line { stroke: var(--border); stroke-width: 1; }
.grid text, .axis { font-size: 11px; fill: var(--muted); font-variant-numeric: tabular-nums; }
.ref { stroke: var(--faint); stroke-dasharray: 4 4; }
.cross { stroke: var(--faint); }
.legend { display: flex; gap: 14px; list-style: none; margin: 0 0 6px; padding: 0; font-size: 13px; color: var(--muted); font-weight: 700; }
.legend i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; }
.tip { position: absolute; transform: translate(-50%, calc(-100% - 10px)); background: var(--card); color: var(--heading); border: 2px solid var(--border); box-shadow: 0 3px 0 var(--border); padding: 6px 10px; border-radius: 10px; font-size: 12px; line-height: 1.4; pointer-events: none; white-space: nowrap; z-index: 2; }
.tip :deep(b) { color: var(--brand); }
</style>
