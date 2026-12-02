// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { KEY_NAME, type CalcKey } from '../calc/keys';
import Calculator from './Calculator.svelte';

const KEYPAD_ORDER: CalcKey[] = [
  'clear', 'delete', 'percent', 'divide',
  '7', '8', '9', 'multiply',
  '4', '5', '6', 'minus',
  '1', '2', '3', 'plus',
  'sign', '0', 'decimal', 'equals',
];

const SYMBOL_KEY: Record<string, CalcKey> = {
  '+': 'plus', '−': 'minus', '×': 'multiply', '÷': 'divide', '=': 'equals', '.': 'decimal',
};

const key = (name: CalcKey) => screen.getByTestId(`calculator.key.${name}`);

async function click(sequence: string) {
  for (const ch of sequence.replace(/\s+/g, '')) {
    await fireEvent.click(key(SYMBOL_KEY[ch] ?? (ch as CalcKey)));
  }
}

describe('Calculator', () => {
  it('renders all 20 keys in keypad order with their test ids', () => {
    render(Calculator);
    const ids = screen.getAllByRole('button').map((b) => b.dataset.testid);
    expect(ids).toEqual(KEYPAD_ORDER.map((name) => `calculator.key.${name}`));
  });

  it('names every key with its spoken name', () => {
    render(Calculator);
    for (const name of KEYPAD_ORDER) {
      expect(screen.getByRole('button', { name: KEY_NAME[name] })).toBe(key(name));
    }
  });

  it('gives every key the key class', () => {
    render(Calculator);
    for (const name of KEYPAD_ORDER) {
      expect(key(name).classList).toContain('key');
    }
  });

  it('shows the result and the expression after clicking 2 + 3 × 4 =', async () => {
    render(Calculator);
    await click('2 + 3 × 4 =');
    expect(screen.getByTestId('calculator.result').textContent).toBe('14');
    expect(screen.getByTestId('calculator.expression').textContent).toBe('2 + 3 × 4 =');
  });

  it('marks only the waiting operator as pressed after 12 +', async () => {
    render(Calculator);
    await click('12 +');
    expect(key('plus').getAttribute('aria-pressed')).toBe('true');
    for (const op of ['minus', 'multiply', 'divide'] as const) {
      expect(key(op).getAttribute('aria-pressed')).toBe('false');
    }
  });

  it('announces the result in a status region after 6 × 7 =', async () => {
    render(Calculator);
    await click('6 × 7 =');
    const announcer = screen.getByTestId('calculator.announcer');
    expect(announcer.getAttribute('role')).toBe('status');
    expect(announcer.textContent).toBe('42');
  });

  it('renders the error variant of the display after 8 ÷ 0 =', async () => {
    render(Calculator);
    await click('8 ÷ 0 =');
    const display = screen.getByTestId('calculator.display');
    expect(display.classList).toContain('display--error');
    expect(screen.getByTestId('calculator.result').textContent).toBe("Can't divide by zero");
  });
});
