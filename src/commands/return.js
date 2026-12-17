const { readData, writeData } = require('../store');
const { today, daysBetween, formatDate } = require('../dates');
const { findLoan } = require('../helpers');

function returnBook(args) {
  const rawLoan = args[0] !== undefined ? String(args[0]).trim() : '';
  if (!rawLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = findLoan(loans, rawLoan);
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const todayStr = today();
  const nextLoans = loans.map(item =>
    item.code === loan.code ? { ...item, return_date: todayStr } : item
  );
  writeData('loans', nextLoans);

  const lateDays = daysBetween(loan.due_date, todayStr);
  const suffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${suffix}`],
  };
}

module.exports = { returnBook };
