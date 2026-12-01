# ADR 0002: Keep the backlog as files in the repository

- **Status:** Accepted
- **Date:** 2026-12-01
- **Story:** wiring

## Context and problem

Every wired project needs a backlog for picking work, tracking story
dependencies and recording status. The backlog can live in the repository or
in an external tracker.

## Decision drivers

- No external dependency or account is needed to plan or pick work.
- Backlog items can be versioned and read next to the code they describe.
- A single owner runs the project for now, so team features of a tracker add little.

## Considered options

1. The `file` provider: one markdown page per item under `docs/planning/backlog/`, written by the backlog script.
2. GitHub Issues: rejected for now because it ties planning to the hosting platform and adds write-back setup that one owner doesn't need.
3. Jira: rejected because it is an external account and integration with no team asking for it.

## Decision

We will use the `file` backlog provider (`"backlog": { "provider": "file" }`
in `alistair.config.json`), because it needs nothing outside the repository.
The backlog script commits backlog changes straight to `develop`. That is
the one exception to pull-request-only changes, because backlog items are
planning data, not product changes.

Confidence: high

## Consequences

- Good: there is no setup and no outside service, planning history is in git, and it works offline.
- Bad: there's no board view, notifications or assignment. Moving to GitHub Issues or Jira later means migrating the items.

## Confirmation

`node <alistair>/scripts/backlog.mjs --project . list` reads the backlog
without errors. The wiring check passes.

## Scenarios

None: this decision sets where work is planned, before any scenario exists.
