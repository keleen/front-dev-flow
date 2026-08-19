---
name: figma-implement-design
description: 按 front-dev-flow 获取 Figma 或设计截图上下文并实现获批 UI 范围。触发于用户要求根据 Figma 实现界面、读取 Figma 设计、对齐设计稿、补齐素材或由 $front-dev-flow:front-dev-flow 受托执行 Figma 实现子任务时；限定调用名为 $front-dev-flow:figma-implement-design。
source:
  project: OpenDesign figma-implement-design
  license: MIT-compatible (待发布前复核上游许可证)
  adaptation: 适配 front-dev-flow 约束——Figma 读取优先级、双审批、figma.md 与视觉验收交接。
---

# Figma Implement Design

限定调用名：`$front-dev-flow:figma-implement-design`。

## 模式

- 只读分析模式：只读取 Figma、截图和代码复用线索，不修改仓库。
- 独立专项交付模式：先完成 front-dev-flow 预检和双审批，只实现获批 UI 范围。
- 受托执行模式：作为父任务子任务执行，只返回实现结果、证据和阻断项。

## 流程

1. 优先使用 `figma_rest` 获取结构化设计上下文、节点截图、素材和稳定版本标识；不可用时按用户授权选择其他 Figma 能力。
2. 将 Figma 链接、文件、节点、Frame、状态、断点、素材、访问状态和歧义写入 `docs/feature/<safe-branch-name>/figma.md`。
3. 识别目标仓库的现有组件、设计 token、样式工具、响应式模式和 Storybook 约定。
4. 未完成需求方案审批前，只能写 `requirements.md`、`figma.md` 和 `design.md`。
5. 未完成计划与用例审批前，不得编写实现代码、测试代码、安装依赖或改 Story。
6. 实施后必须交给 `$front-dev-flow:storybook-figma-validation` 做独立视觉验收。

## 阻断

Figma 权限不足、版本漂移、节点不唯一、缺少桌面或移动真相源、素材无法脱敏、目标组件归属不清或需要引入 Storybook 但未获批准时，进入 `WAITING_USER`。

不得声称 1:1 还原，除非视觉门禁返回 `VISUAL_ACCEPTED`。
