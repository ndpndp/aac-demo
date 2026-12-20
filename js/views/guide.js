// Hướng dẫn: chọn công cụ theo khó khăn của bé, cài app, khoá máy, lưu ý.
import { h } from '../ui.js';
import { installSteps, isIOS, isAndroid } from '../install.js';
import { isOn } from '../features.js';

const SITUATIONS = [
  { q: 'Bé chưa nói được mình muốn gì, hay kéo tay người lớn, la hét hoặc ném đồ.',
    tools: [['#/choice', '👆 Bảng lựa chọn'], ['#/sentence', '🙋 Thanh câu “Tôi muốn”']],
    tip: 'Bắt đầu với 2 hình: một thứ bé rất thích và một thứ bé không thích. Bé chọn xong thì đưa ngay thứ đó cho bé.' },
  { q: 'Bé không chịu làm việc bé không thích (tắm, ngồi vào bàn, ăn cơm).',
    tools: [['#/first-then', '1️⃣ Đầu tiên – Sau đó']],
    tip: '“Sau đó” phải là thứ bé thật sự thích. Bé làm xong việc đầu thì cho ngay việc sau, không bắt bé chờ.' },
  { q: 'Bé lo lắng, ăn vạ khi chuyển từ việc này sang việc khác, hoặc khi lịch thay đổi.',
    tools: [['#/schedule', '🗓️ Thời gian biểu']],
    tip: 'Trước mỗi việc, chỉ vào hình cho bé thấy việc sắp làm. Khi có thay đổi, báo trước bằng hình “không” và hình việc thay thế.' },
  { q: 'Bé hay hỏi mãi “bao giờ đến…”, hoặc khó chịu khi có ngày khác thường (ngày nghỉ, sinh nhật, đi chơi).',
    tools: [['#/calendar', '📅 Lịch tháng']],
    tip: 'Đánh dấu ngày đặc biệt trên lịch. Mỗi sáng cùng bé xem: hôm nay là ngày gì, còn mấy ngày nữa.' },
  { q: 'Bé quên thứ tự các bước khi tự làm một việc (rửa tay, đánh răng, mặc đồ, đi vệ sinh).',
    tools: [['#/sequence', '🪜 Chuỗi hoạt động']],
    tip: 'Đặt máy ngay chỗ làm việc đó. Bé thuộc bước nào thì đánh dấu “đã thuộc” để ẩn hình bước đó.' },
  { q: 'Bé sắp gặp tình huống mới hoặc khó (đi khám, cắt tóc, lớp mới), hoặc hay la hét, giành đồ chơi.',
    tools: [['#/story', '📖 Câu chuyện xã hội']],
    tip: 'Đọc truyện cùng bé ở chỗ yên tĩnh, trước khi tình huống xảy ra. Đọc 1–2 lần và làm mẫu điều bé nên làm.' },
  { q: 'Bé đã chọn được hình, cần học nói thành câu (“tôi muốn…”, “tôi thấy…”).',
    tools: [['#/sentence', '🙋 Thanh câu “Tôi muốn”']],
    tip: 'Không hỏi “Con muốn gì?”. Chờ bé tự ghép câu, rồi đọc to cùng bé và đưa đồ cho bé.' },
  { q: 'Bé nói được ít từ, cần thêm từ để xin thêm, nhờ giúp, từ chối.',
    tools: [['#/ald', '🗣️ Bảng từ giao tiếp']],
    tip: 'Người lớn chỉ vào bảng và nói mẫu thật nhiều lần (ví dụ “nữa”, “giúp”) trong lúc chơi và ăn.' },
  { q: 'Bé chưa hiểu các từ như “ở trên”, “ở trong”, “to”, “nhiều”, hay chưa gọi tên được cảm xúc.',
    tools: [['#/concepts', '🧩 Học khái niệm']],
    tip: 'Dạy từng khái niệm một với đồ vật thật trước, rồi chơi trên app lần lượt 4 bước. Bé làm tốt bước này rồi mới sang bước sau.' },
  { q: 'Muốn dạy bé thêm từ, phân loại đồ vật, hiểu công dụng đồ vật, nói câu dài hơn.',
    tools: [['#/lessons', '📚 Bài tập ngôn ngữ và tư duy']],
    tip: 'Đi từ Cấp 1 lên Cấp 3. Trong mỗi bài, bé tự làm đúng khoảng 8/10 ba buổi liền thì mới sang bước sau.' },
  { q: 'Muốn dùng thẻ giấy thật (bé còn nhỏ, chưa dùng được máy, hoặc tập trao thẻ).',
    tools: [['#/print', '🖨️ In thẻ']],
    tip: 'In thẻ, ép nhựa, dán velcro. Cất thẻ gần nơi dùng để lấy ra nhanh.' },
];

// Hướng dẫn khoá máy (dùng ở trang Hướng dẫn và ở Cài đặt)
export function lockSteps() {
  const lockIOS = h('div.steps',
    h('h3', '📱 iPhone / iPad: “Truy cập được hướng dẫn”'),
    h('ol',
      h('li', 'Vào ', h('b', 'Cài đặt › Trợ năng › Truy cập được hướng dẫn'), ', bật lên và đặt mật mã.'),
      h('li', 'Mở app, vào màn hình của bé.'),
      h('li', 'Bấm ', h('b', '3 lần'), ' vào nút sườn (hoặc nút Home), chọn ', h('b', 'Bắt đầu'), '.'),
      h('li', 'Muốn thoát: bấm lại 3 lần và nhập mật mã.')));
  const lockAndroid = h('div.steps',
    h('h3', '🤖 Android: “Ghim ứng dụng”'),
    h('ol',
      h('li', 'Vào ', h('b', 'Cài đặt › Bảo mật'), ' (tên mục có thể khác tuỳ máy), bật ', h('b', 'Ghim ứng dụng'), '.'),
      h('li', 'Mở app, rồi mở danh sách ứng dụng gần đây.'),
      h('li', 'Bấm vào biểu tượng của app ở trên cùng, chọn ', h('b', 'Ghim'), '.'),
      h('li', 'Muốn thoát: giữ cùng lúc nút Quay lại và nút Tổng quan (hoặc vuốt lên và giữ).')));
  return [
    h('p', 'Trong màn hình của bé, nút Quay lại của máy không thoát được. Người lớn giữ nút ⏏ ở góc trên bên phải ', h('b', '1 giây'), ' để thoát.'),
    h('p', 'Để bé không mở sang ứng dụng khác, bật chức năng khoá có sẵn của máy:'),
    ...(isIOS ? [lockIOS] : isAndroid ? [lockAndroid] : [lockIOS, lockAndroid]),
  ];
}

export function guideView(root) {
  const situations = SITUATIONS
    .map((s) => ({ ...s, tools: s.tools.filter(([href]) => isOn(href)) }))
    .filter((s) => s.tools.length);
  root.append(
    h('section.panel',
      h('h2', 'Bé đang gặp khó khăn gì?'),
      h('p.muted', 'Chọn tình huống giống với bé nhất để biết nên dùng công cụ nào.'),
      ...situations.map((s) => h('details.situation',
        h('summary', s.q),
        h('p', '💡 ', s.tip),
        h('div.row.wrap', s.tools.map(([href, name]) => h('a.btn.primary', { href }, name)))))),
    h('section.panel', { id: 'cai-dat' },
      h('h2', 'Cài app vào máy'),
      installSteps()),
    h('section.panel', { id: 'khoa-may' },
      h('h2', 'Khoá máy để bé không thoát ra ngoài'),
      ...lockSteps()),
    h('section.panel',
      h('h2', 'Giữ an toàn dữ liệu'),
      h('p', 'Thẻ tự tạo, ảnh và giọng ghi âm chỉ nằm trên máy này. Nếu đổi máy, xoá app hoặc xoá dữ liệu trình duyệt thì sẽ mất.'),
      h('p', 'Vào ', h('a', { href: '#/settings' }, 'Cài đặt › Xuất sao lưu'), ' sau mỗi lần tạo thêm thẻ, rồi gửi tệp sao lưu vào Zalo, email hoặc Google Drive để cất giữ.')),
    h('section.panel',
      h('h2', 'Mấy điều nên nhớ'),
      h('ul',
        h('li', 'Người lớn ngồi cùng bé, nhìn bé và đáp lại ngay khi bé chọn thẻ – đó là lúc bé học được rằng “chọn thẻ thì được đáp lại”.'),
        h('li', 'Dùng app vào lúc bé cần nói điều gì đó (lúc ăn, lúc chơi, lúc chuyển việc), không dùng như trò chơi giải trí.'),
        h('li', 'Mỗi lần dùng ngắn thôi, kết thúc khi bé còn vui.'),
        h('li', 'Nên dùng cùng loại thẻ ở nhà và ở lớp. Hỏi cô giáo đang dùng thẻ nào với bé.'),
        h('li', 'App hỗ trợ việc học, không thay thế cô giáo hay chuyên viên âm ngữ trị liệu.'))),
    h('p.foot', 'Nội dung hướng dẫn dựa theo sổ tay “AAC cho lớp học” (nhóm PAAC, 2014).'),
  );
  if (location.hash.includes('?')) {
    const id = location.hash.split('?')[1];
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 50);
  }
}
