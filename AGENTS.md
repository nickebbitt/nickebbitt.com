# nickebbitt.com

Nick Ebbitt's personal site: a Hugo blog, plus the OldRivs team hub, a small React app served under `/oldrivs/`. The repository is public, so anything pushed to any branch, including draft posts and notes, can be read by anyone.

## Deploys

- Every push to `main` builds and deploys the live site at https://www.nickebbitt.com through GitHub Pages (`.github/workflows/gh-pages.yml`). Pushing to `main` is publishing, so ask before doing it. Pull requests run the same build without deploying.
- The workflow builds OldRivs, copies `apps/OldRivs/dist` into `static/oldrivs/`, then runs `hugo --minify`. `static/oldrivs/` and `public/` are build output and git-ignored; never edit them.
- Hugo is pinned to 0.139.2 extended in two places, the workflow and `.agents/setup`. Change both together.

## The blog

- Posts are page bundles: `content/posts/YYYY-MM-DD-slug/index.md`, with images next to it. Front matter is TOML (`+++`), usually with `Toc = true` and `TocTitle = "contents"`. Headings are lowercase. URLs are `/blog/:year/:month/:day/:title/`.
- Nick writes every sentence of his posts himself. For drafting, reviewing, fact-checking or illustrating a post, load the `writing-blog-posts` skill.
- Preview with `hugo server -D -F --disableFastRender`. Drafts need `-D` and future-dated posts need `-F`. Hugo drops raw HTML in Markdown (`unsafe` is off), so `<placeholders>` disappear from the page; the "Raw HTML omitted" warnings are expected.
- `themes/terminal` is a git submodule of the upstream theme. Don't edit it; override templates in `layouts/` (comments use Disqus through `layouts/partials/comments.html`).

## OldRivs (`apps/OldRivs`)

- A public, read-only hub for a children's football team: fixtures, results, league table and approved player statistics. Never add personal information about players, such as contact details or dates of birth; only approved display names and aggregate stats.
- To update team data, edit only `src/data/local-team-update.json`, then run `npm run publish:local-data`. It validates everything and rewrites the generated files in `src/data/`; don't hand-edit those. `apps/OldRivs/README.md` covers the data format, team short names and venues.
- Season totals in `playerStatistics` are typed by hand, so adding a result means updating them in the same edit: add 1 to `appearances` for each player who played, and add the match's goals and assists to each scorer and assister. Clean sheets and player-of-the-match totals are computed by the publish step. If you don't know who played, ask Nick for the team sheet before publishing. The publish step fails when a player's `goals` or `assists` differ from their count across every match's `contributions`; report the mismatch to Nick instead of guessing which side is right.
- Checks, from `apps/OldRivs`: `npm run lint`, `npm run format:check`, `npm test`, `npm run test:e2e` (Playwright, Chromium), `npm run build`. CI uses Node 22.
- Commit subjects for app changes start with `OldRivs:`, such as "OldRivs: mark Little Lever and Moss Bank games as postponed".

## Working in this repo

- `.agents/setup` prepares a fresh Amp orb: Hugo, the theme submodule, OldRivs npm dependencies and Playwright's Chromium.
- Keep blog work and OldRivs work on separate branches and in separate commits; they deploy together from `main`.
- Agent commits are checked by `scripts/guardrails/format-check-before-commit.mjs`, through a Claude Code hook (`.claude/settings.json`) and an Amp plugin (`.amp/plugins/`). It blocks a commit while any changed OldRivs file fails `prettier --check`; run the `prettier --write` command it prints, then commit again. Use it as a git pre-commit hook with the `--staged` flag.
