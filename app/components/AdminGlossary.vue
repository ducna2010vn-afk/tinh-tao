<script setup lang="ts">
// Tab "Giải thích" ở /admin: ý nghĩa từng số liệu, cách đọc và cách báo cáo. Chỉ là chữ tĩnh.
type Term = { t: string; d: string; read?: string }
const SECTIONS: { id: string; h: string; intro?: string; terms: Term[] }[] = [
  {
    id: 'chung', h: 'Mấy khái niệm dùng ở mọi tab',
    terms: [
      { t: 'Quyết định', d: 'Một lần người chơi trả lời một tình huống: chọn đáp án, bấm "lừa đảo" hay "an toàn", chạm vào chi tiết đáng ngờ, cúp hay nghe máy… Mọi tỉ lệ ở tab Tổng quan, So sánh nhóm, Câu hỏi đều tính trên các quyết định này.' },
      { t: 'Tình huống lừa / tình huống thật', d: 'Game trộn tin nhắn, cuộc gọi lừa đảo với tin thật (ngân hàng báo số dư thật, người thân nhắn thật). Có tình huống thật thì mới đo được người chơi có nghi ngờ quá mức hay không.' },
      { t: 'Hit, Miss, FA, CR', d: 'Bốn kết cục của một quyết định. Hit: tình huống lừa, người chơi nhận ra. Miss: tình huống lừa, người chơi tin. FA (false alarm, báo động nhầm): tình huống thật mà người chơi cho là lừa. CR (correct rejection): tình huống thật, người chơi tin đúng.' },
      { t: 'Lần thử đầu / làm lại', d: 'Câu sai sẽ quay lại cuối bài. "Lần đầu" là lần gặp đầu tiên, phản ánh năng lực thật nhất. "Làm lại" thường cao hơn vì người chơi vừa xem lời giải.' },
      { t: 'Người chơi được tính', d: 'Chỉ người từ 12 tuổi đã đồng ý góp dữ liệu ở màn chào mới gửi nhật ký chơi về. Mã người chơi là mã ẩn danh.' },
    ],
  },
  {
    id: 'tong', h: 'Tab Tổng quan',
    terms: [
      { t: 'Người chơi', d: 'Số mã người chơi khác nhau đã gửi ít nhất một dòng nhật ký.', read: 'Dòng nhỏ "người quay lại ≥ 2 ngày" là số người chơi ở ít nhất hai ngày khác nhau, cho biết mức gắn bó.' },
      { t: 'Quyết định', d: 'Tổng số quyết định. "/ người" là số quyết định trung bình mỗi người.' },
      { t: 'Lượt chơi', d: 'Số lần mở một bài, thử thách hay ải trùm. "Trung vị … phút" là độ dài một lượt ở người đứng giữa: một nửa số lượt ngắn hơn, một nửa dài hơn. Dùng trung vị vì vài lượt bỏ quên máy dài hàng giờ sẽ kéo trung bình lệch.' },
      { t: 'Tỉ lệ đúng', d: 'Số quyết định đúng chia tổng số quyết định. Kèm tỉ lệ ở lần thử đầu và ở lần làm lại.' },
      { t: 'Nhận ra lừa đảo (H, hit rate)', d: 'H = số Hit / số tình huống lừa. Trong 100 tình huống lừa, người chơi nhận ra bao nhiêu.', read: 'Càng cao càng tốt.' },
      { t: 'Nghi nhầm tin thật (F, false alarm rate)', d: 'F = số FA / số tình huống thật. Trong 100 tình huống thật, người chơi nghi oan bao nhiêu.', read: 'Càng thấp càng tốt. H cao mà F cũng cao nghĩa là người chơi nghi mọi thứ, chưa thật sự phân biệt được.' },
      { t: 'd′ (d-prime), khả năng phân biệt', d: 'Theo lý thuyết phát hiện tín hiệu: d′ = z(H) − z(F), trong đó z là hàm ngược của phân phối chuẩn. Đo khả năng tách lừa ra khỏi thật, không phụ thuộc người chơi dễ tin hay đa nghi.', read: '0: đoán mò. Khoảng 1: khá. Từ 2: rất tốt. Âm: trả lời ngược.' },
      { t: 'c, xu hướng trả lời', d: 'c = −(z(H) + z(F)) / 2. Cho biết người chơi nghiêng về phía nào khi chưa chắc.', read: 'Âm: đa nghi, hay bấm "lừa đảo". Dương: dễ tin, hay bấm "an toàn". Gần 0: cân bằng.' },
      { t: 'Hiệu chỉnh log-linear', d: 'Khi H hoặc F bằng đúng 0 hay 1 thì z vô cực. Trang này dùng H = (Hit + 0,5) / (số lừa + 1) và F = (FA + 0,5) / (số thật + 1) (Hautus, 1995) để luôn tính được.' },
      { t: 'Thời gian phản hồi', d: 'Trung vị số giây từ lúc tình huống hiện ra tới lúc người chơi trả lời.' },
      { t: 'Hoàn thành bài', d: 'Tỉ lệ bài học kết thúc thắng (còn tim). "Bỏ dở" là tỉ lệ lượt chơi người chơi thoát giữa chừng.' },
      { t: 'Hết giờ ở cuộc gọi', d: 'Tỉ lệ cuộc gọi giả lập mà người chơi để hết đồng hồ không quyết định. Cao thì cuộc gọi đang gây áp lực quá mức hoặc khó hiểu.' },
      { t: 'Hỏi người thân', d: 'Số lần người chơi gửi link "Gọi người thân". "Đúng khi có lời khuyên" là tỉ lệ đúng ở các quyết định có lời khuyên của người thân.' },
      { t: 'Đường cong học', d: 'Xếp quyết định của mỗi người theo thứ tự (câu thứ 1–10, 11–20…), rồi tính tỉ lệ đúng và d′ của từng khoảng trên mọi người.', read: 'Đường đi lên nghĩa là chơi càng nhiều càng giỏi. Các khoảng sau có ít người hơn (ít người chơi tới câu thứ 200) nên dao động nhiều hơn.' },
    ],
  },
  {
    id: 'nhom', h: 'Tab So sánh nhóm',
    terms: [
      { t: 'Chiều so sánh', d: 'Chia quyết định theo nhóm tuổi, chương, dạng câu, chế độ chơi, độ khó, loại tình huống, nhóm thủ đoạn hoặc kênh tiếp xúc, rồi tính H, F, d′, c cho từng nhóm.', read: 'Đây là số mô tả, chưa phải kiểm định. Nhóm có ít câu (cột "Số câu" nhỏ) thì số dao động mạnh, đừng kết luận vội.' },
      { t: 'BKT (Bayesian Knowledge Tracing)', d: 'Mô hình ước lượng xác suất người chơi đã nắm vững một nhóm thủ đoạn, cập nhật sau từng câu. Game dùng nó để chọn câu thích ứng: ưu tiên nhóm người chơi còn yếu.' },
      { t: 'P(L)', d: 'Xác suất đã nắm vững. Đạt thành thạo khi P(L) ≥ 95%.' },
      { t: 'P(L0), P(T), P(S), P(G)', d: 'Bốn tham số BKT. L0: xác suất đã biết từ trước khi chơi. T: xác suất học được sau mỗi câu. S (slip): biết rồi mà vẫn trả lời sai do sơ ý. G (guess): chưa biết mà đoán đúng.', read: 'Khi đủ dữ liệu (≥ 300 câu, ≥ 20 chuỗi), trang ước lượng lại bốn tham số từ dữ liệu thật bằng cực đại hóa likelihood. Log-likelihood lớn hơn (gần 0 hơn) nghĩa là bộ tham số mới khớp dữ liệu tốt hơn.' },
      { t: 'Số câu để thành thạo', d: 'Trung vị số câu một người cần trả lời trong nhóm thủ đoạn đó trước khi P(L) chạm 95%.' },
    ],
  },
  {
    id: 'cau', h: 'Tab Câu hỏi',
    terms: [
      { t: 'Độ khó p', d: 'Tỉ lệ lượt trả lời đúng câu đó. Tên gọi ngược nghĩa: p cao là câu dễ.', read: 'Câu tốt cho việc đo thường có p khoảng 30–80%.' },
      { t: 'Độ phân biệt', d: 'Tương quan giữa việc đúng/sai câu này với tỉ lệ đúng của người đó ở các câu còn lại. Cho biết câu có tách được người giỏi và người yếu không.', read: 'Từ 0,3: tốt. 0,1–0,3: tạm. Dưới 0,1 hoặc âm: câu có vấn đề (đáp án mơ hồ, đánh đố, hoặc người giỏi lại hay sai).' },
      { t: 'Cảnh báo', d: 'Chỉ gắn khi câu có ít nhất 10 lượt. "Quá dễ": p > 95%. "Quá khó": p < 20%. "Phân biệt kém": độ phân biệt < 0,1.' },
      { t: 'Biểu đồ độ khó × độ phân biệt', d: 'Mỗi chấm một câu có ít nhất 5 lượt. Câu tốt nằm giữa theo chiều ngang và cao theo chiều dọc. Chấm dưới đường 0 cần xem lại ngay.' },
    ],
  },
  {
    id: 'nguoi', h: 'Tab Người chơi',
    terms: [
      { t: 'Các cột H, F, d′, c', d: 'Giống tab Tổng quan nhưng tính riêng cho từng người.' },
      { t: 'Tiến bộ', d: 'Tỉ lệ đúng ở tối đa 10 câu cuối trừ tỉ lệ đúng ở tối đa 10 câu đầu của người đó. Chỉ tính khi người đó có từ 20 quyết định.', read: 'Dương là tiến bộ. Đây là số mô tả từng người, chưa loại được việc câu sau dễ hơn câu đầu.' },
      { t: 'Lượt, Ngày', d: 'Số lượt chơi và số ngày khác nhau người đó có chơi.' },
    ],
  },
  {
    id: 'pt', h: 'Tab Pre-test, Mid-test, Post-test',
    intro: 'Thiết kế một nhóm, đo ba lần: Pre-test lúc bắt đầu, Mid-test sau 7 ngày, Post-test sau 14 ngày, tính từ lúc nộp Pre-test. Mọi tài khoản đang tham gia nghiên cứu đều chơi game giữa các lần đo. Phần khảo sát (TT, TX, NT, AWA, DET, RES, PRE) giống nhau cả ba lần. 15 câu kiến thức KT mỗi lần một đề khác nhau nhưng cùng cấu trúc (4 câu khái niệm, 4 câu đúng/sai nhiều đáp án, 7 câu tình huống). Mọi thống kê chỉ tính tài khoản đang đồng ý nghiên cứu. Ai rút lại đồng ý thì bị loại khỏi phân tích nhưng vẫn hiện trong danh sách bên dưới.',
    terms: [
      { t: 'Điểm kiến thức (KT)', d: 'Số câu KT làm đúng, từ 0 đến 15. Câu nhiều đáp án (KT5–KT8) chỉ tính đúng khi chọn đủ mọi ý đúng và không chọn thừa.', read: 'Pre, Mid, Post là ba đề khác nhau. Điểm tăng có thể một phần do đề sau dễ hơn chứ không hẳn do học được. Xem cột p ở bảng phân tích câu để so độ khó từng đề.' },
      { t: 'AWA, DET, RES, PRE', d: 'Bốn nhóm năng lực tự đánh giá trên thang Likert 1–5. AWA: nhận thức về lừa đảo. DET: phát hiện dấu hiệu. RES: ứng phó khi gặp lừa đảo. PRE: phòng ngừa. Điểm mỗi nhóm là trung bình 3 câu của nhóm đó. Điểm tự đánh giá tính riêng, không cộng vào điểm kiến thức.' },
      { t: 'Tới hạn, đang trễ', d: '"Tới hạn" là số người đã qua mốc 7 ngày (Mid) hoặc 14 ngày (Post). "Đang trễ" là số người đã tới hạn mà chưa nộp. Người trễ bị đưa về trang làm bài mỗi lần mở game. Ai để quá 14 ngày mới quay lại thì làm Mid-test trước rồi làm tiếp Post-test.' },
      { t: 'Pre → Mid, Pre → Post', d: 'Trung vị số ngày thực tế từ lúc nộp Pre-test tới lúc nộp Mid/Post. Hẹn là 7 và 14 ngày. Số lệch nhiều thì cần ghi rõ trong báo cáo vì khoảng cách giữa các lần đo không đều.' },
      { t: 'Thống kê mô tả', d: 'n: số người làm bài đó. M: trung bình. SD: độ lệch chuẩn, cho biết điểm phân tán rộng hay hẹp quanh trung bình. Mdn: trung vị. Min–Max: điểm thấp nhất và cao nhất.', read: 'Mỗi lần đo có thể có số người khác nhau, vì Mid và Post chỉ có người đã tới hạn. Muốn so sánh thì xem các bảng kiểm định, những bảng đó chỉ dùng người làm đủ.' },
      { t: 'ANOVA đo lặp (repeated-measures ANOVA)', d: 'Kiểm định xem trung bình ba lần đo có khác nhau không, trên những người làm đủ cả ba bài. Đây là kiểm định chính của thiết kế ba lần đo.', read: 'F(df1, df2): tỉ số giữa biến thiên do thời điểm đo và biến thiên còn lại. Với 3 lần đo và n người: df1 = 2, df2 = 2(n − 1). p < 0,05 nghĩa là có ít nhất một lần đo khác các lần còn lại. Muốn biết lần nào khác thì xem bảng so sánh từng cặp. Báo cáo mẫu: F(2, 58) = 12,40, p < 0,001, η²p = 0,30.' },
      { t: 'ε Greenhouse–Geisser và p (GG)', d: 'ANOVA đo lặp giả định "cầu" (sphericity): phương sai của hiệu giữa mọi cặp lần đo bằng nhau. ε đo mức vi phạm, từ 1/(k−1) = 0,5 (vi phạm nặng) tới 1 (không vi phạm). p (GG) là p sau khi nhân df với ε.', read: 'Quy ước hay dùng: ε < 0,75 thì báo cáo p (GG). ε ≥ 0,75 dùng p thường (hoặc hiệu chỉnh Huynh–Feldt trong SPSS).' },
      { t: 'η²p (eta bình phương riêng phần)', d: 'Hệ số ảnh hưởng của ANOVA: phần biến thiên do thời điểm đo trên tổng biến thiên do thời điểm cộng sai số.', read: 'Theo Cohen: 0,01 nhỏ · 0,06 vừa · 0,14 lớn.' },
      { t: 't-test cặp (paired t-test)', d: 'So sánh hai lần đo trên cùng người: Pre → Mid, Mid → Post, Pre → Post. Chỉ dùng người làm đủ hai bài đó. Hiệu = điểm lần sau − điểm lần trước, dương là tăng.', read: 't(df): giá trị kiểm định với df = n − 1. Báo cáo mẫu: t(29) = 3,12, p = 0,004, d = 0,57.' },
      { t: 'KTC 95% (khoảng tin cậy 95%)', d: 'Khoảng chứa hiệu trung bình thật của tổng thể với độ tin cậy 95%.', read: 'Khoảng không chứa 0 thì hiệu có ý nghĩa ở mức 0,05. Khoảng càng hẹp thì ước lượng càng chắc.' },
      { t: 'p và p Bonferroni', d: 'p là xác suất thấy hiệu lớn cỡ này nếu thật ra không có thay đổi gì. Mỗi chỉ số được so 3 cặp, làm 3 kiểm định thì khả năng "trúng" một kết quả có ý nghĩa do may rủi tăng lên. Bonferroni nhân p với 3 (tối đa 1) để bù lại.', read: 'Kết luận theo cột p Bonferroni. Dấu sao: * p < 0,05 · ** p < 0,01 · *** p < 0,001.' },
      { t: 'd của Cohen (dz)', d: 'Hệ số ảnh hưởng của t cặp: hiệu trung bình chia độ lệch chuẩn của hiệu. Cho biết thay đổi lớn tới đâu, không phụ thuộc cỡ mẫu như p.', read: '0,2 nhỏ · 0,5 vừa · 0,8 lớn. Mẫu lớn thì hiệu rất nhỏ vẫn có p < 0,05, nên luôn báo cáo kèm d.' },
      { t: 'Wilcoxon có dấu (z, r)', d: 'Kiểm định phi tham số thay cho t cặp. Không cần hiệu có phân phối chuẩn, hợp với thang Likert và mẫu nhỏ (dưới 30 người). Cặp có hiệu bằng 0 bị bỏ, giống SPSS. z tính theo xấp xỉ chuẩn có hiệu chỉnh hạng trùng, không hiệu chỉnh liên tục (giống SPSS). r = z / √n là hệ số ảnh hưởng.', read: 'r: 0,1 nhỏ · 0,3 vừa · 0,5 lớn. Nếu t cặp và Wilcoxon cùng kết luận thì kết quả vững. Nếu khác nhau thì tin Wilcoxon hơn khi mẫu nhỏ hoặc phân phối lệch.' },
      { t: 'Cronbach α và KR-20 (độ tin cậy)', d: 'Đo mức các câu trong một thang đo cùng đo một thứ (độ nhất quán nội tại). Với các nhóm năng lực (3 câu Likert) dùng Cronbach α. Với 15 câu KT chấm 0/1 thì cùng công thức đó gọi là KR-20.', read: 'Từ 0,7: chấp nhận được. Từ 0,8: tốt. Thang chỉ 3 câu thường cho α thấp hơn dù câu tốt, nên ghi rõ số câu khi báo cáo. α âm thường do có câu ngược chiều hoặc quá ít người.' },
      { t: 'Phân tích câu kiến thức (p, D)', d: 'Cho từng câu KT ở từng lần đo. p: tỉ lệ làm đúng. D: tương quan giữa câu đó với tổng điểm các câu còn lại (tương quan câu–tổng đã hiệu chỉnh).', read: 'Ô tô màu là câu nên xem lại: p > 95% hoặc p < 20% (quá dễ, quá khó), D < 0,2 (phân biệt kém). Mỗi lần đo là một đề khác nhau nên KT1 của Pre và KT1 của Post là hai câu khác nhau, chỉ so trong cùng cột.' },
      { t: 'Biểu đồ phân bố điểm kiến thức', d: 'Số người theo từng mức điểm 0–15 ở mỗi lần đo. Biểu đồ này tính mọi tài khoản đã nộp bài, kể cả người đã rút đồng ý.' },
    ],
  },
  {
    id: 'bao-cao', h: 'Nên báo cáo thế nào',
    terms: [
      { t: 'Thứ tự', d: '1) Mô tả mẫu: số tài khoản, số người làm từng bài, số ngày thực tế giữa các lần đo. 2) Độ tin cậy của thang đo ở Pre-test. 3) Bảng mô tả M (SD) ba lần đo. 4) ANOVA đo lặp cho từng chỉ số. 5) Nếu ANOVA có ý nghĩa thì báo cáo so sánh từng cặp có hiệu chỉnh Bonferroni, kèm KTC 95% và d. 6) Wilcoxon để kiểm tra độ vững.' },
      { t: 'Giới hạn cần nêu', d: 'Không có nhóm đối chứng, nên tiến bộ có thể một phần do làm quen với dạng bài hoặc do thời gian, không chỉ do game. Ba đề KT khác nhau chưa được cân bằng độ khó bằng thực nghiệm, nên chênh lệch điểm kiến thức giữa các lần đo gồm cả phần học được lẫn phần khác độ khó giữa hai đề. So bảng p ở mỗi lần đo; phần tự đánh giá AWA, DET, RES, PRE dùng cùng một bộ câu nên không bị vấn đề này. Người tự nguyện làm đủ ba lần có thể là người hứng thú hơn (thiên lệch rơi mẫu).' },
      { t: 'Chạy lại trong SPSS', d: 'Tải file .sav ở mục Xuất dữ liệu bên dưới bảng. Mỗi tài khoản một dòng. Cột Pre-test giữ nguyên mã (KT_diem, AWA_tb…), Mid-test thêm _mid, Post-test thêm _post. ANOVA đo lặp: Analyze › General Linear Model › Repeated Measures, factor 3 mức, đưa KT_diem, KT_diem_mid, KT_diem_post vào. t cặp: Analyze › Compare Means › Paired-Samples T Test. Wilcoxon: Analyze › Nonparametric Tests › Legacy Dialogs › 2 Related Samples. Độ tin cậy: Analyze › Scale › Reliability Analysis.' },
    ],
  },
  {
    id: 'mp', h: 'Tab Mô phỏng',
    terms: [
      { t: 'Hải tặc tấn công', d: 'Tình huống do AI sinh, thỉnh thoảng xuất hiện giữa bài. Không tính vào câu trả lời, BKT hay mọi bảng số liệu ở đây (sự kiện ghi riêng loại "pirate"). Tài khoản đang thực nghiệm không bao giờ gặp.' },
      { t: 'Người học ảo', d: 'Mô phỏng nhiều người học với tham số BKT ngẫu nhiên, cho chơi theo ba cách chọn câu (cố định, ngẫu nhiên, thích ứng BKT) để so cách nào giúp nắm vững nhanh hơn.' },
      { t: 'Số câu tới khi nắm đủ', d: 'Số câu trung bình (và trung vị) người học ảo cần để thật sự nắm mọi nhóm thủ đoạn. Càng ít càng tốt.' },
      { t: 'BKT báo thành thạo sau', d: 'Số câu tới khi mô hình BKT tin là đã nắm. So với cột trước để biết mô hình báo sớm hay muộn so với thực tế.' },
      { t: 'Đã nắm, d′, F sau 30 câu', d: 'Kết quả sau đúng 30 câu: tỉ lệ người học ảo đã nắm hết, khả năng phân biệt, tỉ lệ nghi nhầm.' },
    ],
  },
]
</script>

<template>
  <div class="gl">
    <nav class="toc" aria-label="Mục lục"><a v-for="s in SECTIONS" :key="s.id" :href="`#gl-${s.id}`">{{ s.h }}</a></nav>
    <section v-for="s in SECTIONS" :id="`gl-${s.id}`" :key="s.id" class="sec">
      <h2>{{ s.h }}</h2>
      <p v-if="s.intro" class="intro">{{ s.intro }}</p>
      <dl>
        <template v-for="x in s.terms" :key="x.t">
          <dt>{{ x.t }}</dt>
          <dd>{{ x.d }}<p v-if="x.read" class="read"><b>Cách đọc:</b> {{ x.read }}</p></dd>
        </template>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.gl { max-width: 860px; }
.toc { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-bottom: 18px; font-size: 14px; }
.toc a { color: var(--brand); text-decoration: none; }
.sec { background: var(--card); border: 2px solid var(--border); border-radius: 16px; padding: 18px 20px; margin-bottom: 16px; scroll-margin-top: 16px; }
h2 { font-size: 18px; margin: 0 0 10px; color: var(--heading); }
.intro { margin: 0 0 12px; line-height: 1.6; }
dt { font-weight: 800; margin-top: 14px; }
dd { margin: 4px 0 0; line-height: 1.6; }
.read { margin: 6px 0 0; padding: 8px 12px; border-radius: 10px; background: var(--brand-soft); }
</style>
