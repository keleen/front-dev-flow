import { ArtifactBrowser, WorkflowCard, WorkflowOverview } from "./views.js";
import type { ArtifactIndex, WorkflowState } from "../../shared/schema.js";

// 默认工作流状态用于 UI 资源单独加载时展示可理解的降级内容。
const DEFAULT_STATE: WorkflowState = {
  taskId: "front-dev-flow",
  safeBranchName: "feature-front-dev-flow",
  artifactRoot: "docs/feature/feature-front-dev-flow",
  currentGitBranch: "UNKNOWN",
  phase: "WAITING_USER",
  approvals: {
    designApproved: false,
    planApproved: false
  },
  gates: [
    { name: "仓库与任务基线", status: "NOT_RUN", summary: "等待 MCP 工具读取目标仓库事实。" }
  ],
  blockers: ["需要通过 MCP 工具刷新状态。"],
  markdown: "当前 UI 显示默认等待状态。"
};

// 默认产物索引用于没有工具结果时展示统一产物目录规则。
const DEFAULT_ARTIFACTS: ArtifactIndex = {
  artifactRoot: "docs/feature/feature-front-dev-flow",
  groups: [
    {
      title: "front-dev-flow 产物",
      files: [
        { path: "requirements.md", status: "MISSING", description: "需求与澄清。" },
        { path: "design.md", status: "MISSING", description: "需求方案。" },
        { path: "implementation-plan.md", status: "MISSING", description: "实施计划。" },
        { path: "test-case.md", status: "MISSING", description: "测试用例。" },
        { path: "delivery-report.md", status: "MISSING", description: "交付报告。" }
      ]
    }
  ],
  markdown: "等待产物索引工具结果。"
};

// Plugin UI 根组件提供任务设置、审批、总览、阻断、交付和产物浏览的首版结构。
export default function App() {
  return (
    <div className="fd-shell">
      <WorkflowCard
        title="任务设置"
        summary="确认目标应用、安全名称和 docs/feature 产物目录后才能初始化任务。"
        actions={[
          { label: "确认并开始", kind: "primary" },
          { label: "修改设置", kind: "secondary" }
        ]}
      />
      <WorkflowCard
        title="需求方案审批"
        summary="审批绑定当前 design.md 版本；方案实质变化后必须重新审批。"
        actions={[
          { label: "批准当前版本", kind: "primary" },
          { label: "提出修改", kind: "secondary" }
        ]}
      />
      <WorkflowCard
        title="计划与用例审批"
        summary="implementation-plan.md 与 test-case.md 是不可拆分审批包。"
        actions={[
          { label: "批准计划与用例", kind: "primary" },
          { label: "提出修改", kind: "secondary" }
        ]}
      />
      <WorkflowOverview state={DEFAULT_STATE} />
      <WorkflowCard
        title="阻断恢复"
        summary="显示停止原因、已完成阶段、当前安全状态和最多三条恢复路径。"
        actions={[
          { label: "查看恢复路径", kind: "primary" },
          { label: "返回对话", kind: "secondary" }
        ]}
      />
      <WorkflowCard
        title="交付摘要"
        summary="展示终态、完成度、测试、审查、真实联调、剩余风险和完整报告入口。"
        actions={[
          { label: "查看完整报告", kind: "primary" },
          { label: "继续讨论", kind: "secondary" }
        ]}
      />
      <ArtifactBrowser index={DEFAULT_ARTIFACTS} />
    </div>
  );
}
