// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/svelte';
import { tick } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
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

describe('Calculator keyboard', () => {
  const type = async (text: string) => {
    for (const ch of text) await fireEvent.keyDown(window, { key: ch });
  };
  const result = () => screen.getByTestId('calculator.result');

  it('types a calculation with order of operations', async () => {
    render(Calculator);
    await type('2+3*4=');
    expect(result().textContent).toBe('14');
  });

  it('clears on Escape', async () => {
    render(Calculator);
    await type('12+3');
    await fireEvent.keyDown(window, { key: 'Escape' });
    expect(result().textContent).toBe('0');
  });

  it('deletes on Backspace', async () => {
    render(Calculator);
    await type('123');
    await fireEvent.keyDown(window, { key: 'Backspace' });
    expect(result().textContent).toBe('12');
  });

  it('ignores keys with a modifier held', async () => {
    render(Calculator);
    await fireEvent.keyDown(window, { key: '7', ctrlKey: true });
    expect(result().textContent).toBe('0');
  });

  it('shows the key pressed for 150 ms, restarting on each repeat', async () => {
    vi.useFakeTimers();
    try {
      render(Calculator);
      await fireEvent.keyDown(window, { key: '7' });
      expect(key('7').dataset.pressed).toBe('true');
      await vi.advanceTimersByTimeAsync(100);
      await fireEvent.keyDown(window, { key: '7', repeat: true });
      await vi.advanceTimersByTimeAsync(100);
      expect(key('7').dataset.pressed).toBe('true');
      await vi.advanceTimersByTimeAsync(50);
      expect(key('7').dataset.pressed).toBeUndefined();
      expect(result().textContent).toBe('77');
    } finally {
      vi.useRealTimers();
    }
  });

  it('presses equals once, without a second 5, when Enter is typed on the focused 5 key', async () => {
    render(Calculator);
    await type('2+3');
    key('5').focus();
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    key('5').dispatchEvent(event);
    await tick();
    expect(event.defaultPrevented).toBe(true);
    expect(result().textContent).toBe('5');
    expect(screen.getByTestId('calculator.expression').textContent).toBe('2 + 3 =');
  });
});
