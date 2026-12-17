# Quy ước dự án thư viện câu lạc bộ đọc sách

## Lệnh

- Chạy bộ test hợp đồng: `npm test`
- Chạy thử trên bản sao dữ liệu (hôm nay mặc định 18/12/2026, không đổi dữ liệu thật):
  - `node scripts/try.js books`
  - `node scripts/try.js borrow S03 BD05`
  - `node scripts/try.js return PM004`
  - `node scripts/try.js overdue`
  - `node scripts/try.js search mang`
- Cú pháp chạy trực tiếp ứng dụng: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI và hàm `run(params)` trả `{ code, lines, errors }`.
- `src/store.js`: `readData(name)` và `writeData(name, data)` đọc/ghi JSON theo `APP_DATA`.
- `src/dates.js`: `today()`, `addDays`, `daysBetween`, `formatDate` tính ngày theo UTC.
- `data/`: dữ liệu thật của thư viện (`data/books.json`, `data/readers.json`, `data/loans.json`).
- `docs/contract.md`: hợp đồng cố định của 4 lệnh `books`, `borrow`, `return`, `overdue`.
- `scripts/try.js`: chạy thử lệnh trên bản sao dữ liệu tạm.
- `test/contract.test.js`: 18 ca test hợp đồng gốc.

## Quy ước code

- Node.js thuần, CommonJS (`require`, `module.exports`), không dùng thư viện ngoài.
- Dùng `const`/`let`, so sánh `===`, thụt lề 2 dấu cách; tên hàm và biến tiếng Anh.
- Đọc/ghi dữ liệu bắt buộc qua `readData` và `writeData` của `src/store.js` (không đọc trực tiếp `data/`).
- Lấy ngày hôm nay bắt buộc qua `today()` của `src/dates.js`, không dùng `new Date()` trực tiếp cho logic nghiệp vụ.
- Thành công: trả `code: 0` và in qua `console.log`; lỗi người dùng: trả `code: 1`, in đúng một dòng qua `console.error`, giữ nguyên dữ liệu.
- Mã sách, bạn đọc, phiếu không phân biệt hoa thường và bỏ khoảng trắng hai đầu; câu in ra giữ đúng từng chữ theo `docs/contract.md`.

## Không được làm

- Không sửa trực tiếp các tệp dữ liệu trong `data/` (luôn dùng `node scripts/try.js ...` khi chạy thử).
- Không sửa, xóa hoặc ghi đè `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`.
- Không cài gói npm (`npm install`) hay tạo `node_modules/`.
- Không tự chạy `git add` hay `git commit`; làm xong từng phần thì dừng lại để người làm kiểm tra diff.
