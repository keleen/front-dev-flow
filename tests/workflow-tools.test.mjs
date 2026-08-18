import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

// 构建产物路径用于验证 MCP 工具真实导出，而不是只做源码静态检查。
const TOOLS_MODULE_PATH = "../plugins/front-dev-flow/dist/server/src/tools.js";

// 创建隔离临时目录，避免测试污染当前仓库 docs/feature 产物。
function createWorkspace() {
  return mkdtempSync(path.join(tmpdir(), "front-dev-flow-workflow-"));
}

// 读取 JSON 文件并解析，用于核对落盘状态。
function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

describe("front-dev-flow workflow tools", () => {
  it("runs a read-only doctor check against a real Git workspace", async () => {
    const { runDoctor } = await import(TOOLS_MODULE_PATH);
    const workspaceRoot = createWorkspace();

    execFileSync("git", ["init"], { cwd: workspaceRoot, stdio: "ignore" });
    writeFileSync(path.join(workspaceRoot, "package.json"), '{"scripts":{"test":"node --test"},"dependencies":{"vue":"3.5.0"}}\n', "utf8");
    writeFileSync(path.join(workspaceRoot, "package-lock.json"), '{"lockfileVersion":3}\n', "utf8");

    const result = runDoctor({ workspaceRoot });
    const gitCheck = result.structuredContent.checks.find((check) => check.name === "Git 仓库");
    const branchCheck = result.structuredContent.checks.find((check) => check.name === "具名分支");
    const packageCheck = result.structuredContent.checks.find((check) => check.name === "包管理器");
    const frameworkCheck = result.structuredContent.checks.find((check) => check.name === "前端框架");

    assert.equal(result.structuredContent.status, "READY");
    assert.equal(gitCheck.status, "AVAILABLE");
    assert.match(branchCheck.recovery, /master|main/);
    assert.equal(packageCheck.status, "AVAILABLE");
    assert.equal(packageCheck.recovery, "npm");
    assert.equal(frameworkCheck.status, "AVAILABLE");
    assert.equal(frameworkCheck.recovery, "Vue");
  });

  it("initializes a unique docs/feature artifact directory with required files", async () => {
    const { initializeTaskArtifacts } = await import(TOOLS_MODULE_PATH);
    const workspaceRoot = createWorkspace();

    const result = initializeTaskArtifacts({
      workspaceRoot,
      safeBranchName: "feature-product-list-query-forwarding",
      currentGitBranch: "feature/dev",
      hasFigma: true,
      requirementSummary: "实现商品列表查询透传",
      userConfirmedTaskSettings: true
    });

    const artifactRoot = path.join(workspaceRoot, "docs/feature/feature-product-list-query-forwarding");

    assert.equal(result.structuredContent.status, "INITIALIZED");
    assert.equal(result.structuredContent.artifactRoot, "docs/feature/feature-product-list-query-forwarding");
    for (const fileName of [
      "requirements.md",
      "figma.md",
      "design.md",
      "implementation-plan.md",
      "test-case.md",
      "figma-validation.md",
      "delivery-report.md"
    ]) {
      assert.equal(existsSync(path.join(artifactRoot, fileName)), true, `missing ${fileName}`);
    }
    assert.equal(existsSync(path.join(artifactRoot, "evidence")), true);

    const state = readJson(path.join(artifactRoot, "front-dev-flow-state.json"));
    assert.equal(state.safeBranchName, "feature-product-list-query-forwarding");
    assert.equal(state.currentGitBranch, "feature/dev");
    assert.equal(state.approvals.design?.approved, false);
    assert.equal(state.approvals.plan?.approved, false);
  });

  it("rejects unsafe names before writing task artifacts", async () => {
    const { initializeTaskArtifacts } = await import(TOOLS_MODULE_PATH);
    const workspaceRoot = createWorkspace();

    assert.throws(
      () =>
        initializeTaskArtifacts({
          workspaceRoot,
          safeBranchName: "../feature-bad",
          currentGitBranch: "feature/dev",
          hasFigma: false,
          requirementSummary: "非法路径",
          userConfirmedTaskSettings: true
        }),
      /不符合安全名称/
    );
    assert.equal(existsSync(path.join(workspaceRoot, "docs")), false);
  });

  it("records approvals against an exact document version and restores status", async () => {
    const { getWorkflowStatus, initializeTaskArtifacts, recordApproval } = await import(TOOLS_MODULE_PATH);
    const workspaceRoot = createWorkspace();

    initializeTaskArtifacts({
      workspaceRoot,
      safeBranchName: "fix-login-empty-state",
      currentGitBranch: "feature/dev",
      hasFigma: false,
      requirementSummary: "修复登录空状态",
      userConfirmedTaskSettings: true
    });

    const approval = recordApproval({
      workspaceRoot,
      safeBranchName: "fix-login-empty-state",
      approvalType: "design",
      documentPath: "design.md",
      documentVersion: "sha256:design-v1",
      approvedBy: "user",
      summary: "批准需求方案 v1",
      userConfirmedApproval: true
    });

    assert.equal(approval.structuredContent.approval.approved, true);
    assert.equal(approval.structuredContent.approval.documentVersion, "sha256:design-v1");

    const status = getWorkflowStatus({
      workspaceRoot,
      safeBranchName: "fix-login-empty-state"
    });

    assert.equal(status.structuredContent.approvals.designApproved, true);
    assert.equal(status.structuredContent.approvals.planApproved, false);
    assert.equal(status.structuredContent.phase, "PLANNING");
    assert.equal(status.structuredContent.artifactRoot, "docs/feature/fix-login-empty-state");
  });

  it("lists generated artifact files from the persisted task directory", async () => {
    const { initializeTaskArtifacts, listArtifacts } = await import(TOOLS_MODULE_PATH);
    const workspaceRoot = createWorkspace();

    initializeTaskArtifacts({
      workspaceRoot,
      safeBranchName: "docs-plugin-readme-update",
      currentGitBranch: "feature/dev",
      hasFigma: false,
      requirementSummary: "更新插件说明",
      userConfirmedTaskSettings: true
    });

    const index = listArtifacts({
      workspaceRoot,
      safeBranchName: "docs-plugin-readme-update",
      hasFigma: false
    });
    const files = index.structuredContent.groups.flatMap((group) => group.files);
    const requirements = files.find((file) => file.path.endsWith("requirements.md"));
    const evidence = files.find((file) => file.path.endsWith("evidence/"));

    assert.equal(requirements.status, "GENERATED");
    assert.equal(evidence.status, "GENERATED");
  });

  it("rejects COMPLETED while P0/P1/P2 review findings remain open", async () => {
    const {
      finalizeDelivery,
      initializeTaskArtifacts,
      recordApproval,
      recordQualityGate,
      recordReviewFinding
    } = await import(TOOLS_MODULE_PATH);
    const workspaceRoot = createWorkspace();
    const safeBranchName = "feature-finalize-quality-gates";
    const artifactRoot = path.join(workspaceRoot, "docs/feature", safeBranchName);

    initializeTaskArtifacts({
      workspaceRoot,
      safeBranchName,
      currentGitBranch: "feature/dev",
      hasFigma: false,
      requirementSummary: "验证终态门禁",
      userConfirmedTaskSettings: true
    });
    recordApproval({
      workspaceRoot,
      safeBranchName,
      approvalType: "design",
      documentPath: "design.md",
      documentVersion: "sha256:design",
      approvedBy: "user",
      summary: "批准需求方案",
      userConfirmedApproval: true
    });
    recordApproval({
      workspaceRoot,
      safeBranchName,
      approvalType: "plan",
      documentPath: "implementation-plan.md",
      documentVersion: "sha256:plan",
      approvedBy: "user",
      summary: "批准计划与用例",
      userConfirmedApproval: true
    });
    recordQualityGate({
      workspaceRoot,
      safeBranchName,
      gateName: "unit-tests",
      status: "PASSED",
      summary: "npm test 通过",
      evidencePath: "evidence/unit-tests.log"
    });
    recordReviewFinding({
      workspaceRoot,
      safeBranchName,
      id: "CR-1",
      priority: "P2",
      status: "OPEN",
      summary: "交付报告缺少终态证据"
    });

    const rejected = finalizeDelivery({
      workspaceRoot,
      safeBranchName,
      requestedState: "COMPLETED",
      summary: "尝试完成交付",
      userConfirmedTerminalState: true
    });
    const stateAfterReject = readJson(path.join(artifactRoot, "front-dev-flow-state.json"));

    assert.equal(rejected.structuredContent.accepted, false);
    assert.equal(rejected.structuredContent.terminalState, "BLOCKED");
    assert.match(rejected.structuredContent.blockers.join("\n"), /CR-1/);
    assert.match(rejected.structuredContent.blockers.join("\n"), /branch-change-test-assessment/);
    assert.match(rejected.structuredContent.blockers.join("\n"), /playwright-e2e-validation/);
    assert.match(rejected.structuredContent.blockers.join("\n"), /storybook-figma-validation/);
    assert.match(rejected.structuredContent.blockers.join("\n"), /整分支评估详情/);
    assert.equal(stateAfterReject.terminalState, undefined);

    recordReviewFinding({
      workspaceRoot,
      safeBranchName,
      id: "CR-1",
      priority: "P2",
      status: "RESOLVED",
      summary: "已补齐交付报告终态证据"
    });
    recordQualityGate({
      workspaceRoot,
      safeBranchName,
      gateName: "playwright-e2e-validation",
      status: "PASSED",
      summary: "E2E 测试通过但缺少报告证据"
    });
    recordQualityGate({
      workspaceRoot,
      safeBranchName,
      gateName: "storybook-figma-validation",
      status: "NOT_APPLICABLE",
      summary: "无 Figma 或 UI 真相源，本次不执行 Storybook 对比"
    });
    recordQualityGate({
      workspaceRoot,
      safeBranchName,
      gateName: "branch-change-test-assessment",
      status: "PASSED",
      summary: "整分支评估通过",
      evidencePath: "evidence/branch-change-test-assessment.md"
    });

    const missingE2EReport = finalizeDelivery({
      workspaceRoot,
      safeBranchName,
      requestedState: "COMPLETED",
      summary: "缺少 E2E 报告证据",
      branchAssessment: {
        changeBackground: "修复终态门禁报告缺少审计信息的问题。",
        changeScope: "生产代码仅调整交付报告生成逻辑，测试覆盖终态裁决。",
        impactScope: "影响 finalizeDelivery 生成的 delivery-report.md，不影响业务仓库运行时代码。",
        testRecommendation: "建议测试：该改动影响交付终态判定和报告内容，需要执行 workflow 工具单测。",
        testCases: [
          "类型：单元；目的：E2E 已执行但缺少报告证据时拒绝 COMPLETED；前置条件：playwright-e2e-validation 状态为 PASSED；步骤：调用 finalizeDelivery；预期：返回 BLOCKED。"
        ]
      },
      userConfirmedTerminalState: true
    });

    assert.equal(missingE2EReport.structuredContent.accepted, false);
    assert.match(missingE2EReport.structuredContent.blockers.join("\n"), /playwright-e2e-validation 已执行但缺少测试报告证据路径/);

    recordQualityGate({
      workspaceRoot,
      safeBranchName,
      gateName: "playwright-e2e-validation",
      status: "PASSED",
      summary: "E2E 测试通过并输出报告",
      evidencePath: "evidence/playwright-e2e-validation.md"
    });

    const accepted = finalizeDelivery({
      workspaceRoot,
      safeBranchName,
      requestedState: "COMPLETED",
      summary: "批准范围全部完成",
      branchAssessment: {
        changeBackground: "修复终态门禁报告缺少审计信息的问题。",
        changeScope: "生产代码仅调整交付报告生成逻辑，测试覆盖终态裁决。",
        impactScope: "影响 finalizeDelivery 生成的 delivery-report.md，不影响业务仓库运行时代码。",
        testRecommendation: "建议测试：该改动影响交付终态判定和报告内容，需要执行 workflow 工具单测。",
        testCases: [
          "类型：单元；目的：缺少整分支评估时拒绝 COMPLETED；前置条件：审批和普通质量门已通过；步骤：调用 finalizeDelivery；预期：返回 BLOCKED；边界：P2 已打开时同时返回审查阻断。",
          "类型：单元；目的：提供整分支评估后写入完整报告；前置条件：branch-change-test-assessment 门禁 PASSED；步骤：调用 finalizeDelivery 并读取 delivery-report.md；预期：报告包含改动范围、是否建议测试和测试用例。"
        ]
      },
      userConfirmedTerminalState: true
    });
    const stateAfterAccept = readJson(path.join(artifactRoot, "front-dev-flow-state.json"));
    const report = readFileSync(path.join(artifactRoot, "delivery-report.md"), "utf8");

    assert.equal(accepted.structuredContent.accepted, true);
    assert.equal(accepted.structuredContent.terminalState, "COMPLETED");
    assert.equal(stateAfterAccept.terminalState, "COMPLETED");
    assert.equal(stateAfterAccept.phase, "FINALIZING");
    assert.match(report, /终态：COMPLETED/);
    assert.match(report, /unit-tests/);
    assert.match(report, /CR-1/);
    assert.match(report, /playwright-e2e-validation/);
    assert.match(report, /evidence\/playwright-e2e-validation\.md/);
    assert.match(report, /storybook-figma-validation/);
    assert.match(report, /无 Figma 或 UI 真相源/);
    assert.match(report, /## 整分支评估/);
    assert.match(report, /### 改动范围/);
    assert.match(report, /### 是否建议测试/);
    assert.match(report, /### 测试用例/);
    assert.match(report, /缺少整分支评估时拒绝 COMPLETED/);
  });

  it("requires explicit user confirmation before artifact initialization, approvals, and terminal states", async () => {
    const { finalizeDelivery, initializeTaskArtifacts, recordApproval } = await import(TOOLS_MODULE_PATH);
    const workspaceRoot = createWorkspace();
    const safeBranchName = "feature-user-confirmation-gates";

    assert.throws(
      () =>
        initializeTaskArtifacts({
          workspaceRoot,
          safeBranchName,
          currentGitBranch: "feature/dev",
          hasFigma: false,
          requirementSummary: "验证用户确认门禁"
        }),
      /Invalid literal value/
    );
    assert.equal(existsSync(path.join(workspaceRoot, "docs")), false);

    initializeTaskArtifacts({
      workspaceRoot,
      safeBranchName,
      currentGitBranch: "feature/dev",
      hasFigma: false,
      requirementSummary: "验证用户确认门禁",
      userConfirmedTaskSettings: true
    });
    assert.throws(
      () =>
        recordApproval({
          workspaceRoot,
          safeBranchName,
          approvalType: "design",
          documentPath: "design.md",
          documentVersion: "sha256:design",
          approvedBy: "user",
          summary: "缺少显式确认"
        }),
      /Invalid literal value/
    );
    assert.throws(
      () =>
        finalizeDelivery({
          workspaceRoot,
          safeBranchName,
          requestedState: "BLOCKED",
          summary: "缺少终态确认"
        }),
      /Invalid literal value/
    );
  });
});
