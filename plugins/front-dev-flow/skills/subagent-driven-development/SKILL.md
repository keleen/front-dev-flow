---
name: subagent-driven-development
description: 按 front-dev-flow 用独立子智能体执行获批计划。触发于计划已审批、任务契约明确且需要实施者、Playwright、视觉验收、代码审查或分支评估角色隔离时；限定调用名为 $front-dev-flow:subagent-driven-development。
---

# Subagent Driven Development

限定调用名：`$front-dev-flow:subagent-driven-development`。

主智能体负责流程、审批、任务契约、调度、边界检查、证据核验和最终报告。子智能体只能执行获批契约中的目标、命令、范围、资源和验收门，不得自行扩大范围。

实施、Playwright、视觉验收、代码审查和整分支评估在适用时必须由不同角色执行。子智能体状态不明时，必须阻止相同范围被重新派发，直到能证明旧执行者已经停止。
