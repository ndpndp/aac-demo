// Trò chơi khái niệm (sổ tay mục 8): trên/dưới, trong/ngoài, to/nhỏ, nhiều/ít, vui/buồn.
// Mỗi khái niệm học theo 4 bước của sổ tay: xem và nghe → chọn hình đúng → có/không → ở đâu / thế nào.
import { h, cardEl, enterChildMode } from '../ui.js';
import { getTool, setTool, cardById } from '../store.js';
import { speakText, stop } from '../speech.js';
import { celebrate } from '../confetti.js';
import { tipBox, playBar, stepTitle } from './common.js';

export const OBJECTS = [
  { id: 'qua-bong', n: 'quả bóng' }, { id: 'thu-bong', n: 'con gấu bông' },
  { id: 'xe-do-choi', n: 'chiếc xe' }, { id: 'chuoi', n: 'quả chuối' },
];
export const CONCEPTS = [
  { id: 'tren-duoi', name: 'Trên – dưới', icon: 'tren', words: ['ở trên', 'ở dưới'], cards: ['tren', 'duoi'], kind: 'pos', refs: [['ban', 'cái bàn'], ['ghe', 'cái ghế']] },
  { id: 'trong-ngoai', name: 'Trong – ngoài', icon: 'trong', words: ['ở trong', 'ở ngoài'], cards: ['trong', 'ngoai'], kind: 'pos', refs: [['hop', 'cái hộp']] },
  { id: 'to-nho', name: 'To – nhỏ', icon: 'to', words: ['to', 'nhỏ'], cards: ['to', 'nho'], kind: 'size' },
  { id: 'nhieu-it', name: 'Nhiều – ít', icon: 'nhieu', words: ['nhiều', 'ít'], cards: ['nhieu', 'it'], kind: 'qty' },
  { id: 'vui-buon', name: 'Vui – buồn', icon: 'vui', words: ['vui', 'buồn'], cards: ['vui', 'buon'], kind: 'face' },
];
export const STEPS = [
  { n: 1, name: 'Xem và nghe', desc: 'Xem hình, nghe gọi tên khái niệm. Chưa cần trả lời.' },
  { n: 2, name: 'Chọn hình đúng', desc: 'Nghe yêu cầu, chạm vào hình đúng trong 2 hình.' },
  { n: 3, name: 'Có hay không?', desc: 'Nghe câu hỏi, chạm “có” hoặc “không”.' },
  { n: 4, name: 'Ở đâu? Thế nào?', desc: 'Tự chọn thẻ trả lời, ví dụ “ở trên”, “to”.' },
];
const ROUNDS = 6;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle2 = (a) => (Math.random() < 0.5 ? a : [a[1], a[0]]);

// ---------- Vẽ cảnh bằng SVG (nét đen dày, màu phẳng như ARASAAC) ----------
const NS = 'http://www.w3.org/2000/svg';
function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}
const line = { stroke: '#000', 'stroke-width': 5, 'stroke-linejoin': 'round' };
const svg = (vb, ...kids) => s('svg', { viewBox: vb, class: 'cg-svg', role: 'img' }, ...kids);
const pic = (id, x, y, w) => s('image', { href: `img/cards/${id}.webp`, x, y, width: w, height: w, preserveAspectRatio: 'xMidYMax meet' });
const ground = () => s('rect', { x: 15, y: 220, width: 270, height: 10, rx: 5, fill: '#9ccc65', ...line, 'stroke-width': 4 });
const table = () => s('g', { fill: '#c58b52', ...line },
  s('rect', { x: 56, y: 126, width: 16, height: 94, rx: 4 }), s('rect', { x: 228, y: 126, width: 16, height: 94, rx: 4 }),
  s('rect', { x: 36, y: 110, width: 228, height: 20, rx: 6 }));
const chair = () => s('g', { fill: '#4f9bd8', ...line },
  s('rect', { x: 84, y: 134, width: 14, height: 86, rx: 4 }), s('rect', { x: 192, y: 134, width: 14, height: 86, rx: 4 }),
  s('rect', { x: 190, y: 28, width: 18, height: 110, rx: 6 }), s('rect', { x: 76, y: 120, width: 136, height: 18, rx: 6 }));
const box = (x) => s('g', { ...line },
  s('rect', { x, y: 106, width: 150, height: 18, rx: 4, fill: '#8d5a2b' }),
  s('rect', { x, y: 118, width: 150, height: 102, rx: 6, fill: '#e0a85e' }),
  s('path', { d: `M${x + 20} 150 H${x + 130}`, fill: 'none', 'stroke-width': 4, stroke: '#a8743a' }));

function posScene(c, side, v) {
  if (c.id === 'tren-duoi') {
    const isTable = v.ref[0] === 'ban';
    const top = isTable ? [109, 28, 84] : [96, 46, 74];
    const under = isTable ? [112, 142, 76] : [112, 152, 66];
    const [x, y, w] = side === 0 ? top : under;
    return svg('0 0 300 240', ground(), isTable ? table() : chair(), pic(v.o.id, x, y, w));
  }
  // trong / ngoài: đồ vật vẽ trước, hộp vẽ sau để che phần dưới → trông như nằm trong hộp
  return side === 0
    ? svg('0 0 300 240', ground(), pic(v.o.id, 102, 66, 96), box(75))
    : svg('0 0 300 240', ground(), box(30), pic(v.o.id, 196, 136, 84));
}

const APPLES = [[150, 168], [118, 168], [182, 168], [86, 172], [214, 172], [134, 140], [166, 140], [102, 144], [198, 144], [150, 112]];
function plate(cx, many) {
  const n = many ? 10 : 2;
  const apples = APPLES.slice(0, n).map(([x, y]) => s('g', {},
    s('circle', { cx: x + cx - 150, cy: y, r: 17, fill: '#e53935', ...line, 'stroke-width': 4 }),
    s('path', { d: `M${x + cx - 150} ${y - 16} q4 -9 11 -10`, fill: 'none', stroke: '#2e7d32', 'stroke-width': 4, 'stroke-linecap': 'round' })));
  return s('g', {}, s('ellipse', { cx, cy: 196, rx: 112, ry: 24, fill: '#e3f2fd', ...line }), ...apples);
}
const frame = (x, w) => s('rect', { x, y: 6, width: w, height: 228, rx: 22, fill: 'none', stroke: '#f2b705', 'stroke-width': 9 });

// Một hình để chọn (bước 2)
function tile(c, side, v) {
  if (c.kind === 'pos') return posScene(c, side, v);
  if (c.kind === 'size') return side === 0 ? svg('0 0 300 240', pic(v.o.id, 40, 10, 220)) : svg('0 0 300 240', pic(v.o.id, 110, 140, 80));
  if (c.kind === 'qty') return svg('0 0 300 240', plate(150, side === 0));
  return h('img.cg-face', { src: `img/cards/${c.cards[side]}.webp`, alt: '', draggable: 'false' });
}
// Một cảnh để hỏi (bước 1, 3, 4): so sánh thì hiện cả hai, tô khung cái đang hỏi
function single(c, side, v) {
  if (c.kind === 'pos' || c.kind === 'face') return tile(c, side, v);
  const left = v.order === 0 ? 0 : 1; // bên trái là bên a hay b
  const at = (sd) => (sd === left ? 0 : 1);
  const item = (sd) => {
    const ox = at(sd) * 300;
    if (c.kind === 'size') return sd === 0 ? pic(v.o.id, ox + 30, 20, 220) : pic(v.o.id, ox + 105, 150, 80);
    return plate(ox + 150, sd === 0);
  };
  return svg('0 0 600 240', frame(at(side) * 300 + 8, 284), item(0), item(1));
}

export function say(c, side, v) {
  if (c.kind === 'pos') return `${cap(v.o.n)} ${c.words[side]} ${v.ref[1]}`;
  if (c.kind === 'size') return `${cap(v.o.n)} này ${c.words[side]}`;
  if (c.kind === 'qty') return `Đĩa này có ${c.words[side]} táo`;
  return `Bạn này đang ${c.words[side]}`;
}
export function whereQ(c, v) {
  if (c.kind === 'pos') return `${cap(v.o.n)} ở đâu?`;
  if (c.kind === 'size') return `${cap(v.o.n)} này to hay nhỏ?`;
  if (c.kind === 'qty') return 'Đĩa này có nhiều hay ít táo?';
  return 'Bạn này đang thấy thế nào?';
}
export function chooseQ(c, side, v) {
  if (c.kind === 'pos') return `Chạm vào hình ${v.o.n} ${c.words[side]} ${v.ref[1]}`;
  if (c.kind === 'size') return `Chạm vào ${v.o.n} ${c.words[side]}`;
  if (c.kind === 'qty') return `Chạm vào đĩa có ${c.words[side]} táo`;
  return `Chạm vào bạn đang ${c.words[side]}`;
}
const variant = (c) => ({ o: pick(OBJECTS), ref: c.refs ? pick(c.refs) : null, order: Math.random() < 0.5 ? 0 : 1 });

// ---------- Trang chọn khái niệm và bước ----------
export function conceptSetup(root) {
  const st = getTool('concept');
  const save = () => setTool('concept', st);
  function draw() {
    root.replaceChildren(
      h('p.lead', 'Khái niệm là những từ chỉ vị trí, kích thước, số lượng, cảm xúc. Chọn một cặp khái niệm, rồi chọn bước học.'),
      stepTitle(1, 'Chọn khái niệm muốn dạy'),
      h('div.cg-pick', CONCEPTS.map((c) => h('button.cg-opt', {
        type: 'button', class: st.concept === c.id ? 'on' : '', onclick: () => { st.concept = c.id; save(); draw(); },
      }, h('img', { src: `img/cards/${c.icon}.webp`, alt: '' }), h('span', c.name)))),
      stepTitle(2, 'Chọn bước học', 'Bắt đầu từ Bước 1. Bé làm tốt rồi mới sang bước sau.'),
      h('div.cg-steps', STEPS.map((p) => h('button.cg-step', {
        type: 'button', class: st.step === p.n ? 'on' : '', onclick: () => { st.step = p.n; save(); draw(); },
      }, h('b', `Bước ${p.n}: ${p.name}`), h('span', p.desc)))),
      tipBox('Cách dùng (theo sổ tay)', [
        'Dạy từng khái niệm một, bắt đầu bằng đồ vật thật: đặt con gấu lên bàn và nói “Gấu ở trên bàn”.',
        'Đi lần lượt 4 bước. Bé làm tốt bước này rồi mới sang bước sau.',
        'Ở nhà, cho bé làm theo bằng đồ thật: “Con để quả bóng lên trên ghế”.',
        'Dùng khái niệm trong lúc sinh hoạt hằng ngày: “Ồ, chai nước ở trên bàn”, rồi hỏi “Chai nước ở đâu?”.',
        'Khi bé chọn sai, app không nói “sai rồi” mà chỉ cho bé hình đúng, rồi để bé chọn lại.',
      ]),
      stepTitle(3, 'Bấm nút xanh “Cho cháu dùng” ở cuối màn hình'),
      playBar('#/concepts/play'),
    );
  }
  draw();
}

// ---------- Màn hình chơi ----------
export function conceptPlay(root) {
  const st = getTool('concept');
  const c = CONCEPTS.find((x) => x.id === st.concept) || CONCEPTS[0];
  const step = STEPS.find((p) => p.n === st.step) || STEPS[0];
  const exit = enterChildMode('#/concepts');
  const wrap = h('div.cg-play');
  let round = 0, firstTry = 0, showSide = 0, v = variant(c);

  const head = () => h('div.cg-head',
    h('div.cg-title', c.name),
    h('div.cg-sub', `Bước ${step.n}: ${step.name}` + (step.n > 1 ? ` · Câu ${round + 1}/${ROUNDS}` : '')));

  // Bước 1: xem và nghe, lần lượt hai phía của khái niệm
  function drawShow() {
    const text = say(c, showSide, v);
    wrap.replaceChildren(head(),
      h('div.cg-stage', { onclick: () => speakText(text) }, single(c, showSide, v)),
      h('p.cg-q', text),
      h('div.cg-actions',
        h('button.btn.big', { type: 'button', onclick: () => speakText(text), 'aria-label': 'Nghe lại' }, '🔊'),
        h('button.btn.primary.big', { type: 'button', onclick: () => {
          showSide = 1 - showSide;
          if (showSide === 0) v = variant(c);
          drawShow();
        } }, 'Tiếp ›')));
    speakText(text);
  }

  // Bước 2–4: hỏi, chờ bé chọn; chọn sai thì chỉ cho bé hình đúng rồi để bé chọn lại
  function ask() {
    if (round >= ROUNDS) return drawEnd();
    v = variant(c);
    const side = Math.random() < 0.5 ? 0 : 1;
    let q, stage = null, options, truth;
    if (step.n === 2) {
      q = chooseQ(c, side, v);
      truth = say(c, side, v);
      options = shuffle2([0, 1]).map((sd) => ({ el: h('button.cg-tile', { type: 'button' }, tile(c, sd, v)), ok: sd === side }));
    } else if (step.n === 3) {
      const asserted = Math.random() < 0.5 ? side : 1 - side;
      q = say(c, asserted, v) + ', phải không?';
      truth = say(c, side, v);
      stage = single(c, side, v);
      options = [['co', asserted === side], ['khong', asserted !== side]].map(([id, ok]) => ({ el: cardEl(id, { class: 'cg-answer' }), ok }));
    } else {
      q = whereQ(c, v);
      truth = say(c, side, v);
      stage = single(c, side, v);
      options = shuffle2([0, 1]).map((sd) => {
        const card = c.kind === 'face' ? { id: 'w-' + sd, text: c.words[sd], label: c.words[sd], cat: 'camxuc' } : cardById(c.cards[sd]);
        return { el: cardEl(card, { class: 'cg-answer' }), ok: sd === side };
      });
    }
    let tries = 0, done = false;
    for (const o of options) {
      o.el.addEventListener('click', async () => {
        if (done) return;
        tries++;
        if (o.ok) {
          done = true;
          if (tries === 1) firstTry++;
          o.el.classList.add('right');
          o.el.append(h('span.cg-tick', '✓'));
          await speakText('Đúng rồi! ' + truth);
          setTimeout(() => { round++; ask(); }, 500);
        } else {
          o.el.classList.remove('shake'); void o.el.offsetWidth; o.el.classList.add('shake');
          const right = options.find((x) => x.ok).el;
          right.classList.add('hint');
          await speakText('Ồ ồ. ' + (step.n === 2 ? 'Đây nè. ' : '') + truth);
        }
      });
    }
    wrap.replaceChildren(...[head(),
      stage && h('div.cg-stage', stage),
      h('p.cg-q', { onclick: () => speakText(q) }, q, ' 🔊'),
      h('div.cg-options', { class: step.n === 2 ? 'tiles' : '' }, options.map((o) => o.el)),
    ].filter(Boolean));
    speakText(q);
  }

  function drawEnd() {
    const next = STEPS.find((p) => p.n === step.n + 1);
    wrap.replaceChildren(h('div.seq-finish',
      h('div.seq-cheer', '🎉 Giỏi lắm!'),
      h('p.seq-sub', `Đúng ngay lần đầu: ${firstTry}/${ROUNDS}`),
      h('div.row.wrap', { style: { justifyContent: 'center' } },
        h('button.btn.big', { type: 'button', onclick: () => { round = 0; firstTry = 0; ask(); } }, '↺ Chơi lại'),
        next && firstTry >= ROUNDS - 1 && h('button.btn.primary.big', { type: 'button', onclick: () => {
          st.step = next.n; setTool('concept', st); stop(); conceptPlayRestart();
        } }, `Sang bước ${next.n} ›`))));
    celebrate();
    speakText('Giỏi lắm!');
  }
  function conceptPlayRestart() { root.replaceChildren(); conceptPlay(root); }

  root.append(exit, wrap);
  if (step.n === 1) drawShow(); else ask();
}
