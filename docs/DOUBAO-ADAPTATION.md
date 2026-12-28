# 豆包适配规范

本文件说明 [mattpocock/skills](https://github.com/mattpocock/skills) 到豆包（Doubao）技能宿主的适配规则、相对上游 `a4351dd` 的逐文件改动、跨技能依赖，以及同步上游的方法。

## 1. 目标宿主与取舍

上游技能面向 Claude Code / Codex 设计，依赖四类宿主机制：`Skill tool` 技能调用、并行子代理（sub-agents）、`disable-model-invocation` / `agents/openai.yaml` 等 frontmatter 字段、bash 脚本向导。

豆包（豆包工作 / 豆包办公客户端）公开的技能机制是：

- 一个技能 = 一个文件夹，内含 `SKILL.md`，开头是 YAML 格式的 `name` 与 `description`；
- 安装方式：「插件·技能·伙伴 → 技能 → + 添加 → 上传技能」（选含 `SKILL.md` 的那一层文件夹），或「通过 URL 创建」；
- 在输入框打 `/` 或 `@` 选技能，或直接点名；新装技能要新开会话才会出现在列表里；
- 公开文档里没有 `Skill tool`、并行子代理、`/clear`、`/compact` 这类宿主能力。

适配取舍：

- 技能正文保留上游英文原文，只做机制性改写，不整段翻译：与上游 diff 最小、可逐行对照，中文说明集中在根目录 `README.md`、两个 bucket 的 `README.md` 和本文件。
- 只保留上游正式发布的 27 个技能（engineering 20 + productivity 7）。不引入 `in-progress/`、`misc/`、`deprecated/`、`.claude-plugin/`、`.changeset/`、`.github/`、`.out-of-scope/`、`.agents/`、上游 `docs/`、`CHANGELOG.md`、`CONTRIBUTING.md`、`GLOSSARY.md`、`SCOPE.md`。

## 2. 约定

### 2.1 Frontmatter

- 只保留 `name` 与 `description`（`pr` 技能保留上游的 `metadata.credits`）。`name` 必须与文件夹同名。
- **用户点名（仅人工触发）**：`description` 以 `【仅用户点名触发】` 开头，后面是一句话摘要，不写触发词列表。这是本仓库的约定标记：豆包没有公开的强制字段，靠 `description` 告诉模型不要自动触发。
- **模型可自动调用**：`description` 保留上游的 “Use when ...” 触发描述，不加前缀。Agent 可以自己加载，其它技能也可以引用它。
- 禁止出现：`disable-model-invocation`、`argument-hint`、`allowed-tools`、`user-invocable`、`agents/openai.yaml`。

### 2.2 跨技能加载

- 不再写 `Call the Skill tool with "tdd"`。统一写成 **load the `tdd` skill**，并在括号里给出本包内的 `SKILL.md` 相对路径，例如 ``load the `tdd` skill (`skills/engineering/tdd/SKILL.md`)``。
- 被引用的技能只能是**模型可自动调用**的 11 个：`tdd`、`code-review`、`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grilling`、`prototype`、`research`、`writing-for-agents`、`pr`、`wizard`。
- 用户点名技能不能加载另一个用户点名技能。像 `setup-matt-pocock-skills` 这种前置条件，写成给用户的指令：“tell the user to run `/setup-matt-pocock-skills`”。在豆包客户端里，用户就是在输入框打 `/` 或 `@` 选中它。
- `ask-matt` 里的 `/grill-with-docs`、`/tdd` 等是给用户看的技能名简写，不是宿主命令。

### 2.3 并行子代理 → 顺序多遍

| 技能 | 上游做法 | 适配版做法 |
| --- | --- | --- |
| `code-review` | Standards / Spec 两个并行子代理 | 顺序两遍：先写 Standards 报告，再从同一组 diff 与 spec 起步做 Spec 遍；最后并列汇总，不合并重排 |
| `implement-spec` | 多个 implementer / merger 子代理在就绪前沿并行 | 单代理按任务图逐张工单：认领 → 加载 `tdd` → 提交 → 关闭工单 → 重算前沿 |
| `improve-codebase-architecture` | 起子代理逛代码库；design-it-twice 并行子代理 | 专门的探索遍（可新开对话）；design-it-twice 改为顺序多轮设计 |
| `codebase-design/DESIGN-IT-TWICE.md` | 3+ 个并行子代理各给一个约束 | 3+ 轮顺序设计，每轮写完一个完整方案再进入下一轮 |
| `research` / `wayfinder` / `grilling` | 派子代理/后台代理去查 | 当前会话直接查；内容多时新开对话（或宿主确有子代理且用户允许时再用） |
| `ask-matt` / `PHASE-BOUNDARIES.md` | `/clear`、`/compact`、Subagent | New conversation、Compact、Subagent / fresh session |

### 2.4 脚本：PowerShell 优先，bash 保留

- `wizard`：新增 `template.ps1`（PowerShell 7+，Windows 默认），保留 `template.sh` 给 macOS/Linux。两套模板的库都在 `STAGES` 标记之前，不要手改库；阶段 API：
  - PowerShell：`Show-Banner`、`Start-Stage`、`Say`/`Step`/`Note`/`Warn`、`Open-Url`、`Ask`/`AskSecret`、`Write-Env`、`Set-Secret`/`Set-Var`、`Read-Pause`/`Read-Confirm`、`Show-Finish`；作者设置 `$script:TotalStages`。
  - Bash：`stage`、`say`/`step`、`open_url`、`ask`/`ask_secret`、`write_env`、`set_secret`/`set_var`、`pause`/`confirm`；作者设置 `TOTAL_STAGES`。
- `diagnosing-bugs`：新增 `scripts/hitl-loop.template.ps1`，`hitl-loop.template.sh` 保留。
- PowerShell 语法校验：
  ```powershell
  $errors = $null
  [void][System.Management.Automation.Language.Parser]::ParseFile((Resolve-Path .\wizard.ps1), [ref]$null, [ref]$errors)
  $errors
  ```
  `$errors` 必须为空。`AskSecret` 在 stdin 被重定向（管道、自动化）时自动退回普通输入，交互终端里才用隐藏输入。

### 2.5 宿主文件约定

- `setup-matt-pocock-skills` 优先编辑已存在的 `AGENTS.md`，其次 `CLAUDE.md`，都没有就创建 `AGENTS.md`（上游是相反顺序）。
- 其它提到 `CLAUDE.md` 的地方保留原文：作为通用 Agent 约定文档名不影响豆包使用。

## 3. 相对上游 `a4351dd` 的改动清单

**所有 27 个 SKILL.md**：frontmatter 去掉 `disable-model-invocation` / `argument-hint`；16 个用户点名技能的 `description` 加 `【仅用户点名触发】` 前缀；顺手修正 4 处描述（code-review、implement-spec、research、wizard）。**所有 `agents/openai.yaml`（27 个）删除**。

| 文件 | 改动 |
| --- | --- |
| `skills/engineering/grill-with-docs/SKILL.md` | `Skill tool ×2` → 加载 `grilling` 与 `domain-modeling`，并说明边追问边写文档 |
| `skills/engineering/implement/SKILL.md` | `Skill tool` 调用 → 加载 `tdd`、`code-review`（附路径） |
| `skills/engineering/implement-spec/SKILL.md` | 全文改写为单代理顺序任务图流程 |
| `skills/engineering/improve-codebase-architecture/SKILL.md` | 4 处：加载 `codebase-design`；子代理探索 → 专门探索遍/新对话；加载 `grilling` + `domain-modeling`；design-it-twice 改为顺序轮次 |
| `skills/engineering/code-review/SKILL.md` | 全文改写为 Standards → Spec 顺序两遍，提示词内容保留 |
| `skills/engineering/codebase-design/SKILL.md` | “并行子代理” → “顺序设计轮次” |
| `skills/engineering/codebase-design/DESIGN-IT-TWICE.md` | 全文改写为顺序设计轮次，保留 4 种设计约束与输出格式 |
| `skills/engineering/research/SKILL.md` | 去掉 “background agent”，改为新对话/可选委派 |
| `skills/engineering/retro/SKILL.md` | 加载 `writing-for-agents` |
| `skills/engineering/tdd/SKILL.md` | 加载 `codebase-design` |
| `skills/engineering/triage/SKILL.md` | 加载 `grilling` + `domain-modeling` |
| `skills/engineering/wayfinder/SKILL.md` | 6 处：research / prototype / grilling 类型的加载方式；绘制地图步骤 1 与 5；推进地图步骤 3 |
| `skills/engineering/ask-matt/SKILL.md` | `/clear`、`/compact`、子代理/后台代理、并行 implementer、bash 向导等表述宿主中立化 |
| `skills/engineering/ask-matt/PHASE-BOUNDARIES.md` | 全文重写为宿主中立版：New conversation / Compact / Subagent / fresh session |
| `skills/engineering/setup-matt-pocock-skills/SKILL.md` | 编辑文件选择规则：`AGENTS.md` 优先 |
| `skills/engineering/setup-matt-pocock-skills/domain.md` | `/domain-modeling` 等斜杠写法改为技能名 |
| `skills/engineering/setup-matt-pocock-skills/issue-tracker-github.md` | “the repo these skills come from” 改为 “the upstream `mattpocock/skills` repo” |
| `skills/engineering/diagnosing-bugs/SKILL.md` + 新增 `scripts/hitl-loop.template.ps1` | HITL 脚本同时给 PowerShell 与 bash 版本 |
| `skills/engineering/wizard/SKILL.md` + 新增 `template.ps1` | 重写为 PowerShell 优先、bash 保留；新增 PowerShell 模板 |
| `skills/productivity/grill-me/SKILL.md` | 加载 `grilling` |
| `skills/productivity/grilling/SKILL.md` | 子代理查事实 → 自己用工具查，必要时新开对话 |
| `skills/productivity/handoff/SKILL.md` | “call the Skill tool” → “load” |
| `skills/productivity/writing-for-agents/SKILL.md` | 一处 “subagent dispatch” 补成 “fresh session / sub-agent dispatch” |
| `skills/productivity/writing-for-agents/SKILL-MECHANICS.md` | 全文重写：说明豆包下的 invocation 约定与技能互载 |
| `skills/engineering/README.md`、`skills/productivity/README.md` | 重写为中文清单表（触发方式、一句话、依赖） |
| 新增 | `README.md`、`NOTICE.md`、`AGENTS.md`、`package.json`、`.gitignore`、`docs/DOUBAO-ADAPTATION.md`、`scripts/check-frontmatter.mjs`、`scripts/check-doubao-adaptation.mjs` |
| 未收录 | `.claude-plugin/`、`.changeset/`、`.github/`、`.out-of-scope/`、`.agents/`、`docs/`（上游）、`skills/in-progress/`、`skills/misc/`、`skills/deprecated/`、`CHANGELOG.md`、`CONTRIBUTING.md`、`GLOSSARY.md`、`SCOPE.md`、`package-lock.json`、`scripts/`（上游） |

## 4. 跨技能依赖

“load the `X` skill” 引用关系（箭头指向被加载的模型可自动调用技能）：

```
grill-with-docs   -> grilling, domain-modeling
implement         -> tdd, code-review
implement-spec    -> tdd, code-review
improve-codebase-architecture -> codebase-design, grilling, domain-modeling
retro             -> writing-for-agents
tdd               -> codebase-design
triage            -> grilling, domain-modeling
wayfinder         -> research, prototype, grilling, domain-modeling
grill-me          -> grilling
```

没有出边的技能不依赖其它技能。`ask-matt` 只是把用户路向其它技能，不加载它们。安装时把依赖装齐；没装时按技能里写的相对路径到本仓库读取。

## 5. 同步上游

1. 拉取上游 `mattpocock/skills` 的新提交，与 `NOTICE.md` 里记录的基线做 diff。
2. 对每个有改动的技能：把上游改动合进本仓库对应文件，**保留** `Doubao adaptation` 段落、`【仅用户点名触发】` 前缀和 “load the `X` skill” 写法；上游新增的 `Skill tool` 调用、并行子代理、bash 段落按本文件第 2 节规则改写；上游新增的 `agents/openai.yaml` 不要带进来。
3. 上游新增或删除正式技能时，同步更新：`README.md` 技能清单、两个 bucket 的 `README.md`、本文件第 3 节、`package.json` 说明里的数量，以及 `scripts/check-frontmatter.mjs` 顶部的期望计数。
4. 更新 `NOTICE.md` 的基线 commit 与日期。
5. 运行 `npm run check`，全部通过再提交。

## 6. 已知限制

- **触发隔离靠约定**：`【仅用户点名触发】` 只是 `description` 里的文字，豆包若没有强制字段，无法从机制上禁止模型自动触发；若之后客户端支持类似 `disable-model-invocation` 的字段，可另行补充，但保留前缀。
- **无并行子代理**：原本并行的部分改为顺序多遍，耗时略长；隔离效果靠“先写下来再进入下一遍”或“新开对话”。
- **`/clear`、`/compact`**：用新开对话、`handoff` 交接文档替代。
- **安装界面**：菜单路径与按钮名称以你所用豆包客户端当前版本为准。
- **PowerShell 模板**：以 PowerShell 7（`pwsh`）为准；Windows PowerShell 5.1 没有完整验证。