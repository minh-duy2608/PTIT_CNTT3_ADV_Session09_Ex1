const { readData, writeData } = require('../store');
const { today, addDays, formatDate } = require('../dates');
const {
  findBook,
  findReader,
  availableCopies,
  isOverdue,
  nextLoanCode,
} = require('../helpers');

function borrowBook(args) {
  const rawBook = args[0] !== undefined ? String(args[0]).trim() : '';
  const rawReader = args[1] !== undefined ? String(args[1]).trim() : '';
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const book = findBook(books, rawBook);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const readers = readData('readers');
  const reader = findReader(readers, rawReader);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const loans = readData('loans');
  const todayStr = today();
  const activeLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);

  if (activeLoans.some(l => isOverdue(l, todayStr))) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const code = nextLoanCode(loans);
  const dueDate = addDays(todayStr, 14);
  const nextLoans = [
    ...loans,
    {
      code,
      book: book.code,
      reader: reader.code,
      borrow_date: todayStr,
      due_date: dueDate,
      return_date: null,
    },
  ];
  writeData('loans', nextLoans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

module.exports = { borrowBook };
