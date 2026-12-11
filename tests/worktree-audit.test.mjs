// worktree-audit.sh finds the newest chat that touched a worktree in each harness's transcripts, so a worktree an agent
// is still using is not labelled safe (ADR-0009, brief fix-worktree-audit-transcripts).
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, realpathSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("../src/skills/orc-mode/scripts/worktree-audit.sh", import.meta.url));
const DAY = 86400 * 1000;
const hasRg = !spawnSync("rg", ["--version"]).error;
const skip = !hasRg && !process.env.CI && "rg (ripgrep) is not installed; tier1 installs it";

// Directory names each harness files a chat under, keyed by the path the chat started in.
const claudeDir = (home, path) => join(home, ".claude/projects", path.replace(/[^a-zA-Z0-9]/g, "-"));
const ompDir = (home, path) => join(home, ".omp/agent/sessions", `-${path.slice(home.length + 1).replace(/[/\\:]/g, "-")}`);
const codexFile = (home, date, name) => {
  const [y, m, d] = [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0"));
  return join(home, ".codex/sessions", y, m, d, `rollout-${name}.jsonl`);
};

function git(cwd, ...args) {
  return execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" }).trim();
}

function write(path, body, mtime) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
  if (mtime) utimesSync(path, mtime, mtime);
}

let rows;
before(() => {
  if (skip) return;
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "orcstack-worktree-audit-")));
  const home = join(dir, "home");
  const repo = join(home, "proj/repo");
  mkdirSync(repo, { recursive: true });
  git(repo, "init", "-q", "-b", "main");
  write(join(repo, "README.md"), "x\n");
  git(repo, "add", "-A");
  git(repo, "commit", "-q", "-m", "first");

  // Every worktree sits on main's commit, so each is merged and clean: safe unless a recent chat touched it.
  const names = ["none", "claude-main", "claude-own", "omp", "codex", "codex-old"];
  for (const name of names) git(repo, "worktree", "add", "-q", "-b", name, join(home, "proj", name));
  const wt = Object.fromEntries(names.map((name) => [name, join(home, "proj", name)]));
  const touch = (path) => `{"type":"tool_use","input":{"command":"git -C ${path}/ status"}}\n`;
  const now = new Date();

  write(join(claudeDir(home, repo), "s1.jsonl"), touch(wt["claude-main"]));
  write(join(claudeDir(home, wt["claude-own"]), "s2/subagents/a.jsonl"), `{"cwd":"${wt["claude-own"]}"}\n`);
  write(join(ompDir(home, repo), "2026-12-11T00-00-00-000Z_x.jsonl"), touch(wt.omp));
  write(codexFile(home, now, "new"), touch(wt.codex));
  const old = new Date(now.getTime() - 10 * DAY);
  write(codexFile(home, old, "old"), touch(wt["codex-old"]), old);

  // No PR source: origin and gh both fail, so the PR column is "-".
  const bin = join(dir, "bin");
  for (const cli of ["gh", "origin"]) {
    write(join(bin, cli), "#!/bin/sh\nexit 1\n");
    chmodSync(join(bin, cli), 0o755);
  }
  mkdirSync(join(dir, "tmp"));
  const out = execFileSync("bash", [SCRIPT, "-b", "main", repo], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    env: { ...process.env, HOME: home, TMPDIR: join(dir, "tmp"), PATH: `${bin}:${process.env.PATH}` },
  });
  const [, header, ...lines] = out.trim().split("\n");
  const cols = header.split("\t");
  rows = Object.fromEntries(names.map((name) => {
    const line = lines.find((l) => l.endsWith(`\t${wt[name]}`));
    assert.ok(line, `no row for ${name} in:\n${out}`);
    return [name, Object.fromEntries(line.split("\t").map((v, i) => [cols[i], v]))];
  }));
});

const today = () => {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
};

test("a merged, clean worktree no chat touched is safe", { skip }, () => {
  assert.equal(rows.none.BUCKET, "safe");
  assert.equal(rows.none.LAST_CHAT, "-");
});

for (const [name, where] of [
  ["claude-main", "a Claude Code chat started in the main repo"],
  ["claude-own", "a Claude Code subagent chat started in the worktree"],
  ["omp", "an oh-my-pi chat started in the main repo"],
  ["codex", "a Codex rollout from today"],
]) {
  test(`${where} makes the worktree verify-recent-chat`, { skip }, () => {
    assert.equal(rows[name].BUCKET, "verify-recent-chat");
    assert.equal(rows[name].LAST_CHAT, today());
  });
}

test("a Codex rollout older than the recent window does not hold the worktree", { skip }, () => {
  assert.equal(rows["codex-old"].BUCKET, "safe");
});

test("CI has rg, so this guard runs there", () => {
  if (process.env.CI) assert.ok(hasRg, "install ripgrep in the CI workflow");
});
