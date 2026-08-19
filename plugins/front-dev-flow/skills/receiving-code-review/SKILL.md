---
name: receiving-code-review
description: 按 front-dev-flow 收到代码审查反馈时，先判定可行性再决定是否实施。触发于收到任何代码审查反馈（集成审查、专项审查、人工审查）时；限定调用名为 $front-dev-flow:receiving-code-review。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——区分"声明事实"与"建议变更"；技术可行才实施；审查不替代验证；需 Playwright/视觉/整分支三角色协同；保留反馈作为证据。
---

# Receiving Code Review

限定调用名：`$front-dev-flow:receiving-code-review`。

收到代码审查反馈时，不要立即实施每一条。先判定反馈是事实还是建议，再决定是否采纳与如何采纳。盲目照做会引入新问题；盲目拒绝会放过真问题。

**Core principle:** 先判定，再实施。区分"声明事实"与"建议变更"，对每条反馈做技术判断。

## The Iron Law

```
EVALUATE EVERY PIECE OF FEEDBACK BEFORE ACTING
```

## When to Use

收到任何来源的审查反馈时：
- 集成代码审查（PR 合并前）
- 专项代码审查（安全/性能/可访问性）
- 人工审查（用户或同事评论）

**无论是谁给的反馈都要评估。** 权威来源也会犯错；新手也可能发现真问题。

## The Process

### Step 1: Classify Each Comment

**声明事实**（关于代码现状的断言）：
- "第 42 行在 X 为 null 时抛异常"
- "这个循环是 O(n²)，数据是百万级"
- "这个函数有副作用，但签名暗示是纯函数"

→ 验证它。是事实就修复，不是事实就礼貌说明为何不成立。

**建议变更**（关于想要不同做法的观点）：
- "用字典代替 if/else 链"
- "把这个函数拆小"
- "重命名为更具描述性"

→ 评估权衡。采纳好建议，拒绝不合适的并解释。

### Step 2: Verify Claims

- 对"事实"类评论：读代码、运行、写测试确认或反驳。
- 不要仅凭审查者权威接受或拒绝。用证据说话。
- 事实错误时，用具体证据（行号、复现、测试）礼貌反驳。

### Step 3: Evaluate Suggestions

对每个"建议"问：
- 真改善可读性/可维护性/性能吗？
- 符合本项目约定与 `$front-dev-flow` 约束吗？
- 值得其复杂度成本吗？

采纳合理的；拒绝不合适但礼貌解释理由。

### Step 4: Implement Approved Changes

- 按本流程修复事实问题，落实采纳的建议。
- 改动遵循本项目实施纪律（先澄清、写测试、再实现）。
- 不得为了"显得听话"引入无价值改动。

### Step 5: Handle Disagreement

- 审查者坚持你不认可的建议 → 升级给用户/负责人裁决。
- 不陷入无休止争论；记录分歧与理由作为证据。

## Red Flags - STOP

- 想"全照做，省事"
- 想"全拒绝，那是他的风格"
- 没验证就信了事实类评论
- 没评估就拒了建议类评论
- 为取悦审查者引入违背项目的改动

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "审查者比我资深，照做" | 资深也会错。验证事实、评估建议。 |
| "这只是风格，忽略" | 有的风格影响可维护性。评估再说。 |
| "反驳太麻烦，直接改" | 错误修正会引入新 Bug。用证据说话。 |

## Front-dev-flow 适配

- 审查反馈与你的判定、证据一并存入 `docs/feature/<safe-branch-name>/evidence/code-review/`。
- 代码审查不替代验证：实施改动后仍需通过 `$front-dev-flow:verification-before-completion`。
- 三角色协同：Playwright 验收、视觉验收、整分支评估在适用时由不同角色执行，不与实施者为同一人。
- 受托模式下，审查反馈需与整分支评估一并提交父任务，用于交付审查、质量门记录和终态裁决。
