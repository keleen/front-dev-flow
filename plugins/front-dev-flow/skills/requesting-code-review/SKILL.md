---
name: requesting-code-review
description: 按 front-dev-flow 在代码完成且通过验证后，将所有改动作为一个完整变更集提交审查。触发于实现完成且本地验证通过后；限定调用名为 $front-dev-flow:requesting-code-review。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——先过 verification-before-completion；专项与集成审查并行；审查不替代验证；整分支评估需不同角色；完整变更集一次性提交。
---

# Requesting Code Review

限定调用名：`$front-dev-flow:requesting-code-review`。

代码写完后，把所有改动作为一个完整、连贯的变更集提交审查——而非零散片段。零散提交让审查者难以理解意图，漏掉交互问题。

**Core principle:** 先通过验证，再作为完整变更集请求审查；专项与集成审查可并行；审查不替代验证。

## The Iron Law

```
REVIEW COMPLETE, VERIFIED CHANGES — NOT FRAGMENTS
```

## When to Use

实现完成且通过 `$front-dev-flow:verification-before-completion` 后：
- 集成代码审查（PR 合并前）
- 专项审查（安全/性能/可访问性，按需）
- 人工审查（用户或团队）

**不要在未验证的代码上请求审查。** 让审查者替你跑测试是浪费他们时间。

## The Process

### Step 1: Verify Before Requesting

- 先完成 `$front-dev-flow:verification-before-completion`（含构建、测试、类型检查、Playwright 验收、视觉验收适用时）。
- 未通过的不得进入审查请求。

### Step 2: Prepare the Change Set

- 把相关改动组织成一个连贯变更集：单一意图、清晰提交信息、自洽。
- 附上下文：做了什么、为什么、如何验证、风险点。
- 证据（测试输出、截图、验收记录）存入 `docs/feature/<safe-branch-name>/evidence/`。

### Step 3: Request Reviews

- **集成审查**：发起 PR / 合并前审查。
- **专项审查**：安全、性能、可访问性等按需并行发起。
- 专项与集成可并行，不互相阻塞。

### Step 4: Receive and Process

- 审查反馈交给 `$front-dev-flow:receiving-code-review` 判定与处理。
- 分歧升级由主智能体协调。

### Step 5: Re-verify After Changes

- 按反馈改动后，重新跑验证，不得假设"小改动无影响"。

## Red Flags - STOP

- 没验证就发审查
- 把半成品拆成碎片发审查
- 认为"审查过了就完成"
- 专项审查与集成审查串行拖延

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "先发审查，边审边改" | 未验证的审查浪费审查者。先验证。 |
| "这是小改动，不发审了" | 小改动也走流程。完整变更集。 |
| "审查通过=完成" | 审查不替代验证。仍过 verification。 |

## Front-dev-flow 适配

- 代码审查与验证为两条独立纪律；审查请求前必须已验证通过。
- 整分支评估由不同于实施者的角色执行，结论纳入交付审查与终态裁决。
- 受托模式下，审查请求与整分支评估结论一并提交父任务，用于交付报告、质量门记录和终态裁决。
