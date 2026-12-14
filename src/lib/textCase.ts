const LETTER_RE = /[^A-Za-zА-Яа-яЁёҶҷӢӣӮӯҒғҲҳҚқ]/g;
const UPPER_RE = /[A-ZА-ЯЁҶӢӮҒҲҚ]/g;
const KEEP_UPPER = new Set([
  'СНГ', 'СССР', 'ООН', 'ОБСЕ', 'СБСЕ', 'ВКД', 'МВД', 'ВС', 'КЧС', 'НАН', 'РФ',
  'ЕАЭС', 'ШОС', 'СУД.ТҶ', 'SUD.TJ', 'WIPO', 'UNHCR', 'IPLP', '3D', 'AI', 'CIS', 'UN', 'EU',
]);

/**
 * Function words that stay lowercase inside a headline. Without this list a
 * smart title case produces "Форум По Верховенству Закона", which reads wrong
 * in all three portal languages.
 */
const SMALL_WORDS = new Set([
  // ru
  'а', 'без', 'бы', 'в', 'во', 'для', 'до', 'же', 'за', 'и', 'из', 'к', 'ко', 'как',
  'ли', 'между', 'на', 'над', 'не', 'ни', 'но', 'о', 'об', 'от', 'по', 'под', 'при',
  'про', 'с', 'со', 'то', 'у', 'через', 'что', 'или',
  // tj
  'аз', 'ба', 'барои', 'бо', 'ва', 'дар', 'доир', 'ё', 'ки', 'мисли', 'назди',
  'оид', 'пас', 'пеш', 'тавассути', 'то', 'ҳам', 'чун',
  // en
  'a', 'an', 'and', 'as', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with',
]);

const isRomanNumeral = (word: string) => /^[IVXLCDM]+$/.test(word);

/**
 * ALL-CAPS CMS titles are hard to read. Convert them to a headline case that
 * keeps acronyms, Roman numerals and names intact: function words go lowercase,
 * every other word keeps a capital, and a dash or colon opens a new capitalised
 * clause.
 *
 * Shared by the 3D carousel and the front-page headline list so one story is
 * never typeset two different ways on the same page.
 */
export function toReadableTitle(text: string): string {
  if (!text) return '';
  const trimmed = text.trim().replace(/\s+/g, ' ');
  const letters = trimmed.replace(LETTER_RE, '');
  if (letters.length <= 5) return trimmed;
  const uppercase = (letters.match(UPPER_RE) || []).length;
  if (uppercase / letters.length <= 0.6) return trimmed;

  const words = trimmed.split(' ');
  let capitalizeNext = false;
  let inQuote = false;

  return words
    .map((word, index) => {
      const core = word.replace(LETTER_RE, '');
      if (!core) {
        if (/[—–:!?.,;]$/.test(word)) capitalizeNext = true;
        return word;
      }

      const quoted = inQuote || word.includes('«') || word.startsWith('"') || word.startsWith('“');
      if (quoted) inQuote = true;
      if (word.includes('»') || word.endsWith('"') || word.endsWith('”')) inQuote = false;

      if (KEEP_UPPER.has(core.toUpperCase()) || isRomanNumeral(core) || /\d/.test(word)) {
        capitalizeNext = false;
        return word;
      }

      const lower = word.toLowerCase();
      const isFirst = index === 0;
      const isLast = index === words.length - 1;
      const small = SMALL_WORDS.has(core.toLowerCase());

      if (!isFirst && !isLast && !quoted && !capitalizeNext && small) {
        return lower;
      }
      capitalizeNext = false;
      return lower.replace(/[a-zа-яёҷӣӯғҳқ]/, (match) => match.toUpperCase());
    })
    .join(' ');
}
