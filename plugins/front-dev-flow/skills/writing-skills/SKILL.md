---
name: writing-skills
description: 按 front-dev-flow 在创建新技能、编辑现有技能或部署前验证技能时，用 TDD 方法论（先基线失败、再写技能、再验证）编写流程文档。触发于新建/修改/验证技能时；限定调用名为 $front-dev-flow:writing-skills。
source:
  project: Superpowers
  license: MIT
  adaptation: 适配 front-dev-flow 约束——调用名用 $front-dev-flow:；技能仅含 SKILL.md（不引入附属脚本/references）；技能发现优化原则内联；与本项目测试约束一致。
---

# Writing Skills

限定调用名：`$front-dev-flow:writing-skills`。

**写技能 = 把 TDD 应用于流程文档。**

你写测试用例（用子智能体跑压力场景），看它失败（基线行为），写技能（文档），看它通过（智能体遵守），再重构（堵漏洞）。

**Core principle:** 若你没见过智能体在没有技能时失败，你就不知道技能是否教对了东西。

**REQUIRED BACKGROUND:** 用本技能前必须理解 `$front-dev-flow:test-driven-development`。该技能定义红-绿-重构循环，本技能把 TDD 适配到文档。

## What is a Skill?

**技能**是经证实的技术、模式或工具的参考指南。帮助未来智能体找到并应用有效方法。

**技能是：** 可复用技术、模式、工具、参考指南。
**技能不是：** 你某次解决问题的叙事。

## TDD Mapping for Skills

| TDD Concept | Skill Creation |
|-------------|----------------|
| 测试用例 | 带子智能体的压力场景 |
| 生产代码 | 技能文档（SKILL.md） |
| 测试失败（红） | 无技能时智能体违规（基线） |
| 测试通过（绿） | 有技能时智能体遵守 |
| 重构 | 堵漏洞同时保持遵守 |
| 先写测试 | 写技能前先跑基线场景 |
| 看它失败 | 记录智能体确切的找理由话术 |
| 最小代码 | 写针对那些特定违规的技能 |
| 看它通过 | 验证智能体现在遵守 |
| 重构循环 | 发现新理由→堵→重验 |

## When to Create a Skill

**创建当：** 技术对你非直觉显然、你会跨项目复用、模式普适、他人受益。
**不创建当：** 一次性方案、别处已充分文档化、项目专属约定（放指令文件）、可用正则/校验自动化的机械约束。

## SKILL.md Structure

Frontmatter (YAML)：`name` 与 `description` 两个必填；`description` 用第三人称、只描述何时用（"Use when..."），**绝不**总结工作流（否则智能体会走捷径不读正文）。

```markdown
---
name: Skill-Name-With-Hyphens
description: Use when [specific triggering conditions and symptoms]
---

# Skill Name
## Overview
## When to Use
## Core Pattern
## Quick Reference
## Common Mistakes
```

## Skill Discovery Optimization (SDO)

**描述 = 何时用，不是做了什么。**
- ✅ `description: Use when implementing any feature or bugfix, before writing implementation code`
- ❌ `description: Use for TDD - write test first, watch it fail, write minimal code, refactor`

关键词覆盖：错误、症状、同义词、工具名。动词优先命名：`writing-skills` 优于 `skill-creation`。

## The Iron Law (Same as TDD)

```
NO SKILL WITHOUT A FAILING TEST FIRST
```

适用于新技能**和**对现有技能的编辑。写技能前没测？删了重来。改技能没测？同样违规。

## RED-GREEN-REFACTOR for Skills

- **RED：** 不用技能跑压力场景，记录确切行为/理由话术。
- **GREEN：** 写最小技能，针对那些具体理由。重跑，智能体应遵守。
- **REFACTOR：** 发现新理由→加显式对策→重测直到无懈可击。

## Bulletproofing Skills Against Rationalization

纪律型技能（如 TDD）需抵御理由化：
- 早期加原则："违反规则的字面即违反精神。"
- 建理由化表，每条借口给现实对照。
- 建 Red Flags 自检清单。
- 堵每个漏洞：不只陈述规则，禁止具体绕过手段。

## Front-dev-flow 约束

- 技能仅含 `SKILL.md`，不引入 `scripts/`、`references/` 或附属文件（与项目测试 `files:["SKILL.md"]` 一致）。
- 跨技能引用用 `$front-dev-flow:<skill>` 限定名，不写 `@` 强制加载路径。
- 部署前按本项目 `tests/` 跑结构校验，确保 frontmatter、source 段、checksum 合规。
