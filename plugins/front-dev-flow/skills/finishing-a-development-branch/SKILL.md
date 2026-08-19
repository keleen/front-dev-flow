---
name: finishing-a-development-branch
description: 按 front-dev-flow 在实现完成且验证通过后，决定如何整合分支工作。触发于实现完成、验证通过、需决定合并/PR/保留时；限定调用名为 $front-dev-flow:finishing-a-development-branch。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——本项目不创建 worktree，故移除 worktree 清理逻辑，改为常规 git 操作；集成决策由用户定；删除分支需显式输入 discard 确认；与交付审查和终态裁决协同。
---

# Finishing a Development Branch

限定调用名：`$front-dev-flow:finishing-a-development-branch`。

**Core principle:** 验证通过 → 确认集成方式 → 由用户决策 → 执行选择。

**Announce at start:** "I'm using the finishing-a-development-branch skill to complete this work."（中文：我正在用 finishing-a-development-branch 技能完成此工作。）

> Front-dev-flow 适配：本项目**不创建 worktree**，所以本技能不含 worktree 创建/清理逻辑。所有 git 操作在当前仓库内进行。

## Step 1: Verify Tests

运行项目完整测试套件（`npm test` 等）。

**若测试失败**，报告并停止——菜单只在全绿后出现：
```
Tests failing (<N> failures). Must fix before completing:
[Show failures]
```
**若通过**：继续 Step 2。

## Step 2: Determine Base Branch

基线分支是本次工作分叉自的分支（通常记于 plan 或对话中）。若未知，问："This branch split from <最佳猜测> - is that correct?" 合并到错误基线代价高，先确认。

## Step 3: Present Options

```
Implementation complete. What would you like to do?

1. Merge back to <base-branch> locally
2. Push and create a Pull Request
3. Keep the branch as-is (I'll handle it later)

Which option?
```

按菜单原样呈现，等用户回答——整合决策是用户的，不是你的。

## Step 4: Execute Choice

### Option 1: Merge Locally

```bash
git checkout <base-branch>
git pull
git merge <feature-branch>
# 验证合并结果
<test command>
```

若合并结果测试失败：停止，保留分支与提交，调查（未推送，可恢复）。合并结果全绿后删除分支：
```bash
git branch -d <feature-branch>
```

### Option 2: Push and Create PR

```bash
git push -u origin <feature-branch>
```

用 forge 工具创建 PR（遵循仓库 PR 模板与约定），把 URL 报给用户。保留分支供 PR 反馈迭代。

### Option 3: Keep As-Is

报告："Keeping branch <name>." 不删除、不推送。

### If your human partner asks to discard the work

仅当用户明确要求丢弃时才走此路径。先确认：
```
This will permanently delete:
- Branch <name>
- All commits: <commit-list>

Type 'discard' to confirm.
```
收到确切 `discard` 后强制删除分支：
```bash
git branch -D <feature-branch>
```

## Quick Reference

| Option | Merge | Push | Cleanup Branch |
|--------|-------|------|----------------|
| 1. Merge locally | yes | - | yes |
| 2. Create PR | - | yes | - |
| 3. Keep as-is | - | - | - |
| Discard (仅显式请求) | - | - | yes (force) |

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "测试本会话早过了" | 在即将整合的树上重跑。绿只证明它跑过的那棵树。 |
| "他们显然想合并" | 整合是用户决策。呈现菜单并等。 |
| "'丢了吧'算确认" | 仅键入 `discard` 授权删除。 |
| "基线显然 main" | 确认分叉点或问。合错基线难回退。 |
| "推送被拒，强推解决" | 被拒=远端变了。调查；强推仅用户显式要求。 |

## Front-dev-flow 适配要点

- 本项目不创建 worktree，无 worktree 清理步骤。
- 完成前验证走 `$front-dev-flow:verification-before-completion`。
- 整分支评估由不同于实施者的角色执行，结论纳入交付审查和终态裁决。
- 受托模式下，分支整合决策需用户基于交付报告、质量门和整分支评估结论确认。
