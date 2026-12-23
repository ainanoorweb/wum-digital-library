import type { Book } from '@/data/types';

export type CitationStyle = 'apa' | 'mla' | 'chicago';
type Citable = Pick<
  Book,
  'title' | 'titleLatin' | 'author' | 'authorLatin' | 'year' | 'publisher' | 'edition'
>;

const ordinal = (n: number) => `${n}${n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

function parts(book: Citable) {
  const author = book.authorLatin ?? book.author;
  const words = author.trim().split(/\s+/);
  const last = words[words.length - 1];
  const given = words.slice(0, -1);
  return { last, given };
}
/** Works in Urdu or Saraiki are cited by transliterated title with the original title in brackets. */
const titleOf = (b: Citable) => (b.titleLatin ? `${b.titleLatin} [${b.title}]` : b.title);

/** Returns text with *asterisks* around the part set in italics. */
export function cite(book: Citable, style: CitationStyle): string {
  const { last, given } = parts(book);
  const inverted = given.length ? `${last}, ${given.join(' ')}` : last;
  const later = book.edition > 1;
  switch (style) {
    case 'apa': {
      const initials = given.map((g) => `${g[0].toUpperCase()}.`).join(' ');
      const title = book.titleLatin ? `*${book.titleLatin}* [${book.title}]` : `*${book.title}*`;
      return `${last}${initials ? `, ${initials}` : '.'} (${book.year}). ${title}${later ? ` (${ordinal(book.edition)} ed.)` : ''}. ${book.publisher}.`;
    }
    case 'mla':
      return `${inverted}. *${titleOf(book)}*. ${later ? `${ordinal(book.edition)} ed., ` : ''}${book.publisher}, ${book.year}.`;
    case 'chicago':
      return `${inverted}. *${titleOf(book)}*. ${later ? `${ordinal(book.edition)} ed. ` : ''}${book.publisher}, ${book.year}.`;
  }
}
