// Các bộ dữ liệu xuất cho nghiên cứu. Mỗi bộ = danh sách biến (tên, nhãn, kiểu, thang đo, nhãn giá trị) + các dòng.
// Cùng một định nghĩa sinh ra cả CSV và SPSS .sav, nên hai định dạng luôn khớp nhau.
import { participants, PHASES, PHASE_LABEL, GROUP_LABEL } from './research.js'
import { ITEMS, CHOICE_QS, OPEN_QS, SCALES, scaleScore } from '../../app/utils/survey.js'
import { AGE_CODE, AGE_LABEL, KINDS, KIND_LABEL, MODES, MODE_LABEL, CHAPTER_LABEL, isDecision, players, items, matrix, TACTIC_LABEL } from './analysis.js'

const YESNO = { 0: 'Không', 1: 'Có' }
const code = (list, v) => { const i = list.indexOf(v); return i < 0 ? null : i + 1 }
const labels = (list, lab) => Object.fromEntries(list.map((k, i) => [i + 1, lab[k] ?? k]))
const b01 = v => (typeof v === 'boolean' ? (v ? 1 : 0) : null)
const ADVICE = ['Lừa đảo', 'An toàn', 'Không liên lạc được']
const num = (name, label, extra = {}) => ({ name, label, type: 'num', measure: 'scale', decimals: 0, ...extra })
const pct = (name, label) => num(name, label, { decimals: 3 })
const nominal = (name, label, values) => num(name, label, { measure: 'nominal', values })
const AGE = { name: 'age', label: 'Nhóm tuổi', type: 'num', measure: 'ordinal', values: AGE_LABEL }

export const DATASETS = {
  'quyet-dinh': {
    title: 'Từng quyết định (dạng dài)',
    build(all) {
      const vars = [
        { name: 'player', label: 'Mã người chơi (ẩn danh)', type: 'str', width: 16 }, AGE,
        { name: 'time', label: 'Thời điểm (ISO, giờ máy người chơi)', type: 'str', width: 24 },
        nominal('mode', 'Chế độ chơi', labels(MODES, MODE_LABEL)), { name: 'lesson', label: 'Bài (chương-nút)', type: 'str', width: 8 },
        { name: 'item', label: 'Mã câu / khuôn', type: 'str', width: 40 }, nominal('kind', 'Dạng câu', labels(KINDS, KIND_LABEL)),
        nominal('chapter', 'Chương', CHAPTER_LABEL), num('diff', 'Độ khó thiết kế (1–3)', { measure: 'ordinal' }),
        nominal('scam', 'Tình huống là lừa đảo', YESNO), nominal('correct', 'Trả lời đúng', YESNO),
        nominal('sdt', 'Kết quả phát hiện tín hiệu', { 1: 'Hit (nhận ra lừa)', 2: 'Miss (bỏ lọt)', 3: 'False alarm (nghi nhầm)', 4: 'Correct rejection' }),
        num('rt_ms', 'Thời gian phản hồi (ms)'), num('attempt', 'Lần thử câu này trong lượt'), num('trial', 'Thứ tự quyết định trong lượt'),
        num('hearts', 'Số tim lúc trả lời'), num('combo', 'Chuỗi đúng lúc trả lời'), nominal('timeout', 'Hết giờ (cuộc gọi)', YESNO), nominal('fatal', 'Lựa chọn chí mạng', YESNO),
        nominal('advice', 'Lời khuyên người thân', labels(ADVICE, {})), nominal('slow', 'Chế độ thong thả', YESNO), num('seed', 'Seed sinh câu'),
        { name: 'route', label: 'Đường đi (cuộc gọi, rẽ nhánh): các lựa chọn đã bấm', type: 'str', width: 240 },
        { name: 'cat', label: 'Loại lừa đảo', type: 'str', width: 60 }, nominal('tactic', 'Nhóm thủ đoạn', TACTIC_LABEL),
        { name: 'channel', label: 'Kênh tiếp xúc', type: 'str', width: 24 },
      ]
      const rows = all.filter(isDecision).map(r => {
        const sdt = r.scam == null ? null : r.scam ? (r.correct ? 1 : 2) : (r.correct ? 4 : 3)
        return [r.player, AGE_CODE[r.age] ?? null, r.t ?? r.recv, code(MODES, r.mode), r.lesson ?? '', r.item, code(KINDS, r.kind), r.chapter ?? null, r.diff ?? null,
          b01(r.scam), b01(r.correct), sdt, r.rtMs ?? null, r.attempt ?? null, r.trial ?? null, r.hearts ?? null, r.combo ?? null, b01(r.timeout), b01(r.fatal),
          code(ADVICE, r.advice), b01(r.slow), r.seed ?? null,
          Array.isArray(r.detail?.route) ? r.detail.route.map(String).join(' > ').slice(0, 240) : '',
          r.cat ?? '', r.tactic ?? null, r.channelName ?? '']
      })
      return { vars, rows }
    },
  },
  'nguoi-choi': {
    title: 'Tổng hợp theo người chơi (dạng rộng)',
    build(all, { bkt } = {}) {
      const P = players(all, bkt)
      const vars = [
        { name: 'player', label: 'Mã người chơi (ẩn danh)', type: 'str', width: 16 }, AGE, num('n', 'Số quyết định'),
        pct('acc', 'Tỉ lệ đúng'), pct('hitRate', 'Tỉ lệ nhận ra lừa đảo (H)'), pct('faRate', 'Tỉ lệ nghi nhầm tình huống thật (F)'),
        num('dprime', 'd′ – khả năng phân biệt', { decimals: 3 }), num('c', 'c – tiêu chí (âm: đa nghi, dương: dễ tin)', { decimals: 3 }),
        pct('accFirst', 'Tỉ lệ đúng lần thử đầu'), num('dFirst', 'd′ lần thử đầu', { decimals: 3 }),
        pct('accEarly', 'Tỉ lệ đúng 10 quyết định đầu'), pct('accLate', 'Tỉ lệ đúng 10 quyết định cuối'), pct('learnGain', 'Tiến bộ (cuối − đầu, ≥20 quyết định)'),
        num('rtMed', 'Trung vị thời gian phản hồi (ms)'), num('rtMean', 'Trung bình thời gian phản hồi (ms)'), num('rtSd', 'Độ lệch chuẩn thời gian (ms)'),
        num('rtCorrect', 'Trung vị thời gian khi đúng (ms)'), num('rtWrong', 'Trung vị thời gian khi sai (ms)'),
        num('timeouts', 'Số lần hết giờ'), num('helps', 'Số lần hỏi người thân'), pct('accHelped', 'Tỉ lệ đúng khi có lời khuyên'),
        num('sessions', 'Số lượt chơi'), num('wins', 'Lượt thắng'), num('losses', 'Lượt thua'), num('quits', 'Lượt bỏ dở'),
        num('playMin', 'Tổng thời gian chơi (phút)', { decimals: 1 }), num('days', 'Số ngày có chơi'),
        { name: 'firstDay', label: 'Ngày đầu', type: 'str', width: 10 }, { name: 'lastDay', label: 'Ngày gần nhất', type: 'str', width: 10 },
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
        { name: 'item', label: 'Mã câu / khuôn', type: 'str', width: 40 }, nominal('kind', 'Dạng câu', labels(KINDS, KIND_LABEL)), nominal('chapter', 'Chương', CHAPTER_LABEL),
        nominal('scam', 'Là lừa đảo', YESNO), num('n', 'Số lượt trả lời (lần đầu)'), pct('p', 'Độ khó p (tỉ lệ đúng)'),
        num('disc', 'Độ phân biệt (tương quan câu – tổng hiệu chỉnh)', { decimals: 3 }), num('rt', 'Trung vị thời gian (ms)'), num('timeouts', 'Số lần hết giờ'),
        { name: 'flag', label: 'Cảnh báo', type: 'str', width: 16 },
      ]
      return { vars, rows: items(all).map(i => [i.item, code(KINDS, i.kind), i.chapter, b01(i.scam), i.n, i.p, i.disc, i.rt, i.timeouts, i.flag]) }
    },
  },
  'ma-tran': {
    title: 'Ma trận đáp án người × câu (cho IRT, Cronbach α)',
    build(all) {
      const { cols, rows } = matrix(all)
      const vars = [{ name: 'player', label: 'Mã người chơi (ẩn danh)', type: 'str', width: 16 }, AGE,
        ...cols.map((c, i) => nominal(`q${String(i + 1).padStart(3, '0')}`, c, { 0: 'Sai', 1: 'Đúng' }))]
      return { vars, rows }
    },
  },
  'thuc-nghiem': {
    title: 'Thực nghiệm: mỗi người một dòng, ba lần đo (cho t-test, ANOVA hỗn hợp)',
    build(all, { exp } = {}) {
      const P = participants(all, exp)
      const vars = [
        { name: 'code', label: 'Mã tham gia', type: 'str', width: 24 }, nominal('group', 'Nhóm', { 1: GROUP_LABEL.game, 2: GROUP_LABEL.doc }), AGE,
        ...PHASES.flatMap(ph => [
          num(`n_${ph}`, `Số câu đã làm – ${PHASE_LABEL[ph]}`), pct(`acc_${ph}`, `Tỉ lệ đúng – ${PHASE_LABEL[ph]}`),
          pct(`hit_${ph}`, `H: nhận ra lừa đảo – ${PHASE_LABEL[ph]}`), pct(`fa_${ph}`, `F: nghi nhầm tin thật – ${PHASE_LABEL[ph]}`),
          num(`d_${ph}`, `d′ khả năng phân biệt – ${PHASE_LABEL[ph]}`, { decimals: 3 }), num(`c_${ph}`, `c xu hướng nghi ngờ – ${PHASE_LABEL[ph]}`, { decimals: 3 }),
          num(`rt_${ph}`, `Thời gian trung bình (ms) – ${PHASE_LABEL[ph]}`)]),
        num('readMin', 'Phút đọc tài liệu', { decimals: 1 }), num('playMin', 'Phút chơi game giữa đo trước và đo ngay sau', { decimals: 1 }), num('interMin', 'Phút can thiệp máy chủ ghi nhận (mọi máy)', { decimals: 1 }),
        { name: 'joined', label: 'Thời điểm vào', type: 'str', width: 24 }, { name: 'preAt', label: 'Xong đo trước', type: 'str', width: 24 },
        { name: 'post1At', label: 'Xong đo ngay sau', type: 'str', width: 24 }, { name: 'post2At', label: 'Xong đo sau 2 tuần', type: 'str', width: 24 },
      ]
      return { vars, rows: P.map(p => vars.map(v => v.name === 'group' ? (p.group === 'game' ? 1 : p.group === 'doc' ? 2 : null) : v.name === 'age' ? AGE_CODE[p.age] ?? null : p[v.name] ?? null)) }
    },
  },
  'khao-sat': {
    title: 'Khảo sát thang đo: mỗi phiếu một dòng',
    build(_all, { surveys = [] } = {}) {
      const LIK = { 1: 'Hoàn toàn không đồng ý', 2: 'Không đồng ý', 3: 'Phân vân', 4: 'Đồng ý', 5: 'Hoàn toàn đồng ý' }
      const vars = [
        { name: 'at', label: 'Thời điểm gửi', type: 'str', width: 24 }, { name: 'player', label: 'Mã người chơi (ẩn danh)', type: 'str', width: 16 }, AGE,
        { name: 'xcode', label: 'Mã tham gia thực nghiệm (nếu có)', type: 'str', width: 24 },
        ...CHOICE_QS.map(q => nominal(q.id, q.t, Object.fromEntries(q.options.map((o, i) => [i + 1, o])))),
        ...ITEMS.map(i => num(i.id, (i.rev ? '(đảo chiều) ' : '') + i.t, { measure: 'ordinal', values: LIK })),
        ...SCALES.map(s => num(`m_${s.id}`, `Điểm trung bình ${s.id} – ${s.t} (đã đảo câu ngược)`, { decimals: 3 })),
        ...OPEN_QS.map(q => ({ name: q.id, label: q.t + ' (file SPSS giữ 255 ký tự đầu, CSV giữ đủ)', type: 'str', width: 255 })),
      ]
      return { vars, rows: surveys.map(r => vars.map(v => v.name === 'age' ? AGE_CODE[r.age] ?? null : v.name.startsWith('m_') ? scaleScore(r, v.name.slice(2)) : r[v.name] ?? null)) }
    },
  },
}

// Chuỗi bắt đầu bằng = + - @ (hoặc tab/CR) bị Excel coi là công thức: thêm dấu ' phía trước (chống chèn công thức CSV).
const cell = v => {
  let s = v == null ? '' : String(v)
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
export const toCsv = ({ vars, rows }) => '﻿' + [vars.map(v => v.name).join(','), ...rows.map(r => r.map(cell).join(','))].join('\n')
