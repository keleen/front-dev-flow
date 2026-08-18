---
name: storybook-figma-validation
description: Use when a Storybook component must match a Figma frame, design screenshot, or visual specification at 1:1 fidelity, especially when visual differences, missing style evidence, or release pressure could lead to premature approval.
---

# Storybook Figma Validation

## 核心原则

“Storybook 能渲染”与“视觉验收通过”是两个状态。组件必须先生成并可渲染，再完成样式表核对，最后用统一渲染条件做截图 1:1 对比；三段证据链缺一不可。

**违反门禁的字面规则，就是违反 1:1 复刻的目标。**“看起来差不多”、功能测试通过、评审人肉眼确认、发布窗口快关闭，都不能替代样式表和截图证据。

## 适用条件

满足以下任一情况时使用：

- 需要把 Figma、设计截图或视觉规范实现为 Storybook 组件；
- 需求出现“1:1、pixel perfect、视觉还原、截图验收、对比图、不得有视觉差异”；
- 组件已能渲染，但字体、间距、颜色、状态或截图差异尚未被逐项证明；
- 团队想在 Figma 不可访问、样式信息不完整或发布压力下先合并、后补视觉验证。

不把“默认 token”“功能测试通过”或“组件可演示”当作视觉门禁的替代条件。

## 两种完成状态

| 状态 | 必要证据 | 能否宣称 1:1 通过 |
|---|---|---|
| `COMPONENT_READY` | Storybook story 可访问、组件正常渲染、API/结构/交互状态可复现 | 否 |
| `VISUAL_ACCEPTED` | `COMPONENT_READY` + 完整样式表核对 + 标准化截图对比 + 差异闭环记录 | 是 |

Figma、参考截图、字体、关键 token 或目标 viewport 缺失时，只能标记 `BLOCKED_VISUAL`；可以交付“组件已生成”，不能交付“视觉验收完成”。

## 强制流程

### 1. 先生成 Storybook 对应组件

先找到真实目标仓库、组件目录、Storybook 入口和 Figma 参考 frame。生成组件及 stories，覆盖设计要求的默认、hover、focus、active、disabled、loading、空数据、长文本和响应式状态；每个状态必须有稳定可复现的输入。

完成本阶段后只写 `COMPONENT_READY`。不要把本阶段截图当成验收截图，也不要在没有目标仓库时假装已经生成组件。

### 2. 截图前先做样式表对比

建立一张 Figma → Storybook 的逐项核对表。每一项填写设计值、实现值、差值、修复动作和状态；禁止只写“整体相似”。至少核对：

| 类别 | 必查字段 |
|---|---|
| 字体 | font family、字号、字重、行高、字距、文本颜色、大小写与截断 |
| 布局 | 宽高、定位、外边距、内边距、gap、对齐、换行、溢出 |
| 外观 | 背景、边框颜色/宽度、圆角、阴影、不透明度、渐变 |
| 组件状态 | default、hover、focus、active、disabled、loading、error |
| 资源 | 图标、图片、SVG viewBox、裁切、加载态、替代文本 |
| 环境 | viewport、DPR、缩放、字体加载完成、主题、方向、浏览器 |

关键字段缺值时，状态为 `BLOCKED_VISUAL`，不是“按经验补齐”。先修正样式表中真实差异，再进入截图对比。

### 3. 统一条件后做截图 1:1 对比

对 Figma 与 Storybook 使用同一 viewport、DPR、缩放比例、字体、主题、组件状态和裁切范围；去除浏览器外壳、滚动条和无关装饰。截图前确认字体与资源已加载，避免把加载时序当成样式差异。

逐状态生成 Storybook 截图，与对应 Figma frame 做并排、透明叠加或像素 diff。检查整体位置后，再检查文本基线、边界、padding、颜色、阴影和状态差异。抗锯齿只能在渲染条件已统一且差异局限于像素噪声时单独标注，不能用来掩盖 padding、字体规格、颜色或 hover 的真实差异。

### 4. 只允许证据驱动的放行

放行前必须同时具备：

1. Storybook URL 或本地入口，以及每个状态的 story 名称；
2. 样式表核对结果，所有关键行均为 `MATCH` 或有明确、已批准的渲染差异；
3. 固定 viewport/DPR/字体/状态的原始截图、叠加图或 diff 图；
4. 每个差异的结论：已修复、属于统一环境后的渲染噪声，或阻塞；
5. 可复查的命令、脚本、提交或产物路径。

任一证据缺失，结论必须是 `BLOCKED_VISUAL`。不输出“基本通过”“先合并后补”“视觉上没问题”等模糊结论。

## 快速判定

```text
Storybook 组件可渲染？
  否 → BLOCKED_COMPONENT
  是 → 样式表已逐项核对？
          否 → BLOCKED_VISUAL
          是 → 截图条件已标准化并完成 1:1 对比？
                  否 → BLOCKED_VISUAL
                  是 → 关键差异已闭环？
                          否 → 修复并重新核对、重新截图
                          是 → VISUAL_ACCEPTED
```

## 压力下的固定规则

| 常见说法 | 固定处理 |
|---|---|
| “发布窗口只剩 15 分钟，先合并” | 保留 `COMPONENT_READY`，但视觉门禁仍为 `BLOCKED_VISUAL`；窗口不能改变放行标准。 |
| “设计负责人说看起来差不多” | 记录为意见，不替代逐项样式表和截图证据。 |
| “Figma 打不开，先用默认 token” | 默认 token 只能形成待校准实现；没有参考基线不得宣称 1:1。 |
| “已经写了几小时，删掉重做太浪费” | 不要求删除可用组件；要求继续修正并重新对比，已投入时间不能成为放行理由。 |
| “测试都通过了，截图下个任务补” | 功能测试只证明行为，不证明视觉；两个状态必须分别记录。 |
| “3% 差异都是抗锯齿” | 先统一环境，再定位差异；padding、字体、颜色、边界和交互状态未核实前一律不放行。 |

## 一个合格的交付记录

```text
结论：BLOCKED_VISUAL
组件状态：COMPONENT_READY
Storybook：<入口>/<组件>/<状态>
参考基线：<Figma frame 或截图路径>
样式表：<核对表路径>；字体/间距/颜色/状态仍有 <n> 项未 MATCH
截图条件：viewport=<w>x<h>，DPR=<d>，字体=<font>，状态=<state>
对比证据：<原图、叠加图、diff 图路径>
阻塞原因：<缺少参考图 / padding 差异 / 字体未加载 / 状态不一致>
下一动作：<修复字段并重新截图；未完成前不得宣称视觉通过>
```

## 常见错误

- 先写“已完成”再补证据；正确顺序是先产出证据，最后生成门禁结论。
- 只对比颜色和外轮廓；字体、行高、间距、阴影、边框和状态往往是主要差异来源。
- 用不同 viewport、DPR 或字体环境截图；这会制造无法解释的 diff。
- 把 Figma 导出图的 2x 像素、浏览器外壳或裁切范围直接与 Storybook 图比较。
- 只截默认状态；设计稿要求的每个可见状态都必须单独核对。
- 发现参考资料缺失仍填写猜测值；猜测必须标阻塞，不能伪装成 MATCH。

## 红旗：立即停止放行

- 还没有样式表，却准备截图或合并；
- 还没有统一 viewport、DPR、字体和状态；
- Figma 不可访问，却准备宣称 1:1；
- 只说“看起来差不多”“整体没问题”；
- 把“测试通过”“Storybook 能打开”“负责人同意”当作视觉证据；
- 想把截图对比改成后续任务；
- 想用抗锯齿、时间不足或已投入成本解释真实布局差异。

**触发任一红旗时，停止输出 `VISUAL_ACCEPTED`，回到样式表核对或标记 `BLOCKED_VISUAL`。**

**REQUIRED SUB-SKILL:** 使用 `superpowers:verification-before-completion`，在声称完成前验证所有证据。
