<script setup lang="ts">
const { user } = useAccount()
const { state } = useStore()
const roomy = useMedia('(min-width: 700px) and (min-height: 600px)')
const PERIODS = [{ v: 'day', t: 'Ngày' }, { v: 'week', t: 'Tuần' }, { v: 'month', t: 'Tháng' }] as const
const per = ref<'day' | 'week' | 'month'>('week')
const { data, pending, error, refresh } = useFetch<{ top: { name: string; xp: number; me: boolean }[]; me: { rank: number; xp: number; name: string } | null; players: number }>('/api/rank', { query: { p: per }, watch: [per, () => state.value.xp], server: false })
const meOutside = computed(() => data.value?.me && data.value.me.rank > data.value.top.length)
const empty = computed(() => !pending.value && !data.value?.top.length)
</script>

<template>
  <div class="page">
    <PageHead title="Xếp hạng" mood="determined">Theo KN kiếm được. Top 3 tuần và tháng nhận quà.</PageHead>
    <div class="seg" role="tablist">
      <button v-for="o in PERIODS" :key="o.v" role="tab" :aria-selected="per === o.v" :class="{ on: per === o.v }" @click="per = o.v">{{ o.t }}</button>
    </div>
    <div v-if="error" class="empty panel-3d">
      <Vet :size="roomy ? 180 : 130" mood="sad" />
      <p>Chưa tải được bảng xếp hạng.</p>
      <button class="btn" @click="refresh()">Thử lại</button>
    </div>
    <div v-else-if="empty" class="empty panel-3d">
      <Vet :size="roomy ? 180 : 130" mood="think" />
      <p>Chưa ai có KN trong kỳ này. Chơi một bài để đứng đầu bảng!</p>
      <NuxtLink to="/" class="btn">Học một bài</NuxtLink>
    </div>
    <template v-else>
      <ol class="podium">
        <li v-for="(r, i) in data?.top.slice(0, 3) ?? []" :key="i" class="step" :class="[`r${i + 1}`, { me: r.me }]">
          <Art :name="`hang-${i + 1}`" :size="roomy ? (i ? 84 : 104) : (i ? 62 : 78)" />
          <span class="name"><span data-no-tr>{{ r.name }}</span><small v-if="r.me">Bạn</small></span>
          <span class="block"><b aria-hidden="true">{{ i + 1 }}</b><span class="xp"><Art name="bolt" :size="24" />{{ r.xp }}</span></span>
        </li>
      </ol>
      <NuxtLink v-if="!user" to="/ho-so" class="btn login">Đăng nhập để lên bảng</NuxtLink>
      <ol v-if="(data?.top.length ?? 0) > 3 || meOutside" class="board panel-3d" start="4">
        <li v-for="(r, i) in data?.top.slice(3) ?? []" :key="i" class="row" :class="{ me: r.me }">
          <span class="rank">{{ i + 4 }}</span>
          <span class="name"><span data-no-tr>{{ r.name }}</span><small v-if="r.me">Bạn</small></span>
          <span class="xp"><Art name="bolt" :size="26" />{{ r.xp }}</span>
        </li>
        <li v-if="meOutside" class="row me gapped">
          <span class="rank">{{ data!.me!.rank }}</span>
          <span class="name"><span data-no-tr>{{ data!.me!.name }}</span><small>Bạn</small></span>
          <span class="xp"><Art name="bolt" :size="26" />{{ data!.me!.xp }}</span>
        </li>
      </ol>
    </template>
    <div v-if="data?.players" class="count">
      <Art name="nguoichoi" :size="roomy ? 84 : 64" />
      <div><b>{{ data.players.toLocaleString('vi-VN') }}</b><span>người chơi đã tham gia</span></div>
    </div>
    <ul v-if="state.notes.length" class="notes">
      <li v-for="n in [...state.notes].reverse().slice(0, 3)" :key="n.t"><Art name="chest" :size="44" />{{ n.text }}</li>
    </ul>
  </div>
</template>

<style scoped>
.seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
.seg button { min-height: 52px; padding: 8px; border: 2px solid var(--border); border-radius: 18px; background: var(--card); color: var(--text); box-shadow: 0 4px 0 var(--edge); margin-bottom: 4px; font-weight: 800; font-size: calc(18px * var(--k)); cursor: pointer; transition: transform 90ms var(--ease), box-shadow 90ms var(--ease); }
.seg button:active { transform: translateY(4px); box-shadow: none; }
.seg button.on { border-color: var(--brand); background: var(--brand-soft); color: var(--brand-ink); box-shadow: 0 4px 0 var(--brand-lip); }
.podium { list-style: none; margin: 0 0 20px; padding: 0 10px; border-bottom: 10px solid var(--edge); border-radius: 0 0 10px 10px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; }
.step { --m: var(--gold); --n: var(--gold-lip); --in: #4a3000; --h: 126px; display: grid; justify-items: center; order: 2; animation: rise 480ms var(--ease) both; }
.r1 { animation-delay: 260ms; }
.r2 { --m: #b9c8d8; --n: #93a6ba; --in: #22303d; --h: 98px; order: 1; animation-delay: 160ms; }
.r3 { --m: #e2a070; --n: #bd7743; --in: #3d1c05; --h: 80px; order: 3; animation-delay: 60ms; }
.podium .name { width: 100%; padding: 4px 6px 10px; text-align: center; font-size: min(calc(17px * var(--k)), 4.6vw); line-height: 1.25; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; }
.podium .name small { display: inline-block; }
.block { width: 100%; min-height: calc(var(--h) * var(--k)); padding: 10px 4px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; background: var(--m); color: var(--in); border-top: 8px solid var(--n); }
.r1 .block { border-radius: 16px 16px 0 0; }
.r2 .block { border-radius: 16px 0 0 0; }
.r3 .block { border-radius: 0 16px 0 0; }
.block b { font-size: calc(38px * var(--k)); font-weight: 900; line-height: 1; }
.block .xp { color: inherit; font-size: calc(18px * var(--k)); }
.login { margin-bottom: 24px; }
.empty { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 26px 20px 24px; text-align: center; }
.empty p { margin: 0; max-width: 28ch; color: var(--text); font-weight: 700; font-size: calc(19px * var(--k)); }
.empty .btn { max-width: 360px; }
.board { list-style: none; margin: 0; padding: 8px; }
.row { display: grid; grid-template-columns: minmax(44px, auto) 1fr auto; align-items: center; gap: 12px; min-height: 60px; padding: 8px 14px 8px 8px; font-size: calc(18px * var(--k)); }
.row + .row { border-top: 2px solid var(--border); }
.row.me { border-radius: 18px; border-color: transparent; background: var(--brand-soft); }
.row.gapped { margin-top: 8px; }
.rank { font-weight: 900; color: var(--muted); text-align: center; font-variant-numeric: tabular-nums; }
.name { font-weight: 800; color: var(--heading); min-width: 0; overflow-wrap: anywhere; }
.name small { margin-left: 8px; padding: 2px 10px; border-radius: 99px; background: var(--brand); color: #fff; font-size: calc(14px * var(--k)); font-weight: 800; }
.xp { display: inline-flex; align-items: center; gap: 2px; font-weight: 900; color: var(--gold-ink); font-variant-numeric: tabular-nums; }
.count { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 24px; }
.count div { display: flex; flex-direction: column; }
.count b { font-size: calc(28px * var(--k)); font-weight: 900; line-height: 1.1; color: var(--heading); font-variant-numeric: tabular-nums; }
.count span { font-weight: 700; color: var(--muted); font-size: calc(17px * var(--k)); }
.notes { list-style: none; margin: 22px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.notes li { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 20px; background: var(--gold-soft); color: var(--gold-ink); font-weight: 800; }
@media (min-width: 700px) and (min-height: 600px) {
  .seg { margin-bottom: 26px; }
  .seg button { min-height: 60px; font-size: calc(20px * var(--k)); }
  .step { --h: 168px; } .r2 { --h: 130px; } .r3 { --h: 104px; }
  .podium .name { font-size: calc(20px * var(--k)); }
  .block b { font-size: calc(52px * var(--k)); }
  .block .xp { font-size: calc(22px * var(--k)); }
  .row { min-height: 70px; padding-inline: 14px 22px; font-size: calc(20px * var(--k)); }
  .empty { padding: 40px 24px 36px; }
  .empty p { font-size: calc(22px * var(--k)); }
}
</style>
