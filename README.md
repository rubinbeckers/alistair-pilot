# Calculator

A basic calculator that runs in the browser: the four operations with the
usual precedence, exact decimals, percent, sign and delete, keyboard input,
and a layout that fits phones and laptops without scrolling. Built with
Svelte and Vite; it needs Node 24 or later.

## Run it

```sh
npm ci
npm run dev
```

## Test it

```sh
npm run lint
npm run typecheck
npm test
```

The acceptance tests run in Chromium and WebKit through Playwright, which
starts the dev server itself on the port you give it (`ALISTAIR_PORT` is
required):

```sh
npx playwright install chromium webkit
ALISTAIR_PORT=<port> npm run test:acceptance
```

## Documentation

The scenarios, architecture decisions (ADRs) and design system live in
[`docs/permanent/`](docs/permanent/).
