---
name: review
description: Review the current changes of Bloom with the specialised reviewers in parallel (ui-reviewer, rust-reviewer, picked from what the diff touches), run the verifier, and merge everything into one ranked report. Use when the user runs /review, optionally with a git ref or range.
argument-hint: "[git ref or range — default: uncommitted changes + commits not on upstream]"
disable-model-invocation: true
---

# /review

Review what changed, with the right specialists, and report once. Do not fix anything unless the user asks afterwards.

## 1. Collect the changes

- Argument given (`main`, `HEAD~3`, `main...HEAD`): `git diff --name-only <arg>` (a single ref means `<ref>...HEAD` plus uncommitted changes).
- No argument: uncommitted changes (`git diff --name-only HEAD`, plus untracked files from `git status --porcelain`) and commits not pushed (`git diff --name-only @{upstream}...HEAD` when an upstream exists).
- Nothing changed → say so and stop.

## 2. Pick the reviewers

| Changed paths | Agent |
|---|---|
| `web/**` | `ui-reviewer` |
| `crates/**`, `Cargo.toml` | `rust-reviewer` |
| `crates/api-types/**` or `web/src/lib/api/**` | both (the contract has two sides) |
| always | `verifier` (scope = the changed files) |

## 3. Run them in parallel

Start every selected agent **in the same message**. Give each one the list of changed files relevant to it and the diff command (`git diff <range> -- <paths>`). Ask each for its standard report.

## 4. Merge into one report

- Deduplicate (same `file:line` from two reviewers → one finding, both angles).
- Rank: **must fix** (failing checks, broken rules, bugs, accessibility failures, contract mismatches) → **should fix** → **nits**. Verifier failures first, with their condensed output.
- Each finding: `file:line` — what — why — direction.
- End with a verdict (ready / ready after must-fix items / not ready), and offer to fix the findings in the code Claude owns (see `CLAUDE.md` → Who writes what).

For deep correctness bug hunting, the built-in `/code-review` complements this; mention it when the diff touches simulation logic.
