import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

// 构建产物路径用于验证四技术栈 fixture 走真实 MCP 工具实现。
const TOOLS_MODULE_PATH = "../plugins/front-dev-flow/dist/server/src/tools.js";

// 四个需求要求支持的前端技术栈最小 fixture。
const FRAMEWORK_FIXTURES = [
  {
    name: "vue",
    dependencies: { vue: "3.5.0" },
    expectedFramework: "Vue"
  },
  {
    name: "nuxt",
    dependencies: { nuxt: "4.0.0", vue: "3.5.0" },
    expectedFramework: "Nuxt"
  },
  {
    name: "react",
    dependencies: { react: "19.1.0", "react-dom": "19.1.0" },
    expectedFramework: "React"
  },
  {
    name: "next",
    dependencies: { next: "15.0.0", react: "19.1.0", "react-dom": "19.1.0" },
    expectedFramework: "Next.js"
  }
];

// 创建临时 Git 工作区并写入 package 与 npm 锁文件。
function createFrameworkWorkspace(fixture) {
  const workspaceRoot = mkdtempSync(path.join(tmpdir(), `front-dev-flow-${fixture.name}-`));
  const packageJson = {
    name: `fixture-${fixture.name}`,
    private: true,
    scripts: {
      test: "node --test"
    },
    dependencies: fixture.dependencies
  };

  execFileSync("git", ["init"], { cwd: workspaceRoot, stdio: "ignore" });
  writeFileSync(path.join(workspaceRoot, "package.json"), `${JSON.stringify(packageJson, null, 2)}\n`, "utf8");
  writeFileSync(path.join(workspaceRoot, "package-lock.json"), '{"lockfileVersion":3}\n', "utf8");

  return workspaceRoot;
}

describe("front-dev-flow framework fixtures", () => {
  for (const fixture of FRAMEWORK_FIXTURES) {
    it(`detects ${fixture.expectedFramework} and completes the minimal delivery workflow`, async () => {
      const {
        finalizeDelivery,
        getWorkflowStatus,
        initializeTaskArtifacts,
        recordApproval,
        recordQualityGate,
        recordReviewFinding,
        runDoctor
      } = await import(TOOLS_MODULE_PATH);
      const workspaceRoot = createFrameworkWorkspace(fixture);
      const safeBranchName = `feature-${fixture.name}-fixture-flow`;

      const doctor = runDoctor({ workspaceRoot });
      const frameworkCheck = doctor.structuredContent.checks.find((check) => check.name === "前端框架");

      assert.equal(frameworkCheck.status, "AVAILABLE");
      assert.equal(frameworkCheck.recovery, fixture.expectedFramework);

      initializeTaskArtifacts({
        workspaceRoot,
        safeBranchName,
        currentGitBranch: "feature/dev",
        hasFigma: fixture.name === "vue",
        requirementSummary: `${fixture.expectedFramework} fixture workflow`,
        userConfirmedTaskSettings: true
      });
      recordApproval({
        workspaceRoot,
        safeBranchName,
        approvalType: "design",
        documentPath: "design.md",
        documentVersion: `sha256:${fixture.name}-design`,
        approvedBy: "user",
        summary: "批准需求方案",
        userConfirmedApproval: true
      });
      recordApproval({
        workspaceRoot,
        safeBranchName,
        approvalType: "plan",
        documentPath: "implementation-plan.md",
        documentVersion: `sha256:${fixture.name}-plan`,
        approvedBy: "user",
        summary: "批准计划与用例",
        userConfirmedApproval: true
      });

      const status = getWorkflowStatus({ workspaceRoot, safeBranchName });

      assert.equal(status.structuredContent.phase, "IMPLEMENTING");
      assert.equal(status.structuredContent.approvals.designApproved, true);
      assert.equal(status.structuredContent.approvals.planApproved, true);
      assert.deepEqual(status.structuredContent.blockers, []);

      for (const gateName of ["tdd", "quality-scripts", "branch-change-test-assessment"]) {
        recordQualityGate({
          workspaceRoot,
          safeBranchName,
          gateName,
          status: "PASSED",
          summary: `${fixture.expectedFramework} ${gateName} fixture passed`,
          evidencePath: `evidence/${gateName}.log`
        });
      }
      recordReviewFinding({
        workspaceRoot,
        safeBranchName,
        id: `${fixture.name.toUpperCase()}-P3-1`,
        priority: "P3",
        status: "OPEN",
        summary: "非阻断后续优化建议"
      });

      const finalized = finalizeDelivery({
        workspaceRoot,
        safeBranchName,
        requestedState: "COMPLETED",
        summary: `${fixture.expectedFramework} fixture 完成交付`,
        userConfirmedTerminalState: true
      });
      const report = readFileSync(
        path.join(workspaceRoot, "docs/feature", safeBranchName, "delivery-report.md"),
        "utf8"
      );

      assert.equal(finalized.structuredContent.accepted, true);
      assert.equal(finalized.structuredContent.terminalState, "COMPLETED");
      assert.match(report, /终态：COMPLETED/);
      assert.match(report, /branch-change-test-assessment/);
    });
  }
});
