---
name: systematic-debugging
description: 按 front-dev-flow 遇到 Bug、测试失败或异常行为时，先用系统性根因追踪修复根因，再确认问题已真正解决。触发于任何 Bug、测试失败或非预期行为；限定调用名为 $front-dev-flow:systematic-debugging。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——禁止猜测式修复；修复须带回归测试；条件式等待取代超时轮询；根因与证据落盘 docs/feature/<safe-branch-name>/evidence/debugging/；不得创建 worktree。
---

# Systematic Debugging

限定调用名：`$front-dev-flow:systematic-debugging`。

遇到 Bug 时，先用根因追踪定位真正原因，再修根因。无根因的修复是猜测，会掩盖问题、引入新 Bug。

**Core principle:** 先追踪根因，再修根因，修复须带回归测试，最后确认修复有效。

## The Iron Law

```
NO FIX WITHOUT A ROOT CAUSE — AND NO ROOT CAUSE WITHOUT A REPRODUCTION
```

## When to Use

出现以下任一：
- 代码报错或抛异常
- 测试失败（新或既有）
- 行为偏离预期
- 用户报告 Bug

**无论是谁发现的 Bug 都要系统排查。** 不要跳过追踪直接"看起来像 X"。

## 三阶段流程

### 阶段 1：根因追踪（Root Cause Tracing）

**铁律：** 在理解发生什么之前不要修改代码。先观察，再假设，再验证。

1. **复现** — 稳定复现是追踪的前提。无法复现就先构造最小复现。
2. **观察实际行为** — 用日志、断点、测试输出看代码真实做了什么，而非你认为的。
3. **形成假设** — 基于证据提出"为什么"，而非猜测。
4. **验证假设** — 用证据确认或推翻。证据不足就继续观察。
5. **定位根因** — 找到最底层、最本质的原因，而非症状。

**Red Flag（立即停止）：** 如果你正想"先改了试试，不对再回退"——这是猜测式修复，违反铁律。回到观察。

### 阶段 2：纵深防御（Defense in Depth）

修复根因后考虑加固，防止同类问题复发：
- **输入校验**：在边界处校验，早失败、给清晰错误。
- **不变量**：关键的"必须为真"用断言/测试守护。
- **失败可见**：错误应可观测、可定位，而非静默吞掉。
- **最小权限**：代码只访问它需要的。

纵深防御是加固，不是替代根因修复。先把根因修了。

### 阶段 3：条件式等待（Condition-Based Waiting）

涉及异步/时序问题时，**用条件判断取代超时轮询**：
- 差：`await sleep(5000)` 然后假设就绪。
- 好：轮询"条件是否成立"（如元素出现、状态变更、资源就绪），条件满足即继续；设上限防止永久挂起。
- 理由：超时依赖脆弱假设，环境变化即失败；条件等待稳定且快。

## The Process

1. **复现** Bug，记录下来（步骤、环境、频率）。
2. **追踪根因**（阶段 1），把根因记录到 `docs/feature/<safe-branch-name>/evidence/debugging/`。
3. **修复根因**，并写**回归测试**锁定该根因不再复发。
4. **纵深加固**（阶段 2）按需。
5. **运行验证**：回归测试通过 + 相关套件通过。
6. **确认解决**：原复现步骤不再触发，且无新回归。

## Safety Constraints (Front-dev-flow)

- **禁止猜测式修复**：没有根因证据不得改代码。
- **回归测试必须**：每次修复都带锁定根因的测试。
- **不创建 worktree**：调试在当前会话内进行。
- **落盘证据**：根因分析、复现步骤、测试输出存入 `docs/feature/<safe-branch-name>/evidence/debugging/`。

## Red Flags - STOP

- 想"先改了试试"
- 没复现就修
- 修症状不修根因
- 不加回归测试
- 用 `sleep` 掩盖时序问题

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "先改了看效果" | 猜测式修复。先追踪。 |
| "这 Bug 偶发，难复现" | 构造最小复现。无法复现无法修。 |
| "加个 try/catch 吞掉" | 掩盖症状。修根因。 |
| "sleep 一下就好了" | 脆弱。用条件等待。 |
