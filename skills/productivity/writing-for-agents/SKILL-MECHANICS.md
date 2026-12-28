# Skill mechanics

The skill-specific branch of [`writing-for-agents`](SKILL.md): what changes when the document is a skill (frontmatter, the invocation choice, and router skills). Everything else about writing it is the universal reference in `SKILL.md`.

> **Doubao note:** Doubao reads `name` and `description` from the YAML frontmatter of `SKILL.md`. It does not document an enforcement field for invocation, so this pack encodes the invocation choice in the description text itself and relies on the model honouring it. The Claude Code / Codex mechanics from upstream (`disable-model-invocation`, `agents/openai.yaml`) are not used here.

## Invocation

Two choices, trading the two loads:

- A **model-invoked** skill keeps a model-facing `description` that carries the trigger branches (the "Use when..." phrasing), so the agent can reach for it on its own and other skills can point at it. You can still invoke it by name or from the client's `/` menu; a description only ever adds agent discovery, never removes the human's. The description is the skill's top-level context pointer, forced to stay loaded at all times: permanent context load in exchange for discoverability. A model-invoked skill whose content is all reference is also one home for shared reference: another skill can load it, so reference needed by several skills lives in one place.
- A **user-invoked** skill is meant to fire only when the human asks for it by name. In this pack it is marked by the prefix `【仅用户点名触发】` at the start of its `description`, which tells the model not to fire it on its own; the rest of the description is a human-facing one-line summary, with trigger lists stripped. Zero automatic context load, but it spends cognitive load: you are the index that must remember it exists.

Pick model-invocation only when the agent must reach for the skill on its own, or another skill must. If it only ever fires by hand, make it user-invoked and pay no context load.

Shared reference that two user-invoked skills both need can live in neither: a user-invoked skill cannot load another user-invoked skill. Push it to a plain file outside the skill system: external reference any skill can point at.

## How skills reach each other

There is no Skill tool to call. A skill that depends on another writes **load the `<name>` skill** and, for robustness, where that skill's `SKILL.md` lives inside this pack. The agent then loads that skill's instructions and follows them. Use this only for **model-invoked** skills: a user-invoked skill cannot be reached this way, so phrase a precondition on it as an instruction for the human ("tell the user to run `/setup-matt-pocock-skills`").

## Splitting by invocation

The invocation cut of splitting (the sequence cut lives in `SKILL.md`): split off a model-invoked skill when you have a distinct leading word that should trigger it on its own (a trigger word you actually use in your prompts), or another skill must reach it. You pay context load for the new always-loaded description, so that independent reach has to be worth it.

## Router skills

When user-invoked skills multiply past what you can remember, that piled-up cognitive load is cured by a **router skill**: one user-invoked skill that names the others and when to reach for each, so the human has one skill to remember instead of many. It can only hint, never fire them: user-invoked skills are not model-triggered, so nothing but the human can reach them.