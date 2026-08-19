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

## 产物

E2E 计划和用例写入 `docs/feature/<safe-branch-name>/test-case.md`，执行结果、trace、截图和日志索引写入 `docs/feature/<safe-branch-name>/evidence/`，最终摘要进入 `delivery-report.md`。

新增失败、Flaky、跳过、偶然重试通过或真实联调未完成时，不得标记为 `PASSED`。
