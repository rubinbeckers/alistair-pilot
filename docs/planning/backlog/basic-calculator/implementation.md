# Basic calculator: implementation plan

**Goal:** A one-screen calculator web app in Svelte. Its logic is a pure,
unit-tested TypeScript core (formatting, evaluation, a press-and-view state
machine), driven by an on-screen keypad and the keyboard, and styled
entirely from the design system.

**Demonstration:** Run `npm run dev` and open the URL it prints. On the
laptop, type `2+3*4=` and see `14`, then `Escape`. Tap `0.1 + 0.2 =` and see
`0.3`. Try `200 − 10 % =` (180), `8 ÷ 0 =` (the message, then a digit to
recover), delete, `±` and operator replacement. In the browser's device
toolbar, check a 360 × 640 phone in portrait and a 640 × 360 phone in
landscape, where the display sits beside the keypad. Switch the system to
dark mode. `npm run test:acceptance` shows every scenario passing in
Chromium and WebKit.

## Constraints

- Runtime and tools (draft:toolchain-svelte-vite): Node.js 24 LTS, npm, TypeScript, Svelte 5 (runes), Vite, Vitest, ESLint with `eslint-plugin-svelte`, `svelte-check`.
- npm scripts, matching the Config block: `dev`, `build`, `lint`, `typecheck`, `test` (Vitest, unit only, `src/**/*.test.ts`), `test:acceptance` (Playwright).
- Acceptance tests (draft:acceptance-tests-playwright): Playwright Test in `tests/acceptance/`, Chromium and WebKit projects, JUnit report at `test-results/acceptance.xml`. The web server is Vite on `ALISTAIR_PORT` with `strictPort: true`, and `reuseExistingServer` is `false`. `npm run dev` also uses `ALISTAIR_PORT` when set, and 5173 otherwise.
- Arithmetic (draft:decimal-arithmetic): `decimal.js-light`, at a working precision of 20 significant digits, with results rounded half up to 12 significant digits for display. Calculator logic never does arithmetic on plain numbers for user-visible values.
- Font (draft:self-hosted-font): `@fontsource/space-grotesk`, weights 500 and 700, Latin subset only. No request to any third-party host.
- Styles: the app imports `docs/permanent/design/design.css` as its only source of tokens and component classes. A missing value becomes a token there first.
- Number entry: at most 15 digits per number ([S23]). `.` first shows `0.` ([S24]). Leading zeros are dropped ([S25]).
- Display format: thousands separator `,`, decimal point `.`, minus sign `−` (U+2212), as in `1,284.5`, `−42` and `0.333333333333`. There are no trailing zeros in results ([S28]). Scientific notation is used when the rounded result has more than 15 digits before the point, or is non-zero and smaller in absolute value than 0.000001, as in `1.23456789e+20` and `1e-7`. `0.000001` itself stays plain ([S29]).
- Expression line: numbers in display format, operators `+ − × ÷`, single spaces between tokens, and ` =` appended after a result, as in `1,250 + 34.5 =`.
- Error copy: `Can't divide by zero`.
- Spoken key names: `divide`, `multiply`, `minus`, `plus`, `equals`, `plus or minus`, `percent`, `delete`, `clear`. Digits and the decimal point keep their visible labels as names.
- Keyboard map ([S12]): `0`–`9` are digits, `.` and `,` are the decimal point, `+ - * /` are the operators, `%` is percent, `Enter` and `=` are equals, `Escape` is clear and `Backspace` is delete. Sign change has no key ([S21]).
- Keypad order, as rows: `AC ⌫ % ÷`, `7 8 9 ×`, `4 5 6 −`, `1 2 3 +`, `± 0 . =`. Landscape layout applies when `(orientation: landscape) and (max-height: 520px)`.
- Test ids and states: as in `design.md`'s `### calculator` section after setup (`calculator.display`, `calculator.expression`, `calculator.result`, `calculator.key.{name}`, `calculator.announcer`, `aria-pressed` on operators, and `data-pressed="true"` for 150 ms on a keyboard press).

## Design

### Ownership

| Module | Owns | May use |
|---|---|---|
| `src/lib/calc/keys.ts` | The `CalcKey` and `Operator` vocabulary, and the key names used in test ids | none |
| `src/lib/calc/number.ts` | Decimal configuration and precision constants, the 15-digit limit, and every display formatting rule (separators, `−`, rounding, scientific notation, entry and expression text) | `decimal.js-light`, `keys.ts` |
| `src/lib/calc/evaluate.ts` | Order of operations, and division by zero as an error | `number.ts`, `keys.ts` |
| `src/lib/calc/state.ts` | Every input rule (entry, operators, equals, continuing, incomplete input, error lockout, delete, clear, sign, percent), and what the user sees (`view`) | `evaluate.ts`, `number.ts`, `keys.ts` |
| `src/lib/keyboard.ts` | The keyboard-to-key map | `keys.ts` |
| `src/lib/components/Key.svelte`, `Display.svelte`, `Calculator.svelte` | Markup, test ids, accessible names, live region, layout, the keyboard listener and the pressed flash | `src/lib/calc/*`, `keyboard.ts` |
| `src/App.svelte`, `src/main.ts`, `index.html` | The app shell, the design.css and font imports, and mounting | components |

Dependencies point down the table. Nothing under `src/lib/calc/` imports Svelte or touches the DOM.

### Interfaces

```ts
// keys.ts
export type Digit = '0'|'1'|'2'|'3'|'4'|'5'|'6'|'7'|'8'|'9';
export type Operator = 'plus' | 'minus' | 'multiply' | 'divide';
export type CalcKey = Digit | 'decimal' | Operator | 'equals' | 'percent' | 'sign' | 'delete' | 'clear';
export const OPERATOR_SYMBOL: Record<Operator, '+' | '−' | '×' | '÷'>;
export const KEY_NAME: Record<CalcKey, string>;   // spoken names, e.g. sign → 'plus or minus', '7' → '7', decimal → '.'

// number.ts
export { Decimal } from 'decimal.js-light';      // configured: precision 20, ROUND_HALF_UP
export const MAX_ENTRY_DIGITS = 15;
export const DISPLAY_DIGITS = 12;
export function formatResult(value: Decimal): string;    // '1,284.5', '−42', '0.333333333333', '1.23456789e+20', '1e-7'
export function formatEntry(entry: string): string;      // entry is raw text such as '-1250.50' or '0.'; gives '−1,250.50', '0.'

// evaluate.ts
export class DivisionByZeroError extends Error {}
export function evaluate(numbers: Decimal[], operators: Operator[]): Decimal;  // numbers.length === operators.length + 1; throws DivisionByZeroError

// state.ts
export interface CalcState { /* opaque to callers: read it only through view() */ }
export interface CalcView {
  expression: string;               // '' when nothing has been entered
  display: string;                  // number, entry or the error copy
  selectedOperator: Operator | null;
  isError: boolean;
  announcement: string | null;      // set only by the press that produced a result or the error
}
export function initialState(): CalcState;
export function press(state: CalcState, key: CalcKey): CalcState;   // pure, never throws
export function view(state: CalcState): CalcView;

// keyboard.ts
export function keyFromKeyboard(event: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey'>): CalcKey | null;  // null with a modifier held
```

Percent is resolved when `%` is pressed: the entry is replaced with its
computed value, using `evaluate` on everything before the last operator when
that operator is `plus` or `minus`. The expression line then shows the
computed value, as in `200 − 20`.

### Review focus

- Pressing `Enter` while an on-screen key has focus must count once, not twice (the key's click plus the keyboard equals). Task 7 pins it by calling `preventDefault` on handled keys.
- Typing a digit right after `%` starts a new number in place of the percentage, as after a result. `±`, `%` and delete on the error message are ignored ([S22]). Task 5 pins both.
- Continuing from a long result (`1.23456789e+20`, then `÷ 1000000000000 =`) uses the full-precision value, not the rounded display text, and gives `123,456,789`. Task 4 pins it.
- Fast double taps on a phone must not zoom the page. Keys use `touch-action: manipulation`, added to the `.key` rule in design.css. Task 6 pins it with a component test that the keys carry the `key` class, plus a check in review that the rule is in design.css.
- A key held down on the keyboard (auto-repeat) types repeatedly, like a text field, and each repeat restarts the 150 ms pressed flash. Task 7 pins it.

## Tasks

### Task 1: Toolchain and app shell

- **Scenarios:** none
- **Files:** `package.json` (scripts and dependencies): create; `package-lock.json`: create; `vite.config.ts`, `svelte.config.js`, `tsconfig.json`, `eslint.config.js`, `playwright.config.ts`, `index.html`: create; `src/main.ts`, `src/App.svelte`: create; `.gitignore` (add `node_modules/`, `dist/`, `test-results/`, `playwright-report/`): modify; `src/shell.test.ts`: create
- **Uses / provides:** the npm scripts in Constraints; the `src/` layout from Ownership
- **Tests first:** `shell.test.ts › no third-party hosts`: `index.html`, everything under `src/` and the design.css imported by `main.ts` contain no `http://` or `https://` URL. `shell.test.ts › design tokens come from design.css`: `main.ts` imports `docs/permanent/design/design.css`.
- **Done when:** `npm run lint`, `typecheck`, `test` and `build` pass. `npm run dev` serves a page with an empty Panel in Space Grotesk, loaded from the app itself. `npm run test:acceptance` starts Vite on `ALISTAIR_PORT`, fails fast when that port is busy, runs both browser projects and writes the JUnit report. The tests fail on assertions, not on configuration errors.

### Task 2: Number formatting

- **Scenarios:** `entry.thousands-separators`, `arithmetic.decimals-exact`, `arithmetic.scientific-notation`
- **Files:** `src/lib/calc/keys.ts`: create; `src/lib/calc/number.ts`: create; `src/lib/calc/number.test.ts`: create
- **Uses / provides:** provides `Digit`, `Operator`, `CalcKey`, `OPERATOR_SYMBOL`, `KEY_NAME`, `Decimal`, `MAX_ENTRY_DIGITS`, `DISPLAY_DIGITS`, `formatResult`, `formatEntry`
- **Tests first:**
  - `formatResult`: `1284.5` → `1,284.5`; `-42` → `−42`; `0.1+0.2` computed with Decimal → `0.3`; `1.10×3` → `3.3`; `1÷3` → `0.333333333333`; `2÷3` → `0.666666666667`; `123456789×1000000000000` → `1.23456789e+20`; `1÷10000000` → `1e-7`; `1÷1000000` → `0.000001`; `0` → `0`; `999999999999999` (15 digits) stays plain as `999,999,999,999,999`.
  - `formatEntry`: `1250.5` → `1,250.5`; `0.` → `0.`; `84.60` → `84.60`; `-25` → `−25`; `-0` → `−0`; `123456789012345` → `123,456,789,012,345`.
  - `KEY_NAME` covers every `CalcKey`, and its values match the spoken names in Constraints.
- **Done when:** all formatting tests pass, and `number.ts` is the only module that turns a value into display text.

### Task 3: Evaluation with order of operations

- **Scenarios:** `arithmetic.basic-operations`, `arithmetic.multiplication-before-addition`, `arithmetic.same-rank-left-to-right`, `arithmetic.long-mixed-calculation`, `arithmetic.divide-by-zero-message`
- **Files:** `src/lib/calc/evaluate.ts`: create; `src/lib/calc/evaluate.test.ts`: create
- **Uses / provides:** uses `Decimal`, `Operator`; provides `evaluate`, `DivisionByZeroError`
- **Tests first:** `[2,3,4]`, `[plus,multiply]` → 14; `[10,4,3]`, `[minus,minus]` → 3; `[100,10,2]`, `[divide,divide]` → 5; `[8,6,3,2,1.5]`, `[plus,divide,minus,multiply]` → 7; `[84.60,3]`, `[divide]` → 28.2; a single number returns itself; `[8,0]`, `[divide]` throws `DivisionByZeroError`; `[1,0,5]`, `[plus,divide]` throws too; `[0,5]`, `[divide]` → 0.
- **Done when:** the tests pass, and `evaluate` is pure, with no formatting.

### Task 4: Calculator state: entry, operators and results

- **Scenarios:** `entry.thousands-separators`, `entry.leading-zeros-dropped`, `entry.decimal-point-first`, `entry.second-decimal-point-ignored`, `entry.sixteenth-digit-ignored`, `arithmetic.expression-while-entering`, `arithmetic.expression-after-result`, `arithmetic.waiting-operator-selected`, `arithmetic.operator-deselected-on-next-number`, `arithmetic.divide-by-zero-message`, `arithmetic.digit-after-error-starts-fresh`, `arithmetic.other-keys-ignored-after-error`, `arithmetic.operator-continues-from-result`, `arithmetic.digit-after-result-starts-fresh`, `arithmetic.operator-first-uses-zero`, `arithmetic.trailing-operator-ignored`, `arithmetic.repeated-equals-changes-nothing`
- **Files:** `src/lib/calc/state.ts` (`CalcState`, `CalcView`, `initialState`, `press`, `view` for digits, `decimal`, operators and `equals`): create; `src/lib/calc/state.test.ts`: create
- **Uses / provides:** uses `evaluate`, `DivisionByZeroError`, `formatResult`, `formatEntry`, `MAX_ENTRY_DIGITS`; provides `CalcState`, `CalcView`, `initialState`, `press`, `view`
- **Tests first:** a helper `run(keys: string)` presses a sequence such as `'1250 + 34.5 ='`, mapping `+ − × ÷ = .` to keys. Each scenario's example becomes a test asserting `view().display` and, where the scenario says so, `expression`, `selectedOperator` and `isError`. The values come from `specification.md`: `007` → `7`; `.` → `0.`; `1.5.2` → `1.52`; 16 digits → `123,456,789,012,345`; `1250 + 34.5` → expression `1,250 + 34.5`, display `34.5`; after `=`, expression `1,250 + 34.5 =`, display `1,284.5`; `12 +` gives selected `plus`, then `3` gives `null`; `8 ÷ 0 =` gives the error copy with `isError`; then `5 + 1 =` → `6`; `+` keeps the error; `6 × 7 =` then `+ 8 =` → expression `42 + 8 =`, display `50`; `6 × 7 =` then `5 + 1 =` → `6`; `− 5 =` → `−5`; `5 + =` → `5`; `2 + 3 =` then `=` → unchanged. Also: `announcement` is `1,284.5` right after `=` and `null` after the next digit; the error press announces the copy; continuing from `1.23456789e+20` with `÷ 1000000000000 =` gives `123,456,789`.
- **Done when:** the tests pass, and `press` never throws for any key in any state (a test presses every key after every state reached above).

### Task 5: Calculator state: corrections, sign and percent

- **Scenarios:** `editing.delete-last-digit`, `editing.delete-to-zero`, `editing.delete-after-result-ignored`, `editing.delete-after-operator-ignored`, `editing.operator-replaced`, `editing.clear-resets`, `editing.clear-after-error`, `editing.sign-of-entry`, `editing.sign-of-result`, `editing.sign-before-digits`, `editing.negative-number-in-calculation`, `percent.add-or-subtract`, `percent.of-preceding-calculation`, `percent.divides-by-hundred`
- **Files:** `src/lib/calc/state.ts` (`press` for `delete`, `clear`, `sign` and `percent`, and operator replacement): modify; `src/lib/calc/state.test.ts`: modify
- **Uses / provides:** uses `evaluate`, `Decimal`; extends `press`
- **Tests first:** `123` delete → `12`; `7` delete → `0`; `2 + 3 =` delete → `5`; `12 +` delete → expression `12 +`, selected `plus`; `2 + × 3 =` → expression `2 × 3 =`, display `6`; `1250 + 34.5` clear → display `0`, expression `''`; error then clear → `0`; `25 ±` → `−25`; `6 × 7 = ±` → `−42`; `10 × ±` → `−0`; `10 × ± 4 =` → `−40`; `-5` delete → `−0`, then delete → `0` (the minus sign is the last character removed); `200 − 10 % =` → `180`; `50 + 10 % =` → `55`; `20 × 3 + 10 % =` → `66`; `50 × 10 % =` → `5`; `25 %` → `0.25`. Review focus: `50 + 10 %` then `7` → display `7`; `±`, `%` and delete on the error message leave it unchanged.
- **Done when:** the tests pass, along with all of Task 4's.

### Task 6: Calculator screen

- **Scenarios:** every scenario above through the on-screen keys, plus `layout.no-scrolling`, `accessibility.result-announced` and `accessibility.key-names`
- **Files:** `src/lib/components/Key.svelte`, `src/lib/components/Display.svelte`, `src/lib/components/Calculator.svelte`: create; `src/App.svelte`: modify; `docs/permanent/design/design.css` (`touch-action: manipulation` on `.key`): modify
- **Uses / provides:** uses `initialState`, `press`, `view`, `KEY_NAME`, `CalcKey`; provides `Calculator` (no props)
- **Tests first:** `Calculator.test.ts`, with `@testing-library/svelte` in jsdom, which is added as a dev dependency:
  - all 20 keys render in keypad order, with `data-testid="calculator.key.{name}"` and accessible names from `KEY_NAME`;
  - clicking `2 + 3 × 4 =` shows `14` in `calculator.result` and `2 + 3 × 4 =` in `calculator.expression`;
  - after `12 +`, the plus key has `aria-pressed="true"` and the others `false`;
  - `calculator.announcer` has `role="status"` and holds `42` after `6 × 7 =`;
  - the error state renders the Display's error variant.
- **Done when:** the component tests pass. The screen matches the specimen (5 × 4 keypad, display on top, side by side in landscape), using only design.css classes and tokens. Every acceptance test except the four `keyboard.*` ones passes in both browsers.

### Task 7: Keyboard input

- **Scenarios:** `keyboard.type-calculation`, `keyboard.escape-clears`, `keyboard.backspace-deletes`, `keyboard.key-shows-pressed`
- **Files:** `src/lib/keyboard.ts`: create; `src/lib/keyboard.test.ts`: create; `src/lib/components/Calculator.svelte` (window keydown listener and pressed flash): modify; `src/lib/components/Calculator.test.ts`: modify
- **Uses / provides:** uses `CalcKey`, `press`; provides `keyFromKeyboard`
- **Tests first:**
  - `keyFromKeyboard`: each mapping in Constraints; `,` → `decimal`; `x`, `s` and `F9` → `null`; `7` with `ctrlKey` → `null`.
  - Component: typing `2+3*4=` shows `14`; `Escape` clears; `Backspace` deletes; typing `7` sets `data-pressed="true"` on `calculator.key.7` and removes it after 150 ms (fake timers); `Enter` with the `5` key focused presses equals once and doesn't type another 5.
- **Done when:** the unit and component tests pass, and every acceptance test passes in both browsers.
