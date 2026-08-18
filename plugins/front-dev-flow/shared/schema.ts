import { z } from "zod";

// 安全分支名称允许的前缀集合，与需求文档 FR-30 保持一致。
export const SAFE_BRANCH_PREFIXES = [
  "feature",
  "fix",
  "refactor",
  "perf",
  "test",
  "docs",
  "chore"
] as const;

// 工作流阶段枚举用于 MCP 工具、Plugin UI 和 Markdown 降级保持同一语义。
export const WORKFLOW_PHASES = [
  "DESIGNING",
  "PLANNING",
  "IMPLEMENTING",
  "VALIDATING",
  "REVIEWING",
  "WAITING_USER",
  "CANCEL_PENDING",
  "FINALIZING"
] as const;

// 终态枚举用于交付摘要和恢复逻辑避免把部分完成误报为完整完成。
export const TERMINAL_STATES = ["COMPLETED", "PARTIAL", "BLOCKED", "CANCELLED"] as const;

// 质量门状态枚举用于 UI 与结构化工具结果统一展示门禁结果。
export const GATE_STATUSES = ["PASSED", "FAILED", "BLOCKED", "NOT_APPLICABLE", "NOT_RUN"] as const;

// 审查问题优先级枚举用于终态裁决，P0/P1/P2 在 COMPLETED 前必须清零。
export const REVIEW_PRIORITIES = ["P0", "P1", "P2", "P3"] as const;

// 审查问题状态枚举用于区分已解决问题和只允许 PARTIAL 的接受风险。
export const REVIEW_FINDING_STATUSES = ["OPEN", "RESOLVED", "ACCEPTED_RISK"] as const;

// 安全分支名称输入 schema 校验任务类型和用户目标。
export const SafeBranchSuggestionInputSchema = z.object({
  taskType: z.enum(SAFE_BRANCH_PREFIXES),
  goal: z.string().min(1),
  existingNames: z.array(z.string()).default([])
});

// 任务状态 schema 是 UI 投影和 Markdown 降级的最小共享数据结构。
export const WorkflowStateSchema = z.object({
  taskId: z.string(),
  safeBranchName: z.string(),
  artifactRoot: z.string(),
  currentGitBranch: z.string(),
  phase: z.enum(WORKFLOW_PHASES),
  approvals: z.object({
    designApproved: z.boolean(),
    planApproved: z.boolean()
  }),
  gates: z.array(
    z.object({
      name: z.string(),
      status: z.enum(GATE_STATUSES),
      evidencePath: z.string().optional(),
      summary: z.string()
    })
  ),
  blockers: z.array(z.string()),
  markdown: z.string()
});

// 审批类型枚举用于绑定需求方案审批和计划用例审批两个独立门禁。
export const APPROVAL_TYPES = ["design", "plan"] as const;

// 单个审批记录 schema 绑定文档路径、版本和用户确认信息。
export const ApprovalRecordSchema = z.object({
  type: z.enum(APPROVAL_TYPES),
  approved: z.boolean(),
  documentPath: z.string(),
  documentVersion: z.string(),
  approvedBy: z.string(),
  approvedAt: z.string(),
  summary: z.string()
});

// 单个质量门记录 schema 绑定门禁名称、状态、证据路径和执行摘要。
export const QualityGateRecordSchema = z.object({
  name: z.string().min(1),
  status: z.enum(GATE_STATUSES),
  evidencePath: z.string().optional(),
  summary: z.string().min(1),
  updatedAt: z.string()
});

// 单个审查发现 schema 绑定唯一编号、优先级、状态和处理摘要。
export const ReviewFindingSchema = z.object({
  id: z.string().min(1),
  priority: z.enum(REVIEW_PRIORITIES),
  status: z.enum(REVIEW_FINDING_STATUSES),
  evidencePath: z.string().optional(),
  summary: z.string().min(1),
  updatedAt: z.string()
});

// 落盘任务状态 schema 是恢复任务和 UI 投影的仓库内事实来源。
export const PersistedWorkflowStateSchema = z.object({
  schemaVersion: z.literal(1),
  taskId: z.string(),
  safeBranchName: z.string(),
  artifactRoot: z.string(),
  currentGitBranch: z.string(),
  hasFigma: z.boolean(),
  phase: z.enum(WORKFLOW_PHASES),
  requirementSummary: z.string(),
  approvals: z.object({
    design: ApprovalRecordSchema.optional(),
    plan: ApprovalRecordSchema.optional()
  }),
  qualityGates: z.array(QualityGateRecordSchema).default([]),
  reviewFindings: z.array(ReviewFindingSchema).default([]),
  terminalState: z.enum(TERMINAL_STATES).optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});

// 产物索引 schema 用于 Fullscreen 产物浏览和无 UI 文本输出。
export const ArtifactIndexSchema = z.object({
  artifactRoot: z.string(),
  groups: z.array(
    z.object({
      title: z.string(),
      files: z.array(
        z.object({
          path: z.string(),
          status: z.enum(["MISSING", "GENERATED", "STALE", "NOT_APPLICABLE"]),
          description: z.string()
        })
      )
    })
  ),
  markdown: z.string()
});

// 从 schema 推导的任务状态类型供 server 和 UI 共享。
export type WorkflowState = z.infer<typeof WorkflowStateSchema>;

// 从 schema 推导的落盘状态类型供 MCP 工具读写。
export type PersistedWorkflowState = z.infer<typeof PersistedWorkflowStateSchema>;

// 从 schema 推导的产物索引类型供 server 和 UI 共享。
export type ArtifactIndex = z.infer<typeof ArtifactIndexSchema>;

// 将自然语言目标转换为可读的 ASCII kebab-case 片段。
export function slugifyGoal(goal: string): string {
  return goal
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, " ")
    .replace(/_/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

// 根据任务类型、目标和已存在名称生成符合 FR-30 的安全候选名称。
export function suggestSafeBranchName(
  taskType: (typeof SAFE_BRANCH_PREFIXES)[number],
  goal: string,
  existingNames: string[] = []
): string {
  const slug = slugifyGoal(goal) || "frontend-task";
  const base = `${taskType}-${slug}`.slice(0, 63).replace(/-+$/g, "");

  if (!existingNames.includes(base)) {
    return base;
  }

  for (let index = 2; index < 100; index += 1) {
    const suffix = `-${index}`;
    const candidate = `${base.slice(0, 63 - suffix.length).replace(/-+$/g, "")}${suffix}`;

    if (!existingNames.includes(candidate)) {
      return candidate;
    }
  }

  throw new Error("无法生成不冲突的安全名称");
}

// 判断名称是否符合 front-dev-flow 安全目录段和候选分支名约束。
export function isSafeBranchName(value: string): boolean {
  const hasValidShape = /^[a-z0-9](?:[a-z0-9-]{1,61})[a-z0-9]$/.test(value);
  const hasSingleHyphens = !value.includes("--");
  const hasAllowedPrefix = SAFE_BRANCH_PREFIXES.some((prefix) => value.startsWith(`${prefix}-`));
  const forbiddenNames = new Set(["main", "master", "head", "con", "prn", "aux", "nul"]);

  return hasValidShape && hasSingleHyphens && hasAllowedPrefix && !forbiddenNames.has(value);
}
