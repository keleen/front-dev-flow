---
name: executing-plans
description: 按 front-dev-flow 在方案与计划经审批后，在本会话按审查检查点执行计划。触发于已审批实现计划需要落地执行时；限定调用名为 $front-dev-flow:executing-plans。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——隔离由 harness 提供不创建 worktree；多智能体可用走 $front-dev-flow:subagent-driven-development；执行已审批的 implementation-plan.md 与 test-case.md；中文沟通。
---

# Executing Plans

限定调用名：`$front-dev-flow:executing-plans`。

方案与计划经审批后，在本会话按步骤执行，并在检查点做验证。执行是"按计划逐步落地"，不是自由发挥。

**Announce at start:** "I'm using the executing-plans skill to implement this plan."（中文：我正在用 executing-plans 技能执行此计划。）

**注意：** 若 harness 支持多智能体，优先用 `$front-dev-flow:subagent-driven-development` 派发子任务，而非本技能的单会话执行。

## The Iron Law

```
EXECUTE THE APPROVED PLAN STEP-BY-STEP, VERIFY AT EACH CHECKPOINT, NEVER DEVIATE WITHOUT RE-APPROVAL
```

## The Process

### Step 1: Load and Review Plan

1. 确认隔离由 harness/会话提供——**不创建 Git worktree**（本项目禁止）。
2. 读取已审批的 `docs/feature/<safe-branch-name>/implementation-plan.md` 与 `docs/feature/<safe-branch-name>/test-case.md`。
3. 批判式审查：找出疑问或风险。
4. 有疑问 → 先与用户澄清，不要硬执行。
5. 无疑问 → 为各计划项建 todo，开始执行。

### Step 2: Execute Tasks

对每个任务：
1. 标记 in_progress。
2. 严格按步骤执行（计划已拆成可验证小步）。
3. 运行计划指定的验证。
4. 标记 completed。

每步遵循 `$front-dev-flow:test-driven-development` 与 `$front-dev-flow:systematic-debugging`。

### Step 3: Complete Development

全部任务完成并通过验证后：
- 调用 `$front-dev-flow:verification-before-completion` 做完成前整体验证。
- 发起 `$front-dev-flow:requesting-code-review`，并由不同角色执行代码审查、Playwright 验收、视觉验收和整分支评估（适用时）。
- 将审查、质量门与整分支评估结论纳入交付审查与终态裁决；不得把该阶段误称为第二次审批，第二次审批已在编码前完成。

## When to Stop and Ask for Help

**立即停止当：**
- 遇到阻塞（缺依赖、测试失败、指令不清）
- 计划有致命缺口无法启动
- 不理解某条指令
- 验证反复失败

**澄清而非猜测。**

## When to Revisit Earlier Steps

- 用户基于反馈更新计划 → 回到 Step 1 重审。
- 根本方法需重思 → 回到 `$front-dev-flow:brainstorming`。

## Remember

- 先批判式审查计划
- 严格按步骤执行
- 不跳过验证
- 阻塞即停，不猜测
- 未经显式同意不在 main/master 上实现
