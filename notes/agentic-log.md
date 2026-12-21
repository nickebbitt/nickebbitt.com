# Agentic development log

Working log for the [learning plan](https://ampcode.com/artifacts/learning-plan-agentic-development-practices-a8ab01d1-44cd-4933-8f44-faf283b3c2b0).
Not published: Hugo only builds `content/`.

## How to log a task

Fill in **Estimate** before you start. **Active** is the minutes you spent prompting, reading, or fixing,
not the time the agent worked alone. **Corrections** counts the times you had to redirect the agent or
fix its work.

| Date | Week | Task | Approach | Estimate (min) | Wall clock (min) | Active (min) | Corrections | Shipped? | Thread |
|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | |

## Baseline (7 Dec 2026, before any harness changes)

State of `apps/OldRivs` on `main` at `9936518`:

| Check | Command | Result | Runs in CI? |
|---|---|---|---|
| Unit tests | `npm test` | 13 tests in 5 files pass (~3 s) | No |
| Lint | `npm run lint` | Clean | No |
| Format | `npm run format:check` | **Fails: 19 files** | No |
| Build | `npm run build` | Passes | Yes |
| Data validation | `npm run publish:local-data` | Not run in baseline | Yes |
| E2E | `npm run test:e2e` | Not run in baseline | No |

Harness today: no `AGENTS.md`, no skills, `.agents/setup` prepares an orb. CI only builds.
Week 2 note: fix or reformat the 19 files in their own pull request before making `format:check` a
required CI step, so the sensor starts green.

## Week 1: operating model v0

Write `notes/operating-model.md` first (one page): how you split work, how many sessions you run, how
you brief, when you step in, your merge bar, and what you spot-check and why.

Then run three real tasks as parallel sessions:

- OldRivs: recent form, the last five confirmed results as W/D/L, newest first
- OldRivs: goals scored and conceded per game, to one decimal place
- CI: update `actions/checkout@v3` and `peaceiris/actions-hugo@v2`

| Session | Briefing (min) | Interruptions | Steering (min) | Review (min) | PR lines | Comprehension 0–2 (next day) | Notes |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

Comprehension check: 24 hours after merging, explain the change in three sentences without opening it.
2 = complete and correct, 1 = partly, 0 = can't.

### What I noticed

- Where I waited:
- Where I switched context:
- v0 habits I wouldn't want 15 people to copy:
