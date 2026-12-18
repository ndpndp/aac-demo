import { h, cardEl, enterChildMode } from '../ui.js';
import { getTool, setTool } from '../store.js';
import { speakCard } from '../speech.js';
import { cardListEditor, tipBox, playBar, toggle, shuffle, stepTitle } from './common.js';

export function choiceSetup(root) {
  const st = getTool('choice');
  const save = () => setTool('choice', st);
  let bar = playBar('#/choice/play', st.ids.length < 1);
  root.append(
    stepTitle(1, 'Chọn 2–6 thứ bé có thể chọn lúc này', 'Bắt đầu với 2 hình, bé quen rồi mới tăng dần.'),
    cardListEditor({ ids: st.ids, max: 6, title: 'Chọn thẻ cho bảng lựa chọn', onChange: () => { save(); refresh(); } }),
    h('div.options',
      toggle('Thêm một hình trắng', st.blank, (v) => { st.blank = v; save(); },
        'Chạm vào hình trắng thì không nhận được gì – giúp cháu nhìn kỹ trước khi chọn.'),
      toggle('Đổi chỗ các hình mỗi lần', st.shuffle, (v) => { st.shuffle = v; save(); },
        'Để cháu chọn bằng cách nhìn hình, không nhớ theo vị trí.'),
    ),
    tipBox('Mẹo từ sổ tay', [
      'Đặt bảng ngang tầm mắt cháu.',
      'Chỉ vào từng hình và gọi tên trước khi cháu chọn.',
      'Khi cháu chọn xong, nhắc lại tên và đưa ngay đồ vật/hoạt động cho cháu.',
      'Nếu cháu chưa biết chọn: dùng một hình cháu thích và một hình cháu không thích.',
      'Xong hoạt động, cho cháu bỏ thẻ vào “hộp kết thúc”.',
    ]),
    bar,
  );
  function refresh() { const nb = playBar('#/choice/play', st.ids.length < 1); bar.replaceWith(nb); bar = nb; }
}

export function choicePlay(root) {
  const st = getTool('choice');
  const exit = enterChildMode('#/choice');
  const board = h('div.choice-board');
  const items = () => {
    const list = [...st.ids, ...(st.blank ? ['__blank'] : [])];
    return st.shuffle ? shuffle(list) : list;
  };
  function draw() {
    const list = items();
    board.dataset.n = list.length;
    board.replaceChildren(...list.map((id) => id === '__blank'
      ? cardEl({ blank: true }, { class: 'big', onclick: (e) => nudge(e.currentTarget) })
      : cardEl(id, { class: 'big', onclick: () => chosen(id) })));
  }
  function nudge(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function chosen(id) {
    speakCard(id);
    const ov = h('div.chosen-overlay', { onclick: () => { ov.remove(); draw(); } },
      cardEl(id, { tag: 'div.card', class: 'huge' }));
    root.append(ov);
  }
  draw();
  root.append(exit, board);
}
