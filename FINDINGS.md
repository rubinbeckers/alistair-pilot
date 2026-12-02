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

## 5. Subagents return their reports inline instead of writing the report file

- **When:** the acceptance tester and the Task 1 implementer, both given a report path in their dispatch.
- **What happened:** both returned their report as the hand-back message and wrote no file. Each said its instructions told it to return findings directly ("per the Write-report rule"). The task reviewer and the ledger expect the report at the given path, so the controller had to transcribe it. That spends the controller's context, which the implementing skill tries to protect, and it risks paraphrasing the report.
- **Suggested fix:** make the agent definitions and the harness's hand-back convention agree. Either the agents write the file and hand back only its path and status line, or the skill accepts the hand-back as the report and `story.mjs` saves it.

## 6. The acceptance tester is dispatched before the acceptance toolchain exists

- **When:** step 2 of implementing, on a story that introduces the stack.
- **What happened:** the tester wrote all 44 tests without being able to run them even once, because `@playwright/test` and `playwright.config.ts` only arrive with Task 1. Wrong selectors or timing problems can only surface during later tasks.
- **Suggested fix:** when the toolchain is introduced by the story, run the acceptance tester after the task that sets up the acceptance driver. Or let the plan mark a setup task that runs before step 2.

## 7. Agents can't stop processes they started

- **When:** the Task 1 implementer, after running Playwright against Vite.
- **What happened:** the classifier denied `pkill`, so the implementer asked the controller to stop its leftover Playwright and Vite processes. The controller can't do that on a subagent's behalf without the user. As it happened, nothing was still running when checked.
- **Suggested fix:** give the implementer brief a rule to run servers only through the test runner's own lifecycle (Playwright `webServer`), or with a timeout, and never as a detached process.

## 8. The acceptance tester's static mapping check passes vacuously while scenarios are pending

- **When:** the acceptance tester reported `[static] OK` at step 2, and `check-pr --graduate` failed the static scenario mapping at the story review.
- **What happened:** the tester wrote outline tests in a loop, naming them `` `[scn:${slug}] …` ``, so no literal marker exists in the source. At step 2 every scenario was tagged `@scn-pending:`, which the static check doesn't require, so it reported OK. After graduation flipped the tags to `@scn:`, the same check failed for 9 outline scenarios. Meanwhile the JUnit check showed all 44 scenarios passing. The problem was in place from step 2, but it surfaced only after all seven tasks were done.
- **Suggested fix:** have the static check also require literal markers for the `@scn-pending:` tags the current story claims, so the tester gets the failure while it is still writing tests. The writing-acceptance-tests skill should also say that markers must be literal strings, not built from templates.

## 9. `story.mjs watch` exits non-zero on the normal draft outcome, and auto-merge depends on a setting nobody prompts for

- **When:** gate 6 of `basic-calculator`.
- **What happened:**
  - `watch` on the draft pull request ended with `WAITING: … clean and still a draft`, the expected outcome, but with exit code 3. The harness reported the background job as "failed", and the controller had to read the output to find all checks green.
  - `pr --ready` then reported `AUTO-MERGE: unavailable` because `develop` had no required status check. The wiring ADR defers that check "until the CI jobs exist", and gate 3 lists it as an "at delivery" repository setting. But nothing in delivering asks for it before `pr --ready`, so the first story always falls back to `watch --merge`.
- **Suggested fix:**
  - Exit 0 on `WAITING` for a draft, or document the exit codes so callers can tell waiting from failure.
  - In delivering, when the integration branch has no required check but the story's CI workflow has just reported `ci-ok`, offer to add the required check (with the owner's go-ahead) before `pr --ready`.
- **Note:** this finding was written after the story's approved commit and merged separately, so the commit the owner approved stayed the one that merged.
