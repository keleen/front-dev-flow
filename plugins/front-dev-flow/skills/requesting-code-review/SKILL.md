---
name: requesting-code-review
description: 按 front-dev-flow 发起独立代码审查。触发于实施与测试完成后，需要审查正确性、安全、性能、框架规范、测试有效性和范围控制时；限定调用名为 $front-dev-flow:requesting-code-review。
---

# Requesting Code Review

限定调用名：`$front-dev-flow:requesting-code-review`。

审查必须覆盖需求一致性、边界、错误恢复、安全、权限、敏感数据、性能、并发、Vue/Nuxt 或 React/Next.js 约束、测试有效性、证据完整性和未授权范围扩展。

输出按 P0、P1、P2、P3 分级。P0/P1/P2 必须修复并重新验证，除非用户明确接受 `PARTIAL`。分支评估不能替代代码审查。
