// Bật / tắt từng tính năng trên giao diện.
// false = ẩn khỏi trang chính, hướng dẫn, các đường dẫn; ai gõ thẳng địa chỉ cũng được đưa về trang chính.
// Muốn mở lại: đổi false thành true, chạy `python tools/build-sw.py`, commit rồi Push origin.
// Dữ liệu cô / phụ huynh đã tạo không bị ảnh hưởng khi ẩn hay mở.
export const FEATURES = {
  'choice': false,      // Bảng lựa chọn
  'first-then': true,   // Đầu tiên – Sau đó
  'schedule': false,    // Thời gian biểu
  'calendar': false,    // Lịch tháng
  'sequence': false,    // Chuỗi hoạt động
  'story': false,       // Câu chuyện xã hội
  'sentence': false,    // Thanh câu "Tôi muốn"
  'concepts': true,     // Học khái niệm
  'ald': true,          // Bảng từ giao tiếp
  'lessons': true,      // Bài tập phát triển ngôn ngữ và tư duy
  'library': false,     // Thư viện thẻ
  'print': false,       // In thẻ
  'guide': false,       // Hướng dẫn
};

// key: tên tính năng, hoặc đường dẫn kiểu '#/choice/play'
export function isOn(key) {
  const k = String(key).replace(/^#\/?/, '').split(/[/?]/)[0];
  return FEATURES[k] !== false;
}
