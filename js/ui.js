import { CATEGORIES } from './data.js';
import { allCards, cardById, catById, hasAudio } from './store.js';

// Tạo phần tử: h('div.cls', {attrs}, ...children)
export function h(tag, attrs, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    kids.unshift(attrs); attrs = null;
  }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv;
      }
    }
    else if (k === 'class') el.className += ' ' + v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(Infinity)) {
    if (k == null || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}

// Hình bên trong thẻ
export function cardFace(c) {
  if (!c) return h('div.face.face-text', '?');
  if (c.blank) return h('div.face');
  if (c.img) {
    // Hình không tải được (mất mạng, máy chưa lưu đủ hình…): hiện chữ to thay cho biểu tượng ảnh vỡ,
    // và tự thử tải lại khi có mạng
    const img = h('img.face', { src: c.img, alt: '', draggable: 'false', loading: 'lazy' });
    img.addEventListener('error', () => {
      if (!img.isConnected) return;
      const fallback = h('div.face.face-label', c.label || '');
      img.replaceWith(fallback);
      window.addEventListener('online', () => { if (fallback.isConnected) fallback.replaceWith(cardFace(c)); }, { once: true });
    }, { once: true });
    return img;
  }
  if (c.swatch) return h('div.face.face-swatch', { style: { background: c.swatch } });
  if (c.text) return h('div.face.face-text', c.text);
  if (c.emoji) return h('div.face.face-emoji', { 'data-len': [...c.emoji].length > 2 ? 'long' : null }, c.emoji);
  return h('div.face');
}

// Thẻ hình hoàn chỉnh (viền theo màu nhóm + chữ dưới hình)
export function cardEl(idOrCard, opts = {}) {
  const c = typeof idOrCard === 'string' ? cardById(idOrCard) : idOrCard;
  const color = c?.blank ? '#d6d3cc' : catById(c?.cat).color;
  return h(opts.tag || 'button.card', {
    class: opts.class, type: 'button', style: { '--cat': color },
    'data-id': c?.id, 'aria-label': c?.label || 'thẻ trắng', onclick: opts.onclick,
  },
    cardFace(c),
    c?.blank ? h('span.label', ' ') : h('span.label', c?.label ?? '(đã xoá)'),
    opts.badge,
  );
}

export function toast(msg, ms = 2200) {
  const t = h('div.toast', msg);
  document.body.append(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, ms);
}

export function modal(content, { onClose } = {}) {
  const back = h('div.modal-back');
  const box = h('div.modal', { role: 'dialog' }, content);
  back.append(box);
  const close = () => {
    back.remove();
    // Mở lại cuộn trang khi không còn hộp thoại nào
    if (!document.querySelector('.modal-back')) document.body.classList.remove('modal-open');
    onClose?.();
  };
  back.addEventListener('click', (e) => { if (e.target === back) close(); });
  document.body.append(back);
  document.body.classList.add('modal-open'); // khoá cuộn trang phía sau khi hộp thoại đang mở
  return { close, box, back };
}

export function confirmBox(text, okText = 'Đồng ý') {
  return new Promise((resolve) => {
    const m = modal(h('div.confirm',
      h('p', text),
      h('div.row.end',
        h('button.btn', { onclick: () => { resolve(false); m.close(); } }, 'Thôi'),
        h('button.btn.primary', { onclick: () => { resolve(true); m.close(); } }, okText)),
    ), { onClose: () => resolve(false) });
  });
}

// Bộ lọc theo nhóm thẻ. Màn hình rộng: các nút nhóm xuống dòng để thấy hết.
// Điện thoại: ô chọn thả xuống (gọn, quen thuộc, không phải vuốt ngang).
export function categoryFilter(current, onChange) {
  const opts = [{ id: 'all', name: 'Tất cả', color: '#444' }, ...CATEGORIES];
  const chips = h('div.chips', opts.map((c) =>
    h('button.chip', { type: 'button', 'data-cat': c.id, style: { '--cat': c.color }, onclick: () => set(c.id) }, c.name)));
  const select = h('select.input.cat-select', { 'aria-label': 'Chọn nhóm thẻ', onchange: (e) => set(e.target.value) },
    opts.map((c) => h('option', { value: c.id }, c.name)));
  function mark(v) {
    chips.querySelectorAll('.chip').forEach((b) => b.classList.toggle('on', b.dataset.cat === v));
    select.value = v;
  }
  function set(v) { mark(v); onChange(v); }
  mark(current);
  return h('div.cat-filter', h('label.cat-select-wrap', h('span', 'Nhóm thẻ:'), select), chips);
}

// Bảng chọn thẻ cho cô. multi: chọn nhiều, theo thứ tự bấm.
export function pickCards({ selected = [], multi = true, max = 99, title = 'Chọn thẻ' } = {}) {
  return new Promise((resolve) => {
    let chosen = [...selected];
    let cat = 'all';
    let q = '';
    const grid = h('div.grid.pick-grid');
    const count = h('span');
    const search = h('input.search', { type: 'search', placeholder: 'Tìm thẻ…', oninput: (e) => { q = e.target.value.trim().toLowerCase(); draw(); } });
    const chips = categoryFilter(cat, (v) => { cat = v; grid.scrollTop = 0; draw(); });

    function draw() {
      const list = allCards().filter((c) => (cat === 'all' || c.cat === cat) && (!q || c.label.toLowerCase().includes(q)));
      grid.replaceChildren(...list.map((c) => {
        const idx = chosen.indexOf(c.id);
        return cardEl(c, {
          class: idx >= 0 ? 'picked' : '',
          badge: idx >= 0 ? h('span.badge', multi ? idx + 1 : '✓') : null,
          onclick: () => {
            if (!multi) { done([c.id]); return; }
            if (idx >= 0) chosen.splice(idx, 1);
            else if (chosen.length < max) chosen.push(c.id);
            else toast(`Tối đa ${max} thẻ`);
            draw();
          },
        });
      }));
      if (!list.length) grid.append(h('p.muted', 'Không có thẻ nào.'));
      count.textContent = multi ? `✓ Xong (${chosen.length})` : '';
    }
    // Ghi nhận lựa chọn trước khi đóng (đóng hộp sẽ gọi onClose → resolve(null), lúc đó không còn tác dụng)
    const done = (val) => { resolve(val); m.close(); };
    const m = modal(h('div.picker',
      h('div.picker-head',
        h('h2', title),
        h('button.btn.ghost', { onclick: () => done(null) }, 'Huỷ'),
        multi && h('button.btn.primary', { onclick: () => done(chosen) }, count)),
      h('div.picker-tools',
        h('p.picker-hint', multi
          ? 'Chạm vào thẻ để chọn, chạm lần nữa để bỏ chọn. Chọn xong bấm “✓ Xong”.'
          : 'Chạm vào một thẻ để chọn.'),
        search, chips),
      grid,
    ), { onClose: () => resolve(null) });
    m.box.classList.add('full');
    m.back.classList.add('full-back');
    draw();
  });
}

// ---------- Chế độ cho cháu ----------
// Ẩn thanh điều khiển, giữ nút góc 1 giây mới thoát (tránh cháu bấm nhầm).
const HOLD_MS = 1000;
// Nút Quay lại / vuốt quay lại của máy không thoát được: mỗi lần bị lùi, thêm lại một bước lịch sử.
function stayInChildMode() {
  if (document.body.classList.contains('child')) history.pushState({ aac: 'child' }, '', location.href);
}

export function enterChildMode(exitTo) {
  document.body.classList.add('child');
  history.pushState({ aac: 'child' }, '', location.href);
  window.addEventListener('popstate', stayInChildMode);
  const el = document.documentElement;
  el.requestFullscreen?.().catch(() => {});
  const ring = h('span.hold-ring');
  let timer = null;
  // Giữ 1 giây bằng ngón tay, chuột, hoặc giữ phím Enter / Space (cho người hỗ trợ dùng bàn phím)
  const start = () => {
    if (timer) return;
    btn.classList.add('holding');
    timer = setTimeout(() => { timer = null; leaveChildMode(); location.hash = exitTo; }, HOLD_MS);
  };
  const btn = h('button.hold-exit', {
    type: 'button', 'aria-label': 'Giữ 1 giây để thoát (giữ chạm, hoặc giữ phím Enter hay Space)',
    onpointerdown: (e) => { e.preventDefault(); start(); },
    onpointerup: cancel, onpointerleave: cancel, onpointercancel: cancel,
    onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) start(); } },
    onkeyup: (e) => { if (e.key === 'Enter' || e.key === ' ') cancel(); },
    onblur: cancel,
    onclick: (e) => e.preventDefault(),
    oncontextmenu: (e) => e.preventDefault(),
  }, ring, '⏏');
  let hinted = 0;
  function cancel() {
    if (timer && Date.now() - hinted > 4000) { hinted = Date.now(); toast('Người lớn: giữ nút ⏏ khoảng 1 giây để thoát'); }
    clearTimeout(timer); timer = null; btn.classList.remove('holding');
  }
  return btn;
}
export function leaveChildMode() {
  window.removeEventListener('popstate', stayInChildMode);
  document.body.classList.remove('child');
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
}

export const audioBadge = (id) => (hasAudio(id) ? h('span.mic', { title: 'Có giọng cô' }, '🎙') : null);
