// Danh mục thẻ có sẵn. Mỗi nhóm có một màu riêng (mã màu giúp cô tìm thẻ nhanh).
export const CATEGORIES = [
  { id: 'tu',        name: 'Từ giao tiếp', color: '#f2b705' },
  { id: 'hoc',       name: 'Học tập',      color: '#3d7dd8' },
  { id: 'choi',      name: 'Đồ chơi',      color: '#f08a24' },
  { id: 'vandong',   name: 'Vận động',     color: '#3fa34d' },
  { id: 'an',        name: 'Ăn uống',      color: '#d9473f' },
  { id: 'sinhhoat',  name: 'Sinh hoạt',    color: '#8e5bc7' },
  { id: 'nguoithan', name: 'Người thân, nơi chốn', color: '#a0522d' },
  { id: 'buoc',      name: 'Các bước nhỏ', color: '#4f6bd8' },
  { id: 'sukien',    name: 'Ngày đặc biệt', color: '#d4880f' },
  { id: 'camxuc',    name: 'Cảm xúc',      color: '#e05a9a' },
  { id: 'thuoctinh', name: 'Màu, số, vị trí', color: '#1f9e9a' },
  { id: 'convat',    name: 'Con vật',      color: '#689f38' },
  { id: 'dovat',     name: 'Đồ vật',       color: '#546e7a' },
  { id: 'cothe',     name: 'Cơ thể',       color: '#c2185b' },
  // Nhóm "Thẻ của cô" phải đứng cuối (catById dùng nhóm cuối khi không tìm thấy nhóm)
  { id: 'rieng',     name: 'Thẻ của cô',   color: '#6b7280' },
];

const img = (id, label, cat) => ({ id, label, cat, img: `img/cards/${id}.webp` });
const emo = (id, label, cat, emoji) => ({ id, label, cat, emoji });
const sw = (id, label, color) => ({ id, label, cat: 'thuoctinh', swatch: color });
const txt = (id, label, text, cat = 'thuoctinh') => ({ id, label, cat, text });

export const BUILTIN_CARDS = [
  // Từ giao tiếp (bảng ALD, thanh câu)
  img('toi-muon', 'tôi muốn', 'tu'), img('toi-co', 'tôi có', 'tu'), img('toi-thay', 'tôi thấy', 'tu'),
  img('toi', 'tôi', 'tu'), img('muon', 'muốn', 'tu'), img('nua', 'nữa', 'tu'), img('giup', 'giúp', 'tu'),
  img('khong', 'không', 'tu'), img('co', 'có', 'tu'), img('thich', 'thích', 'tu'), img('khac', 'cái khác', 'tu'),
  img('xong', 'xong', 'tu'), img('dung', 'dừng', 'tu'), img('doi', 'đợi', 'tu'), img('an', 'ăn', 'tu'),
  img('uong', 'uống', 'tu'), img('nhai', 'nhai', 'tu'), img('ngon', 'ngon', 'tu'), img('di', 'đi', 'tu'),
  img('choi-tu', 'chơi', 'tu'), img('cai-gi', 'cái gì?', 'tu'), img('cua-toi', 'của tôi', 'tu'),
  img('hoi', 'hỏi', 'tu'), img('luot', 'đến lượt', 'tu'), img('khen', 'khen', 'tu'),
  txt('va', 'và', 'và', 'tu'),

  // Học tập
  img('to-mau', 'tô màu', 'hoc'), img('ve', 'vẽ', 'hoc'), img('cat-giay', 'cắt giấy', 'hoc'),
  img('phan-loai', 'phân loại', 'hoc'), img('viet', 'viết', 'hoc'), img('doc-sach', 'đọc sách', 'hoc'),
  img('hoc-toan', 'học toán', 'hoc'), img('hoc-so', 'học số', 'hoc'), img('hoc-chu', 'học chữ', 'hoc'),
  img('mau-sac', 'màu sắc', 'hoc'), img('dem', 'đếm', 'hoc'), img('hinh-hoc', 'hình học', 'hoc'), img('doc-truyen', 'đọc truyện', 'hoc'),
  img('noi-chuyen', 'nói chuyện', 'hoc'), img('nghe-nhac', 'nghe nhạc', 'hoc'), img('ve-mau-nuoc', 'vẽ màu nước', 'hoc'),
  img('may-theu', 'may thêu', 'hoc'),

  // Đồ chơi
  img('qua-bong', 'quả bóng', 'choi'), img('chong-vong', 'chồng vòng', 'choi'), img('hop-hinh-khoi', 'ghép hình khối', 'choi'), img('lap-rap', 'lắp ráp', 'choi'),
  img('xo-hat', 'xỏ hạt', 'choi'), img('xep-khoi', 'xếp khối', 'choi'), img('khoi-mau', 'khối màu', 'choi'),
  img('xep-hinh', 'xếp hình', 'choi'), img('thu-bong', 'thú bông', 'choi'), img('xe-do-choi', 'xe đồ chơi', 'choi'),
  img('dong-vat', 'con vật', 'choi'), img('thoi-bong-bong', 'thổi bong bóng', 'choi'), img('thoi-coi', 'thổi còi', 'choi'),
  img('nen', 'thổi nến', 'choi'), img('dat-set', 'đất sét', 'choi'), img('bop-bong', 'bóp quả bóng', 'choi'),
  img('choi', 'chơi cùng bạn', 'choi'),

  // Vận động
  img('van-dong', 'vận động', 'vandong'), img('da-bong', 'đá bóng', 'vandong'), img('bong-ro', 'bóng rổ', 'vandong'),
  img('san-nhun', 'sàn nhún', 'vandong'), img('xich-du', 'xích đu', 'vandong'), img('cau-tuot', 'cầu tuột', 'vandong'),
  img('leo', 'leo', 'vandong'), img('du-xa', 'đu xà', 'vandong'), img('di-bo', 'đi bộ', 'vandong'),
  img('dap-xe', 'đạp xe', 'vandong'), img('boi', 'bơi', 'vandong'), img('nhay', 'nhảy', 'vandong'),
  img('nha-banh', 'nhà banh', 'vandong'), img('cu-let', 'cù lét', 'vandong'),

  // Ăn uống
  img('an-sang', 'bữa sáng', 'an'), img('banh-ngot', 'bánh', 'an'), img('trai-cay', 'trái cây', 'an'),
  img('nuoc-uong', 'nước uống', 'an'), img('nau-an', 'nấu ăn', 'an'), img('com', 'cơm', 'an'),
  img('sua', 'sữa', 'an'), img('banh-mi', 'bánh mì', 'an'), img('chuoi', 'chuối', 'an'),
  img('keo', 'kẹo', 'an'), img('snack', 'bánh snack', 'an'),

  // Sinh hoạt (thời gian biểu)
  img('den-lop', 'đến lớp', 'sinhhoat'), img('chao-co', 'chào cô', 'sinhhoat'), img('xep-hang', 'xếp hàng', 'sinhhoat'),
  img('rua-tay', 'rửa tay', 'sinhhoat'), img('ve-sinh', 'đi vệ sinh', 'sinhhoat'), img('an-trua', 'ăn trưa', 'sinhhoat'),
  img('an-xe', 'ăn xế', 'sinhhoat'), img('ngu-trua', 'ngủ trưa', 'sinhhoat'), img('ra-choi', 'ra chơi', 'sinhhoat'),
  img('the-duc', 'thể dục', 'sinhhoat'), img('hat', 'hát', 'sinhhoat'), img('danh-rang', 'đánh răng', 'sinhhoat'),
  img('tam', 'tắm', 'sinhhoat'), img('mang-giay', 'mang giày', 'sinhhoat'), img('ve-nha', 'về nhà', 'sinhhoat'),
  img('ngoi-yen', 'ngồi yên', 'sinhhoat'), img('quan-ao', 'quần áo', 'sinhhoat'),
  img('do-dung-ca-nhan', 'đồ dùng cá nhân', 'sinhhoat'), img('lau-cua-so', 'lau cửa sổ', 'sinhhoat'),
  // ở nhà
  img('thuc-day', 'thức dậy', 'sinhhoat'), img('mac-do', 'mặc đồ', 'sinhhoat'), img('an-toi', 'ăn tối', 'sinhhoat'),
  img('xem-tv', 'xem tivi', 'sinhhoat'), img('di-ngu', 'đi ngủ', 'sinhhoat'),
  img('cat-toc', 'cắt tóc', 'sinhhoat'), img('keo-luoc', 'kéo và lược', 'sinhhoat'), img('guong', 'soi gương', 'sinhhoat'),
  img('kham-benh', 'khám bệnh', 'sinhhoat'),

  // Người thân, nơi chốn (nên thay bằng ảnh chụp người thật trong nhà ở mục Thư viện thẻ)
  img('nguoi-ba', 'ba', 'nguoithan'), img('nguoi-me', 'mẹ', 'nguoithan'), img('nguoi-ong', 'ông', 'nguoithan'),
  img('nguoi-ba-gia', 'bà', 'nguoithan'), img('nguoi-anh', 'anh', 'nguoithan'), img('nguoi-chi', 'chị', 'nguoithan'),
  img('em-be', 'em bé', 'nguoithan'), img('co-giao', 'cô giáo', 'nguoithan'), img('ban-be', 'bạn bè', 'nguoithan'),
  img('truong-hoc', 'trường học', 'nguoithan'), img('sieu-thi', 'siêu thị', 'nguoithan'),
  img('cong-vien', 'công viên', 'nguoithan'), img('bac-si', 'bác sĩ', 'nguoithan'), img('tiem-toc', 'tiệm cắt tóc', 'nguoithan'),
  img('con-duong', 'con đường', 'nguoithan'), img('duoi-nuoc', 'dưới nước', 'nguoithan'),

  // Các bước nhỏ (dùng cho chuỗi hoạt động)
  img('mo-voi', 'mở vòi nước', 'buoc'), img('lam-uot-tay', 'làm ướt tay', 'buoc'), img('xoa-xa-phong', 'lấy xà phòng', 'buoc'),
  img('cha-tay', 'chà tay', 'buoc'), img('xa-nuoc', 'xả sạch tay', 'buoc'), img('khoa-voi', 'khoá vòi nước', 'buoc'),
  img('lau-tay', 'lau khô tay', 'buoc'), img('lay-kem', 'lấy kem đánh răng', 'buoc'), img('suc-mieng', 'súc miệng', 'buoc'),
  img('lau-mieng', 'lau miệng', 'buoc'), img('mac-quan-lot', 'mặc quần lót', 'buoc'), img('mac-quan', 'mặc quần', 'buoc'),
  img('mac-ao', 'mặc áo', 'buoc'), img('mang-vo', 'mang vớ', 'buoc'), img('keo-quan-xuong', 'kéo quần xuống', 'buoc'),
  img('ngoi-bon-cau', 'ngồi bồn cầu', 'buoc'), img('lau-giay', 'lau bằng giấy', 'buoc'), img('xa-bon-cau', 'xả nước bồn cầu', 'buoc'),
  img('keo-quan-len', 'kéo quần lên', 'buoc'), img('ha-mieng', 'há miệng', 'buoc'),

  // Ngày đặc biệt (lịch tháng)
  img('sinh-nhat', 'sinh nhật', 'sukien'), img('ngay-nghi', 'ngày nghỉ học', 'sukien'), img('o-nha', 'ở nhà', 'sukien'),
  img('di-choi-xa', 'đi chơi xa', 'sukien'), img('di-bien', 'đi biển', 'sukien'), img('ve-que', 'về quê', 'sukien'),
  img('tet', 'Tết', 'sukien'), img('tiec', 'tiệc', 'sukien'),

  // Cảm xúc
  img('vui', 'vui', 'camxuc'), img('buon', 'buồn', 'camxuc'), img('gian', 'giận', 'camxuc'), img('so', 'sợ', 'camxuc'),
  img('met', 'mệt', 'camxuc'), img('dau', 'đau', 'camxuc'), img('ngac-nhien', 'ngạc nhiên', 'camxuc'),
  img('buon-ngu', 'buồn ngủ', 'camxuc'), img('lo-lang', 'lo lắng', 'camxuc'),
  img('hit-tho', 'hít thở sâu', 'camxuc'), img('binh-tinh', 'bình tĩnh lại', 'camxuc'),
  img('doi-bung', 'đói', 'camxuc'), img('khat', 'khát', 'camxuc'), img('bi-ban', 'bẩn', 'camxuc'),

  // Màu, số, vị trí, tính chất
  sw('do', 'màu đỏ', '#e53935'), sw('xanh-duong', 'màu xanh dương', '#1e63d8'), sw('xanh-la', 'màu xanh lá', '#2e9e44'),
  sw('vang', 'màu vàng', '#fbd31b'), sw('cam', 'màu cam', '#fb8c00'), sw('tim', 'màu tím', '#8e24aa'),
  sw('hong', 'màu hồng', '#f06292'), sw('den', 'màu đen', '#222222'), sw('trang', 'màu trắng', '#ffffff'),
  txt('so-1', 'một', '1'), txt('so-2', 'hai', '2'), txt('so-3', 'ba', '3'), txt('so-4', 'bốn', '4'), txt('so-5', 'năm', '5'),
  img('to', 'to', 'thuoctinh'), img('nho', 'nhỏ', 'thuoctinh'),
  img('tren', 'ở trên', 'thuoctinh'), img('duoi', 'ở dưới', 'thuoctinh'),
  img('trong', 'ở trong', 'thuoctinh'), img('ngoai', 'ở ngoài', 'thuoctinh'),
  img('nhieu', 'nhiều', 'thuoctinh'), img('it', 'ít', 'thuoctinh'),
  img('nong', 'nóng', 'thuoctinh'), img('lanh', 'lạnh', 'thuoctinh'),
  img('thom', 'thơm', 'thuoctinh'), img('hoi-thoi', 'hôi', 'thuoctinh'),

  // Thẻ dùng cho mục Bài tập ngôn ngữ và tư duy
  // Thời gian
  img('buoi-trua', 'buổi trưa', 'sinhhoat'), img('buoi-toi', 'buổi tối', 'sinhhoat'),
  // Con vật
  img('con-cho', 'con chó', 'convat'), img('con-meo', 'con mèo', 'convat'),
  img('con-ca', 'con cá', 'convat'), img('con-ga', 'con gà', 'convat'),
  img('con-chim', 'con chim', 'convat'), img('con-voi', 'con voi', 'convat'),
  img('con-heo', 'con heo', 'convat'), img('con-vit', 'con vịt', 'convat'),
  // Đồ vật: nhà bếp
  img('cai-chao', 'cái chảo', 'dovat'), img('cai-noi', 'cái nồi', 'dovat'),
  img('cai-muong', 'cái muỗng', 'dovat'), img('doi-dua', 'đôi đũa', 'dovat'),
  img('cai-dia', 'cái đĩa', 'dovat'), img('cai-ly', 'cái ly', 'dovat'),
  // Đồ vật: phòng tắm
  img('bon-tam', 'bồn tắm', 'dovat'), img('bon-cau', 'bồn cầu', 'dovat'),
  img('ban-chai', 'bàn chải', 'dovat'), img('xa-phong', 'xà phòng', 'dovat'),
  img('voi-sen', 'vòi sen', 'dovat'), img('giay-ve-sinh', 'giấy vệ sinh', 'dovat'),
  // Đồ vật: phòng ngủ, phòng khách
  img('cai-giuong', 'cái giường', 'dovat'), img('dong-ho-bao-thuc', 'đồng hồ báo thức', 'dovat'),
  img('ti-vi', 'ti vi', 'dovat'), img('ghe-sofa', 'ghế sofa', 'dovat'),
  img('chau-cay', 'chậu cây', 'dovat'), img('dien-thoai', 'điện thoại', 'dovat'),
  // Đồ vật khác, quần áo
  img('cai-keo', 'cái kéo', 'dovat'), img('but-chi', 'bút chì', 'dovat'),
  img('quyen-sach', 'quyển sách', 'dovat'), img('to-bao', 'tờ báo', 'dovat'),
  img('cai-chuong', 'cái chuông', 'dovat'), img('may-bay', 'máy bay', 'dovat'),
  img('bong-hoa', 'bông hoa', 'dovat'), img('thung-rac', 'thùng rác', 'dovat'),
  img('cau-vong', 'cầu vồng', 'dovat'), img('nuoc-trai-cay', 'nước trái cây', 'an'),
  img('cai-ao', 'cái áo', 'dovat'), img('cai-quan', 'cái quần', 'dovat'),
  img('cai-vay', 'cái váy', 'dovat'), img('cai-non', 'cái nón', 'dovat'),
  img('doi-giay', 'đôi giày', 'dovat'),
  // Cơ thể, giác quan
  img('mat', 'mắt', 'cothe'), img('tai', 'tai', 'cothe'), img('mui', 'mũi', 'cothe'),
  img('cai-dau', 'đầu', 'cothe'), img('cai-chan', 'chân', 'cothe'),
  img('ngui', 'ngửi', 'tu'),
];

// Bộ mặc định cho từng công cụ khi mở lần đầu
export const DEFAULTS = {
  choice: { ids: ['xich-du', 'cau-tuot', 'thoi-bong-bong', 'xep-khoi'], blank: false, shuffle: true },
  firstThen: { first: 'tam', then: 'xem-tv' },
  schedule: {
    ids: ['thuc-day', 've-sinh', 'danh-rang', 'mac-do', 'an-sang', 'den-lop', 've-nha', 'tam', 'an-toi', 'xem-tv', 'di-ngu'],
    orient: 'doc', done: [], cancelled: [],
  },
  sentence: {
    starters: ['toi-muon'], autoStarter: true,
    ids: ['banh-ngot', 'trai-cay', 'nuoc-uong', 'thoi-bong-bong', 'xe-do-choi', 'xep-hinh', 'va', 'do', 'xanh-duong', 'so-2', 'so-3'],
  },
  // Chuỗi hoạt động: các chuỗi mẫu, cô sửa hoặc thêm chuỗi mới
  sequence: {
    current: 'rua-tay',
    mode: 'tung-buoc',   // tung-buoc: từng bước một | ca-chuoi: thấy cả chuỗi
    list: [
      { id: 'rua-tay', name: 'Rửa tay', ids: ['mo-voi', 'lam-uot-tay', 'xoa-xa-phong', 'cha-tay', 'xa-nuoc', 'khoa-voi', 'lau-tay'], rewards: [], known: [] },
      { id: 'danh-rang', name: 'Đánh răng', ids: ['lay-kem', 'danh-rang', 'suc-mieng', 'lau-mieng'], rewards: ['thu-bong', 'doc-truyen'], known: [] },
      { id: 'mac-do', name: 'Mặc đồ', ids: ['mac-quan-lot', 'mac-quan', 'mac-ao', 'mang-vo', 'mang-giay'], rewards: ['xich-du'], known: [] },
      { id: 've-sinh', name: 'Đi vệ sinh', ids: ['keo-quan-xuong', 'ngoi-bon-cau', 'lau-giay', 'keo-quan-len', 'xa-bon-cau', 'rua-tay'], rewards: [], known: [] },
    ],
  },
  // Câu chuyện xã hội: {ten} được thay bằng tên bé (đặt ở Cài đặt)
  story: {
    current: 'lop-moi',
    list: [
      { id: 'lop-moi', title: 'Lớp học mới', pages: [
        { ids: ['truong-hoc'], text: 'Tôi là {ten}. Hôm nay tôi đến lớp học mới.' },
        { ids: ['co-giao', 'ban-be'], text: 'Ở lớp mới có cô giáo mới và các bạn mới. Lúc đầu tôi thấy lạ. Ai cũng thấy lạ khi đến chỗ mới.' },
        { ids: ['lo-lang', 'hit-tho'], text: 'Khi tôi thấy lo, tôi hít thở thật sâu. Tôi có thể đưa thẻ “giúp” để nhờ cô.' },
        { ids: ['ve', 'khen'], text: 'Cô giúp tôi học và chơi cùng các bạn. Khi tôi ngồi học, cô khen tôi.' },
        { ids: ['vui'], text: 'Dần dần tôi quen lớp mới. Tôi thấy vui.' },
      ] },
      { id: 'cat-toc', title: 'Đi cắt tóc', pages: [
        { ids: ['tiem-toc'], text: 'Tóc tôi dài rồi. Hôm nay tôi đi cắt tóc.' },
        { ids: ['ngoi-yen'], text: 'Tôi ngồi lên ghế. Người cắt tóc quàng một tấm khăn quanh người tôi.' },
        { ids: ['keo-luoc'], text: 'Người cắt tóc dùng lược và kéo. Kéo kêu lách cách, không đau.' },
        { ids: ['cat-toc', 'dem'], text: 'Tôi cố gắng ngồi yên. Tôi có thể đếm từ 1 đến 10.' },
        { ids: ['guong', 'khen'], text: 'Cắt xong rồi! Tôi soi gương. Mọi người khen tôi giỏi.' },
      ] },
      { id: 'bac-si', title: 'Đi khám bác sĩ', pages: [
        { ids: ['bac-si'], text: 'Hôm nay tôi đi khám bác sĩ.' },
        { ids: ['doi', 'doc-sach'], text: 'Tôi ngồi chờ đến lượt. Trong lúc chờ, tôi có thể xem sách.' },
        { ids: ['kham-benh'], text: 'Bác sĩ nghe tim và xem bụng của tôi.' },
        { ids: ['ha-mieng'], text: 'Bác sĩ bảo tôi há miệng thật to: “A…”. Tôi cố gắng ngồi yên.' },
        { ids: ['xong', 've-nha'], text: 'Khám xong rồi! Tôi chào bác sĩ rồi về nhà.' },
      ] },
      { id: 'cho-luot', title: 'Chờ đến lượt', pages: [
        { ids: ['choi', 'ban-be'], text: 'Tôi thích chơi cùng các bạn.' },
        { ids: ['xich-du', 'doi'], text: 'Khi bạn đang chơi xích đu, tôi chờ đến lượt mình.' },
        { ids: ['hoi', 'luot'], text: 'Tôi có thể hỏi: “Cho tôi chơi với”. Bạn chơi xong thì đến lượt tôi.' },
        { ids: ['gian', 'binh-tinh'], text: 'Nếu tôi thấy giận vì phải chờ, tôi hít thở thật sâu cho bình tĩnh.' },
        { ids: ['vui', 'ban-be'], text: 'Khi tôi biết chờ đến lượt, các bạn vui và tôi cũng vui.' },
      ] },
    ],
  },
  calendar: { events: [], schoolDays: true },
  concept: { concept: 'tren-duoi', step: 1 },
  print: { ids: ['toi-muon', 'xich-du', 'cau-tuot', 'thoi-bong-bong', 'xep-khoi', 'banh-ngot', 'trai-cay', 'nuoc-uong'], size: 5, labels: true, border: true },
  // Bài tập ngôn ngữ và tư duy: bước đang học, phần học, cách chơi của từng bài (theo số bài)
  lessons: { step: {}, part: {}, mode: {}, nOpts: 3, ghost: true },
  ald: {
    ids: ['toi', 'muon', 'uong', 'an', 'nua', 'thich', 'nhai', 'ngon', 'khong', 'giup', 'khac', 'doi', 'xong', 'cai-gi', 'cua-toi', 'di', 'choi-tu', 'dung'],
  },
};
