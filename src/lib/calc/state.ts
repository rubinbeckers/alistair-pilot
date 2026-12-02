import { DivisionByZeroError, evaluate } from './evaluate';
import { OPERATOR_SYMBOL, isDigit, type CalcKey, type Digit, type Operator } from './keys';
import { Decimal, MAX_ENTRY_DIGITS, formatEntry, formatResult } from './number';

const DIVIDE_BY_ZERO = "Can't divide by zero";

// A number in the calculation: either raw text the user is typing (edited key
// by key, shown as typed) or a computed value kept at full precision.
type Operand = { readonly entry: string } | { readonly value: Decimal };

// Building a calculation. Each term is followed by the operator at the same
// index, so terms.length === operators.length; `current` is the number after
// the last operator, or null while an operator waits for it.
interface Input {
  readonly kind: 'input';
  readonly terms: readonly Operand[];
  readonly operators: readonly Operator[];
  readonly current: Operand | null;
}

// A finished calculation: terms.length === operators.length + 1.
interface Result {
  readonly kind: 'result';
  readonly terms: readonly Operand[];
  readonly operators: readonly Operator[];
  readonly value: Decimal;
}

interface DivisionError {
  readonly kind: 'error';
}

export type CalcState = Input | Result | DivisionError;

export interface CalcView {
  expression: string; // '' when nothing has been entered
  display: string; // number, entry or the error copy
  selectedOperator: Operator | null;
  isError: boolean;
  announcement: string | null; // set only by the press that produced a result or the error
}

const FRESH: Input = { kind: 'input', terms: [], operators: [], current: null };
const ZERO: Operand = { entry: '0' };

export function initialState(): CalcState {
  return FRESH;
}

export function press(state: CalcState, key: CalcKey): CalcState {
  if (isDigit(key) || key === 'decimal') return pressEntry(state, key);
  switch (key) {
    case 'plus':
    case 'minus':
    case 'multiply':
    case 'divide':
      return pressOperator(state, key);
    case 'equals':
      return pressEquals(state);
    case 'delete':
      return pressDelete(state);
    case 'clear':
      return initialState();
    case 'sign':
      return pressSign(state);
    case 'percent':
      return pressPercent(state);
  }
}

export function view(state: CalcState): CalcView {
  switch (state.kind) {
    case 'error':
      return { expression: '', display: DIVIDE_BY_ZERO, selectedOperator: null, isError: true, announcement: DIVIDE_BY_ZERO };
    case 'result': {
      const display = formatResult(state.value);
      return {
        expression: `${expressionText(state.terms, state.operators)} =`,
        display,
        selectedOperator: null,
        isError: false,
        announcement: display,
      };
    }
    case 'input': {
      const shown = state.current ?? state.terms.at(-1) ?? ZERO;
      const waiting = state.current === null ? (state.operators.at(-1) ?? null) : null;
      return {
        expression: expressionText(
          state.current === null ? state.terms : [...state.terms, state.current],
          state.operators,
        ),
        display: formatOperand(shown),
        selectedOperator: waiting,
        isError: false,
        announcement: null,
      };
    }
  }
}

function pressEntry(state: CalcState, key: Digit | 'decimal'): CalcState {
  // After a result or the error, a digit or the point starts afresh.
  const input = state.kind === 'input' ? state : FRESH;
  // A computed value is not edited: typing replaces it with a new number.
  const entry = input.current !== null && 'entry' in input.current ? input.current.entry : null;
  const next = entry === null ? startEntry(key) : extendEntry(entry, key);
  return next === entry ? state : { ...input, current: { entry: next } };
}

function startEntry(key: Digit | 'decimal'): string {
  return key === 'decimal' ? '0.' : key;
}

function extendEntry(entry: string, key: Digit | 'decimal'): string {
  if (key === 'decimal') return entry.includes('.') ? entry : `${entry}.`;
  if (entry.replace(/\D/g, '').length >= MAX_ENTRY_DIGITS) return entry;
  // A lone zero (or minus zero) is replaced rather than led.
  if (/^-?0$/.test(entry)) return entry.slice(0, -1) + key;
  return entry + key;
}

function pressOperator(state: CalcState, operator: Operator): CalcState {
  switch (state.kind) {
    case 'error':
      return state;
    case 'result':
      return { kind: 'input', terms: [{ value: state.value }], operators: [operator], current: null };
    case 'input':
      if (state.current !== null) {
        return { kind: 'input', terms: [...state.terms, asTerm(state.current)], operators: [...state.operators, operator], current: null };
      }
      // An operator before any number uses zero as the first number.
      if (state.terms.length === 0) {
        return { kind: 'input', terms: [ZERO], operators: [operator], current: null };
      }
      // Straight after another operator, the new one replaces it.
      return { ...state, operators: [...state.operators.slice(0, -1), operator] };
  }
}

// Only a number being typed can lose a character.
function pressDelete(state: CalcState): CalcState {
  if (state.kind !== 'input' || state.current === null || !('entry' in state.current)) return state;
  return { ...state, current: { entry: withoutLastCharacter(state.current.entry) } };
}

// The minus sign goes last: '-5' becomes '-0', and '-0' becomes '0'.
function withoutLastCharacter(entry: string): string {
  if (entry === '-0') return '0';
  const rest = entry.slice(0, -1);
  return rest === '' ? '0' : rest === '-' ? '-0' : rest;
}

function pressSign(state: CalcState): CalcState {
  switch (state.kind) {
    case 'error':
      return state;
    case 'result':
      return { ...state, value: state.value.neg() };
    case 'input': {
      const { current } = state;
      if (current === null) return { ...state, current: { entry: '-0' } };
      if ('value' in current) return { ...state, current: { value: current.value.neg() } };
      const entry = current.entry.startsWith('-') ? current.entry.slice(1) : `-${current.entry}`;
      return { ...state, current: { entry } };
    }
  }
}

// Percent is resolved at once: the number becomes its computed value. After
// plus or minus it is that share of everything before the operator.
function pressPercent(state: CalcState): CalcState {
  if (state.kind === 'error') return state;
  if (state.kind === 'result') {
    return { kind: 'input', terms: [], operators: [], current: { value: state.value.div(100) } };
  }
  if (state.current === null) return state;
  const number = valueOf(state.current);
  const last = state.operators.at(-1);
  try {
    const value =
      last === 'plus' || last === 'minus'
        ? evaluate(state.terms.map(valueOf), state.operators.slice(0, -1)).mul(number).div(100)
        : number.div(100);
    return { ...state, current: { value } };
  } catch (error) {
    if (error instanceof DivisionByZeroError) return { kind: 'error' };
    throw error;
  }
}

function pressEquals(state: CalcState): CalcState {
  if (state.kind !== 'input') return state;
  // A trailing operator is ignored; with nothing entered, the number is zero.
  const terms = state.current !== null ? [...state.terms, asTerm(state.current)] : state.terms.length > 0 ? state.terms : [ZERO];
  const operators = state.operators.slice(0, terms.length - 1);
  try {
    return { kind: 'result', terms, operators, value: evaluate(terms.map(valueOf), operators) };
  } catch (error) {
    if (error instanceof DivisionByZeroError) return { kind: 'error' };
    throw error;
  }
}

// A finished entry loses a trailing point: '5.' becomes the term '5'.
function asTerm(operand: Operand): Operand {
  return 'entry' in operand && operand.entry.endsWith('.') ? { entry: operand.entry.slice(0, -1) } : operand;
}

function valueOf(operand: Operand): Decimal {
  return 'value' in operand ? operand.value : new Decimal(operand.entry);
}

function formatOperand(operand: Operand): string {
  return 'value' in operand ? formatResult(operand.value) : formatEntry(operand.entry);
}

function expressionText(terms: readonly Operand[], operators: readonly Operator[]): string {
  return terms
    .flatMap((term, i) => (i < operators.length ? [formatOperand(term), OPERATOR_SYMBOL[operators[i]]] : [formatOperand(term)]))
    .join(' ');
}
