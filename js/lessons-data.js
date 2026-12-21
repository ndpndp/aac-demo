// Bài tập phát triển ngôn ngữ và tư duy: nội dung 17 bài.
// Mỗi bài dùng một trong các khuôn bài tập (js/views/lessons.js):
//   pick     – Nghe và chọn hình đúng
//   sort     – Phân loại đồ vật vào nhóm
//   sentence – Ghép câu (xếp câu theo mẫu, hoặc tự nói câu dài dần)
//   soon     – Bài sẽ làm ở đợt sau
// Thẻ viết gọn: 'id' (đọc nhãn của thẻ) hoặc ['id', 'chữ đọc', 'chữ hiện dưới thẻ'] (chữ hiện mặc định = chữ đọc).

import { cardById } from './store.js';

export const LEVELS = [
  { n: 1, name: 'Cấp 1 – Từ vựng', desc: 'Hiểu từ, gọi tên, xếp đồ vật theo nhóm.' },
  { n: 2, name: 'Cấp 2 – Câu', desc: 'Ghép từ thành câu, câu dài dần.' },
  { n: 3, name: 'Cấp 3 – Diễn đạt và suy luận', desc: 'Trả lời câu hỏi, mô tả, tìm điều vô lý.' },
];

// Loại từ trong câu: mỗi loại một màu ô cố định (người vàng, việc làm xanh lá, đồ vật cam…)
// để bé "nhìn thấy" cấu trúc câu.
export const SLOT_TYPES = {
  ai:   { name: 'Ai?',        color: '#f2b705' },
  lam:  { name: 'Làm gì?',    color: '#3fa34d' },
  bao:  { name: 'Bao nhiêu?', color: '#1f9e9a' },
  gi:   { name: 'Cái gì?',    color: '#f08a24' },
  nao:  { name: 'Thế nào?',   color: '#3d7dd8' },
  bang: { name: 'Bằng gì?',   color: '#a0522d' },
  dau:  { name: 'Ở đâu?',     color: '#8e5bc7' },
  khi:  { name: 'Khi nào?',   color: '#546e7a' },
  voi:  { name: 'Với ai?',    color: '#e05a9a' },
  cho:  { name: 'Cho ai?',    color: '#e05a9a' },
  // Bảng mô tả (bài 5)
  la:   { name: 'Là gì?',     color: '#f08a24' },
  mau:  { name: 'Màu gì?',    color: '#d9473f' },
  co:   { name: 'To hay nhỏ?', color: '#3d7dd8' },
  dung: { name: 'Dùng để làm gì?', color: '#3fa34d' },
};

// ---------- Bài 1: từ vựng ----------
const VERBS = [
  ['an', 'ăn'], ['uong', 'uống'], ['di-ngu', 'ngủ'], ['nhay', 'nhảy'], ['di-bo', 'đi bộ'], ['boi', 'bơi'],
  ['leo', 'leo'], ['hat', 'hát'], ['doc-sach', 'đọc sách'], ['tam', 'tắm'], ['da-bong', 'đá bóng'],
  ['ve', 'vẽ'], ['viet', 'viết'], ['nau-an', 'nấu ăn'], ['rua-tay', 'rửa tay'],
];
const ADJ = [
  { a: 'to', opp: 'nho', q: 'Cái nào to?', say: 'Cái này to' },
  { a: 'nho', opp: 'to', q: 'Cái nào nhỏ?', say: 'Cái này nhỏ' },
  { a: 'nhieu', opp: 'it', q: 'Hình nào nhiều?', say: 'Hình này nhiều' },
  { a: 'it', opp: 'nhieu', q: 'Hình nào ít?', say: 'Hình này ít' },
  { a: 'vui', opp: 'buon', q: 'Bạn nào đang vui?', say: 'Bạn này đang vui' },
  { a: 'buon', opp: 'vui', q: 'Bạn nào đang buồn?', say: 'Bạn này đang buồn' },
  { a: 'nong', opp: 'lanh', q: 'Cái nào nóng?', say: 'Cái này nóng' },
  { a: 'lanh', opp: 'nong', q: 'Cái nào lạnh?', say: 'Cái này lạnh' },
];

// ---------- Bài 7: công dụng đồ vật ----------
// [đồ vật, tên đồ vật, thẻ việc làm, việc làm]
const USES = [
  ['cai-ly', 'cái ly', 'uong', 'uống'],
  ['cai-keo', 'cái kéo', 'cat-giay', 'cắt'],
  ['ban-chai', 'bàn chải', 'danh-rang', 'đánh răng'],
  ['xa-phong', 'xà phòng', 'rua-tay', 'rửa tay'],
  ['cai-giuong', 'cái giường', 'di-ngu', 'ngủ'],
  ['quyen-sach', 'quyển sách', 'doc-sach', 'đọc'],
  ['but-chi', 'bút chì', 'viet', 'viết'],
  ['cai-muong', 'cái muỗng', 'an', 'ăn'],
  ['doi-giay', 'đôi giày', 'mang-giay', 'mang vào chân'],
  ['ti-vi', 'ti vi', 'xem-tv', 'xem'],
  ['qua-bong', 'quả bóng', 'da-bong', 'đá'],
];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------- Bài 9–17: phát triển câu với một từ ----------
// Mỗi ô: t (loại từ), q (câu hỏi app đọc), from (từ bước nào thì có ô này),
// fixed (thẻ cố định) hoặc opts (các thẻ để bé chọn), answer (chỉ có một đáp án đúng).
// Thẻ trong opts có thể có exp: { loại-ô: 'id' } = ô đó phải chọn thẻ này (ví dụ hoa → thơm).
const WHO = ['toi', 'em-be', ['ban-be', 'bạn'], 'nguoi-me', 'nguoi-ba'];
const WHERE = [['o-nha', 'ở nhà'], ['truong-hoc', 'ở trường'], ['cong-vien', 'ở công viên']];
const SENSE = [['mat', 'bằng mắt', 'mắt'], ['tai', 'bằng tai', 'tai'], ['mui', 'bằng mũi', 'mũi']];

const VERB_LESSONS = [
  { n: 9, key: 'muốn', icon: 'muon', slots: [
    { t: 'ai', q: 'Ai muốn?', from: 2, opts: WHO },
    { t: 'lam', fixed: 'muon', from: 1, optsFrom: 4, q: 'Muốn hay không muốn?', opts: ['muon', ['khong', 'không muốn']] },
    { t: 'bao', q: 'Muốn mấy cái?', from: 3, opts: ['so-1', 'so-2', 'so-3'] },
    { t: 'gi', q: 'Muốn cái gì?', from: 1, opts: [['banh-ngot', 'bánh'], 'keo', ['nuoc-uong', 'nước'], 'qua-bong', ['xe-do-choi', 'xe'], ['thu-bong', 'gấu bông'], 'chuoi', ['thoi-bong-bong', 'bong bóng']] },
  ], tips: [
    'Bắt đầu bằng đồ vật bé thật sự thích. Bé ghép câu xong thì đưa đồ cho bé ngay.',
    'Bước 4 có thẻ “không muốn”: dạy bé từ chối bằng lời thay vì la hét, đẩy đồ.',
    'Khi bé nói “Tôi muốn 2 cái bánh”, đưa đúng 2 cái để bé hiểu số lượng có ý nghĩa.',
  ] },
  { n: 10, key: 'ăn', icon: 'an', slots: [
    { t: 'ai', q: 'Ai ăn?', from: 2, opts: WHO },
    { t: 'lam', fixed: 'an', from: 1 },
    { t: 'gi', q: 'Ăn cái gì?', from: 1, opts: ['com', 'chuoi', 'banh-mi', ['banh-ngot', 'bánh'], 'trai-cay', 'keo', 'snack'] },
    { t: 'dau', q: 'Ăn ở đâu?', from: 3, opts: WHERE },
    { t: 'voi', q: 'Ăn với ai?', from: 4, opts: [['nguoi-me', 'với mẹ'], ['nguoi-ba', 'với ba'], ['ban-be', 'với bạn'], ['co-giao', 'với cô']] },
  ], tips: [
    'Tập ngay trong bữa ăn, bữa xế: bé ghép câu rồi mới nhận món.',
    'Cô nói mẫu câu dài hơn câu bé một từ: bé nói “ăn cơm”, cô nói “Bé ăn cơm”.',
  ] },
  { n: 11, key: 'uống', icon: 'uong', slots: [
    { t: 'ai', q: 'Ai uống?', from: 2, opts: WHO },
    { t: 'lam', fixed: 'uong', from: 1 },
    { t: 'gi', q: 'Uống gì?', from: 1, opts: ['sua', ['nuoc-uong', 'nước'], 'nuoc-trai-cay'] },
    { t: 'nao', q: 'Nóng hay lạnh?', from: 3, opts: ['nong', 'lanh'] },
    { t: 'dau', q: 'Uống ở đâu?', from: 4, opts: WHERE },
  ], tips: [
    'Cho bé sờ ly nước ấm và ly nước đá thật trước khi học “nóng – lạnh”.',
    'Tập lúc bé khát: ghép câu xong thì cho bé uống ngay.',
  ] },
  { n: 12, key: 'ngủ', icon: 'di-ngu', slots: [
    { t: 'ai', q: 'Ai ngủ?', from: 1, opts: ['toi', 'em-be', 'nguoi-me', 'nguoi-ong'] },
    { t: 'lam', fixed: ['di-ngu', 'ngủ'], from: 1 },
    { t: 'dau', q: 'Ngủ ở đâu?', from: 2, opts: [['cai-giuong', 'trên giường'], ['o-nha', 'ở nhà'], ['truong-hoc', 'ở trường']] },
    { t: 'khi', q: 'Ngủ khi nào?', from: 3, opts: ['buoi-trua', 'buoi-toi'] },
    { t: 'voi', q: 'Ngủ với ai?', from: 4, opts: [['thu-bong', 'với gấu bông'], ['nguoi-me', 'với mẹ'], ['em-be', 'với em bé']] },
  ], tips: [
    'Ghép với thời gian biểu buổi tối: trước giờ ngủ cùng bé nói “Bé ngủ trên giường”.',
    'Có thể cho bé đặt gấu bông nằm ngủ và nói câu về gấu bông.',
  ] },
  { n: 13, key: 'chơi', icon: 'choi-tu', slots: [
    { t: 'ai', q: 'Ai chơi?', from: 2, opts: WHO },
    { t: 'lam', fixed: ['choi-tu', 'chơi'], from: 1 },
    { t: 'gi', q: 'Chơi gì?', from: 1, opts: [['qua-bong', 'bóng'], ['xe-do-choi', 'xe'], 'xep-khoi', ['thu-bong', 'gấu bông'], 'xich-du', 'cau-tuot', 'dat-set'] },
    { t: 'voi', q: 'Chơi với ai?', from: 3, opts: [['ban-be', 'với bạn'], ['nguoi-anh', 'với anh'], ['nguoi-chi', 'với chị'], ['nguoi-me', 'với mẹ']] },
    { t: 'dau', q: 'Chơi ở đâu?', from: 4, opts: WHERE },
  ], tips: [
    'Tập trong giờ chơi: bé nói câu, cô đưa đồ chơi và cùng chơi.',
    'Khi chơi cùng bạn, tập thêm câu “đến lượt tôi”.',
  ] },
  { n: 14, key: 'nhìn', icon: 'toi-thay', slots: [
    { t: 'ai', q: 'Ai nhìn?', from: 2, opts: WHO },
    { t: 'lam', fixed: ['toi-thay', 'nhìn'], from: 1 },
    { t: 'gi', q: 'Nhìn cái gì?', from: 1, opts: ['con-chim', 'con-meo', 'con-ca', 'may-bay', 'cau-vong', 'em-be'] },
    { t: 'bang', q: 'Nhìn bằng gì?', from: 3, opts: SENSE, answer: 'mat' },
    { t: 'dau', q: 'Nhìn ở đâu?', from: 4, opts: WHERE },
  ], tips: [
    'Trước khi chơi, chỉ vào mắt của bé và của cô: “Đây là mắt. Mắt để nhìn.”',
    'Ra sân, chỉ cho bé thấy con chim, máy bay… rồi cùng nói câu.',
  ] },
  { n: 15, key: 'nghe', icon: 'nghe-nhac', slots: [
    { t: 'ai', q: 'Ai nghe?', from: 2, opts: WHO },
    { t: 'lam', fixed: ['nghe-nhac', 'nghe'], from: 1 },
    { t: 'gi', q: 'Nghe gì?', from: 1, opts: [['con-cho', 'tiếng chó sủa'], ['con-ga', 'tiếng gà gáy'], ['cai-chuong', 'tiếng chuông'], ['thoi-coi', 'tiếng còi'], ['hat', 'bài hát'], ['may-bay', 'tiếng máy bay']] },
    { t: 'bang', q: 'Nghe bằng gì?', from: 3, opts: SENSE, answer: 'tai' },
    { t: 'dau', q: 'Nghe ở đâu?', from: 4, opts: WHERE },
  ], tips: [
    'Cho bé nghe âm thanh thật (gõ chuông, thổi còi, mở bài hát) rồi mới ghép câu.',
    'Chỉ vào tai của bé: “Đây là tai. Tai để nghe.”',
  ] },
  { n: 16, key: 'ngửi', icon: 'ngui', slots: [
    { t: 'ai', q: 'Ai ngửi?', from: 2, opts: WHO },
    { t: 'lam', fixed: 'ngui', from: 1 },
    { t: 'gi', q: 'Ngửi cái gì?', from: 1, opts: [
      { id: 'bong-hoa', exp: { nao: 'thom' } }, { id: 'banh-ngot', say: 'bánh', exp: { nao: 'thom' } },
      { id: 'trai-cay', exp: { nao: 'thom' } }, { id: 'xa-phong', exp: { nao: 'thom' } },
      { id: 'thung-rac', exp: { nao: 'hoi-thoi' } }] },
    { t: 'nao', q: 'Thơm hay hôi?', from: 3, opts: ['thom', 'hoi-thoi'] },
    { t: 'bang', q: 'Ngửi bằng gì?', from: 4, opts: SENSE, answer: 'mui' },
  ], tips: [
    'App không có mùi: cô chuẩn bị đồ thật (hoa, xà phòng, trái cây) cho bé ngửi trước, rồi mới dùng app để bé nói.',
    'Bước 3: bé chọn “thơm” hay “hôi” phải đúng với đồ vừa chọn. Chọn chưa đúng thì app chỉ cho bé.',
  ] },
  { n: 17, key: 'đọc', icon: 'doc-sach', slots: [
    { t: 'ai', q: 'Ai đọc?', from: 2, opts: ['toi', ['co-giao', 'cô giáo'], 'nguoi-me', 'nguoi-ong'] },
    { t: 'lam', fixed: ['doc-sach', 'đọc'], from: 1 },
    { t: 'gi', q: 'Đọc gì?', from: 1, opts: [['doc-truyen', 'truyện'], ['quyen-sach', 'sách'], ['to-bao', 'báo'], ['hoc-chu', 'chữ']] },
    { t: 'dau', q: 'Đọc ở đâu?', from: 3, opts: [['o-nha', 'ở nhà'], ['truong-hoc', 'ở trường'], ['cai-giuong', 'trên giường']] },
    { t: 'cho', q: 'Đọc cho ai nghe?', from: 4, opts: [['em-be', 'cho em bé'], ['ban-be', 'cho bạn'], ['nguoi-ba', 'cho ba']] },
  ], tips: [
    'Đọc truyện cùng bé mỗi ngày, rồi hỏi “Ai đọc? Đọc gì?”.',
    'Bé chưa biết chữ vẫn “đọc” được: lật sách, chỉ hình và nói tên.',
  ] },
];

// ---------- Bài 8: sắp xếp hình thành câu ----------
const S = (...parts) => parts;
const SENTENCES_8 = {
  2: [
    S(['ai', 'em-be'], ['lam', ['di-ngu', 'ngủ']]),
    S(['ai', 'nguoi-me'], ['lam', 'nau-an']),
    S(['ai', 'toi'], ['lam', 'hat']),
    S(['ai', ['ban-be', 'bạn']], ['lam', 'nhay']),
    S(['ai', ['co-giao', 'cô giáo']], ['lam', 'viet']),
    S(['lam', 'an'], ['gi', 'com']),
    S(['lam', 'uong'], ['gi', 'sua']),
  ],
  3: [
    S(['ai', 'toi'], ['lam', 'an'], ['gi', 'chuoi']),
    S(['ai', 'em-be'], ['lam', 'uong'], ['gi', 'sua']),
    S(['ai', 'nguoi-me'], ['lam', ['doc-sach', 'đọc']], ['gi', ['doc-truyen', 'truyện']]),
    S(['ai', 'toi'], ['lam', ['choi-tu', 'chơi']], ['gi', ['xe-do-choi', 'xe']]),
    S(['ai', ['co-giao', 'cô giáo']], ['lam', 'an'], ['gi', 'banh-mi']),
    S(['ai', ['ban-be', 'bạn']], ['lam', ['choi-tu', 'chơi']], ['gi', ['qua-bong', 'bóng']]),
    S(['ai', 'nguoi-ba'], ['lam', 'uong'], ['gi', ['nuoc-uong', 'nước']]),
  ],
  4: [
    S(['ai', 'toi'], ['lam', 'an'], ['gi', 'com'], ['dau', 'o-nha']),
    S(['ai', ['ban-be', 'bạn']], ['lam', ['choi-tu', 'chơi']], ['gi', ['qua-bong', 'bóng']], ['dau', ['cong-vien', 'ở công viên']]),
    S(['ai', 'nguoi-me'], ['lam', ['doc-sach', 'đọc']], ['gi', ['doc-truyen', 'truyện']], ['cho', ['em-be', 'cho em bé']]),
    S(['ai', 'toi'], ['lam', 'uong'], ['gi', 'sua'], ['dau', ['truong-hoc', 'ở trường']]),
    S(['ai', 'nguoi-ba'], ['lam', 'an'], ['gi', 'banh-mi'], ['dau', 'o-nha']),
    S(['ai', 'em-be'], ['lam', ['choi-tu', 'chơi']], ['gi', ['thu-bong', 'gấu bông']], ['voi', ['nguoi-chi', 'với chị']]),
  ],
};

// ---------- Bài 4: trả lời câu hỏi theo tình huống ----------
// Mỗi "tranh" ghép từ các thẻ: ai, lam (việc làm), gi (cái gì, có thể không có), dau (ở đâu).
const SCENES = [
  { ai: 'em-be', lam: 'an', gi: 'com', dau: 'o-nha' },
  { ai: 'nguoi-me', lam: 'nau-an', dau: 'o-nha' },
  { ai: ['ban-be', 'bạn'], lam: ['choi-tu', 'chơi'], gi: ['qua-bong', 'bóng'], dau: ['cong-vien', 'ở công viên'] },
  { ai: ['co-giao', 'cô giáo'], lam: ['doc-sach', 'đọc'], gi: ['doc-truyen', 'truyện'], dau: ['truong-hoc', 'ở trường'] },
  { ai: 'nguoi-ong', lam: ['doc-sach', 'đọc'], gi: ['to-bao', 'báo'], dau: 'o-nha' },
  { ai: 'nguoi-chi', lam: 've', gi: 'bong-hoa', dau: ['truong-hoc', 'ở trường'] },
  { ai: 'em-be', lam: ['di-ngu', 'ngủ'], dau: ['cai-giuong', 'trên giường'] },
  { ai: 'nguoi-ba', lam: 'boi', dau: ['di-bien', 'ở biển'] },
  { ai: 'nguoi-anh', lam: 'dap-xe', dau: ['cong-vien', 'ở công viên'] },
  { ai: ['ban-be', 'bạn'], lam: 'uong', gi: 'sua', dau: ['truong-hoc', 'ở trường'] },
];
// Câu hỏi "Tại sao?": việc làm → lý do
const WHY = [
  { lam: ['com', 'ăn cơm'], vi: ['doi-bung', 'đói'], because: 'bạn đói' },
  { lam: ['nuoc-uong', 'uống nước'], vi: ['khat', 'khát'], because: 'bạn khát' },
  { lam: 'di-ngu', vi: 'buon-ngu', because: 'bạn buồn ngủ' },
  { lam: ['kham-benh', 'đi khám bệnh'], vi: ['dau', 'bị đau'], because: 'bạn bị đau' },
  { lam: ['mac-ao', 'thay áo'], vi: ['bi-ban', 'áo bẩn'], because: 'áo bạn bẩn' },
];

// Các thẻ dễ nhầm với nhau (hình giống nhau hoặc cùng đúng): không bao giờ đưa ra cùng lúc làm lựa chọn
export const CONFUSE = {
  'truong-hoc': ['cong-vien'], 'cong-vien': ['truong-hoc'],   // cả hai hình đều có cầu tuột
  'o-nha': ['cai-giuong'], 'cai-giuong': ['o-nha'],           // hình "ở nhà" có cái giường
  'buon-ngu': ['dau'], dau: ['buon-ngu'],                     // đi ngủ / đi khám bệnh: cả hai lý do đều có thể đúng
};

// ---------- Bài 5: mô tả đồ vật ----------
// name: tên đầy đủ khi nói; mau: thẻ màu (hình chỉ có một màu chính); dung: thẻ việc làm (dùng để …)
// co: mốc chung "nhỏ = bé cầm được bằng một tay, to = phải cần hai tay hoặc nhờ người lớn"
// avoid: thẻ không được đưa ra làm phương án nhiễu vì cũng có thể đúng (bút chì cũng "chơi" được)
const DESCRIBE = [
  { id: 'chuoi', name: 'quả chuối', mau: 'vang', co: 'nho', dung: 'an' },
  { id: 'but-chi', name: 'cây bút chì', mau: 'vang', co: 'nho', dung: 'viet', avoid: ['choi-tu'] },
  { id: 'xe-do-choi', name: 'xe đồ chơi', mau: 'do', co: 'nho', dung: ['choi-tu', 'chơi'] },
  { id: 'cai-non', name: 'cái nón', mau: 'do', co: 'nho', dung: ['cai-dau', 'đội lên đầu'] },
  { id: 'cai-ao', name: 'cái áo', mau: 'xanh-la', co: 'nho', dung: ['mac-ao', 'mặc'] },
  { id: 'ti-vi', name: 'cái ti vi', mau: 'den', co: 'to', dung: ['xem-tv', 'xem'] },
  { id: 'ghe-sofa', name: 'cái ghế sofa', mau: 'cam', co: 'to', dung: ['ngoi-yen', 'ngồi'] },
];
// Chữ đọc của các thẻ thuộc tính trong câu mô tả
const COLOR_SAY = { do: 'màu đỏ', vang: 'màu vàng', 'xanh-la': 'màu xanh lá', den: 'màu đen', trang: 'màu trắng', cam: 'màu cam', 'xanh-duong': 'màu xanh dương', hong: 'màu hồng', tim: 'màu tím' };

// ---------- Bài 6: điều không đúng ----------
// a: thẻ đầu (việc làm / con vật), bad: thẻ sai, good: thẻ đúng,
// say(x): câu với thẻ x, q: câu hỏi để sửa, opts: các thẻ để chọn khi sửa
const ODD = [
  { a: ['toi-thay', 'nhìn'], bad: ['tai', 'bằng tai'], good: ['mat', 'bằng mắt'], say: (x) => `Bạn nhìn ${x}`, q: 'Bạn nhìn bằng gì?', opts: [['mui', 'bằng mũi']] },
  { a: ['nghe-nhac', 'nghe'], bad: ['mui', 'bằng mũi'], good: ['tai', 'bằng tai'], say: (x) => `Bạn nghe ${x}`, q: 'Bạn nghe bằng gì?', opts: [['mat', 'bằng mắt']] },
  { a: 'ngui', bad: ['mat', 'bằng mắt'], good: ['mui', 'bằng mũi'], say: (x) => `Bạn ngửi ${x}`, q: 'Bạn ngửi bằng gì?', opts: [['tai', 'bằng tai']] },
  { a: 'con-ca', bad: ['con-duong', 'trên đường'], good: ['duoi-nuoc', 'dưới nước'], say: (x) => `Con cá bơi ${x}`, q: 'Con cá bơi ở đâu?', opts: [['cai-giuong', 'trên giường']] },
  { a: 'uong', bad: ['cai-keo', 'bằng cái kéo'], good: ['cai-ly', 'bằng cái ly'], say: (x) => `Bạn uống nước ${x}`, q: 'Bạn uống nước bằng gì?', opts: [['but-chi', 'bằng bút chì']] },
  { a: 'an', bad: ['but-chi', 'bằng bút chì'], good: ['cai-muong', 'bằng cái muỗng'], say: (x) => `Bạn ăn cơm ${x}`, q: 'Bạn ăn cơm bằng gì?', opts: [['cai-keo', 'bằng cái kéo']] },
  { a: 'cat-giay', bad: ['cai-muong', 'bằng cái muỗng'], good: ['cai-keo', 'bằng cái kéo'], say: (x) => `Bạn cắt giấy ${x}`, q: 'Bạn cắt giấy bằng gì?', opts: [['cai-ly', 'bằng cái ly']] },
  { a: 'di-ngu', bad: ['thung-rac', 'trong thùng rác'], good: ['cai-giuong', 'trên giường'], say: (x) => `Bạn ngủ ${x}`, q: 'Bạn ngủ ở đâu?', opts: [['cai-ly', 'trong cái ly']] },
  // Ba lựa chọn cùng mở đầu bằng một chữ ("ở …", "trên …") để câu hỏi không mớm đáp án
  { a: 'doi-giay', bad: ['cai-dau', 'ở đầu'], good: ['cai-chan', 'ở chân'], say: (x) => `Bạn mang giày ${x}`, q: 'Bạn mang giày ở đâu?', opts: [['tai', 'ở tai']] },
  { a: 'cai-non', bad: ['cai-chan', 'trên chân'], good: ['cai-dau', 'trên đầu'], say: (x) => `Bạn đội nón ${x}`, q: 'Bạn đội nón ở đâu?', opts: [['tai', 'trên tai']] },
  { a: 'chuoi', bad: ['xanh-duong', 'màu xanh dương'], good: ['vang', 'màu vàng'], say: (x) => `Quả chuối ${x}`, q: 'Quả chuối màu gì?', opts: [['tim', 'màu tím']] },
];

const SENTENCE_TIPS = [
  'Mỗi loại từ có một màu ô cố định: người màu vàng, việc làm màu xanh lá, đồ vật màu cam, nơi chốn màu tím.',
  'Khi bé chạm chưa đúng, app không nói “sai” mà chỉ cho bé thẻ đúng, rồi để bé chạm lại.',
  'Cô nói mẫu câu dài hơn câu bé nói một từ.',
  'Tập câu ngay trong tình huống thật (bữa ăn, giờ chơi) để bé dùng được câu ngoài đời.',
];

export const LESSONS = [
  { n: 1, level: 1, kind: 'pick', icon: 'nhay', title: 'Học từ vựng cơ bản (động từ, tính từ)',
    desc: 'Nghe từ, chạm vào hình đúng. Động từ là việc làm (ăn, nhảy…), tính từ học theo cặp trái nghĩa (to – nhỏ…).',
    parts: [
      { id: 'dong-tu', name: 'Động từ (việc làm)', items: VERBS.map(([id, w]) => ({ a: [id, w], q: `Bạn nào đang ${w}?`, say: `Bạn đang ${w}` })) },
      { id: 'tinh-tu', name: 'Tính từ (cặp trái nghĩa)', items: ADJ },
    ],
    tips: [
      'Trước khi chơi, cho bé làm thật: cô nói “nhảy” và cùng bé nhảy, rồi mới xem hình.',
      'Bước 1 chỉ xem và nghe, chưa cần trả lời. Cho bé chạm vào hình để nghe lại.',
      'Bé chưa nói được thì chạm hình là “nói”. Bé nói được thì khuyến khích bé nói theo.',
    ] },
  { n: 2, level: 1, kind: 'sort', icon: 'dong-vat', title: 'Học về nhóm chung (phân loại đồ vật theo nhóm)',
    desc: 'Xếp đồ vật vào đúng nhóm: đồ ăn, đồ uống, đồ chơi, con vật, quần áo. Bước cuối: tìm cái không cùng nhóm.',
    q: (x) => `${cap(x)} thuộc nhóm nào?`, say: (x, g) => `${cap(x)} là ${g}`, odd: true,
    groups: [
      { id: 'an', name: 'đồ ăn', icon: 'an' },
      { id: 'uong', name: 'đồ uống', icon: 'uong' },
      { id: 'choi', name: 'đồ chơi', icon: 'choi-tu' },
      { id: 'convat', name: 'con vật', icon: 'dong-vat' },
      { id: 'quanao', name: 'quần áo', icon: 'quan-ao' },
    ],
    items: [
      ...['com', 'chuoi', 'banh-mi', ['banh-ngot', 'bánh'], ['keo', 'kẹo'], 'snack'].map((x) => ({ x, g: 'an' })),
      ...['sua', ['nuoc-uong', 'nước'], 'nuoc-trai-cay'].map((x) => ({ x, g: 'uong' })),
      ...['qua-bong', 'xe-do-choi', ['thu-bong', 'gấu bông'], 'xep-khoi', 'chong-vong'].map((x) => ({ x, g: 'choi' })),
      ...['con-cho', 'con-meo', 'con-ca', 'con-ga', 'con-chim', 'con-voi', 'con-heo', 'con-vit'].map((x) => ({ x, g: 'convat' })),
      ...[['mang-vo', 'đôi vớ'], 'cai-ao', 'cai-quan', 'cai-vay', 'cai-non', 'doi-giay'].map((x) => ({ x, g: 'quanao' })),
    ],
    tips: [
      'Bắt đầu với 2 nhóm thật khác nhau (con vật và đồ ăn), bé làm tốt mới tăng lên 3–4 nhóm.',
      'Tập với đồ thật: cho bé bỏ đồ chơi vào rổ đồ chơi, trái cây vào rổ trái cây.',
      'Bước 5 “Cái nào không cùng nhóm?” khó hơn, chỉ dùng khi bé đã phân loại tốt.',
    ] },
  { n: 3, level: 1, kind: 'sort', icon: 'o-nha', title: 'Phân loại đồ vật trong phòng',
    desc: 'Đồ vật này để ở phòng nào: nhà bếp, phòng tắm, phòng ngủ hay phòng khách?',
    q: (x) => `${cap(x)} để ở đâu?`, say: (x, g) => `${cap(x)} để ở ${g}`,
    groups: [
      { id: 'bep', name: 'nhà bếp', icon: 'nau-an' },
      { id: 'tam', name: 'phòng tắm', icon: 'bon-tam' },
      { id: 'ngu', name: 'phòng ngủ', icon: 'di-ngu' },
      { id: 'khach', name: 'phòng khách', icon: 'xem-tv' },
    ],
    items: [
      ...['cai-chao', 'cai-noi', 'cai-muong', 'doi-dua', 'cai-dia', 'cai-ly'].map((x) => ({ x, g: 'bep' })),
      ...['bon-cau', 'ban-chai', 'xa-phong', 'voi-sen', 'giay-ve-sinh', ['lau-tay', 'khăn tắm']].map((x) => ({ x, g: 'tam' })),
      ...['cai-giuong', ['thu-bong', 'gấu bông'], 'dong-ho-bao-thuc', 'quan-ao'].map((x) => ({ x, g: 'ngu' })),
      ...['ti-vi', 'ghe-sofa', 'chau-cay', 'dien-thoai'].map((x) => ({ x, g: 'khach' })),
    ],
    tips: [
      'Dẫn bé đi một vòng quanh nhà hoặc trường, chỉ và gọi tên đồ vật trong từng phòng.',
      'Có thể thay hình bằng ảnh chụp đồ vật thật trong nhà bé để bé dễ nhận ra.',
    ] },
  { n: 4, level: 3, kind: 'scene', icon: 'hoi', title: 'Học cách trả lời câu hỏi (diễn đạt theo tình huống)',
    desc: 'Xem tranh tình huống, trả lời câu hỏi Cái gì? Ai? Ở đâu? Làm gì? Tại sao?',
    scenes: SCENES, why: WHY,
    tips: [
      'Mỗi “tranh” ghép từ vài thẻ: ai, đang làm gì, cái gì, ở đâu. Cô chỉ vào từng thẻ khi app đọc câu.',
      'Bé chưa nói được thì chạm thẻ để trả lời. Bé nói được thì khuyến khích bé nói cả câu: “Mẹ nấu ăn”.',
      'Câu hỏi “Tại sao?” khó nhất, chỉ học khi bé đã trả lời tốt Ai? Làm gì? Ở đâu?',
      'Hỏi thêm trong đời thật: “Ai đang ăn cơm? Mình ăn ở đâu?” trong bữa ăn.',
    ] },
  { n: 5, level: 3, kind: 'describe', icon: 'qua-bong', title: 'Mô tả đối tượng (diễn đạt)',
    desc: 'Điền bảng mô tả: là gì, màu gì, to hay nhỏ, dùng để làm gì.',
    objects: DESCRIBE,
    tips: [
      'Mỗi ô của bảng có một câu hỏi: Là gì? Màu gì? To hay nhỏ? Dùng để làm gì? Bé chọn thẻ cho từng ô.',
      'Điền xong, app đọc cả đoạn mô tả. Cô cùng bé nói lại từng câu.',
      'To hay nhỏ: dùng một mốc chung. Nhỏ là bé cầm được bằng một tay. To là phải cần hai tay hoặc nhờ người lớn. Cho bé thử cầm đồ thật để cảm nhận.',
      'Tập với đồ thật: cầm quả chuối, hỏi bé “Màu gì? To hay nhỏ? Dùng để làm gì?”.',
    ] },
  { n: 6, level: 3, kind: 'odd', icon: 'ngac-nhien', title: 'Phát hiện điều không đúng trong tranh và nói cho đúng',
    desc: 'Ví dụ: con cá bơi trên đường là không đúng. Cá bơi dưới nước.',
    items: ODD,
    tips: [
      'Bước 1 chỉ xem và nghe điều đúng. Bé hiểu điều đúng thì mới nhận ra điều không đúng.',
      'Khi app đọc câu không đúng, cô làm mặt ngạc nhiên, lắc đầu: “Ồ, không đúng!”. Bé thường rất thích.',
      'Ngoài đời, cô cố ý làm sai cho bé sửa: đưa bé cái muỗng để cắt giấy, đội giày lên đầu…',
    ] },
  { n: 7, level: 1, kind: 'pick', icon: 'cai-keo', title: 'Công dụng của đồ vật',
    desc: 'Đồ vật này dùng để làm gì? Muốn làm việc này thì dùng cái gì?',
    parts: [
      { id: 'vat-viec', name: 'Đồ vật dùng để làm gì?', items: USES.map(([o, on, a, an]) => ({
        show: [o, on], a: [a, an], q: `${cap(on)} dùng để làm gì?`, say: `${cap(on)} dùng để ${an}` })) },
      { id: 'viec-vat', name: 'Muốn làm việc này thì dùng cái gì? (khó hơn)', items: USES.map(([o, on, a, an]) => ({
        show: [a, an], a: [o, on], q: `Muốn ${an} thì dùng cái gì?`, say: `Muốn ${an} thì dùng ${on}` })) },
    ],
    tips: [
      'Cho bé cầm và dùng đồ thật: cầm ly uống nước, cầm kéo cắt giấy, rồi mới chơi trên app.',
      'Phần “Muốn làm việc này thì dùng cái gì?” khó hơn, học sau khi bé làm tốt phần đầu.',
    ] },
  { n: 8, level: 2, kind: 'sentence', icon: 'xep-hinh', title: 'Sắp xếp hình ảnh thành câu hoàn chỉnh',
    desc: 'Nghe câu, rồi chạm các thẻ theo đúng thứ tự để xếp thành câu. Câu dài dần từ 2 đến 4 từ.',
    sentences: SENTENCES_8, tips: SENTENCE_TIPS },
  ...VERB_LESSONS.map((v) => ({
    n: v.n, level: 2, kind: 'sentence', icon: v.icon, key: v.key, slots: v.slots,
    title: `Phát triển câu với từ “${v.key}”`,
    desc: `Bé chọn từng thẻ để nói câu với từ “${v.key}”, câu dài thêm một từ ở mỗi bước.`,
    tips: [...v.tips, ...SENTENCE_TIPS.slice(0, 2)],
  })),
].sort((a, b) => a.n - b.n);

export const lessonByN = (n) => LESSONS.find((l) => l.n === Number(n));

// Các bước học của một bài
export function stepsOf(L, mode) {
  if (L.kind === 'pick') {
    return [
      { n: 1, name: 'Xem và nghe', desc: 'Xem hình, nghe gọi tên. Chưa cần trả lời.', show: true },
      { n: 2, name: 'Chọn trong 2 hình', desc: 'Nghe câu hỏi, chạm vào hình đúng.', opts: 2 },
      { n: 3, name: 'Chọn trong 3 hình', desc: 'Như bước 2, có 3 hình.', opts: 3 },
      { n: 4, name: 'Chọn trong 4 hình', desc: 'Như bước 2, có 4 hình.', opts: 4 },
    ];
  }
  if (L.kind === 'sort') {
    const max = Math.min(4, L.groups.length);
    return [
      { n: 1, name: 'Xem và nghe', desc: 'Xem từng nhóm và các đồ vật trong nhóm.', show: true },
      ...[2, 3, 4].filter((g) => g <= max).map((g, i) => ({ n: i + 2, name: `Xếp vào ${g} nhóm`, desc: `Chạm vào nhóm đúng của đồ vật. Có ${g} nhóm.`, groups: g })),
      L.odd && { n: max + 1, name: 'Cái nào không cùng nhóm?', desc: 'Trong 3 hình, chạm vào hình khác nhóm.', odd: true },
    ].filter(Boolean);
  }
  if (L.kind === 'scene') {
    return [
      { n: 1, name: 'Xem và nghe', desc: 'Xem tranh, nghe cô kể. Chưa cần trả lời.', show: true },
      { n: 2, name: 'Ai? Làm gì?', desc: 'Nghe câu hỏi, chạm vào thẻ trả lời.', ask: ['ai', 'lam'] },
      { n: 3, name: 'Cái gì? Ở đâu?', desc: 'Câu hỏi về đồ vật và nơi chốn.', ask: ['gi', 'dau'] },
      { n: 4, name: 'Trộn các câu hỏi', desc: 'Ai? Làm gì? Cái gì? Ở đâu? hỏi lẫn lộn.', ask: ['ai', 'lam', 'gi', 'dau'] },
      { n: 5, name: 'Tại sao?', desc: 'Vì sao bạn làm việc này? Chạm vào thẻ lý do.', why: true },
    ];
  }
  if (L.kind === 'describe') {
    return [
      { n: 1, name: 'Xem và nghe', desc: 'Xem đồ vật và bảng mô tả đã điền sẵn, nghe cô đọc.', show: true },
      { n: 2, name: 'Là gì? Dùng để làm gì?', desc: 'Bé điền 2 ô của bảng.', rows: ['la', 'dung'] },
      { n: 3, name: 'Thêm: Màu gì?', desc: 'Bé điền 3 ô của bảng.', rows: ['la', 'mau', 'dung'] },
      { n: 4, name: 'Đủ 4 ô', desc: 'Thêm: To hay nhỏ? (nhỏ: bé cầm được bằng một tay; to: phải cần hai tay hoặc nhờ người lớn)', rows: ['la', 'mau', 'co', 'dung'] },
    ];
  }
  if (L.kind === 'odd') {
    return [
      { n: 1, name: 'Xem và nghe', desc: 'Xem và nghe những điều đúng.', show: true },
      { n: 2, name: 'Đúng hay không đúng?', desc: 'Nghe câu, chạm 👍 Đúng hoặc 👎 Không đúng.', judge: true },
      { n: 3, name: 'Sửa cho đúng', desc: 'Nghe câu không đúng, chạm vào thẻ để sửa lại cho đúng.', fix: true },
    ];
  }
  if (L.sentences) {
    return Object.keys(L.sentences).map((len, i) => ({ n: i + 1, name: `Câu ${len} từ`, desc: 'Nghe câu, xếp thẻ theo đúng thứ tự.', len: Number(len) }));
  }
  if (!L.slots) return [];
  const maxFrom = Math.max(...L.slots.map((s) => Math.max(s.from || 1, Number.isFinite(s.optsFrom) ? s.optsFrom : 0)));
  return Array.from({ length: maxFrom }, (_, i) => {
    const slots = slotsAt(L, i + 1);
    return {
      n: i + 1, level: i + 1,
      name: `Câu ${slots.length} từ` + (slots.some((s) => s.t === 'lam' && s.opts) ? ', thêm “không”' : ''),
      desc: slots.map((s) => (s.fixed ? wordOfTok(s.fixed)
        : s.t === 'lam' ? s.opts.map(wordOfTok).join(' / ')
          : SLOT_TYPES[s.t].name.replace('?', ''))).join(' + '),
    };
  });
}

// ---------- Thẻ trong bài ----------
export function tok(x) {
  if (typeof x === 'string') return { id: x };
  if (Array.isArray(x)) return { id: x[0], say: x[1], label: x[2] ?? x[1] };
  return { ...x, label: x.label ?? x.say };
}
function wordOfTok(t) { return t.say ?? cardById(t.id)?.label ?? t.id; }

// Các ô của câu ở một bước (bài 9–17)
export function slotsAt(L, level) {
  return L.slots.filter((s) => (s.from || 1) <= level).map((s) => {
    const choose = s.opts && (!s.fixed || level >= (s.optsFrom ?? Infinity));
    return { t: s.t, q: s.q, answer: s.answer, fixed: choose ? null : tok(s.fixed), opts: choose ? s.opts.map(tok) : null };
  });
}

// ---------- Câu của bài 4, 5, 6 (dùng chung cho màn hình của bé và công cụ tạo giọng đọc) ----------
const wd = (x) => wordOfTok(tok(x));

// Bài 4: câu kể về tranh và câu hỏi theo từng loại
export function sceneText(sc) {
  return [cap(wd(sc.ai)), 'đang', wd(sc.lam), sc.gi && wd(sc.gi), wd(sc.dau)].filter(Boolean).join(' ');
}
export function sceneQ(sc, t) {
  const ai = cap(wd(sc.ai)), lam = wd(sc.lam), gi = sc.gi ? ' ' + wd(sc.gi) : '';
  if (t === 'ai') return `Ai đang ${lam}${gi}?`;
  if (t === 'lam') return `${ai} đang làm gì?`;
  if (t === 'gi') return `${ai} đang ${lam} gì?`;
  return `${ai} đang ${lam}${gi} ở đâu?`;
}
export const whyQ = (w) => `Tại sao bạn ${wd(w.lam)}?`;
export const whyText = (w) => `Bạn ${wd(w.lam)} vì ${w.because}`;

// Bài 5: các ô của bảng mô tả và đoạn mô tả
export function describeRow(o, t) {
  if (t === 'la') return { id: o.id, say: o.name, label: o.name };
  if (t === 'mau') return { id: o.mau, say: COLOR_SAY[o.mau] };
  if (t === 'co') return tok(o.co);
  return tok(o.dung);
}
export function describeQ(o, t) {
  const N = cap(o.name);
  return { la: 'Đây là cái gì?', mau: `${N} màu gì?`, co: `${N} to hay nhỏ?`, dung: `${N} dùng để làm gì?` }[t];
}
export function describeText(o, rows) {
  const N = cap(o.name);
  return [
    `Đây là ${o.name}.`,
    rows.includes('mau') && `${N} ${COLOR_SAY[o.mau]}.`,
    rows.includes('co') && `${N} ${wd(o.co)}.`,
    rows.includes('dung') && `${N} dùng để ${wd(o.dung)}.`,
  ].filter(Boolean).join(' ');
}
export const COLORS_5 = ['do', 'vang', 'xanh-la', 'xanh-duong', 'den', 'trang', 'cam'];

// Bài 6: câu đúng, câu không đúng và lời giải thích
export const oddGood = (it) => it.say(wd(it.good));
export const oddBad = (it) => it.say(wd(it.bad));
export const oddWhyBad = (it) => `${oddBad(it)} là không đúng. ${oddGood(it)}.`;

// Mọi câu app có thể đọc ở bài 4, 5, 6
export function extraPhrases(L) {
  const out = [];
  if (L.kind === 'scene') {
    for (const sc of L.scenes) {
      out.push(sceneText(sc), ...['ai', 'lam', 'gi', 'dau'].filter((t) => t !== 'gi' || sc.gi).map((t) => sceneQ(sc, t)));
      for (const t of ['ai', 'lam', 'gi', 'dau']) if (sc[t]) out.push(wd(sc[t]));
    }
    for (const w of L.why) out.push(whyQ(w), whyText(w), 'Vì ' + w.because, wd(w.lam), wd(w.vi));
  }
  if (L.kind === 'describe') {
    const all = ['la', 'mau', 'co', 'dung'];
    for (const o of L.objects) {
      out.push(o.name, ...all.map((t) => describeQ(o, t)), ...all.map((t) => wordOfTok(describeRow(o, t))));
      out.push(...describeText(o, all).split(/(?<=\.) /));   // app đọc nối từng câu của đoạn mô tả
    }
    COLORS_5.forEach((c) => out.push(COLOR_SAY[c]));
  }
  if (L.kind === 'odd') {
    out.push('Đúng hay không đúng?', 'Câu này chưa đúng.', 'Câu này đúng.', 'Đúng', 'Không đúng');
    for (const it of L.items) {
      out.push(oddGood(it), oddBad(it), ...oddWhyBad(it).split(/(?<=\.) /), it.q, wd(it.good), wd(it.bad), ...it.opts.map(wd));
    }
  }
  return out;
}
