# Skills for Real Engineers · 豆包适配版

把 [mattpocock/skills](https://github.com/mattpocock/skills)（作者 Matt Pocock，MIT 许可）适配到豆包（豆包工作 / 豆包办公客户端，以及任何读取 `SKILL.md` 的通用 Agent）的非官方版本。

- 上游仓库：<https://github.com/mattpocock/skills>
- 适配基线：`a4351dd`（上游 main，27 个正式技能：engineering 20 个 + productivity 7 个）
- 改动范围：正文保留上游英文原文，只改豆包跑不通的宿主机制（技能调用、子代理编排、bash 向导、Claude Code / Codex 专属字段），并补充中文说明、PowerShell 模板和校验脚本
- 许可：MIT，见 [LICENSE](./LICENSE) 与 [NOTICE.md](./NOTICE.md)

## 和上游比改了什么

| 上游机制 | 豆包适配版的做法 | 涉及技能 |
| --- | --- | --- |
| `Call the Skill tool with "tdd"` 这类技能工具调用 | 改成 “load the `tdd` skill” 并给出本包内的 `SKILL.md` 相对路径，模型读取后照做 | grill-with-docs、implement、implement-spec、improve-codebase-architecture、retro、tdd、triage、wayfinder、grill-me、handoff |
| 并行子代理（parallel sub-agents） | 改成单代理顺序多遍：Standards 再 Spec 两遍评审；工单按任务图逐张推进；Design It Twice 顺序做多轮设计；研究工单逐个解决 | code-review、implement-spec、improve-codebase-architecture、codebase-design（DESIGN-IT-TWICE）、research、grilling、wayfinder、ask-matt（PHASE-BOUNDARIES） |
| bash 向导与 HITL 脚本 | 新增 PowerShell 版 `template.ps1`、`hitl-loop.template.ps1`（Windows 默认），原 `.sh` 保留给 macOS/Linux | wizard、diagnosing-bugs |
| Claude Code / Codex 专属字段（`disable-model-invocation`、`argument-hint`、`agents/openai.yaml`） | 删除。用户点名才触发的 16 个技能改为在 `description` 开头加 `【仅用户点名触发】` 作为约定标记；其余 11 个保留 “Use when ...” 触发描述 | 全部 |
| `/clear`、`/compact`、`Claude → Codex` 等宿主术语 | 改成宿主中立的说法：新开对话 / 交接文件 / 压缩上下文 | ask-matt、PHASE-BOUNDARIES |
| 默认编辑 `CLAUDE.md` | 优先 `AGENTS.md`，两者都没有就创建 `AGENTS.md` | setup-matt-pocock-skills |
| 插件市场安装（`claude plugin install` / `codex plugin marketplace add`） | 换成豆包客户端的“上传技能 / 通过 URL 创建”安装说明（见下） | README |

不包含上游的 `in-progress/`、`misc/`、`deprecated/` 未正式发布技能，也不包含 `.claude-plugin/`、`.changeset/`、上游 CI 与上游的 docs 站点页面。完整适配规则、逐文件改动清单与同步上游的方法见 [docs/DOUBAO-ADAPTATION.md](./docs/DOUBAO-ADAPTATION.md)。

## 安装到豆包

**方式一：客户端上传（推荐）**

1. 下载或克隆本仓库到本地。
2. 打开豆包客户端，进入「插件·技能·伙伴」→「技能」→ 右上角「+ 添加」→「上传技能」。
3. 选中**含 `SKILL.md` 的那一层技能文件夹**（例如 `skills/engineering/tdd`），一个技能传一次。不要把整个仓库的压缩包直接上传，客户端认不出技能名。
4. 装完**新开一个会话**（技能列表在会话启动时加载）。在输入框打 `/` 或 `@` 搜索技能名，或者直接说出技能名。

**方式二：通过 URL 创建**

在豆包客户端技能页选「通过 URL 创建」，填入本仓库的 GitHub 地址。客户端能否把仓库里的多个技能都列全取决于版本，没列全时回到方式一逐个上传。

**本地 / 其他 Agent**

把 `skills/engineering/*` 与 `skills/productivity/*` 复制到 `~/.agents/skills`（或宿主使用的技能目录），也可以让 Agent 直接读取本仓库。

**建议顺序**

1. 先装 `setup-matt-pocock-skills`，在目标仓库里跑一次，配置 issue tracker、分诊标签和领域文档位置。
2. 装你常用的主流程技能。跨技能依赖要装齐：例如 `implement` 需要同时装 `tdd` 和 `code-review`。
3. 模型可自动调用的技能（`tdd`、`code-review`、`diagnosing-bugs` 等）不装也能被点名，但装上后 Agent 才能自己加载。

## 使用方法（大白话）

装好以后新开一个对话，像平时聊天那样用就行，只是开头先点个名：

1. 在输入框里打 `/` 或 `@`，会弹出装过的名字，点一个；也可以直接打字叫它，比如「用 grill-me 帮我把这个想法问清楚」。
2. 然后正常说你要干什么。它会先反问你、把不清楚的地方问明白，再动手；需要你拿主意的地方会停下来问你。

常见场景怎么叫：

- 有个想法还说不清，想让人一层层帮你问明白：叫 `grill-me`；要在自己的代码项目里边问边记下词和决定，用 `grill-with-docs`。
- 想直接把一个小功能做出来：叫 `tdd`；想先写计划再动手：依次叫 `to-spec`、`to-tickets`、`implement`。
- 代码出毛病、查不出原因：叫 `diagnosing-bugs`。
- 改完想让人再检查一遍：叫 `code-review`。
- 不知道该叫谁：叫 `ask-matt`，它会告诉你用哪个。
- 聊太长了想换个对话接着干：叫 `handoff`，它会把前面的事写成一页交接纸。
- 第一次在某个代码项目里用：先叫一次 `setup-matt-pocock-skills`，回答它几个问题，花一两分钟。

有两点心里有数就行：有的名字你不用叫它也会自己出来帮忙（比如 `tdd`、`code-review`），有的必须你亲自叫（比如 `grill-me`、`implement`）；另外有些名字要跟搭档一起装才完整，比如 `implement` 还要装上 `tdd` 和 `code-review`，`grill-me` 还要装上 `grilling`，清单里「跨技能依赖」那一列写的就是它的搭档。

## 技能清单（27 个）

### Engineering（20 个）

用户点名（11 个）：

| 技能 | 一句话 | 跨技能依赖 |
| --- | --- | --- |
| `ask-matt` | 不知道该用哪个技能或哪条流程时的路由器 | 无 |
| `grill-with-docs` | 追问式对齐需求，同时维护 `GLOSSARY.md` 和 ADR | grilling、domain-modeling |
| `triage` | 把 issue 与外部 PR 沿分诊角色状态机推进，产出可直接交给 Agent 的说明 | grilling、domain-modeling（按需） |
| `improve-codebase-architecture` | 扫描代码库找深化机会，出 HTML 报告，再围绕你选中的项追问设计 | codebase-design、grilling、domain-modeling |
| `setup-matt-pocock-skills` | 每个仓库首次使用前跑一次：配置 issue tracker、分诊标签、领域文档位置 | 无 |
| `to-spec` | 把当前对话整理成 spec 并发到 issue tracker | 无 |
| `to-tickets` | 把计划 / spec / 对话拆成带阻塞关系的 tracer-bullet 工单 | 无 |
| `implement` | 按 spec 或工单实现一项工作：改行为前加载 tdd，完成后加载 code-review | tdd、code-review |
| `implement-spec` | 一次性实现整份 spec：在一条集成分支上按任务图逐张工单推进 | tdd、code-review |
| `wayfinder` | 把超出单次会话容量的大块工作规划成决策工单地图，一次解决一个 | research、prototype、grilling、domain-modeling |
| `retro` | 对一次编码会话做复盘，按严重程度给出环境改进建议 | writing-for-agents |

模型可自动调用（9 个）：

| 技能 | 一句话 | 跨技能依赖 |
| --- | --- | --- |
| `prototype` | 做用完即弃的原型来回答设计问题（状态 / 逻辑 HTML，或可切换的 UI 变体） | 无 |
| `diagnosing-bugs` | 难 bug 与性能回退的诊断循环：先建能变红的紧反馈回路，再最小化、假设、埋点、修复、回归 | 无 |
| `research` | 对高可信一手来源做调研，把带引用的结论写成仓库里的 Markdown | 无 |
| `tdd` | 红-绿-重构的测试驱动开发，一次一个垂直切片 | codebase-design（接口形状存疑时参考） |
| `domain-modeling` | 主动维护项目领域模型：挑战术语、压力测试边界场景、更新 `GLOSSARY.md` 与 ADR | 无 |
| `codebase-design` | 深模块设计的共享词汇与原则（module / interface / depth / seam / adapter / leverage / locality） | 无 |
| `code-review` | 从固定基点审查变更的两个轴：Standards 与 Spec；两遍顺序执行后并列汇报，不合并重排 | 无 |
| `pr` | PR 正文的写法：最小可视化摘要、前后证据、合并风险判断 | 无 |
| `wizard` | 生成交互式向导脚本（Windows PowerShell 用 `template.ps1`，macOS/Linux 用 `template.sh`） | 无 |

### Productivity（7 个）

用户点名（5 个）：

| 技能 | 一句话 | 跨技能依赖 |
| --- | --- | --- |
| `grill-me` | 无状态版追问式访谈，打磨一个计划或设计（不写文档） | grilling |
| `handoff` | 把当前对话压缩成交接文档，供下一个 Agent 或新会话接手 | 无 |
| `teach` | 用当前目录做教学工作区，跨多次会话教一个概念或技能 | 无 |
| `to-questionnaire` | 把需要别人回答的决策做成一份问卷 | 无 |
| `wait-what` | 上一段没听懂时，让 Agent 用大白话重讲一遍 | 无 |

模型可自动调用（2 个）：

| 技能 | 一句话 | 跨技能依赖 |
| --- | --- | --- |
| `grilling` | 追问式访谈的底层原语：按轮次推进设计树，每轮只问当前能问的前沿问题 | 无 |
| `writing-for-agents` | 写给 Agent 看的文档的写法：技能、`AGENTS.md` / `CLAUDE.md`、指针文档 | 无 |

各技能目录内的 `README.md` 也有同样的清单：[skills/engineering/README.md](./skills/engineering/README.md)、[skills/productivity/README.md](./skills/productivity/README.md)。

## 跨技能加载约定

技能正文里出现 **load the `X` skill** 时，意思是：先在已安装技能里找到 `X` 并读取其 `SKILL.md`；没装就从本仓库 `skills/engineering/X/SKILL.md` 或 `skills/productivity/X/SKILL.md` 读取，然后照做。写这套约定时只引用“模型可自动调用”的技能（`tdd`、`code-review`、`codebase-design`、`diagnosing-bugs`、`domain-modeling`、`grilling`、`prototype`、`research`、`writing-for-agents`、`pr`、`wizard`）。

`ask-matt` 里出现的 `/grill-with-docs`、`/tdd` 等是技能名的简写：在豆包客户端里就是输入 `/` 或 `@` 选中的那个技能。

## 校验

无需安装依赖，Node.js 22+：

```bash
node scripts/check-frontmatter.mjs
node scripts/check-doubao-adaptation.mjs
# 或
npm run check
```

- `check-frontmatter.mjs`：每个 `SKILL.md` 必须有 `name` 与 `description`，`name` 与文件夹同名，且禁止 Claude Code / Codex 专属字段与 `agents/openai.yaml`。
- `check-doubao-adaptation.mjs`：扫描残留的宿主专属表述，核对 “load the `X` skill” 引用的技能都存在，并统计用户点名 / 模型可自动调用的技能数量。

## 致谢与声明

- 技能内容、思路与英文原文来自 Matt Pocock 的 [mattpocock/skills](https://github.com/mattpocock/skills)，MIT 许可。
- `skills/engineering/pr/CREDITS.md` 保留上游对 Dex Horthy / Humanlayer 的署名。
- 本仓库是非官方适配版，与 Matt Pocock 无隶属关系，也未获其背书。上游更新后同步方法见 [docs/DOUBAO-ADAPTATION.md](./docs/DOUBAO-ADAPTATION.md)。