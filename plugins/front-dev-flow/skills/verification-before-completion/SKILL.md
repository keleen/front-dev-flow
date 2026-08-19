---
name: verification-before-completion
description: 按 front-dev-flow 在宣称任务完成前，先实际运行验证并确认输出，再下结论。触发于任何任务"完成"前；限定调用名为 $front-dev-flow:verification-before-completion。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——须真跑命令看输出；构建/测试/类型检查/Playwright/视觉验收分层；证据落盘 docs/feature/<safe-branch-name>/evidence/；受托模式未验证禁称完成。
---

# Verification Before Completion

限定调用名：`$front-dev-flow:verification-before-completion`。

宣称任务完成前，必须实际运行验证并确认输出。猜测"应该好了"不算验证——只算希望。

**Core principle:** 完成 = 跑过验证且输出证明达标。未验证的完成是谎称。

## The Iron Law

```
NEVER DECLARE DONE WITHOUT RUNNING VERIFICATION AND SEEING THE OUTPUT
```

## When to Use

任何任务结束前：
- 功能实现完
- Bug 修复完
- 重构完
- 配置/脚本改完

**无论改动大小都要验证。** "小改动不会有事"是故障来源。

## The Process

### Step 1: Determine What "Done" Means

明确此次任务的验收标准（来自 spec / 计划 / 审批包）。

### Step 2: Run the Verification

按层级实际运行（在本会话内，不创建 worktree）：
1. **构建**：`npm run build` 等，0 错误。
2. **测试**：单元/集成套件通过。
3. **类型检查**：`tsc --noEmit` 等无错。
4. **Playwright 验收**：端到端流程可用（适用时，由不同角色执行）。
5. **视觉验收**：UI 与预期一致（适用时，由不同角色执行）。

每个步骤都**看真实输出**，不假设通过。

### Step 3: Record Evidence

- 命令、输出、截图、退出码存入 `docs/feature/<safe-branch-name>/evidence/verification/`。
- 失败即中止，回到实现或调试，不得宣称完成。

### Step 4: Declare Done (Only If Green)

- 全绿且有证据，才向用户/审批者报告完成。
- 受托模式下，未验证不得宣称完成。

## Verification Is Not Optional

- 代码审查（`$front-dev-flow:requesting-code-review`）不替代验证。
- 测试通过不替代人工/Playwright 验收（适用时）。

## Red Flags - STOP

- 想"应该好了，不用跑"
- 看了一眼没报错就宣称完成
- 跳过 Playwright/视觉验收"因为逻辑对了"
- 测试失败却说是"已知问题"绕过

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "我改的行很简单" | 简单改动也会破坏构建。跑验证。 |
| "CI 会跑测试" | 本地先跑，别把 CI 当垃圾桶。 |
| "逻辑对就行，UI 差不多" | 视觉/验收另由角色确认。跑全套。 |
| "之前通过的" | 改动可能引入回归。重跑。 |
