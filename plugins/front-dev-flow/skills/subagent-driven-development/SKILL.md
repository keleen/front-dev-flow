---
name: subagent-driven-development
description: 按 front-dev-flow 把已拆分且可并行的实施任务派发给子智能体。触发于已审批计划被拆分为独立、并行的子任务，且隔离由 harness 提供时；限定调用名为 $front-dev-flow:subagent-driven-development。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——隔离由 harness 提供，不创建 worktree；子任务契约必须含可写/只读/禁止范围与验收门；实施与验收/审查角色分离；多智能体不可用进入 WAITING_USER。
---

# Subagent-Driven Development

限定调用名：`$front-dev-flow:subagent-driven-development`。

当已审批计划被拆分为多个独立、可并行的子任务时，用子智能体实现它们。隔离由 harness 或会话机制提供——本流程内**不创建 Git worktree**。

**Core principle:** 子任务必须范围清晰、互不重叠、带验收门；隔离由 harness 提供；实施与验收角色分离。

## The Iron Law

```
EACH SUBTASK INDEPENDENT, CONTRACT-BOUND, AND VERIFIABLE — ISOLATION FROM HARNESS, NOT WORKTREES
```

## When to Use

已审批计划被 `$front-dev-flow:writing-plans` / `$front-dev-flow:dispatching-parallel-agents` 拆分为子任务，且满足：
- 各子任务可写范围互不重叠
- 隔离由 harness / 会话提供（非 worktree）
- 每个子任务有可判定的验收门

**不适合：** 共享状态、需顺序依赖、范围无法清晰划定的任务。

## The Process

### Step 1: Build Subtask Contracts

每个子任务契约包含：
- **目标**：一句话要达成什么
- **输入**：可用上下文、文件、上游契约
- **可写范围**：明确允许写的文件/目录
- **只读范围**：可读取但不能改的
- **禁止范围**：明确不允许的操作（如改共享配置、跑破坏性行为）
- **命令**：运行测试/构建/验收的具体命令
- **验收门**：如何判定完成
- **证据路径**：`docs/feature/<safe-branch-name>/evidence/<task-id>/`

### Step 2: Dispatch

- 用 harness 提供的并行/会话机制派发（非 worktree）。
- 并行组内同时派发；串行链按依赖顺序派发。

### Step 3: Monitor and Reconcile

- 主智能体汇总各子任务证据。
- 范围重叠或竞态 → 回到审批重新拆分。
- 所有子任务验收通过后，运行集成验证。

### Step 4: Role Separation

- 实施、Playwright 验收、视觉验收、代码审查、整分支评估在适用时由不同角色执行。
- 实施者不得同时是自审者。

## Safety Constraints (Front-dev-flow)

- **不创建 worktree。** 隔离由 harness 提供；为并行而建 worktree 违反本项目约束。
- **多智能体不可用**：完整交付不得降级为单智能体自测自审，进入 `WAITING_USER` 请用户确认。
- **范围硬性边界**：子任务越界写共享文件即视为竞态，中止并回到审批。

## Red Flags - STOP

- 为了隔离而创建 worktree
- 子任务可写范围重叠
- 实施者兼任审查者
- 多智能体不可用却降级自测自审
- 没有验收门就派发

**Any of these → 回到审批或进入 WAITING_USER。**

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "建个 worktree 隔离最快" | 本项目禁止。用 harness 隔离。 |
| "就重叠一个文件，问题不大" | 重叠=竞态。拆分或串行。 |
| "我自己审自己写的吧" | 角色须分离。不同角色执行。 |
| "多智能体没了，我顶上" | 不得降级。进入 WAITING_USER。 |
