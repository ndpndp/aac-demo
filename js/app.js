import { h, leaveChildMode } from './ui.js';
import { applySettingsToDom, loadLocalData, getSettings } from './store.js';
import { askPersistentStorage } from './install.js';
import { isOn } from './features.js';
import { needsUnlock, lockView } from './lock.js';
import { loadVoicePack } from './voice.js';
import { welcomeView } from './views/welcome.js';
import { guideView } from './views/guide.js';
import { stop } from './speech.js';
import { homeView } from './views/home.js';
import { choiceSetup, choicePlay } from './views/choice.js';
import { firstThenSetup, firstThenPlay } from './views/firstthen.js';
import { scheduleSetup, schedulePlay } from './views/schedule.js';
import { sequenceSetup, sequencePlay } from './views/sequence.js';
import { storySetup, storyPlay } from './views/story.js';
import { calendarSetup, calendarPlay } from './views/calendar.js';
import { conceptSetup, conceptPlay } from './views/concepts.js';
import { talkSetup, talkPlay } from './views/talk.js';
import { lessonsView, lessonsPlay } from './views/lessons.js';
import { libraryView } from './views/library.js';
import { printView } from './views/print.js';
import { settingsView } from './views/settings.js';

const ROUTES = {
  '': { title: 'AAC Lớp Em', view: homeView, home: true },
  'choice': { title: 'Bảng lựa chọn', view: choiceSetup },
  'choice/play': { view: choicePlay, child: true },
  'first-then': { title: 'Đầu tiên – Sau đó', view: firstThenSetup },
  'first-then/play': { view: firstThenPlay, child: true },
  'schedule': { title: 'Thời gian biểu', view: scheduleSetup },
  'schedule/play': { view: schedulePlay, child: true },
  'sequence': { title: 'Chuỗi hoạt động', view: sequenceSetup },
  'sequence/play': { view: sequencePlay, child: true },
  'story': { title: 'Câu chuyện xã hội', view: storySetup },
  'story/play': { view: storyPlay, child: true },
  'calendar': { title: 'Lịch tháng', view: calendarSetup },
  'calendar/play': { view: calendarPlay, child: true },
  'concepts': { title: 'Học khái niệm', view: conceptSetup },
  'concepts/play': { view: conceptPlay, child: true },
  'sentence': { title: 'Thanh câu "Tôi muốn"', view: (r) => talkSetup(r, 'sentence') },
  'sentence/play': { view: (r) => talkPlay(r, 'sentence'), child: true },
  'ald': { title: 'Bảng từ giao tiếp', view: (r) => talkSetup(r, 'ald') },
  'ald/play': { view: (r) => talkPlay(r, 'ald'), child: true },
  'lessons': { title: 'Bài tập ngôn ngữ và tư duy', view: lessonsView },
  'lessons/play': { view: lessonsPlay, child: true },
  'library': { title: 'Thư viện thẻ', view: libraryView },
  'print': { title: 'In thẻ', view: printView },
  'settings': { title: 'Cài đặt', view: settingsView },
  'guide': { title: 'Hướng dẫn', view: guideView },
  'welcome': { title: 'Chào mừng', view: welcomeView, bare: true },
};

const header = document.getElementById('topbar');
const main = document.getElementById('view');

function render() {
  stop();
  document.querySelectorAll('.modal-back, .chosen-overlay, canvas.confetti').forEach((m) => m.remove());
  document.body.classList.remove('modal-open');
  const path = location.hash.replace(/^#\/?/, '').split('?')[0];
  // Màn hình nhập mật mã trước khi dùng app (js/lock.js)
  if (needsUnlock()) {
    leaveChildMode();
    header.hidden = true;
    main.replaceChildren();
    main.className = 'view view-lock';
    lockView(main, render);
    return;
  }
  // Lần đầu mở app: đi qua màn hình chào
  if (!getSettings().onboarded && path !== 'welcome' && !ROUTES[path]?.child) {
    location.replace('#/welcome');
    return;
  }
  // Công cụ đang ẩn (js/features.js): đưa về trang chính
  if (path && !isOn(path)) {
    location.replace('#/');
    return;
  }
  const route = ROUTES[path] || ROUTES[''];
  if (!route.child) leaveChildMode();
  header.hidden = !!route.bare;
  header.replaceChildren(...[
    route.home
      ? h('span.brand', h('span.logo', '💬'), 'AAC Lớp Em')
      : h('a.back', { href: '#/', 'aria-label': 'Về trang chính' }, '‹ Trang chính'),
    !route.home && h('h1', route.title || ''),
  ].filter(Boolean));
  document.title = (route.title && !route.home ? route.title + ' · ' : '') + 'AAC Lớp Em';
  main.replaceChildren();
  main.className = 'view view-' + (path.replace('/', '-') || 'home');
  route.view(main);
  window.scrollTo(0, 0);
}

// Chặn menu nhấn giữ trên hình (cháu hay nhấn giữ lâu)
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('.card')) e.preventDefault();
});

// Chiều cao màn hình thật (trừ thanh địa chỉ) cho trình duyệt cũ không hiểu đơn vị dvh
function setVh() { document.documentElement.style.setProperty('--vh', window.innerHeight / 100 + 'px'); }
setVh();
window.addEventListener('resize', setVh);
window.addEventListener('orientationchange', () => setTimeout(setVh, 300));

window.addEventListener('hashchange', render);
applySettingsToDom();
Promise.all([loadLocalData(), loadVoicePack()]).then(render);
askPersistentStorage();

// Khi chạy thử trên máy (localhost) thì không bật chế độ offline, trừ khi thêm ?sw vào địa chỉ
const isDev = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !location.search.includes('sw');
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !isDev) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
