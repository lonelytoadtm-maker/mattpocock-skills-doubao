---
name: implement
description: "【仅用户点名触发】Implement a piece of work based on a spec or set of tickets."
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it (and its spec, if any) from the issue tracker and state its title before starting. If the reference is ambiguous, ask; when the host offers a single-choice question picker, list the matching tickets as its options (2–4 strongest matches, first marked `（推荐）`) and add "都不合适就直接打字说".

Before you change behaviour, load the `tdd` skill (`skills/engineering/tdd/SKILL.md`) and follow it.

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Once done, commit your work to the current branch.

Then load the `code-review` skill (`skills/engineering/code-review/SKILL.md`) to review all commits made in this session. Commit any fixes on top.
