// Lưu trữ ngay trên máy: cài đặt + trạng thái công cụ (localStorage),
// thẻ của cô và bản ghi âm (IndexedDB). Không gửi gì lên mạng.
import { BUILTIN_CARDS, CATEGORIES, DEFAULTS } from './data.js';

const LS = 'aac.';
const clone = (o) => JSON.parse(JSON.stringify(o));

export const SETTING_DEFAULTS = {
  cardSize: 'm',        // s | m | l
  showLabels: true,
  upper: false,         // chữ in hoa dưới thẻ
  speak: true,
  rate: 0.85,
  voiceURI: '',
  preferRecording: true,
  childName: '',
  onboarded: false,
  lastBackup: 0,       // lần xuất sao lưu gần nhất (ms)
  lowMotion: false,    // giảm chuyển động cho bé nhạy cảm
  confetti: true,      // bắn pháo hoa giấy khi bé làm xong bài
  voicePack: true,     // dùng giọng đọc có sẵn của app (Mỹ Duyên) thay cho giọng máy
};

export function getSettings() {
  return { ...SETTING_DEFAULTS, ...read('settings', {}) };
}
export function setSettings(patch) {
  const s = { ...getSettings(), ...patch };
  write('settings', s);
  applySettingsToDom(s);
  return s;
}
export function applySettingsToDom(s = getSettings()) {
  const r = document.documentElement;
  r.dataset.size = s.cardSize;
  r.dataset.labels = s.showLabels ? 'on' : 'off';
  r.dataset.upper = s.upper ? 'on' : 'off';
  r.dataset.motion = s.lowMotion ? 'low' : 'normal';
}

export function getTool(name) {
  return { ...clone(DEFAULTS[name]), ...read('tool.' + name, {}) };
}
export function setTool(name, value) {
  write('tool.' + name, value);
}

// Kết quả các buổi tập ở mục Bài tập: { [số bài]: [{ d, step, part, total, self }] }
// self = số câu bé tự làm đúng (không cần app chỉ). Giữ 60 buổi gần nhất mỗi bài.
export function getProgress() { return read('lessons.progress', {}); }
export function addProgress(n, entry) {
  const p = getProgress();
  p[n] = [...(p[n] || []), { d: Date.now(), ...entry }].slice(-60);
  write('lessons.progress', p);
}

function read(key, fallback) {
  try { const v = localStorage.getItem(LS + key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
function write(key, value) {
  localStorage.setItem(LS + key, JSON.stringify(value));
}

// ---------- Thẻ ----------
// overrides: { [id]: { label?, hidden? } } cho thẻ có sẵn
let customCards = [];
let audioIds = new Set();

export function getOverrides() { return read('overrides', {}); }
export function setOverride(id, patch) {
  const o = getOverrides();
  o[id] = { ...(o[id] || {}), ...patch };
  write('overrides', o);
}

export function allCards({ includeHidden = false } = {}) {
  const o = getOverrides();
  const list = [...BUILTIN_CARDS, ...customCards].map((c) => ({ ...c, ...(o[c.id] || {}) }));
  return includeHidden ? list : list.filter((c) => !c.hidden);
}
export function cardById(id) {
  return allCards({ includeHidden: true }).find((c) => c.id === id);
}
export function catById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}
export function hasAudio(id) { return audioIds.has(id); }
// Máy có thẻ tự tạo / giọng ghi âm (thứ sẽ mất nếu không sao lưu)
export function hasOwnData() { return customCards.length > 0 || audioIds.size > 0; }

// ---------- IndexedDB ----------
let dbp;
function db() {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open('aac-lop-em', 1);
      req.onupgradeneeded = () => {
        const d = req.result;
        d.createObjectStore('cards', { keyPath: 'id' });
        d.createObjectStore('audio');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbp;
}
async function tx(store, mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const s = t.objectStore(store);
    const out = fn(s);
    t.oncomplete = () => resolve(out && 'result' in out ? out.result : out);
    t.onerror = () => reject(t.error);
  });
}

export async function loadLocalData() {
  try {
    customCards = (await tx('cards', 'readonly', (s) => s.getAll())) || [];
    audioIds = new Set((await tx('audio', 'readonly', (s) => s.getAllKeys())) || []);
  } catch (e) {
    console.warn('Không mở được IndexedDB', e);
  }
}

export async function saveCustomCard(card) {
  card = { ...card, cat: card.cat || 'rieng', custom: true };
  await tx('cards', 'readwrite', (s) => s.put(card));
  customCards = customCards.filter((c) => c.id !== card.id).concat(card);
  return card;
}
export async function deleteCustomCard(id) {
  await tx('cards', 'readwrite', (s) => s.delete(id));
  await deleteAudio(id);
  customCards = customCards.filter((c) => c.id !== id);
}

export async function saveAudio(id, blob) {
  await tx('audio', 'readwrite', (s) => s.put(blob, id));
  audioIds.add(id);
}
export async function getAudio(id) {
  if (!audioIds.has(id)) return null;
  return tx('audio', 'readonly', (s) => s.get(id));
}
export async function deleteAudio(id) {
  await tx('audio', 'readwrite', (s) => s.delete(id));
  audioIds.delete(id);
}

// ---------- Xoá hết dữ liệu trên máy này ----------
// Xoá cài đặt, các bảng, thẻ tự tạo, ảnh, giọng ghi âm. Không xoá phần app đã lưu để chạy khi không có mạng.
export async function wipeAll() {
  try { (await dbp)?.close(); } catch { /* chưa mở hoặc mở lỗi */ }
  dbp = undefined;
  await new Promise((resolve) => {
    const req = indexedDB.deleteDatabase('aac-lop-em');
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
  Object.keys(localStorage).filter((k) => k.startsWith(LS)).forEach((k) => localStorage.removeItem(k));
  Object.keys(sessionStorage).filter((k) => k.startsWith(LS)).forEach((k) => sessionStorage.removeItem(k));
  customCards = [];
  audioIds = new Set();
}

// ---------- Sao lưu (chuyển sang máy khác) ----------
const blobToDataUrl = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
const dataUrlToBlob = (u) => fetch(u).then((r) => r.blob());

export async function exportBackup() {
  const audio = {};
  for (const id of audioIds) {
    const b = await getAudio(id);
    if (b) audio[id] = await blobToDataUrl(b);
  }
  const ls = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(LS)) ls[k] = localStorage.getItem(k);
  }
  return { app: 'aac-lop-em', version: 1, date: new Date().toISOString(), localStorage: ls, cards: customCards, audio };
}

export async function importBackup(data) {
  if (!data || data.app !== 'aac-lop-em') throw new Error('Tệp không đúng định dạng sao lưu của app.');
  for (const [k, v] of Object.entries(data.localStorage || {})) {
    if (k.startsWith(LS)) localStorage.setItem(k, v);
  }
  for (const c of data.cards || []) await saveCustomCard(c);
  for (const [id, url] of Object.entries(data.audio || {})) await saveAudio(id, await dataUrlToBlob(url));
}
