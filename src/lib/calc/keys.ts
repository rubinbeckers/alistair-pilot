export type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
export type Operator = 'plus' | 'minus' | 'multiply' | 'divide';
export type CalcKey = Digit | 'decimal' | Operator | 'equals' | 'percent' | 'sign' | 'delete' | 'clear';

export function isDigit(value: string): value is Digit {
  return value.length === 1 && value >= '0' && value <= '9';
}

export const OPERATOR_SYMBOL: Record<Operator, '+' | '−' | '×' | '÷'> = {
  plus: '+',
  minus: '−',
  multiply: '×',
  divide: '÷',
};

export const KEY_NAME: Record<CalcKey, string> = {
  '0': '0',
  '1': '1',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  decimal: '.',
  divide: 'divide',
  multiply: 'multiply',
  minus: 'minus',
  plus: 'plus',
  equals: 'equals',
  sign: 'plus or minus',
  percent: 'percent',
  delete: 'delete',
  clear: 'clear',
};
