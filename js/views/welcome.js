// Màn hình chào lần đầu mở app: 4 bước ngắn.
import { h } from '../ui.js';
import { getSettings, setSettings } from '../store.js';
import { speakText, viVoices, onVoicesReady } from '../speech.js';
import { installSteps } from '../install.js';
import { isOn } from '../features.js';
import { hasVoicePack } from '../voice.js';

export function welcomeView(root) {
  const s = getSettings();
  let step = 0;
  const body = h('div.welcome-body');
  const dots = h('div.dots');
  const nav = h('div.row.end.welcome-nav');

  const STEPS = [
    () => [
      h('div.welcome-hero', '💬'),
      h('h2', 'Chào mừng đến với AAC Lớp Em'),
      h('p', 'App giúp bé “nói” bằng hình: bé chạm vào thẻ hình để cho người lớn biết mình muốn gì, và hiểu việc gì sắp diễn ra trong ngày.'),
      h('ul.welcome-list',
        h('li', '👨‍👩‍👧 Người lớn nên ', h('b', 'ngồi cùng bé'), ' khi dùng app và đáp lại ngay khi bé chọn thẻ.'),
        h('li', '🧑‍🏫 App hỗ trợ việc học, ', h('b', 'không thay thế'), ' cô giáo hay chuyên viên âm ngữ trị liệu.'),
        h('li', '🔒 Mọi thứ chỉ lưu trên máy này, không gửi lên mạng.')),
      h('label.field', h('span', 'Tên của bé (không bắt buộc)'),
        h('input.input', { value: s.childName || '', maxlength: 30, placeholder: 'Ví dụ: Nam',
          oninput: (e) => setSettings({ childName: e.target.value.trim() }) })),
    ],
    () => {
      const voiceNote = h('div');
      const drawNote = () => voiceNote.replaceChildren(hasVoicePack()
        ? h('p.muted', 'App có sẵn giọng đọc, nghe giống nhau trên mọi máy, kể cả khi không có mạng.')
        : viVoices().length
        ? h('p.muted', 'Máy có giọng đọc tiếng Việt. Có thể chỉnh tốc độ ở mục Cài đặt.')
        : h('p.warn', 'Máy này chưa có giọng đọc tiếng Việt. '
          + (isOn('library') ? 'Có thể ghi âm giọng người lớn cho từng thẻ ở mục “Thư viện thẻ”, hoặc cài' : 'Hãy cài')
          + ' giọng tiếng Việt trong phần cài đặt của máy.'));
      onVoicesReady(drawNote);
      drawNote();
      return [
        h('div.welcome-hero', '🔊'),
        h('h2', 'Nghe thử giọng đọc'),
        h('p', 'Khi bé chạm vào thẻ, app sẽ đọc to tên thẻ. Bật âm lượng rồi bấm nút dưới đây.'),
        h('button.btn.primary.big', { type: 'button', onclick: () => speakText('Tôi muốn chơi xích đu') }, '▶ Nghe thử'),
        voiceNote,
      ];
    },
    () => [
      h('div.welcome-hero', '📲'),
      h('h2', 'Cài app vào máy'),
      h('p', 'Sau khi cài, app mở toàn màn hình như một ứng dụng và dùng được cả khi không có mạng.'),
      installSteps(),
    ],
    () => [
      h('div.welcome-hero', '🌱'),
      h('h2', 'Bắt đầu từ đâu?'),
      isOn('guide')
        ? h('p', 'Mục ', h('b', '“Hướng dẫn”'), ' ở trang chính giúp chọn công cụ hợp với bé, theo những khó khăn bé đang gặp.')
        : h('p', 'Mỗi công cụ ở trang chính đều có hộp ', h('b', '“Cách dùng”'), ' giải thích từng bước.'),
      h('p', 'Nên bắt đầu ít: 2 hình, vài phút mỗi lần, vào lúc bé vui vẻ. Bé quen rồi mới tăng dần.'),
    ],
  ];

  function draw() {
    body.replaceChildren(...STEPS[step]());
    dots.replaceChildren(...STEPS.map((_, i) => h('span.dot', { class: i === step ? 'on' : '' })));
    const last = step === STEPS.length - 1;
    nav.replaceChildren(...[
      step > 0 && h('button.btn', { type: 'button', onclick: () => { step--; draw(); } }, '‹ Quay lại'),
      h('span.spacer'),
      !last && h('button.btn.ghost', { type: 'button', onclick: finish }, 'Bỏ qua'),
      h('button.btn.primary', { type: 'button', onclick: () => (last ? finish() : (step++, draw())) }, last ? 'Vào trang chính' : 'Tiếp ›'),
    ].filter(Boolean));
    window.scrollTo(0, 0);
  }
  function finish() {
    setSettings({ onboarded: true });
    location.hash = '#/';
  }
  root.append(h('div.welcome', dots, body, nav));
  draw();
}
