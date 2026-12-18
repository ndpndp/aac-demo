// Chuỗi hoạt động bằng hình (sổ tay mục 3.2): chia một việc thành các bước nhỏ,
// bé làm theo từng hình, xong hết thì được phần thưởng. Bước bé đã thuộc thì ẩn hình (bớt dần gợi ý).
import { h, cardEl, enterChildMode, confirmBox, toast } from '../ui.js';
import { getTool, setTool } from '../store.js';
import { speakCard, speakText } from '../speech.js';
import { cardListEditor, tipBox, playBar } from './common.js';

const currentSeq = (st) => st.list.find((q) => q.id === st.current) || st.list[0];

export function sequenceSetup(root) {
  const st = getTool('sequence');
  const save = () => setTool('sequence', st);

  function draw() {
    const seq = currentSeq(st);
    if (seq) st.current = seq.id;
    const chips = h('div.chips.seq-chips',
      st.list.map((q) => h('button.chip', {
        type: 'button', class: seq && q.id === seq.id ? 'on' : '', style: { '--cat': '#4f6bd8' },
        onclick: () => { st.current = q.id; save(); draw(); },
      }, q.name || '(chưa đặt tên)')),
      h('button.chip', { type: 'button', style: { '--cat': '#9aa1a6' }, onclick: () => {
        const q = { id: 's-' + Date.now().toString(36), name: 'Chuỗi mới', ids: [], rewards: [], known: [] };
        st.list.push(q); st.current = q.id; save(); draw();
        setTimeout(() => root.querySelector('.seq-name')?.select(), 50);
      } }, '＋ Chuỗi mới'));

    const parts = [
      h('p.lead', 'Chia một việc thành các bước nhỏ, mỗi bước một hình. Bé làm theo từng hình, xong hết thì được phần thưởng.'),
      chips,
    ];
    if (!seq) {
      parts.push(h('p.muted', 'Chưa có chuỗi nào. Bấm “＋ Chuỗi mới” để tạo.'));
      root.replaceChildren(...parts);
      return;
    }

    const knownGrid = h('div.grid.mini-grid');
    const drawKnown = () => knownGrid.replaceChildren(...seq.ids.map((id, i) => {
      const known = seq.known.includes(id);
      return cardEl(id, {
        class: known ? 'known' : '',
        badge: h('span.badge', { class: known ? '' : 'gray' }, known ? '✓ thuộc' : String(i + 1)),
        onclick: () => {
          seq.known = known ? seq.known.filter((x) => x !== id) : [...seq.known, id];
          save(); drawKnown();
        },
      });
    }));
    drawKnown();

    parts.push(
      h('section.panel',
        h('label.field', h('span', 'Tên chuỗi'),
          h('input.input.seq-name', { value: seq.name, maxlength: 40,
            onchange: (e) => { seq.name = e.target.value.trim() || 'Chuỗi mới'; save(); draw(); } })),
        h('h2.section', 'Các bước (theo thứ tự)'),
        cardListEditor({ ids: seq.ids, max: 12, title: 'Chọn các bước', onChange: () => {
          seq.known = seq.known.filter((id) => seq.ids.includes(id)); save(); drawKnown(); refreshBar();
        } }),
        h('h2.section', 'Bé đã thuộc bước nào?'),
        h('p.muted', 'Chạm vào bước bé đã tự làm được. Bước đó chỉ còn hiện số, không hiện hình. Bớt dần hình như vậy cho đến khi bé tự làm được cả chuỗi.'),
        knownGrid,
        h('h2.section', 'Phần thưởng khi làm xong'),
        h('p.muted', 'Chọn 1 thứ bé thích, hoặc 2–3 thứ để bé tự chọn. Có thể để trống.'),
        cardListEditor({ ids: seq.rewards, max: 3, title: 'Chọn phần thưởng', onChange: save }),
        h('div.seg', h('span', 'Cách hiện:'),
          ...[['tung-buoc', 'Từng bước một'], ['ca-chuoi', 'Thấy cả chuỗi']].map(([v, t]) =>
            h('button.btn', { type: 'button', class: st.mode === v ? 'on' : '', onclick: () => { st.mode = v; save(); draw(); } }, t))),
        h('div.row.wrap',
          h('button.btn.danger', { type: 'button', onclick: async () => {
            if (!(await confirmBox(`Xoá chuỗi “${seq.name}”?`, 'Xoá'))) return;
            st.list = st.list.filter((q) => q !== seq); st.current = st.list[0]?.id || ''; save(); draw(); toast('Đã xoá chuỗi');
          } }, '🗑 Xoá chuỗi này')),
      ),
      tipBox('Cách dùng (theo sổ tay)', [
        'Chọn việc hợp với tuổi và có ý nghĩa với bé (rửa tay, đánh răng, mặc đồ…).',
        'Mỗi bước một hình. Bé mới tập: chọn “Từng bước một”. Bé đã quen: “Thấy cả chuỗi”.',
        'Đặt máy (hoặc tờ thẻ in) ngay chỗ làm việc đó, ví dụ cạnh bồn rửa tay.',
        'Chỉ vào hình từng bước, làm mẫu nếu cần, khen ngay khi bé làm xong một bước.',
        'Phần thưởng ở cuối giúp bé có động lực, nhất là với việc bé không thích.',
        'Bé thuộc bước nào thì ẩn hình bước đó, dần dần bé sẽ tự làm mà không cần hình.',
      ]),
    );
    parts.push(bar = playBar('#/sequence/play', !seq.ids.length));
    root.replaceChildren(...parts);
  }
  let bar;
  function refreshBar() {
    const seq = currentSeq(st);
    const nb = playBar('#/sequence/play', !seq?.ids.length);
    bar.replaceWith(nb); bar = nb;
  }
  draw();
}

export function sequencePlay(root) {
  const st = getTool('sequence');
  const seq = currentSeq(st);
  const exit = enterChildMode('#/sequence');
  if (!seq || !seq.ids.length) { location.hash = '#/sequence'; return; }
  const n = seq.ids.length;
  let idx = 0;
  const wrap = h('div.seq-play', { class: st.mode === 'ca-chuoi' ? 'all' : 'one' });

  // Thẻ của một bước: bước bé đã thuộc chỉ hiện số thứ tự
  const stepCard = (i, cls) => {
    const id = seq.ids[i];
    if (seq.known.includes(id)) {
      return cardEl({ id: 'known-' + i, text: String(i + 1), label: 'tự làm', cat: 'buoc' },
        { class: cls + ' known-step', onclick: () => speakText('Bước ' + (i + 1)) });
    }
    return cardEl(id, { class: cls, onclick: () => speakCard(id) });
  };
  const sayStep = (i) => (seq.known.includes(seq.ids[i]) ? speakText('Bước ' + (i + 1)) : speakCard(seq.ids[i]));

  function draw() {
    if (idx >= n) return drawDone();
    const head = h('div.seq-head',
      h('div.seq-title', seq.name),
      h('div.seq-progress', `Bước ${idx + 1} / ${n}`),
      h('div.dots', seq.ids.map((_, i) => h('span.dot', { class: i < idx ? 'done' : i === idx ? 'on' : '' }))));
    const body = st.mode === 'ca-chuoi'
      ? h('div.seq-all', seq.ids.map((_, i) => h('div.seq-item', { class: i < idx ? 'done' : i === idx ? 'now' : '' },
        h('span.seq-num', i + 1),
        stepCard(i, 'big'),
        i < idx && h('span.check-mark', '✓'))))
      : h('div.seq-one', stepCard(idx, 'huge'));
    const reward = seq.rewards.length && st.mode === 'ca-chuoi'
      ? h('div.seq-reward-hint', h('span', 'Xong thì được:'), ...seq.rewards.map((id) => cardEl(id, { tag: 'div.card', class: 'small' })))
      : null;
    wrap.replaceChildren(...[head, body, reward,
      h('div.seq-actions',
        idx > 0 && h('button.icon-btn.big', { type: 'button', 'aria-label': 'Quay lại bước trước', onclick: () => { idx--; draw(); sayStep(idx); } }, '↶'),
        h('button.btn.primary.big.seq-done', { type: 'button', onclick: next }, idx === n - 1 ? '✓ Xong rồi' : '✓ Xong bước này')),
    ].filter(Boolean));
    wrap.querySelector('.seq-item.now')?.scrollIntoView({ block: 'center', inline: 'center', behavior: document.documentElement.dataset.motion === 'low' ? 'auto' : 'smooth' });
  }
  function next() {
    idx++;
    draw();
    if (idx < n) sayStep(idx);
  }
  function drawDone() {
    const restart = h('button.btn.big', { type: 'button', onclick: () => { idx = 0; draw(); start(); } }, '↺ Làm lại');
    if (seq.rewards.length > 1) {
      // Bé tự chọn phần thưởng
      const board = h('div.choice-board', { 'data-n': seq.rewards.length },
        seq.rewards.map((id) => cardEl(id, { class: 'big', onclick: () => {
          speakCard(id);
          wrap.replaceChildren(h('div.seq-finish', h('div.seq-cheer', '🎉'), cardEl(id, { tag: 'div.card', class: 'huge' }), restart));
        } })));
      wrap.replaceChildren(h('div.seq-finish', h('div.seq-cheer', '🎉 Xong rồi!'), h('p.seq-sub', 'Chọn phần thưởng'), board));
      speakText('Xong rồi! Chọn phần thưởng nào');
    } else if (seq.rewards.length === 1) {
      const id = seq.rewards[0];
      wrap.replaceChildren(h('div.seq-finish', h('div.seq-cheer', '🎉 Xong rồi!'), h('p.seq-sub', 'Bây giờ được:'),
        cardEl(id, { tag: 'div.card', class: 'huge' }), restart));
      speakText('Xong rồi! Bây giờ được').then(() => speakCard(id));
    } else {
      wrap.replaceChildren(h('div.seq-finish', h('div.seq-cheer', '🎉'), h('div.seq-cheer-text', 'Xong rồi!'), restart));
      speakText('Xong rồi!');
    }
  }
  function start() {
    speakText('Bắt đầu: ' + seq.name).then(() => sayStep(0));
  }
  draw();
  start();
  root.append(exit, wrap);
}
