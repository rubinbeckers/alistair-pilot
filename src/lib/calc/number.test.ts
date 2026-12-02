import { describe, expect, it } from 'vitest';
import { Decimal, formatEntry, formatResult } from './number';
import { KEY_NAME, OPERATOR_SYMBOL, isDigit, type CalcKey } from './keys';

const d = (v: string) => new Decimal(v);

describe('formatResult', () => {
  it.each([
    ['1284.5', '1,284.5'],
    ['-42', '−42'],
    ['0', '0'],
    ['999999999999999', '999,999,999,999,999'],
    ['0.000001', '0.000001'],
  ])('shows %s as %s', (value, expected) => {
    expect(formatResult(d(value))).toBe(expected);
  });

  it('removes binary floating point noise from 0.1 + 0.2', () => {
    expect(formatResult(d('0.1').plus(d('0.2')))).toBe('0.3');
  });

  it('drops trailing zeros from 1.10 × 3', () => {
    expect(formatResult(d('1.10').times(d('3')))).toBe('3.3');
  });

  it('rounds 1 ÷ 3 to 12 significant digits', () => {
    expect(formatResult(d('1').div(d('3')))).toBe('0.333333333333');
  });

  it('rounds 2 ÷ 3 half up to 12 significant digits', () => {
    expect(formatResult(d('2').div(d('3')))).toBe('0.666666666667');
  });

  it('uses scientific notation above 15 digits before the point', () => {
    expect(formatResult(d('123456789').times(d('1000000000000')))).toBe('1.23456789e+20');
  });

  it('uses scientific notation below 0.000001', () => {
    expect(formatResult(d('1').div(d('10000000')))).toBe('1e-7');
  });

  it('keeps 1 ÷ 1000000 plain', () => {
    expect(formatResult(d('1').div(d('1000000')))).toBe('0.000001');
  });

  it('uses a minus sign in scientific notation', () => {
    expect(formatResult(d('-1').div(d('10000000')))).toBe('−1e-7');
  });

  it('uses scientific notation for 16 digits before the point', () => {
    expect(formatResult(d('1000000000000000'))).toBe('1e+15');
  });

  it('rounds the fraction away from a 15-digit integer part', () => {
    expect(formatResult(d('123456789012345.678'))).toBe('123,456,789,012,346');
  });

  it('switches to scientific notation when rounding reaches 16 digits', () => {
    expect(formatResult(d('999999999999999.5'))).toBe('1e+15');
  });

  it('rounds a mixed number to 12 significant digits', () => {
    expect(formatResult(d('1234.56789012345'))).toBe('1,234.56789012');
  });
});

describe('formatEntry', () => {
  it.each([
    ['1250.5', '1,250.5'],
    ['0.', '0.'],
    ['84.60', '84.60'],
    ['-25', '−25'],
    ['-0', '−0'],
    ['123456789012345', '123,456,789,012,345'],
    ['-1250.50', '−1,250.50'],
  ])('shows entry %s as %s', (entry, expected) => {
    expect(formatEntry(entry)).toBe(expected);
  });
});

describe('KEY_NAME', () => {
  const keys: CalcKey[] = [
    '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
    'decimal', 'plus', 'minus', 'multiply', 'divide',
    'equals', 'percent', 'sign', 'delete', 'clear',
  ];

  it('names every key', () => {
    expect(Object.keys(KEY_NAME).sort()).toEqual([...keys].sort());
  });

  it('uses the spoken names', () => {
    expect(KEY_NAME).toMatchObject({
      divide: 'divide', multiply: 'multiply', minus: 'minus', plus: 'plus',
      equals: 'equals', sign: 'plus or minus', percent: 'percent',
      delete: 'delete', clear: 'clear', decimal: '.', '7': '7', '0': '0',
    });
  });

  it('gives operators their symbols', () => {
    expect(OPERATOR_SYMBOL).toEqual({ plus: '+', minus: '−', multiply: '×', divide: '÷' });
  });
});

describe('isDigit', () => {
  it.each(['0', '5', '9'])('accepts %s', (value) => {
    expect(isDigit(value)).toBe(true);
  });

  it.each(['', '10', 'a', '.', 'decimal', '٣'])('rejects %j', (value) => {
    expect(isDigit(value)).toBe(false);
  });
});
