---
name: dispatching-parallel-agents
description: 按 front-dev-flow 判断哪些独立子任务可以并行派发。触发于获批计划包含多个无共享文件、无共享资源、无顺序依赖的实施、验收或审查任务时；限定调用名为 $front-dev-flow:dispatching-parallel-agents。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——文件、端口、服务、浏览器、证据目录不重叠；不创建 worktree；多智能体不可用进入 WAITING_USER；与子智能体驱动开发协同。
---

# Dispatching Parallel Agents

限定调用名：`$front-dev-flow:dispatching-parallel-agents`。

并行派发能显著加速无依赖的独立任务，但派发错误会引入竞态、数据损坏和不可调试的失败。

**Core principle:** 只有当任务在可写范围、生成物、依赖、锁文件、端口、服务、浏览器和证据目录上完全不重叠，且无顺序依赖时，才能并行。

## The Iron Law

```
ONLY PARALLELIZE TASKS WITH ZERO SHARED STATE AND ZERO ORDERING DEPENDENCY
```

存在共享文件、共享资源或前后依赖时，必须串行。猜测"应该没问题"会制造竞态。

## When to Use

当一个已审批的计划包含多个任务，且满足：
- 不同任务写不同文件（无重叠的可写范围）
- 不同任务不共享生成物、依赖或锁文件
- 不同任务不争用同一端口、服务或浏览器上下文
- 不同任务不写入同一证据目录
- 任务间无"任务 B 依赖任务 A 输出"的顺序关系

**尤其适合：** 多个独立组件、多个独立页面、多个独立测试用例、多个可独立验收的模块。

**不适合：** 共享同一模块的改动、先后依赖的改动、共享全局状态的改动。

## The Process

### Step 1: Analyze Dependencies

列出每个任务的：
- 可写范围（哪些文件/目录）
- 只读范围
- 生成物与依赖
- 端口/服务/浏览器需求
- 证据目录

### Step 2: Group by Independence

- **可并行组**：组内所有任务的上述维度互不重叠。
- **串行链**：存在依赖的任务按依赖顺序排成链。

### Step 3: Construct Subtask Contracts

每个子任务必须带：
- 目标（一句话）
- 输入（可用的上下文、文件、契约）
- 可写范围（明确允许写的文件/目录）
- 只读范围（可读取但不能改的）
- 禁止范围（明确不允许的操作）
- 命令（运行测试/构建/验收的具体命令）
- 验收门（如何判定该子任务完成）
- 证据路径（证据写入 `docs/feature/<safe-branch-name>/evidence/<task-id>/`）

### Step 4: Dispatch

- 每个可并行组内的子任务可同时派发不同角色。
- 串行链中的任务按序派发，前序验收通过后再派发后续。
- 通过 `$front-dev-flow:subagent-driven-development` 进行角色隔离执行。

### Step 5: Reconcile

- 所有子任务完成后，主智能体汇总证据、运行集成验证。
- 发现范围重叠或竞态 → 回到审批，重新拆分。

## Safety Constraints (Front-dev-flow)

- **不得为了并行创建 Git worktree。** 隔离由 harness 或会话机制提供，不在本流程内创建 worktree。
- **多智能体能力不可用时**：完整交付不得降级为单智能体自测自审，应进入 `WAITING_USER`，请用户确认如何继续。
- **角色隔离**：实施、Playwright、视觉验收、代码审查、整分支评估在适用时由不同角色执行。

## Red Flags - STOP

- 两个任务的"可写范围"有任何文件重叠
- 任务 B 读取任务 A 尚未产出的东西
- 多个任务共用一个端口/服务/浏览器上下文
- 为了"快点"把本应串行的任务并行
- 多智能体不可用却想降级为自测自审

**Any of these → 串行，或进入 WAITING_USER。**

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "就一个文件重叠，应该没事" | 重叠 = 竞态。拆分或串行。 |
| "创建 worktree 隔离更快" | 本项目禁止。隔离由 harness 提供。 |
| "多智能体不可用，我自己测吧" | 不得降级。进入 WAITING_USER。 |
| "它们几乎独立" | "几乎"=有依赖。串行。 |
