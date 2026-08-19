# front-dev-flow Codex 插件说明文档

本仓库交付的是一个可在 Codex 中安装的前端交付流程插件，插件名为 `front-dev-flow`，版本为 `1.0.1+codex.20260818`。  
插件实现采用**主技能 + 独立技能 + MCP 工具 + Plugin UI**的组合架构，目标是把前端需求从“开始到交付”变成可审计、可恢复、可验证的闭环。

## 1. 插件定位与范围

- 适用场景：在已有 Git 仓库中处理 Vue / Nuxt / React / Next.js 前端需求。
- 支持的任务：新功能、缺陷修复、重构、性能优化、测试补充、文档与配置变更。
- 不做的事情：不创建新项目、不执行 Git 提交/推送/部署、 不直接修改无关后端服务。
- 核心价值：统一任务设置、双重审批、TDD、独立验收、分支评估、证据留痕和终态裁决。

## 2. 插件结构

核心文件位于：
- 插件根目录：[plugins/front-dev-flow](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow)
- Plugin Manifest：[.codex-plugin/plugin.json](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/.codex-plugin/plugin.json)
- MCP 配置：[.mcp.json](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/.mcp.json)
- MCP 服务入口：[server/src/index.ts](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/server/src/index.ts)
- 共享 schema：[shared/schema.ts](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/shared/schema.ts)
- UI 资源：[ui/public/front-dev-flow.html](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/ui/public/front-dev-flow.html)
- UI 源码：[ui/src/App.tsx](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/ui/src/App.tsx)、[ui/src/views.tsx](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/ui/src/views.tsx)
- Skill 集合目录：[skills](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/skills)
- 开源与内置来源清单：[skills/sources.json](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/skills/sources.json)
- 路由提示清单：[skills/routing-golden-prompts.json](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/skills/routing-golden-prompts.json)
- 本地市场入口：[.agents/plugins/marketplace.json](/Users/nm-z5-202409--001/code/front-dev-flow/.agents/plugins/marketplace.json)

## 3. 已内置功能能力

### 3.1 入口技能（Skill）
- `$front-dev-flow:front-dev-flow`（主流程）
- `$front-dev-flow:brainstorming`
- `$front-dev-flow:writing-plans`
- `$front-dev-flow:test-driven-development`
- `$front-dev-flow:systematic-debugging`
- `$front-dev-flow:dispatching-parallel-agents`
- `$front-dev-flow:subagent-driven-development`
- `$front-dev-flow:requesting-code-review`
- `$front-dev-flow:receiving-code-review`
- `$front-dev-flow:verification-before-completion`
- `$front-dev-flow:branch-change-test-assessment`
- `$front-dev-flow:figma-implement-design`
- `$front-dev-flow:playwright-e2e-validation`
- `$front-dev-flow:storybook-figma-validation`

### 3.2 MCP 工具能力
- `doctor`：只读环境健康检查（Git、分支、包管理器、框架识别）。
- `suggest_task_settings`：生成安全任务名与产物目录建议。
- `get_workflow_status`：读取当前工作流状态和阶段投影。
- `initialize_task_artifacts`：创建 `docs/feature/<safe-branch-name>/` 及 `front-dev-flow-state.json`。
- `record_approval`：记录设计稿审批与计划审批（带文档版本绑定）。
- `record_quality_gate`：记录质量门结果（PASS/FAIL/BLOCKED/NOT_RUN/NOT_APPLICABLE）。
- `record_review_finding`：记录审查问题（P0~P3）并更新状态。
- `finalize_delivery`：进行终态裁决，生成 `delivery-report.md`。
- `list_artifacts`：产物清单索引（用于交付和 UI）。

### 3.3 Plugin UI 视图
- 任务设置卡片
- 需求方案审批卡片
- 计划与用例审批卡片
- 工作流总览（全屏）
- 阻断恢复卡片
- 交付摘要卡片
- 产物浏览页（全屏）
- 无 UI 环境下自动降级到 Markdown 等价流程。

## 4. 工作流详细说明

插件工作流核心是受控的“**两次审批 + 证据闭环**”：
- 第一审批：需求方案审批，确认 `design.md`。
- 第二审批：计划与用例审批，确认 `implementation-plan.md` 与 `test-case.md`。
- 实施与验收：执行并记录质量门、审查发现、分支评估。
- 终态裁决：`finalize_delivery` 决定 COMPLETED / PARTIAL / BLOCKED / CANCELLED。

### 4.1 阶段流程图

```mermaid
flowchart TD
    A["任务设置卡片"] --> B["需求方案审批卡片"]
    B --> C["计划与用例审批卡片"]
    C --> D["工作流总览"]
    D --> E{"需要用户处理？"}
    E -- 是 --> F["阻断恢复卡片"]
    F --> D
    E -- 否 --> G["交付摘要与产物浏览"]
```

### 4.2 详细阶段行为

#### 阶段 0：仓库与环境预检
- 目标是判断是否具备可执行条件：是否是 Git 仓库、是否处于具名分支、是否能识别前端框架、包管理器是否唯一可判定。
- 入口工具为 `doctor`，缺少上下文时会返回 `NEEDS_CONTEXT` 与恢复建议。

#### 阶段 1：任务设置
- 使用 `suggest_task_settings` 推荐 `safe-branch-name`，格式要求为 ASCII kebab-case 且带固定前缀（如 `feature-` / `fix-`）。
- 固定产物根目录规则：`docs/feature/<safe-branch-name>/`，并在用户确认后调用 `initialize_task_artifacts`。
- 初始化后会创建基础文档与状态文件：
  - `requirements.md`
  - `design.md`
  - `implementation-plan.md`
  - `test-case.md`
  - `delivery-report.md`
  - `evidence/`
  - 有 Figma 需求时额外创建 `figma.md`、`figma-validation.md`

#### 阶段 2：澄清与需求方案审批
- `requirements.md` 记录需求原始信息、澄清问答与范围。
- `design.md` 记录方案、边界、验收标准和风险。
- 任何实质改动后都要求重新审批。
- 通过 `record_approval` 记录版本化的设计审批。

#### 阶段 3：计划与用例审批
- `implementation-plan.md` 记录分解任务、可写范围、禁改范围、依赖与质量门映射。
- `test-case.md` 记录场景、前置、步骤、预期和 TDD 证据。
- 通过 `record_approval` 完成计划阶段审批。

#### 阶段 4：实施与独立验收
- 按已批准计划执行实现。
- 对应执行结果写入 `record_quality_gate`（例如 `branch-change-test-assessment`、`playwright-e2e-validation`、`storybook-figma-validation`）。
- E2E 与视觉对比在适用时必须有明确结论和证据路径；不执行时必须有不适用/阻断原因。
- 审查问题通过 `record_review_finding` 记录并持续更新。

#### 阶段 5：交付与终态
- 成果依赖以下两点之一：
  - 生成完整的 `delivery-report.md`，并且引用对应 `delivery` 产物与证据。
  - `COMPLETED` 调用 `finalize_delivery` 成功返回 `accepted=true`。
- `COMPLETED` 阻断项包含：
  - 两次审批完成。
  - 必要质量门记录齐全。
  - `P0/P1/P2` 未解决项清零。
  - 如有 `PLAYWRIGHT` 与 `STORYBOOK_FIGMA` 执行 PASS，则要有证据路径。
  - `branch-change-test-assessment` 与回归范围必须存在。

## 5. 产物目录规范

- 所有正式产物必须归并在单一目录：`docs/feature/<safe-branch-name>/`。
- `finalize_delivery` 与 UI 总览都读取同一份状态与文档，避免状态漂移。
- 当前仓库中所有文件写入行为遵循该目录约束。

## 6. 安装指南

### 6.1 本地可安装市场配置
- 仓库根目录的本地市场清单已固定为 [./.agents/plugins/marketplace.json](/Users/nm-z5-202409--001/code/front-dev-flow/.agents/plugins/marketplace.json)。
- 其中声明 `front-dev-flow` 插件为 `local` 源，路径：`./plugins/front-dev-flow`，安装策略为 `AVAILABLE`。

### 6.2 安装准备
- 先确认项目为 `front-dev-flow` 仓库副本。
- 安装依赖并构建插件产物：
  - 在仓库根目录执行：`pnpm install --frozen-lockfile`。
  - 进入插件目录执行：`npm --prefix plugins/front-dev-flow run build`（或在该目录使用 `npm run build`）。
- 构建后会生成 `plugins/front-dev-flow/dist`，MCP 运行时会读取 `dist/server/src/index.js`。
- 将本仓库目录或其 marketplce 配置接入支持的 Codex 加载路径（按你使用的 Codex/测试环境约定）。
- 在对话中使用 `front-dev-flow` 限定调用名（如 `$front-dev-flow:front-dev-flow`）启动。

### 6.3 安装后快速自检
- 检查 Manifest：`[front-dev-flow/.codex-plugin/plugin.json]` 版本与 `interface.defaultPrompt`。
- 检查 MCP 服务是否正常启动（`node ./dist/server/src/index.js`）。
- 在目标仓库上下文执行一次 `doctor`。
- 用示例任务触发工作流到任务设置阶段。

## 7. 更新指南

### 7.1 版本更新必须同步
- 更新以下文件中的版本号到一致值：
  - `plugins/front-dev-flow/.codex-plugin/plugin.json`
  - `plugins/front-dev-flow/package.json`
  - `plugins/front-dev-flow/package-lock.json`
  - `plugins/front-dev-flow/skills/sources.json`
  - `plugins/front-dev-flow/skills/routing-golden-prompts.json`
  - `plugins/front-dev-flow/server/src/index.ts`（`version` 字段）
  - `plugins/front-dev-flow/dist/server/src/index.js`（产物版本）

### 7.2 更新后操作
- 修改 Skill 或路由时同步更新对应 [SKILL.md](/Users/nm-z5-202409--001/code/front-dev-flow/plugins/front-dev-flow/skills/*/SKILL.md) 与 `sources.json` 的 `checksum` 与来源信息。
- 重新运行构建：`npm --prefix plugins/front-dev-flow run build`。
- 重新运行仓库测试（如 `pnpm test`）。
- 校验 `front-dev-flow` 在本地市场中的版本可发现，且 `$front-dev-flow:*` 限定调用仍生效。
- 若涉及 UI 改动，执行 UI 契约/可访问性和降级路径相关验证。

## 8. 关键约束与安全边界

- 严禁未确认修改 Git、凭证、密钥、个人敏感数据。
- 产物目录内新增文件必须脱敏并可审计。
- 任何阶段阻断时应进入 `WAITING_USER` 或明确的恢复路径，不得绕过审批直接标记完成。
- `finalize_delivery` 只在满足规则时返回 `accepted=true`。
- 同名 Skill 优先走本插件限定命名空间 `$front-dev-flow:*`，避免路由冲突。

## 9. 常用入口命令（示例）

- 安装依赖并构建：`pnpm install --frozen-lockfile`
- 构建插件：`npm --prefix plugins/front-dev-flow run build`
- 本地回归：`pnpm test`
- 运行 MCP 服务（调试）：`node plugins/front-dev-flow/dist/server/src/index.js`

