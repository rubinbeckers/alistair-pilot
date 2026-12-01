# ADR 0003: Run CI on GitHub Actions under Alistair's CI rules

- **Status:** Accepted
- **Date:** 2026-12-01
- **Story:** wiring

## Context and problem

Pull requests into `develop` and `main` need automated checks before they
merge, and the repository is hosted on GitHub. The project has no code yet,
so the jobs themselves can't be written until the first story picks the
stack. The platform and the rules the jobs follow can be settled now.

## Decision drivers

- CI lives where the repository and the pull requests are, with no extra service.
- Merges into `develop` are tested against the latest `develop` (ADR 0001).
- The same commands run locally and in CI, so a check that passes locally passes in CI.
- No wasted or duplicated runs.

## Considered options

1. GitHub Actions, following Alistair's nine CI rules.
2. An external CI service (CircleCI, Buildkite): rejected because it adds an account and integration with no benefit for a public GitHub repository.
3. No CI, with checks only run locally: rejected because nothing would guarantee checks pass before a merge.

## Decision

We will run CI on GitHub Actions under these rules:

1. **Triggers:** run on pull requests into `develop`, and on pushes to `develop` and `main` only.
2. **Branch protection on `develop` and `main`:** changes arrive only through pull requests, and one aggregate job, `ci-ok`, is a required check. This is a personal repository, which can't use the merge queue, so branches must be up to date before merging.
3. **Merging:** squash merge and auto-merge are allowed on `develop`. The squash commit message is the pull request's title and description. Merged branches are deleted automatically.
4. **`main`** changes only through a `release/<version>` pull request, merged with a merge commit. `v*` tags are protected by a ruleset, and immutable releases are on.
5. **Required checks:** lint, typecheck (when the stack has one), unit tests, build (when the project builds), and acceptance tests from the first scenario on, each as its own step.
6. **Same commands:** CI runs the commands in `alistair.config.json`.
7. **Cancel superseded runs:** a concurrency group per workflow and head ref, with `cancel-in-progress`.
8. **No workflow-level path filters** on required checks. Skip work with job-level conditions instead.
9. **Cache dependencies** through the setup actions' built-in caching.

Rules 5 to 9 take effect in the first story that brings in the stack. That
story adds the workflow and the commands at its gate 3.

Confidence: high

## Consequences

- Good: CI is native to the pull requests, the required check stays the same as jobs are added, and every merge is tested on top of the latest `develop`.
- Bad: without a merge queue, branches must be brought up to date by hand before merging, which adds a CI run when stories finish close together.

## Confirmation

The wiring check passes, and once the workflow exists `ci-ok` is the
required check on `develop` and `main`. Release reviews compare the workflow
with these rules.

## Scenarios

None: this decision sets how every change is checked, before any scenario
exists.
