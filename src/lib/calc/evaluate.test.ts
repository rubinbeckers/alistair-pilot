import { describe, expect, it } from 'vitest';
import { Decimal } from './number';
import { DivisionByZeroError, evaluate } from './evaluate';
import type { Operator } from './keys';

function run(numbers: (number | string)[], operators: Operator[]): string {
  return evaluate(numbers.map((n) => new Decimal(n)), operators).toFixed();
}

describe('evaluate', () => {
  it('multiplies before adding', () => {
    expect(run([2, 3, 4], ['plus', 'multiply'])).toBe('14');
  });

  it('subtracts left to right', () => {
    expect(run([10, 4, 3], ['minus', 'minus'])).toBe('3');
  });

  it('divides left to right', () => {
    expect(run([100, 10, 2], ['divide', 'divide'])).toBe('5');
  });

  it('handles a long mixed calculation', () => {
    expect(run([8, 6, 3, 2, '1.5'], ['plus', 'divide', 'minus', 'multiply'])).toBe('7');
  });

  it('divides decimals exactly', () => {
    expect(run(['84.60', 3], ['divide'])).toBe('28.2');
  });

  it('returns a single number unchanged', () => {
    expect(run(['12.5'], [])).toBe('12.5');
  });

  it('gives zero when zero is divided', () => {
    expect(run([0, 5], ['divide'])).toBe('0');
  });

  it('throws when dividing by zero', () => {
    expect(() => run([8, 0], ['divide'])).toThrow(DivisionByZeroError);
  });

  it('throws when a later division is by zero', () => {
    expect(() => run([1, 5, 0], ['plus', 'divide'])).toThrow(DivisionByZeroError);
  });

  it('does not throw when only the dividend is zero in a later division', () => {
    expect(run([1, 0, 5], ['plus', 'divide'])).toBe('1');
  });
});
