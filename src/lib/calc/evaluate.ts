import type { Operator } from './keys';
import type { Decimal } from './number';

export class DivisionByZeroError extends Error {}

// Multiplication and division bind tighter than addition and subtraction;
// operators of the same rank apply left to right.
// numbers.length === operators.length + 1.
export function evaluate(numbers: Decimal[], operators: Operator[]): Decimal {
  // Pass 1: fold each run of × and ÷ into one term.
  const terms: Decimal[] = [numbers[0]];
  const additive: Operator[] = [];
  operators.forEach((operator, i) => {
    const next = numbers[i + 1];
    const last = terms.length - 1;
    if (operator === 'multiply') {
      terms[last] = terms[last].times(next);
    } else if (operator === 'divide') {
      if (next.isZero()) throw new DivisionByZeroError();
      terms[last] = terms[last].div(next);
    } else {
      additive.push(operator);
      terms.push(next);
    }
  });

  // Pass 2: add and subtract the terms.
  return additive.reduce(
    (total, operator, i) => (operator === 'plus' ? total.plus(terms[i + 1]) : total.minus(terms[i + 1])),
    terms[0],
  );
}
