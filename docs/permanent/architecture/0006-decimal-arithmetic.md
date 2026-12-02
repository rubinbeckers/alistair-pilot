# ADR 0006: Calculate in decimal with decimal.js-light

- **Status:** Accepted
- **Date:** 2026-12-01
- **Story:** basic-calculator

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
