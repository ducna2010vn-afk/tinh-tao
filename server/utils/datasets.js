import writeExcelFile from 'write-excel-file/node'
import { SUS_ITEMS, SUS_SCALE } from '../../app/data/sus.ts'
import { sectionsOf, isKt, LIKERT, CAP_GROUPS } from '../../app/data/pretest.ts'
import { playStats, eventsByUid, inResearch } from './pretest.ts'
import { NOTIFY_FIX } from './notify-fix.ts'
import { AGE_CODE, AGE_LABEL, KINDS, KIND_LABEL, MODES, MODE_LABEL, CHAPTER_LABEL, isDecision, players, items, matrix, TACTIC_LABEL } from './analysis.js'

const YESNO = { 0: 'Không', 1: 'Có' }
const code = (list, v) => { const i = list.indexOf(v); return i < 0 ? null : i + 1 }
const labels = (list, lab) => Object.fromEntries(list.map((k, i) => [i + 1, lab[k] ?? k]))
const b01 = v => (typeof v === 'boolean' ? (v ? 1 : 0) : null)
const ADVICE = ['Lừa đảo', 'An toàn', 'Không liên lạc được']
const num = (name, label, extra = {}) => ({ name, label, type: 'num', measure: 'scale', decimals: 0, ...extra })
const pct = (name, label) => num(name, label, { decimals: 3 })
const nominal = (name, label, values) => num(name, label, { measure: 'nominal', values })
const str = (name, label, width) => ({ name, label, type: 'str', width })
const PLAYER = str('player', 'Mã người chơi (ẩn danh)', 16)
const AGE = { name: 'age', label: 'Nhóm tuổi', type: 'num', measure: 'ordinal', values: AGE_LABEL }

const PLAY = [['luot', 'Số lượt chơi', 0], ['phut', 'Số phút chơi', 1], ['n', 'Số quyết định', 0], ['acc', 'Tỉ lệ đúng', 3], ['H', 'H: nhận ra lừa đảo', 3], ['F', 'F: nghi nhầm tin thật', 3], ['d', 'd′', 3], ['c', 'c', 3]]
function testVars(phase) {
  const sfx = phase === 'pre' ? '' : '_' + phase, ph = { pre: 'Pre', mid: 'Mid', post: 'Post' }[phase], vars = [], get = []
  const add = (v, f) => { vars.push(v); get.push(f) }
  for (const sec of sectionsOf(phase)) for (const q of sec.items) {
    const lab = `${ph} – ${q.code}${q.reverse ? ' (đảo)' : ''}: ${q.text.split('\n')[0]}`.slice(0, 250)
    if (isKt(q.code)) {
      add(nominal(q.code + sfx, lab, { 0: 'Sai', 1: 'Đúng' }), r => (r.kt[q.code] ? +r.kt[q.code].ok : null))
      add(str(`${q.code}_chon${sfx}`, `${ph} – ${q.code}: phương án đã chọn`, 8), r => r.kt[q.code]?.chon ?? null)
    } else if (q.multi) {
      for (const o of q.options) add(nominal(`${q.code}_${o.v}${sfx}`, `${ph} – ${q.code}: ${o.t}`.slice(0, 250), YESNO), r => (Array.isArray(r.answers[q.code]) ? +r.answers[q.code].includes(o.v) : null))
    } else {
      const values = sec.likert ? Object.fromEntries(LIKERT.map((t, i) => [i + 1, t])) : Object.fromEntries(q.options.map(o => [o.v, o.t]))
      add(num(q.code + sfx, lab, { measure: sec.likert ? 'ordinal' : 'nominal', values }), r => r.answers[q.code] ?? null)
    }
  }
  add(num('KT_diem' + sfx, `${ph} – Điểm kiến thức (0–15)`), r => r.correct)
  add(pct('KT_tile' + sfx, `${ph} – Tỉ lệ đúng KT`), r => r.pct)
  for (const g of CAP_GROUPS) add(num(`${g}_tb${sfx}`, `${ph} – Điểm trung bình ${g}`, { decimals: 3 }), r => r.means[g])
  add(str('batdau' + sfx, `${ph} – Bắt đầu`, 24), r => r.startedAt)
  add(str('nop' + sfx, `${ph} – Nộp bài`, 24), r => r.submittedAt)
  return { vars, get }
}
export const toXlsx = ({ vars, rows }) => writeExcelFile([
  { sheet: 'DuLieu', data: [vars.map(v => v.name), ...rows.map(r => r.map(v => v ?? null))], stickyRowsCount: 1 },
  { sheet: 'BienSo', data: [['Biến', 'Nhãn', 'Giá trị'], ...vars.map(v => [v.name, v.label, v.values ? Object.entries(v.values).map(([k, t]) => `${k} = ${t}`).join('; ') : ''])], columns: [{ width: 16 }, { width: 70 }, { width: 80 }], stickyRowsCount: 1 },
]).toBuffer()
export const DATASETS = {
  'quyet-dinh': {
    title: 'Từng quyết định (dạng dài)',
    build(all) {
      const vars = [
        PLAYER, AGE,
        str('time', 'Thời điểm (ISO, giờ máy người chơi)', 24),
        nominal('mode', 'Chế độ chơi', labels(MODES, MODE_LABEL)), str('lesson', 'Bài (chương-nút)', 8),
        str('item', 'Mã câu / khuôn', 40), nominal('kind', 'Dạng câu', labels(KINDS, KIND_LABEL)),
        nominal('chapter', 'Chương', CHAPTER_LABEL), num('diff', 'Độ khó thiết kế (1–3)', { measure: 'ordinal' }),
        nominal('scam', 'Tình huống là lừa đảo', YESNO), nominal('correct', 'Trả lời đúng (giá trị gốc lúc chơi)', YESNO),
        nominal('sdt', 'Kết quả phát hiện tín hiệu (theo correct_fix)', { 1: 'Hit (nhận ra lừa)', 2: 'Miss (bỏ lọt)', 3: 'False alarm (nghi nhầm)', 4: 'Correct rejection' }),
        num('rt_ms', 'Thời gian phản hồi (ms)'), num('attempt', 'Lần thử câu này trong lượt'), num('trial', 'Thứ tự quyết định trong lượt'),
        num('hearts', 'Số tim lúc trả lời'), num('combo', 'Chuỗi đúng lúc trả lời'), nominal('timeout', 'Hết giờ (cuộc gọi)', YESNO), nominal('fatal', 'Lựa chọn chí mạng', YESNO),
        nominal('advice', 'Lời khuyên người thân', labels(ADVICE, {})), nominal('slow', 'Chế độ thong thả', YESNO), num('seed', 'Seed sinh câu'),
        str('route', 'Đường đi (cuộc gọi, rẽ nhánh): các lựa chọn đã bấm', 240),
        str('cat', 'Loại lừa đảo', 60), nominal('tactic', 'Nhóm thủ đoạn', TACTIC_LABEL),
        str('channel', 'Kênh tiếp xúc', 24),
        nominal('correct_fix', 'Trả lời đúng, đã sửa trò Lướt thông báo (dùng cột này; trống là loại)', YESNO), nominal('fix', 'Cách sửa correct', NOTIFY_FIX),
      ]
      const rows = all.filter(r => isDecision(r) || r.fix).map(r => {
        const sdt = r.scam == null || r.correct == null ? null : r.scam ? (r.correct ? 1 : 2) : (r.correct ? 4 : 3)
        return [r.player, AGE_CODE[r.age] ?? null, r.t ?? r.recv, code(MODES, r.mode), r.lesson ?? '', r.item, code(KINDS, r.kind), r.chapter ?? null, r.diff ?? null,
          b01(r.scam), b01(r.fix ? r.correctRaw : r.correct), sdt, r.rtMs ?? null, r.attempt ?? null, r.trial ?? null, r.hearts ?? null, r.combo ?? null, b01(r.timeout), b01(r.fatal),
          code(ADVICE, r.advice), b01(r.slow), r.seed ?? null,
          Array.isArray(r.detail?.route) ? r.detail.route.map(String).join(' > ').slice(0, 240) : '',
          r.cat ?? '', r.tactic ?? null, r.channelName ?? '', b01(r.correct), r.fix ?? 0]
      })
      return { vars, rows }
    },
  },
  'nguoi-choi': {
    title: 'Tổng hợp theo người chơi (dạng rộng)',
    build(all, { bkt } = {}) {
      const P = players(all, bkt)
      const vars = [
        PLAYER, AGE, num('n', 'Số quyết định'),
        pct('acc', 'Tỉ lệ đúng'), pct('hitRate', 'Tỉ lệ nhận ra lừa đảo (H)'), pct('faRate', 'Tỉ lệ nghi nhầm tình huống thật (F)'),
        num('dprime', 'd′ – khả năng phân biệt', { decimals: 3 }), num('c', 'c – tiêu chí (âm: đa nghi, dương: dễ tin)', { decimals: 3 }),
        pct('accFirst', 'Tỉ lệ đúng lần thử đầu'), num('dFirst', 'd′ lần thử đầu', { decimals: 3 }),
        pct('accEarly', 'Tỉ lệ đúng 10 quyết định đầu'), pct('accLate', 'Tỉ lệ đúng 10 quyết định cuối'), pct('learnGain', 'Tiến bộ (cuối − đầu, ≥20 quyết định)'),
        num('rtMed', 'Trung vị thời gian phản hồi (ms)'), num('rtMean', 'Trung bình thời gian phản hồi (ms)'), num('rtSd', 'Độ lệch chuẩn thời gian (ms)'),
        num('rtCorrect', 'Trung vị thời gian khi đúng (ms)'), num('rtWrong', 'Trung vị thời gian khi sai (ms)'),
        num('timeouts', 'Số lần hết giờ'), num('helps', 'Số lần hỏi người thân'), pct('accHelped', 'Tỉ lệ đúng khi có lời khuyên'),
        num('sessions', 'Số lượt chơi'), num('wins', 'Lượt thắng'), num('losses', 'Lượt thua'), num('quits', 'Lượt bỏ dở'),
        num('playMin', 'Tổng thời gian chơi (phút)', { decimals: 1 }), num('days', 'Số ngày có chơi'),
        str('firstDay', 'Ngày đầu', 10), str('lastDay', 'Ngày gần nhất', 10),
        nominal('slow', 'Dùng chế độ thong thả', YESNO), nominal('bigText', 'Dùng chữ to', YESNO), nominal('touch', 'Màn hình cảm ứng', YESNO),
        ...[1, 2, 3, 4, 5, 6].map(ch => pct(`accCh${ch}`, `Tỉ lệ đúng – chương ${ch}: ${CHAPTER_LABEL[ch]}`)),
        ...KINDS.map(k => pct(`acc_${k}`, `Tỉ lệ đúng – ${KIND_LABEL[k]}`)),
        ...[1, 2, 3, 4, 5, 6].map(t => pct(`bkt${t}`, `BKT P(L) – ${TACTIC_LABEL[t]}`)),
        num('bktMastered', 'Số nhóm thủ đoạn đạt thành thạo (P(L) ≥ 0,95)'), pct('bktMean', 'BKT P(L) trung bình các nhóm đã luyện'),
      ]
      return { vars, rows: P.map(p => vars.map(v => p[v.name] ?? null)) }
    },
  },
  'cau-hoi': {
    title: 'Phân tích từng câu',
    build(all) {
      const vars = [
        str('item', 'Mã câu / khuôn', 40), nominal('kind', 'Dạng câu', labels(KINDS, KIND_LABEL)), nominal('chapter', 'Chương', CHAPTER_LABEL),
        nominal('scam', 'Là lừa đảo', YESNO), num('n', 'Số lượt trả lời (lần đầu)'), pct('p', 'Độ khó p (tỉ lệ đúng)'),
        num('disc', 'Độ phân biệt (tương quan câu – tổng hiệu chỉnh)', { decimals: 3 }), num('rt', 'Trung vị thời gian (ms)'), num('timeouts', 'Số lần hết giờ'),
        str('flag', 'Cảnh báo', 16),
      ]
      return { vars, rows: items(all).map(i => [i.item, code(KINDS, i.kind), i.chapter, b01(i.scam), i.n, i.p, i.disc, i.rt, i.timeouts, i.flag]) }
    },
  },
  'ma-tran': {
    title: 'Ma trận đáp án người × câu (cho IRT, Cronbach α)',
    build(all) {
      const { cols, rows } = matrix(all)
      const vars = [PLAYER, AGE,
        ...cols.map((c, i) => nominal(`q${String(i + 1).padStart(3, '0')}`, c, { 0: 'Sai', 1: 'Đúng' }))]
      return { vars, rows }
    },
  },
  sus: {
    title: 'Khảo sát SUS (Brooke, 1996): mỗi người chơi một dòng',
    build(_all, { sus = [] } = {}) {
      const vars = [PLAYER, str('time', 'Thời điểm nộp (ISO, giờ máy chủ)', 24), str('lang', 'Ngôn ngữ giao diện', 2),
        ...SUS_ITEMS.map((t, i) => num(`SUS${i + 1}`, `SUS${i + 1}: ${t}`, { measure: 'ordinal', values: Object.fromEntries(SUS_SCALE.map((l, k) => [k + 1, l])) })),
        num('sus_score', 'Điểm SUS (0–100)', { decimals: 1 })]
      return { vars, rows: sus.map(r => [r.player, r.t, r.lang, ...r.answers, r.score]) }
    },
  },
  'pre-test': {
    title: 'Pre-test, Mid-test và Post-test: mỗi tài khoản một dòng (mã biến giữ nguyên TT, TX, NT, AWA, DET, RES, PRE, KT)',
    build(all, { tests }) {
      const { users, pre, mid, post, prefs } = tests
      const A = testVars('pre'), M = testVars('mid'), B = testVars('post'), ev = eventsByUid(all)
      const vars = [str('uid', 'Mã tài khoản', 24), nominal('nghien_cuu', 'Đang tham gia nghiên cứu', YESNO), AGE,
        ...A.vars, ...M.vars, ...B.vars, ...PLAY.map(([k, l, d]) => num(`choi_${k}`, `Chơi trong 14 ngày sau Pre-test – ${l}`, { decimals: d }))]
      const rows = users.filter(u => pre.has(u.uid)).map(u => {
        const a = pre.get(u.uid), m = mid?.get(u.uid), b = post.get(u.uid), pf = prefs.get(u.uid)?.profile, on = inResearch(pf)
        const play = on ? playStats(ev.get(u.uid) ?? [], a) : null
        return [u.uid, on ? 1 : 0, AGE_CODE[pf?.age] ?? null, ...A.get.map(f => f(a)), ...M.get.map(f => (m ? f(m) : null)), ...B.get.map(f => (b ? f(b) : null)), ...PLAY.map(([k]) => play?.[k] ?? null)]
      })
      return { vars, rows }
    },
  },
}

const cell = v => {
  let s = v == null ? '' : String(v)
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
export const toCsv = ({ vars, rows }) => '﻿' + [vars.map(v => v.name).join(','), ...rows.map(r => r.map(cell).join(','))].join('\n')
