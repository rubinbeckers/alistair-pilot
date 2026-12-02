import { Decimal } from 'decimal.js-light';

export { Decimal };

export const MAX_ENTRY_DIGITS = 15;
export const DISPLAY_DIGITS = 12;
const WORKING_PRECISION = 20;
const MIN_PLAIN_EXPONENT = -6; // 0.000001 is the smallest plain magnitude
const MAX_PLAIN_EXPONENT = MAX_ENTRY_DIGITS - 1; // 15 digits before the point

Decimal.set({ precision: WORKING_PRECISION, rounding: Decimal.ROUND_HALF_UP });

const MINUS = '−';

function groupThousands(integerDigits: string): string {
  return integerDigits.replace(/\B(?=(\d{3})+$)/g, ',');
}

function formatPlain(text: string): string {
  const negative = text.startsWith('-');
  const [integer, fraction] = (negative ? text.slice(1) : text).split('.');
  const grouped = groupThousands(integer);
  return (negative ? MINUS : '') + (fraction === undefined ? grouped : `${grouped}.${fraction}`);
}

function exponentOf(value: Decimal): number {
  const scientific = value.toExponential();
  return Number(scientific.slice(scientific.indexOf('e') + 1));
}

// Rounds to 12 significant digits, but never into the integer part: a whole
// number of up to 15 digits is shown in full.
export function formatResult(value: Decimal): string {
  if (value.isZero()) return '0';
  const places = Math.max(0, DISPLAY_DIGITS - 1 - exponentOf(value));
  const plain = value.toDecimalPlaces(places);
  const exponent = exponentOf(plain);
  if (exponent <= MAX_PLAIN_EXPONENT && exponent >= MIN_PLAIN_EXPONENT) {
    return formatPlain(plain.toFixed());
  }
  return value.toSignificantDigits(DISPLAY_DIGITS).toExponential().replace(/^-/, MINUS);
}

export function formatEntry(entry: string): string {
  return formatPlain(entry);
}
