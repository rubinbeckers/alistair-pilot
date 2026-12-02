<script lang="ts">
  import { OPERATOR_SYMBOL, type CalcKey, type Operator } from '../calc/keys';
  import { onDestroy } from 'svelte';
  import { initialState, press, view } from '../calc/state';
  import { keyFromKeyboard } from '../keyboard';
  import Display from './Display.svelte';
  import Key from './Key.svelte';

  // Keypad rows: AC ⌫ % ÷ / 7 8 9 × / 4 5 6 − / 1 2 3 + / ± 0 . =
  const KEYPAD: CalcKey[] = [
    'clear', 'delete', 'percent', 'divide',
    '7', '8', '9', 'multiply',
    '4', '5', '6', 'minus',
    '1', '2', '3', 'plus',
    'sign', '0', 'decimal', 'equals',
  ];

  const LABEL: Partial<Record<CalcKey, string>> = {
    clear: 'AC',
    delete: '⌫',
    percent: '%',
    sign: '±',
    decimal: '.',
    equals: '=',
    ...OPERATOR_SYMBOL,
  };

  const FUNCTION_KEYS: CalcKey[] = ['clear', 'delete', 'percent', 'sign'];

  const isOperator = (key: CalcKey): key is Operator => key in OPERATOR_SYMBOL;

  function variantOf(key: CalcKey) {
    if (isOperator(key)) return 'op';
    if (key === 'equals') return 'eq';
    if (FUNCTION_KEYS.includes(key)) return 'fn';
    return 'digit';
  }

  let calc = $state.raw(initialState());
  const shown = $derived(view(calc));

  function onpress(key: CalcKey) {
    calc = press(calc, key);
  }

  const PRESSED_MS = 150;
  let pressedKey = $state<CalcKey | null>(null);
  let pressedTimer: ReturnType<typeof setTimeout> | undefined;

  function onkeydown(event: KeyboardEvent) {
    const key = keyFromKeyboard(event);
    if (key === null) return;
    // Stops a focused on-screen key from also clicking on Enter.
    event.preventDefault();
    onpress(key);
    pressedKey = key;
    clearTimeout(pressedTimer);
    pressedTimer = setTimeout(() => (pressedKey = null), PRESSED_MS);
  }

  onDestroy(() => clearTimeout(pressedTimer));
</script>

<svelte:window {onkeydown} />

<div class="calculator panel" role="group" aria-label="Calculator">
  <Display expression={shown.expression} result={shown.display} isError={shown.isError} />
  <div class="keypad">
    {#each KEYPAD as key (key)}
      <Key
        {key}
        label={LABEL[key] ?? key}
        variant={variantOf(key)}
        selected={shown.selectedOperator === key}
        pressed={pressedKey === key}
        {onpress}
      />
    {/each}
  </div>
  <div class="visually-hidden" role="status" data-testid="calculator.announcer">{shown.announcement ?? ''}</div>
</div>
