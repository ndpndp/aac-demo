// Pháo hoa giấy (confetti) khi bé làm xong bài.
// Nhẹ nhàng: khoảng 2 giây, không tiếng, không chặn chạm, màu dịu.
// Không bắn khi bật "Giảm chuyển động", khi máy đặt giảm chuyển động, hoặc khi tắt trong Cài đặt.
import { getSettings } from './store.js';

const COLORS = ['#f4b400', '#ef6c6c', '#4fa3e0', '#5cbf7a', '#b388eb', '#ff9f43'];

export function confettiAllowed() {
  const s = getSettings();
  if (s.confetti === false || s.lowMotion) return false;
  try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false; } catch {}
  return true;
}

export function celebrate() {
  if (!confettiAllowed()) return;
  document.querySelectorAll('canvas.confetti').forEach((c) => c.remove());

  const cv = document.createElement('canvas');
  cv.className = 'confetti';
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const ctx = cv.getContext('2d');
  if (!ctx) { cv.remove(); return; }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0, H = 0;
  const size = () => {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  window.addEventListener('resize', size);

  // Hai chùm bắn chéo lên từ hai góc dưới, rồi rơi chậm xuống.
  const unit = Math.min(W, H);
  const N = W < 600 ? 70 : 110;
  const parts = [];
  for (let i = 0; i < N; i++) {
    const left = i % 2 === 0;
    const ang = (left ? -60 : -120) + (Math.random() - 0.5) * 40;
    const k = 0.035 + Math.random() * 0.02; // bay lên khoảng 40–85% chiều cao màn hình
    parts.push({
      x: left ? W * 0.08 : W * 0.92, y: H * 0.95,
      vx: Math.cos(ang * Math.PI / 180) * W * k * 0.5, vy: Math.sin(ang * Math.PI / 180) * H * k,
      w: unit * (0.016 + Math.random() * 0.012), h: unit * (0.008 + Math.random() * 0.006),
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      c: COLORS[i % COLORS.length], wob: Math.random() * Math.PI * 2,
      delay: Math.floor(Math.random() * 8),
    });
  }

  const g = H * 0.0009, fall = H * 0.0045; // rơi chậm, có tốc độ rơi tối đa
  const LIFE = 130; // số khung hình (~2,2 giây)
  let f = 0;
  const tick = () => {
    if (!cv.isConnected) { window.removeEventListener('resize', size); return; }
    f++;
    ctx.clearRect(0, 0, W, H);
    const fade = f > LIFE - 30 ? Math.max(0, (LIFE - f) / 30) : 1;
    ctx.globalAlpha = fade;
    for (const p of parts) {
      if (f < p.delay) continue;
      p.vx *= 0.985; p.vy = Math.min(p.vy * 0.985 + g, fall);
      p.wob += 0.15;
      p.x += p.vx + Math.sin(p.wob) * 0.6; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.scale(1, Math.abs(Math.cos(p.wob)) * 0.8 + 0.2);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (f < LIFE) requestAnimationFrame(tick);
    else { cv.remove(); window.removeEventListener('resize', size); }
  };
  requestAnimationFrame(tick);
}
