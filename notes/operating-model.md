# Operating model v0

How I work with coding agents today, written before changing anything (7 Dec 2026).
Week 6 compares this with v1. Practices are tagged **individual**, **boundary**, or **team**.

## 1. Splitting work (individual)

A planning session or subagent breaks the work into pieces. I review its plan, then start one
session per piece from that plan.

## 2. Running sessions (individual)

I run 2–3 sessions at once. My attention is the limit, not merge conflicts or review time.

## 3. Briefing (boundary)

Each session gets a short prompt. AGENTS.md and my skills carry the conventions, commands, and
checks, so the harness does most of the briefing.

## 4. Stepping in (individual)

I step in only when a session asks me something or reports it's done. I don't watch progress
or steer mid-flight.

## 5. Deciding to merge (boundary)

AI review plus tests, then I spot-check the parts that look risky.

## 6. What I spot-check (individual)

Risk is gut feel from reading the diff summary. There's no written rule for what counts as risky.

## Open questions for v1

- **The plan is my only early checkpoint.** After it, I next see the work when it's done, so a
  drift from intent shows up at review time. Does reviewing the plan catch enough?
- **Risk is invisible to anyone else.** Gut feel works for me but can't be taught to 15 people.
  Week 3's attention map and week 4's PR template should turn it into a rule.
- **Attention caps me at 2–3 sessions.** Is the limit the number of sessions, or how often each one
  interrupts me? The week 1 log (interruptions, steering minutes) should show which.
- **Short briefs depend on the harness.** That scales well if AGENTS.md and skills are shared, and
  badly if they live only in my setup.
