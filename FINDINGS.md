# Alistair pilot: findings

Friction met while running the Alistair workflow on this project, recorded
so the plugin can be adjusted. Each entry says what happened, why it was a
problem, what we did about it, and a suggested fix.

## 1. Setup can't start a story that introduces the stack

- **When:** `story.mjs setup` for `basic-calculator`, the project's first story with code (2026-12-01).
- **What happened:** after applying the change set, setup runs `commands.install` (`npm ci`) unconditionally, and then the unit-test baseline. Gate 3 had just set both commands, but no `package.json` exists until Task 1 creates the toolchain. Setup stopped at `INSTALL: failed: npm ci`. There is no flag to skip the install, and `--no-baseline` only covers the test step.
- **Workaround:** with the owner's approval, the controller committed a stub `package.json` and its lockfile with no dependencies, then ran `setup --no-baseline`. Task 1 replaces the stub.
- **Suggested fix:** when the story's own config fragment introduces the toolchain (the `TOOLCHAIN` note was present before apply), have setup skip install and baseline with a `TOOLCHAIN: introduced by this story, install and baseline deferred to Task 1` line. Alternatively, treat a missing manifest as "nothing to install yet". Planning could also tell the user that Task 1 must create the manifest.

## 2. The design check misreads an `@import` before `:root`

- **When:** writing `docs/permanent/design/design.css` during wiring (`check-design.mjs`).
- **What happened:** an `@import url(...)` line for the font, placed above the first `:root` block, made the checker treat that block's selector as `@import …; :root`. It then reported every token in `:root` as a "literal outside :root".
- **Workaround:** moved font loading into the page's `<link>` and out of design.css.
- **Suggested fix:** in `cssLiterals`, split the buffer on `;` before taking the selector, or strip at-rule statements (`@import`, `@charset`, `@layer x;`) before parsing.

## 3. The plan check treats `<name>` in code spans as a template placeholder

- **When:** `story.mjs approve planned`.
- **What happened:** `calculator.key.<name>`, a test-id pattern copied from the testability contract and inside backticks, was reported as `template placeholder left`.
- **Workaround:** rewrote it as `calculator.key.{name}` in `implementation.md`. `design.md` still uses `<name>`, so the two documents now spell the same pattern differently.
- **Suggested fix:** ignore `<…>` inside inline code spans, or only flag placeholders that match lines of the template itself.

## 4. The project context reports `TOOLCHAIN: not decided` after gate 3 decided it

- **When:** the context blocks for planning and implementing, after `architectural.md` was approved with a Config fragment.
- **What happened:** the toolchain note stays until apply merges the fragment at setup. Planning and implementing are told the toolchain isn't decided while the approved architecture decides it.
- **Suggested fix:** when the current story's approved `architectural.md` sets `commands.test` and `commands.lint`, report `TOOLCHAIN: decided in this story's architectural.md, merged at setup`.
