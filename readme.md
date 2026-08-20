# front-dev-flow 前端开发流程

`front-dev-flow` 是一套在**已有** Git 仓库中交付前端需求（Vue、Nuxt、React、Next.js）的结构化流程。它通过**两次审批**、**TDD 编码**、**独立验收**（E2E / 视觉）、**独立代码审查**、**整分支评估**与**终态裁决**，确保交付可验证、可追溯、可恢复。

> 所有用户沟通与交付文档默认使用中文。

---

## 1. 核心约束（贯穿全流程）

这些规则影响流程图中**每一个**判定节点：

1. **只改前端**：仅处理 Vue / Nuxt / React / Next.js 及目标应用直接依赖的共享前端包；不创建新项目，不改无关后端。
2. **Git 只读**：仅允许 `status` / `diff` / `log` / `show` / `merge-base` 等只读命令；**禁止** `add` / `commit` / `checkout` / `stash` / `reset` / `clean` / `fetch` / `pull` / `push` / `merge` / `rebase` / `worktree`。
3. **不擅自操作分支**：只建议安全分支名，不创建/切换/重命名/删除分支。
4. **双审批才编码**：审批一（需求方案）+ 审批二（计划与用例）都通过后才能写代码或装依赖。任一审批对象发生实质变化，审批立即失效需重走。
5. **TDD 铁律**：所有代码遵循 RED → Verify RED → GREEN → Verify GREEN → REFACTOR。
6. **独立验收**：实施、Playwright、视觉验收、代码审查、整分支评估在可用时由**独立角色**执行；不可用时进入 `WAITING_USER`，不得降级为自测自审后声称完整交付。
7. **P0/P1/P2 清零**：`COMPLETED` 前 P0/P1/P2 必须清零，或用户明确接受 `PARTIAL`。
8. **脱敏**：凭证、真实个人数据、认证状态、无法脱敏证据不得写入仓库。
9. **产物落盘**：正式产物只写入 `docs/feature/<safe-branch-name>/`。

### 状态与终态

- `WAITING_USER`：**不是终态**，表示需要用户输入/裁决，不得因等待自动变为其他状态。
- `COMPLETED`：批准范围全部实现，适用门禁通过（或有获批不适用理由），P0/P1/P2 清零，报告与证据完整。
- `PARTIAL`：用户明确接受仍有缺口、未完成项或部分 P0/P1/P2 的成果。
- `BLOCKED`：缺少资料/权限/能力/审批/真实联调或规则裁决，用户明确选择结束。
- `CANCELLED`：用户明确取消，进程/浏览器/临时数据/外部副作用已安全停止或清理。

---

## 2. 总流程图（超级详细）

```mermaid
flowchart TD
    Start([用户发起前端需求 / 修复Bug / 实现UI / 补测试 / 重构 / 生成计划 / 继续任务 / 检查环境 / 交付报告]) --> S0

    %% ============ 阶段 0：仓库与能力预检 ============
    subgraph S0 [阶段 0 · 仓库与能力预检]
        direction TB
        S0A[读取仓库规则 / 锁文件 / 包管理器 / 框架 / 工作区 / 目标应用 / 已有改动 / 测试命令 / Storybook / Playwright / Figma / 多智能体能力]
        S0A --> S0B[记录任务开始时基线: HEAD、已提交差异、暂存、未暂存、未跟踪]
        S0B --> S0C{预检是否通过?}
    end
    S0C -- 否: 非Git仓库 / 游离HEAD / 无法唯一识别目标应用 / 用户已有改动与候选范围重叠 --> W0[WAITING_USER: 请求用户澄清或纠正]
    W0 --> S0C
    S0C -- 是 --> S1

    %% ============ 阶段 1：任务设置 ============
    subgraph S1 [阶段 1 · 任务设置]
        direction TB
        S1A[根据任务类型建议小写ASCII kebab-case安全名<br/>前缀限定: feature- / fix- / refactor- / perf- / test- / docs- / chore-]
        S1A --> S1B[向用户展示: 名称依据 + 当前真实Git分支 + 最终路径 docs/feature/&lt;safe-branch-name&gt;/]
        S1B --> S1C{用户确认任务设置?}
    end
    S1C -- 否 --> W1[WAITING_USER: 用户修改名称/范围后重新展示]
    W1 --> S1C
    S1C -- 是 --> S1D[创建产物目录并初始化文件:<br/>requirements.md / design.md / implementation-plan.md / test-case.md / delivery-report.md / evidence/<br/>有Figma输入 → 增加 figma.md<br/>适用视觉验收 → 增加 figma-validation.md]
    S1D --> S1E[支持MCP Apps宿主时调用 initialize_task_artifacts<br/>必须带 userConfirmedTaskSettings=true<br/>无UI或工具不可用时按同结构Markdown执行并记降级原因]
    S1E --> S2

    %% ============ 阶段 2：需求澄清与审批一 ============
    subgraph S2 [阶段 2 · 需求澄清与审批一]
        direction TB
        S2A[持续写入 requirements.md: 原始需求 / 资料索引 / 澄清问答 / 范围 / 非目标 / 验收标准]
        S2A --> S2B[写入 design.md: 行为 / UI / 数据流 / 异常 / 风险 / 复用分析 / 影响预览]
        S2B --> S2C{需要澄清?<br/>用户已提供是否充分?}
        S2C -- 缺少必要信息/范围不清 --> W2[WAITING_USER: 向用户提问补齐, 回答后回到S2A]
        W2 --> S2C
        S2C -- 信息充分 --> S2D{用户明确批准当前<br/>design.md 版本?}
    end
    S2D -- 否 --> W2b[WAITING_USER: 展示设计, 等待批准]
    W2b --> S2D
    S2D -- 是 --> S2E[记录审批一: MCP宿主用 record_approval 绑定design.md版本<br/>无工具时在对话与 evidence/ 记录等价审批证据<br/>必须带 userConfirmedApproval=true]
    S2E --> S3

    %% ============ 阶段 3：计划、用例与审批二 ============
    subgraph S3 [阶段 3 · 计划、用例与审批二]
        direction TB
        S3A[写入 implementation-plan.md: 文件级步骤 / 任务契约 / 可写范围 / 只读范围 / 禁止范围 / 依赖 / 质量门 / 命令 / 外部副作用 / 证据要求]
        S3A --> S3B[写入 test-case.md: 需求→测试映射 / 前置条件 / 步骤 / 预期结果 / RED-GREEN证据<br/>每条用例标注设备类型 PC 或 M]
        S3B --> S3C{计划或用例需要补充?<br/>如缺设备标注/步骤/预期}
        S3C -- 是 --> W3[WAITING_USER: 补全后可继续]
        W3 --> S3C
        S3C -- 否 --> S3D{用户一次性批准<br/>计划+用例包?}
    end
    S3D -- 否 --> W3b[WAITING_USER: 等待批准]
    W3b --> S3D
    S3D -- 是 --> S3E[记录审批二: record_approval 绑定 implementation-plan.md + test-case.md<br/>任一成员实质变化 → 计划审批整体失效需重走]
    S3E --> S4

    %% ============ 阶段 4：实施与独立验收 ============
    subgraph S4 [阶段 4 · 实施与独立验收]
        direction TB
        S4A[按计划执行 TDD: RED → Verify RED → GREEN → Verify GREEN → REFACTOR]
        S4A --> S4B[运行目标工作区及受影响前端依赖范围内的:<br/>lint / 类型检查 / 构建 / 单元 / 组件 / 集成测试]
        S4B --> S4C{改动影响运行时/渲染/请求/安全/SSR/路由/登录/错误态/浏览器兼容?}
        S4C -- 是 --> S4D[执行 playwright-e2e-validation 门禁<br/>输出测试报告证据到 evidence/]
        S4C -- 否 纯文档/注释/测试/经证不影响运行时 --> S4E[在计划标记E2E不适用, 记录不执行原因]
        S4D --> S4F{存在Figma或UI真相源?}
        S4E --> S4F
        S4F -- 是 --> S4G[执行 storybook-figma-validation 门禁<br/>输出 figma-validation.md 与证据]
        S4F -- 否 无UI改动/缺真相源/能力阻断 --> S4H[记录不执行视觉验收原因]
        S4G --> S4I[记录质量门: MCP宿主用 record_quality_gate 记名称/状态/摘要/证据路径<br/>失败/阻断/未执行不得省略]
        S4H --> S4I
    end
    S4I --> S5

    %% ============ 阶段 5：审查、分支评估与交付 ============
    subgraph S5 [阶段 5 · 审查、分支评估与交付]
        direction TB
        S5A[调用独立代码审查, 修复 P0/P1/P2]
        S5A --> S5B[调用 branch-change-test-assessment 整分支评估:<br/>分析当前分支相对默认分支的提交/暂存/未暂存/未跟踪改动]
        S5B --> S5C{是否存在未清零 P0/P1/P2?}
        S5C -- 是 --> W5[不得进入COMPLETED:<br/>扩大范围修复 或 用户明确接受PARTIAL]
        W5 --> S5A
        S5C -- 否 --> S5D[生成 delivery-report.md:<br/>改动背景 / 改动范围 / 影响范围 / 是否建议测试 / 测试用例<br/>承接整分支评估结论]
        S5D --> S5E[记录质量门: branch-change-test-assessment / playwright-e2e-validation / storybook-figma-validation 均须记录<br/>已执行通过须提供报告证据路径, 未执行须说明原因]
        S5E --> S5F[MCP宿主调用 finalize_delivery 带 userConfirmedTerminalState=true]
        S5F --> S5G{finalize_delivery<br/>返回 accepted?}
    end
    S5G -- false --> W5b[只能: 继续修复 / 请求用户裁决PARTIAL / 进入WAITING_USER<br/>不得手写报告绕过终态裁决]
    W5b --> S5A
    S5G -- true --> Done([终态: COMPLETED / PARTIAL / BLOCKED / CANCELLED])

    %% ============ 任意阶段的阻断出口 ============
    S0C -. 无法恢复 .-> BLK[BLOCKED: 用户明确选择结束]
    S2D -. 用户取消 .-> CAN[CANCELLED: 用户明确取消并清理]
    S3D -. 用户取消 .-> CAN
    W5 -. 用户明确结束 .-> BLK
```

---

## 3. 阶段 0 · 仓库与能力预检（详细）

**目标**：确认能在当前仓库安全运行，并记录改动基线。

### 输入
- 当前工作目录（必须是 Git 仓库且处于具名分支）。
- 仓库内的规则文件（AGENTS.md 等）、锁文件、包管理器、框架配置、工作区配置。
- 用户会话中描述的需求与候选范围。

### 执行步骤
1. 读取仓库规则、锁文件、包管理器、框架、工作区、目标应用、已有改动、测试命令、Storybook、Playwright、Figma、多智能体能力。
2. 记录任务开始时基线：`HEAD`、已提交差异、暂存、未暂存、未跟踪。

### 判定与缺失处理
| 失败情形 | 走向 | 用户需做什么 |
|---|---|---|
| 不是 Git 仓库 | `WAITING_USER` | 切换到正确仓库或初始化 |
| 处于游离 HEAD | `WAITING_USER` | 切到具名分支 |
| 无法唯一识别目标应用 | `WAITING_USER` | 明确指定目标应用 |
| 用户已有改动与候选范围重叠 | `WAITING_USER` | 处理/暂存现有改动或调整范围 |

---

## 4. 阶段 1 · 任务设置（详细）

### 用户输入
- 任务类型（功能 / 修复 / 重构 / 性能 / 测试 / 文档 / 杂项）。
- 期望的安全分支名（可选，系统会建议）。

### 系统动作
1. 根据任务类型建议小写 ASCII kebab-case 安全名，前缀限定为 `feature-` / `fix-` / `refactor-` / `perf-` / `test-` / `docs-` / `chore-`。
2. 向用户展示：**名称依据** + **当前真实 Git 分支** + **最终路径 `docs/feature/<safe-branch-name>/`**。
3. 等待用户确认。

### 缺失/否定处理
- 用户**未确认** → 维持 `WAITING_USER`，可修改名称/范围后重新展示，**绝不**自行补填确认。
- 用户确认后：创建产物目录并初始化 `requirements.md` / `design.md` / `implementation-plan.md` / `test-case.md` / `delivery-report.md` / `evidence/`；有 Figma 输入再加 `figma.md`；适用视觉验收再加 `figma-validation.md`。
- 支持 MCP Apps 宿主：`initialize_task_artifacts`（必须带 `userConfirmedTaskSettings=true`）；无 UI 或工具不可用时按同结构 Markdown 执行并记降级原因。

---

## 5. 阶段 2 · 需求澄清与审批一（详细）

### 持续写入
- `requirements.md`：原始需求、资料索引、澄清问答、范围、非目标、验收标准。
- `design.md`：行为、UI、数据流、异常、风险、复用分析、影响预览。

### 用户需要输入/澄清的内容
- 原始需求中的歧义、范围边界、验收标准是否成立。
- 非目标（明确不做什么）。
- 异常与边界情形如何处理。

### 缺失处理
- **缺少必要信息 / 范围不清** → `WAITING_USER`：向用户提问补齐，回答后回到写入环节。
- 信息充分后请求用户**明确批准当前 `design.md` 版本**。
- 用户不批准 → 维持 `WAITING_USER` 等待。
- 批准 → 记录审批一（`record_approval` 绑定 design.md 版本，必须带 `userConfirmedApproval=true`；无工具时在对话与 `evidence/` 记录等价审批证据）。

> 注意：审批一通过后才能进入阶段 3。design.md 发生实质变化，审批立即失效。

---

## 6. 阶段 3 · 计划、用例与审批二（详细）

### 写入内容
- `implementation-plan.md`：文件级步骤、任务契约、可写范围、只读范围、禁止范围、依赖、质量门、命令、外部副作用、证据要求。
- `test-case.md`：需求→测试映射、前置条件、步骤、预期结果、RED/GREEN 证据；**每条用例必须标注设备类型 `PC` 或 `M`**。

### 用户需要确认/输入
- 计划步骤是否合理、可写范围是否准确。
- 测试用例是否覆盖验收标准（含 PC/M 设备标注）。

### 缺失处理
- **缺设备标注 / 步骤 / 预期结果** → `WAITING_USER` 补全。
- 补全后请求用户**一次性批准计划与用例包**。
- 用户不批准 → `WAITING_USER`。
- 批准 → `record_approval` 绑定 implementation-plan.md + test-case.md（必须带 `userConfirmedApproval=true`）。
- **任一审批成员实质变化 → 计划审批整体失效**，需重走审批二。

> 审批二通过后才能编码、安装依赖或执行有副作用命令。

---

## 7. 阶段 4 · 实施与独立验收（详细）

### 7.1 实施（TDD）
- 按计划执行：RED → Verify RED（确认确实失败且因正确原因）→ GREEN（最小实现）→ Verify GREEN → REFACTOR。
- 运行目标工作区及受影响前端依赖范围：**lint / 类型检查 / 构建 / 单元 / 组件 / 集成测试**。

### 7.2 E2E 测试环节（具体判定）

**何时必须执行 E2E**（`playwright-e2e-validation`）：
- 改动影响运行时行为、渲染、请求、安全、SSR、路由、登录、错误态或浏览器兼容 → **默认必须执行 Playwright E2E**。

**何时可标记不适用**：
- 纯文档、纯注释、纯测试或经证明不影响运行时的配置修改 → 在计划中标记不适用并记录原因。

#### E2E 输入契约（依赖审批落盘产物）
- `test-case.md`：用例唯一真相源，须含需求→测试映射、前置条件、步骤、预期结果、RED/GREEN 证据；每条用例标注 `PC` 或 `M`。
- `implementation-plan.md`：可写/禁改范围与质量门映射。
- `design.md`：验收标准与边界。

#### 设备视口规范
| 设备类型 | 视口宽 | 视口高 | 说明 |
|---|---|---|---|
| `PC` | 1920 | 1080 | 桌面主成功路径与边界 |
| `M` | 375 | 812 | 移动主成功路径与边界（iPhone 类基准） |

- 视口固定，不随运行时随机变化；PC/M 口径不得混用。
- `test-case.md` 缺设备标注 → 默认按 `PC`，但证据中显式记录该推断。
- `M` 端用例缺失而设计存在移动态 → **`WAITING_USER` 请求补齐，不得由 PC 自动合成 M 端预期**。

#### E2E 强制流程
1. **解析已审批用例**：逐条提取需求映射/前置条件/步骤/预期/设备类型；无法定位明确预期或设备类型 → `BLOCKED_E2E` 或 `WAITING_USER`，不擅自补全。
2. **编写 Playwright 脚本**：每条用例对应至少一个 `test(...)`，ID 双向可追溯；按设备类型设定视口（PC 1920×1080 / M 375×812），移动断言须覆盖断点布局特征；前置条件通过 `beforeEach`/fixture；敏感凭证从环境变量读取，**禁止硬编码**。
   - 进入 `SCRIPTS_READY` 后做 **RED 自检**：关键用例在已知违规条件下应失败（临时破坏实现或注入错误数据验证），证明断言有效，再恢复进入 GREEN。
3. **启动应用并执行**：先以计划约定命令启动目标应用（dev/preview/已构建产物），确认可访问后跑 `npx playwright test`；按 PC/M 分组或 `--project` 分区执行，全量结果进入 `evidence/`。
4. **诊断与修复闭环（直到全绿）**：
   - 定位失败：读 stdout/stderr、trace（`--trace on`）、截图、网络日志，判定根因属于脚本错误还是实现缺陷。
   - 脚本类错误：仅在获批测试目录内修正，**修正后必须能复现原失败再修复，避免改成永真断言**。
   - 实现缺陷：回实现代码可写范围修复，**严禁为让测试通过而放宽/删除断言**；修复后重新全量运行。
   - 环境/兼容问题：单浏览器失败先确认是否在仓库声明范围，再决定修复实现或记录不适用，不得静默跳过。
   - 每次修复后**重新执行全量用例**，禁止只跑单条宣称通过。
5. **写入证据**：结果/trace/脱敏截图/网络日志/失败明细索引写入 `evidence/`；在 `test-case.md` 或 `e2e-report.md` 记录每条用例最终状态（PASS/FAIL）、视口、关键 trace 路径。

#### E2E 状态与放行
| 状态 | 含义 | 能否声明通过 |
|---|---|---|
| `SCRIPTS_READY` | 已生成可运行脚本，视口符合设备类型 | 否 |
| `E2E_RUNNING` | 已执行，有原始输出/trace/失败明细 | 否 |
| `E2E_PASSED` | 上述 + 全量用例在对应视口通过 + 关键失效性已证明 | 是 |
| `BLOCKED_E2E` | 缺 test-case.md / 无运行环境 / 应用无法启动 / 无法脱敏 / PC-M 真相源缺失 | 否 |
| `WAITING_USER` | 缺设备标注裁决 / 缺 M 端用例 / 需引入 Playwright 批准 / 验收边界不清 | 否 |

**放行条件（必须同时满足）**：基于 test-case.md 的可运行脚本 + 正确 PC/M 视口 + 全量用例在对应视口通过 + 关键 E2E 失效性已证明 + 可复查证据路径。
**停止放行（返回 BLOCKED_E2E / WAITING_USER）**：缺 test-case.md 或用例无明确预期/设备类型；M 端有设计态但无对应用例；视口未按设备类型固定或混用；存在失败/Flaky/跳过/偶然重试通过/真实联调未完成；为通过放宽或删除断言、静默跳过浏览器、证据未脱敏或无法复查。

**浏览器范围**：合并仓库配置/Browserslist/CI/文档/需求正向声明；仓库无声明时至少覆盖 Chromium、Firefox、WebKit。

### 7.3 视觉验收环节（Storybook / Figma）
**何时执行**（`storybook-figma-validation`）：存在 Figma 或 UI 真相源时执行。
**何时记录不适用**：缺少真相源、无 UI 改动或能力阻断 → 记录原因。

三步不可缺：① 组件可复现渲染（`COMPONENT_READY`）→ ② 完整结构与样式表核对 → ③ 统一条件下截图 1:1 对比（差异默认最多 `0.1%`，仅用于栅格化噪声）。
- 缺 Figma/截图/字体/关键 token/Storybook/真实页面 → `BLOCKED_VISUAL`；缺权限/真相源/版本选择/引入 Storybook批准/设计裁决 → `WAITING_USER`。
- 适用 Figma 验收时，写入 `figma-validation.md`（设计来源、节点、版本、核对结果、截图/diff 路径、差异结论、最终状态）。

### 7.4 质量门记录
- 支持 MCP Apps 宿主：每个已执行或获批不适用的质量门都用 `record_quality_gate` 记录名称、状态、摘要、证据路径；**失败/阻断/未执行不得省略**。

---

## 8. 阶段 5 · 审查、分支评估与交付（详细）

### 8.1 独立代码审查
- 调用独立代码审查，修复 P0/P1/P2（安全/性能/可访问性等专项可并行）。
- 审查前必须已过 `verification-before-completion`；审查不替代验证。

### 8.2 整分支评估（`branch-change-test-assessment`）
- 分析当前分支相对默认分支的**提交/暂存/未暂存/未跟踪**改动（仅只读命令）。
- 风险分级：P0 严重安全/数据/资金/可用性；P1 主要功能错误/关键验收失败；P2 实质正确性/兼容/性能/可维护性/测试缺口；P3 轻微建议。
- **受托模式下发现未清零 P0/P1/P2 必须返回 `BLOCKING_FINDINGS`，父任务不得进入 `COMPLETED`**；只能由用户批准扩大范围修复或明确接受 `PARTIAL`。
- 区分「能不能测」与「有没有必要测」；高风险共享链路/身份/支付/埋点/SSR/SEO/外部副作用默认建议测试；未执行的检查必须写成「建议执行」。

### 8.3 交付报告与质量门
- 生成 `delivery-report.md`：改动背景 / 改动范围 / 影响范围 / 是否建议测试 / 测试用例，承接整分支评估结论。
- `branch-change-test-assessment`、`playwright-e2e-validation`、`storybook-figma-validation` **必须作为质量门记录**；已执行通过须提供报告证据路径，未执行须在摘要中说明原因。
- 发现的问题用 `record_review_finding` 记录。

### 8.4 终态裁决（`finalize_delivery`）
- 必须带 `userConfirmedTerminalState=true`，只能由用户确认终态请求或接受 `PARTIAL`/`BLOCKED`/`CANCELLED` 后调用。
- 返回 `accepted=false` → 只能继续修复、请求用户裁决 `PARTIAL` 或进入 `WAITING_USER`，**不得手写报告绕过终态裁决**。

### 缺失/阻断处理
| 情形 | 走向 |
|---|---|
| 存在未清零 P0/P1/P2 | 扩大范围修复 或 用户明确接受 `PARTIAL`；不得 `COMPLETED` |
| `finalize_delivery` 返回 false | 继续修复 / 裁决 PARTIAL / `WAITING_USER` |
| 证据不足/基线不明/用户改动归属无法区分/P0-P2未裁决 | `WAITING_USER` |

---

## 9. 三种专项模式
- **只读分析模式**：只分析仓库/需求/环境/分支，不修改仓库，不生成完整交付结论。
- **独立专项交付模式**：用户直接要求专项范围写入代码/测试/报告时，先执行同主流程一致的预检和双审批，只交付获批专项范围。
- **受托执行模式**：作为 `$front-dev-flow:front-dev-flow` 父任务子任务，只返回专项结果、证据路径、风险与阻断，不自行结束父任务。

---

## 10. 特殊：整分支整合决策（finishing-a-development-branch）

验证与交付完成后，由**用户**决定分支整合方式（不擅自操作）：
1. 本地合并回基线分支；
2. 推送并创建 PR；
3. 保留分支不动；
4. 仅当用户明确键入 `discard` 才强制删除分支。

> 本项目不创建 worktree，无 worktree 清理步骤。

---

## 11. 内置技能清单（14 个通用 + 2 个专项）

通用：brainstorming、writing-plans、executing-plans、test-driven-development、systematic-debugging、requesting-code-review、receiving-code-review、verification-before-completion、finishing-a-development-branch、writing-skills、using-superpowers、subagent-driven-development、dispatching-parallel-agents、figma-implement-design。

专项（front-dev-flow 限定调用）：
- `playwright-e2e-validation`：E2E 验收门禁。
- `storybook-figma-validation`：视觉验收门禁。
- `branch-change-test-assessment`：整分支改动与测试评估门禁。

---

## 12. 发布自检

每次修改 skill 名称/描述/默认提示词/路由规则/内置来源时：
1. 校验 `skills/routing-golden-prompts.json`（覆盖直接/间接/边界/负向请求，负向准确性优先）。
2. 校验 `skills/sources.json`（来源类型、许可证、修改摘要、文件清单、sha256）。
3. 校验插件 manifest、repo-local marketplace、14 个内置 skill 与 2 个专项 skill 路径。
4. 在新任务验证 `$front-dev-flow:*` 解析到当前插件内置副本；无法安装态验证须在交付报告标记缺口。

---

## 13. 快速索引

| 用户意图 | 触发技能 |
|---|---|
| 完成前端需求 / 修 Bug / 实现 UI / 补测试 / 重构 | `$front-dev-flow:front-dev-flow` |
| 运行时/渲染/安全/SSR 受影响 | `$front-dev-flow:playwright-e2e-validation` |
| Figma / 视觉还原 / 截图验收 | `$front-dev-flow:storybook-figma-validation` |
| 评估当前分支 / 生成测试范围 | `$front-dev-flow:branch-change-test-assessment` |
