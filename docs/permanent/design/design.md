# Design system

This file is the design system the whole app is built against. Every story
reads it at gates 1 to 3, and functional documents, scenarios, ADRs,
prototypes and UI work follow it. It is permanent and app-wide.

**UI:** web

**Tokens:** `docs/permanent/design/design.css` is the only source of colours,
fonts, type scale, spacing, radius, shadow and motion: tokens in `:root`
(theme overrides under `:root[…]` selectors), and component classes that use
only `var(--…)`. A value that is missing becomes a token there first.
Pages load the Space Grotesk font (weights 500 and 700) themselves; the
specimen uses Google Fonts, and how the app serves it is a gate-3 decision.

The look is "Poster" in Bewire's colours. It's neo-brutalist, with thick
navy outlines, hard offset shadows, flat colour fills (cyan, red and cool
grey), Space Grotesk, and controls that lift on hover and sink when
pressed. It has light and dark themes, follows the system setting, and can
be overridden with `data-theme` on `<html>`.

## Components

- **Key** — digit, function (clear, delete, sign, percent), operator, equals; default, hover (lift and warmer fill), pressed (sinks flat, also shown briefly when the matching keyboard key is typed), focus, operator selected (aria-pressed="true", inverted), disabled
- **Display** — expression line, result; default, long result (stays on one line and never breaks mid-number: the font shrinks to fit the Display's width, using a container query and `--display-char-width`, with the result's length in `--result-chars`), long expression (one line; keeps its end, the latest input, visible behind a leading ellipsis; the text sits in a `dir="ltr"` span inside the right-to-left line), error (plain-words message replacing the result, on one line)
- **Panel** — outlined container with hard shadow and an optional uppercase title
- **Button** — primary (cyan), secondary, danger (red); default, hover (lift), pressed, focus, disabled, busy (`aria-busy`)
- **TextField** — label, input, hint; default, hover, focus, invalid (error replaces hint), disabled
- **List** — rows with ink rules; filled, row hover (actionable rows), empty, loading (skeleton rows)
- **Notice** — inline status; info, error (with one recovery action)
- **Dialog** — modal with backdrop, title, body, actions; used to confirm destructive actions

## Rules

- The calculator is the page: one centred Panel no wider than 22.5rem, with the Display on top and a 5 × 4 keypad below it (AC ⌫ % ÷ / 7 8 9 × / 4 5 6 − / 1 2 3 + / ± 0 . =). On short, wide screens (landscape, height under 520px), the Display sits to the left of the keypad instead, in a Panel up to 40rem wide. The classes are `.page` (centres it in the viewport) and `.calculator` (the Panel's layout); the widths are `--calculator-width` and `--calculator-width-wide`. Secondary blocks, such as history, stack below the calculator on narrow screens and sit beside it on wide ones.
- Roomy density: keys are square and at least 64px, with --space-3 between them. On short, wide screens they may shrink to 44px (--target-control) and lose their square shape. The keypad never scrolls. Keys use `touch-action: manipulation`, so fast double taps on a phone don't zoom the page.
- Hover effects only apply on devices that hover (`@media (hover: hover)`). Under `prefers-reduced-motion`, hover changes colour only.
- Bright fills (cyan, red, grey) always carry dark text (`--color-on-bright`), never white. Key and Button labels are bold.
- Forms: the label goes above the field, with the hint below it. An error replaces the hint, says how to fix the problem, and appears when the user submits or leaves the field.
- Lists show all four states. The empty state is one plain sentence. Loading uses skeleton rows, not spinners. An error uses a Notice with a single recovery action.
- Destructive actions ask for confirmation in a Dialog. The title is a question, the body says what will be lost, and Cancel comes first.
- Every value comes from a token. A new colour, size or shadow is added to `design.css` first.

## Reference screen

`docs/permanent/design/specimen.html`. When unsure how something should look,
match it. The app's `/` route now embodies the system for the calculator itself.

**Voice:** Short, plain and friendly. Use sentence case for text and uppercase only for panel and dialog titles. Buttons are verbs ("Clear history"), not "OK". Errors say what happened and what to do, without blame or codes ("Can't divide by zero").

**Accessibility:** WCAG 2.2 AA: 4.5:1 contrast for text and 3:1 for large text and control outlines in both themes. A visible 3px focus ring on everything focusable. Targets of at least 44px, and 64px for keys. The whole calculator works from the keyboard (digits, operators, Enter for =, Escape to clear, Backspace to delete), and results are announced to screen readers through a polite live region hidden with `.visually-hidden`.

**Provenance:** Built from scratch with the user on 2026-12-01. Of three directions (Gumdrop, Poster, Clay), the user chose Poster and asked for hover effects. Colours are taken from bewire.be's theme stylesheet (navy #232D3B, cyan #00D4DB, red #FF3333, grey #C5CBD6, deep teal #004650). The references stay outside the repository.

## Testability Contract

What acceptance tests bind to instead of the implementation. A test can only
rely on what is named here.

- **`data-testid` convention:** `<surface>.<element>` in kebab-case, with a
  further `.<qualifier>` for repeated elements, such as `calculator.result`
  or `calculator.key.7`. Every input, button, key, status or error region,
  and every display region a test reads needs one.
- **Routes:** `/` — the calculator (see `### calculator`)
- **Non-UI interfaces:** none.

List each screen's or command's test ids and route under its own
`### <surface>` heading, in alphabetical order. Parallel stories each add a
surface, and separate sorted sections merge without conflicts where one shared
list would conflict on every story.

When a test needs an element or route that isn't listed, the gap is closed
here, in the story that needs it, rather than worked around in the test.

### calculator

Route `/`. One screen.

- `calculator.display`: the Display region.
- `calculator.expression`: the expression line. It is empty when nothing has been entered.
- `calculator.result`: the large number, or the error message.
- `calculator.key.<name>`: each key. The names are `0` to `9`, `decimal`, `plus`, `minus`, `multiply`, `divide`, `equals`, `percent`, `sign`, `delete` and `clear`. The accessible names are the spoken names in `accessibility.key-names`.
- The selected operator key has `aria-pressed="true"`. Every other operator key has `aria-pressed="false"`.
- A key typed on the keyboard has `data-pressed="true"` for 150 ms.
- `calculator.announcer`: the polite live region (`role="status"`) that holds each new result or message.
