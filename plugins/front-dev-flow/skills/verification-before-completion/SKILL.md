---
name: verification-before-completion
description: 按 front-dev-flow 在声明完成、通过或可交付前执行证据核验。触发于准备输出 COMPLETED、VISUAL_ACCEPTED、测试通过、审查通过、插件可安装或目标已完成时；限定调用名为 $front-dev-flow:verification-before-completion。
---

# Verification Before Completion

限定调用名：`$front-dev-flow:verification-before-completion`。

任何完成声明前，先把每个显式需求、产物、命令、测试、门禁和终态条件映射到当前证据。证据必须来自真实文件、命令输出、测试结果、截图、审查记录、运行状态或用户决定。

没有执行的测试不能写成通过；间接或不完整证据不能证明广泛结论；发现缺口时继续工作或进入 `WAITING_USER`，不得用“看起来没问题”替代验证。
