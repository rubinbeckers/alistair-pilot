# Review brief: Basic calculator

**Backlog item:** basic-calculator · **Story:** basic-calculator

**How to exercise it:** Run `npm run dev` and open the URL it prints. On the laptop, type `2+3*4=` and see `14`, then `Escape`. Tap `0.1 + 0.2 =` and see `0.3`. Try `200 − 10 % =` (180), `8 ÷ 0 =` (the message, then a digit to recover), delete, `±` and operator replacement. In the browser's device toolbar, check a 360 × 640 phone in portrait and a 640 × 360 phone in landscape, where the display sits beside the keypad. Switch the system to dark mode. `npm run test:acceptance` shows every scenario passing in Chromium and WebKit.

## Outcomes to check

- [ ] [O1] A user can open the app on a phone or a laptop and work out an everyday sum, such as `84.60 ÷ 3`, getting the correct answer without scrolling or zooming.
- [ ] [O2] Mixed calculations follow the order of operations taught at school: `2 + 3 × 4` shows `14`.
- [ ] [O3] Mistakes are cheap to fix. The user can delete the last digit, change an operator they pressed by mistake, or start again, without retyping the whole calculation.
- [ ] [O4] On a laptop, the whole calculator can be used from the keyboard alone.
- [ ] [O5] Results can be trusted. Decimal sums come out as people expect (`0.1 + 0.2` shows `0.3`), and impossible calculations show a plain message instead of a wrong or cryptic value.

## Scenarios (44)

**Rule:** Digits and a single decimal point build the number being entered, shown with thousands separators and without leading zeros

- [ ] `entry.thousands-separators`: A long number is shown with thousands separators
  ```gherkin
  Given a fresh calculator
  When the user enters "1250.5"
  Then the display shows "1,250.5"
  ```
- [ ] `entry.leading-zeros-dropped`: Leading zeros are dropped
  ```gherkin
  Given a fresh calculator
  When the user enters "007"
  Then the display shows "7"
  ```
- [ ] `entry.decimal-point-first`: A decimal point typed first starts the number at zero
  ```gherkin
  Given a fresh calculator
  When the user enters "."
  Then the display shows "0."
  ```
- [ ] `entry.second-decimal-point-ignored`: A second decimal point in the same number is ignored
  ```gherkin
  Given a fresh calculator
  When the user enters "1.5.2"
  Then the display shows "1.52"
  ```

**Rule:** A number holds at most 15 digits

- [ ] `entry.sixteenth-digit-ignored`: Digits beyond the fifteenth are ignored
  ```gherkin
  Given a fresh calculator
  When the user enters "1234567890123456"
  Then the display shows "123,456,789,012,345"
  ```

**Rule:** Addition, subtraction, multiplication and division give their result when the user asks for it

- [ ] `arithmetic.basic-operations`: Each operation gives its result
  ```gherkin
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"
  Examples:
  | calculation     | result  |
  | 1250 + 34.5 =   | 1,284.5 |
  | 100 − 37 =      | 63      |
  | 12 × 7 =        | 84      |
  | 84.60 ÷ 3 =     | 28.2    |
  ```

**Rule:** Multiplication and division come before addition and subtraction, and operations of the same rank work left to right

- [ ] `arithmetic.multiplication-before-addition`: Multiplication is done before addition
  ```gherkin
  Given a fresh calculator
  When the user enters "2 + 3 × 4 ="
  Then the display shows "14"
  ```
- [ ] `arithmetic.same-rank-left-to-right`: Operations of the same rank work left to right
  ```gherkin
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"
  Examples:
  | calculation      | result |
  | 10 − 4 − 3 =     | 3      |
  | 100 ÷ 10 ÷ 2 =   | 5      |
  ```
- [ ] `arithmetic.long-mixed-calculation`: A long calculation mixes all four operations in the right order
  ```gherkin
  Given a fresh calculator
  When the user enters "8 + 6 ÷ 3 − 2 × 1.5 ="
  Then the display shows "7"
  ```

**Rule:** The expression line shows the calculation entered so far, and the operator waiting for its next number shows as selected

- [ ] `arithmetic.expression-while-entering`: The expression line shows the calculation while it is entered
  ```gherkin
  Given a fresh calculator
  When the user enters "1250 + 34.5"
  Then the expression line shows "1,250 + 34.5"
  And the display shows "34.5"
  ```
- [ ] `arithmetic.expression-after-result`: After the result, the expression line shows the whole calculation
  ```gherkin
  Given a fresh calculator
  When the user enters "1250 + 34.5 ="
  Then the expression line shows "1,250 + 34.5 ="
  And the display shows "1,284.5"
  ```
- [ ] `arithmetic.waiting-operator-selected`: The operator waiting for its next number shows as selected
  ```gherkin
  Given a fresh calculator
  When the user enters "12 +"
  Then the plus operator shows as selected
  ```
- [ ] `arithmetic.operator-deselected-on-next-number`: The selected operator clears once the next number starts
  ```gherkin
  Given the user has entered "12 +"
  When the user enters "3"
  Then no operator shows as selected
  ```

**Rule:** Results are correct to 12 significant digits, without rounding artefacts or trailing zeros

- [ ] `arithmetic.decimals-exact`: Decimal results show without rounding artefacts
  ```gherkin
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"
  Examples:
  | calculation   | result         |
  | 0.1 + 0.2 =   | 0.3            |
  | 1.10 × 3 =    | 3.3            |
  | 1 ÷ 3 =       | 0.333333333333 |
  | 2 ÷ 3 =       | 0.666666666667 |
  ```

**Rule:** A result too long or too small to show in full is shown in scientific notation

- [ ] `arithmetic.scientific-notation`: Results beyond the plain range use scientific notation
  ```gherkin
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"
  Examples:
  | calculation                 | result         |
  | 123456789 × 1000000000000 = | 1.23456789e+20 |
  | 1 ÷ 10000000 =              | 1e-7           |
  | 1 ÷ 1000000 =               | 0.000001       |
  ```

**Rule:** Dividing by zero shows a plain message instead of a result, until the user starts again

- [ ] `arithmetic.divide-by-zero-message`: Dividing by zero shows a plain message
  ```gherkin
  Given a fresh calculator
  When the user enters "8 ÷ 0 ="
  Then the display shows "Can't divide by zero"
  ```
- [ ] `arithmetic.digit-after-error-starts-fresh`: A digit after the message starts a fresh calculation
  ```gherkin
  Given the user has entered "8 ÷ 0 ="
  When the user enters "5 + 1 ="
  Then the display shows "6"
  ```
- [ ] `arithmetic.other-keys-ignored-after-error`: Operators are ignored while the message shows
  ```gherkin
  Given the user has entered "8 ÷ 0 ="
  When the user enters "+"
  Then the display shows "Can't divide by zero"
  ```

**Rule:** After a result, an operator continues from it and a digit starts a fresh calculation

- [ ] `arithmetic.operator-continues-from-result`: An operator after a result continues from it
  ```gherkin
  Given the user has entered "6 × 7 ="
  When the user enters "+ 8 ="
  Then the expression line shows "42 + 8 ="
  And the display shows "50"
  ```
- [ ] `arithmetic.digit-after-result-starts-fresh`: A digit after a result starts a fresh calculation
  ```gherkin
  Given the user has entered "6 × 7 ="
  When the user enters "5 + 1 ="
  Then the display shows "6"
  ```

**Rule:** Missing or trailing parts of a calculation are filled in or ignored rather than causing an error

- [ ] `arithmetic.operator-first-uses-zero`: An operator before any number uses zero as the first number
  ```gherkin
  Given a fresh calculator
  When the user enters "− 5 ="
  Then the display shows "−5"
  ```
- [ ] `arithmetic.trailing-operator-ignored`: Asking for the result after a trailing operator ignores the operator
  ```gherkin
  Given a fresh calculator
  When the user enters "5 + ="
  Then the display shows "5"
  ```
- [ ] `arithmetic.repeated-equals-changes-nothing`: Asking for the result again changes nothing
  ```gherkin
  Given the user has entered "2 + 3 ="
  When the user enters "="
  Then the expression line shows "2 + 3 ="
  And the display shows "5"
  ```

**Rule:** Delete removes the last character of the number being entered, and does nothing to a result or an operator

- [ ] `editing.delete-last-digit`: Delete removes the last digit
  ```gherkin
  Given the user has entered "123"
  When the user deletes
  Then the display shows "12"
  ```
- [ ] `editing.delete-to-zero`: Deleting the only digit leaves zero
  ```gherkin
  Given the user has entered "7"
  When the user deletes
  Then the display shows "0"
  ```
- [ ] `editing.delete-after-result-ignored`: Delete does nothing to a result
  ```gherkin
  Given the user has entered "2 + 3 ="
  When the user deletes
  Then the display shows "5"
  ```
- [ ] `editing.delete-after-operator-ignored`: Delete does nothing straight after an operator
  ```gherkin
  Given the user has entered "12 +"
  When the user deletes
  Then the expression line shows "12 +"
  And the plus operator shows as selected
  ```

**Rule:** An operator pressed straight after another replaces it

- [ ] `editing.operator-replaced`: A second operator replaces the first
  ```gherkin
  Given a fresh calculator
  When the user enters "2 + × 3 ="
  Then the expression line shows "2 × 3 ="
  And the display shows "6"
  ```

**Rule:** Clear always returns the calculator to a fresh start

- [ ] `editing.clear-resets`: Clear returns to a fresh start in the middle of a calculation
  ```gherkin
  Given the user has entered "1250 + 34.5"
  When the user clears
  Then the display shows "0"
  And the expression line is empty
  ```
- [ ] `editing.clear-after-error`: Clear removes the division-by-zero message
  ```gherkin
  Given the user has entered "8 ÷ 0 ="
  When the user clears
  Then the display shows "0"
  ```

**Rule:** Changing the sign flips the number being entered or the result just shown

- [ ] `editing.sign-of-entry`: Changing the sign flips the number being entered
  ```gherkin
  Given the user has entered "25"
  When the user changes the sign
  Then the display shows "−25"
  ```
- [ ] `editing.sign-of-result`: Changing the sign flips the result just shown
  ```gherkin
  Given the user has entered "6 × 7 ="
  When the user changes the sign
  Then the display shows "−42"
  ```
- [ ] `editing.sign-before-digits`: Changing the sign before typing a number starts it as negative
  ```gherkin
  Given the user has entered "10 ×"
  When the user changes the sign
  Then the display shows "−0"
  ```
- [ ] `editing.negative-number-in-calculation`: A number started as negative counts as negative in the calculation
  ```gherkin
  Given a fresh calculator
  When the user enters "10 × ± 4 ="
  Then the display shows "−40"
  ```

**Rule:** After plus or minus, a percentage is taken of the value of everything before that operator

- [ ] `percent.add-or-subtract`: Adding or subtracting a percentage works on the value before it
  ```gherkin
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"
  Examples:
  | calculation     | result |
  | 200 − 10 % =    | 180    |
  | 50 + 10 % =     | 55     |
  ```
- [ ] `percent.of-preceding-calculation`: The percentage is of the whole calculation before the operator
  ```gherkin
  Given a fresh calculator
  When the user enters "20 × 3 + 10 % ="
  Then the display shows "66"
  ```

**Rule:** Anywhere else, a percentage is the number divided by 100

- [ ] `percent.divides-by-hundred`: A percentage elsewhere divides the number by 100
  ```gherkin
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"
  Examples:
  | calculation  | result |
  | 50 × 10 % =  | 5      |
  | 25 %         | 0.25   |
  ```

**Rule:** Every on-screen key except sign change has a keyboard equivalent that does the same thing and shows that key as pressed

- [ ] `keyboard.type-calculation`: A calculation can be typed on the keyboard
  ```gherkin
  Given a fresh calculator
  When the user types "<typed>" on the keyboard
  Then the display shows "<result>"
  Examples:
  | typed                | result |
  | 84.60/3 Enter        | 28.2   |
  | 2+3*4=               | 14     |
  | 100-37 Enter         | 63     |
  | 1,5*2 Enter          | 3      |
  | 200-10% Enter        | 180    |
  ```
- [ ] `keyboard.escape-clears`: Escape clears the calculator
  ```gherkin
  Given the user has entered "1250 + 34.5"
  When the user presses Escape
  Then the display shows "0"
  And the expression line is empty
  ```
- [ ] `keyboard.backspace-deletes`: Backspace deletes the last digit
  ```gherkin
  Given the user has entered "123"
  When the user presses Backspace
  Then the display shows "12"
  ```
- [ ] `keyboard.key-shows-pressed`: A key typed on the keyboard shows its on-screen key as pressed
  ```gherkin
  Given a fresh calculator
  When the user types "7" on the keyboard
  Then the on-screen 7 key shows as pressed
  ```

**Rule:** The display and the whole keypad fit on phone and laptop screens without scrolling or zooming

- [ ] `layout.no-scrolling`: The calculator fits the screen without scrolling
  ```gherkin
  Given a <screen> screen of <width> by <height>
  When the user opens the calculator
  Then the display and every key are fully visible
  And the page does not scroll
  Examples:
  | screen           | width | height |
  | phone, portrait  | 360   | 640    |
  | phone, landscape | 640   | 360    |
  | laptop           | 1280  | 800    |
  ```

**Rule:** Screen-reader users hear each new result or message, and every key has a spoken name

- [ ] `accessibility.result-announced`: A new result or message is announced
  ```gherkin
  Given a fresh calculator
  When the user enters "<calculation>"
  Then a screen reader announces "<announcement>"
  Examples:
  | calculation | announcement         |
  | 6 × 7 =     | 42                   |
  | 8 ÷ 0 =     | Can't divide by zero |
  ```
- [ ] `accessibility.key-names`: Keys have spoken names
  ```gherkin
  Given a fresh calculator
  Then the <key> key is named "<name>"
  Examples:
  | key    | name           |
  | ÷      | divide         |
  | ×      | multiply       |
  | −      | minus          |
  | +      | plus           |
  | =      | equals         |
  | ±      | plus or minus  |
  | %      | percent        |
  | delete | delete         |
  | clear  | clear          |
  ```

## Breaking changes

None.

## Changelog

- Added: A calculator for quick everyday sums on a phone or laptop, with addition, subtraction, multiplication and division in school order (2 + 3 × 4 = 14).
- Added: Decimal results come out as you'd expect (0.1 + 0.2 = 0.3), very large or tiny results switch to scientific notation, and dividing by zero shows a plain message.
- Added: Clear, delete, plus/minus and percent keys, and a pressed operator can be changed by pressing another one.
- Added: Full keyboard use: digits, + - * /, % , Enter or = for the result, Escape to clear and Backspace to delete; a comma also types the decimal point.
- Added: Fits phone screens in portrait and landscape without scrolling, works in light and dark mode, and announces results to screen readers.

## Decisions

- ADR-0004: Build the web app with TypeScript, Svelte and Vite (new: Accepted)
- ADR-0005: Run acceptance tests with Playwright against the served app (new: Accepted)
- ADR-0006: Calculate in decimal with decimal.js-light (new: Accepted)
- ADR-0007: Self-host the Space Grotesk font (new: Accepted)

## Rulings made during implementation

- - Ruling: committed a stub package.json + lockfile (no deps) and ran setup --no-baseline, approved by the owner — setup's install step can't pass before Task 1 builds the toolchain — cost if wrong: none lasting; Task 1 replaces the stub. Friction recorded in FINDINGS.md at the owner's request (keep adding to it).
- - Ruling: playwright.config.ts throwing when ALISTAIR_PORT is unset stays — Alistair and CI always set it, and failing loudly beats testing a wrong port — cost if wrong: a contributor running bare `npx playwright test` gets an error and must set the variable.
- - Ruling: formatResult keeps integer parts exact up to 15 digits and rounds only the fractional part to reach 12 significant digits; scientific notation uses 12 significant digits — the plan's own example (999,999,999,999,999 stays plain) contradicts strict 12-digit rounding, and [S28] says "at least 12 significant digits" — cost if wrong: results with a large integer part can show up to 15 digits rather than 12.
- - Ruling: the plan's test "[1,0,5], [plus,divide] throws" was wrong (1 + 0 ÷ 5 = 1); the test uses [1,5,0] for a mid-chain division by zero, plus a case that [1,0,5] returns 1 — a planning error, and the intent (division by zero anywhere in a chain throws) is kept — cost if wrong: none.
- - Ruling: CalcState is a discriminated union (input / result / error) rather than an interface — callers only read it through view(), so the plan's contract holds — cost if wrong: none outside state.ts.
- - Ruling: a repeated "=" (or any ignored key) returns the same state, so `announcement` keeps the result — the scenario says repeated equals changes nothing, and an unchanged live region isn't re-read by screen readers — cost if wrong: a screen reader could repeat the result once.
- - Ruling: unspecified displays — "=" on a fresh calculator gives 0 (expression "0 ="); "5 + =" shows expression "5 ="; "− 5 =" shows expression "0 − 5 ="; "." after a result or the error starts "0."; while an operator waits the display shows the last number ("12 +" shows 12) — each follows the nearest rule in the spec ([S26], [S27], [S7], [S22], the specimen) — cost if wrong: copy-level differences the owner may want changed at review.
- - Ruling: ± on a result keeps the expression ("6 × 7 =") while the display shows −42, and announces the new value — matches editing.sign-of-result, which checks only the display — cost if wrong: the expression line no longer matches the result shown; the owner may prefer it cleared.
- - Ruling: pressing % twice applies percent again to the computed value (200 − 10 % % → 10% of 20 of 200…) — no rule was given and repeating the key's normal effect is the least surprising — cost if wrong: an unusual sequence gives an odd number.
- - Ruling: vite.config.ts loads svelteTesting() (outside Task 6's file list) — component tests can't run otherwise; it's inert unless VITEST is set — cost if wrong: none for dev or build.
- - Ruling: the page and calculator layout (.page, .calculator, the landscape side-by-side rule), two width tokens and .visually-hidden moved into design.css, and design.md describes them — the specimen held this layout only in local styles, and the design system says missing values go into design.css first — cost if wrong: design-system additions the owner didn't see at gate 3; visible at review.
- - Ruling: the error Display has no role="alert" — the polite announcer already reads the error, and a second live region would read it twice — cost if wrong: the specimen's error example differs from the app; screen-reader users still hear the message once.
- - Ruling: Key.svelte gains a `pressed` prop (outside Task 7's file list) that sets data-pressed="true" and the existing is-pressed class — the flash has to reach the key element the contract names — cost if wrong: none; a one-prop addition.
- - Final: Ruling: specimen.html still loads Space Grotesk from Google Fonts — it's a design document opened locally, not the served app; ADR 0007 governs the app — cost if wrong: opening the specimen contacts Google; easy to self-host later.
- - Final: Ruling: the 15-digit limit counts the leading 0 of a number started with "." (so "." + 14 digits) — the display shows 15 digits either way, which is what [S23] limits — cost if wrong: a user can type one fewer decimal after a leading point.
- - Final: Ruling: the keyboard Delete key and numpad Clear stay unmapped — [S12] lists the keys exhaustively — cost if wrong: some laptop users reach for Delete; easy to add.
- - Final: Ruling: percent straight after an operator ("50 + %") is ignored — [S10] defines percent only on a number being entered — cost if wrong: a pressed key appears to do nothing.
- - Final: Ruling: Space on a focused on-screen key clicks it again — standard button behaviour that keyboard users rely on — cost if wrong: none expected.
- - Final: Ruling: the result font is fitted by Display.svelte setting a numeric --result-chars custom property, with CSS sizing it from the --display-char-width token and 100cqi; short values keep --text-display — a fixed cqi size would shrink even "0" to about 20px; every design value is still a token — cost if wrong: one component-set number feeds the CSS.
- - Final: Ruling: the longest values (signed 15-digit entry, error copy) render at about 19.5px on a 360 × 640 phone — above body text size and on one line, which [S13] requires — cost if wrong: the owner may find them small; a two-line error is the alternative.

## Parked and deferred findings

None.

## What changed

```
 .github/workflows/ci.yml                           |   61 +
 .gitignore                                         |    4 +
 FINDINGS.md                                        |   56 +
 README.md                                          |   35 +
 alistair.config.json                               |   25 +-
 .../architecture/0004-toolchain-svelte-vite.md     |   54 +
 .../0005-acceptance-tests-playwright.md            |   54 +
 .../architecture/0006-decimal-arithmetic.md        |   54 +
 .../architecture/0007-self-hosted-font.md          |   48 +
 docs/permanent/architecture/README.md              |    4 +
 docs/permanent/design/design.css                   |   65 +-
 docs/permanent/design/design.md                    |   26 +-
 docs/permanent/design/specimen.html                |   61 +-
 docs/permanent/functional/accessibility.feature    |   32 +
 docs/permanent/functional/arithmetic.feature       |  162 +
 docs/permanent/functional/editing.feature          |   82 +
 docs/permanent/functional/entry.feature            |   37 +
 docs/permanent/functional/keyboard.feature         |   37 +
 docs/permanent/functional/layout.feature           |   17 +
 docs/permanent/functional/percent.feature          |   35 +
 eslint.config.js                                   |   18 +
 index.html                                         |   12 +
 package-lock.json                                  | 3796 ++++++++++++++++++++
 package.json                                       |   38 +
 playwright.config.ts                               |   28 +
 src/App.svelte                                     |    7 +
 src/lib/calc/evaluate.test.ts                      |   50 +
 src/lib/calc/evaluate.ts                           |   32 +
 src/lib/calc/keys.ts                               |   37 +
 src/lib/calc/number.test.ts                        |  113 +
 src/lib/calc/number.ts                             |   46 +
 src/lib/calc/state.test.ts                         |  369 ++
 src/lib/calc/state.ts                              |  223 ++
 src/lib/components/Calculator.svelte               |   81 +
 src/lib/components/Calculator.test.ts              |  143 +
 src/lib/components/Display.svelte                  |   16 +
 src/lib/components/Key.svelte                      |   30 +
 src/lib/keyboard.test.ts                           |   25 +
 src/lib/keyboard.ts                                |   24 +
 src/main.ts                                        |    7 +
 src/shell.test.ts                                  |   32 +
 src/vite-env.d.ts                                  |    2 +
 svelte.config.js                                   |    5 +
 tests/acceptance/accessibility.spec.ts             |   22 +
 tests/acceptance/arithmetic.spec.ts                |  119 +
 tests/acceptance/editing.spec.ts                   |   59 +
 tests/acceptance/entry.spec.ts                     |   23 +
 tests/acceptance/helpers.ts                        |   34 +
 tests/acceptance/keyboard.spec.ts                  |   32 +
 tests/acceptance/layout.spec.ts                    |   52 +
 tests/acceptance/percent.spec.ts                   |   23 +
 tsconfig.json                                      |   17 +
 vite.config.ts                                     |   18 +
 53 files changed, 6441 insertions(+), 41 deletions(-)
```
