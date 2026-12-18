import { h, cardEl, pickCards } from '../ui.js';
import { getTool, setTool } from '../store.js';
import { toggle, tipBox } from './common.js';

export function printView(root) {
  const st = getTool('print');
  const save = () => setTool('print', st);
  const sheet = h('div.print-sheet');

  function drawSheet() {
    sheet.style.setProperty('--print-size', st.size + 'cm');
    sheet.classList.toggle('no-labels', !st.labels);
    sheet.classList.toggle('no-border', !st.border);
    sheet.replaceChildren(...st.ids.map((id) => cardEl(id, { tag: 'div.card', class: 'print-card' })));
    if (!st.ids.length) sheet.append(h('p.muted', 'Chưa chọn thẻ nào.'));
    else sheet.append(h('p.print-credit', 'Hình: Sergio Palao – ARASAAC (arasaac.org), CC BY-NC-SA'));
  }

  root.append(
    h('p.lead', 'In thẻ ra giấy để ép nhựa và dán velcro – dùng cho PECS giai đoạn I–II, hoặc khi không có máy.'),
    h('div.options.no-print',
      h('div.row.wrap',
        h('button.btn.primary', { type: 'button', onclick: async () => {
          const r = await pickCards({ selected: st.ids, title: 'Chọn thẻ để in' });
          if (r) { st.ids = r; save(); drawSheet(); }
        } }, `🖼️ Chọn thẻ`),
        h('div.seg', h('span', 'Cỡ thẻ:'), ...[3, 4, 5, 7].map((n) =>
          h('button.btn', { type: 'button', class: st.size === n ? 'on' : '', onclick: (e) => {
            st.size = n; save(); drawSheet();
            e.currentTarget.parentNode.querySelectorAll('.btn').forEach((b) => b.classList.toggle('on', b === e.currentTarget));
          } }, n + ' cm'))),
      ),
      toggle('Ghi tên dưới hình', st.labels, (v) => { st.labels = v; save(); drawSheet(); }),
      toggle('Viền màu theo nhóm', st.border, (v) => { st.border = v; save(); drawSheet(); }),
      h('button.btn.primary.big', { type: 'button', onclick: () => window.print() }, '🖨️ In ngay'),
    ),
    tipBox('Mẹo từ sổ tay', [
      'Hình nhỏ (3 cm) cho một cháu ngồi gần; hình to (5–7 cm) cho cả nhóm nhìn từ xa.',
      'Ép nhựa thẻ, dán velcro cứng phía sau thẻ và velcro mềm lên bảng nền.',
      'Cất thẻ theo túi có màu riêng cho từng nhóm để lấy ra trong vòng 5 giây.',
      'Cất thẻ ngoài tầm với của cháu, gần nơi diễn ra hoạt động.',
    ]),
    sheet,
  );
  drawSheet();
}
