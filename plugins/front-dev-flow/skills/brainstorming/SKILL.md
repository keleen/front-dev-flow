---
name: brainstorming
description: 按 front-dev-flow 做需求头脑风暴、澄清和方案形成。触发于用户提出前端需求、Bug、Figma/UI、重构、性能或测试目标但范围、行为、验收或风险尚不清晰时；限定调用名为 $front-dev-flow:brainstorming。
---

# Brainstorming

限定调用名：`$front-dev-flow:brainstorming`。

在 `$front-dev-flow:front-dev-flow` 中用于形成 `requirements.md` 和 `design.md`。先理解仓库事实和用户目标，再一次只问最影响范围、行为或验收的一件事。适合选择题时给 2 到 3 个互斥选项、推荐项和影响说明，并允许用户自由输入。

未获得需求方案审批前，不得编写实现代码、测试代码、安装依赖或执行有副作用命令。方案变化影响目标、范围、文件、依赖、质量门或风险时，必须重新审批。

输出必须写入 `docs/feature/<safe-branch-name>/requirements.md` 和 `docs/feature/<safe-branch-name>/design.md`，或在只读分析模式下返回等价 Markdown。
