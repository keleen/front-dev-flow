---
name: test-driven-development
description: 按 front-dev-flow 在实现任何功能或修复任何 Bug 前，先写失败测试来锁定预期行为。触发于开始任何功能实现或 Bug 修复；限定调用名为 $front-dev-flow:test-driven-development。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——先澄清范围再写测试；测试须快/独立/可判定；调试走 systematic-debugging；测试与证据落盘 docs/feature/<safe-branch-name>/；不创建 worktree。
---

# Test-Driven Development

限定调用名：`$front-dev-flow:test-driven-development`。

在实现功能或修 Bug 之前，先写会失败的测试来锁定预期行为。测试先行让你先想清需求与边界，并给"完成"一个客观判据。

**Core principle:** 红（失败）→ 绿（通过）→ 重构。先有失败测试，再写最小实现，最后清理。

## The Iron Law

```
NO PRODUCTION CODE WITHOUT A FAILING TEST THAT DEMANDS IT
```

## When to Use

- 开始实现任何新功能
- 修复任何 Bug（先写复现该 Bug 的失败测试）
- 改变现有行为（先改测试表达新预期）

**即使是"小改动"也要先有测试。** 小改动最易被假设蒙蔽。

## The Process

### Step 1: Clarify the Behavior

- 先经 `$front-dev-flow:brainstorming` 澄清范围与验收（如尚未澄清）。
- 明确：输入是什么、预期输出是什么、边界与异常是什么。

### Step 2: Write a Failing Test

- 写一个描述预期行为的测试。
- 运行它，确认**确实失败**（且因正确原因失败，而非语法错）。
- 若测试直接通过，说明它没真正锁定需求——重写。

### Step 3: Make It Pass (Minimal)

- 写最小实现让测试变绿。
- 不要顺手加未请求的功能（YAGNI）。

### Step 4: Refactor

- 在测试守护下清理结构。
- 每次重构后跑测试，保持绿。

### Step 5: Repeat

- 对每个行为单元循环红→绿→重构。
- 完成后跑全套件确认无回归。

## Writing Good Tests（内联要点）

- **快**：单元测试毫秒级，不依赖网络/DB（用替身）。
- **独立**：测试间不共享状态，任意顺序可跑。
- **可判定**：断言明确具体，失败信息能定位问题。
- **单一关注**：一个测试验证一个行为。
- **描述意图**：测试名/结构表达"在什么情况下，什么预期成立"。
- **覆盖边界**：空、超大、异常、并发边界。

## Safety Constraints (Front-dev-flow)

- 调试测试失败走 `$front-dev-flow:systematic-debugging`，不得猜测式改测试让它在错的原因下变绿。
- 测试与覆盖记录存入 `docs/feature/<safe-branch-name>/evidence/tests/`。
- 不创建 worktree；测试在当前会话开发。

## Red Flags - STOP

- 先写实现再补测试
- 改测试让它在错误原因下变绿
- 写一个永远通过的"假测试"
- 测试依赖共享状态/外部服务
- 写了未请求的功能

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "先实现，测试后补" | 后补的测试不锁定需求。先写。 |
| "这逻辑太简单不用测" | 简单逻辑最常被假设错。写测试。 |
| "改测试让它过" | 掩盖问题。修根因，走调试流程。 |
| "我顺手加个功能" | YAGNI。只写测试要求的。 |
