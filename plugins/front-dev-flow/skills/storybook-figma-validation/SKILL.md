---
name: storybook-figma-validation
description: 按 front-dev-flow 验证 Storybook 组件、真实页面或页面区域与 Figma、UI 截图、视觉规范的一致性。触发于用户要求 1:1、pixel perfect、视觉还原、截图验收、Figma 对比、Storybook 验收，或由 $front-dev-flow:front-dev-flow 受托执行视觉门禁时；限定调用名为 $front-dev-flow:storybook-figma-validation。
---

# Storybook Figma Validation

限定调用名：`$front-dev-flow:storybook-figma-validation`。

## 核心原则

“Storybook 能渲染”与“视觉验收通过”是两个状态。组件必须先可复现渲染，再完成结构与样式表核对，最后在统一条件下做截图 1:1 对比。三段证据缺一不可。

## 模式

- 只读分析模式：只读取设计、Storybook、页面、截图和 computed style，不修改业务代码，不生成完整交付状态。
- 独立专项交付模式：用户直接要求实现或修正视觉专项时，先执行 front-dev-flow 预检和双审批，只改获批组件、Story、测试和 `docs/feature/<safe-branch-name>/`。
- 受托执行模式：作为 `$front-dev-flow:front-dev-flow` 父任务的视觉门禁，只读验收实现结果，返回 `VISUAL_ACCEPTED`、`BLOCKED_VISUAL` 或发现项，不自行结束父任务。

## 状态

| 状态 | 必要证据 | 能否声明视觉通过 |
|---|---|---|
| `COMPONENT_READY` | Storybook story 或真实页面可访问、目标状态可复现、组件或页面正常渲染 | 否 |
| `VISUAL_ACCEPTED` | `COMPONENT_READY`、完整结构与样式表核对、标准化截图对比、关键差异闭环 | 是 |
| `BLOCKED_VISUAL` | 缺少 Figma、截图、字体、关键 token、目标 viewport、Storybook 或真实页面证据 | 否 |
| `WAITING_USER` | 缺少权限、真相源、版本选择、引入 Storybook 批准或设计裁决 | 否 |

## 强制流程

### 1. 固定视觉真相源

遇到 Figma 链接时，优先使用 `figma_rest`，其次使用已连接的官方 Figma 连接器，再其次使用符合要求的 Figma MCP。必须固定文件、节点、版本或截图来源。无法访问或版本漂移时进入 `WAITING_USER`。

桌面端和移动端必须分别具有获批真相源，不得由单端设计自动合成另一端。

### 2. 建立可复现目标

新增或修改的可复用组件必须提供对应 Story，覆盖设计中实际存在的 default、hover、focus、active、disabled、loading、error、空数据、长文本和响应式状态。页面级组合或非复用组件可以在真实页面执行等价验收。

仓库缺少 Storybook 且任务涉及可复用组件时，必须请求用户批准引入；用户不批准且视觉门禁仍适用时，只能返回 `BLOCKED_VISUAL` 或由父任务裁决 `PARTIAL`。

### 3. 截图前先做结构与样式表核对

逐项建立 Figma 或截图到 Storybook/页面的核对表。至少核对：

- 字体：font family、字号、字重、行高、字距、文本颜色、大小写、截断。
- 布局：宽高、定位、margin、padding、gap、对齐、换行、溢出。
- 外观：背景、边框颜色和宽度、圆角、阴影、不透明度、渐变。
- 状态：default、hover、focus、active、disabled、loading、error。
- 资源：图标、图片、SVG viewBox、裁切、加载态、替代文本。
- 环境：viewport、DPR、缩放、字体加载、主题、方向、浏览器。

computed style 和设计参数要求精确一致。关键字段缺值时不能按经验补齐，必须标记 `BLOCKED_VISUAL` 或请求裁决。

### 4. 统一条件后截图 1:1 对比

对真相源与实现使用同一 viewport、DPR、缩放比例、字体、主题、状态和裁切范围。截图前确认字体、图片和异步数据已加载。

截图差异默认最多允许 `0.1%`，且只用于浏览器栅格化噪声。关键元素缺失、错位、内容溢出、错误状态、素材错误、字体规格、padding、颜色、边界或交互状态差异不受截图容差保护。

### 5. 写入证据

适用 Figma 验收时，在 `docs/feature/<safe-branch-name>/figma-validation.md` 写入：

- 设计来源、节点、版本、截图或真相源路径。
- Storybook URL 或真实页面入口、状态和 viewport。
- 结构与样式表核对结果。
- 原始截图、叠加图或 diff 图路径。
- 每个差异的结论：已修复、统一环境后的渲染噪声、阻塞或需用户裁决。
- 最终状态：`VISUAL_ACCEPTED`、`BLOCKED_VISUAL` 或 `WAITING_USER`。

脱敏截图和 diff 放入 `docs/feature/<safe-branch-name>/evidence/`。不得保存凭证、私密账号、受保护 Figma 原图或无法脱敏内容。

支持 MCP Apps 的宿主中，受托执行模式必须把视觉验收结果交给父任务使用 `record_quality_gate` 记录 `storybook-figma-validation` 的状态和证据路径；发现 P0/P1/P2/P3 视觉问题时，父任务使用 `record_review_finding` 记录发现编号、优先级、状态和摘要。

## 放行规则

只有同时具备可复现目标、完整结构与样式表、标准化截图、差异闭环和可复查证据路径，才能输出 `VISUAL_ACCEPTED`。

发现任一缺失证据、关键差异未闭环、Figma 不可访问、Storybook 缺失未获批、截图条件不统一或 P0/P1/P2 视觉问题时，停止放行并返回 `BLOCKED_VISUAL` 或 `WAITING_USER`。
