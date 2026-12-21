// Bài tập phát triển ngôn ngữ và tư duy (nội dung ở js/lessons-data.js).
// Các khuôn bài tập: chọn hình đúng (pick), phân loại (sort), ghép câu (sentence),
// trả lời câu hỏi về tranh (scene), bảng mô tả (describe), tìm điều không đúng (odd).
// Nguyên tắc chung: bé chọn chưa đúng thì app không nói "sai" mà chỉ cho bé thẻ đúng, rồi để bé làm lại.
import { h, cardEl, enterChildMode } from '../ui.js';
import { getTool, setTool, cardById, getProgress, addProgress } from '../store.js';
import { speakText, stop } from '../speech.js';
import { celebrate } from '../confetti.js';
import { tipBox, playBar, stepTitle, toggle, shuffle } from './common.js';
import { LESSONS, LEVELS, SLOT_TYPES, lessonByN, stepsOf, slotsAt, tok,
  sceneText, sceneQ, whyQ, whyText, describeRow, describeQ, describeText, COLORS_5,
  oddGood, oddBad, oddWhyBad, CONFUSE } from '../lessons-data.js';

const ROUNDS = 6;      // số câu hỏi mỗi buổi (chọn hình, phân loại)
const SENTENCES = 5;   // số câu mỗi buổi (ghép câu)
const MODES = [
  { id: 'noi', name: 'Tự nói câu', desc: 'Bé chọn thẻ cho từng ô (Ai? Cái gì? Ở đâu?…) để nói câu của mình. App đọc to cả câu.' },
  { id: 'xep', name: 'Xếp câu theo mẫu', desc: 'App đọc một câu, bé chạm các thẻ theo đúng thứ tự để xếp lại câu đó.' },
];

const query = () => new URLSearchParams(location.hash.split('?')[1] || '');
const cap = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : '');
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const fmtDate = (ms) => new Date(ms).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });

// Thẻ trong bài: chữ đọc và chữ hiện dưới thẻ có thể khác nhãn gốc
const word = (t) => t.say ?? cardById(t.id)?.label ?? '';
const sameTok = (a, b) => a.id === b.id && word(a) === word(b);
function tCard(t, opts) {
  const c = cardById(t.id);
  return cardEl(c ? { ...c, label: t.label ?? c.label } : t.id, opts);
}
function iconEl(id) {
  const c = cardById(id);
  if (c?.img) return h('img.ls-icon', { src: c.img, alt: '' });
  return h('span.ls-icon.ls-emoji', { 'aria-hidden': 'true' }, c?.emoji || '📘');
}
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

// ---------- Kết quả ----------
function partKey(L, st) {
  if (L.parts) return st.part[L.n] || L.parts[0].id;
  if (L.slots) return st.mode[L.n] || 'noi';
  return '';
}
const resultsOf = (n, step, part) => (getProgress()[n] || []).filter((e) => e.step === step && (e.part || '') === part);
const passed = (e) => e.total > 0 && e.self / e.total >= 0.8;
// Đạt: 3 buổi gần nhất của bước đó đều tự làm đúng từ 80% trở lên
const mastered = (list) => list.length >= 3 && list.slice(-3).every(passed);
const resultText = (e) => `${e.self}/${e.total} tự làm đúng`;

// ---------- Trang của cô ----------
export function lessonsView(root) {
  const L = lessonByN(query().get('bai'));
  if (L && L.kind !== 'soon') setupView(root, L); else listView(root);
}

function listView(root) {
  const prog = getProgress();
  const tile = (L) => {
    const soon = L.kind === 'soon';
    const last = (prog[L.n] || []).slice(-1)[0];
    return h(soon ? 'div.tile.ls-tile.soon' : 'a.tile.ls-tile', soon ? { 'aria-disabled': 'true' } : { href: `#/lessons?bai=${L.n}` },
      iconEl(L.icon),
      h('span.tile-text',
        h('span.ls-num', `Bài ${L.n}`),
        h('strong', L.title),
        h('span', soon ? '🕒 Sắp có' : L.desc),
        last && h('span.ls-last', `Lần tập gần nhất: ${fmtDate(last.d)}`)),
      !soon && h('span.tile-go', { 'aria-hidden': 'true' }, '›'));
  };
  root.append(
    h('p.lead', 'Các bài tập giúp bé hiểu từ, phân loại, ghép câu và suy nghĩ. Nên đi từ Cấp 1 lên Cấp 3. Trong mỗi bài, bé làm tốt bước này rồi mới sang bước sau.'),
    ...LEVELS.flatMap((lv) => [
      h('h2.section', lv.name),
      h('p.muted.ls-level-desc', lv.desc),
      h('div.tiles.ls-tiles', LESSONS.filter((L) => L.level === lv.n).map(tile)),
    ]),
  );
}

function setupView(root, L) {
  const st = getTool('lessons');
  const save = () => setTool('lessons', st);
  const steps = stepsOf(L);

  function draw() {
    const pk = partKey(L, st);
    const mode = L.slots ? pk : L.sentences ? 'xep' : null;
    const cur = st.step[L.n] || 1;
    let k = 0;
    const num = () => ++k;
    const choiceList = (list, isOn, onPick) => h('div.cg-steps', list.map((x) => h('button.cg-step', {
      type: 'button', class: isOn(x) ? 'on' : '', onclick: () => { onPick(x); save(); draw(); },
    }, h('b', x.name), x.desc && h('span', x.desc))));

    root.replaceChildren(...[
      h('a.btn.ls-back', { href: '#/lessons' }, '‹ Tất cả bài'),
      h('h2.ls-title', `Bài ${L.n}: ${L.title}`),
      h('p.lead', L.desc),
      L.parts && [stepTitle(num(), 'Chọn phần học'),
        choiceList(L.parts, (p) => p.id === pk, (p) => { st.part[L.n] = p.id; })],
      L.slots && [stepTitle(num(), 'Chọn cách chơi'),
        choiceList(MODES, (m) => m.id === mode, (m) => { st.mode[L.n] = m.id; })],
      mode === 'noi' && [stepTitle(num(), 'Số thẻ để bé chọn mỗi lần', 'Ít thẻ thì dễ hơn.'),
        h('div.ls-seg', [2, 3, 4].map((v) => h('button.btn', {
          type: 'button', class: st.nOpts === v ? 'primary' : '', 'aria-pressed': String(st.nOpts === v),
          onclick: () => { st.nOpts = v; save(); draw(); },
        }, `${v} thẻ`)))],
      mode === 'xep' && toggle('Hình mờ gợi ý trong ô', st.ghost, (v) => { st.ghost = v; save(); },
        'Bật khi bé mới học: mỗi ô có hình mờ của thẻ cần đặt vào. Tắt khi bé đã quen.'),
      stepTitle(num(), 'Chọn bước học', 'Bắt đầu từ Bước 1. Bé tự làm đúng khoảng 8/10, 3 buổi liền (có dấu ⭐ Đạt) thì sang bước sau.'),
      h('div.cg-steps', steps.map((p) => {
        const r = resultsOf(L.n, p.n, pk);
        return h('button.cg-step', { type: 'button', class: cur === p.n ? 'on' : '', onclick: () => { st.step[L.n] = p.n; save(); draw(); } },
          h('b', `Bước ${p.n}: ${p.name}`, mastered(r) && h('span.ls-badge', '⭐ Đạt')),
          h('span', p.desc),
          r.length > 0 && h('span.ls-res', `Lần gần nhất (${fmtDate(r[r.length - 1].d)}): ${resultText(r[r.length - 1])}`));
      })),
      tipBox('Cách dùng', L.tips),
      historyBox(L),
      stepTitle(num(), 'Bấm nút xanh “Cho cháu dùng” ở cuối màn hình'),
      playBar(`#/lessons/play?bai=${L.n}`),
    ].flat().filter(Boolean));
  }
  draw();
}

// Bảng kết quả các buổi tập gần đây của một bài
function historyBox(L) {
  const list = (getProgress()[L.n] || []).slice(-10).reverse();
  if (!list.length) return null;
  const partName = (e) => L.parts?.find((p) => p.id === e.part)?.name || MODES.find((m) => m.id === e.part)?.name || '';
  return h('details.tips.ls-history',
    h('summary', '📈 Kết quả các buổi tập gần đây'),
    h('table',
      h('thead', h('tr', h('th', 'Ngày'), h('th', 'Bước'), h('th', 'Kết quả'))),
      h('tbody', list.map((e) => h('tr',
        h('td', fmtDate(e.d)),
        h('td', `Bước ${e.step}`, partName(e) && h('small', ` · ${partName(e)}`)),
        h('td', resultText(e), passed(e) && ' ✓'))))));
}

// ---------- Màn hình của bé ----------
export function lessonsPlay(root) {
  const L = lessonByN(query().get('bai'));
  if (!L || L.kind === 'soon') { location.replace('#/lessons'); return; }
  const s = getTool('lessons');
  const steps = stepsOf(L);
  const step = steps.find((p) => p.n === (s.step[L.n] || 1)) || steps[0];
  const pk = partKey(L, s);
  const exit = enterChildMode(`#/lessons?bai=${L.n}`);
  const wrap = h('div.cg-play.ls-play');
  root.append(exit, wrap);
  const ctx = {
    L, s, step, steps, pk, wrap,
    part: L.parts ? L.parts.find((p) => p.id === pk) || L.parts[0] : null,
    mode: L.slots ? pk : 'xep',
    head: (sub) => h('div.cg-head',
      h('div.cg-title', `Bài ${L.n}`),
      h('div.cg-sub', [`Bước ${step.n}: ${step.name}`, sub].filter(Boolean).join(' · '))),
    restart: () => { stop(); root.replaceChildren(); lessonsPlay(root); },
  };
  if (L.kind === 'pick') playPick(ctx);
  else if (L.kind === 'sort') playSort(ctx);
  else if (L.kind === 'scene') playScene(ctx);
  else if (L.kind === 'describe') playDescribe(ctx);
  else if (L.kind === 'odd') playOddOne(ctx);
  else playSentence(ctx);
}

// Gắn xử lý chạm cho các lựa chọn có một đáp án đúng
function bindChoices(options, truth, onRight, wrongText = 'Đây nè. ' + truth) {
  let tries = 0, done = false;
  for (const o of options) {
    o.el.addEventListener('click', async () => {
      if (done) return;
      tries++;
      if (o.ok) {
        done = true;
        options.forEach((x) => x.el.classList.remove('hint'));
        o.el.classList.add('right');
        o.el.append(h('span.cg-tick', '✓'));
        await speakText('Đúng rồi! ' + truth);
        setTimeout(() => onRight(tries === 1), 400);
      } else {
        shake(o.el);
        options.find((x) => x.ok).el.classList.add('hint');
        await speakText(wrongText);
      }
    });
  }
}

// Bước "Xem và nghe": lần lượt từng hình, bấm Tiếp để sang hình sau
function showLoop(ctx, count, drawItem) {
  let i = 0;
  const draw = () => {
    const { stage, text } = drawItem(i % count);
    ctx.wrap.replaceChildren(ctx.head(`${(i % count) + 1}/${count}`),
      stage,
      h('p.cg-q', text),
      h('div.cg-actions',
        h('button.btn.big', { type: 'button', onclick: () => speakText(text), 'aria-label': 'Nghe lại' }, '🔊'),
        h('button.btn.primary.big', { type: 'button', onclick: () => { i++; draw(); } }, 'Tiếp ›')));
    speakText(text);
  };
  draw();
}

function finish(ctx, total, self) {
  const { L, s, step, steps, pk, wrap } = ctx;
  addProgress(L.n, { step: step.n, part: pk, total, self });
  const next = steps.find((p) => p.n === step.n + 1);
  const good = self / total >= 0.8;
  wrap.replaceChildren(h('div.seq-finish',
    h('div.seq-cheer', '🎉 Giỏi lắm!'),
    h('p.seq-sub', L.slots && ctx.mode === 'noi' ? `Bé đã nói ${total} câu` : `Tự làm đúng: ${self}/${total}`),
    h('div.row.wrap', { style: { justifyContent: 'center' } },
      h('button.btn.big', { type: 'button', onclick: ctx.restart }, '↺ Chơi lại'),
      next && good && h('button.btn.primary.big', { type: 'button', onclick: () => {
        s.step[L.n] = next.n; setTool('lessons', s); ctx.restart();
      } }, `Sang bước ${next.n} ›`))));
  celebrate();
  speakText('Giỏi lắm!');
}

// ---------- Khuôn 1: Nghe và chọn hình đúng (bài 1, 7) ----------
function playPick(ctx) {
  const { step, part, wrap, head } = ctx;
  const items = part.items.map((it) => ({ ...it, a: tok(it.a), show: it.show && tok(it.show) }));

  if (step.show) {
    const order = shuffle(items);
    return showLoop(ctx, order.length, (i) => {
      const it = order[i];
      const say = () => speakText(it.say);
      return {
        text: it.say,
        stage: h('div.ls-show', it.show && tCard(it.show, { class: 'big', onclick: say }), it.show && h('div.ft-arrow', '➜'),
          tCard(it.a, { class: it.show ? 'big' : 'huge', onclick: say })),
      };
    });
  }

  const order = [...shuffle(items), ...shuffle(items)].slice(0, ROUNDS);
  let round = 0, self = 0;
  const ask = () => {
    if (round >= order.length) return finish(ctx, order.length, self);
    const it = order[round];
    // Hình gây nhiễu: thẻ trả lời của các câu khác (không trùng nhau); có cặp trái nghĩa thì ưu tiên
    const others = [];
    for (const x of shuffle(items)) if (x.a.id !== it.a.id && !others.some((o) => o.id === x.a.id)) others.push(x.a);
    const oi = others.findIndex((o) => o.id === it.opp);
    if (oi > 0) others.unshift(...others.splice(oi, 1));
    const options = shuffle([{ t: it.a, ok: true }, ...others.slice(0, step.opts - 1).map((t) => ({ t, ok: false }))])
      .map((o) => ({ ok: o.ok, el: tCard(o.t, { class: 'cg-answer ls-opt' }) }));
    bindChoices(options, it.say, (first) => { if (first) self++; round++; ask(); });
    wrap.replaceChildren(...[
      head(`Câu ${round + 1}/${order.length}`),
      it.show && h('div.ls-show', tCard(it.show, { class: 'big', onclick: () => speakText(it.q) })),
      h('p.cg-q', { onclick: () => speakText(it.q) }, it.q, ' 🔊'),
      h('div.cg-options.ls-options', { 'data-n': options.length }, options.map((o) => o.el)),
    ].filter(Boolean));
    speakText(it.q);
  };
  ask();
}

// ---------- Khuôn 2: Phân loại (bài 2, 3) ----------
function playSort(ctx) {
  const { L, step, wrap, head } = ctx;
  const items = L.items.map((i) => ({ t: tok(i.x), g: i.g }));
  const itemsOf = (g) => items.filter((i) => i.g === g.id);

  if (step.show) {
    return showLoop(ctx, L.groups.length, (i) => {
      const g = L.groups[i];
      const its = itemsOf(g);
      return {
        text: `Đây là ${g.name}: ${its.map((x) => word(x.t)).join(', ')}`,
        stage: h('div.ls-group-show',
          h('div.ls-group-name', cap(g.name)),
          h('div.ls-mini-row', its.map((x) => tCard(x.t, { class: 'ls-mini', onclick: () => speakText(word(x.t)) })))),
      };
    });
  }
  if (step.odd) return playOdd(ctx, itemsOf);

  const chosen = shuffle(L.groups).slice(0, step.groups);
  // Lấy lần lượt từ từng nhóm để nhóm nào cũng có đồ vật
  const pools = chosen.map((g) => shuffle(itemsOf(g)));
  const order = [];
  for (let k = 0; order.length < ROUNDS && pools.some((p) => p.length); k++) {
    const p = pools[k % pools.length];
    if (p.length) order.push(p.shift());
  }
  const queue = shuffle(order);
  let round = 0, self = 0, tries = 0, cur = null, busy = false;

  const headSlot = h('div');
  const stage = h('div.ls-stage');
  const qEl = h('p.cg-q');
  const baskets = chosen.map((g) => {
    const got = h('div.ls-basket-items');
    const el = h('button.ls-basket', { type: 'button', 'aria-label': cap(g.name), onclick: () => choose(g) },
      tCard(tok(g.icon), { tag: 'div.card', class: 'ls-basket-card' }),
      h('span.ls-basket-name', cap(g.name)),
      got);
    return { g, el, got };
  });

  async function choose(g) {
    if (!cur || busy) return;
    tries++;
    const right = baskets.find((b) => b.g.id === cur.g);
    const truth = L.say(word(cur.t), right.g.name);
    if (g.id !== cur.g) {
      shake(baskets.find((b) => b.g === g).el);
      right.el.classList.add('hint');
      await speakText('Đây nè. ' + truth);
      return;
    }
    busy = true;
    if (tries === 1) self++;
    right.el.classList.remove('hint');
    right.el.classList.add('right');
    right.got.append(tCard(cur.t, { tag: 'div.card', class: 'ls-thumb' }));
    stage.replaceChildren();
    await speakText('Đúng rồi! ' + truth);
    right.el.classList.remove('right');
    round++;
    busy = false;
    ask();
  }
  function ask() {
    if (round >= queue.length) return finish(ctx, queue.length, self);
    cur = queue[round];
    tries = 0;
    const q = L.q(word(cur.t));
    headSlot.replaceChildren(head(`Câu ${round + 1}/${queue.length}`));
    stage.replaceChildren(tCard(cur.t, { class: 'big', onclick: () => speakText(q) }));
    qEl.replaceChildren(q, ' 🔊');
    qEl.onclick = () => speakText(q);
    speakText(q);
  }
  wrap.replaceChildren(headSlot, stage, qEl,
    h('div.ls-baskets', { 'data-n': chosen.length, style: { '--n': chosen.length } }, baskets.map((b) => b.el)));
  ask();
}

// Cái nào không cùng nhóm? (bài 2, bước cuối)
function playOdd(ctx, itemsOf) {
  const { L, wrap, head } = ctx;
  let round = 0, self = 0;
  const q = 'Cái nào không cùng nhóm?';
  const ask = () => {
    if (round >= ROUNDS) return finish(ctx, ROUNDS, self);
    const [A, B] = shuffle(L.groups);
    const two = shuffle(itemsOf(A)).slice(0, 2);
    const odd = pickOne(itemsOf(B));
    const truth = `${cap(word(two[0].t))} và ${word(two[1].t)} là ${A.name}. ${cap(word(odd.t))} là ${B.name}`;
    const options = shuffle([...two.map((x) => ({ x, ok: false })), { x: odd, ok: true }])
      .map((o) => ({ ok: o.ok, el: tCard(o.x.t, { class: 'cg-answer ls-opt' }) }));
    bindChoices(options, truth, (first) => { if (first) self++; round++; ask(); });
    wrap.replaceChildren(head(`Câu ${round + 1}/${ROUNDS}`),
      h('p.cg-q', { onclick: () => speakText(q) }, q, ' 🔊'),
      h('div.cg-options.ls-options', { 'data-n': 3 }, options.map((o) => o.el)));
    speakText(q);
  };
  ask();
}

// ---------- Khuôn 3: Ghép câu (bài 8–17) ----------
// Ô của câu: viền màu theo loại từ, trên ô có câu hỏi (Ai? Làm gì? Cái gì?…)
function slotEl(t, content) {
  return h('div.ls-slot', { style: { '--slot': SLOT_TYPES[t].color }, class: content ? 'filled' : '' },
    h('span.ls-slot-q', SLOT_TYPES[t].name),
    h('div.ls-slot-body', content));
}
function fillSlot(el, t) {
  el.querySelector('.ls-slot-body').replaceChildren(tCard(t, { tag: 'div.card' }));
  el.classList.add('filled');
}
async function readSentence(slotEls, text) {
  slotEls.forEach((e) => e.classList.add('reading'));
  await speakText(text);
  slotEls.forEach((e) => e.classList.remove('reading'));
}

// Tạo một câu ngẫu nhiên từ các ô của bài 9–17 (cho cách chơi “Xếp câu theo mẫu”)
function generate(slots) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const exp = {};
    const out = slots.map((sl) => {
      let t = sl.fixed
        || sl.opts.find((o) => o.id === (sl.answer || exp[sl.t]))
        || pickOne(sl.opts);
      Object.assign(exp, t.exp || {});
      return { ...t, t: sl.t };
    });
    if (new Set(out.map((x) => x.id)).size === out.length) return out; // không lặp thẻ trong một câu
  }
  return slots.map((sl) => ({ ...(sl.fixed || sl.opts[0]), t: sl.t }));
}

function playSentence(ctx) {
  const { L, s, step, mode, wrap, head } = ctx;
  let round = 0, self = 0, last = null;

  function nextSentence() {
    round++;
    if (round >= SENTENCES) finish(ctx, SENTENCES, self); else start();
  }
  function start() { if (mode === 'xep') xep(); else noi(); }

  function makeSentence() {
    if (L.sentences) {
      const list = L.sentences[step.len];
      let pick;
      do { pick = pickOne(list); } while (list.length > 1 && pick === last);
      last = pick;
      return pick.map(([t, x]) => ({ ...tok(x), t }));
    }
    return generate(slotsAt(L, step.level));
  }

  // Xếp câu theo mẫu: nghe câu, chạm các thẻ theo đúng thứ tự
  function xep() {
    const sentence = makeSentence();
    const text = sentence.map(word).join(' ');
    let next = 0, helped = false;
    const slots = sentence.map((t) => slotEl(t.t, s.ghost ? tCard(t, { tag: 'div.card', class: 'ls-ghost' }) : null));
    slots.forEach((e) => e.classList.remove('filled'));
    let order = shuffle(sentence);
    for (let i = 0; i < 5 && order.length > 1 && order.every((t, j) => sameTok(t, sentence[j])); i++) order = shuffle(sentence);
    const pool = order.map((t) => {
      const el = tCard(t, { class: 'cg-answer ls-opt' });
      el.addEventListener('click', () => tap(t, el));
      return { t, el };
    });
    async function tap(t, el) {
      if (el.classList.contains('used') || next >= sentence.length) return;
      const want = sentence[next];
      if (!sameTok(t, want)) {
        helped = true;
        shake(el);
        pool.find((p) => !p.el.classList.contains('used') && sameTok(p.t, want))?.el.classList.add('hint');
        speakText(word(want));
        return;
      }
      el.classList.add('used');
      pool.forEach((p) => p.el.classList.remove('hint'));
      fillSlot(slots[next], t);
      next++;
      if (next < sentence.length) { speakText(word(t)); return; }
      if (!helped) self++;
      await speakText('Đúng rồi!');
      await readSentence(slots, text);
      setTimeout(nextSentence, 700);
    }
    wrap.replaceChildren(
      head(`Câu ${round + 1}/${SENTENCES}`),
      h('button.btn.big.ls-listen', { type: 'button', onclick: () => speakText(text) }, '🔊 Nghe câu'),
      h('div.ls-slots', slots),
      h('div.ls-pool', pool.map((p) => p.el)));
    speakText(text);
  }

  // Tự nói câu: bé chọn thẻ cho từng ô, app đọc to cả câu
  function noi() {
    const slots = slotsAt(L, step.level);
    const chosen = slots.map((sl) => (sl.fixed ? { ...sl.fixed, t: sl.t } : null));
    const slotEls = slots.map((sl, i) => slotEl(sl.t, chosen[i] && tCard(chosen[i], { tag: 'div.card' })));
    const area = h('div.ls-ask');
    let helped = false;

    function nextSlot() {
      const i = chosen.findIndex((c) => !c);
      slotEls.forEach((e, j) => e.classList.toggle('now', j === i));
      if (i < 0) return complete();
      const sl = slots[i];
      // Ô có đáp án bắt buộc: câu hỏi “bằng gì?”, hoặc thẻ chọn trước đòi hỏi (hoa → thơm)
      const exp = Object.assign({}, ...chosen.filter(Boolean).map((c) => c.exp || {}));
      const must = sl.answer || exp[sl.t] || null;
      const avail = shuffle(sl.opts.filter((o) => !chosen.some((c) => c && c.id === o.id)));
      const shown = avail.slice(0, Math.max(2, s.nOpts));
      const mustTok = must && avail.find((o) => o.id === must);
      if (mustTok && !shown.includes(mustTok)) shown[shown.length - 1] = mustTok;
      let filled = false;
      const options = shuffle(shown).map((o) => {
        const el = tCard(o, { class: 'cg-answer ls-opt' });
        el.addEventListener('click', async () => {
          if (filled) return;
          if (mustTok && o.id !== mustTok.id) {
            helped = true;
            shake(el);
            options.find((x) => x.o === mustTok)?.el.classList.add('hint');
            speakText('Đây nè. ' + word(mustTok));
            return;
          }
          filled = true;
          chosen[i] = { ...o, t: sl.t };
          fillSlot(slotEls[i], o);
          await speakText(word(o));
          nextSlot();
        });
        return { o, el };
      });
      area.replaceChildren(
        h('p.cg-q', { onclick: () => speakText(sl.q) }, sl.q, ' 🔊'),
        h('div.cg-options.ls-options', { 'data-n': options.length }, options.map((x) => x.el)));
      speakText(sl.q);
    }
    async function complete() {
      if (!helped) self++;
      const text = chosen.map(word).join(' ');
      area.replaceChildren(h('div.cg-actions',
        h('button.btn.big', { type: 'button', onclick: () => readSentence(slotEls, text) }, '🔊 Đọc lại'),
        h('button.btn.primary.big', { type: 'button', onclick: nextSentence }, round + 1 >= SENTENCES ? 'Xong ✓' : 'Câu nữa ›')));
      await readSentence(slotEls, text);
    }
    wrap.replaceChildren(head(`Câu ${round + 1}/${SENTENCES}`), h('div.ls-slots', slotEls), area);
    nextSlot();
  }

  start();
}

// ---------- Khuôn 4: Trả lời câu hỏi về tranh (bài 4) ----------
// "Tranh" ghép từ các thẻ của tình huống: ai, làm gì, cái gì, ở đâu.
const sceneCards = (sc) => ['ai', 'lam', 'gi', 'dau'].filter((k) => sc[k]).map((k) => tok(sc[k]));
function sceneEl(cards, opts = {}) {
  return h('div.ls-scene', { 'data-n': cards.length }, cards.map((t, i) => tCard(t, { tag: 'div.card', class: opts.wrong === i ? 'ls-wrong' : '' })));
}
// Lấy các thẻ gây nhiễu khác nhau, không trùng thẻ đúng
// avoid: các thẻ cũng có thể đúng, không đưa ra làm phương án nhiễu (cùng với CONFUSE: các thẻ dễ nhầm)
function distinctOthers(right, list, n, avoid = []) {
  const skip = new Set([right.id, ...avoid, ...(CONFUSE[right.id] || [])]);
  const out = [];
  for (const t of shuffle(list)) {
    if (out.length >= n || skip.has(t.id) || out.some((o) => o.id === t.id)) continue;
    out.push(t);
    (CONFUSE[t.id] || []).forEach((x) => skip.add(x));   // hai thẻ nhiễu cũng không được dễ nhầm với nhau
  }
  return out;
}
const optEls = (right, others) => shuffle([{ t: right, ok: true }, ...others.map((t) => ({ t, ok: false }))])
  .map((o) => ({ ok: o.ok, t: o.t, el: tCard(o.t, { class: 'cg-answer ls-opt' }) }));

function playScene(ctx) {
  const { L, step, wrap, head } = ctx;
  if (step.show) {
    const list = [
      ...shuffle(L.scenes).map((sc) => ({ cards: sceneCards(sc), text: sceneText(sc) })),
      ...L.why.map((w) => ({ cards: [tok(w.lam), tok(w.vi)], text: whyText(w) })),
    ];
    return showLoop(ctx, list.length, (i) => ({ text: list[i].text, stage: sceneEl(list[i].cards) }));
  }

  let round = 0, self = 0;
  if (step.why) {
    const order = shuffle(L.why);   // mỗi tình huống một lần, không lặp
    const ask = () => {
      if (round >= order.length) return finish(ctx, order.length, self);
      const w = order[round];
      const q = whyQ(w);
      const options = optEls(tok(w.vi), distinctOthers(tok(w.vi), L.why.map((x) => tok(x.vi)), 2));
      bindChoices(options, whyText(w), (first) => { if (first) self++; round++; ask(); }, 'Đây nè. Vì ' + w.because);
      wrap.replaceChildren(head(`Câu ${round + 1}/${order.length}`),
        h('div.ls-show', tCard(tok(w.lam), { class: 'big', onclick: () => speakText(q) })),
        h('p.cg-q', { onclick: () => speakText(q) }, q, ' 🔊'),
        h('div.cg-options.ls-options', { 'data-n': options.length }, options.map((o) => o.el)));
      speakText(q);
    };
    return ask();
  }

  // Câu hỏi Ai? Làm gì? Cái gì? Ở đâu? về các tranh (không hỏi liền hai câu về cùng một tranh)
  const qs = shuffle(L.scenes.flatMap((sc) => step.ask.filter((t) => sc[t]).map((t) => ({ sc, t }))));
  const order = [];
  while (order.length < ROUNDS && qs.length) {
    const i = qs.findIndex((x) => x.sc !== order[order.length - 1]?.sc);
    order.push(qs.splice(i < 0 ? 0 : i, 1)[0]);
  }
  const ask = () => {
    if (round >= order.length) return finish(ctx, order.length, self);
    const { sc, t } = order[round];
    const q = sceneQ(sc, t);
    const right = tok(sc[t]);
    const options = optEls(right, distinctOthers(right, L.scenes.filter((x) => x[t]).map((x) => tok(x[t])), 2));
    bindChoices(options, sceneText(sc), (first) => { if (first) self++; round++; ask(); });
    wrap.replaceChildren(head(`Câu ${round + 1}/${order.length}`),
      sceneEl(sceneCards(sc)),
      h('p.cg-q', { onclick: () => speakText(q) }, q, ' 🔊'),
      h('div.cg-options.ls-options', { 'data-n': options.length }, options.map((o) => o.el)));
    speakText(q);
  };
  ask();
}

// ---------- Khuôn 5: Bảng mô tả (bài 5) ----------
const DESC_ROUNDS = 4;   // số đồ vật mỗi buổi
const ALL_ROWS = ['la', 'mau', 'co', 'dung'];
const objTok = (o, label) => ({ id: o.id, say: o.name, label });

function playDescribe(ctx) {
  const { L, step, wrap, head } = ctx;
  if (step.show) {
    const order = shuffle(L.objects);
    return showLoop(ctx, order.length, (i) => {
      const o = order[i];
      return {
        text: describeText(o, ALL_ROWS),
        stage: h('div.ls-describe',
          tCard(objTok(o, o.name), { class: 'big', onclick: () => speakText(describeText(o, ALL_ROWS)) }),
          h('div.ls-slots.ls-table', ALL_ROWS.map((t) => slotEl(t, tCard(describeRow(o, t), { tag: 'div.card' }))))),
      };
    });
  }

  const rows = step.rows;
  const order = shuffle(L.objects).slice(0, DESC_ROUNDS);
  let round = 0, self = 0;
  const choicesFor = (o, t) => {
    const right = describeRow(o, t);
    if (t === 'co') return { right, list: shuffle([tok('to'), tok('nho')]) };
    const pool = t === 'mau' ? COLORS_5.map((c) => describeRow({ ...o, mau: c }, 'mau'))
      : L.objects.map((x) => describeRow(x, t));
    return { right, list: shuffle([right, ...distinctOthers(right, pool, 2, o.avoid)]) };
  };

  function one() {
    if (round >= order.length) return finish(ctx, order.length, self);
    const o = order[round];
    const els = rows.map((t) => slotEl(t, null));
    const area = h('div.ls-ask');
    let i = 0, helped = false;

    function ask() {
      els.forEach((e, j) => e.classList.toggle('now', j === i));
      if (i >= rows.length) return done();
      const t = rows[i];
      const q = describeQ(o, t);
      const { right, list } = choicesFor(o, t);
      let filled = false;
      const options = list.map((x) => {
        const el = tCard(x, { class: 'cg-answer ls-opt' });
        el.addEventListener('click', async () => {
          if (filled) return;
          if (x.id !== right.id) {
            helped = true;
            shake(el);
            options.find((y) => y.x.id === right.id)?.el.classList.add('hint');
            speakText('Đây nè. ' + word(right));
            return;
          }
          filled = true;
          fillSlot(els[i], right);
          await speakText(word(right));
          i++;
          ask();
        });
        return { x, el };
      });
      area.replaceChildren(
        h('p.cg-q', { onclick: () => speakText(q) }, q, ' 🔊'),
        h('div.cg-options.ls-options', { 'data-n': options.length }, options.map((x) => x.el)));
      speakText(q);
    }
    async function done() {
      if (!helped) self++;
      const text = describeText(o, rows);
      area.replaceChildren(h('div.cg-actions',
        h('button.btn.big', { type: 'button', onclick: () => readSentence(els, text) }, '🔊 Đọc lại'),
        h('button.btn.primary.big', { type: 'button', onclick: () => { stop(); round++; one(); } }, round + 1 >= order.length ? 'Xong ✓' : 'Tiếp ›')));
      await readSentence(els, text);
    }
    // Hình đồ vật không có chữ, để bé tự gọi tên
    wrap.replaceChildren(head(`Đồ vật ${round + 1}/${order.length}`),
      h('div.ls-show', tCard(objTok(o, ''), { class: 'big ls-nolabel', onclick: () => speakText(describeQ(o, rows[Math.min(i, rows.length - 1)])) })),
      h('div.ls-slots.ls-table', els),
      area);
    ask();
  }
  one();
}

// ---------- Khuôn 6: Tìm điều không đúng (bài 6) ----------
function playOddOne(ctx) {
  const { L, step, wrap, head } = ctx;
  const pair = (it, x, wrong) => sceneEl([tok(it.a), tok(x)], { wrong: wrong ? 1 : -1 });
  if (step.show) {
    const order = shuffle(L.items);
    return showLoop(ctx, order.length, (i) => ({ text: oddGood(order[i]), stage: pair(order[i], order[i].good) }));
  }
  const order = shuffle(L.items).slice(0, ROUNDS);
  let round = 0, self = 0;
  const next = (first) => { if (first) self++; round++; ask(); };

  // Bước 2: nghe câu, chọn Đúng / Không đúng (khoảng một nửa là câu không đúng)
  const bads = shuffle(order.map((_, i) => i < Math.ceil(order.length / 2)));
  function judge() {
    const it = order[round];
    const isBad = bads[round];
    const text = isBad ? oddBad(it) : oddGood(it);
    const yes = h('button.btn.ls-judge.yes', { type: 'button' }, h('span.ls-judge-ico', { 'aria-hidden': 'true' }, '👍'), 'Đúng');
    const no = h('button.btn.ls-judge.no', { type: 'button' }, h('span.ls-judge-ico', { 'aria-hidden': 'true' }, '👎'), 'Không đúng');
    bindChoices([{ ok: !isBad, el: yes }, { ok: isBad, el: no }],
      isBad ? oddWhyBad(it) : oddGood(it), next,
      `Đây nè. ${isBad ? 'Câu này chưa đúng.' : 'Câu này đúng.'} ${oddGood(it)}`);
    const say = () => speakText(`${text}. Đúng hay không đúng?`);
    wrap.replaceChildren(head(`Câu ${round + 1}/${order.length}`),
      pair(it, isBad ? it.bad : it.good),
      h('p.cg-q', { onclick: say }, text, ' 🔊'),
      h('p.ls-judge-q', 'Đúng hay không đúng?'),
      h('div.ls-judge-row', yes, no));
    say();
  }
  // Bước 3: câu không đúng, bé chọn thẻ để sửa cho đúng
  function fix() {
    const it = order[round];
    const options = optEls(tok(it.good), [tok(it.bad), ...it.opts.map(tok)]);
    const stage = pair(it, it.bad, true);
    bindChoices(options, oddGood(it), (first) => {
      stage.replaceWith(pair(it, it.good));
      setTimeout(() => next(first), 900);
    });
    const say = () => speakText(`${oddBad(it)}. Câu này chưa đúng. ${it.q}`);
    wrap.replaceChildren(head(`Câu ${round + 1}/${order.length}`),
      stage,
      h('p.cg-q', { onclick: say }, oddBad(it), ' ✗ 🔊'),
      h('p.ls-judge-q', it.q),
      h('div.cg-options.ls-options', { 'data-n': options.length }, options.map((o) => o.el)));
    say();
  }
  function ask() {
    if (round >= order.length) return finish(ctx, order.length, self);
    if (step.judge) judge(); else fix();
  }
  ask();
}
