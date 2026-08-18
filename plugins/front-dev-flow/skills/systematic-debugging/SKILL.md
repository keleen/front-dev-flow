---
name: systematic-debugging
description: 按 front-dev-flow 系统化定位 Bug、测试失败、E2E 失败、视觉差异或异常行为。触发于出现失败、回归、阻断、原因不明或需要根因分析时；限定调用名为 $front-dev-flow:systematic-debugging。
---

# Systematic Debugging

限定调用名：`$front-dev-flow:systematic-debugging`。

先复现，再缩小范围，再提出最小修复。不得在未确认根因时猜测式改动。每个假设都要能被命令、日志、截图、diff、测试或代码事实验证。

如果修复会改变需求方案、扩大文件范围、新增依赖、删除文件、改外部副作用或突破审批边界，必须回到对应审批。发现用户已有改动、`HEAD` 漂移或文件并发变化时进入 `WAITING_USER`。
