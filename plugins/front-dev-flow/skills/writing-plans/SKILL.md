---
name: writing-plans
description: 按 front-dev-flow 编写实施计划、测试用例和质量门。触发于需求方案已批准，需要生成文件级任务、TDD 步骤、测试映射、权限边界和验收命令时；限定调用名为 $front-dev-flow:writing-plans。
---

# Writing Plans

限定调用名：`$front-dev-flow:writing-plans`。

在需求方案审批后执行。计划必须写入 `docs/feature/<safe-branch-name>/implementation-plan.md`，测试用例写入 `docs/feature/<safe-branch-name>/test-case.md`，并作为一个不可拆分审批包提交给用户。

计划必须包含文件级修改步骤、任务依赖、可写范围、只读范围、禁止范围、RED/GREEN 命令、验收命令、质量门、外部副作用、依赖变更、删除或重命名、证据要求和不适用理由。

用户批准前不得编码、安装依赖或执行有副作用命令。计划实质变化时，第二次审批整体失效。
