import { describe, expect, it } from 'vitest';
import { keyFromKeyboard } from './keyboard';
import type { CalcKey } from './calc/keys';

const plain = (key: string, mods: Partial<{ ctrlKey: boolean; metaKey: boolean; altKey: boolean }> = {}) =>
  keyFromKeyboard({ key, ctrlKey: false, metaKey: false, altKey: false, ...mods });

describe('keyFromKeyboard', () => {
  const cases: [string, CalcKey][] = [
    ...'0123456789'.split('').map((d): [string, CalcKey] => [d, d as CalcKey]),
    ['.', 'decimal'], [',', 'decimal'],
    ['+', 'plus'], ['-', 'minus'], ['*', 'multiply'], ['/', 'divide'],
    ['%', 'percent'], ['Enter', 'equals'], ['=', 'equals'],
    ['Escape', 'clear'], ['Backspace', 'delete'],
  ];
  for (const [typed, expected] of cases) {
    it(`maps ${typed} to ${expected}`, () => expect(plain(typed)).toBe(expected));
  }

  it.each(['x', 's', 'F9'])('ignores %s', (k) => expect(plain(k)).toBeNull());

  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)('ignores a digit with %s held', (mod) => {
    expect(plain('7', { [mod]: true })).toBeNull();
  });
});
