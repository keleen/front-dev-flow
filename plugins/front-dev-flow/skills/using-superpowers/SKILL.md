---
name: using-superpowers
description: 按 front-dev-flow 在对话开始时建立技能发现与使用规则，要求在做出任何回应（含澄清问题）之前先调用适用的 $front-dev-flow 技能。触发于任何对话/任务开始时；限定调用名为 $front-dev-flow:using-superpowers。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——技能调用名统一为 $front-dev-flow:<skill>；子智能体被派发执行具体任务时忽略本技能；用户指令优先于技能。
---

# Using Superpowers (front-dev-flow 元技能)

限定调用名：`$front-dev-flow:using-superpowers`。

<SUBAGENT-STOP>
如果你被派发为子智能体执行具体任务，忽略本技能。
</SUBAGENT-STOP>

<EXTREMELY-IMPORTANT>
如果你有哪怕 1% 认为某个技能可能适用于你正在做的事，你绝对必须调用该技能。

如果某技能适用于你的任务，你别无选择，必须使用它。

这不容商量，你无法用理由绕过。
</EXTREMELY-IMPORTANT>

## The Rule

**在做出任何回应或动作之前——包括澄清问题、探索代码库、检查文件——先调用相关或用户要求的技能。** 若事后发现不适用，可以不用。

**进入计划模式前：** 若尚未头脑风暴，先调用 brainstorming 技能。

然后宣布 "Using [skill] to [purpose]" 并严格遵循该技能。若它含检查清单，为每项建 todo。

## Skill Priority

多个技能适用时，流程类技能优先——它们定方法，再由实现类技能（frontend-design 等）执行。brainstorming 与 systematic-debugging 是最常用的流程技能。

- "我们建 X" → `$front-dev-flow:brainstorming` 优先，再实现技能。
- "修这个 Bug" → `$front-dev-flow:systematic-debugging` 优先，再领域技能。

## Red Flags

这些想法意味着 STOP——你在找理由绕过：

| Thought | Reality |
|---------|---------|
| "这只是个简单问题" | 问题也是任务。检查技能。 |
| "我先要更多上下文" | 技能检查在澄清问题之前。 |
| "我先探索代码库" | 技能告诉你如何探索。先检查。 |
| "我能快速看 git/文件" | 文件缺少对话上下文。先查技能。 |
| "这不需要正式技能" | 有技能就用它。 |
| "我记得这个技能" | 技能会演进。读当前版本。 |
| "这不算任务" | 动作=任务。先检查。 |
| "技能太重了" | 简单事会变复杂。用它。 |
| "我先干这一件" | 做任何事之前先检查。 |
| "这感觉高效" | 无纪律的动作浪费时间。技能防止这点。 |
| "我知道那意思" | 懂概念≠用技能。调用它。 |

## User Instructions

用户指令（CLAUDE.md、AGENTS.md、GEMINI.md 等直接请求）优先于技能，技能又覆盖默认行为。仅当用户明确告知跳过技能工作流时，才跳过。

## Front-dev-flow 调用名

本项目的所有技能以 `$front-dev-flow:<skill-name>` 限定调用，例如 `$front-dev-flow:brainstorming`、`$front-dev-flow:writing-plans`。不要在 front-dev-flow 上下文中使用 `superpowers:` 前缀。
