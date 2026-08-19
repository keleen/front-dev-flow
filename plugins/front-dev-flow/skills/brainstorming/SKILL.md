---
name: brainstorming
description: 按 front-dev-flow 在执行任何代码、计划或设计文档之前，先与用户澄清需求与方案，确认范围、约束与验收标准。触发于任何新功能、变更、Bug 修复或"实现 X"类请求；限定调用名为 $front-dev-flow:brainstorming。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——需求写入 requirements.md，方案写入 design.md；澄清先于任何代码、范围/验收/约束显式化、受托模式下不提前进入实施。
---

# Brainstorming

限定调用名：`$front-dev-flow:brainstorming`。

在开始写代码、计划或设计文档之前，先与用户把需求、约束和验收标准想清楚。这一步的质量决定后续所有步骤的质量。跳过它会导致构建错误的东西。

**Core principle:** 在写任何 artifact 之前先想清楚。需求不清时，先澄清，再设计，再计划，再编码。

**Violating the letter of this process is violating the spirit of it.**

## The Iron Law

```
NO ARTIFACTS WITHOUT CLARIFYING REQUIREMENTS AND SCOPE FIRST
```

如果用户直接要代码但没有明确需求，先回到这一步。**不要**立即开始实现。

## When to Use

Always:
- 新功能请求
- 变更或重构请求
- Bug 修复（先确认根因与预期行为）
- "实现 X"、"加个 Y"类请求
- 任何产出代码、计划或设计文档的任务

**Even when** the request seems clear. 清晰的需求也可能有隐含假设、边界情况或未声明的约束。

**Don't skip when:**
- 用户已给出详细 spec（仍有未覆盖的边界）
- 你"知道他们想要什么"（确认比假设快）
- 时间紧（错误的实现更慢）

## The Process

必须按顺序完成各阶段，再进入下一阶段。

### Phase 1: Clarify the Goal

**Before anything else:**

1. **确认核心目标** — 用户真正想解决什么问题？有时请求的是手段而非目的。
2. **确认范围** — 这次做什么、不做什么？明确的"不做"和"做"同样重要。
3. **确认约束** — 技术栈、平台、性能、依赖、合规、现有模式。
4. **确认验收标准** — 怎么算"完成"？用户如何验证？

**如果需求模糊：** 用具体问题澄清，不要猜测。
- 差："你想要什么颜色？"
- 好："列表页需要支持分页还是无限滚动？数据量级大概多少？"

### Phase 2: Explore Options

**当存在多个合理方向时：**

1. **列出候选方案** — 通常 2-4 个。
2. **对每个说明权衡** — 复杂度、灵活性、性能、维护成本。
3. **用用户能理解的语言** — 避免只有专家懂的术语。
4. **让用户在概念层面选择** — 用终端讨论，不要用视觉辅助处理纯文字决策。

**决定是否用视觉辅助（Visual Companion）：** 只有当"用户看到比读到更易理解"时才用浏览器展示。UI 布局、配色、架构图用浏览器；需求范围、概念 A/B、权衡表用终端。

### Phase 3: Decide and Document

1. **与用户确认选择** — 不要替他们决定范围。
2. **写需求文档** — 将原始需求、资料索引、澄清问答、范围、非目标和验收标准保存到 `docs/feature/<safe-branch-name>/requirements.md`。
3. **写方案文档** — 将行为、UI、数据流、异常、风险、复用分析、影响预览、关键决策与理由保存到 `docs/feature/<safe-branch-name>/design.md`。
4. **规格审查**（可选但推荐）— 派发一个规格审查子智能体，按下面的审查清单确认 `requirements.md` 与 `design.md` 完整、一致、可计划。

### Phase 4: Hand Off

澄清与设计完成后：
- `requirements.md` 与 `design.md` 共同作为第一次审批包提交给用户审批。
- 审批通过后才进入 `$front-dev-flow:writing-plans`。
- **受托执行模式下**：未经审批不得提前进入实施。

## Visual Companion（可选，浏览器辅助）

**When to Use:** 按问题决定，不应整场都用。判断标准：**用户看到是否比读到更易理解？**

**用浏览器：** UI 线框、架构图、并排视觉对比、设计打磨、空间关系（状态机/流程图）。
**用终端：** 需求范围、概念 A/B/C、权衡表、技术决策、澄清问题。

**How It Works:** 写 HTML 到屏幕目录，用户在浏览器查看并可点击选择；选择记录在状态目录供下轮读取。

**Front-dev-flow 适配：** 本项目不内置视觉辅助服务器脚本。若需视觉辅助：
- 用静态 HTML 文件写入 `docs/feature/<safe-branch-name>/mockups/`，并把路径告知用户。
- 或用终端 ASCII/Markdown 图表表达布局与架构。
- 不要在 SKILL.md 之外新增脚本或附属文件；保持本 skill 为单一 `SKILL.md`。

**Content fragment 示例（可直接作为 HTML 片段写文件）：**

```html
<h2>哪种布局更合适？</h2>
<p class="subtitle">考虑可读性与视觉层次</p>
<div class="options">
  <div class="option" data-choice="a">
    <div class="letter">A</div>
    <div class="content"><h3>单列</h3><p>干净、聚焦的阅读体验</p></div>
  </div>
  <div class="option" data-choice="b">
    <div class="letter">B</div>
    <div class="content"><h3>双列</h3><p>侧边导航 + 主内容</p></div>
  </div>
</div>
```

**Design Tips:** 每屏 2-4 个选项；用真实内容（而非占位符）揭示设计问题；聚焦布局与结构而非像素级；每次迭代写新文件。

## Spec Document Reviewer Prompt（规格审查模板）

派发规格审查子智能体时使用。目的：确认需求与方案完整、一致、可进入计划。在 `requirements.md` 与 `design.md` 写入 `docs/feature/<safe-branch-name>/` 之后派发。

```
你是一名需求方案文档审查员。验证该需求与方案完整且可用于计划。

Requirements 路径：[REQUIREMENTS_FILE_PATH]
Design 路径：[DESIGN_FILE_PATH]

检查项：
| 类别 | 看什么 |
| 完整性 | TODO、占位符、"TBD"、未完成章节 |
| 一致性 | 内部矛盾、冲突需求 |
| 清晰度 | 模糊到会导致构建错误东西的需求 |
| 范围 | 聚焦到单个计划——不覆盖多个独立子系统 |
| YAGNI | 未请求的功能、过度设计 |

校准：只标记会在计划阶段引发真实问题的项。缺失章节、矛盾、会两解的模糊需求才是问题；措辞微调、风格偏好不是。

输出：
## Requirements and Design Review
**状态：** Approved | Issues Found
**问题（如有）：** [章节 X]：[具体问题] - [为何影响计划]
**建议（咨询性，不阻断）：** [改进建议]
```

除非存在会导致错误计划的严重缺口，否则批准。

## Red Flags - STOP and Clarify

如果你发现自己在想：
- "我先写代码，需求之后再说"
- "他们大概想要 X，直接做"
- "这很明显，不需要问"
- "跳过澄清，快点交付"
- "用户说了实现 X，直接开始"

**All of these mean: STOP. Return to Phase 1.**

## Common Rationalizations

| 借口 | 现实 |
|------|------|
| "需求很简单，不用澄清" | 简单需求也有隐含假设。澄清很快。 |
| "紧急情况，没时间澄清" | 构建错误的东西更慢。 |
| "我先做个原型再问" | 原型锁定错误方向。先澄清。 |
| "用户会看代码再改" | 代码≠需求文档。先对齐意图。 |
| "他们说了实现 X" | "实现 X"可能是手段，不是目的。确认目标。 |

## Quick Reference

| 阶段 | 关键活动 | 成功标准 |
|------|----------|----------|
| 1. 澄清目标 | 目标、范围、约束、验收 | 用户与你对"做什么/不做什么"一致 |
| 2. 探索选项 | 列方案、权衡、视觉与否 | 方向明确 |
| 3. 决定并文档 | 确认、写 requirements/design、审查 | 需求与方案完整可计划 |
| 4. 交接 | 审批、进入计划 | 第一次审批通过 |

## Front-dev-flow 适配要点

- 需求文档落盘：`docs/feature/<safe-branch-name>/requirements.md`。
- 方案文档落盘：`docs/feature/<safe-branch-name>/design.md`。
- `requirements.md` 与 `design.md` 是**第一次审批包**，审批通过后才进入 `$front-dev-flow:writing-plans`。
- 澄清阶段不得编码、安装依赖或执行有副作用命令。
- 受托执行模式下，未经审批不得提前进入实施。
- 本 skill 仅含 `SKILL.md`，不引入附属脚本或文件。
