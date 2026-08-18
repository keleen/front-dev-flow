import type { ArtifactIndex, WorkflowState } from "../../shared/schema.js";

// Inline 卡片动作定义限制最多一个主操作和一个次操作。
export interface CardAction {
  label: string;
  kind: "primary" | "secondary";
}

// 通用卡片属性用于任务设置、审批、阻断和交付摘要视图。
export interface WorkflowCardProps {
  title: string;
  summary: string;
  actions: CardAction[];
}

// 渲染简洁 Inline 卡片，所有关键状态都使用文本表达。
export function WorkflowCard({ title, summary, actions }: WorkflowCardProps) {
  return (
    <section className="fd-card" aria-label={title}>
      <h2>{title}</h2>
      <p>{summary}</p>
      <div className="fd-actions">
        {actions.slice(0, 2).map((action) => (
          <button className={`fd-button fd-button-${action.kind}`} key={action.label} type="button">
            {action.label}
          </button>
        ))}
      </div>
    </section>
  );
}

// 渲染工作流 Fullscreen 总览，展示阶段、审批、门禁和阻断项。
export function WorkflowOverview({ state }: { state: WorkflowState }) {
  return (
    <main className="fd-fullscreen">
      <header>
        <h1>{state.safeBranchName}</h1>
        <p>{state.phase}</p>
      </header>
      <section aria-label="审批状态">
        <h2>审批</h2>
        <p>需求方案：{state.approvals.designApproved ? "已批准" : "未批准"}</p>
        <p>计划与用例：{state.approvals.planApproved ? "已批准" : "未批准"}</p>
      </section>
      <section aria-label="质量门">
        <h2>质量门</h2>
        <ul>
          {state.gates.map((gate) => (
            <li key={gate.name}>
              <strong>{gate.name}</strong>：{gate.status}。{gate.summary}
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="阻断项">
        <h2>阻断项</h2>
        {state.blockers.length === 0 ? <p>当前无阻断项。</p> : <ul>{state.blockers.map((blocker) => <li key={blocker}>{blocker}</li>)}</ul>}
      </section>
    </main>
  );
}

// 渲染产物浏览 Fullscreen，按组展示 docs/feature 真实路径。
export function ArtifactBrowser({ index }: { index: ArtifactIndex }) {
  return (
    <main className="fd-fullscreen">
      <header>
        <h1>产物浏览</h1>
        <p>{index.artifactRoot}</p>
      </header>
      {index.groups.map((group) => (
        <section aria-label={group.title} key={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.files.map((file) => (
              <li key={file.path}>
                <strong>{file.status}</strong> {file.path}：{file.description}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
