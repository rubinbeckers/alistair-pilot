# ADR 0005: Run acceptance tests with Playwright against the served app

- **Status:** Accepted
- **Date:** 2026-12-01
- **Story:** basic-calculator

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
