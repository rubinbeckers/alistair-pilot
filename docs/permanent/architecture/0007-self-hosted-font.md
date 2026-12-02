# ADR 0007: Self-host the Space Grotesk font

- **Status:** Accepted
- **Date:** 2026-12-01
- **Story:** basic-calculator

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
