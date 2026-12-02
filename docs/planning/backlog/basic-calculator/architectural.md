# Basic calculator: architecture

## Decisions

````adr draft:toolchain-svelte-vite
# ADR NNNN: Build the web app with TypeScript, Svelte and Vite

- **Status:** Proposed

## Context and problem

This is the project's first code, so there is no stack yet. The calculator is
a single screen with a fair amount of input logic (order of operations,
percent, sign, delete, keyboard), and its 40 scenarios rest on that logic.
The toolchain also fixes the lint, typecheck, test and build commands that CI
runs (ADR 0003, rules 5 and 6).

## Decision drivers

- The input logic must be easy to test on its own, because most scenarios in `arithmetic.*`, `editing.*` and `percent.*` exercise it.
- The calculator fits a phone and loads fast ([S13], `layout.no-scrolling`), so a small bundle is better.
- Components and states come from the design system (`docs/permanent/design/design.md`), so a component model helps keep screens consistent with it.
- The same commands run locally and in CI (ADR 0003).
- The owner's preference for Svelte.

## Considered options

1. TypeScript, Svelte 5 and Vite, with Vitest for unit tests, ESLint (with `eslint-plugin-svelte`) for lint, and `svelte-check` for typecheck.
2. TypeScript and Vite without a framework: rejected because the owner preferred a component model. It would also leave the design-system components to be built by hand as DOM code.
3. TypeScript, React and Vite: rejected because it adds about 45 KB and more dependencies for one screen, with no benefit Svelte doesn't also give.

## Decision

We will build the app with TypeScript and Svelte 5, using Vite to serve and
build it, Vitest for unit tests, ESLint with `eslint-plugin-svelte` for lint
and `svelte-check` for typecheck, on Node.js 24 LTS with npm. The calculator
logic lives in plain TypeScript modules, separate from the Svelte components,
so it is unit-tested without a browser. This gives a component model that
matches the design system, compiles to a small bundle, and runs the same
commands locally and in CI.

Confidence: high

## Consequences

- Good: small output, components that map onto the design system's components, fast dev server and tests, and one toolchain (Vite) that Vitest and the build share.
- Bad: Svelte has a smaller ecosystem than React, and its syntax and runes are one more thing for contributors to learn. A major Svelte or Vite upgrade will need a story of its own.

## Confirmation

The `lint`, `typecheck`, `test` and `build` commands in `alistair.config.json`
pass locally and in CI. Calculator logic modules have no Svelte imports, which
is checked in review.

## Scenarios

`arithmetic.basic-operations`, `arithmetic.multiplication-before-addition`, `editing.delete-last-digit`, `percent.add-or-subtract`, `keyboard.type-calculation`, `layout.no-scrolling`
````

````adr draft:acceptance-tests-playwright
# ADR NNNN: Run acceptance tests with Playwright against the served app

- **Status:** Proposed

## Context and problem

Every scenario needs an acceptance test that drives the real interface and
never imports app code. The calculator's scenarios need a real browser:
typed keyboard input, phone and laptop screen sizes, spoken key names and
screen-reader announcements. Parallel stories each test on their own port.

## Decision drivers

- Keyboard input that behaves like real typing, including `Enter`, `Escape`, `Backspace`, `,` and `%` (`keyboard.type-calculation`, `keyboard.escape-clears`).
- Exact screen sizes such as 640 × 360 (`layout.no-scrolling`).
- Checking spoken names and announcements as assistive technology sees them (`accessibility.key-names`, `accessibility.result-announced`).
- Covering the engine iPhones use, since phones are a main user ([O1]).
- A JUnit report for Alistair's scenario check, and a server on `ALISTAIR_PORT` that is never reused.

## Considered options

1. Playwright Test, against the app served by Vite, in Chromium and WebKit.
2. Cypress: rejected because it has no WebKit support by default and simulates typing inside the page, which is less faithful for multi-key input.
3. Vitest browser mode: rejected because it mounts components rather than driving the served app, and it is less mature for whole-page tests.

## Decision

We will write acceptance tests with Playwright Test in `tests/acceptance/`,
running in Chromium and WebKit. Playwright starts the app with Vite on the
port in `ALISTAIR_PORT`, fails when the port is busy, and never reuses a
running server. Tests find elements by accessible role and name, or by the
`data-testid` names in `design.md`'s Testability Contract. They read
announcements from the page's live region, and write a JUnit report to
`test-results/acceptance.xml`. This covers real keyboard input, exact screen
sizes, accessible names and the iPhone engine.

Confidence: high

## Consequences

- Good: one tool covers every scenario, in two engines. Accessible-name lookups make the accessibility scenarios direct checks rather than workarounds.
- Bad: browser downloads (about 150 MB) slow the first CI run and need caching. Live-region checks confirm what is announced, not what a particular screen reader actually says aloud.

## Confirmation

`npm run test:acceptance` passes locally and in CI. Alistair's isolation check
confirms that no file in `tests/acceptance/` imports from `src/`, and its
scenario check reads the JUnit report.

## Scenarios

`keyboard.type-calculation`, `keyboard.key-shows-pressed`, `layout.no-scrolling`, `accessibility.key-names`, `accessibility.result-announced`
````

````adr draft:decimal-arithmetic
# ADR NNNN: Calculate in decimal with decimal.js-light

- **Status:** Proposed

## Context and problem

Ordinary JavaScript numbers are binary floating point: `0.1 + 0.2` gives
`0.30000000000000004`, and `1.10 × 3` gives `3.3000000000000003`. The
scenarios require results that are correct to 12 significant digits, with no
rounding artefacts and no trailing zeros. They also require scientific
notation outside the plain range, and a percent rule that works on
intermediate values.

## Decision drivers

- Results are exact as people expect them: `arithmetic.decimals-exact`, [S28], [O5].
- Long calculations stay correct, not only short ones (`arithmetic.long-mixed-calculation`, `percent.of-preceding-calculation`).
- Formatting, including 12-digit rounding and scientific notation (`arithmetic.scientific-notation`, [S29]), comes from one well-tested place.
- A small bundle for phones ([S13]).

## Considered options

1. Decimal arithmetic with `decimal.js-light`, set to a working precision above 12 significant digits, with results rounded to 12 for display.
2. Plain numbers rounded to 12 significant digits before display: rejected because errors still build up inside long calculations and percent chains, and every code path has to remember to round.
3. The full `decimal.js` or `big.js`: rejected because `decimal.js` adds functions this calculator doesn't use (about 32 KB). `big.js` rounds by decimal places rather than significant digits, which [S28] is stated in.

## Decision

We will do all calculator arithmetic with `decimal.js-light`, which keeps
every number a user can type exact. Division and other inexact results are
computed at a working precision of 20 significant digits and rounded to 12
for display, half up. Plain JavaScript numbers are never used for values the
user sees. This satisfies [S28] and [S29] for short and long calculations
alike, at about 12 KB.

Confidence: high

## Consequences

- Good: no float artefacts anywhere, and one place decides precision, rounding and notation.
- Bad: one more runtime dependency. Code must use the library's methods instead of `+` and `*`, which is easy to get wrong in review if someone slips in a plain number.

## Confirmation

Unit tests cover the examples in `arithmetic.decimals-exact` and
`arithmetic.scientific-notation` plus long chains, and the acceptance tests
for those scenarios pass. Review checks that the calculator's logic modules
do no arithmetic on plain numbers.

## Scenarios

`arithmetic.decimals-exact`, `arithmetic.scientific-notation`, `arithmetic.long-mixed-calculation`, `percent.of-preceding-calculation`, `percent.divides-by-hundred`
````

````adr draft:self-hosted-font
# ADR NNNN: Self-host the Space Grotesk font

- **Status:** Proposed

## Context and problem

The design system uses Space Grotesk, and the specimen loads it from Google
Fonts. In the app, that would make every visit send the visitor's IP address
and browser details to Google. [S31] promises that nothing about the user is
collected or sent anywhere.

## Decision drivers

- Nothing about the user is sent to third parties ([S31]).
- The approved look, which uses Space Grotesk (`docs/permanent/design/design.md`, [S32]).
- A small download for phones ([S13]).

## Considered options

1. Bundle the font with the app through the `@fontsource/space-grotesk` package (SIL Open Font License), with the 500 and 700 weights in the Latin subset only.
2. Load the font from Google Fonts: rejected because each visit sends user data to Google, which breaks [S31] and is a known GDPR risk in the EU.
3. Use the system UI font only: rejected because it changes the look the owner approved.

## Decision

We will self-host Space Grotesk, using the 500 and 700 weights in the Latin
subset from `@fontsource/space-grotesk`, served by the app with
`font-display: swap`. The app makes no request to any third-party host. This
keeps the approved look and honours [S31].

Confidence: high

## Consequences

- Good: no third-party requests, which keeps the app ready for offline use later. The font version is pinned with the other dependencies.
- Bad: about 40 KB of font files in the app, and font updates come through dependency upgrades.

## Confirmation

An acceptance test checks that loading the calculator makes no request to
any host other than the app's own. Review checks that no stylesheet links
Google Fonts.

## Scenarios

`layout.no-scrolling`
````

## Config

````json config
{
  "commands": {
    "install": "npm ci",
    "lint": "npm run lint",
    "typecheck": "npm run typecheck",
    "test": "npm test",
    "build": "npm run build",
    "acceptanceTest": "npm run test:acceptance",
    "dev": "npm run dev"
  },
  "devServer": { "port": 5173, "healthPath": "/" },
  "paths": {
    "acceptanceTests": "tests/acceptance",
    "appSource": "src",
    "acceptanceReport": "test-results/acceptance.xml"
  },
  "versionFiles": ["package.json"]
}
````

## Other edits

### `docs/permanent/design/design.md`

- In `## Components`, replace the Key bullet with:
  `- **Key** — digit, function (clear, delete, sign, percent), operator, equals; default, hover (lift and warmer fill), pressed (sinks flat, also shown briefly when the matching keyboard key is typed), focus, operator selected (aria-pressed="true", inverted), disabled`
- In `## Rules`, replace the first two rules with:
  - `The calculator is the page: one centred Panel no wider than 22.5rem, with the Display on top and a 5 × 4 keypad below it (AC ⌫ % ÷ / 7 8 9 × / 4 5 6 − / 1 2 3 + / ± 0 . =). On short, wide screens (landscape, height under 520px), the Display sits to the left of the keypad instead. Secondary blocks, such as history, stack below the calculator on narrow screens and sit beside it on wide ones.`
  - `Roomy density: keys are square and at least 64px, with --space-3 between them. On short, wide screens they may shrink to 44px (--target-control) and lose their square shape. The keypad never scrolls.`
- In `## Testability Contract`, set **Routes** to "`/` — the calculator (see `### calculator`)" and add, after the closing paragraph:

  ```markdown
  ### calculator

  Route `/`. One screen.

  - `calculator.display`: the Display region.
  - `calculator.expression`: the expression line. It is empty when nothing has been entered.
  - `calculator.result`: the large number, or the error message.
  - `calculator.key.<name>`: each key. The names are `0` to `9`, `decimal`, `plus`, `minus`, `multiply`, `divide`, `equals`, `percent`, `sign`, `delete` and `clear`. The accessible names are the spoken names in `accessibility.key-names`.
  - The selected operator key has `aria-pressed="true"`. Every other operator key has `aria-pressed="false"`.
  - A key typed on the keyboard has `data-pressed="true"` for 150 ms.
  - `calculator.announcer`: the polite live region (`role="status"`) that holds each new result or message.
  ```

### `docs/permanent/design/design.css`

- After the `.keypad` rule, add:

  ```css
  @media (orientation: landscape) and (max-height: 520px) {
    .key { min-height: var(--target-control); aspect-ratio: auto; }
  }
  ```

### `docs/permanent/design/specimen.html`

- In the Key section's calculator, replace the keypad with the 5 × 4 layout from the rule above. That means a delete key (`⌫`) in the top row after AC, `±` at the bottom left, and `0` as an ordinary key without `key--wide`. Give each key its spoken name as `aria-label`. Drop "wide" from the variants named in the section's text.

### `.github/workflows/ci.yml` (new)

```yaml
name: CI

on:
  pull_request:
    branches: [develop]
  push:
    branches: [develop, main]

concurrency:
  group: ${{ github.workflow }}-${{ github.head_ref || github.run_id }}
  cancel-in-progress: true

permissions:
  contents: read

jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
      - run: npm run build

  acceptance:
    runs-on: ubuntu-latest
    env:
      ALISTAIR_PORT: 4173
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - name: Cache Playwright browsers
        uses: actions/cache@v4
        with:
          path: ~/.cache/ms-playwright
          key: playwright-${{ runner.os }}-${{ hashFiles('package-lock.json') }}
      - run: npx playwright install --with-deps chromium webkit
      - run: npm run test:acceptance
      - if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7

  ci-ok:
    if: always()
    needs: [checks, acceptance]
    runs-on: ubuntu-latest
    steps:
      - run: test "${{ needs.checks.result }}" = success && test "${{ needs.acceptance.result }}" = success
```

### Repository settings (at delivery, with the owner's go-ahead)

- Add a required status check rule to the ruleset "protect develop and main", requiring `ci-ok` and branches up to date before merging. This completes ADR 0003, rule 2, once the workflow has run on this story's pull request.
