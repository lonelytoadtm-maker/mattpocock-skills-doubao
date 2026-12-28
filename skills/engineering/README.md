# Engineering 技能（20 个）

日常写代码用的技能。按触发方式分两组：

- **用户点名**：`description` 以 `【仅用户点名触发】` 开头，不会自动触发。在豆包输入框输入 `/` 或 `@` 选技能，或直接说出技能名。
- **模型可自动调用**：`description` 带 "Use when ..." 触发描述，任务匹配时 Agent 会自己加载。

## 用户点名（11）

| 技能 | 一句话 | 跨技能依赖 |
| --- | --- | --- |
| [ask-matt](./ask-matt/SKILL.md) | 不知道该用哪个技能或哪条流程时的路由器 | 无 |
| [grill-with-docs](./grill-with-docs/SKILL.md) | 追问式对齐需求，同时维护 `GLOSSARY.md` 和 ADR | grilling、domain-modeling |
| [triage](./triage/SKILL.md) | 把 issue 与外部 PR 沿分诊角色状态机推进，产出可直接交给 Agent 的说明 | grilling、domain-modeling（按需） |
| [improve-codebase-architecture](./improve-codebase-architecture/SKILL.md) | 扫描代码库找深化机会，出 HTML 报告，再围绕你选中的项追问设计 | codebase-design、grilling、domain-modeling |
| [setup-matt-pocock-skills](./setup-matt-pocock-skills/SKILL.md) | 每个仓库首次使用前跑一次：配置 issue tracker、分诊标签、领域文档位置 | 无 |
| [to-spec](./to-spec/SKILL.md) | 把当前对话整理成 spec 并发到 issue tracker | 无 |
| [to-tickets](./to-tickets/SKILL.md) | 把计划 / spec / 对话拆成带阻塞关系的 tracer-bullet 工单 | 无 |
| [implement](./implement/SKILL.md) | 按 spec 或工单实现一项工作：改行为前加载 tdd，完成后加载 code-review | tdd、code-review |
| [implement-spec](./implement-spec/SKILL.md) | 一次性实现整份 spec：在一条集成分支上按任务图逐张工单推进 | tdd、code-review |
| [wayfinder](./wayfinder/SKILL.md) | 把超出单次会话容量的大块工作规划成决策工单地图，一次解决一个 | research、prototype、grilling、domain-modeling |
| [retro](./retro/SKILL.md) | 对一次编码会话做复盘，按严重程度给出环境改进建议 | writing-for-agents |

## 模型可自动调用（9）

| 技能 | 一句话 | 跨技能依赖 |
| --- | --- | --- |
| [prototype](./prototype/SKILL.md) | 做用完即弃的原型来回答设计问题（状态 / 逻辑 HTML，或可切换的 UI 变体） | 无 |
| [diagnosing-bugs](./diagnosing-bugs/SKILL.md) | 难 bug 与性能回退的诊断循环：先建能变红的紧反馈回路，再最小化、假设、埋点、修复、回归 | 无 |
| [research](./research/SKILL.md) | 对高可信一手来源做调研，把带引用的结论写成仓库里的 Markdown | 无 |
| [tdd](./tdd/SKILL.md) | 红-绿-重构的测试驱动开发，一次一个垂直切片 | codebase-design（接口形状存疑时参考） |
| [domain-modeling](./domain-modeling/SKILL.md) | 主动维护项目领域模型：挑战术语、压力测试边界场景、更新 `GLOSSARY.md` 与 ADR | 无 |
| [codebase-design](./codebase-design/SKILL.md) | 深模块设计的共享词汇与原则（module / interface / depth / seam / adapter / leverage / locality） | 无 |
| [code-review](./code-review/SKILL.md) | 从固定基点审查变更的两个轴：Standards 与 Spec；两遍顺序执行后并列汇报，不合并重排 | 无 |
| [pr](./pr/SKILL.md) | PR 正文的写法：最小可视化摘要、前后证据、合并风险判断 | 无 |
| [wizard](./wizard/SKILL.md) | 生成交互式向导脚本（Windows PowerShell 用 `template.ps1`，macOS/Linux 用 `template.sh`），带人完成只有人能做的步骤 | 无 |

> 说明：`implement`、`implement-spec` 等技能里的 “load the `tdd` skill” 表示去读 `tdd` 的 `SKILL.md` 并照做。若 `tdd` 没安装，按技能里给出的相对路径到本仓库读取。完整约定见根目录 [docs/DOUBAO-ADAPTATION.md](../../docs/DOUBAO-ADAPTATION.md)。