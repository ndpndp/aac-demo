// Liệt kê mọi câu app có thể đọc, để tạo sẵn giọng đọc (tools/voice/gen_voice.py).
//   node tools/voice/phrases.mjs > tools/voice/phrases.json
// Câu ghép tự do (ví dụ trong Bài tập ghép câu) không cần liệt kê hết: app tự ghép từ các từ có sẵn.

// Giả lập vài thứ của trình duyệt để nạp được code của app
const mem = {};
globalThis.window = globalThis;
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; }, key: () => null, length: 0 };
globalThis.addEventListener = () => {};
globalThis.matchMedia = () => ({ matches: false });

const { BUILTIN_CARDS, DEFAULTS } = await import('../../js/data.js');
const { LESSONS, tok, slotsAt, extraPhrases } = await import('../../js/lessons-data.js');
const { CONCEPTS, OBJECTS, say, whereQ, chooseQ } = await import('../../js/views/concepts.js');
const { normKey } = await import('../../js/voice.js');
const { cardById } = await import('../../js/store.js');

const out = new Map();
const add = (t) => { const k = normKey(t); if (k && !out.has(k)) out.set(k, String(t).trim()); };
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const word = (t) => t.say ?? cardById(t.id)?.label ?? '';

// 1. Tên thẻ
BUILTIN_CARDS.forEach((c) => add(c.label));

// 2. Câu cố định và từ nối
[
  'Đúng rồi!', 'Ồ ồ.', 'Đây nè.', 'Giỏi lắm!', 'Xong rồi!', 'Đầu tiên', 'Sau đó', 'Tiếp theo', 'Bây giờ',
  'Bây giờ được', 'Chọn phần thưởng nào', 'Bắt đầu', 'Hết truyện', 'Tôi muốn chơi xích đu',
  'Cái nào không cùng nhóm?', 'phải không?', 'và', 'là', 'của', 'với', 'cho', 'ở', 'trên', 'dưới', 'thì', 'dùng',
  ...Array.from({ length: 12 }, (_, i) => `Bước ${i + 1}`),
  ...DEFAULTS.sequence.list.map((q) => q.name),
].forEach(add);

// 3. Học khái niệm: mọi câu trả lời, câu hỏi có / không, câu hỏi ở đâu, yêu cầu chọn hình
for (const c of CONCEPTS) {
  const refs = c.refs || [null];
  for (const o of OBJECTS) for (const ref of refs) {
    const v = { o, ref };
    add(whereQ(c, v));
    for (const side of [0, 1]) {
      add(say(c, side, v));
      add(say(c, side, v) + ', phải không?');
      add(chooseQ(c, side, v));
    }
  }
}

// 4. Bài tập ngôn ngữ và tư duy
for (const L of LESSONS) {
  for (const p of L.parts || []) for (const it of p.items) {
    if (it.q) add(it.q);
    if (it.say) add(it.say);
    for (const x of [it.a, it.show, it.opp, it.a && it.a[0]].filter(Boolean)) {
      const t = typeof x === 'string' ? tok(x) : tok(x);
      add(word(t));
    }
  }
  if (L.groups) {
    L.groups.forEach((g) => add(g.name));
    for (const it of L.items) {
      const w = word(tok(it.x));
      const g = L.groups.find((x) => x.id === it.g);
      add(w);
      add(L.q(w));
      add(L.say(w, g.name));
    }
  }
  extraPhrases(L).forEach(add);
  if (L.sentences) {
    for (const list of Object.values(L.sentences)) for (const s of list) {
      const toks = s.map(([, t]) => tok(t));
      toks.forEach((t) => add(word(t)));
      add(toks.map(word).join(' '));
    }
  }
  if (L.slots) {
    for (let lv = 1; lv <= 6; lv++) {
      for (const sl of slotsAt(L, lv)) {
        if (sl.q) add(sl.q);
        if (sl.fixed) add(word(sl.fixed));
        (sl.opts || []).forEach((t) => add(word(t)));
      }
    }
  }
}

const list = [...out.entries()].map(([key, text]) => ({ key, text }));
process.stdout.write(JSON.stringify(list, null, 1));
console.error(`${list.length} câu`);
