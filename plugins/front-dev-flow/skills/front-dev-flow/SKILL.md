---
name: front-dev-flow
description: 用于在已有 Vue、Nuxt、React 或 Next.js Git 仓库中按 front-dev-flow 完成前端开发需求。触发于用户要求完成前端需求、修复 Bug、根据 Figma 或截图实现 UI、补充测试、重构、性能优化、生成计划、继续任务、检查环境或交付报告时；限定调用名为 $front-dev-flow:front-dev-flow。
---

# front-dev-flow

限定调用名：`$front-dev-flow:front-dev-flow`。

## 职责

在已有 Git 仓库中交付前端需求。主流程负责仓库预检、任务设置、需求澄清、两次审批、实施计划、TDD 编排、独立验收、代码审查、整分支评估、交付报告和恢复。

只处理 Vue、Nuxt、React、Next.js 及目标前端应用直接依赖的共享前端包。不得创建新项目，不得修改无关后端或无关应用。

## 运行原则

1. 全部用户沟通和交付文档默认使用中文。
2. 首次写入前必须确认当前目录是 Git 仓库且处于具名分支。
3. 只建议安全分支名称，不创建、切换、重命名或删除 Git 分支。
4. 所有 Git 操作只读，允许 `status`、`diff`、`log`、`show`、`merge-base`，禁止 `add`、`commit`、`checkout`、`stash`、`reset`、`clean`、`fetch`、`pull`、`push`、`merge`、`rebase`、`worktree` 等会改变状态的命令。
5. 用户确认任务设置后，正式产物只写入 `docs/feature/<safe-branch-name>/`。
6. 编码前必须完成需求方案审批和计划与用例审批。任一审批对象发生实质变化，审批立即失效。
7. 所有可执行代码遵循 RED、Verify RED、GREEN、Verify GREEN、REFACTOR。
8. 实施、Playwright、视觉验收、代码审查和整分支评估在可用时由独立角色执行；不可用时进入 `WAITING_USER`，不得降级为自测自审后声称完整交付。
9. `COMPLETED` 前，P0/P1/P2 必须清零，或用户明确接受 `PARTIAL`。
10. 凭证、真实个人数据、认证状态和无法脱敏证据不得写入仓库。

## 三种专项模式

- 只读分析模式：只分析仓库、需求、环境或分支，不修改仓库，不生成完整交付结论。
- 独立专项交付模式：用户直接要求专项范围写入代码、测试或报告时，先执行同主流程一致的预检和双审批，只交付获批专项范围。
- 受托执行模式：作为 `$front-dev-flow:front-dev-flow` 父任务的子任务执行，只返回专项结果、证据路径、风险和阻断，不自行结束父任务。

## 阶段

### 0. 仓库与能力预检

读取仓库规则、锁文件、包管理器、框架、工作区、目标应用、已有改动、测试命令、Storybook、Playwright、Figma 和多智能体能力。记录任务开始时的 `HEAD`、已提交差异、暂存、未暂存和未跟踪基线。

如果不是 Git 仓库、处于游离 HEAD、无法唯一识别目标应用、用户已有改动与候选范围重叠，进入 `WAITING_USER`。

### 1. 任务设置

根据任务类型建议小写 ASCII kebab-case 安全名称，前缀限定为 `feature-`、`fix-`、`refactor-`、`perf-`、`test-`、`docs-` 或 `chore-`。向用户展示名称依据、当前真实 Git 分支和最终路径 `docs/feature/<safe-branch-name>/`。

用户确认后才创建产物目录，并初始化 `requirements.md`、`design.md`、`implementation-plan.md`、`test-case.md`、`delivery-report.md` 和 `evidence/`；存在 Figma 输入时再创建 `figma.md`，适用视觉验收时创建 `figma-validation.md`。

支持 MCP Apps 的宿主中，使用 `initialize_task_artifacts` 工具创建目录和状态文件；无 UI 或工具不可用时，按同一结构以 Markdown 流程执行，并记录降级原因。工具只能写入获批的 `docs/feature/<safe-branch-name>/`。

`initialize_task_artifacts` 必须带 `userConfirmedTaskSettings=true`，只能在用户确认任务设置后调用；不得由执行者自行补填该确认。

### 2. 需求澄清与审批一

持续把原始需求、资料索引、澄清问答、范围、非目标、验收标准写入 `requirements.md`。在 `design.md` 中写明行为、UI、数据流、异常、风险、复用分析和影响预览。

用户明确批准当前 `design.md` 版本后，才能进入计划阶段。

支持 MCP Apps 的宿主中，使用 `record_approval` 工具记录审批，审批必须绑定用户看到的 `design.md` 文档版本；无工具时在对话和 `evidence/` 中记录等价审批证据。

`record_approval` 必须带 `userConfirmedApproval=true`，只能在用户明确批准当前完整审批对象后调用。

### 3. 计划、用例与审批二

在 `implementation-plan.md` 写明文件级步骤、任务契约、可写范围、只读范围、禁止范围、依赖、质量门、命令、外部副作用和证据要求。在 `test-case.md` 写明需求到测试的映射、前置条件、步骤、预期结果和 RED/GREEN 证据。

用户一次性批准计划与用例包后，才能编码、安装依赖或执行有副作用命令。

第二次审批同样使用 `record_approval` 绑定 `implementation-plan.md` 与 `test-case.md` 的当前版本。任一审批成员实质变化时，计划审批整体失效。

### 4. 实施与独立验收

按计划执行 TDD。运行目标工作区及受影响前端依赖范围内的 lint、类型检查、构建、单元、组件和集成测试。

E2E 必须形成明确结论：适用时执行 `$front-dev-flow:playwright-e2e-validation` 并输出测试报告证据；不执行时必须记录不执行原因。Storybook/Figma 对比必须形成明确结论：存在 Figma 或 UI 真相源时执行 `$front-dev-flow:storybook-figma-validation`；不执行时必须记录缺少真相源、无 UI 改动或能力阻断等原因。

支持 MCP Apps 的宿主中，每个已执行或获批不适用的质量门都使用 `record_quality_gate` 记录名称、状态、摘要和证据路径；发现失败、阻断或未执行时不得省略记录。

### 5. 审查、分支评估与交付

调用独立代码审查并修复 P0/P1/P2。最终调用 `$front-dev-flow:branch-change-test-assessment` 分析当前分支相对默认分支的提交、暂存、未暂存和未跟踪改动。生成 `delivery-report.md` 和交付摘要。

`delivery-report.md` 必须承接整分支评估结论，明确包含“改动背景”“改动范围”“影响范围”“是否建议测试”和“测试用例”。请求 `COMPLETED` 前，`branch-change-test-assessment`、`playwright-e2e-validation` 和 `storybook-figma-validation` 必须作为质量门记录；E2E 或 Storybook/Figma 对比若已执行通过，必须提供报告证据路径，未执行则必须在质量门摘要中说明原因。终态裁决输入必须提供上述整分支评估详情。

支持 MCP Apps 的宿主中，代码审查、视觉验收和整分支评估发现的问题必须使用 `record_review_finding` 记录。请求 `COMPLETED` 前必须调用 `finalize_delivery`；若工具返回 `accepted=false`，只能继续修复、请求用户裁决 `PARTIAL`，或进入 `WAITING_USER`，不得手写报告绕过终态裁决。

`finalize_delivery` 必须带 `userConfirmedTerminalState=true`，只能在用户确认终态请求或接受 `PARTIAL`、`BLOCKED`、`CANCELLED` 后调用。

## 发布自检

每次修改 skill 名称、描述、默认提示词、路由规则或内置来源时，必须执行插件自检：

1. 校验 `skills/routing-golden-prompts.json`，覆盖直接请求、间接请求、边界请求和负向请求，负向准确性优先于扩大触发范围。
2. 校验 `skills/sources.json`，每个内置 skill 都必须记录来源类型、许可证、修改摘要、文件清单和 `sha256` 内容校验。
3. 校验插件 manifest、repo-local marketplace、14 个内置 skill 和插件内 skill 路径下的两个专项 skill。
4. 在全新任务中验证 `$front-dev-flow:*` 限定调用解析到当前插件内置副本；无法做安装态验证时必须在交付报告中标记缺口，不能声明完整发布。

## 终态

- `COMPLETED`：批准范围全部实现，适用门禁通过或有获批不适用理由，P0/P1/P2 清零，资源与外部状态收敛，报告与证据完整。
- `PARTIAL`：用户明确接受仍有能力缺口、未完成项或 P0/P1/P2 的部分成果。
- `BLOCKED`：缺少资料、权限、能力、审批、真实联调或规则裁决，用户明确选择结束。
- `CANCELLED`：用户明确取消，执行者、进程、浏览器、临时数据和外部副作用已安全停止或清理。

`WAITING_USER` 不是终态，不得因等待自动变为 `BLOCKED`。
