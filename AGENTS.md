# 维护说明（给 Agent）

本仓库是 [mattpocock/skills](https://github.com/mattpocock/skills) 的非官方豆包（Doubao）适配版。动手前先读 [docs/DOUBAO-ADAPTATION.md](./docs/DOUBAO-ADAPTATION.md)。

## 结构

- `skills/engineering/`（20 个）与 `skills/productivity/`（7 个）只放上游正式发布的技能；每个技能一个文件夹，内含 `SKILL.md` 与可选的辅助文档、脚本。
- 不放 `agents/openai.yaml`、`disable-model-invocation`、`argument-hint`、`allowed-tools` 等 Claude Code / Codex 专属字段。
- 不放上游的 `in-progress/`、`misc/`、`deprecated/`、`.claude-plugin/`、`.changeset/`。

## 规则

- 每个 `SKILL.md` 的 frontmatter 只保留 `name` 与 `description`（`pr` 保留 `metadata.credits`）；`name` 必须与文件夹同名。
- **用户点名**技能：`description` 以 `【仅用户点名触发】` 开头。**模型可自动调用**技能：保留 “Use when ...” 触发描述，不加前缀。
- 技能之间不写 “Call the Skill tool”。写 “load the `x` skill”，并附本包内相对路径。只能引用模型可自动调用的技能（`tdd`、`code-review`、`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grilling`、`prototype`、`research`、`writing-for-agents`、`pr`、`wizard`）。
- 不假设宿主有并行子代理：需要独立视角时写成顺序多遍（见 `code-review`、`DESIGN-IT-TWICE`），或提示“宿主支持且用户允许时再用子代理”。
- 交互式脚本给 PowerShell 与 bash 两个版本；PowerShell 以 `wizard/template.ps1` 的库为准，不要手改 `STAGES` 以上的库。
- 改动后运行 `npm run check`（即 `node scripts/check-frontmatter.mjs` 与 `node scripts/check-doubao-adaptation.mjs`）。
- 同步上游时保留 `Doubao adaptation` 段落与上述约定，方法见 docs/DOUBAO-ADAPTATION.md 第 5 节。

## 路由与清单

- `skills/engineering/ask-matt/SKILL.md` 是用户点名技能的路由器。新增、改名或调整用户可点名技能时，同步更新它，以及根目录 `README.md`、两个 bucket 的 `README.md` 和 `scripts/check-frontmatter.mjs` 里的期望计数。