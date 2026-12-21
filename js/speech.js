// Đọc to, theo thứ tự ưu tiên:
// 1. giọng cô đã ghi âm cho thẻ đó, 2. giọng đọc có sẵn của app (Mỹ Duyên, js/voice.js),
// 3. giọng tiếng Việt của máy.
import { getSettings, getAudio, hasAudio, cardById } from './store.js';
import { planClips, VOICE_DIR } from './voice.js';

const synth = window.speechSynthesis;
let currentAudio = null;
let finishAudio = null; // kết thúc lời hứa của bản ghi đang phát khi bị dừng
let playToken = 0;      // tăng mỗi lần dừng, để chuỗi đoạn đang phát dở thì ngưng

export function viVoices() {
  if (!synth) return [];
  return synth.getVoices().filter((v) => /^vi/i.test(v.lang));
}
// Danh sách giọng nạp chậm trên một số máy
export function onVoicesReady(cb) {
  if (!synth) return cb();
  if (synth.getVoices().length) cb();
  synth.addEventListener?.('voiceschanged', cb, { once: true });
}

export function stop() {
  playToken++;
  synth?.cancel();
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  finishAudio?.(true);
}

const usePack = (s) => s.voicePack !== false;
const clipRate = (s) => Math.min(1.3, Math.max(0.7, (s.rate || 0.85) / 0.85));

// Phát một file âm thanh. Trả về false nếu phát lỗi.
function playUrl(url, rate = 1) {
  const a = new Audio(url);
  a.playbackRate = rate;
  currentAudio = a;
  return new Promise((resolve) => {
    finishAudio = resolve;
    a.onended = () => resolve(true);
    a.onerror = () => resolve(false);
    a.play().catch(() => resolve(false));
  }).then((ok) => { finishAudio = null; if (currentAudio === a) currentAudio = null; return ok; });
}

// Phát lần lượt các đoạn của giọng có sẵn. Trả về false nếu có đoạn phát lỗi (để đọc bằng giọng máy).
async function playClips(files, s) {
  const token = playToken;
  for (const f of files) {
    if (token !== playToken) return true; // đã bị dừng: coi như xong, không đọc lại bằng giọng máy
    if (!(await playUrl(VOICE_DIR + f, clipRate(s)))) return token !== playToken;
  }
  return true;
}

// Đọc một câu. Lời đang đọc dở (nếu có) bị dừng, để bé chỉ nghe phản hồi cho lần chạm mới nhất.
export async function speakText(text) {
  const s = getSettings();
  if (!s.speak || !text) return;
  const plan = usePack(s) && planClips(text);
  if (plan) {
    stop();
    if (await playClips(plan, s)) return;
  }
  return speakMachine(text, s);
}

// Đọc bằng giọng tiếng Việt của máy
function speakMachine(text, s) {
  if (!synth) return Promise.resolve();
  const busy = synth.speaking || synth.pending || currentAudio;
  if (busy) stop();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'vi-VN';
    u.rate = s.rate;
    const v = viVoices().find((x) => x.voiceURI === s.voiceURI) || viVoices()[0];
    if (v) u.voice = v;
    u.onend = u.onerror = () => resolve();
    // Một số trình duyệt bỏ mất câu nếu đọc ngay sau khi vừa dừng
    if (busy) setTimeout(() => synth.speak(u), 60); else synth.speak(u);
    // Phòng trường hợp trình duyệt không báo kết thúc
    setTimeout(resolve, 1500 + text.length * 180);
  });
}

// Phát giọng ghi âm. Trả về false nếu phát lỗi, để dùng giọng máy thay thế.
async function playRecording(id) {
  const blob = await getAudio(id).catch(() => null);
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const ok = await playUrl(url);
  URL.revokeObjectURL(url);
  return ok;
}

// Đọc một thẻ
export async function speakCard(id) {
  const s = getSettings();
  if (!s.speak) return;
  stop();
  if (s.preferRecording && hasAudio(id) && (await playRecording(id))) return;
  const c = cardById(id);
  if (c) await speakText(c.label);
}

// Đọc cả câu, gọi onWord(i) trước mỗi từ để tô sáng thẻ đang đọc
export async function speakSequence(ids, onWord = () => {}) {
  const s = getSettings();
  stop();
  if (!s.speak) return;
  const useRec = s.preferRecording && ids.some((id) => hasAudio(id));
  // Giọng có sẵn đủ cho mọi từ: đọc từng từ và tô sáng đúng từ đang đọc
  const plans = !useRec && usePack(s) ? ids.map((id) => planClips(cardById(id)?.label || '')) : null;
  if (plans && plans.every(Boolean)) {
    const token = playToken;
    for (let i = 0; i < ids.length && token === playToken; i++) {
      onWord(i);
      await playClips(plans[i], s);
    }
    onWord(-1);
    return;
  }
  if (!useRec) {
    // Đọc liền cả câu cho tự nhiên, tô sáng lần lượt theo thời gian ước lượng
    const words = ids.map((id) => cardById(id)?.label || '');
    let i = 0;
    onWord(0);
    const timer = setInterval(() => { i++; if (i < ids.length) onWord(i); }, 650 / s.rate);
    await speakText(words.join(' '));
    clearInterval(timer);
    onWord(-1);
    return;
  }
  for (let i = 0; i < ids.length; i++) {
    onWord(i);
    if (!(hasAudio(ids[i]) && (await playRecording(ids[i])))) await speakText(cardById(ids[i])?.label);
  }
  onWord(-1);
}
