---
name: test-driven-development
description: 按 front-dev-flow 执行严格 TDD。触发于任何可执行代码的新功能、Bug 修复、重构、性能优化或测试补充实施时；限定调用名为 $front-dev-flow:test-driven-development。
---

# Test Driven Development

限定调用名：`$front-dev-flow:test-driven-development`。

所有可执行代码遵循 RED、Verify RED、GREEN、Verify GREEN、REFACTOR。先写能表达目标行为的失败测试，实际运行并确认因目标能力缺失而失败，再写最小实现并运行同一测试通过，最后在测试持续通过下整理。

缺陷修复必须先稳定复现并建立回归测试。重构必须先锁定外部行为。性能优化必须先建立可重复基线。测试补充必须证明新增测试能发现目标错误或覆盖缺口。

TDD 证据写入 `docs/feature/<safe-branch-name>/evidence/` 并汇总到 `delivery-report.md`。未证明失败的事后测试不能作为 TDD 证据。
