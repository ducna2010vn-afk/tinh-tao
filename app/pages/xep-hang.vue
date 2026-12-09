<script setup lang="ts">
// Bảng xếp hạng theo KN kiếm được trong ngày / tuần / tháng. Hạng 1–3 bảng tuần và tháng nhận quà khi hết kỳ.
const { user } = useAccount()
const { state } = useStore()
const PERIODS = [{ v: 'day', t: 'Ngày' }, { v: 'week', t: 'Tuần' }, { v: 'month', t: 'Tháng' }] as const
const per = ref<'day' | 'week' | 'month'>('week')
const { data, pending, error } = useFetch<{ top: { name: string; xp: number; me: boolean }[]; me: { rank: number; xp: number; name: string } | null; players: number }>('/api/rank', { query: { p: per }, watch: [per, () => state.value.xp], server: false })
const meOutside = computed(() => data.value?.me && data.value.me.rank > data.value.top.length)
</script>

<template>
  <div class="page">
    <header class="head">
      <Vet :size="72" mood="determined" />
      <div>
        <h1>Xếp hạng</h1>
        <p>Theo KN kiếm được. Top 3 tuần và tháng nhận quà.</p>
      </div>
    </header>
    <div v-if="data?.players" class="count">
      <Icon name="user" :size="26" />
      <div><b>{{ data.players.toLocaleString('vi-VN') }}</b><span>người chơi đã tham gia</span></div>
    </div>
    <div class="seg" role="tablist">
      <button v-for="o in PERIODS" :key="o.v" role="tab" :aria-selected="per === o.v" :class="{ on: per === o.v }" @click="per = o.v">{{ o.t }}</button>
    </div>
    <NuxtLink v-if="!user" to="/ho-so" class="btn login">Đăng nhập để lên bảng</NuxtLink>
    <p v-if="error" class="empty">Chưa tải được bảng xếp hạng.</p>
    <div v-else-if="!pending && !data?.top.length" class="empty"><Vet :size="96" mood="think" /><p>Chưa ai có KN trong kỳ này. Chơi một bài để đứng đầu bảng!</p></div>
    <ol v-else class="board stagger">
      <li v-for="(r, i) in data?.top ?? []" :key="i" class="row" :class="{ me: r.me, [`r${i + 1}`]: i < 3 }" :style="{ '--i': Math.min(i, 12) }">
        <span class="rank"><Icon v-if="i < 3" name="trophy" :size="20" /><template v-else>{{ i + 1 }}</template></span>
        <span class="name">{{ r.name }}<small v-if="r.me">Bạn</small></span>
        <span class="xp"><Icon name="bolt" :size="16" />{{ r.xp }}</span>
      </li>
      <li v-if="meOutside" class="row me gapped">
        <span class="rank">{{ data!.me!.rank }}</span>
        <span class="name">{{ data!.me!.name }}<small>Bạn</small></span>
        <span class="xp"><Icon name="bolt" :size="16" />{{ data!.me!.xp }}</span>
      </li>
    </ol>
    <ul v-if="state.notes.length" class="notes">
      <li v-for="n in [...state.notes].reverse().slice(0, 3)" :key="n.t"><Icon name="chest" :size="20" />{{ n.text }}</li>
    </ul>
  </div>
</template>

<style scoped>
.page { max-width: 640px; margin: 0 auto; padding: max(20px, env(safe-area-inset-top)) 16px calc(96px + env(safe-area-inset-bottom)); }
.head { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
.head h1 { font-size: calc(26px * var(--k)); }
.head p { margin: 4px 0 0; color: var(--muted); font-weight: 600; font-size: calc(15px * var(--k)); }
.count { display: flex; align-items: center; gap: 12px; padding: 12px 16px; margin-bottom: 14px; border-radius: 16px; background: var(--brand-soft); border: 2px solid var(--brand); color: var(--brand); box-shadow: 0 3px 0 var(--brand); }
.count div { display: flex; flex-direction: column; }
.count b { font-size: calc(24px * var(--k)); font-weight: 900; line-height: 1.1; color: var(--heading); font-variant-numeric: tabular-nums; }
.count span { font-weight: 700; color: var(--muted); font-size: calc(14px * var(--k)); }
.seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 5px; border-radius: 16px; background: var(--surface); border: 2px solid var(--border); margin-bottom: 14px; }
.seg button { font: inherit; font-weight: 900; padding: 10px; border: 0; border-radius: 12px; background: none; color: var(--muted); cursor: pointer; }
.seg button.on { background: var(--card); color: var(--brand); box-shadow: 0 2px 0 var(--border); }
.login { width: 100%; margin-bottom: 14px; }
.empty { display: flex; flex-direction: column; align-items: center; gap: 8px; color: var(--muted); text-align: center; padding: 24px 0; }
.empty p { margin: 0; max-width: 32ch; }
.board { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.row { display: grid; grid-template-columns: 40px 1fr auto; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 16px; background: var(--card); border: 2px solid var(--border); }
.row.me { border-color: var(--brand); background: var(--brand-soft); }
.row.gapped { margin-top: 10px; }
.rank { font-weight: 900; color: var(--muted); text-align: center; font-variant-numeric: tabular-nums; }
.r1 .rank { color: #e0a100; } .r2 .rank { color: #94a3b8; } .r3 .rank { color: #c2703d; }
.r1 { box-shadow: 0 4px 0 #f5c542; } .r2 { box-shadow: 0 4px 0 #cbd5e1; } .r3 { box-shadow: 0 4px 0 #e2a378; }
.name { font-weight: 800; color: var(--heading); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.name small { margin-left: 8px; padding: 2px 8px; border-radius: 99px; background: var(--brand); color: #fff; font-size: 12px; }
.xp { display: inline-flex; align-items: center; gap: 2px; font-weight: 900; color: var(--gold-ink); font-variant-numeric: tabular-nums; }
.notes { list-style: none; margin: 18px 0 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.notes li { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 14px; background: color-mix(in srgb, var(--gold) 14%, var(--card)); color: var(--gold-ink); font-weight: 800; }
</style>
