import { h, cardEl, modal, toast, confirmBox, audioBadge, categoryFilter } from '../ui.js';
import { CATEGORIES } from '../data.js';
import {
  allCards, cardById, setOverride, saveCustomCard, deleteCustomCard,
  saveAudio, deleteAudio, hasAudio,
} from '../store.js';
import { speakCard } from '../speech.js';

export function libraryView(root) {
  let cat = 'all';
  let q = '';
  const grid = h('div.grid.lib-grid');
  const chips = categoryFilter(cat, (v) => { cat = v; draw(); });

  function draw() {
    const list = allCards({ includeHidden: true })
      .filter((c) => (cat === 'all' || c.cat === cat) && (!q || c.label.toLowerCase().includes(q)));
    grid.replaceChildren(
      h('button.card.add-card', { type: 'button', onclick: () => newCardDialog(draw) }, h('span.plus', '＋'), h('span.label', 'Thẻ mới')),
      ...list.map((c) => cardEl(c, {
        class: c.hidden ? 'hidden-card' : '',
        badge: [audioBadge(c.id), c.hidden && h('span.badge.gray', 'ẩn')],
        onclick: () => editDialog(c.id, draw),
      })));
  }

  root.append(
    h('p.lead', 'Chạm vào thẻ để đổi tên, ghi âm giọng cô hoặc ẩn thẻ. Bấm ', h('b', '＋ Thẻ mới'), ' để chụp ảnh đồ vật thật của lớp.'),
    h('div.picker-tools',
      h('input.search', { type: 'search', placeholder: 'Tìm thẻ…', oninput: (e) => { q = e.target.value.trim().toLowerCase(); draw(); } }),
      chips),
    grid,
  );
  draw();
}

function editDialog(id, onDone) {
  const c = cardById(id);
  const label = h('input.input', { value: c.label, maxlength: 40 });
  const catSel = c.custom && h('select.input', CATEGORIES.map((k) => h('option', { value: k.id, selected: k.id === c.cat }, k.name)));
  const rec = recorder(id);

  const m = modal(h('div.edit-card',
    h('div.edit-preview', cardEl(c, { tag: 'div.card', class: 'big' })),
    h('label.field', h('span', 'Tên thẻ (chữ hiện dưới hình và được đọc to)'), label),
    catSel && h('label.field', h('span', 'Nhóm'), catSel),
    h('div.field', h('span', 'Giọng đọc của cô'), rec),
    h('div.row.wrap',
      !c.custom && h('button.btn', { type: 'button', onclick: () => { setOverride(id, { hidden: !c.hidden }); m.close(); onDone(); } },
        c.hidden ? '👁 Hiện lại thẻ' : '🙈 Ẩn thẻ này'),
      c.custom && h('button.btn.danger', { type: 'button', onclick: async () => {
        if (await confirmBox(`Xoá hẳn thẻ “${c.label}”? Không lấy lại được.`, 'Xoá')) {
          await deleteCustomCard(id); m.close(); onDone(); toast('Đã xoá thẻ');
        }
      } }, '🗑 Xoá thẻ'),
      h('span.spacer'),
      h('button.btn', { type: 'button', onclick: () => m.close() }, 'Đóng'),
      h('button.btn.primary', { type: 'button', onclick: async () => {
        const name = label.value.trim();
        if (!name) { toast('Hãy nhập tên thẻ'); return; }
        if (c.custom) await saveCustomCard({ ...c, label: name, cat: catSel.value });
        else setOverride(id, { label: name });
        m.close(); onDone(); toast('Đã lưu');
      } }, 'Lưu'),
    ),
  ), { onClose: onDone });
}

// Ghi âm tối đa 5 giây cho một thẻ
function recorder(id) {
  const box = h('div.recorder');
  let mr, chunks, timer;
  function draw(state = 'idle') {
    box.replaceChildren(...[
      state === 'rec'
        ? h('button.btn.danger', { type: 'button', onclick: () => mr?.stop() }, '⏹ Dừng ghi')
        : h('button.btn', { type: 'button', onclick: start }, hasAudio(id) ? '🎙 Ghi lại' : '🎙 Ghi âm'),
      hasAudio(id) && state !== 'rec' && h('button.btn', { type: 'button', onclick: () => speakCard(id) }, '▶ Nghe'),
      hasAudio(id) && state !== 'rec' && h('button.btn.ghost', { type: 'button', onclick: async () => { await deleteAudio(id); draw(); } }, 'Xoá giọng'),
      !hasAudio(id) && state !== 'rec' && h('button.btn.ghost', { type: 'button', onclick: () => speakCard(id) }, '▶ Nghe giọng máy'),
      state === 'rec' && h('span.rec-dot', 'Đang ghi…'),
    ].filter(Boolean));
  }
  async function start() {
    if (!window.isSecureContext) { toast('Ghi âm chỉ chạy khi mở app bằng địa chỉ https:// (ví dụ trên GitHub Pages)', 4000); return; }
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { toast('Máy/trình duyệt này không hỗ trợ ghi âm'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { toast('Chưa được phép dùng micro'); return; }
    chunks = [];
    mr = new MediaRecorder(stream);
    mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.onstop = async () => {
      clearTimeout(timer);
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
      if (blob.size > 0) { await saveAudio(id, blob); toast('Đã lưu giọng cô'); }
      draw();
    };
    mr.start();
    timer = setTimeout(() => mr.state === 'recording' && mr.stop(), 5000);
    draw('rec');
  }
  draw();
  return box;
}

function newCardDialog(onDone) {
  let imgData = null;
  const preview = h('div.edit-preview');
  const label = h('input.input', { placeholder: 'Ví dụ: cô Hồng, ly nước của Nam…', maxlength: 40 });
  const emoji = h('input.input.emoji-input', { placeholder: 'hoặc gõ 1 emoji', maxlength: 8, oninput: drawPreview });
  const catSel = h('select.input', CATEGORIES.map((k) => h('option', { value: k.id, selected: k.id === 'rieng' }, k.name)));
  const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    imgData = await resizeImage(f, 480);
    drawPreview();
  } });
  function drawPreview() {
    const c = { id: 'preview', label: label.value || 'thẻ mới', cat: catSel.value, img: imgData, emoji: !imgData && emoji.value.trim() };
    preview.replaceChildren(cardEl(c, { tag: 'div.card', class: 'big' }));
  }
  label.addEventListener('input', drawPreview);
  catSel.addEventListener('change', drawPreview);

  const m = modal(h('div.edit-card',
    h('h2', 'Thẻ mới'),
    preview,
    h('div.row.wrap',
      h('button.btn.primary', { type: 'button', onclick: () => file.click() }, '📷 Chụp / chọn ảnh'),
      emoji, file),
    h('p.muted', 'Ảnh chụp đồ vật thật dễ hiểu hơn hình vẽ. Chụp rõ, nền trơn, càng ít chi tiết thừa càng tốt.'),
    h('label.field', h('span', 'Tên thẻ'), label),
    h('label.field', h('span', 'Nhóm'), catSel),
    h('div.row.end',
      h('button.btn', { type: 'button', onclick: () => m.close() }, 'Huỷ'),
      h('button.btn.primary', { type: 'button', onclick: async () => {
        const name = label.value.trim();
        if (!name) { toast('Hãy nhập tên thẻ'); return; }
        if (!imgData && !emoji.value.trim()) { toast('Hãy chụp ảnh hoặc gõ một emoji'); return; }
        await saveCustomCard({
          id: 'c-' + Date.now().toString(36), label: name, cat: catSel.value,
          img: imgData || undefined, emoji: imgData ? undefined : emoji.value.trim(),
        });
        m.close(); onDone(); toast('Đã thêm thẻ – chạm vào thẻ để ghi âm giọng cô');
      } }, 'Thêm thẻ')),
  ));
  drawPreview();
}

// Thu nhỏ ảnh chụp để lưu gọn trong máy
function resizeImage(file, max) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.width, im.height));
      const cv = document.createElement('canvas');
      cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(im, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/jpeg', 0.85));
    };
    im.onerror = reject;
    im.src = url;
  });
}
