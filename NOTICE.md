# NOTICE

本仓库是 Matt Pocock 的 [mattpocock/skills](https://github.com/mattpocock/skills) 的非官方豆包（Doubao）适配版。

- 上游版权：Copyright (c) 2026 Matt Pocock，MIT License，全文见 [LICENSE](./LICENSE)
- 上游基线：commit `a4351dd`（main 分支，2026-12-27）
- 修改说明：本仓库基于上述基线，为适配豆包技能宿主而修改：重写了依赖 Claude Code / Codex 宿主机制的指令（技能工具调用、并行子代理编排、bash 向导、frontmatter 字段等），新增 PowerShell 模板、中文 README 与校验脚本。逐文件差异见 [docs/DOUBAO-ADAPTATION.md](./docs/DOUBAO-ADAPTATION.md)。
- 上游署名保留：`skills/engineering/pr/CREDITS.md` 中 Dex Horthy / Humanlayer 的署名原样保留。
- 本仓库与 Matt Pocock 无隶属关系，也未获其背书。