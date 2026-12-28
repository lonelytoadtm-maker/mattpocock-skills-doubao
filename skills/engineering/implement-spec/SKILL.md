---
name: implement-spec
description: "【仅用户点名触发】Implement the result of the to-spec and to-tickets skills in code: work the ticket task graph one ticket at a time on one integration branch."
---

You have been provided a spec. This spec should have tickets associated with it, describing how to implement the spec.

The issue tracker should have been provided to you. If not, tell the user to run `/setup-matt-pocock-skills`.

The goal is the entire spec implemented on a single **integration branch**, with every ticket resolved the way the issue tracker closes work.

The tickets are not a list of steps. They are a **task graph** with blocking relationships between them. This means there is always a **frontier** of tickets which are ready to be grabbed.

> **Doubao adaptation:** upstream delegates every ticket to a fresh implementer sub-agent running in parallel. Doubao does not fan out sub-agents by default, so you do the hands-on work yourself, **one ticket at a time, blockers first**. Keep communication lean by working from **context pointers**: re-read the spec, the ticket, research notes, and previous commits from the tracker or repo instead of carrying everything in your head. Commit each ticket before picking up the next one, and when the conversation gets long, start a fresh conversation that resumes from the integration branch and the remaining tickets.

## Steps

1. Read the spec and tickets to understand the task graph.

2. (optional) Do any exploration the tickets need first: relevant codebase files or external documentation. Save your markdown notes outside the repo (or in a scratch file) so later tickets can point at them instead of re-exploring.

3. Create the integration branch. If the issue tracker closes work through PRs, or the user asks for one, open a draft PR after the first commit on the branch (a branch with no commits ahead of main can't open one), marked as closing the spec and tickets.

4. Loop over the **frontier** (open tickets whose blockers are all resolved), in order. For each ticket:
   - Claim it the way the tracker does (assignee, status line, and so on) before any work.
   - Re-read the ticket, and the part of the spec it points at.
   - Load the `tdd` skill (`skills/engineering/tdd/SKILL.md`) and build the ticket test-first, one vertical slice at a time.
   - Commit the work on the integration branch (or on a short-lived ticket branch merged straight back).
   - Resolve the ticket the way the issue tracker closes work: record the resolution and close it.

5. After each ticket, recompute the frontier and repeat step 4 until no tickets remain. If tickets remain but nothing is on the frontier, a blocker is unresolved: stop and report which ticket is stuck and why.

6. Once all tickets are complete, load the `code-review` skill (`skills/engineering/code-review/SKILL.md`) and run it on the integration branch. Fix every issue it raises, commit the fixes on top, and re-run the tests that cover them.

7. If a draft PR exists, rewrite its body (keeping the closing references), comment the code review's reports on it and mark it ready for review. Otherwise, resolve each ticket the way the issue tracker closes work, and report the integration branch.

8. Delete any short-lived ticket branches or worktrees you created.