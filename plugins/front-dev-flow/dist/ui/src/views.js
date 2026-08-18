import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 渲染简洁 Inline 卡片，所有关键状态都使用文本表达。
export function WorkflowCard({ title, summary, actions }) {
    return (_jsxs("section", { className: "fd-card", "aria-label": title, children: [_jsx("h2", { children: title }), _jsx("p", { children: summary }), _jsx("div", { className: "fd-actions", children: actions.slice(0, 2).map((action) => (_jsx("button", { className: `fd-button fd-button-${action.kind}`, type: "button", children: action.label }, action.label))) })] }));
}
// 渲染工作流 Fullscreen 总览，展示阶段、审批、门禁和阻断项。
export function WorkflowOverview({ state }) {
    return (_jsxs("main", { className: "fd-fullscreen", children: [_jsxs("header", { children: [_jsx("h1", { children: state.safeBranchName }), _jsx("p", { children: state.phase })] }), _jsxs("section", { "aria-label": "\u5BA1\u6279\u72B6\u6001", children: [_jsx("h2", { children: "\u5BA1\u6279" }), _jsxs("p", { children: ["\u9700\u6C42\u65B9\u6848\uFF1A", state.approvals.designApproved ? "已批准" : "未批准"] }), _jsxs("p", { children: ["\u8BA1\u5212\u4E0E\u7528\u4F8B\uFF1A", state.approvals.planApproved ? "已批准" : "未批准"] })] }), _jsxs("section", { "aria-label": "\u8D28\u91CF\u95E8", children: [_jsx("h2", { children: "\u8D28\u91CF\u95E8" }), _jsx("ul", { children: state.gates.map((gate) => (_jsxs("li", { children: [_jsx("strong", { children: gate.name }), "\uFF1A", gate.status, "\u3002", gate.summary] }, gate.name))) })] }), _jsxs("section", { "aria-label": "\u963B\u65AD\u9879", children: [_jsx("h2", { children: "\u963B\u65AD\u9879" }), state.blockers.length === 0 ? _jsx("p", { children: "\u5F53\u524D\u65E0\u963B\u65AD\u9879\u3002" }) : _jsx("ul", { children: state.blockers.map((blocker) => _jsx("li", { children: blocker }, blocker)) })] })] }));
}
// 渲染产物浏览 Fullscreen，按组展示 docs/feature 真实路径。
export function ArtifactBrowser({ index }) {
    return (_jsxs("main", { className: "fd-fullscreen", children: [_jsxs("header", { children: [_jsx("h1", { children: "\u4EA7\u7269\u6D4F\u89C8" }), _jsx("p", { children: index.artifactRoot })] }), index.groups.map((group) => (_jsxs("section", { "aria-label": group.title, children: [_jsx("h2", { children: group.title }), _jsx("ul", { children: group.files.map((file) => (_jsxs("li", { children: [_jsx("strong", { children: file.status }), " ", file.path, "\uFF1A", file.description] }, file.path))) })] }, group.title)))] }));
}
