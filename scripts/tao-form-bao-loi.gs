/**
 * Tạo Google Form "CyberSafe: Báo cáo lỗi" và một bảng tính nhận câu trả lời.
 * Cách chạy: script.google.com > Dự án mới > dán toàn bộ file này > chọn hàm taoFormBaoLoi > Chạy > cấp quyền.
 * Xong mở Nhật ký thực thi để lấy link gửi người dùng và link sửa form.
 *
 * Apps Script không tạo được câu hỏi "Tải tệp lên" (Google chưa mở API này),
 * nên script để sẵn chỗ và nhắc bạn thêm câu đó trong trình sửa form (mất khoảng 30 giây).
 */
function taoFormBaoLoi() {
  const form = FormApp.create('CyberSafe: Báo cáo lỗi');
  form
    .setDescription(
      'Cảm ơn bạn đã giúp CyberSafe tốt hơn. Hãy kể lại lỗi bạn gặp càng cụ thể càng tốt, ' +
      'kèm ảnh chụp hoặc video màn hình nếu có. Nhóm thực hiện đề tài sẽ đọc từng phản hồi.'
    )
    .setConfirmationMessage('Đã nhận báo cáo của bạn. Cảm ơn bạn! Ớt sẽ chuyển ngay cho nhóm sửa lỗi.')
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(true)
    .setProgressBar(true);

  // Phần 1: lỗi là gì
  form.addSectionHeaderItem().setTitle('Lỗi bạn gặp');

  form.addMultipleChoiceItem()
    .setTitle('Lỗi thuộc loại nào?')
    .setChoiceValues([
      'Giao diện hiển thị sai, lệch, bị che',
      'Trò chơi bị treo, không bấm được, không chuyển câu',
      'Câu hỏi hoặc đáp án có nội dung sai',
      'Đăng nhập, đăng ký, nhận mã qua email',
      'Chatbot Hỏi Ớt trả lời sai hoặc không trả lời',
    ])
    .showOtherOption(true)
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Mô tả lỗi')
    .setHelpText('Bạn thấy gì, và lẽ ra phải thấy gì?')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Các bước để gặp lại lỗi')
    .setHelpText('Ví dụ: 1. Vào Chương 1, bài 2. 2. Chạm vào đường link trong tin nhắn. 3. Bấm Kiểm tra thì màn hình trắng.');

  form.addMultipleChoiceItem()
    .setTitle('Lỗi ảnh hưởng thế nào?')
    .setChoiceValues(['Nhỏ, vẫn chơi tiếp được', 'Khó chịu, phải thử lại vài lần', 'Không dùng được nữa'])
    .setRequired(true);

  // Phần 2: thiết bị
  form.addPageBreakItem().setTitle('Thiết bị của bạn');

  form.addMultipleChoiceItem()
    .setTitle('Bạn dùng thiết bị gì?')
    .setChoiceValues(['Điện thoại Android', 'iPhone', 'Máy tính bảng', 'Máy tính'])
    .showOtherOption(true)
    .setRequired(true);

  form.addListItem()
    .setTitle('Trình duyệt')
    .setChoiceValues(['Chrome', 'Safari', 'Cốc Cốc', 'Microsoft Edge', 'Firefox', 'Zalo / Facebook (mở link trong ứng dụng)', 'Không rõ']);

  // Phần 3: hình ảnh
  form.addPageBreakItem()
    .setTitle('Ảnh chụp hoặc video')
    .setHelpText('Không bắt buộc, nhưng giúp nhóm sửa lỗi nhanh hơn nhiều.');

  form.addTextItem()
    .setTitle('Link ảnh hoặc video (nếu bạn đã tải lên Google Drive, YouTube...)')
    .setValidation(FormApp.createTextValidation().requireTextIsUrl().setHelpText('Hãy dán một đường link bắt đầu bằng http').build());

  form.addTextItem()
    .setTitle('Email để nhóm báo lại khi đã sửa xong')
    .setHelpText('Không bắt buộc.')
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().setHelpText('Email chưa đúng định dạng').build());

  // Bảng tính nhận câu trả lời
  const sheet = SpreadsheetApp.create('CyberSafe: Báo cáo lỗi (câu trả lời)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Link gửi người dùng (dán vào web): ' + form.getPublishedUrl());
  Logger.log('Link sửa form: ' + form.getEditUrl());
  Logger.log('Bảng tính câu trả lời: ' + sheet.getUrl());
  Logger.log(
    'Việc còn lại: mở link sửa form, sang trang "Ảnh chụp hoặc video", bấm (+) và chọn loại câu hỏi "Tải tệp lên", ' +
    'đặt tên "Tải ảnh hoặc video lỗi", cho phép Hình ảnh và Video, tối đa 5 tệp, 100 MB. ' +
    'Chọn biểu tượng bảng màu (Tùy chỉnh giao diện) để đổi màu chủ đạo sang #00537A cho giống web.'
  );
}
