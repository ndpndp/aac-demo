import { h, cardEl, pickCards, enterChildMode } from '../ui.js';
import { getTool, setTool } from '../store.js';
import { speakCard, speakText } from '../speech.js';
import { tipBox, playBar, stepTitle } from './common.js';

export function firstThenSetup(root) {
  const st = getTool('firstThen');
  const slot = (key, title, hint) => {
    const choose = async () => {
      const r = await pickCards({ multi: false, title: `Chọn thẻ “${title}”` });
      if (r) { st[key] = r[0]; setTool('firstThen', st); root.replaceChildren(); firstThenSetup(root); }
    };
    return h('div.ft-slot',
      h('div.ft-title', title),
      cardEl(st[key], { onclick: choose }),
      h('button.btn.edit-btn', { type: 'button', onclick: choose }, '✎ Đổi thẻ'),
      h('small.muted', hint));
  };
  root.append(
    stepTitle(1, 'Chạm vào từng ô để chọn thẻ', 'Ô “Đầu tiên”: việc cần làm. Ô “Sau đó”: thứ bé thích.'),
    h('div.ft-setup',
      slot('first', 'ĐẦU TIÊN', 'Việc cô muốn cháu làm'),
      slot('then', 'SAU ĐÓ', 'Việc/đồ cháu thích')),
    tipBox('Mẹo từ sổ tay', [
      'Ô “Sau đó” phải là thứ cháu thật sự thích (có động lực).',
      'Nói ngắn gọn: “Đầu tiên mang giày, sau đó chơi banh”.',
      'Cháu làm xong việc đầu tiên thì cho ngay việc sau đó – đừng để cháu chờ.',
    ]),
    stepTitle(2, 'Bấm nút xanh “Cho cháu dùng” ở cuối màn hình'),
    playBar('#/first-then/play'),
  );
}

export function firstThenPlay(root) {
  const st = getTool('firstThen');
  const exit = enterChildMode('#/first-then');
  let step = 0; // 0: đang làm việc đầu, 1: đến việc sau, 2: xong cả hai
  const wrap = h('div.ft-play');
  function draw() {
    const panel = (key, title, idx) => h('div.ft-panel', { class: step > idx ? 'done' : step === idx ? 'active' : '' },
      h('div.ft-title', title),
      cardEl(st[key], { class: 'big', onclick: () => speakCard(st[key]) }),
      step === idx && h('button.btn.primary.big.done-btn', { type: 'button', onclick: () => next() }, '✓ Xong'),
      step > idx && h('div.check', '✓'));
    wrap.replaceChildren(
      panel('first', 'ĐẦU TIÊN', 0),
      h('div.ft-arrow', '➜'),
      panel('then', 'SAU ĐÓ', 1),
    );
  }
  function next() {
    step++;
    if (step === 1) speakText('Sau đó').then(() => speakCard(st.then));
    if (step === 2) setTimeout(() => { step = 0; draw(); }, 2500);
    draw();
  }
  draw();
  speakText('Đầu tiên').then(() => speakCard(st.first));
  root.append(exit, wrap);
}
