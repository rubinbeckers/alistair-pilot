# ADR 0004: Build the web app with TypeScript, Svelte and Vite

- **Status:** Accepted
- **Date:** 2026-12-01
- **Story:** basic-calculator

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
