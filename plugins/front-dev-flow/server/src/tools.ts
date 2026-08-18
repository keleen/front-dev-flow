import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  ApprovalRecordSchema,
  ArtifactIndexSchema,
  PersistedWorkflowStateSchema,
  QualityGateRecordSchema,
  ReviewFindingSchema,
  SafeBranchSuggestionInputSchema,
  TERMINAL_STATES,
  WorkflowStateSchema,
  isSafeBranchName,
  suggestSafeBranchName
} from "../../shared/schema.js";

// MCP 工具响应类型描述结构化内容和 Markdown 降级文本。
export interface ToolResult<TStructuredContent> {
  [key: string]: unknown;
  structuredContent: TStructuredContent;
  content: Array<{ type: "text"; text: string }>;
}

// doctor 工具输入允许指定目标工作区；缺失时返回需要上下文的降级清单。
export const DoctorInputSchema = z.object({
  workspaceRoot: z.string().optional()
});

// 工作流状态工具输入通过安全名称定位本次任务产物目录。
export const WorkflowStatusInputSchema = z.object({
  workspaceRoot: z.string().optional(),
  safeBranchName: z.string().min(3)
});

// 产物索引工具输入通过安全名称定位 docs/feature 目录。
export const ArtifactIndexInputSchema = z.object({
  workspaceRoot: z.string().optional(),
  safeBranchName: z.string().min(3),
  hasFigma: z.boolean().default(false)
});

// 任务初始化工具输入负责创建统一 docs/feature 产物目录。
export const InitializeTaskArtifactsInputSchema = z.object({
  workspaceRoot: z.string().min(1),
  safeBranchName: z.string().min(3),
  currentGitBranch: z.string().min(1),
  hasFigma: z.boolean().default(false),
  requirementSummary: z.string().default(""),
  userConfirmedTaskSettings: z.literal(true)
});

// 审批记录工具输入将用户决定绑定到准确文档版本。
export const RecordApprovalInputSchema = z.object({
  workspaceRoot: z.string().min(1),
  safeBranchName: z.string().min(3),
  approvalType: z.enum(["design", "plan"]),
  documentPath: z.string().min(1),
  documentVersion: z.string().min(1),
  approvedBy: z.string().min(1),
  summary: z.string().min(1),
  userConfirmedApproval: z.literal(true)
});

// 质量门记录工具输入用于保存测试、构建、视觉验收和审查等门禁证据。
export const RecordQualityGateInputSchema = z.object({
  workspaceRoot: z.string().min(1),
  safeBranchName: z.string().min(3),
  gateName: z.string().min(1),
  status: z.enum(["PASSED", "FAILED", "BLOCKED", "NOT_APPLICABLE", "NOT_RUN"]),
  summary: z.string().min(1),
  evidencePath: z.string().optional()
});

// 审查发现记录工具输入用于跟踪 P0/P1/P2/P3 的打开、解决或接受风险状态。
export const RecordReviewFindingInputSchema = z.object({
  workspaceRoot: z.string().min(1),
  safeBranchName: z.string().min(3),
  id: z.string().min(1),
  priority: z.enum(["P0", "P1", "P2", "P3"]),
  status: z.enum(["OPEN", "RESOLVED", "ACCEPTED_RISK"]),
  summary: z.string().min(1),
  evidencePath: z.string().optional()
});

// 整分支评估输入承接 branch-change-test-assessment 的固定输出块。
const BranchAssessmentInputSchema = z.object({
  changeBackground: z.string().min(1),
  changeScope: z.string().min(1),
  impactScope: z.string().min(1),
  testRecommendation: z.string().min(1),
  testCases: z.array(z.string().min(1)).min(1)
});

// 终态裁决工具输入用于生成交付报告并防止把阻断状态误报为 COMPLETED。
export const FinalizeDeliveryInputSchema = z.object({
  workspaceRoot: z.string().min(1),
  safeBranchName: z.string().min(3),
  requestedState: z.enum(TERMINAL_STATES),
  summary: z.string().min(1),
  branchAssessment: BranchAssessmentInputSchema.optional(),
  userConfirmedTerminalState: z.literal(true)
});

// 统一状态文件名，放在任务产物根目录中作为恢复事实来源。
const WORKFLOW_STATE_FILE_NAME = "front-dev-flow-state.json";

// 必需基础产物文件列表，所有成功初始化任务都必须创建。
const REQUIRED_ARTIFACT_FILES = [
  "requirements.md",
  "design.md",
  "implementation-plan.md",
  "test-case.md",
  "delivery-report.md"
] as const;

// Figma 输入存在时需要额外创建的条件产物。
const FIGMA_ARTIFACT_FILES = ["figma.md", "figma-validation.md"] as const;

// COMPLETED 终态必须记录的专项质量门；执行或不执行都要留下可审计结论。
const REQUIRED_COMPLETION_GATE_NAMES = [
  "branch-change-test-assessment",
  "playwright-e2e-validation",
  "storybook-figma-validation"
] as const;

// 这些专项门禁如果标记为已执行通过，必须提供测试或对比报告证据路径。
const REPORT_REQUIRED_GATE_NAMES = new Set<string>([
  "playwright-e2e-validation",
  "storybook-figma-validation"
]);

// 根据工作区根目录和安全名称计算绝对产物根路径。
function resolveArtifactRoot(workspaceRoot: string, safeBranchName: string): string {
  return path.join(workspaceRoot, "docs", "feature", safeBranchName);
}

// 根据安全名称返回仓库内相对产物根路径。
function relativeArtifactRoot(safeBranchName: string): string {
  return `docs/feature/${safeBranchName}`;
}

// 执行只读命令并返回修剪后的输出，失败时返回 undefined 供调用方转成检查项。
function runReadOnlyCommand(command: string, args: string[], cwd: string): string | undefined {
  try {
    return execFileSync(command, args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    }).trim();
  } catch {
    return undefined;
  }
}

// 根据锁文件判断目标仓库包管理器，遵循单工作区不混用原则。
function detectPackageManager(workspaceRoot: string): string | undefined {
  const candidates = [
    { fileName: "pnpm-lock.yaml", name: "pnpm" },
    { fileName: "yarn.lock", name: "yarn" },
    { fileName: "package-lock.json", name: "npm" },
    { fileName: "bun.lockb", name: "bun" },
    { fileName: "bun.lock", name: "bun" }
  ];
  const found = candidates.filter((candidate) => existsSync(path.join(workspaceRoot, candidate.fileName)));

  if (found.length !== 1) {
    return undefined;
  }

  return found[0].name;
}

// 读取 package.json 并合并 dependencies 与 devDependencies，解析失败时返回空对象。
function readPackageDependencies(workspaceRoot: string): Record<string, string> {
  const packageJsonPath = path.join(workspaceRoot, "package.json");

  if (!existsSync(packageJsonPath)) {
    return {};
  }

  try {
    const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };

    return {
      ...(packageJson.dependencies ?? {}),
      ...(packageJson.devDependencies ?? {})
    };
  } catch {
    return {};
  }
}

// 根据依赖声明识别支持的前端框架，优先选择更具体的 Nuxt/Next.js。
function detectFrontendFramework(workspaceRoot: string): string | undefined {
  const dependencies = readPackageDependencies(workspaceRoot);

  if (dependencies.next) {
    return "Next.js";
  }

  if (dependencies.nuxt) {
    return "Nuxt";
  }

  if (dependencies.react || dependencies["react-dom"]) {
    return "React";
  }

  if (dependencies.vue) {
    return "Vue";
  }

  return undefined;
}

// 校验安全名称，避免路径穿越、默认分支名和非法目录段。
function assertSafeBranchName(safeBranchName: string): void {
  if (!isSafeBranchName(safeBranchName)) {
    throw new Error(`安全名称 ${safeBranchName} 不符合安全名称规则`);
  }
}

// 生成单个 Markdown 产物初始内容，保留中文说明和相对事实。
function createArtifactTemplate(fileName: string, safeBranchName: string, summary: string): string {
  return `# ${fileName.replace(/\.md$/, "")}\n\n任务：${safeBranchName}\n\n摘要：${summary || "待补充"}\n\n> 本文件由 front-dev-flow 初始化，后续内容必须保持脱敏并指向同一 docs/feature 产物目录。\n`;
}

// 读取落盘工作流状态，如果文件不存在则返回 undefined。
function readPersistedState(workspaceRoot: string, safeBranchName: string) {
  const statePath = path.join(resolveArtifactRoot(workspaceRoot, safeBranchName), WORKFLOW_STATE_FILE_NAME);

  if (!existsSync(statePath)) {
    return undefined;
  }

  return PersistedWorkflowStateSchema.parse(JSON.parse(readFileSync(statePath, "utf8")));
}

// 写入落盘工作流状态，使用两空格 JSON 方便人工审计。
function writePersistedState(workspaceRoot: string, safeBranchName: string, state: z.infer<typeof PersistedWorkflowStateSchema>): void {
  const statePath = path.join(resolveArtifactRoot(workspaceRoot, safeBranchName), WORKFLOW_STATE_FILE_NAME);
  writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

// 读取必需落盘状态，缺失时抛出带相对路径的可恢复错误。
function requirePersistedState(workspaceRoot: string, safeBranchName: string) {
  const state = readPersistedState(workspaceRoot, safeBranchName);

  if (!state) {
    throw new Error(`未找到任务状态：${relativeArtifactRoot(safeBranchName)}`);
  }

  return state;
}

// 根据唯一键更新数组记录，保持记录顺序稳定，便于人工审计 diff。
function upsertRecord<TRecord>(records: TRecord[], nextRecord: TRecord, getKey: (record: TRecord) => string): TRecord[] {
  const index = records.findIndex((record) => getKey(record) === getKey(nextRecord));

  if (index === -1) {
    return [...records, nextRecord];
  }

  const nextRecords = [...records];
  nextRecords[index] = nextRecord;

  return nextRecords;
}

// 判断质量门是否满足 COMPLETED 终态的通过条件。
function isCompletedGateStatus(status: string): boolean {
  return status === "PASSED" || status === "NOT_APPLICABLE";
}

// 汇总 COMPLETED 终态阻断项，避免交付报告和工具响应规则分叉。
function collectCompletedBlockers(state: z.infer<typeof PersistedWorkflowStateSchema>): string[] {
  const blockers: string[] = [];

  if (state.approvals.design?.approved !== true) {
    blockers.push("需求方案审批未完成。");
  }

  if (state.approvals.plan?.approved !== true) {
    blockers.push("计划与用例审批未完成。");
  }

  if (state.qualityGates.length === 0) {
    blockers.push("尚未记录任何质量门结果。");
  }

  for (const gateName of REQUIRED_COMPLETION_GATE_NAMES) {
    const gate = state.qualityGates.find((candidate) => candidate.name === gateName);

    if (!gate) {
      blockers.push(`尚未记录 ${gateName} 质量门。`);
      continue;
    }

    if (gate.status === "PASSED" && REPORT_REQUIRED_GATE_NAMES.has(gate.name) && !gate.evidencePath?.trim()) {
      blockers.push(`${gate.name} 已执行但缺少测试报告证据路径。`);
    }

    if (gate.status === "NOT_APPLICABLE" && !gate.summary.trim()) {
      blockers.push(`${gate.name} 未执行时必须说明原因。`);
    }
  }

  for (const gate of state.qualityGates) {
    if (!isCompletedGateStatus(gate.status)) {
      blockers.push(`质量门 ${gate.name} 状态为 ${gate.status}。`);
    }
  }

  for (const finding of state.reviewFindings) {
    const mustBeResolved = ["P0", "P1", "P2"].includes(finding.priority);

    if (mustBeResolved && finding.status !== "RESOLVED") {
      blockers.push(`审查发现 ${finding.id}（${finding.priority}）仍为 ${finding.status}。`);
    }
  }

  return blockers;
}

// 生成交付报告 Markdown，保留终态、审批、质量门和审查发现的可审计摘要。
function createDeliveryReport(
  state: z.infer<typeof PersistedWorkflowStateSchema>,
  terminalState: string,
  summary: string,
  branchAssessment?: z.infer<typeof BranchAssessmentInputSchema>
): string {
  const approvals = [
    `- 需求方案：${state.approvals.design?.approved ? "已批准" : "未批准"} ${state.approvals.design?.documentVersion ?? ""}`.trim(),
    `- 计划与用例：${state.approvals.plan?.approved ? "已批准" : "未批准"} ${state.approvals.plan?.documentVersion ?? ""}`.trim()
  ];
  const gates = state.qualityGates.length > 0
    ? state.qualityGates.map((gate) => `- ${gate.name}：${gate.status}；${gate.summary}${gate.evidencePath ? `；证据：${gate.evidencePath}` : ""}`)
    : ["- 未记录质量门。"];
  const findings = state.reviewFindings.length > 0
    ? state.reviewFindings.map((finding) => `- ${finding.id}：${finding.priority}/${finding.status}；${finding.summary}${finding.evidencePath ? `；证据：${finding.evidencePath}` : ""}`)
    : ["- 未记录审查发现。"];
  const assessment = branchAssessment ?? {
    changeBackground: "未提供整分支评估详情。",
    changeScope: "未提供整分支改动范围。",
    impactScope: "未提供整分支影响范围。",
    testRecommendation: "未提供是否建议测试结论。",
    testCases: ["未提供测试用例。"]
  };
  const testCases = assessment.testCases.map((testCase, index) => `${index + 1}. ${testCase}`);

  return `# delivery-report

任务：${state.safeBranchName}

终态：${terminalState}

摘要：${summary}

产物目录：${state.artifactRoot}

当前真实 Git 分支：${state.currentGitBranch}

## 审批

${approvals.join("\n")}

## 质量门

${gates.join("\n")}

## 审查发现

${findings.join("\n")}

## 整分支评估

### 改动背景

${assessment.changeBackground}

### 改动范围

${assessment.changeScope}

### 影响范围

${assessment.impactScope}

### 是否建议测试

${assessment.testRecommendation}

### 测试用例

${testCases.join("\n")}

更新时间：${state.updatedAt}
`;
}

// 生成任务设置建议，供 Inline 任务设置卡片和 Markdown 降级共用。
export function suggestTaskSettings(input: z.infer<typeof SafeBranchSuggestionInputSchema>) {
  const safeBranchName = suggestSafeBranchName(input.taskType, input.goal, input.existingNames);
  const artifactRoot = `docs/feature/${safeBranchName}`;

  return {
    safeBranchName,
    artifactRoot,
    valid: isSafeBranchName(safeBranchName),
    markdown: `建议名称：${safeBranchName}\n产物目录：${artifactRoot}\n命名依据：${input.taskType} 类型与用户目标生成的小写 ASCII kebab-case。`
  };
}

// 初始化 front-dev-flow 统一产物目录和可恢复状态文件。
export function initializeTaskArtifacts(input: z.infer<typeof InitializeTaskArtifactsInputSchema>) {
  const parsedInput = InitializeTaskArtifactsInputSchema.parse(input);
  assertSafeBranchName(parsedInput.safeBranchName);

  const artifactRoot = resolveArtifactRoot(parsedInput.workspaceRoot, parsedInput.safeBranchName);
  const relativeRoot = relativeArtifactRoot(parsedInput.safeBranchName);

  if (existsSync(artifactRoot) && !existsSync(path.join(artifactRoot, WORKFLOW_STATE_FILE_NAME))) {
    throw new Error(`产物目录已存在但缺少 front-dev-flow 状态文件：${relativeRoot}`);
  }

  mkdirSync(path.join(artifactRoot, "evidence"), { recursive: true });

  const artifactFiles = parsedInput.hasFigma
    ? [...REQUIRED_ARTIFACT_FILES, ...FIGMA_ARTIFACT_FILES]
    : [...REQUIRED_ARTIFACT_FILES];

  for (const fileName of artifactFiles) {
    const filePath = path.join(artifactRoot, fileName);

    if (!existsSync(filePath)) {
      writeFileSync(
        filePath,
        createArtifactTemplate(fileName, parsedInput.safeBranchName, parsedInput.requirementSummary),
        "utf8"
      );
    }
  }

  const now = new Date().toISOString();
  const existingState = readPersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName);
  const state = PersistedWorkflowStateSchema.parse({
    schemaVersion: 1,
    taskId: parsedInput.safeBranchName,
    safeBranchName: parsedInput.safeBranchName,
    artifactRoot: relativeRoot,
    currentGitBranch: parsedInput.currentGitBranch,
    hasFigma: parsedInput.hasFigma,
    phase: existingState?.phase ?? "DESIGNING",
    requirementSummary: parsedInput.requirementSummary,
    approvals: existingState?.approvals ?? {
      design: ApprovalRecordSchema.parse({
        type: "design",
        approved: false,
        documentPath: "design.md",
        documentVersion: "UNAPPROVED",
        approvedBy: "",
        approvedAt: "",
        summary: "需求方案尚未批准"
      }),
      plan: ApprovalRecordSchema.parse({
        type: "plan",
        approved: false,
        documentPath: "implementation-plan.md",
        documentVersion: "UNAPPROVED",
        approvedBy: "",
        approvedAt: "",
        summary: "计划与用例尚未批准"
      })
    },
    qualityGates: existingState?.qualityGates ?? [],
    reviewFindings: existingState?.reviewFindings ?? [],
    terminalState: existingState?.terminalState,
    createdAt: existingState?.createdAt ?? now,
    updatedAt: now
  });

  writePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName, state);

  const structuredContent = {
    status: "INITIALIZED" as const,
    safeBranchName: parsedInput.safeBranchName,
    artifactRoot: relativeRoot,
    files: artifactFiles.map((fileName) => `${relativeRoot}/${fileName}`),
    markdown: `已初始化任务产物目录：${relativeRoot}`
  };

  return {
    structuredContent,
    content: [{ type: "text" as const, text: structuredContent.markdown }]
  };
}

// 记录用户审批，并把审批结果绑定到指定文档版本。
export function recordApproval(input: z.infer<typeof RecordApprovalInputSchema>) {
  const parsedInput = RecordApprovalInputSchema.parse(input);
  assertSafeBranchName(parsedInput.safeBranchName);

  const state = requirePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName);

  const now = new Date().toISOString();
  const approval = ApprovalRecordSchema.parse({
    type: parsedInput.approvalType,
    approved: true,
    documentPath: parsedInput.documentPath,
    documentVersion: parsedInput.documentVersion,
    approvedBy: parsedInput.approvedBy,
    approvedAt: now,
    summary: parsedInput.summary
  });
  const approvals = {
    ...state.approvals,
    [parsedInput.approvalType]: approval
  };
  const nextPhase = approvals.design?.approved && approvals.plan?.approved ? "IMPLEMENTING" : "PLANNING";
  const nextState = PersistedWorkflowStateSchema.parse({
    ...state,
    phase: nextPhase,
    approvals,
    updatedAt: now
  });

  writePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName, nextState);

  const structuredContent = {
    approval,
    phase: nextPhase,
    markdown: `已记录 ${parsedInput.approvalType} 审批，绑定版本 ${parsedInput.documentVersion}。`
  };

  return {
    structuredContent,
    content: [{ type: "text" as const, text: structuredContent.markdown }]
  };
}

// 记录或更新单个质量门结果，供终态裁决和交付报告复用。
export function recordQualityGate(input: z.infer<typeof RecordQualityGateInputSchema>) {
  const parsedInput = RecordQualityGateInputSchema.parse(input);
  assertSafeBranchName(parsedInput.safeBranchName);

  const state = requirePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName);
  const now = new Date().toISOString();
  const qualityGate = QualityGateRecordSchema.parse({
    name: parsedInput.gateName,
    status: parsedInput.status,
    evidencePath: parsedInput.evidencePath,
    summary: parsedInput.summary,
    updatedAt: now
  });
  const nextState = PersistedWorkflowStateSchema.parse({
    ...state,
    phase: parsedInput.status === "PASSED" || parsedInput.status === "NOT_APPLICABLE" ? "VALIDATING" : "WAITING_USER",
    qualityGates: upsertRecord(state.qualityGates, qualityGate, (gate) => gate.name),
    updatedAt: now
  });

  writePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName, nextState);

  const structuredContent = {
    qualityGate,
    phase: nextState.phase,
    markdown: `已记录质量门 ${qualityGate.name}：${qualityGate.status}。`
  };

  return {
    structuredContent,
    content: [{ type: "text" as const, text: structuredContent.markdown }]
  };
}

// 记录或更新单个审查发现，P0/P1/P2 会参与 COMPLETED 终态阻断计算。
export function recordReviewFinding(input: z.infer<typeof RecordReviewFindingInputSchema>) {
  const parsedInput = RecordReviewFindingInputSchema.parse(input);
  assertSafeBranchName(parsedInput.safeBranchName);

  const state = requirePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName);
  const now = new Date().toISOString();
  const reviewFinding = ReviewFindingSchema.parse({
    id: parsedInput.id,
    priority: parsedInput.priority,
    status: parsedInput.status,
    evidencePath: parsedInput.evidencePath,
    summary: parsedInput.summary,
    updatedAt: now
  });
  const hasOpenHighPriorityFinding = ["P0", "P1", "P2"].includes(reviewFinding.priority) && reviewFinding.status !== "RESOLVED";
  const nextState = PersistedWorkflowStateSchema.parse({
    ...state,
    phase: hasOpenHighPriorityFinding ? "REVIEWING" : state.phase,
    reviewFindings: upsertRecord(state.reviewFindings, reviewFinding, (finding) => finding.id),
    updatedAt: now
  });

  writePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName, nextState);

  const structuredContent = {
    reviewFinding,
    phase: nextState.phase,
    markdown: `已记录审查发现 ${reviewFinding.id}：${reviewFinding.priority}/${reviewFinding.status}。`
  };

  return {
    structuredContent,
    content: [{ type: "text" as const, text: structuredContent.markdown }]
  };
}

// 裁决并落盘交付终态；COMPLETED 必须先通过审批、质量门和 P0/P1/P2 清零规则。
export function finalizeDelivery(input: z.infer<typeof FinalizeDeliveryInputSchema>) {
  const parsedInput = FinalizeDeliveryInputSchema.parse(input);
  assertSafeBranchName(parsedInput.safeBranchName);

  const state = requirePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName);
  const blockers = parsedInput.requestedState === "COMPLETED" ? collectCompletedBlockers(state) : [];

  if (parsedInput.requestedState === "COMPLETED" && !parsedInput.branchAssessment) {
    blockers.push("COMPLETED 终态必须提供整分支评估详情：改动背景、改动范围、影响范围、是否建议测试和测试用例。");
  }

  if (blockers.length > 0) {
    const structuredContent = {
      accepted: false,
      terminalState: "BLOCKED" as const,
      blockers,
      markdown: `拒绝进入 COMPLETED：${blockers.join("；")}`
    };

    return {
      structuredContent,
      content: [{ type: "text" as const, text: structuredContent.markdown }]
    };
  }

  const now = new Date().toISOString();
  const nextState = PersistedWorkflowStateSchema.parse({
    ...state,
    phase: "FINALIZING",
    terminalState: parsedInput.requestedState,
    updatedAt: now
  });
  const report = createDeliveryReport(nextState, parsedInput.requestedState, parsedInput.summary, parsedInput.branchAssessment);
  const reportPath = path.join(resolveArtifactRoot(parsedInput.workspaceRoot, parsedInput.safeBranchName), "delivery-report.md");

  writeFileSync(reportPath, report, "utf8");
  writePersistedState(parsedInput.workspaceRoot, parsedInput.safeBranchName, nextState);

  const structuredContent = {
    accepted: true,
    terminalState: parsedInput.requestedState,
    reportPath: `${nextState.artifactRoot}/delivery-report.md`,
    blockers: [],
    markdown: `已记录终态 ${parsedInput.requestedState}，交付报告已生成：${nextState.artifactRoot}/delivery-report.md`
  };

  return {
    structuredContent,
    content: [{ type: "text" as const, text: structuredContent.markdown }]
  };
}

// 返回只读环境健康检查结果；存在 workspaceRoot 时读取 Git 和包管理器事实，缺失时返回降级清单。
export function runDoctor(input?: z.infer<typeof DoctorInputSchema>): ToolResult<{
  status: "READY" | "NEEDS_CONTEXT";
  checks: Array<{ name: string; status: "AVAILABLE" | "MISSING" | "NEEDS_CONTEXT"; recovery: string }>;
  markdown: string;
}> {
  const parsedInput = DoctorInputSchema.parse(input ?? {});

  if (!parsedInput.workspaceRoot) {
    const structuredContent = {
      status: "NEEDS_CONTEXT" as const,
      checks: [
        { name: "Git 仓库", status: "NEEDS_CONTEXT" as const, recovery: "在目标仓库中运行只读 Git 预检。" },
        { name: "目标应用", status: "NEEDS_CONTEXT" as const, recovery: "读取 package 与工作区配置后确认。" },
        { name: "测试工具", status: "NEEDS_CONTEXT" as const, recovery: "读取脚本、锁文件和测试配置后确认。" }
      ],
      markdown: "环境健康检查需要在目标仓库上下文中执行；当前工具返回只读检查清单。"
    };

    return {
      structuredContent,
      content: [{ type: "text", text: structuredContent.markdown }]
    };
  }

  const gitRoot = runReadOnlyCommand("git", ["rev-parse", "--show-toplevel"], parsedInput.workspaceRoot);
  const gitBranch = runReadOnlyCommand("git", ["branch", "--show-current"], parsedInput.workspaceRoot);
  const packageManager = detectPackageManager(parsedInput.workspaceRoot);
  const frontendFramework = detectFrontendFramework(parsedInput.workspaceRoot);
  const hasPackageJson = existsSync(path.join(parsedInput.workspaceRoot, "package.json"));
  const checks = [
    {
      name: "Git 仓库",
      status: gitRoot ? ("AVAILABLE" as const) : ("MISSING" as const),
      recovery: gitRoot || "请在已有 Git 仓库中运行 front-dev-flow。"
    },
    {
      name: "具名分支",
      status: gitBranch ? ("AVAILABLE" as const) : ("MISSING" as const),
      recovery: gitBranch || "当前处于游离 HEAD 或无法识别分支。"
    },
    {
      name: "目标应用",
      status: hasPackageJson ? ("AVAILABLE" as const) : ("MISSING" as const),
      recovery: hasPackageJson ? "发现 package.json" : "需要确认目标前端应用目录。"
    },
    {
      name: "包管理器",
      status: packageManager ? ("AVAILABLE" as const) : ("NEEDS_CONTEXT" as const),
      recovery: packageManager || "需要唯一锁文件：pnpm-lock.yaml、yarn.lock、package-lock.json 或 bun.lock。"
    },
    {
      name: "前端框架",
      status: frontendFramework ? ("AVAILABLE" as const) : ("NEEDS_CONTEXT" as const),
      recovery: frontendFramework || "需要在 package.json 中识别 Vue、Nuxt、React 或 Next.js。"
    }
  ];
  const status = checks.every((check) => check.status === "AVAILABLE") ? ("READY" as const) : ("NEEDS_CONTEXT" as const);
  const structuredContent = {
    status,
    checks,
    markdown: `环境健康检查：${status}。${checks.map((check) => `${check.name}=${check.status}`).join("；")}。`
  };

  return {
    structuredContent,
    content: [{ type: "text", text: structuredContent.markdown }]
  };
}

// 构造当前工作流状态投影，用于 Fullscreen 工作流总览和 Markdown 降级。
export function getWorkflowStatus(input: z.infer<typeof WorkflowStatusInputSchema>) {
  assertSafeBranchName(input.safeBranchName);

  if (input.workspaceRoot) {
    const persistedState = readPersistedState(input.workspaceRoot, input.safeBranchName);

    if (persistedState) {
      const designApproved = persistedState.approvals.design?.approved === true;
      const planApproved = persistedState.approvals.plan?.approved === true;
      const structuredContent = WorkflowStateSchema.parse({
        taskId: persistedState.taskId,
        safeBranchName: persistedState.safeBranchName,
        artifactRoot: persistedState.artifactRoot,
        currentGitBranch: persistedState.currentGitBranch,
        phase: persistedState.phase,
        approvals: {
          designApproved,
          planApproved
        },
        gates: [
          {
            name: "仓库与任务基线",
            status: "PASSED",
            summary: `任务目录已初始化，当前真实分支为 ${persistedState.currentGitBranch}。`
          },
          {
            name: "两次用户审批",
            status: designApproved && planApproved ? "PASSED" : "BLOCKED",
            summary: `需求方案${designApproved ? "已批准" : "未批准"}，计划与用例${planApproved ? "已批准" : "未批准"}。`
          }
        ],
        blockers: designApproved && planApproved ? [] : ["等待完成两次用户审批。"],
        markdown: `当前任务 ${persistedState.safeBranchName} 处于 ${persistedState.phase}，产物目录为 ${persistedState.artifactRoot}。`
      });

      return {
        structuredContent,
        content: [{ type: "text" as const, text: structuredContent.markdown }]
      };
    }
  }

  const artifactRoot = relativeArtifactRoot(input.safeBranchName);
  const structuredContent = WorkflowStateSchema.parse({
    taskId: input.safeBranchName,
    safeBranchName: input.safeBranchName,
    artifactRoot,
    currentGitBranch: "UNKNOWN",
    phase: "WAITING_USER",
    approvals: {
      designApproved: false,
      planApproved: false
    },
    gates: [
      { name: "仓库与任务基线", status: "NOT_RUN", summary: "尚未读取目标仓库事实。" },
      { name: "两次用户审批", status: "BLOCKED", summary: "等待用户确认任务设置、需求方案和计划用例。" }
    ],
    blockers: ["需要在目标仓库中完成只读预检。"],
    markdown: `当前任务 ${input.safeBranchName} 等待用户或仓库上下文，产物目录为 ${artifactRoot}。`
  });

  return {
    structuredContent,
    content: [{ type: "text" as const, text: structuredContent.markdown }]
  };
}

// 生成统一产物目录索引，确保 UI 和交付报告引用同一真实路径。
export function listArtifacts(input: z.infer<typeof ArtifactIndexInputSchema>) {
  const parsedInput = ArtifactIndexInputSchema.parse(input);
  assertSafeBranchName(parsedInput.safeBranchName);

  const artifactRoot = relativeArtifactRoot(parsedInput.safeBranchName);
  const absoluteArtifactRoot = parsedInput.workspaceRoot
    ? resolveArtifactRoot(parsedInput.workspaceRoot, parsedInput.safeBranchName)
    : undefined;

  // 根据真实文件系统状态返回产物状态；没有 workspaceRoot 时仅返回预期清单。
  function getArtifactStatus(relativePath: string) {
    if (!absoluteArtifactRoot) {
      return "MISSING" as const;
    }

    const localPath = relativePath.replace(`${artifactRoot}/`, "");
    const absolutePath = path.join(absoluteArtifactRoot, localPath);

    return existsSync(absolutePath) ? ("GENERATED" as const) : ("MISSING" as const);
  }

  const files = [
    { path: `${artifactRoot}/requirements.md`, status: getArtifactStatus(`${artifactRoot}/requirements.md`), description: "需求、资料索引和澄清决定。" },
    { path: `${artifactRoot}/design.md`, status: getArtifactStatus(`${artifactRoot}/design.md`), description: "需求方案与第一次审批对象。" },
    { path: `${artifactRoot}/implementation-plan.md`, status: getArtifactStatus(`${artifactRoot}/implementation-plan.md`), description: "文件级实施计划与质量门。" },
    { path: `${artifactRoot}/test-case.md`, status: getArtifactStatus(`${artifactRoot}/test-case.md`), description: "测试用例与证据要求。" },
    { path: `${artifactRoot}/delivery-report.md`, status: getArtifactStatus(`${artifactRoot}/delivery-report.md`), description: "终态、改动、测试、审查和风险。" },
    { path: `${artifactRoot}/evidence/`, status: getArtifactStatus(`${artifactRoot}/evidence/`), description: "脱敏证据目录。" }
  ];

  if (parsedInput.hasFigma) {
    files.splice(1, 0, { path: `${artifactRoot}/figma.md`, status: getArtifactStatus(`${artifactRoot}/figma.md`), description: "Figma 链接、节点、素材和未决问题。" });
    files.splice(5, 0, { path: `${artifactRoot}/figma-validation.md`, status: getArtifactStatus(`${artifactRoot}/figma-validation.md`), description: "视觉验收、样式表和截图 diff 结论。" });
  }

  const structuredContent = ArtifactIndexSchema.parse({
    artifactRoot,
    groups: [
      {
        title: "front-dev-flow 产物",
        files
      }
    ],
    markdown: `产物根目录：${artifactRoot}\n所有正式产物必须只写入该目录。`
  });

  return {
    structuredContent,
    content: [{ type: "text" as const, text: structuredContent.markdown }]
  };
}
