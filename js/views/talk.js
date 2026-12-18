// Thanh câu "Tôi muốn" (PECS giai đoạn IV) và Bảng từ giao tiếp (ALD) dùng chung giao diện.
import { h, cardEl, enterChildMode } from '../ui.js';
import { getTool, setTool } from '../store.js';
import { speakCard, speakSequence } from '../speech.js';
import { cardListEditor, tipBox, playBar, toggle, stepTitle } from './common.js';
import { isOn } from '../features.js';

const STARTERS = ['toi-muon', 'toi-co', 'toi-thay'];
const MAX_STRIP = 8;

export function talkSetup(root, mode) {
  const st = getTool(mode);
  const save = () => setTool(mode, st);
  const isSentence = mode === 'sentence';

  root.append(...[
    h('p.lead', isSentence
      ? 'Cháu chạm thẻ để ghép thành câu, rồi chạm “Đọc” để app đọc to cả câu.'
      : 'Bảng gồm những từ dùng được trong nhiều tình huống. Cháu (hoặc cô) chạm vào từ để nói.'),
    isSentence && h('div.options',
      stepTitle(1, 'Chọn thẻ mở đầu câu', 'Chạm để bật / tắt từng thẻ.'),
      h('div.grid.mini-grid', STARTERS.map((id) => cardEl(id, {
        class: st.starters.includes(id) ? 'picked' : 'off',
        badge: st.starters.includes(id) ? h('span.badge', '✓') : null,
        onclick: (e) => {
          st.starters = st.starters.includes(id) ? st.starters.filter((x) => x !== id) : [...st.starters, id];
          save(); root.replaceChildren(); talkSetup(root, mode);
        },
      }))),
      toggle('Tự đặt sẵn thẻ mở đầu', st.autoStarter, (v) => { st.autoStarter = v; save(); },
        'Bật khi cháu mới học. Tắt khi cháu đã tự đặt “Tôi muốn” vào thanh câu.'),
    ),
    stepTitle(isSentence ? 2 : 1, isSentence ? 'Chọn thẻ để ghép câu' : 'Chọn các từ cho bảng',
      'Bấm “＋ Thêm thẻ” để chọn. Chạm vào một thẻ để đổi chỗ hoặc bỏ.'),
    cardListEditor({ ids: st.ids, max: isSentence ? 24 : 30, title: 'Chọn thẻ', onChange: save }),
    tipBox('Mẹo từ sổ tay', isSentence ? [
      'Không gợi ý bằng lời (không hỏi “Con muốn gì?”).',
      'Bắt đầu với 2–3 thẻ đồ vật cháu thích.',
      'Khi cháu đưa/đọc câu, cô chỉ vào từng thẻ và nói mẫu “Tôi muốn…”, rồi đưa đồ cho cháu ngay.',
      'Mở rộng dần: nhiều đồ vật (“và”), màu sắc, số lượng, rồi “Tôi có…”, “Tôi thấy…”.',
      'Giai đoạn I–II (trao thẻ cho người) nên tập bằng thẻ giấy thật' + (isOn('print') ? ' – có thể in ở mục “In thẻ”.' : '.'),
    ] : [
      'Bảng phải luôn trong tầm mắt cháu trong suốt hoạt động.',
      'Cô làm mẫu: chỉ vào bảng và nói từ muốn cháu học (ví dụ “nữa”).',
      'Bình luận việc cháu đang làm thay vì hỏi nhiều.',
      'Cháu chưa tự chỉ được: cầm tay cháu chỉ vào hình, rồi đáp ứng ngay.',
      'Bắt đầu với 4 từ, tăng dần.',
    ]),
    stepTitle(isSentence ? 3 : 2, 'Bấm nút xanh “Cho cháu dùng” ở cuối màn hình'),
    playBar(`#/${mode}/play`),
  ].filter(Boolean));
}

export function talkPlay(root, mode) {
  const st = getTool(mode);
  const isSentence = mode === 'sentence';
  const exit = enterChildMode(`#/${mode}`);
  let strip = [];
  let undo = null;      // câu vừa xoá hết, để lấy lại nếu chạm nhầm
  let undoTimer;

  const stripEl = h('div.strip-cards');
  // Nút xoá hết đặt ở đầu bên trái, xa nút Đọc, để tránh chạm nhầm
  const stripBar = h('div.strip',
    h('button.icon-btn.big.clear-btn', { type: 'button', 'aria-label': 'Xoá hết', onclick: clearAll }, '✕'),
    stripEl,
    h('div.strip-actions',
      h('button.icon-btn.big', { type: 'button', 'aria-label': 'Xoá thẻ cuối', onclick: () => { strip.pop(); drawStrip(); } }, '⌫'),
      h('button.btn.primary.speak-btn', { type: 'button', onclick: read, 'aria-label': 'Đọc câu' }, '🔊 Đọc'),
    ));

  function drawStrip() {
    stripEl.replaceChildren(...strip.map((id) => cardEl(id, { tag: 'div.card', class: 'small' })));
    if (!strip.length) {
      stripEl.append(undo
        ? h('button.btn.undo-btn', { type: 'button', onclick: () => { strip = undo; undo = null; drawStrip(); } }, '↶ Lấy lại câu')
        : h('span.strip-hint', isSentence ? 'Chạm thẻ để ghép câu' : 'Chạm từ để nói'));
    }
    stripEl.scrollLeft = stripEl.scrollWidth;
  }
  function clearAll() {
    if (!strip.length) return;
    undo = strip; strip = [];
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => { undo = null; if (!strip.length) drawStrip(); }, 8000);
    drawStrip();
  }
  function flashFull() {
    stripEl.classList.remove('full'); void stripEl.offsetWidth; stripEl.classList.add('full');
  }
  function read() {
    if (!strip.length) return;
    const els = [...stripEl.children];
    speakSequence(strip, (i) => els.forEach((e, j) => e.classList.toggle('reading', j === i)));
  }
  function add(id) {
    // Luôn đọc từ khi chạm, kể cả khi thanh câu đã đầy
    undo = null;
    if (strip.length >= MAX_STRIP && !(isSentence && STARTERS.includes(id))) {
      if (isSentence) { speakCard(id); flashFull(); return; }
      strip.shift(); // bảng từ: bỏ từ cũ nhất, giữ 8 từ gần nhất
    }
    if (isSentence && STARTERS.includes(id)) {
      strip = [id, ...strip.filter((x) => !STARTERS.includes(x))];
    } else {
      if (isSentence && st.autoStarter && !strip.length && st.starters.length) strip.push(st.starters[0]);
      strip.push(id);
    }
    speakCard(id);
    drawStrip();
  }

  // Số cột cố định theo số thẻ (không đổi khi xoay máy) để mỗi từ luôn ở đúng một chỗ
  const count = (isSentence ? st.starters.length : 0) + st.ids.length;
  const cols = count <= 4 ? 2 : count <= 9 ? 3 : count <= 20 ? 4 : 5;
  const grid = h('div.grid.talk-grid', { 'data-mode': mode, style: { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, '--cols': cols } },
    isSentence && st.starters.map((id) => cardEl(id, { class: 'starter', onclick: () => add(id) })),
    st.ids.map((id) => cardEl(id, { onclick: () => add(id) })));

  drawStrip();
  root.append(exit, stripBar, grid);
}
