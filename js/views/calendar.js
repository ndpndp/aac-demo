// Lịch tháng bằng hình (sổ tay mục 3.3): đánh dấu ngày đặc biệt, cho bé biết hôm nay là ngày gì
// và còn bao nhiêu ngày nữa mới đến sự kiện bé đang chờ.
import { h, cardEl, cardFace, enterChildMode, modal, pickCards, toast } from '../ui.js';
import { getTool, setTool, cardById, catById } from '../store.js';
import { speakText } from '../speech.js';
import { tipBox, playBar, toggle } from './common.js';

const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const DAY = 86400000;
const daysBetween = (a, b) => Math.round((b - a) / DAY);
const WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const HEAD = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const isWeekend = (d) => d.getDay() === 0 || d.getDay() === 6;
const longDate = (d) => `${WEEKDAY[d.getDay()]}, ngày ${d.getDate()} tháng ${d.getMonth() + 1}`;

const eventsOn = (st, k) => st.events.filter((e) => e.date === k);
const eventText = (e) => e.text || cardById(e.id)?.label || '';
// Thẻ hiện tên sự kiện cô đã đặt (ví dụ “sinh nhật Nam”) thay cho tên thẻ
const withText = (id, e) => (e ? { ...cardById(id), label: eventText(e) } : id);
// Sự kiện sắp tới gần nhất (sau hôm nay)
function nextEvent(st) {
  const t = keyOf(today0());
  return st.events.filter((e) => e.date > t).sort((a, b) => a.date.localeCompare(b.date))[0];
}

// Ô hình nhỏ trong lịch
const mini = (id) => {
  const c = cardById(id);
  return h('span.cal-mini', { style: { '--cat': catById(c?.cat).color } }, cardFace(c));
};

function monthGrid(st, year, month, { onDay, compact } = {}) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const t = today0();
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(h('div.cal-cell.empty'));
  for (let d = 1; d <= days; d++) {
    const date = new Date(year, month, d);
    const k = keyOf(date);
    const evs = eventsOn(st, k);
    let icons = evs.slice(0, 2).map((e) => mini(e.id));
    if (evs.length > 2) icons.push(h('span.cal-more', '+' + (evs.length - 2)));
    if (!evs.length && st.schoolDays) icons = [h('span.cal-day-kind', mini(isWeekend(date) ? 'o-nha' : 'truong-hoc'))];
    cells.push(h(onDay ? 'button.cal-cell' : 'div.cal-cell', {
      type: onDay ? 'button' : null,
      class: [date < t ? 'past' : '', k === keyOf(t) ? 'today' : '', isWeekend(date) ? 'weekend' : '', evs.length ? 'has-event' : ''].join(' '),
      onclick: onDay ? () => onDay(k) : null,
      'aria-label': `ngày ${d}` + (evs.length ? ': ' + evs.map(eventText).join(', ') : ''),
    }, h('span.cal-num', d), h('span.cal-icons', icons)));
  }
  return h('div.cal-grid', { class: compact ? 'compact' : '' },
    HEAD.map((x, i) => h('div.cal-head', { class: i >= 5 ? 'weekend' : '' }, x)),
    cells);
}

export function calendarSetup(root) {
  const st = getTool('calendar');
  const save = () => setTool('calendar', st);
  const t = today0();
  let year = t.getFullYear(), month = t.getMonth();

  function draw() {
    const upcoming = st.events.filter((e) => e.date >= keyOf(t)).sort((a, b) => a.date.localeCompare(b.date));
    root.replaceChildren(
      h('p.lead', 'Chạm vào một ngày để thêm sự kiện: sinh nhật, ngày nghỉ, đi chơi… Bé sẽ biết còn mấy ngày nữa mới đến.'),
      h('div.cal-nav',
        h('button.icon-btn.big', { type: 'button', 'aria-label': 'Tháng trước', onclick: () => { month--; if (month < 0) { month = 11; year--; } draw(); } }, '‹'),
        h('div.cal-title', `Tháng ${month + 1} / ${year}`),
        h('button.icon-btn.big', { type: 'button', 'aria-label': 'Tháng sau', onclick: () => { month++; if (month > 11) { month = 0; year++; } draw(); } }, '›'),
        (year !== t.getFullYear() || month !== t.getMonth()) && h('button.btn', { type: 'button', onclick: () => { year = t.getFullYear(); month = t.getMonth(); draw(); } }, 'Hôm nay')),
      monthGrid(st, year, month, { onDay: (k) => dayDialog(k) }),
      h('section.panel',
        h('h2', 'Sắp tới'),
        upcoming.length
          ? h('div.cal-list', upcoming.map((e) => {
            const d = parseKey(e.date);
            const n = daysBetween(t, d);
            return h('div.cal-row',
              mini(e.id),
              h('div.cal-row-text', h('b', eventText(e)), h('span.muted', `${longDate(d)} · ${n === 0 ? 'hôm nay' : n === 1 ? 'ngày mai' : `còn ${n} ngày`}`)),
              h('button.icon-btn.danger', { type: 'button', 'aria-label': 'Xoá', onclick: () => { st.events = st.events.filter((x) => x !== e); save(); draw(); } }, '✕'));
          }))
          : h('p.muted', 'Chưa có sự kiện nào sắp tới.'),
        toggle('Hiện ngày đi học và ngày ở nhà', st.schoolDays, (v) => { st.schoolDays = v; save(); draw(); },
          'Thứ 2–6 hiện hình trường học, thứ 7 và chủ nhật hiện hình ở nhà (trừ ngày có sự kiện).'),
      ),
      tipBox('Cách dùng (theo sổ tay)', [
        'Đánh dấu những ngày đặc biệt bé cần biết trước: ngày đi học lại, sinh nhật, ngày nghỉ, đi chơi, đi khám…',
        'Mỗi sáng cùng bé xem lịch: hôm nay là ngày gì, còn mấy ngày nữa đến sự kiện bé chờ.',
        'Ngày đã qua sẽ mờ đi, giống như cất tranh hoặc gạch ngày trên lịch giấy.',
        'Lịch giúp bé không bị bất ngờ khi có ngày khác với mọi ngày, nhất là bé không thích thay đổi.',
      ]),
      playBar('#/calendar/play'),
    );
  }

  function dayDialog(k) {
    const d = parseKey(k);
    const body = h('div.edit-card');
    function drawDialog() {
      const evs = eventsOn(st, k);
      body.replaceChildren(
        h('h2', longDate(d) + `/${d.getFullYear()}`),
        evs.length ? h('div.cal-list', evs.map((e) => h('div.cal-row',
          mini(e.id),
          h('input.input', { value: eventText(e), maxlength: 40, 'aria-label': 'Tên sự kiện',
            oninput: (ev) => { e.text = ev.target.value.trim(); save(); } }),
          h('button.icon-btn.danger', { type: 'button', 'aria-label': 'Xoá', onclick: () => { st.events = st.events.filter((x) => x !== e); save(); drawDialog(); } }, '✕'))))
          : h('p.muted', 'Ngày này chưa có sự kiện.'),
        h('p.muted', 'Có thể sửa tên sự kiện, ví dụ “sinh nhật Nam”. App sẽ đọc tên này.'),
        h('div.row.end',
          h('button.btn', { type: 'button', onclick: () => m.close() }, 'Xong'),
          h('button.btn.primary', { type: 'button', onclick: async () => {
            const r = await pickCards({ multi: false, title: 'Chọn hình cho sự kiện' });
            if (!r) return;
            st.events.push({ date: k, id: r[0], text: cardById(r[0])?.label || '' });
            save(); drawDialog(); toast('Đã thêm sự kiện');
          } }, '＋ Thêm sự kiện')),
      );
    }
    const m = modal(body, { onClose: draw });
    drawDialog();
  }
  draw();
}

export function calendarPlay(root) {
  const st = getTool('calendar');
  const exit = enterChildMode('#/calendar');
  const t = today0();
  const todayEvs = eventsOn(st, keyOf(t));
  const nx = nextEvent(st);

  const todayIds = todayEvs.length ? todayEvs.map((e) => e.id) : st.schoolDays ? [isWeekend(t) ? 'o-nha' : 'truong-hoc'] : [];
  const sayToday = () => speakText(`Hôm nay là ${longDate(t)}.` + (todayEvs.length ? ' Hôm nay: ' + todayEvs.map(eventText).join(', ') + '.' : ''));

  let countdown = null;
  if (nx) {
    const n = daysBetween(t, parseKey(nx.date));
    const say = () => speakText(n === 1 ? `Ngày mai là: ${eventText(nx)}` : `Còn ${n} ngày nữa là đến: ${eventText(nx)}`);
    countdown = h('section.cal-block.cal-next', { onclick: say },
      h('div.cal-block-title', n === 1 ? 'Ngày mai' : `Còn ${n} ngày nữa`),
      n <= 14 && h('div.cal-boxes', Array.from({ length: n }, (_, i) =>
        i === n - 1 ? h('span.cal-box.goal', cardFace(cardById(nx.id))) : h('span.cal-box', i + 1))),
      cardEl(withText(nx.id, nx), { tag: 'div.card', class: 'cal-card' }));
  }

  root.append(exit, h('div.cal-play',
    h('div.cal-side',
      h('section.cal-block', { onclick: sayToday },
        h('div.cal-block-title', 'Hôm nay'),
        h('div.cal-today-date', longDate(t)),
        todayIds.length > 0 && h('div.cal-today-cards', todayIds.map((id, i) =>
          cardEl(withText(id, todayEvs[i]), { tag: 'div.card', class: 'cal-card' })))),
      countdown),
    h('div.cal-month',
      h('div.cal-title', `Tháng ${t.getMonth() + 1}`),
      monthGrid(st, t.getFullYear(), t.getMonth(), { compact: true })),
  ));
  sayToday();
}
