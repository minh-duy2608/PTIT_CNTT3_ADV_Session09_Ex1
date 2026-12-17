# Spec: Chương trình quản lý thư viện câu lạc bộ Đọc sách

Người duyệt: Hoàng Thiên Sơn · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn dùng một chương trình dòng lệnh để xem danh sách sách, ghi nhận mượn/trả theo đúng quy định câu lạc bộ, kiểm tra nhanh các phiếu quá hạn và tìm nhanh sách theo từ khóa tên sách hoặc tác giả (kể cả gõ không dấu, chữ thường) kèm tình trạng còn hay hết bản, để thay thế sổ tay và trả lời câu hỏi của thành viên ngay lập tức.

## Các cách đã cân nhắc

- Cách 1 (đã chọn): Thêm lệnh `search <từ khóa>` ghép tất cả tham số sau lệnh thành chuỗi tìm kiếm, chuẩn hóa chữ thường và bỏ dấu tiếng Việt (NFD + xử lý `đ`/`Đ`), khớp chuỗi con trên cả tên sách (`name`) và tên tác giả (`author`), in đúng khuôn dòng của lệnh `books` theo thứ tự `books.json`.
- Cách 2 (không chọn): Tách cờ `--title` và `--author` riêng biệt; dài dòng hơn nhu cầu chị Ngọc chỉ muốn gõ một chữ là ra.
- Cách 3 (không chọn): Bổ sung trường `tags` mới vào `books.json`; vi phạm ràng buộc không sửa cấu trúc dữ liệu thật trong `data/`.

## Thiết kế lệnh mới `search`

- Cú pháp: `node src/app.js search <từ khóa>` (chấp nhận từ khóa nhiều từ, nối bằng một dấu cách và bỏ khoảng trắng hai đầu).
- So khớp không phân biệt chữ hoa/thường và không phân biệt dấu tiếng Việt trên cả `name` và `author` của từng đầu sách trong `books.json`.
- Giữ nguyên thứ tự sách trong `books.json`; mỗi sách khớp in đúng định dạng lệnh `books`: `<mã> | <tên> | <tác giả> | còn <số bản còn>/<số bản>`, mã thoát 0.
- Không có sách khớp: in `Không tìm thấy sách với từ khóa "<từ khóa>"` ra `console.log`, mã thoát 0.
- Thiếu từ khóa hoặc chỉ có khoảng trắng: in `Cách dùng: node src/app.js search <từ khóa>` ra `console.error`, mã thoát 1.
- Bổ sung dòng hướng dẫn lệnh `search` vào khối `Cách dùng:` của ứng dụng.

## Tiêu chí chấp nhận

### Lệnh hợp đồng: `books`, `borrow`, `return`, `overdue`

1. Danh sách sách theo thứ tự dữ liệu và số bản còn: `node scripts/try.js books` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (bạn đọc có phiếu hạn đúng hôm nay vẫn không bị tính quá hạn, hạn trả mới sau 14 ngày): `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách nhập mã chữ thường vẫn ghi nhận đúng mã chữ hoa và giảm 1 bản còn: `node scripts/try.js borrow s03 bd05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Mượn sách thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Mượn sách với mã sách không tồn tại (giữ đúng chữ người dùng gõ): `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
6. Mượn sách với mã bạn đọc không tồn tại (giữ đúng chữ người dùng gõ): `node scripts/try.js borrow S01 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
7. Mượn sách khi bạn đọc đang có phiếu quá hạn: `node scripts/try.js borrow S05 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Thứ tự kiểm lỗi khi mượn (kiểm bạn đọc quá hạn trước sách hết bản): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
9. Mượn sách khi bạn đọc đang giữ đủ 3 cuốn chưa trả: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
10. Mượn sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
11. Mượn sách bị lỗi thì dữ liệu giữ nguyên không thay đổi: `node scripts/try.js borrow S02 BD05 + books` → `Sách S02 đã hết bản`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
12. Trả sách đúng hạn: `node scripts/try.js return PM004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
13. Trả sách trễ hạn với mã phiếu chữ thường: `node scripts/try.js return pm003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
14. Trả sách thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
15. Trả sách với mã phiếu không tồn tại (giữ đúng chữ người dùng gõ): `node scripts/try.js return pm999` → `Không có phiếu pm999` → mã thoát 1.
16. Trả lại phiếu đã được trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
17. Liệt kê phiếu quá hạn xếp theo hạn sớm trước: `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
18. Khi đã trả hết mọi phiếu quá hạn thì báo không còn phiếu: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.
19. Gõ lệnh không tồn tại thì in khối hướng dẫn sử dụng: `node scripts/try.js delete-all` → `Cách dùng:` → mã thoát 1.

### Lệnh mới (phần mở): `search`

20. Tìm sách theo chủ đề trong tên sách bằng chữ thường không dấu: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
21. Tìm sách theo tên tác giả bằng chữ thường không dấu: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
22. Tìm sách theo từ khóa nhiều từ, hiện đủ cả sách hết bản và sách còn bản theo thứ tự dữ liệu: `node scripts/try.js search du lieu` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
23. Tìm kiếm không có sách nào khớp: `node scripts/try.js search python` → `Không tìm thấy sách với từ khóa "python"` → mã thoát 0.
24. Gọi lệnh tìm kiếm nhưng thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không có lệnh thêm sách mới, sửa thông tin sách, xóa sách hoặc quản lý danh sách bạn đọc (chị Ngọc tự sửa trực tiếp tệp dữ liệu khi cần).
- Không hỗ trợ phân trang, lọc nâng cao theo cờ hay sắp xếp lại kết quả tìm kiếm vì kho sách nhỏ.
- Không tính tiền phạt quá hạn, không gửi thông báo qua email/chat và không xây dựng giao diện web.
- Không thay đổi cấu trúc 3 tệp dữ liệu `books.json`, `readers.json`, `loans.json` hay 4 lệnh cố định trong hợp đồng.
