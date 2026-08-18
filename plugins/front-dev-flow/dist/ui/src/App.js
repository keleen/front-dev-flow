import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ArtifactBrowser, WorkflowCard, WorkflowOverview } from "./views.js";
// 默认工作流状态用于 UI 资源单独加载时展示可理解的降级内容。
const DEFAULT_STATE = {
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
const DEFAULT_ARTIFACTS = {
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
    return (_jsxs("div", { className: "fd-shell", children: [_jsx(WorkflowCard, { title: "\u4EFB\u52A1\u8BBE\u7F6E", summary: "\u786E\u8BA4\u76EE\u6807\u5E94\u7528\u3001\u5B89\u5168\u540D\u79F0\u548C docs/feature \u4EA7\u7269\u76EE\u5F55\u540E\u624D\u80FD\u521D\u59CB\u5316\u4EFB\u52A1\u3002", actions: [
                    { label: "确认并开始", kind: "primary" },
                    { label: "修改设置", kind: "secondary" }
                ] }), _jsx(WorkflowCard, { title: "\u9700\u6C42\u65B9\u6848\u5BA1\u6279", summary: "\u5BA1\u6279\u7ED1\u5B9A\u5F53\u524D design.md \u7248\u672C\uFF1B\u65B9\u6848\u5B9E\u8D28\u53D8\u5316\u540E\u5FC5\u987B\u91CD\u65B0\u5BA1\u6279\u3002", actions: [
                    { label: "批准当前版本", kind: "primary" },
                    { label: "提出修改", kind: "secondary" }
                ] }), _jsx(WorkflowCard, { title: "\u8BA1\u5212\u4E0E\u7528\u4F8B\u5BA1\u6279", summary: "implementation-plan.md \u4E0E test-case.md \u662F\u4E0D\u53EF\u62C6\u5206\u5BA1\u6279\u5305\u3002", actions: [
                    { label: "批准计划与用例", kind: "primary" },
                    { label: "提出修改", kind: "secondary" }
                ] }), _jsx(WorkflowOverview, { state: DEFAULT_STATE }), _jsx(WorkflowCard, { title: "\u963B\u65AD\u6062\u590D", summary: "\u663E\u793A\u505C\u6B62\u539F\u56E0\u3001\u5DF2\u5B8C\u6210\u9636\u6BB5\u3001\u5F53\u524D\u5B89\u5168\u72B6\u6001\u548C\u6700\u591A\u4E09\u6761\u6062\u590D\u8DEF\u5F84\u3002", actions: [
                    { label: "查看恢复路径", kind: "primary" },
                    { label: "返回对话", kind: "secondary" }
                ] }), _jsx(WorkflowCard, { title: "\u4EA4\u4ED8\u6458\u8981", summary: "\u5C55\u793A\u7EC8\u6001\u3001\u5B8C\u6210\u5EA6\u3001\u6D4B\u8BD5\u3001\u5BA1\u67E5\u3001\u771F\u5B9E\u8054\u8C03\u3001\u5269\u4F59\u98CE\u9669\u548C\u5B8C\u6574\u62A5\u544A\u5165\u53E3\u3002", actions: [
                    { label: "查看完整报告", kind: "primary" },
                    { label: "继续讨论", kind: "secondary" }
                ] }), _jsx(ArtifactBrowser, { index: DEFAULT_ARTIFACTS })] }));
}
