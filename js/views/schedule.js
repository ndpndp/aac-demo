import { h, cardEl, enterChildMode, toast } from '../ui.js';
import { getTool, setTool } from '../store.js';
import { speakCard, speakText } from '../speech.js';
import { cardListEditor, tipBox, playBar, stepTitle } from './common.js';

export function scheduleSetup(root) {
  const st = getTool('schedule');
  const save = () => setTool('schedule', st);
  const today = h('div.today');

  function drawToday() {
    today.replaceChildren(
      h('h2.section', 'Hôm nay có hoạt động bị huỷ?'),
      h('p.muted', 'Chạm vào hoạt động bị huỷ để che bằng biểu tượng “không”, rồi thêm hoạt động thay thế ngay sau nó ở danh sách trên.'),
      h('div.grid.mini-grid', st.ids.map((id, i) => cardEl(id, {
        class: st.cancelled.includes(i) ? 'cancelled' : '',
        badge: st.cancelled.includes(i) ? h('span.no-mark', '🚫') : null,
        onclick: () => {
          st.cancelled = st.cancelled.includes(i) ? st.cancelled.filter((x) => x !== i) : [...st.cancelled, i];
          save(); drawToday();
        },
      }))),
      h('div.row',
        h('button.btn', { type: 'button', onclick: () => { st.done = []; st.cancelled = []; save(); drawToday(); toast('Đã bắt đầu ngày mới'); } },
          '↺ Bắt đầu ngày mới'),
        h('span.muted', st.done.length ? `Đã xong ${st.done.length}/${st.ids.length} hoạt động` : '')),
    );
  }

  root.append(
    stepTitle(1, 'Xếp các hoạt động trong ngày theo thứ tự', 'Bấm “＋ Thêm thẻ”. Chạm vào một thẻ để đổi chỗ hoặc bỏ.'),
    cardListEditor({
      ids: st.ids, title: 'Chọn hoạt động trong ngày',
      onChange: () => { st.done = []; st.cancelled = []; save(); drawToday(); },
    }),
    h('div.options',
      h('div.seg', h('span', 'Cách xếp:'),
        ...[['doc', '↕ Dọc (từ trên xuống)'], ['ngang', '↔ Ngang (trái qua phải)']].map(([v, t]) =>
          h('button.btn', { type: 'button', class: st.orient === v ? 'on' : '', onclick: (e) => {
            st.orient = v; save();
            e.currentTarget.parentNode.querySelectorAll('.btn').forEach((b) => b.classList.toggle('on', b === e.currentTarget));
          } }, t)))),
    today,
    tipBox('Mẹo từ sổ tay', [
      'Trước mỗi hoạt động, chỉ cho cháu thấy hình việc sắp làm: “Nhìn nè, giờ ăn trưa”.',
      'Xong hoạt động thì đánh dấu xong (giống lấy hình xuống hoặc che lại).',
      'Khi cháu đòi đổi, chỉ vào hình để nhắc việc đang làm và việc tiếp theo.',
      'Báo trước cho cháu khi lịch thay đổi – dùng biểu tượng “không” cho hoạt động bị huỷ.',
      'Nhóm cả lớp: xếp ngang, hình to. Một cháu: xếp dọc.',
    ]),
    playBar('#/schedule/play'),
  );
  drawToday();
}

export function schedulePlay(root) {
  const st = getTool('schedule');
  const exit = enterChildMode('#/schedule');
  const list = h('div.sched', { class: st.orient === 'ngang' ? 'horizontal' : 'vertical' });
  const doneBtn = h('button.btn.primary.big', { type: 'button', onclick: markDone }, '✓ Xong việc này');
  // Hoàn tác lần đánh dấu gần nhất (khi bé hoặc người lớn chạm nhầm)
  const undoBtn = h('button.icon-btn.big', { type: 'button', 'aria-label': 'Bỏ đánh dấu việc vừa xong', onclick: undoDone }, '↶');
  const bar = h('div.sched-bar', undoBtn, doneBtn);
  let busy = false;

  const current = () => st.ids.findIndex((_, i) => !st.done.includes(i) && !st.cancelled.includes(i));

  function draw() {
    const cur = current();
    list.replaceChildren(...st.ids.map((id, i) => {
      const done = st.done.includes(i), cancel = st.cancelled.includes(i);
      return h('div.sched-item', { class: done ? 'done' : cancel ? 'cancelled' : i === cur ? 'now' : '' },
        i === cur && h('span.now-tag', 'Bây giờ'),
        cardEl(id, {
          class: 'big',
          onclick: () => speakCard(id),
          badge: done ? h('span.check', '✓') : cancel ? h('span.no-mark', '🚫') : null,
        }));
    }));
    doneBtn.hidden = cur < 0;
    undoBtn.hidden = !st.done.length;
    if (cur < 0) list.append(h('div.all-done', '🎉 Xong hết rồi!'));
    list.querySelector('.now')?.scrollIntoView({ block: 'center', inline: 'center', behavior: document.documentElement.dataset.motion === 'low' ? 'auto' : 'smooth' });
  }
  async function markDone() {
    // Chặn chạm liên tiếp: mỗi lần chỉ đánh dấu một việc, nghỉ một nhịp rồi mới nhận chạm tiếp
    if (busy) return;
    const cur = current();
    if (cur < 0) return;
    busy = true;
    doneBtn.disabled = true;
    setTimeout(() => { busy = false; doneBtn.disabled = false; }, 1500);
    st.done.push(cur);
    setTool('schedule', st);
    draw();
    const nx = current();
    if (nx >= 0) { await speakText('Tiếp theo'); speakCard(st.ids[nx]); }
  }
  function undoDone() {
    if (!st.done.length) return;
    st.done.pop();
    setTool('schedule', st);
    busy = false; doneBtn.disabled = false;
    draw();
    const cur = current();
    if (cur >= 0) speakCard(st.ids[cur]);
  }
  draw();
  const cur = current();
  if (cur >= 0) speakText('Bây giờ').then(() => speakCard(st.ids[cur]));
  root.append(exit, list, bar);
}
