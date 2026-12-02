---
item: basic-calculator
---

# Basic calculator

## Problem

Everyday people often need a quick sum on a phone or laptop: splitting a
bill, checking a discount, adding up a receipt. This project has no product
yet, so there's nothing to do that with. It also needs a first real story to
take the Alistair workflow from idea to merged pull request. A small,
complete calculator does both. We'll know it's solved when someone can open
the app, do their sum by tapping or typing, and trust the answer they see.

## Outcomes

- [O1] A user can open the app on a phone or a laptop and work out an everyday sum, such as `84.60 ÷ 3`, getting the correct answer without scrolling or zooming.
- [O2] Mixed calculations follow the order of operations taught at school: `2 + 3 × 4` shows `14`.
- [O3] Mistakes are cheap to fix. The user can delete the last digit, change an operator they pressed by mistake, or start again, without retyping the whole calculation.
- [O4] On a laptop, the whole calculator can be used from the keyboard alone.
- [O5] Results can be trusted. Decimal sums come out as people expect (`0.1 + 0.2` shows `0.3`), and impossible calculations show a plain message instead of a wrong or cryptic value.

## Users

- **Everyday person on a phone**: in a shop, at a restaurant table or on the sofa, tapping out a quick sum one-handed.
- **Everyday person on a laptop**: at a desk, typing numbers from a bill or a screen, keeping their hands on the keyboard.

## Scope

**In scope**

- [S1] Entering numbers with the digit keys `0`–`9` and a decimal point key. The display shows the number being entered, with thousands separators (`1,250.5`).
- [S2] The four operations, addition, subtraction, multiplication and division, and an equals key that shows the result.
- [S3] Calculations of any length that follow the order of operations: multiplication and division before addition and subtraction, and left to right among operations of the same rank (`10 − 4 − 3` gives `3`; `2 + 3 × 4` gives `14`).
- [S4] An expression line above the result shows the calculation entered so far (`1,250 + 34.5`). After equals, it shows the full calculation followed by `=`.
- [S5] The operator just pressed shows as selected until the next number is started.
- [S6] Pressing a different operator straight after an operator replaces it (`2 + ×` becomes `2 ×`).
- [S7] Continuing from a result: after equals, pressing an operator starts a new calculation with the result as its first number. Typing a digit or a decimal point starts a fresh calculation instead.
- [S8] Clear (`AC`) resets the calculator to `0`, with an empty expression line.
- [S9] Sign change (`±`) flips the sign of the number being entered, or of the result just shown. Pressed before any digit of a new number, it starts that number as negative (`−0` until a digit follows).
- [S10] Percent (`%`):
  - After `+` or `−`, it turns the number being entered into that percentage of the value of everything before the operator: `200 − 10%` gives `180`, and `50 + 10%` gives `55`.
  - Anywhere else, it divides the number by 100: `50 × 10%` gives `5`, and `25%` on its own gives `0.25`.
- [S11] A backspace key deletes the last digit, decimal point or minus sign of the number being entered. When nothing is left, the number shows `0`.
- [S12] Keyboard input on a laptop:
  - Digits type digits, and both `.` and `,` type the decimal point.
  - `+`, `-`, `*` and `/` choose the operations.
  - `%` is percent.
  - `Enter` and `=` give the result.
  - `Escape` clears.
  - `Backspace` deletes.

  Each key pressed on the keyboard shows the matching on-screen key as pressed.
- [S13] The calculator fits and works on phone and laptop screens, in portrait and landscape. The display and the whole keypad are visible without scrolling or zooming.
- [S14] Screen-reader users hear each new result or error message, and every key has a spoken name ("divide", "plus or minus", "delete").

**Out of scope**

- [S15] History of past calculations: covered by backlog item `calculation-history`.
- [S16] Memory keys, parentheses, scientific functions and unit or currency conversion.
- [S17] Copy and paste of numbers.
- [S18] Remembering an unfinished calculation after the page is closed or reloaded.
- [S19] Languages other than English, and number formats other than `1,234.5`.
- [S20] Installing the app or using it offline.
- [S21] A keyboard shortcut for sign change (`±`), which is tapped or clicked only.

**Edge cases**

- [S22] Dividing by zero shows `Can't divide by zero` instead of a result. The next digit or decimal point starts a fresh calculation; every other key except clear is ignored until then.
- [S23] A number is at most 15 digits long. Further digits are ignored, and the display doesn't change.
- [S24] A second decimal point in the same number is ignored. A decimal point typed first shows as `0.`.
- [S25] Leading zeros are dropped: typing `0`, `0`, `7` shows `7`.
- [S26] Pressing an operator before any number uses `0` as the first number.
- [S27] Pressing equals after a trailing operator ignores that operator (`5 +` then `=` gives `5`). Pressing equals again after a result changes nothing.
- [S28] Results are correct to at least 12 significant digits, with no rounding artefacts (`0.1 + 0.2` gives `0.3`, `1 ÷ 3` gives `0.333333333333`). Trailing zeros after the decimal point are not shown.
- [S29] A result too long to show in full (more than 15 digits before the decimal point, or smaller than 0.000001) is shown in scientific notation, such as `1.23456789e+20`.
- [S30] Backspace after a result, or after an operator, changes nothing.

**Constraints**

- [S31] The app is free to use, with no account, no ads, and nothing about the user collected or sent anywhere.
- [S32] Every screen follows the design system in `docs/permanent/design/design.md`: the Poster look, the listed components, and its accessibility minimum (WCAG 2.2 AA).

## Assumptions

- English text and the `1,234.5` number format are acceptable to the first users, including Dutch- and French-speaking users in Belgium who expect `1.234,5`. Accepting `,` as a decimal key on the keyboard covers their typing habit.
- Twelve significant digits are precise enough for everyday sums.
- Users expect the iPhone-style meaning of percent described in [S10].

## Context

This is the project's first story and its pilot of the Alistair workflow,
from idea to merged pull request. The repository has a design system
(`docs/permanent/design/`, with the calculator keypad, display and error
state shown in `specimen.html`) and no app code yet. Calculation history was
split out into its own backlog item, `calculation-history`, which depends on
this one. The backlog item's text is in [references/item.md](references/item.md).

## Questions for later gates

- **Gate 3:** the stack for a small single-page web app, and how it is served and built. This is the project's first toolchain decision, together with CI and the acceptance-test driver.
- **Gate 3:** how numbers are calculated so that [S28] holds, whether with decimal arithmetic or with rounding of ordinary numbers.
- **Gate 3:** how the Space Grotesk font is served, whether self-hosted or from Google Fonts. Self-hosting fits [S31], because nothing about the user would be sent anywhere.
