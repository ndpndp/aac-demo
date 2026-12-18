// Màn hình nhập mật mã 6 số trước khi dùng app (bản gửi khách hàng xem thử).
// Lưu ý: đây chỉ là lớp chặn nhẹ trên giao diện. Code nằm công khai trên GitHub nên người rành kỹ thuật
// vẫn có thể vượt qua; không dùng để bảo vệ dữ liệu quan trọng.
import { h } from './ui.js';

export const LOCK = {
  enabled: true,
  // Mã băm của mật mã 6 số (không ghi thẳng mật mã vào code). Đổi mật mã: chạy
  //   node tools/pass-hash.mjs 123456
  // rồi dán kết quả vào đây.
  hash: '71cb01f9',
  // true: nhập đúng một lần thì máy đó nhớ, lần sau không hỏi nữa.
  // false: lần nào mở app cũng phải nhập.
  remember: true,
};

const KEY = 'aac.unlocked';

// Băm đơn giản (FNV-1a có muối), chạy được cả khi không có https
export function passHash(code) {
  let x = 0x811c9dc5;
  for (const ch of 'aac-lop-em:' + code) { x ^= ch.charCodeAt(0); x = Math.imul(x, 0x01000193) >>> 0; }
  return x.toString(16).padStart(8, '0');
}

export function needsUnlock() {
  if (!LOCK.enabled) return false;
  const store = LOCK.remember ? localStorage : sessionStorage;
  return store.getItem(KEY) !== LOCK.hash;
}

const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']];

export function lockView(root, onUnlock) {
  let code = '';
  const dots = h('div.lock-dots', Array.from({ length: 6 }, () => h('span.lock-dot')));
  const msg = h('p.lock-msg', ' ');

  function show() {
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i < code.length));
    del.textContent = code.length ? 'Xoá' : '';
    del.disabled = !code.length;
  }
  function press(n) {
    if (code.length >= 6) return;
    code += n;
    msg.textContent = ' ';
    show();
    if (code.length === 6) setTimeout(check, 120);
  }
  function back() { code = code.slice(0, -1); show(); }
  function check() {
    if (passHash(code) === LOCK.hash) {
      (LOCK.remember ? localStorage : sessionStorage).setItem(KEY, LOCK.hash);
      document.removeEventListener('keydown', onKey);
      onUnlock();
      return;
    }
    navigator.vibrate?.(200);
    dots.classList.remove('shake'); void dots.offsetWidth; dots.classList.add('shake');
    msg.textContent = 'Sai mật mã, vui lòng thử lại';
    code = '';
    setTimeout(show, 350);
  }
  // Gõ bằng bàn phím máy tính cũng được
  function onKey(e) {
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') back();
  }
  document.addEventListener('keydown', onKey);

  const key = ([n, letters]) => h('button.lock-key', { type: 'button', 'aria-label': n, onclick: () => press(n) },
    h('span.lock-num', n), h('span.lock-letters', letters || ' '));
  const del = h('button.lock-del', { type: 'button', 'aria-label': 'Xoá số vừa nhập', onclick: back });

  root.append(h('div.lock',
    h('div.lock-brand', '💬 AAC Lớp Em'),
    h('h1.lock-title', 'Nhập mật mã'),
    dots,
    msg,
    h('div.lock-pad',
      KEYS.map(key),
      h('span.lock-empty'),
      key(['0', '']),
      del)));
  show();
}
