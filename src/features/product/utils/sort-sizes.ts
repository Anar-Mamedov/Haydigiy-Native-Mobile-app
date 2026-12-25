/**
 * Bedenleri küçükten büyüğe sıralar. Liste kartı, ürün detayı, beden ölçüleri tablosu, beden seçim
 * penceresi ve favoriler aynı kuralı kullanır; kural yalnızca burada tutulur (webdeki karşılığı:
 * `sizeDisplayName.ts` içindeki `sortSizes`).
 *
 * Backend bedenleri `sort` alanına göre gönderiyor ama bu değerler beden grupları arasında tutarsız
 * (ör. "44, 34, 36, 38" ya da "S, M, XL, L"). Backend'deki sıra düzelirse bu dosya kaldırılabilir.
 */

/** Sıradaki gruplar: harf bedenler, sayısal bedenler, tanınmayan adlar, tek beden. */
const LETTER_GROUP = 0;
const NUMBER_GROUP = 1;
const UNKNOWN_GROUP = 2;
const ONE_SIZE_GROUP = 3;

const SMALL = 0;
const MEDIUM = 1;
const LARGE = 2;

const NAMED_LETTER_SIZES: Partial<Record<string, number>> = {
  S: SMALL,
  SMALL,
  M: MEDIUM,
  MEDIUM,
  L: LARGE,
  LARGE,
  XLARGE: LARGE + 1,
};

const ONE_SIZE_NAMES = new Set(['STD', 'STANDART', 'STANDARD', 'TEK BEDEN', 'TEK EBAT', 'ONE SIZE', 'OS']);

/** "XS", "XXL", "2XS", "3XL": baştaki X sayısı ya da rakam, S'den küçüğe ve L'den büyüğe uzaklıktır. */
const EXTRA_LETTER_SIZE = /^(?:(\d+)X|(X+))([SL])$/;
const LEADING_NUMBER = /^\d+(?:[.,]\d+)?/;
const RANGE_SEPARATOR = /\s*[-–/]\s*/;

type SizeValue = { group: number; value: number };

type SizeRank = {
  group: number;
  start: number;
  /** Aralığın bitişi ("S-M", "36-38"); tek bedende başlangıçla aynıdır, bu yüzden "S" < "S-M" < "M". */
  end: number;
  /** Aynı sayıyı taşıyan bedenleri ayırır ("75-B" < "75-D"); diğer gruplarda gelen sıra korunur. */
  suffix: string;
};

/**
 * Bilerek yerel ayarsız büyütülür: Türkçe dönüşüm "One Size"ı "ONE SİZE" yapar ve tek beden
 * adlarıyla eşleşmez.
 */
function normalizeSizeName(name: unknown): string {
  return typeof name === 'string' ? name.trim().replace(/\s+/g, ' ').toUpperCase() : '';
}

function readLetterSize(text: string): number | undefined {
  const named = NAMED_LETTER_SIZES[text];
  if (named !== undefined) return named;

  const match = EXTRA_LETTER_SIZE.exec(text);
  if (!match) return undefined;
  const [, digits, letters, base] = match;
  const distance = digits ? Number(digits) : letters.length;
  return base === 'L' ? LARGE + distance : SMALL - distance;
}

function readSizeValue(text: string): SizeValue | undefined {
  // Harf bedeni önce denenir: "2XL" de rakamla başlar.
  const letter = readLetterSize(text);
  if (letter !== undefined) return { group: LETTER_GROUP, value: letter };

  const number = LEADING_NUMBER.exec(text);
  return number ? { group: NUMBER_GROUP, value: Number(number[0].replace(',', '.')) } : undefined;
}

function rankSize(name: unknown): SizeRank {
  const text = normalizeSizeName(name);
  if (ONE_SIZE_NAMES.has(text)) return { group: ONE_SIZE_GROUP, start: 0, end: 0, suffix: '' };

  const [startText, endText = ''] = text.split(RANGE_SEPARATOR);
  const start = readSizeValue(startText);
  if (!start) return { group: UNKNOWN_GROUP, start: 0, end: 0, suffix: '' };

  // "80-B" bir aralık değildir; ikinci parça aynı türden değilse beden tek değer sayılır.
  const end = readSizeValue(endText);
  return {
    group: start.group,
    start: start.value,
    end: end?.group === start.group ? end.value : start.value,
    suffix: start.group === NUMBER_GROUP ? text : '',
  };
}

function compareRanks(a: SizeRank, b: SizeRank): number {
  if (a.group !== b.group) return a.group - b.group;
  if (a.start !== b.start) return a.start - b.start;
  if (a.end !== b.end) return a.end - b.end;
  if (a.suffix === b.suffix) return 0;
  return a.suffix < b.suffix ? -1 : 1;
}

/**
 * Harf bedenler (XXS → 8XL), sayısal bedenler ve aralıklar (32 → 42, "36-38"), en sonda tek beden.
 * Gelen dizi değiştirilmez; sırası bilinmeyen adlar kendi aralarında geldikleri sırada kalır.
 */
export function sortBySizeName<T>(items: readonly T[], getSizeName: (item: T) => string | null | undefined): T[] {
  return items
    .map((item) => ({ item, rank: rankSize(getSizeName(item)) }))
    .sort((a, b) => compareRanks(a.rank, b.rank))
    .map(({ item }) => item);
}

/** Beden adını `name` alanında taşıyan listeler için `sortBySizeName`. */
export function sortSizes<T extends { name?: string | null }>(sizes: readonly T[]): T[] {
  return sortBySizeName(sizes, (size) => size?.name);
}
