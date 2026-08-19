---
name: playwright-e2e-validation
description: 按 front-dev-flow 编写、执行和诊断 Playwright E2E 验收。触发于运行时行为、渲染、请求、安全、SSR、路由、登录、错误态或浏览器兼容受影响，或由 $front-dev-flow:front-dev-flow 受托执行 E2E 门禁时；限定调用名为 $front-dev-flow:playwright-e2e-validation。
source:
  project: Microsoft Playwright CLI Skill
  license: MIT-compatible (待发布前复核上游许可证)
  adaptation: 适配 front-dev-flow 约束——独立验收、有效性证明、浏览器范围与脱敏证据。
---

# Playwright E2E Validation

限定调用名：`$front-dev-flow:playwright-e2e-validation`。

## 输入契约

本技能不凭空编造用例，必须依赖上游步骤已审批落盘的验收产物：

- `docs/feature/<safe-branch-name>/test-case.md`：用例唯一真相源。必须包含「需求→测试映射」「前置条件」「步骤」「预期结果」以及 RED/GREEN 证据；每条用例必须标注其适用设备类型（`PC` 或 `M`）。
- `docs/feature/<safe-branch-name>/implementation-plan.md`：可写范围、禁改范围与质量门映射，用于界定修复边界。
- `docs/feature/<safe-branch-name>/design.md`：验收标准与边界，用于判断预期结果是否成立。

`test-case.md` 缺设备标注时，默认按 `PC` 处理，但必须在证据中显式记录该默认推断；`M` 端用例缺失而设计存在移动态时，进入 `WAITING_USER` 请求补齐，不得由 PC 自动合成 M 端预期。

## 设备视口规范

每个用例按其标注的设备类型选用固定视口，禁止在单条用例内混用两端口径：

| 设备类型 | 默认视口宽度 | 默认视口高度 | 说明 |
|---|---|---|---|
| `PC` | `1920` | `1080` | 桌面主成功路径与边界 |
| `M` | `375` | `812` | 移动主成功路径与边界（iPhone 类基准） |

- 视口通过 `browser.newContext({ viewport: { width, height } })` 或 `devices['iPhone 13']` 等价设定，分辨率固定，不随运行时随机变化。
- 用例命中响应式断点差异（如 1920 下横向布局、375 下堆叠布局）时，两端必须分别断言各自布局特征，不得用同一断言覆盖两端口径。
- 仓库在 `package.json` / Browserslist / CI 中声明了不同默认宽度时，以仓库声明为准，并在证据中记录覆盖理由；仓库无声明时严格采用上表默认值。

## 状态

| 状态 | 必要证据 | 能否声明 E2E 通过 |
|---|---|---|
| `SCRIPTS_READY` | 已基于 `test-case.md` 生成可运行 Playwright 脚本，所选视口符合设备类型 | 否 |
| `E2E_RUNNING` | 已执行测试，有原始 stdout/stderr、trace 与失败明细 | 否 |
| `E2E_PASSED` | `SCRIPTS_READY`、`E2E_RUNNING`、全部标注用例在对应视口通过、关键 E2E 失效性已证明 | 是 |
| `BLOCKED_E2E` | 缺 `test-case.md`、无运行环境、应用无法启动、无法脱敏或 PC/M 真相源缺失 | 否 |
| `WAITING_USER` | 缺设备标注裁决、缺失 M 端用例、需要引入 Playwright 批准或验收边界不清 | 否 |

## 模式

- 只读分析模式：只诊断现有 E2E、页面行为和失败原因，不修改仓库。
- 独立专项交付模式：先完成 front-dev-flow 预检和双审批，只写获批 E2E、测试辅助和证据。
- 受托执行模式：作为父任务独立验收角色执行，只返回 E2E 结论、命令、结果、证据和阻断项。

## 强制要求

1. 影响运行时行为、渲染、请求、安全或构建产物的改动，默认必须执行 Playwright E2E。
2. 纯文档、纯注释、纯测试或经证明不影响运行时的配置修改，可以在计划中标记不适用。
3. 覆盖每个受影响验收流程的主要成功路径，以及用户可观察的关键错误或边界。
4. 证明关键 E2E 能在违反获批验收条件时失败，避免无效断言。
5. 使用目标仓库锁定的 Playwright 工具链，不主动升级依赖。
6. 登录态、trace、网络和截图证据必须脱敏；临时认证数据在结束时清理。

## 浏览器范围

合并仓库配置、Browserslist、CI、文档和需求中的正向声明。仓库没有浏览器兼容声明时，至少覆盖当前工具链支持的 Chromium、Firefox 和 WebKit。

## 强制流程

### 1. 解析已审批用例

读取 `docs/feature/<safe-branch-name>/test-case.md`，逐条提取：需求映射、前置条件、步骤、预期结果、设备类型（PC/M）。对每条用例：

- 无法在 `test-case.md` 中定位明确预期结果或设备类型的，标记为 `BLOCKED_E2E` 或 `WAITING_USER`，不擅自补全预期。
- 归类到 `PC` 组（viewport 1920×1080）或 `M` 组（viewport 375×812），形成脚本生成清单。

### 2. 编写 Playwright 脚本

以目标仓库锁定的 Playwright 工具链（不主动升级依赖）生成脚本，要求：

- 每条 `test-case.md` 用例对应至少一个 `test(...)` 块，用例 ID 与 `test-case.md` 双向可追溯（注释或命名包含用例编号）。
- 按设备类型设定视口：PC 用 `viewport: { width: 1920, height: 1080 }`，M 用 `viewport: { width: 375, height: 812 }`；移动端断言必须覆盖其断点下的布局特征（如堆叠、汉堡菜单、单列），不能复用 PC 断言。
- 前置条件通过 `test.beforeEach` / fixture 落实（如登录态、路由预置、mock 数据），敏感凭证从环境变量读取，禁止硬编码。
- 断言针对用户可观察结果（DOM 文本、可见性、属性、网络响应状态），避免仅断言内部实现细节。
- 生成的脚本与辅助只写入获批范围（`docs/feature/<safe-branch-name>/` 或计划允许的测试目录），不触碰禁改范围。

进入 `SCRIPTS_READY` 后先做 RED 自检：关键用例在已知违规条件下应失败（可在临时破坏实现或注入错误数据后验证），证明断言有效，再恢复并进入 GREEN。

### 3. 启动应用并执行

- 先于本地以计划约定的命令启动目标应用（dev / preview / 已构建产物），确认可访问后再跑 E2E。
- 运行命令遵循仓库锁定工具链，例如 `npx playwright test`，按 PC/M 分组或 `--project` 分区执行，全量结果进入 `evidence/`。

### 4. 诊断与修复闭环（直到全绿）

对任一失败用例执行以下闭环，循环至全部用例通过：

1. **定位失败**：读取 stdout/stderr、trace（`--trace on`）、截图与网络日志，判定根因属于「脚本/断言错误」还是「实现缺陷」。
2. **脚本类错误**（选择器漂移、等待不足、视口误用、预期写错）：仅在 `docs/feature/<safe-branch-name>/` 与计划允许的测试目录内修正脚本；修正后必须能复现原失败再修复，避免改成永真断言。
3. **实现缺陷**（组件渲染、路由、请求、SSR、登录、错误态）：回到实现代码在可写范围内修复；**严禁为让测试通过而放宽或删除断言**。修复后重新全量运行。
4. **环境/兼容问题**：Chromium/Firefox/WebKit 行为差异导致单浏览器失败时，先确认是否仓库声明范围内，再决定修复实现还是记录不适用，不得静默跳过。
5. 每次修复后重新执行**全量**用例，禁止只跑单条来宣称通过。

新增失败、Flaky、跳过、偶然重试通过或真实联调未完成时，不得标记为 `E2E_PASSED`。出现无法在前述范围内闭环的阻断（缺环境、缺真相源、凭证无法脱敏、需引入 Playwright 未获批），进入 `BLOCKED_E2E` 或 `WAITING_USER`。

### 5. 写入证据

- 执行结果、trace、脱敏截图、网络日志与失败明细索引写入 `docs/feature/<safe-branch-name>/evidence/`，并在 `test-case.md` 或独立 `e2e-report.md` 记录每条用例的最终状态（PASS/FAIL）、所用视口与关键 trace 路径。
- 最终 E2E 摘要进入 `delivery-report.md`，承接 `front-dev-flow` 父流程的终态裁决。
- 登录态、trace、网络与截图证据必须脱敏；临时认证数据、cookie、token 在结束时清理，不得写入仓库。

支持 MCP Apps 的宿主中，受托执行模式必须把 E2E 结论交给父任务使用 `record_quality_gate` 记录 `playwright-e2e-validation` 的状态与证据路径；发现 P0/P1/P2/P3 问题时，由父任务使用 `record_review_finding` 记录编号、优先级、状态与摘要。

## 放行规则

只有同时具备：基于 `test-case.md` 的可运行脚本、正确的 PC/M 视口、全量用例在对应视口通过、关键 E2E 失效性已证明、可复查证据路径，才能输出 `E2E_PASSED`。

发现任一以下情形时，停止放行并返回 `BLOCKED_E2E` 或 `WAITING_USER`：

- 缺少 `test-case.md` 或用例无明确预期/设备类型。
- `M` 端存在设计态但无对应用例。
- 视口未按设备类型固定（PC≠1920、M≠375）或两端口径混用。
- 存在失败、Flaky、跳过、偶然重试通过或真实联调未完成。
- 为通过而放宽/删除断言、静默跳过浏览器、证据未脱敏或无法复查。
