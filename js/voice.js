// Bộ giọng đọc có sẵn: file âm thanh tạo trước bằng VieNeu-TTS (giọng Mỹ Duyên), nằm trong audio/vi/.
// audio/vi/index.json: { "khoá câu": "tên-file.mp3" }. Khoá câu = câu viết thường, bỏ dấu câu (xem normKey).
// Câu không có file riêng thì ghép từ các đoạn có sẵn; thiếu đoạn nào thì app đọc bằng giọng máy.

export const VOICE_DIR = 'audio/vi/';
export const VOICE_NAME = 'Mỹ Duyên';

// Khoá câu: chữ thường, bỏ dấu câu, gộp khoảng trắng (dùng chung cho app và công cụ tạo giọng)
export function normKey(text) {
  return String(text || '').normalize('NFC').toLowerCase()
    .replace(/[.,!?:;“”"…()\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
}

let map = null;
export async function loadVoicePack() {
  try {
    const r = await fetch(VOICE_DIR + 'index.json');
    if (r.ok) map = await r.json();
  } catch { map = null; }
  return !!map;
}
export const hasVoicePack = () => !!map;

// Các file cần phát để đọc một câu, hoặc null nếu không ghép đủ.
// Thử cả câu → từng vế (tách theo . ! ? : ;) → ghép các cụm từ dài nhất có sẵn.
export function planClips(text) {
  if (!map) return null;
  const whole = normKey(text);
  if (!whole) return null;
  if (map[whole]) return [map[whole]];
  const out = [];
  for (const part of String(text).split(/[.!?:;]+/)) {
    const k = normKey(part);
    if (!k) continue;
    if (map[k]) { out.push(map[k]); continue; }
    const w = k.split(' ');
    let i = 0;
    while (i < w.length) {
      let j = Math.min(w.length, i + 8);
      let hit = null;
      for (; j > i; j--) {
        const kk = w.slice(i, j).join(' ');
        if (map[kk]) { hit = map[kk]; break; }
      }
      if (!hit) return null;
      out.push(hit);
      i = j;
    }
  }
  return out.length ? out : null;
}
