const { daysBetween } = require('./dates');

function normalizeCode(raw) {
  return String(raw || '').trim().toUpperCase();
}

function unaccent(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

function findBook(books, rawCode) {
  const code = normalizeCode(rawCode);
  return books.find(b => b.code.toUpperCase() === code) || null;
}

function findReader(readers, rawCode) {
  const code = normalizeCode(rawCode);
  return readers.find(r => r.code.toUpperCase() === code) || null;
}

function findLoan(loans, rawCode) {
  const code = normalizeCode(rawCode);
  return loans.find(l => l.code.toUpperCase() === code) || null;
}

function availableCopies(book, loans) {
  const borrowed = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - borrowed;
}

function isOverdue(loan, todayStr) {
  return loan.return_date === null && daysBetween(loan.due_date, todayStr) > 0;
}

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const loan of loans) {
    const match = String(loan.code).match(/(\d+)$/);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) maxNum = num;
    }
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

module.exports = {
  normalizeCode,
  unaccent,
  findBook,
  findReader,
  findLoan,
  availableCopies,
  isOverdue,
  nextLoanCode,
};
