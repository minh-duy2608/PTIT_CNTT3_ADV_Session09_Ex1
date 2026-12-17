const { readData } = require('../store');
const { unaccent } = require('../helpers');
const { formatBookLine } = require('./books');

function searchBooks(args) {
  const keyword = args.map(part => String(part || '')).join(' ').trim();
  if (!keyword) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const normalizedQuery = unaccent(keyword);
  const books = readData('books');
  const loans = readData('loans');
  const matches = books.filter(
    book =>
      unaccent(book.name).includes(normalizedQuery) ||
      unaccent(book.author).includes(normalizedQuery)
  );

  if (!matches.length) {
    return { code: 0, lines: [`Không tìm thấy sách với từ khóa "${keyword}"`] };
  }

  return {
    code: 0,
    lines: matches.map(book => formatBookLine(book, loans)),
  };
}

module.exports = { searchBooks };
