import { h, toast, confirmBox } from '../ui.js';
import { getSettings, setSettings, exportBackup, importBackup, loadLocalData, wipeAll, hasOwnData } from '../store.js';
import { modal } from '../ui.js';
import { viVoices, onVoicesReady, speakText } from '../speech.js';
import { toggle } from './common.js';
import { hasVoicePack, VOICE_NAME } from '../voice.js';
import { isOn } from '../features.js';
import { installSteps } from '../install.js';
import { lockSteps } from './guide.js';

export function settingsView(root) {
  const s = getSettings();
  const voiceBox = h('div.field');

  function drawVoices() {
    const vs = viVoices();
    // Đang dùng giọng có sẵn của app thì không cần cảnh báo máy thiếu giọng tiếng Việt
    const packOn = hasVoicePack() && getSettings().voicePack !== false;
    voiceBox.replaceChildren(
      h('span', packOn ? 'Giọng của máy (dùng cho câu app chưa có sẵn)' : 'Giọng đọc của máy'),
      vs.length || packOn
        ? h('select.input', { onchange: (e) => setSettings({ voiceURI: e.target.value }) },
          vs.length ? vs.map((v) => h('option', { value: v.voiceURI, selected: v.voiceURI === s.voiceURI }, v.name))
            : [h('option', 'Máy chưa có giọng tiếng Việt')])
        : h('p.warn', 'Máy này chưa có giọng đọc tiếng Việt. '
          + (isOn('library') ? 'Cô có thể ghi âm giọng mình cho từng thẻ ở “Thư viện thẻ”, hoặc cài' : 'Hãy cài')
          + ' giọng tiếng Việt trong cài đặt của máy (Android: Chuyển văn bản thành giọng nói; iPhone/iPad: Trợ năng › Nội dung được đọc › Giọng nói).'),
    );
  }
  onVoicesReady(drawVoices);
  drawVoices();

  const seg = (label, key, opts) => h('div.seg', h('span', label), ...opts.map(([v, t]) =>
    h('button.btn', { type: 'button', class: s[key] === v ? 'on' : '', onclick: (e) => {
      s[key] = v; setSettings({ [key]: v });
      e.currentTarget.parentNode.querySelectorAll('.btn').forEach((b) => b.classList.toggle('on', b === e.currentTarget));
    } }, t)));

  const rateOut = h('output', s.rate.toFixed(2));
  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!(await confirmBox('Nhập sao lưu sẽ ghi đè cài đặt và các bảng hiện tại trên máy này. Tiếp tục?', 'Nhập'))) return;
    try {
      await importBackup(JSON.parse(await f.text()));
      await loadLocalData();
      toast('Đã nhập sao lưu');
      setTimeout(() => location.reload(), 800);
    } catch (err) { toast('Không nhập được: ' + err.message, 4000); }
  } });

  async function downloadBackup() {
    const data = await exportBackup();
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `aac-lop-em-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove();
    setSettings({ lastBackup: Date.now() });
  }

  // Hộp xác nhận xoá: nói rõ mất những gì, gợi ý sao lưu trước, nút xoá màu đỏ
  function askWipe() {
    const m = modal(h('div.confirm.wipe-confirm',
      h('h2', '🗑 Xoá hết dữ liệu trên máy này?'),
      h('p', 'Sẽ xoá: tên bé, các bảng và thẻ cô đã chọn, thẻ tự tạo, ảnh chụp, giọng ghi âm và cài đặt. App trở lại như lúc mới cài, và sẽ hỏi lại mật mã.'),
      h('p.warn', h('b', 'Không lấy lại được'), ' sau khi xoá. Nếu còn cần, hãy xuất sao lưu trước.'),
      h('div.wipe-actions',
        hasOwnData() && h('button.btn', { type: 'button', onclick: downloadBackup }, '⬇ Xuất sao lưu trước'),
        h('button.btn', { type: 'button', onclick: () => m.close() }, 'Thôi, không xoá'),
        h('button.btn.danger-solid', { type: 'button', onclick: async (e) => {
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = 'Đang xoá…';
          await wipeAll();
          location.replace(location.pathname + '#/');
          location.reload();
        } }, 'Xoá hết dữ liệu'))));
  }

  root.append(
    h('section.panel',
      h('h2', 'Bé'),
      h('label.field', h('span', 'Tên của bé'),
        h('input.input', { value: s.childName || '', maxlength: 30, placeholder: 'Ví dụ: Nam',
          oninput: (e) => setSettings({ childName: e.target.value.trim() }) })),
      h('a.btn', { href: '#/welcome' }, '👋 Xem lại màn hình chào'),
    ),
    h('section.panel',
      h('h2', 'Thẻ hình'),
      seg('Cỡ thẻ:', 'cardSize', [['s', 'Nhỏ'], ['m', 'Vừa'], ['l', 'To']]),
      toggle('Hiện chữ dưới hình', s.showLabels, (v) => setSettings({ showLabels: v }), 'Nên bật để cháu làm quen chữ cùng hình.'),
      toggle('Chữ in hoa', s.upper, (v) => setSettings({ upper: v })),
      toggle('Giảm chuyển động', s.lowMotion, (v) => setSettings({ lowMotion: v }),
        'Tắt rung, phóng to và hiệu ứng trượt. Nên bật cho bé dễ bị kích thích hoặc khó chịu với chuyển động.'),
      toggle('Bắn pháo hoa khi bé làm xong bài', s.confetti !== false, (v) => setSettings({ confetti: v }),
        'Pháo hoa giấy nhẹ, khoảng 2 giây, không có tiếng. Tự tắt khi bật “Giảm chuyển động”.'),
    ),
    h('section.panel',
      h('h2', 'Giọng đọc'),
      toggle('Đọc to khi chạm thẻ', s.speak, (v) => setSettings({ speak: v })),
      hasVoicePack() && toggle(`Dùng giọng đọc có sẵn (cô ${VOICE_NAME})`, s.voicePack !== false, (v) => { setSettings({ voicePack: v }); drawVoices(); },
        'Giọng giống nhau trên mọi máy, đọc được cả khi máy không có giọng tiếng Việt và khi không có mạng. Tắt để dùng giọng của máy.'),
      isOn('library') && toggle('Ưu tiên giọng cô đã ghi âm', s.preferRecording, (v) => setSettings({ preferRecording: v })),
      voiceBox,
      h('label.field', h('span', 'Tốc độ đọc ', rateOut),
        h('input', { type: 'range', min: 0.5, max: 1.3, step: 0.05, value: s.rate, oninput: (e) => {
          rateOut.textContent = (+e.target.value).toFixed(2); setSettings({ rate: +e.target.value });
        } })),
      h('button.btn', { type: 'button', onclick: () => speakText('Tôi muốn chơi xích đu') }, '▶ Nghe thử'),
    ),
    h('section.panel',
      h('h2', 'Sao lưu / chuyển sang máy khác'),
      h('p.muted', 'Mọi dữ liệu (thẻ của cô, ảnh, giọng ghi âm, các bảng) chỉ nằm trên máy này. Xuất tệp sao lưu để chuyển sang máy khác hoặc phòng khi xoá dữ liệu trình duyệt.'),
      h('div.row.wrap',
        h('button.btn.primary', { type: 'button', onclick: downloadBackup }, '⬇ Xuất sao lưu'),
        h('button.btn', { type: 'button', onclick: () => fileIn.click() }, '⬆ Nhập sao lưu'),
        fileIn),
    ),
    h('section.panel',
      h('h2', 'Nguồn hình và giọng đọc'),
      h('p', 'Các hình thẻ có sẵn là ký hiệu của ', h('b', 'ARASAAC'), ', tác giả Sergio Palao, thuộc sở hữu của Chính phủ Aragón (Tây Ban Nha). Hình được chia sẻ theo giấy phép ',
        h('a', { href: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.vi', target: '_blank', rel: 'noopener' }, 'Creative Commons BY-NC-SA'),
        ': được dùng và in miễn phí, cần ghi nguồn, không dùng để bán.'),
      h('p.muted', 'Xem thêm hình tại ', h('a', { href: 'https://arasaac.org', target: '_blank', rel: 'noopener' }, 'arasaac.org'), '. Thẻ cô tự chụp là của cô.'),
      h('p', 'Giọng đọc có sẵn: tạo bằng ', h('a', { href: 'https://github.com/pnnbao97/VieNeu-TTS', target: '_blank', rel: 'noopener' }, 'VieNeu-TTS'),
        ` (giọng ${VOICE_NAME}) của tác giả Phạm Nguyễn Ngọc Bảo, giấy phép Apache 2.0.`),
    ),
    h('section.panel',
      h('h2', 'Cài app, khoá máy cho bé'),
      h('p', 'Xem cách cài app ra màn hình chính và khoá máy để bé không thoát ra ngoài.'),
      ...(isOn('guide')
        ? [h('a.btn', { href: '#/guide?khoa-may' }, '🧭 Mở hướng dẫn')]
        : [h('h3', 'Cài app vào máy'), installSteps(), h('h3', 'Khoá máy'), ...lockSteps()])),
    h('section.panel.danger-zone',
      h('h2', 'Xoá dữ liệu'),
      h('p.muted', 'Xoá mọi thứ app đã lưu trên máy này (các bảng, thẻ tự tạo, ảnh, giọng ghi âm, cài đặt) để bắt đầu lại từ đầu. Nên dùng khi đưa máy cho người khác.'),
      h('button.btn.danger', { type: 'button', onclick: askWipe }, '🗑 Xoá dữ liệu trên máy này')),
  );
}
