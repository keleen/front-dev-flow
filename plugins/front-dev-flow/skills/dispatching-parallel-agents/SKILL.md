---
name: dispatching-parallel-agents
description: 按 front-dev-flow 判断哪些独立子任务可以并行派发。触发于获批计划包含多个无共享文件、无共享资源、无顺序依赖的实施、验收或审查任务时；限定调用名为 $front-dev-flow:dispatching-parallel-agents。
---

# Dispatching Parallel Agents

限定调用名：`$front-dev-flow:dispatching-parallel-agents`。

只有可写文件、生成物、依赖、锁文件、端口、服务、浏览器和证据目录均不重叠，且无顺序依赖的任务才能并行。存在共享文件、共享资源或前后依赖时必须串行。

不得为了并行创建 Git worktree。多智能体能力不可用时，完整交付不得降级为单智能体自测自审，应进入 `WAITING_USER`。

每个子任务必须带目标、输入、可写范围、只读范围、禁止范围、命令、验收门和证据路径。
