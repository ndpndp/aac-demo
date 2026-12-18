// Nhận biết loại máy và hướng dẫn thêm app ra màn hình chính.
import { h } from './ui.js';

const ua = navigator.userAgent;
export const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isAndroid = /Android/i.test(ua);
export const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

// Android/Chrome: giữ lại lời mời cài đặt để hiện nút "Cài đặt ngay"
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });
window.addEventListener('appinstalled', () => { deferredPrompt = null; });

// Xin trình duyệt giữ dữ liệu lâu dài (không tự xoá khi máy đầy bộ nhớ)
export function askPersistentStorage() {
  navigator.storage?.persist?.().catch(() => {});
}

export function installSteps() {
  if (isInstalled()) {
    return h('div.install-box.ok', h('p', '✅ App đã được cài trên máy này. Mở app từ biểu tượng ', h('b', 'AAC Lớp Em'), ' trên màn hình chính.'));
  }
  const box = h('div.install-box');
  if (deferredPrompt) {
    box.append(
      h('p', 'Máy này cài được app chỉ bằng một nút bấm:'),
      h('button.btn.primary.big', { type: 'button', onclick: async () => {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice.catch(() => {});
        deferredPrompt = null;
        box.replaceWith(installSteps());
      } }, '⬇ Cài app vào máy'),
    );
  }
  const ios = h('div.steps',
    h('h3', '📱 iPhone / iPad'),
    h('ol',
      h('li', 'Mở trang này bằng ', h('b', 'Safari'), '.'),
      h('li', 'Bấm nút ', h('b', 'Chia sẻ'), ' (ô vuông có mũi tên chỉ lên, ở dưới hoặc trên cùng màn hình).'),
      h('li', 'Kéo xuống, chọn ', h('b', 'Thêm vào MH chính'), ' (Add to Home Screen), rồi bấm ', h('b', 'Thêm'), '.'),
      h('li', 'Từ nay mở app bằng biểu tượng ', h('b', 'AAC Lớp Em'), ' trên màn hình chính.')),
    h('p.warn', '⚠ Trên iPhone/iPad, thẻ, ảnh và giọng ghi âm tạo trong Safari ', h('b', 'không'), ' chuyển sang app trên màn hình chính, và Safari có thể tự xoá chúng nếu lâu không mở. Hãy cài app ', h('b', 'trước'), ' rồi mới tạo thẻ.'),
  );
  const android = h('div.steps',
    h('h3', '🤖 Điện thoại / máy tính bảng Android'),
    h('ol',
      h('li', 'Mở trang này bằng ', h('b', 'Chrome'), '.'),
      h('li', 'Bấm nút ', h('b', '⋮'), ' (ba chấm, góc trên bên phải).'),
      h('li', 'Chọn ', h('b', 'Cài đặt ứng dụng'), ' hoặc ', h('b', 'Thêm vào màn hình chính'), '.'),
      h('li', 'Từ nay mở app bằng biểu tượng ', h('b', 'AAC Lớp Em'), '.')),
  );
  box.append(...(isIOS ? [ios] : isAndroid ? [android] : [ios, android]));
  if (!isIOS && !isAndroid) box.append(h('p.muted', 'Trên máy tính: dùng Chrome hoặc Edge, bấm biểu tượng cài đặt ở cuối thanh địa chỉ.'));
  return box;
}
