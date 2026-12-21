import { h, cardEl, pickCards, modal } from '../ui.js';
import { cardById } from '../store.js';
import { speakCard } from '../speech.js';

// Danh sách thẻ đã chọn. Mỗi thẻ có số thứ tự và nút “Đổi chỗ / Bỏ” (mở bảng lựa chọn có chữ rõ ràng),
// thêm thẻ bằng ô “＋ Thêm thẻ”.
export function cardListEditor({ ids, onChange, max = 99, title = 'Chọn thẻ', extra }) {
  const wrap = h('div.editor');
  function draw() {
    wrap.replaceChildren(
      h('div.grid.edit-grid',
        ids.map((id, i) => h('div.edit-item',
          cardEl(id, { onclick: () => actions(i), badge: extra?.(id, i) ?? h('span.badge.order', i + 1) }),
          h('button.btn.edit-btn', { type: 'button', onclick: () => actions(i) }, '✎ Đổi / Bỏ'))),
        ids.length < max && h('button.card.add-card', {
          type: 'button',
          onclick: async () => {
            const r = await pickCards({ selected: ids, max, title });
            if (r) { ids.splice(0, ids.length, ...r); changed(); }
          },
        }, h('span.plus', '＋'), h('span.label', 'Thêm thẻ')),
      ),
    );
  }
  // Bảng lựa chọn cho một thẻ: nút to, có chữ, không cần đoán biểu tượng
  function actions(i) {
    const id = ids[i];
    const m = modal(h('div.sheet',
      h('div.sheet-head',
        cardEl(id, { tag: 'div.card', class: 'sheet-card' }),
        h('div', h('b', cardById(id)?.label || ''), h('span.muted', `Thẻ thứ ${i + 1} / ${ids.length}`))),
      h('button.btn.sheet-btn', { type: 'button', onclick: () => speakCard(id) }, '🔊 Nghe thử'),
      h('button.btn.sheet-btn', { type: 'button', disabled: i === 0, onclick: () => { m.close(); move(i, -1); } }, '⬅ Đưa lên trước'),
      h('button.btn.sheet-btn', { type: 'button', disabled: i === ids.length - 1, onclick: () => { m.close(); move(i, 1); } }, 'Đưa ra sau ➡'),
      h('button.btn.sheet-btn.danger', { type: 'button', onclick: () => { m.close(); ids.splice(i, 1); changed(); } }, '🗑 Bỏ thẻ này khỏi bảng'),
      h('button.btn.sheet-btn.ghost', { type: 'button', onclick: () => m.close() }, 'Đóng'),
    ));
  }
  function move(i, d) { [ids[i], ids[i + d]] = [ids[i + d], ids[i]]; changed(); }
  function changed() { onChange(ids); draw(); }
  draw();
  return wrap;
}

// Tiêu đề một bước: “①  Chạm vào ô để chọn thẻ”
export function stepTitle(n, text, hint) {
  return h('div.step-title', h('span.step-num', n), h('div.step-text', h('b', text), hint && h('span', hint)));
}

export function tipBox(title, lines) {
  return h('details.tips', { open: true },
    h('summary', '💡 ', title === 'Mẹo từ sổ tay' ? 'Cách dùng' : title.replace(' (theo sổ tay)', '')),
    h('ul', lines.map((l) => h('li', l))));
}

export function playBar(href, disabled) {
  return h('div.play-bar',
    h('a.btn.primary.big', { href, class: disabled ? 'disabled' : null, 'aria-disabled': disabled ? 'true' : null },
      disabled ? 'Hãy thêm thẻ trước' : '▶ Cho cháu dùng'));
}

// Công tắc bật/tắt, có chữ “Đang bật / Đang tắt” để không phải đoán
export function toggle(label, checked, onchange, hint) {
  const state = h('span.toggle-state');
  const show = (v) => { state.textContent = v ? 'Đang bật' : 'Đang tắt'; state.classList.toggle('on', v); };
  show(!!checked);
  return h('label.toggle',
    h('input', { type: 'checkbox', checked, onchange: (e) => { show(e.target.checked); onchange(e.target.checked); } }),
    h('span.toggle-ui'),
    h('span.toggle-text', h('span.toggle-label', label, state), hint && h('small', hint)));
}

export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
