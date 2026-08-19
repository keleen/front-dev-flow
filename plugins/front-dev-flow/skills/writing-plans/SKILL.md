---
name: writing-plans
description: 按 front-dev-flow 在方案经审批后，把清晰实现计划写入项目约定路径。触发于需求方案经审批、需将计划落盘为可执行步骤时；限定调用名为 $front-dev-flow:writing-plans。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——方案先行、计划落盘 docs/feature/<safe-branch-name>/plan.md；计划须可拆分并行；引用其他 skill 用 $front-dev-flow: 限定名；不创建 worktree。
---

# Writing Plans

限定调用名：`$front-dev-flow:writing-plans`。

方案（spec）经审批后，把清晰、可执行的实现计划写入项目约定路径。计划是把"做什么"翻译成"按什么顺序、由谁、怎么验证"。

**Core principle:** 先有审批过的方案，再把计划落地为可拆分、可验证的步骤。

## The Iron Law

```
NO PLAN WITHOUT AN APPROVED SPEC — AND NO IMPLEMENTATION BEFORE THE PLAN IS REVIEWED
```

## When to Use

需求方案经第一次审批通过后：
- 进入实现前的计划撰写
- 把计划拆分为可并行/串行的子任务
- 为 Playwright 验收、视觉验收、代码审查、整分支评估预留角色

**不要在未审批的方案上写计划。** 方案变了计划要重写。

## The Process

### Step 1: Confirm Approved Spec

- 方案在 `docs/feature/<safe-branch-name>/spec.md` 且已审批。
- 未审批 → 先回 `$front-dev-flow:brainstorming`。

### Step 2: Write the Plan

计划写入 `docs/feature/<safe-branch-name>/plan.md`，包含：
- **目标**：一句话要达成什么
- **上下文**：相关背景、约束、依赖
- **步骤**：有序、可验证的实现步骤
- **可并行拆分**：标注哪些步骤可并行（交给 `$front-dev-flow:dispatching-parallel-agents`）
- **验证**：每步的验证命令与验收门
- **角色分配**：实施 / Playwright / 视觉 / 审查 / 整分支评估如何分离

### Step 3: Review the Plan

- 计划本身可作为审批的一部分或独立评审。
- 检查：步骤是否可验证、拆分是否合理、是否遗漏验收、是否违反本项目约束。

### Step 4: Hand to Implementation

- 计划审批后，由 `$front-dev-flow:subagent-driven-development` / `$front-dev-flow:dispatching-parallel-agents` 执行。
- 实施遵循 `$front-dev-flow:test-driven-development` 与 `$front-dev-flow:systematic-debugging`。

## Skill References (Front-dev-flow 限定名)

| 需要 | 调用 |
|------|------|
| 澄清需求 | `$front-dev-flow:brainstorming` |
| 拆分并行 | `$front-dev-flow:dispatching-parallel-agents` |
| 派发子任务 | `$front-dev-flow:subagent-driven-development` |
| 测试先行 | `$front-dev-flow:test-driven-development` |
| 系统调试 | `$front-dev-flow:systematic-debugging` |
| 收代码审查 | `$front-dev-flow:receiving-code-review` |
| 发代码审查 | `$front-dev-flow:requesting-code-review` |
| 完成前验证 | `$front-dev-flow:verification-before-completion` |

## Red Flags - STOP

- 方案没审批就写计划
- 步骤不可验证（"优化一下"）
- 计划没预留验收/审查角色
- 把本应并行的步骤强行串行或反之

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "方案我心里清楚，直接写计划" | 落盘且审批，避免返工。 |
| "步骤粗一点省事" | 不可验证=无法判定完成。写细。 |
| "审查角色后面再说" | 现在就分，避免自审自验。 |
