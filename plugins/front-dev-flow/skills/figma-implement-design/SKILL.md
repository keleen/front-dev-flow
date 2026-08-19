---
name: figma-implement-design
description: 按 front-dev-flow 获取 Figma 或设计截图上下文并实现获批 UI 范围，追求 1:1 视觉还原。触发于用户要求根据 Figma 实现界面、读取 Figma 设计、对齐设计稿、补齐素材或由 $front-dev-flow:front-dev-flow 受托执行 Figma 实现子任务时；限定调用名为 $front-dev-flow:figma-implement-design。
source:
  project: OpenDesign figma-implement-design (curated from Figma's MCP server guide)
  license: MIT-compatible (待发布前复核上游许可证)
  adaptation: 基于 open-design 目录条目改造为 front-dev-flow 约束——Figma 读取优先级、双审批、figma.md 与视觉验收交接、不引入上游附属脚本（单一 SKILL.md）。
---

# Figma Implement Design

限定调用名：`$front-dev-flow:figma-implement-design`。

将 Figma 设计转化为生产级代码，追求 1:1 视觉还原。适合把 Figma Frame 直接交给前端智能体实现。

> 来源：Figma 的 MCP server guide（经 Open Design 整理）。本项目不引入上游 bundle 的脚本/references，工作流内联于本 SKILL.md，保持单一 `SKILL.md`。

## 模式

- **只读分析模式**：只读取 Figma、截图和代码复用线索，不修改仓库。
- **独立专项交付模式**：先完成 front-dev-flow 预检和双审批，只实现获批 UI 范围。
- **受托执行模式**：作为父任务子任务执行，只返回实现结果、证据和阻断项。

## 流程

1. 优先使用 `figma_rest` 获取结构化设计上下文、节点截图、素材和稳定版本标识；不可用时按用户授权选择其他 Figma 能力。
2. 将 Figma 链接、文件、节点、Frame、状态、断点、素材、访问状态和歧义写入 `docs/feature/<safe-branch-name>/figma.md`。
3. 识别目标仓库的现有组件、设计 token、样式工具、响应式模式和 Storybook 约定。
4. 未完成需求方案审批前，只能写 `requirements.md`、`figma.md` 和 `design.md`。
5. 未完成计划与用例审批前，不得编写实现代码、测试代码、安装依赖或改 Story。
6. 实施后必须交给 `$front-dev-flow:storybook-figma-validation` 做独立视觉验收。

## 1:1 还原纪律

- 以视觉门禁结论为准，不凭主观声称还原度。
- 不得声称 1:1 还原，除非视觉门禁返回 `VISUAL_ACCEPTED`。
- 还原以"视觉一致"为目标，而非像素级硬拷贝；交互、可达性、响应式断点同样计入还原质量。

## 阻断

Figma 权限不足、版本漂移、节点不唯一、缺少桌面或移动真相源、素材无法脱敏、目标组件归属不清或需要引入 Storybook 但未获批准时，进入 `WAITING_USER`。

## 与其他 front-dev-flow 技能的协同

| 阶段 | 调用 |
|------|------|
| 澄清需求 | `$front-dev-flow:brainstorming` |
| 写计划 | `$front-dev-flow:writing-plans` |
| 测试先行 | `$front-dev-flow:test-driven-development` |
| 视觉验收 | `$front-dev-flow:storybook-figma-validation` |
| 完成前验证 | `$front-dev-flow:verification-before-completion` |

## Front-dev-flow 适配要点

- 需求/设计文档落盘 `docs/feature/<safe-branch-name>/`，figma.md 记录设计上下文与歧义。
- 实施前需通过方案审批与计划/用例审批（双审批）。
- 视觉验收由不同于实施者的角色执行，结论纳入交付审查、质量门记录和终态裁决。
- 受托模式下未经审批不得提前进入实现；返回结果含实现、证据与阻断项。
