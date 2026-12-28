import type { PluginAPI } from "@ampcode/plugin";
import path from "node:path";

export const description =
  "Blocks git commits while changed OldRivs files fail prettier --check, using scripts/guardrails/format-check-before-commit.mjs.";

const repoRoot = path.resolve(import.meta.dir, "../..");
const script = path.join(
  repoRoot,
  "scripts/guardrails/format-check-before-commit.mjs"
);

export default function (amp: PluginAPI) {
  amp.on("tool.call", async (event) => {
    const shell = amp.helpers.shellCommandFromToolCall(event);
    // Cheap filter, like Claude Code's `if`, so most shell commands don't start Node; the
    // script decides. Requiring `git` too keeps a broken check from blocking unrelated
    // commands that merely mention this script's file name.
    if (!shell || !/\bgit\b[\s\S]*\bcommit\b/.test(shell.command))
      return { action: "allow" };

    const proc = Bun.spawn(["node", script], {
      stdin: new Blob([
        JSON.stringify({
          command: shell.command,
          cwd: path.resolve(repoRoot, shell.dir ?? ".")
        })
      ]),
      stdout: "ignore",
      stderr: "pipe"
    });
    const [exitCode, stderr] = await Promise.all([
      proc.exited,
      new Response(proc.stderr).text()
    ]);
    if (exitCode === 0) return { action: "allow" };
    // Fail closed: a broken check blocks the commit too, like onFailure "block" in Claude Code.
    return {
      action: "reject-and-continue",
      message:
        exitCode === 2
          ? stderr
          : `Commit blocked: the format check failed (exit ${exitCode}).\n${stderr}`
    };
  });
}
