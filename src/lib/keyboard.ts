import { isDigit, type CalcKey } from './calc/keys';

const NAMED: Record<string, CalcKey> = {
  '.': 'decimal',
  ',': 'decimal',
  '+': 'plus',
  '-': 'minus',
  '*': 'multiply',
  '/': 'divide',
  '%': 'percent',
  Enter: 'equals',
  '=': 'equals',
  Escape: 'clear',
  Backspace: 'delete',
};

/** Maps a keyboard event to a calculator key, or null when it is not one (or a modifier is held). */
export function keyFromKeyboard(
  event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>,
): CalcKey | null {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  if (isDigit(event.key)) return event.key;
  return NAMED[event.key] ?? null;
}
