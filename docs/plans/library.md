# Plan: Chương trình quản lý thư viện câu lạc bộ Đọc sách

**Spec:** `docs/specs/library.md`

### Task 1: Bộ trợ giúp chuẩn hóa mã, tìm bản ghi và tính bản còn

- **Files:**
  - Create: `src/helpers.js`
- **Interfaces:**
  - Consumes: `readData` từ `src/store.js`, `daysBetween` từ `src/dates.js`
  - Produces: `normalizeCode`, `unaccent`, `findBook`, `findReader`, `findLoan`, `availableCopies`, `isOverdue`, `nextLoanCode`
- **Các bước:**
  1. Tạo `src/helpers.js` theo CommonJS với `normalizeCode(raw)` (bỏ khoảng trắng hai đầu, chuyển chữ hoa) và `unaccent(text)` (chuẩn hóa NFD, xóa dấu tổ hợp, đổi `đ`/`Đ` thành `d`, chuyển chữ thường).
  2. Viết `findBook(books, rawCode)`, `findReader(readers, rawCode)`, `findLoan(loans, rawCode)` so khớp bằng `normalizeCode`.
  3. Viết `availableCopies(book, loans)` tính `book.copies` trừ số phiếu của sách có `return_date === null`.
  4. Viết `isOverdue(loan, todayStr)` trả `true` khi `loan.return_date === null` và `daysBetween(loan.due_date, todayStr) > 0`.
  5. Viết `nextLoanCode(loans)` lấy số lớn nhất của mã dạng `PMxxx`, cộng 1 và đệm 3 chữ số (`PM009` → `PM010`).
  6. Chạy lệnh kiểm:
     - Run: `node -e "const h = require('./src/helpers'); const s = require('./src/store'); console.log(h.availableCopies(s.readData('books')[0], s.readData('loans')), h.nextLoanCode(s.readData('loans')), h.unaccent('Đọc Mạng'));"`
     - Expected: `1 PM010 doc mang`
     - Run: `npm test`
     - Expected: `2 pass, 16 fail`
  7. Dừng lại để người làm đọc diff và tự commit.

### Task 2: Lệnh `books` và bộ điều phối lệnh cơ bản

- **Files:**
  - Create: `src/commands/books.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData` từ `src/store.js`; `availableCopies` từ Task 1 (`src/helpers.js`)
  - Produces: `formatBookLine`, `listBooks` trong `src/commands/books.js`; điều phối `books` trong `run` của `src/app.js`
- **Các bước:**
  1. Tạo `src/commands/books.js` với `formatBookLine(book, loans)` trả `<code > | <name> | <author> | còn <còn>/<tổng>` và `listBooks()` đọc `books`, `loans` qua `readData`, trả `{ code: 0, lines }`.
  2. Cập nhật `run(params)` trong `src/app.js`: nhận lệnh đầu tiên từ `params`, gọi `listBooks()` khi là `books`, còn lại trả `{ code: 1, errors: USAGE }`.
  3. Chạy lệnh kiểm (phủ tiêu chí 1 và 19):
     - Run: `node scripts/try.js books`
     - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát `0`
     - Run: `node scripts/try.js delete-all`
     - Expected: `Cách dùng:`, mã thoát `1`
     - Run: `npm test`
     - Expected: `3 pass, 15 fail`
  4. Dừng lại để người làm đọc diff và tự commit.

### Task 3: Lệnh `borrow` với 6 bước kiểm lỗi theo thứ tự

- **Files:**
  - Create: `src/commands/borrow.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`; `findBook`, `findReader`, `availableCopies`, `isOverdue`, `nextLoanCode` từ Task 1 (`src/helpers.js`)
  - Produces: `borrowBook` trong `src/commands/borrow.js`
- **Các bước:**
  1. Tạo `src/commands/borrow.js` với hàm `borrowBook(args)` kiểm lỗi theo đúng thứ tự 1→6 của `docs/contract.md`:
     - Thiếu mã sách hoặc mã bạn đọc (hoặc rỗng sau `trim()`): `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`.
     - Không có sách: `Không có sách <rawBook>` (giữ đúng chữ người dùng gõ sau `trim()`).
     - Không có bạn đọc: `Không có bạn đọc <rawReader>` (giữ đúng chữ người dùng gõ sau `trim()`).
     - Bạn đọc đang có phiếu quá hạn (`isOverdue(loan, todayStr)`): `<reader.code> có sách quá hạn, cần trả trước khi mượn`.
     - Bạn đọc đang giữ từ 3 cuốn chưa trả: `<reader.code> đang mượn 3 cuốn, không mượn thêm được`.
     - Sách hết bản (`availableCopies(book, loans) <= 0`): `Sách <book.code> đã hết bản`.
  2. Khi hợp lệ: tạo phiếu mới với `code = nextLoanCode(loans)`, `book: book.code`, `reader: reader.code`, `borrow_date: todayStr`, `due_date: addDays(todayStr, 14)`, `return_date: null`; ghi lại qua `writeData('loans', ...)`; trả `{ code: 0, lines: ['Đã tạo phiếu <code >: <book.code> cho <reader.code>, hạn trả <dd/mm/yyyy>'] }`.
  3. Nối lệnh `borrow` trong `src/app.js`.
  4. Chạy lệnh kiểm (phủ tiêu chí 2–11):
     - Run: `node scripts/try.js borrow S03 BD05`
     - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát `0`
     - Run: `node scripts/try.js borrow s03 bd05 + books`
     - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát `0`
     - Run: `node scripts/try.js borrow S01`
     - Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát `1`
     - Run: `node scripts/try.js borrow s99 BD01`
     - Expected: `Không có sách s99`, mã thoát `1`
     - Run: `node scripts/try.js borrow S01 bd09`
     - Expected: `Không có bạn đọc bd09`, mã thoát `1`
     - Run: `node scripts/try.js borrow S05 BD04`
     - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát `1`
     - Run: `node scripts/try.js borrow S02 BD04`
     - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát `1`
     - Run: `node scripts/try.js borrow S03 BD03`
     - Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát `1`
     - Run: `node scripts/try.js borrow S02 BD05`
     - Expected: `Sách S02 đã hết bản`, mã thoát `1`
     - Run: `node scripts/try.js borrow S02 BD05 + books`
     - Expected: `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát `0`
     - Run: `npm test`
     - Expected: `12 pass, 6 fail`
  5. Dừng lại để người làm đọc diff và tự commit.

### Task 4: Lệnh `return` trả sách đúng hạn và trễ hạn

- **Files:**
  - Create: `src/commands/return.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; `findLoan` từ Task 1 (`src/helpers.js`)
  - Produces: `returnBook` trong `src/commands/return.js`
- **Các bước:**
  1. Tạo `src/commands/return.js` với `returnBook(args)` kiểm 3 lỗi theo đúng thứ tự:
     - Thiếu mã phiếu: `Cách dùng: node src/app.js return <mã phiếu>`.
     - Không có phiếu: `Không có phiếu <rawLoan>` (giữ đúng chữ người dùng gõ sau `trim()`).
     - Phiếu đã trả (`loan.return_date !== null`): `Phiếu <loan.code> đã trả ngày <formatDate(loan.return_date)>`.
  2. Khi hợp lệ: gán `return_date = today()`, ghi qua `writeData('loans', ...)`, tính `late = daysBetween(loan.due_date, todayStr)`, nếu `late > 0` nối ` (trễ ${late} ngày)` vào `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`.
  3. Nối lệnh `return` trong `src/app.js`.
  4. Chạy lệnh kiểm (phủ tiêu chí 12–16):
     - Run: `node scripts/try.js return PM004`
     - Expected: `Đã trả phiếu PM004: S03 của BD03`, mã thoát `0`
     - Run: `node scripts/try.js return pm003`
     - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát `0`
     - Run: `node scripts/try.js return`
     - Expected: `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát `1`
     - Run: `node scripts/try.js return pm999`
     - Expected: `Không có phiếu pm999`, mã thoát `1`
     - Run: `node scripts/try.js return PM001`
     - Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát `1`
     - Run: `npm test`
     - Expected: `16 pass, 2 fail`
  5. Dừng lại để người làm đọc diff và tự commit.

### Task 5: Lệnh `overdue` liệt kê phiếu quá hạn

- **Files:**
  - Create: `src/commands/overdue.js`
  - Modify: `src/app.js`
- **Interfaces:**
  - Consumes: `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; `isOverdue` từ Task 1 (`src/helpers.js`)
  - Produces: `listOverdue` trong `src/commands/overdue.js`
- **Các bước:**
  1. Tạo `src/commands/overdue.js` với `listOverdue()` lọc phiếu thỏa `isOverdue(loan, todayStr)`, sắp xếp tăng dần theo `due_date`, cùng hạn thì theo `code`.
  2. Nếu rỗng trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`; ngược lại mỗi phiếu in `<code > | <book> | <reader> | hạn <formatDate(due_date)> | trễ <daysBetween(due_date, todayStr)> ngày`.
  3. Nối lệnh `overdue` trong `src/app.js`.
  4. Chạy lệnh kiểm (phủ tiêu chí 17–18 và thử ngày `TODAY` khác):
     - Run: `node scripts/try.js overdue`
     - Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát `0`
     - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
     - Expected: `Không có phiếu quá hạn`, mã thoát `0`
     - Run: `TODAY=2026-12-23 node scripts/try.js overdue`
     - Expected: `PM008 | S01 | BD05 | hạn 18/12/2026 | trễ 5 ngày` và `PM002 | S02 | BD01 | hạn 22/12/2026 | trễ 1 ngày`, mã thoát `0`
     - Run: `npm test`
     - Expected: `18 pass, 0 fail`
  5. Dừng lại để người làm đọc diff và tự commit.

### Task 6: Lệnh mới `search` tìm sách theo tên hoặc tác giả và cập nhật `AGENTS.md`

- **Files:**
  - Create: `src/commands/search.js`
  - Modify: `src/app.js`
  - Modify: `AGENTS.md`
- **Interfaces:**
  - Consumes: `readData` từ `src/store.js`; `unaccent` từ Task 1 (`src/helpers.js`); `formatBookLine` từ Task 2 (`src/commands/books.js`)
  - Produces: `searchBooks` trong `src/commands/search.js`; hướng dẫn lệnh `search` trong `USAGE` của `src/app.js`
- **Các bước:**
  1. Tạo `src/commands/search.js` với `searchBooks(args)`: ghép `args` bằng dấu cách và `trim()`; nếu rỗng trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
  2. Chuẩn hóa từ khóa bằng `unaccent`, lọc các sách trong `books.json` có `unaccent(book.name)` hoặc `unaccent(book.author)` chứa từ khóa, giữ nguyên thứ tự gốc.
  3. Nếu không có sách khớp trả `{ code: 0, lines: ['Không tìm thấy sách với từ khóa "' + keyword + '"'] }`; ngược lại định dạng từng sách bằng `formatBookLine(book, loans)` với mã thoát `0`.
  4. Cập nhật `USAGE` và nhánh điều phối `search` trong `src/app.js`; thêm lệnh `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`.
  5. Chạy lệnh kiểm (phủ tiêu chí 20–24):
     - Run: `node scripts/try.js search mang`
     - Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát `0`
     - Run: `node scripts/try.js search hung`
     - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát `0`
     - Run: `node scripts/try.js search du lieu`
     - Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, mã thoát `0`
     - Run: `node scripts/try.js search python`
     - Expected: `Không tìm thấy sách với từ khóa "python"`, mã thoát `0`
     - Run: `node scripts/try.js search`
     - Expected: `Cách dùng: node src/app.js search <từ khóa>`, mã thoát `1`
     - Run: `npm test`
     - Expected: `18 pass, 0 fail`
  6. Dừng lại để người làm đọc diff và tự commit.
