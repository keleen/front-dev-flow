---
name: receiving-code-review
description: 按 front-dev-flow 接收、核实并处理代码审查意见。触发于收到 P0/P1/P2/P3 发现项、需要判断审查意见是否成立或实施修复时；限定调用名为 $front-dev-flow:receiving-code-review。
---

# Receiving Code Review

限定调用名：`$front-dev-flow:receiving-code-review`。

先根据代码、需求、测试和证据核实审查意见是否成立。不要盲目同意，也不要无证据驳回。成立的 P0/P1/P2 必须修复、补充或调整测试，并重新运行对应门禁。

如果修复需要扩大范围、新增依赖、删除或重命名文件、改变外部副作用或修改审批对象，必须回到对应审批。
