#!/usr/bin/env node
// Blocks a git commit while OldRivs files it could include fail `prettier --check`.
// Only changed files are checked, so files that were already unformatted on main don't
// block every commit.
//
// Agent harnesses pipe the proposed tool call to stdin as JSON. The command comes from
// `tool_input.command` (Claude Code hook), `command` (Amp plugin) or `cmd` (Amp delegate
// rule), and the directory from `cwd`. Commands that aren't a git commit are allowed.
// An agent can stage and commit in one command (`git add -A && git commit`), so this
// mode checks every changed or untracked app file, not only the staged ones.
//
// `--staged` reads no stdin and checks only staged files, for use as a git pre-commit hook.
//
// Exit 0 allows the commit. Exit 2 blocks it and explains why on stderr, which is how
// Claude Code hooks and Amp delegate rules read exit 2. Any other exit means the check broke.

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const APP_DIR = "apps/OldRivs";
const GIT_COMMIT =
  /\bgit\b(?:\s+(?:-[Cc]\s+\S+|--?[\w-]+(?:=\S+)?))*\s+commit\b/;

const staged = process.argv.includes("--staged");
let cwd = process.cwd();
if (!staged) {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const command = input.tool_input?.command ?? input.command ?? input.cmd ?? "";
  if (!GIT_COMMIT.test(command)) process.exit(0);
  cwd = input.cwd ?? cwd;
}

let root;
try {
  root = execFileSync("git", ["-C", cwd, "rev-parse", "--show-toplevel"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"]
  }).trim();
} catch {
  process.exit(0); // Not a git repository, so there is nothing to commit here.
}
const appRoot = path.join(root, APP_DIR);
if (!existsSync(appRoot)) process.exit(0);

const git = (...args) =>
  execFileSync("git", ["-C", root, ...args], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);

const files = staged
  ? git("diff", "--cached", "--name-only", "--diff-filter=d", "--", APP_DIR)
  : [
      ...git("diff", "HEAD", "--name-only", "--diff-filter=d", "--", APP_DIR),
      ...git("ls-files", "--others", "--exclude-standard", "--", APP_DIR)
    ];
if (files.length === 0) process.exit(0);

const prettier = path.join(appRoot, "node_modules/prettier/bin/prettier.cjs");
if (!existsSync(prettier)) {
  console.error(
    `Commit blocked: Prettier isn't installed, so formatting can't be checked. Run \`npm ci\` in ${APP_DIR}, then commit again.`
  );
  process.exit(2);
}

const relative = files.map((file) => path.relative(APP_DIR, file));
const result = spawnSync(
  process.execPath,
  [
    prettier,
    "--check",
    "--ignore-unknown",
    "--no-error-on-unmatched-pattern",
    "--",
    ...relative
  ],
  { cwd: appRoot, encoding: "utf8" }
);
if (result.status === 0) process.exit(0);

const unformatted = (result.stdout + result.stderr)
  .split("\n")
  .filter(
    (line) => line.startsWith("[warn] ") && !line.includes("Code style issues")
  )
  .map((line) => line.slice("[warn] ".length));
console.error(
  [
    `Commit blocked: these ${APP_DIR} files fail \`prettier --check\`:`,
    ...(unformatted.length ? unformatted : [result.stdout + result.stderr]).map(
      (f) => `  ${f}`
    ),
    "Format them, stage them, then commit again:",
    `  (cd ${APP_DIR} && npx prettier --write ${(unformatted.length ? unformatted : relative).join(" ")})`
  ].join("\n")
);
process.exit(2);
