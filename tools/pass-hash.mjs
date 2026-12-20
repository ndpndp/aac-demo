// Tạo mã băm cho mật mã 6 số của màn hình khoá (js/lock.js), để không ghi thẳng mật mã vào code.
// Chạy: node tools/pass-hash.mjs 123456   rồi dán kết quả vào LOCK.hash trong js/lock.js.
// Cách băm phải giống hàm passHash trong js/lock.js.
const code = process.argv[2] ?? '';
if (!/^\d{6}$/.test(code)) {
  console.error('Cần đúng 6 chữ số, ví dụ: node tools/pass-hash.mjs 123456');
  process.exit(1);
}
let x = 0x811c9dc5;
for (const ch of 'aac-lop-em:' + code) { x ^= ch.charCodeAt(0); x = Math.imul(x, 0x01000193) >>> 0; }
console.log(x.toString(16).padStart(8, '0'));
