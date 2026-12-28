# Productivity 技能（7 个）

通用的日常工作流技能，不限于写代码。按触发方式分两组：

- **用户点名**：`description` 以 `【仅用户点名触发】` 开头，不会自动触发。在豆包输入框输入 `/` 或 `@` 选技能，或直接说出技能名。
- **模型可自动调用**：`description` 带 "Use when ..." 触发描述，任务匹配时 Agent 会自己加载。

## 用户点名（5）

| 技能 | 一句话 | 跨技能依赖 |
| --- | --- | --- |
| [grill-me](./grill-me/SKILL.md) | 无状态版追问式访谈，打磨一个计划或设计（不写文档） | grilling |
| [handoff](./handoff/SKILL.md) | 把当前对话压缩成交接文档，供下一个 Agent 或新会话接手 | 无 |
| [teach](./teach/SKILL.md) | 用当前目录做教学工作区，跨多次会话教一个概念或技能 | 无 |
| [to-questionnaire](./to-questionnaire/SKILL.md) | 把需要别人回答的决策做成一份问卷 | 无 |
| [wait-what](./wait-what/SKILL.md) | 上一段没听懂时，让 Agent 用大白话重讲一遍 | 无 |

## 模型可自动调用（2）

| 技能 | 一句话 | 跨技能依赖 |
| --- | --- | --- |
| [grilling](./grilling/SKILL.md) | 追问式访谈的底层原语：按轮次推进设计树，每轮只问当前能问的前沿问题 | 无 |
| [writing-for-agents](./writing-for-agents/SKILL.md) | 写给 Agent 看的文档的写法：技能、`AGENTS.md` / `CLAUDE.md`、指针文档 | 无 |

> 补充：`grilling/SKILL.md` 会用到 `GLOSSARY.md` 词汇；`writing-for-agents/SKILL-MECHANICS.md` 说明了本适配版如何用 `description` 前缀区分“用户点名”和“模型可自动调用”，以及技能之间如何互相加载。