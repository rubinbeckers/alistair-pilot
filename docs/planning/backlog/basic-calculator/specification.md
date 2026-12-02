# Basic calculator: specification

Steps use the calculator's own language. "Enters `2 + 3 × 4 =`" means the
user presses those keys in that order, in any way the product allows. "The
display" is the large number the user reads. "The expression line" is the
smaller line above it, which shows the calculation entered so far.

## Change set

### `docs/permanent/functional/entry.feature`

Feature: Number entry

#### Rules

- **`entry.builds-number`** — Digits and a single decimal point build the number being entered, shown with thousands separators and without leading zeros
- **`entry.length-limit`** — A number holds at most 15 digits

#### Added

**`entry.thousands-separators`** (rule `entry.builds-number`)
```gherkin
Scenario: A long number is shown with thousands separators
  Given a fresh calculator
  When the user enters "1250.5"
  Then the display shows "1,250.5"
```

**`entry.leading-zeros-dropped`** (rule `entry.builds-number`)
```gherkin
Scenario: Leading zeros are dropped
  Given a fresh calculator
  When the user enters "007"
  Then the display shows "7"
```

**`entry.decimal-point-first`** (rule `entry.builds-number`)
```gherkin
Scenario: A decimal point typed first starts the number at zero
  Given a fresh calculator
  When the user enters "."
  Then the display shows "0."
```

**`entry.second-decimal-point-ignored`** (rule `entry.builds-number`)
```gherkin
Scenario: A second decimal point in the same number is ignored
  Given a fresh calculator
  When the user enters "1.5.2"
  Then the display shows "1.52"
```

**`entry.sixteenth-digit-ignored`** (rule `entry.length-limit`)
```gherkin
Scenario: Digits beyond the fifteenth are ignored
  Given a fresh calculator
  When the user enters "1234567890123456"
  Then the display shows "123,456,789,012,345"
```

### `docs/permanent/functional/arithmetic.feature`

Feature: Arithmetic

#### Rules

- **`arithmetic.four-operations`** — Addition, subtraction, multiplication and division give their result when the user asks for it
- **`arithmetic.order-of-operations`** — Multiplication and division come before addition and subtraction, and operations of the same rank work left to right
- **`arithmetic.expression-shown`** — The expression line shows the calculation entered so far, and the operator waiting for its next number shows as selected
- **`arithmetic.exact-results`** — Results are correct to 12 significant digits, without rounding artefacts or trailing zeros
- **`arithmetic.long-results`** — A result too long or too small to show in full is shown in scientific notation
- **`arithmetic.division-by-zero`** — Dividing by zero shows a plain message instead of a result, until the user starts again
- **`arithmetic.continue-from-result`** — After a result, an operator continues from it and a digit starts a fresh calculation
- **`arithmetic.incomplete-input`** — Missing or trailing parts of a calculation are filled in or ignored rather than causing an error

#### Added

**`arithmetic.basic-operations`** (rule `arithmetic.four-operations`)
```gherkin
Scenario Outline: Each operation gives its result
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

**`arithmetic.multiplication-before-addition`** (rule `arithmetic.order-of-operations`)
```gherkin
Scenario: Multiplication is done before addition
  Given a fresh calculator
  When the user enters "2 + 3 × 4 ="
  Then the display shows "14"
```

**`arithmetic.same-rank-left-to-right`** (rule `arithmetic.order-of-operations`)
```gherkin
Scenario Outline: Operations of the same rank work left to right
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"

  Examples:
    | calculation      | result |
    | 10 − 4 − 3 =     | 3      |
    | 100 ÷ 10 ÷ 2 =   | 5      |
```

**`arithmetic.long-mixed-calculation`** (rule `arithmetic.order-of-operations`)
```gherkin
Scenario: A long calculation mixes all four operations in the right order
  Given a fresh calculator
  When the user enters "8 + 6 ÷ 3 − 2 × 1.5 ="
  Then the display shows "7"
```

**`arithmetic.expression-while-entering`** (rule `arithmetic.expression-shown`)
```gherkin
Scenario: The expression line shows the calculation while it is entered
  Given a fresh calculator
  When the user enters "1250 + 34.5"
  Then the expression line shows "1,250 + 34.5"
  And the display shows "34.5"
```

**`arithmetic.expression-after-result`** (rule `arithmetic.expression-shown`)
```gherkin
Scenario: After the result, the expression line shows the whole calculation
  Given a fresh calculator
  When the user enters "1250 + 34.5 ="
  Then the expression line shows "1,250 + 34.5 ="
  And the display shows "1,284.5"
```

**`arithmetic.waiting-operator-selected`** (rule `arithmetic.expression-shown`)
```gherkin
Scenario: The operator waiting for its next number shows as selected
  Given a fresh calculator
  When the user enters "12 +"
  Then the plus operator shows as selected
```

**`arithmetic.operator-deselected-on-next-number`** (rule `arithmetic.expression-shown`)
```gherkin
Scenario: The selected operator clears once the next number starts
  Given the user has entered "12 +"
  When the user enters "3"
  Then no operator shows as selected
```

**`arithmetic.decimals-exact`** (rule `arithmetic.exact-results`)
```gherkin
Scenario Outline: Decimal results show without rounding artefacts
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

**`arithmetic.scientific-notation`** (rule `arithmetic.long-results`)
```gherkin
Scenario Outline: Results beyond the plain range use scientific notation
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"

  Examples:
    | calculation                 | result         |
    | 123456789 × 1000000000000 = | 1.23456789e+20 |
    | 1 ÷ 10000000 =              | 1e-7           |
    | 1 ÷ 1000000 =               | 0.000001       |
```

**`arithmetic.divide-by-zero-message`** (rule `arithmetic.division-by-zero`)
```gherkin
Scenario: Dividing by zero shows a plain message
  Given a fresh calculator
  When the user enters "8 ÷ 0 ="
  Then the display shows "Can't divide by zero"
```

**`arithmetic.digit-after-error-starts-fresh`** (rule `arithmetic.division-by-zero`)
```gherkin
Scenario: A digit after the message starts a fresh calculation
  Given the user has entered "8 ÷ 0 ="
  When the user enters "5 + 1 ="
  Then the display shows "6"
```

**`arithmetic.other-keys-ignored-after-error`** (rule `arithmetic.division-by-zero`)
```gherkin
Scenario: Operators are ignored while the message shows
  Given the user has entered "8 ÷ 0 ="
  When the user enters "+"
  Then the display shows "Can't divide by zero"
```

**`arithmetic.operator-continues-from-result`** (rule `arithmetic.continue-from-result`)
```gherkin
Scenario: An operator after a result continues from it
  Given the user has entered "6 × 7 ="
  When the user enters "+ 8 ="
  Then the expression line shows "42 + 8 ="
  And the display shows "50"
```

**`arithmetic.digit-after-result-starts-fresh`** (rule `arithmetic.continue-from-result`)
```gherkin
Scenario: A digit after a result starts a fresh calculation
  Given the user has entered "6 × 7 ="
  When the user enters "5 + 1 ="
  Then the display shows "6"
```

**`arithmetic.operator-first-uses-zero`** (rule `arithmetic.incomplete-input`)
```gherkin
Scenario: An operator before any number uses zero as the first number
  Given a fresh calculator
  When the user enters "− 5 ="
  Then the display shows "−5"
```

**`arithmetic.trailing-operator-ignored`** (rule `arithmetic.incomplete-input`)
```gherkin
Scenario: Asking for the result after a trailing operator ignores the operator
  Given a fresh calculator
  When the user enters "5 + ="
  Then the display shows "5"
```

**`arithmetic.repeated-equals-changes-nothing`** (rule `arithmetic.incomplete-input`)
```gherkin
Scenario: Asking for the result again changes nothing
  Given the user has entered "2 + 3 ="
  When the user enters "="
  Then the expression line shows "2 + 3 ="
  And the display shows "5"
```

### `docs/permanent/functional/editing.feature`

Feature: Correcting entries

#### Rules

- **`editing.delete-last`** — Delete removes the last character of the number being entered, and does nothing to a result or an operator
- **`editing.replace-operator`** — An operator pressed straight after another replaces it
- **`editing.clear`** — Clear always returns the calculator to a fresh start
- **`editing.change-sign`** — Changing the sign flips the number being entered or the result just shown

#### Added

**`editing.delete-last-digit`** (rule `editing.delete-last`)
```gherkin
Scenario: Delete removes the last digit
  Given the user has entered "123"
  When the user deletes
  Then the display shows "12"
```

**`editing.delete-to-zero`** (rule `editing.delete-last`)
```gherkin
Scenario: Deleting the only digit leaves zero
  Given the user has entered "7"
  When the user deletes
  Then the display shows "0"
```

**`editing.delete-after-result-ignored`** (rule `editing.delete-last`)
```gherkin
Scenario: Delete does nothing to a result
  Given the user has entered "2 + 3 ="
  When the user deletes
  Then the display shows "5"
```

**`editing.delete-after-operator-ignored`** (rule `editing.delete-last`)
```gherkin
Scenario: Delete does nothing straight after an operator
  Given the user has entered "12 +"
  When the user deletes
  Then the expression line shows "12 +"
  And the plus operator shows as selected
```

**`editing.operator-replaced`** (rule `editing.replace-operator`)
```gherkin
Scenario: A second operator replaces the first
  Given a fresh calculator
  When the user enters "2 + × 3 ="
  Then the expression line shows "2 × 3 ="
  And the display shows "6"
```

**`editing.clear-resets`** (rule `editing.clear`)
```gherkin
Scenario: Clear returns to a fresh start in the middle of a calculation
  Given the user has entered "1250 + 34.5"
  When the user clears
  Then the display shows "0"
  And the expression line is empty
```

**`editing.clear-after-error`** (rule `editing.clear`)
```gherkin
Scenario: Clear removes the division-by-zero message
  Given the user has entered "8 ÷ 0 ="
  When the user clears
  Then the display shows "0"
```

**`editing.sign-of-entry`** (rule `editing.change-sign`)
```gherkin
Scenario: Changing the sign flips the number being entered
  Given the user has entered "25"
  When the user changes the sign
  Then the display shows "−25"
```

**`editing.sign-of-result`** (rule `editing.change-sign`)
```gherkin
Scenario: Changing the sign flips the result just shown
  Given the user has entered "6 × 7 ="
  When the user changes the sign
  Then the display shows "−42"
```

**`editing.sign-before-digits`** (rule `editing.change-sign`)
```gherkin
Scenario: Changing the sign before typing a number starts it as negative
  Given the user has entered "10 ×"
  When the user changes the sign
  Then the display shows "−0"
```

**`editing.negative-number-in-calculation`** (rule `editing.change-sign`)
```gherkin
Scenario: A number started as negative counts as negative in the calculation
  Given a fresh calculator
  When the user enters "10 × ± 4 ="
  Then the display shows "−40"
```

### `docs/permanent/functional/percent.feature`

Feature: Percent

#### Rules

- **`percent.of-preceding-value`** — After plus or minus, a percentage is taken of the value of everything before that operator
- **`percent.hundredth`** — Anywhere else, a percentage is the number divided by 100

#### Added

**`percent.add-or-subtract`** (rule `percent.of-preceding-value`)
```gherkin
Scenario Outline: Adding or subtracting a percentage works on the value before it
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"

  Examples:
    | calculation     | result |
    | 200 − 10 % =    | 180    |
    | 50 + 10 % =     | 55     |
```

**`percent.of-preceding-calculation`** (rule `percent.of-preceding-value`)
```gherkin
Scenario: The percentage is of the whole calculation before the operator
  Given a fresh calculator
  When the user enters "20 × 3 + 10 % ="
  Then the display shows "66"
```

**`percent.divides-by-hundred`** (rule `percent.hundredth`)
```gherkin
Scenario Outline: A percentage elsewhere divides the number by 100
  Given a fresh calculator
  When the user enters "<calculation>"
  Then the display shows "<result>"

  Examples:
    | calculation  | result |
    | 50 × 10 % =  | 5      |
    | 25 %         | 0.25   |
```

### `docs/permanent/functional/keyboard.feature`

Feature: Keyboard

#### Rules

- **`keyboard.mirrors-keypad`** — Every on-screen key except sign change has a keyboard equivalent that does the same thing and shows that key as pressed

#### Added

**`keyboard.type-calculation`** (rule `keyboard.mirrors-keypad`)
```gherkin
Scenario Outline: A calculation can be typed on the keyboard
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

**`keyboard.escape-clears`** (rule `keyboard.mirrors-keypad`)
```gherkin
Scenario: Escape clears the calculator
  Given the user has entered "1250 + 34.5"
  When the user presses Escape
  Then the display shows "0"
  And the expression line is empty
```

**`keyboard.backspace-deletes`** (rule `keyboard.mirrors-keypad`)
```gherkin
Scenario: Backspace deletes the last digit
  Given the user has entered "123"
  When the user presses Backspace
  Then the display shows "12"
```

**`keyboard.key-shows-pressed`** (rule `keyboard.mirrors-keypad`)
```gherkin
Scenario: A key typed on the keyboard shows its on-screen key as pressed
  Given a fresh calculator
  When the user types "7" on the keyboard
  Then the on-screen 7 key shows as pressed
```

### `docs/permanent/functional/layout.feature`

Feature: Layout

#### Rules

- **`layout.fits-screen`** — The display and the whole keypad fit on phone and laptop screens without scrolling or zooming

#### Added

**`layout.no-scrolling`** (rule `layout.fits-screen`)
```gherkin
Scenario Outline: The calculator fits the screen without scrolling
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

### `docs/permanent/functional/accessibility.feature`

Feature: Accessibility

#### Rules

- **`accessibility.announced`** — Screen-reader users hear each new result or message, and every key has a spoken name

#### Added

**`accessibility.result-announced`** (rule `accessibility.announced`)
```gherkin
Scenario Outline: A new result or message is announced
  Given a fresh calculator
  When the user enters "<calculation>"
  Then a screen reader announces "<announcement>"

  Examples:
    | calculation | announcement         |
    | 6 × 7 =     | 42                   |
    | 8 ÷ 0 =     | Can't divide by zero |
```

**`accessibility.key-names`** (rule `accessibility.announced`)
```gherkin
Scenario Outline: Keys have spoken names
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

## Questions

None open.

## Traceability

| Statement | Scenarios |
|---|---|
| [O1] | `arithmetic.basic-operations`, `layout.no-scrolling` |
| [O2] | `arithmetic.multiplication-before-addition`, `arithmetic.same-rank-left-to-right`, `arithmetic.long-mixed-calculation` |
| [O3] | `editing.delete-last-digit`, `editing.operator-replaced`, `editing.clear-resets` |
| [O4] | `keyboard.type-calculation`, `keyboard.escape-clears`, `keyboard.backspace-deletes` |
| [O5] | `arithmetic.decimals-exact`, `arithmetic.divide-by-zero-message` |
| [S1] | `entry.thousands-separators` |
| [S2] | `arithmetic.basic-operations` |
| [S3] | `arithmetic.multiplication-before-addition`, `arithmetic.same-rank-left-to-right`, `arithmetic.long-mixed-calculation` |
| [S4] | `arithmetic.expression-while-entering`, `arithmetic.expression-after-result` |
| [S5] | `arithmetic.waiting-operator-selected`, `arithmetic.operator-deselected-on-next-number` |
| [S6] | `editing.operator-replaced` |
| [S7] | `arithmetic.operator-continues-from-result`, `arithmetic.digit-after-result-starts-fresh` |
| [S8] | `editing.clear-resets`, `editing.clear-after-error` |
| [S9] | `editing.sign-of-entry`, `editing.sign-of-result`, `editing.sign-before-digits`, `editing.negative-number-in-calculation` |
| [S10] | `percent.add-or-subtract`, `percent.of-preceding-calculation`, `percent.divides-by-hundred` |
| [S11] | `editing.delete-last-digit`, `editing.delete-to-zero` |
| [S12] | `keyboard.type-calculation`, `keyboard.escape-clears`, `keyboard.backspace-deletes`, `keyboard.key-shows-pressed` |
| [S13] | `layout.no-scrolling` |
| [S14] | `accessibility.result-announced`, `accessibility.key-names` |
| [S22] | `arithmetic.divide-by-zero-message`, `arithmetic.digit-after-error-starts-fresh`, `arithmetic.other-keys-ignored-after-error` |
| [S23] | `entry.sixteenth-digit-ignored` |
| [S24] | `entry.decimal-point-first`, `entry.second-decimal-point-ignored` |
| [S25] | `entry.leading-zeros-dropped` |
| [S26] | `arithmetic.operator-first-uses-zero` |
| [S27] | `arithmetic.trailing-operator-ignored`, `arithmetic.repeated-equals-changes-nothing` |
| [S28] | `arithmetic.decimals-exact` |
| [S29] | `arithmetic.scientific-notation` |
| [S30] | `editing.delete-after-result-ignored`, `editing.delete-after-operator-ignored` |

**Not behaviour**

- [S31] No account, no ads, and nothing collected or sent. This holds for the whole app rather than being one behaviour: there is no sign-in or ad to test, and "nothing is sent" is a constraint for gate 3 and the reviews.
- [S32] The design system and WCAG 2.2 AA apply to every screen, and are checked at the design and story reviews rather than as one scenario. Where they show up as behaviour, they're covered by `layout.no-scrolling` and the `accessibility.*` scenarios.

**Not covered**

- None.

**Not traced to a statement**

- None.
