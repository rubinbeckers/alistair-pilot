# ADR 0001: Branch from develop, merge through pull requests, release to main

- **Status:** Accepted
- **Date:** 2026-12-01
- **Story:** wiring

## Context and problem

The project needs a branching model that keeps reviewed, releasable work
apart from work in progress. It also has to let several stories run in
parallel without colliding. The Alistair workflow builds each story on its
own branch and delivers it as one pull request.

## Decision drivers

- Every change is reviewed before it lands on a shared branch.
- Parallel stories don't collide, and each one merges as a single unit.
- `main` always holds the last release.
- Releases are deliberate and are the owner's decision.

## Considered options

1. `main` plus a `develop` integration branch, with one short-lived branch per story or patch, pull requests only, and releases from `release/<version>` into `main`.
2. Trunk-based on `main` alone: rejected because `main` would no longer mark the last release, and releasing would become a side effect of every merge rather than a decision.
3. Git Flow with long-lived feature and hotfix branches: rejected because its long-lived branches drift and its ceremony is more than one product needs.

## Decision

We will use `main` and the integration branch `develop`. Each story or patch
gets its own branch, which in a story is worked in a worktree under
`.claude/worktrees/`. `develop` and `main` change only through pull
requests: stories and patches squash-merge into `develop`, and a
`release/<version>` branch merges into `main` with a merge commit. This
satisfies the review, isolation and deliberate-release drivers.

The one exception is the file backlog under `docs/planning/backlog/`. The
backlog script commits planning data straight to `develop` (see ADR 0002).

Confidence: high

## Consequences

- Good: each pull request is one reviewable increment, `main` always matches the last release, and parallel stories stay isolated.
- Bad: releasing takes an extra pull request, and story branches must be kept up to date with `develop` before they merge.

## Confirmation

Branch protection on `develop` and `main` rejects direct pushes (see ADR
0003). Wiring and release checks confirm that the branches exist.

## Scenarios

None: this decision sets how all work is delivered, before any scenario
exists.
