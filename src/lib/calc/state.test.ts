import { describe, expect, it } from 'vitest';
import { initialState, press, view, type CalcState } from './state';
import type { CalcKey } from './keys';

const SYMBOL_KEY: Record<string, CalcKey> = {
  '.': 'decimal',
  '+': 'plus',
  '−': 'minus',
  '×': 'multiply',
  '÷': 'divide',
  '=': 'equals',
  '%': 'percent',
  '±': 'sign',
  '⌫': 'delete',
  C: 'clear',
};

function toKey(char: string): CalcKey {
  if (/^[0-9]$/.test(char)) return char as CalcKey;
  const key = SYMBOL_KEY[char];
  if (key === undefined) throw new Error(`No key for ${char}`);
  return key;
}

// Presses each character of a sequence such as '1250 + 34.5 ='; spaces are ignored.
function run(keys: string, state: CalcState = initialState()): CalcState {
  return [...keys.replaceAll(' ', '')].map(toKey).reduce(press, state);
}

const display = (keys: string) => view(run(keys)).display;

const ALL_KEYS: CalcKey[] = [
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  'decimal', 'plus', 'minus', 'multiply', 'divide',
  'equals', 'percent', 'sign', 'delete', 'clear',
];

describe('a fresh calculator', () => {
  it('shows zero and an empty expression', () => {
    expect(view(initialState())).toEqual({
      expression: '',
      display: '0',
      selectedOperator: null,
      isError: false,
      announcement: null,
    });
  });
});

describe('number entry', () => {
  it('groups thousands while entering', () => {
    expect(display('1250')).toBe('1,250');
  });

  it('drops leading zeros', () => {
    expect(display('007')).toBe('7');
  });

  it('shows 0. when the decimal point comes first', () => {
    expect(display('.')).toBe('0.');
  });

  it('ignores a second decimal point', () => {
    expect(display('1.5.2')).toBe('1.52');
  });

  it('ignores a sixteenth digit', () => {
    expect(display('1234567890123456')).toBe('123,456,789,012,345');
  });

  it('keeps trailing zeros typed after the point', () => {
    expect(display('84.60')).toBe('84.60');
  });
});

describe('the expression line', () => {
  it('shows the calculation while it is entered', () => {
    const shown = view(run('1250 + 34.5'));
    expect(shown.expression).toBe('1,250 + 34.5');
    expect(shown.display).toBe('34.5');
  });

  it('shows the whole calculation after the result', () => {
    const shown = view(run('1250 + 34.5 ='));
    expect(shown.expression).toBe('1,250 + 34.5 =');
    expect(shown.display).toBe('1,284.5');
  });

  it('drops a trailing point when the number becomes a term', () => {
    const shown = view(run('5. + 3 ='));
    expect(shown.expression).toBe('5 + 3 =');
    expect(shown.display).toBe('8');
  });

  it('keeps typed trailing zeros in a term', () => {
    expect(view(run('84.60 ÷ 3 =')).expression).toBe('84.60 ÷ 3 =');
  });

  it('shows the operator waiting for its number', () => {
    expect(view(run('12 +')).expression).toBe('12 +');
  });

  it('keeps showing the last number while an operator waits', () => {
    expect(display('12 +')).toBe('12');
  });
});

describe('the selected operator', () => {
  it('is the operator waiting for its next number', () => {
    expect(view(run('12 +')).selectedOperator).toBe('plus');
  });

  it('clears once the next number starts', () => {
    expect(view(run('12 + 3')).selectedOperator).toBeNull();
  });

  it('is cleared by the result', () => {
    expect(view(run('12 + 3 =')).selectedOperator).toBeNull();
  });
});

describe('results', () => {
  it.each([
    ['1250 + 34.5 =', '1,284.5'],
    ['100 − 37 =', '63'],
    ['12 × 7 =', '84'],
    ['84.60 ÷ 3 =', '28.2'],
    ['2 + 3 × 4 =', '14'],
    ['8 + 6 ÷ 3 − 2 × 1.5 =', '7'],
  ])('%s shows %s', (keys, expected) => {
    expect(display(keys)).toBe(expected);
  });

  it('announces the result on the press that produced it', () => {
    expect(view(run('1250 + 34.5 =')).announcement).toBe('1,284.5');
  });

  it('stops announcing once the next digit is pressed', () => {
    expect(view(run('1250 + 34.5 = 7')).announcement).toBeNull();
  });

  it('announces nothing while entering', () => {
    expect(view(run('1250 + 34.5')).announcement).toBeNull();
  });
});

describe('dividing by zero', () => {
  it('shows the message as an error', () => {
    const shown = view(run('8 ÷ 0 ='));
    expect(shown.display).toBe("Can't divide by zero");
    expect(shown.isError).toBe(true);
  });

  it('announces the message', () => {
    expect(view(run('8 ÷ 0 =')).announcement).toBe("Can't divide by zero");
  });

  it('starts a fresh calculation on the next digit', () => {
    const shown = view(run('8 ÷ 0 = 5 + 1 ='));
    expect(shown.display).toBe('6');
    expect(shown.expression).toBe('5 + 1 =');
    expect(shown.isError).toBe(false);
  });

  it('ignores an operator while the message shows', () => {
    const shown = view(run('8 ÷ 0 = +'));
    expect(shown.display).toBe("Can't divide by zero");
    expect(shown.isError).toBe(true);
  });

  it('ignores equals while the message shows', () => {
    expect(view(run('8 ÷ 0 = =')).display).toBe("Can't divide by zero");
  });
});

describe('continuing from a result', () => {
  it('continues from the result when an operator follows', () => {
    const shown = view(run('6 × 7 = + 8 ='));
    expect(shown.expression).toBe('42 + 8 =');
    expect(shown.display).toBe('50');
  });

  it('starts a fresh calculation when a digit follows', () => {
    const shown = view(run('6 × 7 = 5 + 1 ='));
    expect(shown.expression).toBe('5 + 1 =');
    expect(shown.display).toBe('6');
  });

  it('starts a fresh number when a decimal point follows', () => {
    const shown = view(run('6 × 7 = .'));
    expect(shown.expression).toBe('0.');
    expect(shown.display).toBe('0.');
  });

  it('uses the full-precision result, not the rounded display text', () => {
    const big = run('123456789 × 1000000000000 =');
    expect(view(big).display).toBe('1.23456789e+20');
    expect(view(run('÷ 1000000000000 =', big)).display).toBe('123,456,789');
  });
});

describe('incomplete input', () => {
  it('uses zero as the first number when an operator comes first', () => {
    const shown = view(run('− 5 ='));
    expect(shown.display).toBe('−5');
    expect(shown.expression).toBe('0 − 5 =');
  });

  it('ignores a trailing operator when asked for the result', () => {
    const shown = view(run('5 + ='));
    expect(shown.display).toBe('5');
    expect(shown.expression).toBe('5 =');
  });

  it('changes nothing when equals is pressed again', () => {
    expect(view(run('2 + 3 = ='))).toEqual(view(run('2 + 3 =')));
    expect(view(run('2 + 3 = =')).expression).toBe('2 + 3 =');
    expect(view(run('2 + 3 = =')).display).toBe('5');
  });

  it('gives zero for equals on a fresh calculator', () => {
    expect(display('=')).toBe('0');
  });
});

describe('press', () => {
  const reached = [
    '', '1250', '007', '.', '1.5.2', '1234567890123456', '1250 + 34.5', '1250 + 34.5 =',
    '12 +', '12 + 3', '8 ÷ 0 =', '8 ÷ 0 = +', '8 ÷ 0 = 5 + 1 =', '6 × 7 =', '6 × 7 = + 8 =',
    '− 5 =', '5 +', '5 + =', '2 + 3 = =', '123456789 × 1000000000000 =',
    '25 ±', '6 × 7 = ±', '10 × ±', '50 + 10 %', '25 %', '6 × 7 = %', '200 − 10 % =', '2 + ×', '8 ÷ 0 + 5 %', '⌫', 'C',
  ];

  it.each(reached)('never throws for any key after "%s"', (keys) => {
    const state = run(keys);
    for (const key of ALL_KEYS) {
      expect(() => view(press(state, key))).not.toThrow();
    }
  });
});

describe('delete', () => {
  it('removes the last digit', () => {
    expect(display('123 ⌫')).toBe('12');
  });

  it('gives zero when the only digit is removed', () => {
    expect(display('7 ⌫')).toBe('0');
  });

  it('removes the decimal point', () => {
    expect(display('1.5 ⌫ ⌫')).toBe('1');
  });

  it('removes the minus sign last', () => {
    expect(display('5 ± ⌫')).toBe('−0');
    expect(display('5 ± ⌫ ⌫')).toBe('0');
  });

  it('is ignored after a result', () => {
    const shown = view(run('2 + 3 = ⌫'));
    expect(shown.display).toBe('5');
    expect(shown.expression).toBe('2 + 3 =');
  });

  it('is ignored while an operator waits', () => {
    const shown = view(run('12 + ⌫'));
    expect(shown.expression).toBe('12 +');
    expect(shown.selectedOperator).toBe('plus');
  });

  it('is ignored on the error message', () => {
    expect(view(run('8 ÷ 0 = ⌫')).isError).toBe(true);
  });
});

describe('clear', () => {
  it('resets display and expression', () => {
    const shown = view(run('1250 + 34.5 C'));
    expect(shown.display).toBe('0');
    expect(shown.expression).toBe('');
  });

  it('resets after a result', () => {
    expect(view(run('2 + 3 = C'))).toEqual(view(initialState()));
  });

  it('leaves the error message', () => {
    const shown = view(run('8 ÷ 0 = C'));
    expect(shown.display).toBe('0');
    expect(shown.isError).toBe(false);
  });
});

describe('operator replacement', () => {
  it('lets a second operator replace the first', () => {
    const shown = view(run('2 + × 3 ='));
    expect(shown.expression).toBe('2 × 3 =');
    expect(shown.display).toBe('6');
  });

  it('shows the replacing operator as selected', () => {
    const shown = view(run('2 + ×'));
    expect(shown.expression).toBe('2 ×');
    expect(shown.selectedOperator).toBe('multiply');
  });
});

describe('sign', () => {
  it('flips the number being entered', () => {
    expect(display('25 ±')).toBe('−25');
  });

  it('flips back on a second press', () => {
    expect(display('25 ± ±')).toBe('25');
  });

  it('flips the result just shown', () => {
    expect(display('6 × 7 = ±')).toBe('−42');
  });

  it('starts the next number as negative', () => {
    expect(display('10 × ±')).toBe('−0');
    expect(display('10 × ± 4 =')).toBe('−40');
  });

  it('starts the first number as negative', () => {
    expect(display('± 5')).toBe('−5');
  });

  it('is ignored on the error message', () => {
    expect(view(run('8 ÷ 0 = ±')).isError).toBe(true);
  });
});

describe('percent', () => {
  it.each([
    ['200 − 10 % =', '180'],
    ['50 + 10 % =', '55'],
    ['20 × 3 + 10 % =', '66'],
    ['50 × 10 % =', '5'],
  ])('%s shows %s', (keys, expected) => {
    expect(display(keys)).toBe(expected);
  });

  it('divides a lone number by one hundred', () => {
    expect(display('25 %')).toBe('0.25');
  });

  it('shows the computed value in the expression', () => {
    expect(view(run('200 − 20 %')).expression).toBe('200 − 40');
  });

  it('starts a new number when a digit follows', () => {
    expect(display('50 + 10 % 7')).toBe('7');
  });

  it('is ignored while an operator waits', () => {
    expect(view(run('12 + %')).expression).toBe('12 +');
  });

  it('is ignored on the error message', () => {
    expect(view(run('8 ÷ 0 = %')).isError).toBe(true);
  });

  it('shows the error when the preceding calculation divides by zero', () => {
    expect(view(run('8 ÷ 0 + 5 %')).isError).toBe(true);
  });
});
