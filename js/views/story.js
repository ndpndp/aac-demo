// Câu chuyện xã hội (sổ tay mục 9): truyện ngắn có hình, mỗi trang 1–3 câu,
// kể về một tình huống và cách bé nên làm. Bé xem từng trang, app đọc to.
import { h, cardEl, enterChildMode, confirmBox, toast } from '../ui.js';
import { getTool, setTool, getSettings } from '../store.js';
import { speakText, stop } from '../speech.js';
import { cardListEditor, tipBox, playBar, toggle } from './common.js';

const MAX_PAGES = 12;
const currentStory = (st) => st.list.find((q) => q.id === st.current) || st.list[0];
export const fillName = (text) => (text || '').replace(/\{ten\}/g, getSettings().childName || 'một bạn nhỏ');

// 6 loại câu theo sổ tay, kèm câu mẫu để chèn
const SENTENCE_TYPES = [
  ['Miêu tả', 'Chuyện xảy ra ở đâu, có ai, làm gì, vì sao.', 'Hôm nay tôi đi siêu thị với mẹ.'],
  ['Cảm nhận', 'Bé và người khác cảm thấy thế nào.', 'Khi tôi la to, mọi người thấy giật mình.'],
  ['Hướng dẫn', 'Điều bé nên nói hoặc nên làm.', 'Tôi sẽ nắm tay mẹ khi đi trong siêu thị.'],
  ['Khẳng định', 'Nhấn mạnh điều quan trọng, giúp bé yên tâm.', 'Nắm tay mẹ là rất quan trọng.'],
  ['Hỗ trợ', 'Ai sẽ giúp bé.', 'Mẹ sẽ giúp tôi chọn đồ.'],
  ['Tự nhắc', 'Cách bé tự nhớ phải làm gì.', 'Khi thấy cửa siêu thị, tôi nhớ nắm tay mẹ.'],
];

export function storySetup(root) {
  const st = getTool('story');
  const save = () => setTool('story', st);
  let lastText = null; // ô chữ vừa sửa, để chèn câu mẫu
  let bar;

  function draw() {
    const story = currentStory(st);
    if (story) st.current = story.id;
    const chips = h('div.chips.seq-chips',
      st.list.map((q) => h('button.chip', {
        type: 'button', class: story && q.id === story.id ? 'on' : '', style: { '--cat': '#e05a9a' },
        onclick: () => { st.current = q.id; save(); draw(); },
      }, q.title || '(chưa đặt tên)')),
      h('button.chip', { type: 'button', style: { '--cat': '#9aa1a6' }, onclick: () => {
        const q = { id: 't-' + Date.now().toString(36), title: 'Truyện mới', pages: [{ ids: [], text: '' }] };
        st.list.push(q); st.current = q.id; save(); draw();
        setTimeout(() => root.querySelector('.story-title')?.select(), 50);
      } }, '＋ Truyện mới'));

    const parts = [
      h('p.lead', 'Truyện ngắn có hình kể về một tình huống (đi khám bệnh, lớp mới, chờ đến lượt…) và điều bé nên làm. Viết ', h('b', '{ten}'), ' để app tự thay bằng tên bé.'),
      chips,
    ];
    if (!story) {
      parts.push(h('p.muted', 'Chưa có truyện nào. Bấm “＋ Truyện mới” để tạo.'));
      root.replaceChildren(...parts);
      return;
    }

    const pages = story.pages.map((pg, i) => {
      const ta = h('textarea.input.story-text', {
        rows: 3, maxlength: 300, placeholder: 'Viết 1–3 câu ngắn. Ví dụ: Tôi ngồi chờ đến lượt.',
        onfocus: (e) => { lastText = { el: e.target, pg }; },
        onpointerdown: (e) => { lastText = { el: e.target, pg }; },
        oninput: (e) => { lastText = { el: e.target, pg }; pg.text = e.target.value; save(); },
      });
      ta.value = pg.text;
      return h('div.story-page',
        h('div.story-page-head',
          h('b', `Trang ${i + 1}`),
          h('span.spacer'),
          h('button.icon-btn', { type: 'button', 'aria-label': 'Lên trên', disabled: i === 0, onclick: () => movePage(i, -1) }, '▲'),
          h('button.icon-btn', { type: 'button', 'aria-label': 'Xuống dưới', disabled: i === story.pages.length - 1, onclick: () => movePage(i, 1) }, '▼'),
          h('button.icon-btn.danger', { type: 'button', 'aria-label': 'Xoá trang', disabled: story.pages.length === 1, onclick: () => { story.pages.splice(i, 1); save(); draw(); } }, '✕')),
        cardListEditor({ ids: pg.ids, max: 2, title: `Chọn hình cho trang ${i + 1}`, onChange: save }),
        ta);
    });
    function movePage(i, d) { [story.pages[i], story.pages[i + d]] = [story.pages[i + d], story.pages[i]]; save(); draw(); }

    parts.push(
      h('section.panel',
        h('label.field', h('span', 'Tên truyện'),
          h('input.input.story-title', { value: story.title, maxlength: 50,
            onchange: (e) => { story.title = e.target.value.trim() || 'Truyện mới'; save(); draw(); } })),
        ...pages,
        story.pages.length < MAX_PAGES && h('button.btn', { type: 'button', onclick: () => {
          story.pages.push({ ids: [], text: '' }); save(); draw();
          setTimeout(() => [...root.querySelectorAll('.story-text')].pop()?.focus(), 50);
        } }, '＋ Thêm trang'),
        h('details.tips.sentence-types',
          h('summary', '✍️ Gợi ý 6 loại câu (theo sổ tay)'),
          h('p.muted', 'Bấm vào ô chữ của một trang, rồi bấm “Chèn” để thêm câu mẫu và sửa lại cho hợp với bé.'),
          ...SENTENCE_TYPES.map(([name, desc, ex]) => h('div.stype',
            h('div', h('b', name), ' – ', desc, h('br'), h('i', ex)),
            h('button.btn', { type: 'button', onclick: () => {
              if (!lastText) { toast('Hãy bấm vào ô chữ của một trang trước'); return; }
              const { el, pg } = lastText;
              pg.text = (pg.text.trim() ? pg.text.trim() + ' ' : '') + ex;
              el.value = pg.text; save(); el.focus();
            } }, 'Chèn')))),
        toggle('Tự đọc to khi lật trang', st.autoRead !== false, (v) => { st.autoRead = v; save(); }),
        h('div.row.wrap',
          h('button.btn.danger', { type: 'button', onclick: async () => {
            if (!(await confirmBox(`Xoá truyện “${story.title}”?`, 'Xoá'))) return;
            st.list = st.list.filter((q) => q !== story); st.current = st.list[0]?.id || ''; save(); draw(); toast('Đã xoá truyện');
          } }, '🗑 Xoá truyện này')),
      ),
      tipBox('Cách dùng (theo sổ tay)', [
        'Chọn một hành vi hoặc tình huống cần giúp bé, và điều bé nên làm thay vào đó.',
        'Mỗi trang 1–3 câu ngắn, có hình. Viết như bé đang tự kể (“tôi…”).',
        'Đọc cùng bé ở chỗ yên tĩnh. Giải thích điều quan trọng trong truyện.',
        'Đọc 1–2 lần, và đọc trước khi tình huống xảy ra (ví dụ trước giờ đi khám).',
        'Làm mẫu điều bé nên làm. Cho bé kể lại cho người khác nghe.',
      ]),
    );
    bar = playBar('#/story/play', !story.pages.length);
    parts.push(bar);
    root.replaceChildren(...parts.filter(Boolean));
  }
  draw();
}

export function storyPlay(root) {
  const st = getTool('story');
  const story = currentStory(st);
  const exit = enterChildMode('#/story');
  if (!story || !story.pages.length) { location.hash = '#/story'; return; }
  const n = story.pages.length;
  let i = 0;
  const wrap = h('div.story-play');

  const read = () => speakText(fillName(story.pages[i].text));
  function go(d) {
    const ni = i + d;
    if (ni < 0) return;
    stop();
    i = ni;
    draw();
    if (i < n && st.autoRead !== false) read();
  }
  function draw() {
    if (i >= n) {
      wrap.replaceChildren(h('div.story-end',
        h('div.seq-cheer', '📖 Hết truyện'),
        h('div.story-end-title', story.title),
        h('div.row',
          h('button.btn.big', { type: 'button', onclick: () => go(-1) }, '‹ Trang trước'),
          h('button.btn.primary.big', { type: 'button', onclick: () => { i = 0; draw(); if (st.autoRead !== false) read(); } }, '↺ Đọc lại'))));
      speakText('Hết truyện');
      return;
    }
    const pg = story.pages[i];
    wrap.replaceChildren(...[
      i === 0 && h('div.story-heading', story.title),
      h('div.story-imgs', { 'data-n': pg.ids.length }, pg.ids.map((id) => cardEl(id, { tag: 'div.card', class: 'big' }))),
      h('p.story-line', { onclick: read }, fillName(pg.text) || ' '),
      h('div.dots', story.pages.map((_, k) => h('span.dot', { class: k < i ? 'done' : k === i ? 'on' : '' }))),
      h('div.story-nav',
        h('button.btn.big', { type: 'button', disabled: i === 0, onclick: () => go(-1), 'aria-label': 'Trang trước' }, '‹'),
        h('button.btn.big.speak', { type: 'button', onclick: read, 'aria-label': 'Đọc trang này' }, '🔊'),
        h('button.btn.primary.big', { type: 'button', onclick: () => go(1), 'aria-label': 'Trang sau' }, i === n - 1 ? 'Hết ✓' : '›')),
    ].filter(Boolean));
  }
  // Vuốt ngang để lật trang
  let x0 = null;
  wrap.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  wrap.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 70) go(dx < 0 ? 1 : -1);
  });
  draw();
  if (st.autoRead !== false) speakText(story.title).then(read);
  root.append(exit, wrap);
}
