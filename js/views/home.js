import { h } from '../ui.js';
import { getSettings, hasOwnData } from '../store.js';
import { isIOS, isInstalled } from '../install.js';
import { isOn } from '../features.js';

const TOOLS = [
  { href: '#/choice', icon: '👆', name: 'Bảng lựa chọn', desc: 'Cháu chỉ vào thứ mình muốn trong 2–6 hình.' },
  { href: '#/first-then', icon: '1️⃣', name: 'Đầu tiên – Sau đó', desc: 'Làm việc này trước, rồi được việc cháu thích.' },
  { href: '#/schedule', icon: '🗓️', name: 'Thời gian biểu', desc: 'Các hoạt động trong ngày, xong thì đánh dấu.' },
  { href: '#/calendar', icon: '📅', name: 'Lịch tháng', desc: 'Ngày đặc biệt trong tháng, còn mấy ngày nữa là đến.' },
  { href: '#/sequence', icon: '🪜', name: 'Chuỗi hoạt động', desc: 'Rửa tay, đánh răng, mặc đồ… làm theo từng bước.' },
  { href: '#/story', icon: '📖', name: 'Câu chuyện xã hội', desc: 'Truyện ngắn có hình: đi khám bệnh, lớp mới, chờ đến lượt…' },
  { href: '#/sentence', icon: '🙋', name: 'Thanh câu "Tôi muốn"', desc: 'Ghép thẻ thành câu và đọc to (PECS giai đoạn IV).' },
  { href: '#/concepts', icon: '🧩', name: 'Học khái niệm', desc: 'Trên – dưới, trong – ngoài, to – nhỏ, nhiều – ít, vui – buồn.' },
  { href: '#/ald', icon: '🗣️', name: 'Bảng từ giao tiếp', desc: 'Các từ chính: muốn, nữa, giúp, không, xong…' },
];
const LESSONS_TILE = { href: '#/lessons', icon: '📚', name: 'Bài tập ngôn ngữ và tư duy', desc: '17 bài: từ vựng, phân loại, công dụng đồ vật, ghép câu.' };
const TEACHER = [
  { href: '#/guide', icon: '🧭', name: 'Hướng dẫn', desc: 'Chọn công cụ hợp với bé, cài app, khoá máy.' },
  { href: '#/library', icon: '🖼️', name: 'Thư viện thẻ', desc: 'Thêm ảnh chụp, đổi tên, ghi âm giọng cô.' },
  { href: '#/print', icon: '🖨️', name: 'In thẻ', desc: 'In thẻ 3–7 cm để ép nhựa, dán velcro.' },
  { href: '#/settings', icon: '⚙️', name: 'Cài đặt', desc: 'Giọng đọc, cỡ thẻ, sao lưu sang máy khác.' },
];

export function homeView(root) {
  const tile = (t) => h('a.tile', { href: t.href },
    h('span.tile-icon', t.icon),
    h('span.tile-text', h('strong', t.name), h('span', t.desc)),
    h('span.tile-go', { 'aria-hidden': 'true' }, '›'));
  const s = getSettings();
  const DAY = 86400000;
  const needBackup = hasOwnData() && Date.now() - (s.lastBackup || 0) > 14 * DAY;
  root.append(...[
    isIOS && !isInstalled() && h('a.banner.warn-banner', { href: isOn('guide') ? '#/guide?cai-dat' : '#/settings?cai-dat' },
      h('b', '📲 Nên cài app ra màn hình chính trước khi tạo thẻ.'),
      h('span', 'Trên iPhone/iPad, thẻ tạo trong Safari không chuyển sang app đã cài và có thể bị xoá nếu lâu không mở. Bấm để xem cách cài.')),
    needBackup && h('a.banner', { href: '#/settings' },
      h('b', '💾 ', s.lastBackup ? 'Đã hơn 2 tuần chưa sao lưu.' : 'Chưa sao lưu lần nào.'),
      h('span', 'Thẻ tự tạo và giọng ghi âm chỉ nằm trên máy này. Bấm để xuất tệp sao lưu.')),
    s.childName && h('p.child-name', '🧒 Bảng của bé ', h('b', s.childName)),
    h('h2.home-hello', 'Hôm nay cô muốn dùng gì?'),
    h('ol.home-steps',
      h('li', h('b', '1'), 'Chọn một công cụ'),
      h('li', h('b', '2'), 'Chuẩn bị thẻ'),
      h('li', h('b', '3'), 'Bấm ', h('strong', '“Cho cháu dùng”'))),
    h('h2.section', '🧒 Công cụ cho bé'),
    h('div.tiles', TOOLS.filter((t) => isOn(t.href)).map(tile)),
    isOn(LESSONS_TILE.href) && h('h2.section', '📚 Bài tập phát triển ngôn ngữ và tư duy'),
    isOn(LESSONS_TILE.href) && h('div.tiles', tile(LESSONS_TILE)),
    h('h2.section', '👩‍🏫 Dành cho cô'),
    h('div.tiles.small', TEACHER.filter((t) => isOn(t.href)).map(tile)),
    h('p.foot', 'Dựa theo sổ tay “AAC cho lớp học” (nhóm PAAC, 2014). Dữ liệu chỉ lưu trên máy này.'),
    h('p.foot.credit', 'Hình: Sergio Palao, ', h('a', { href: 'https://arasaac.org', target: '_blank', rel: 'noopener' }, 'ARASAAC'),
      ' (Chính phủ Aragón), giấy phép ', h('a', { href: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.vi', target: '_blank', rel: 'noopener' }, 'CC BY-NC-SA'), '.'),
    h('p.foot.credit', 'Giọng đọc: ', h('a', { href: 'https://github.com/pnnbao97/VieNeu-TTS', target: '_blank', rel: 'noopener' }, 'VieNeu-TTS'), ' (Apache 2.0).'),
  ].filter(Boolean));
}
