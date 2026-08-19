import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 当前测试文件路径用于推导仓库根目录。
const TEST_FILE = fileURLToPath(import.meta.url);

// 仓库根目录用于读取插件制品与 marketplace；内置 skill 统一从插件内 skill 路径读取。
const REPO_ROOT = path.resolve(path.dirname(TEST_FILE), "..");

// front-dev-flow 插件根目录是本仓库交付的 Codex App Plugin 制品位置。
const PLUGIN_ROOT = path.join(REPO_ROOT, "plugins", "front-dev-flow");

// 插件 manifest 路径必须符合 Codex Plugin 包结构。
const MANIFEST_PATH = path.join(PLUGIN_ROOT, ".codex-plugin", "plugin.json");

// 插件 npm 包清单用于校验发布版本与 manifest 保持一致。
const PACKAGE_PATH = path.join(PLUGIN_ROOT, "package.json");

// npm 锁文件根包版本用于阻止发布时遗留旧版本元数据。
const PACKAGE_LOCK_PATH = path.join(PLUGIN_ROOT, "package-lock.json");

// MCP server 源码与构建产物都要对外声明同一个插件版本。
const SERVER_SOURCE_PATH = path.join(PLUGIN_ROOT, "server", "src", "index.ts");
const SERVER_DIST_PATH = path.join(PLUGIN_ROOT, "dist", "server", "src", "index.js");

// repo-local marketplace 路径用于 Codex App 本地安装验证。
const MARKETPLACE_PATH = path.join(REPO_ROOT, ".agents", "plugins", "marketplace.json");

// 内置 skill 来源清单用于发布前审查来源、许可证、修改摘要和内容校验。
const SOURCES_PATH = path.join(PLUGIN_ROOT, "skills", "sources.json");

// Codex 路由 Golden Prompt 清单用于验证快捷查询与限定 Skill 的发布版本。
const ROUTING_PROMPTS_PATH = path.join(PLUGIN_ROOT, "skills", "routing-golden-prompts.json");

// 当前候选发布版本用于验证 Codex 更新可被宿主识别且元数据不漂移。
const EXPECTED_PLUGIN_VERSION = "1.0.3+codex.20260819";

// 需求中明确列出的内置 skill 清单，必须随插件一次性交付。
const REQUIRED_SKILLS = [
  "front-dev-flow",
  "figma-implement-design",
  "playwright-e2e-validation",
  "storybook-figma-validation",
  "branch-change-test-assessment",
  "brainstorming",
  "writing-plans",
  "test-driven-development",
  "systematic-debugging",
  "dispatching-parallel-agents",
  "subagent-driven-development",
  "requesting-code-review",
  "receiving-code-review",
  "verification-before-completion"
];

// 读取 JSON 文件并返回解析后的对象，失败时让测试报告具体路径。
function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

// 读取文本文件内容，供 frontmatter 和关键约束断言复用。
function readText(filePath) {
  return readFileSync(filePath, "utf8");
}

// 计算文件 sha256，用于证明 sources.json 中的内容校验值不是静态占位。
function sha256(filePath) {
  return `sha256:${createHash("sha256").update(readFileSync(filePath)).digest("hex")}`;
}

// 解析 skill frontmatter 中的 name 字段，用于确认限定 skill 指向插件内置副本。
function readSkillName(markdown) {
  const match = markdown.match(/^---\nname:\s*"?([^"\n]+)"?\n/m);
  return match?.[1];
}

describe("front-dev-flow plugin package", () => {
  it("declares a valid Codex plugin manifest", () => {
    assert.equal(existsSync(MANIFEST_PATH), true, "missing .codex-plugin/plugin.json");

    const manifest = readJson(MANIFEST_PATH);

    assert.equal(manifest.name, "front-dev-flow");
    assert.match(manifest.version, /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/);
    assert.equal(manifest.skills, "./skills/");
    assert.equal(manifest.mcpServers, "./.mcp.json");
    assert.equal(manifest.interface.displayName, "front-dev-flow");
    assert.ok(manifest.interface.shortDescription.includes("前端"));
    assert.ok(manifest.interface.longDescription.includes("双审批"));
    assert.ok(manifest.interface.defaultPrompt.length <= 3);
  });

  it("keeps the Codex release version synchronized across package metadata and server output", () => {
    const manifest = readJson(MANIFEST_PATH);
    const packageJson = readJson(PACKAGE_PATH);
    const packageLock = readJson(PACKAGE_LOCK_PATH);
    const sources = readJson(SOURCES_PATH);
    const routingPrompts = readJson(ROUTING_PROMPTS_PATH);
    const serverSource = readText(SERVER_SOURCE_PATH);
    const serverDist = readText(SERVER_DIST_PATH);

    assert.equal(manifest.version, EXPECTED_PLUGIN_VERSION);
    assert.equal(packageJson.version, EXPECTED_PLUGIN_VERSION);
    assert.equal(packageLock.packages[""].version, EXPECTED_PLUGIN_VERSION);
    assert.equal(sources.version, EXPECTED_PLUGIN_VERSION);
    assert.equal(routingPrompts.version, EXPECTED_PLUGIN_VERSION);
    assert.ok(serverSource.includes(`version: "${EXPECTED_PLUGIN_VERSION}"`));
    assert.ok(serverDist.includes(`version: "${EXPECTED_PLUGIN_VERSION}"`));

    for (const prompt of manifest.interface.defaultPrompt) {
      assert.match(prompt, /Codex/);
    }

    for (const prompt of routingPrompts.direct) {
      assert.match(prompt.prompt, /Codex/);
    }
  });

  it("is exposed from a repo-local marketplace", () => {
    assert.equal(existsSync(MARKETPLACE_PATH), true, "missing repo marketplace");

    const marketplace = readJson(MARKETPLACE_PATH);
    const entry = marketplace.plugins.find((plugin) => plugin.name === "front-dev-flow");

    assert.equal(marketplace.name, "front-dev-flow-local");
    assert.equal(entry.source.source, "local");
    assert.equal(entry.source.path, "./plugins/front-dev-flow");
    assert.equal(entry.policy.installation, "AVAILABLE");
    assert.equal(entry.policy.authentication, "ON_INSTALL");
    assert.equal(entry.category, "Developer Tools");
  });

  it("bundles every required skill with a namespaced invocation contract", () => {
    for (const skillName of REQUIRED_SKILLS) {
      const skillPath = path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md");

      assert.equal(existsSync(skillPath), true, `missing bundled skill: ${skillName}`);

      const markdown = readText(skillPath);

      assert.equal(readSkillName(markdown), skillName);
      assert.ok(
        markdown.includes(`$front-dev-flow:${skillName}`),
        `${skillName} must document its qualified invocation name`
      );
      assert.doesNotMatch(markdown, /\[TODO|TODO:/, `${skillName} contains placeholder text`);
    }
  });

  it("records source, license, file list, and checksum for every bundled skill", () => {
    const sources = readJson(SOURCES_PATH);

    assert.equal(sources.plugin, "front-dev-flow");
    for (const skillName of REQUIRED_SKILLS) {
      const entry = sources.entries.find((candidate) => candidate.skill === skillName);

      assert.ok(entry, `missing source entry: ${skillName}`);
      assert.ok(["self-authored", "adapted-open-workflow"].includes(entry.sourceType));
      assert.ok(entry.license.length > 0);
      assert.ok(entry.modificationSummary.includes("front-dev-flow"));
      assert.deepEqual(entry.files, ["SKILL.md"]);
      assert.match(entry.checksum, /^sha256:[a-f0-9]{64}$/);
      assert.equal(entry.checksum, sha256(path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md")));
    }
  });

  it("adapts branch assessment and visual validation to the front-dev-flow workflow", () => {
    const branchSkill = readText(
      path.join(PLUGIN_ROOT, "skills", "branch-change-test-assessment", "SKILL.md")
    );
    const storybookSkill = readText(
      path.join(PLUGIN_ROOT, "skills", "storybook-figma-validation", "SKILL.md")
    );

    for (const markdown of [branchSkill, storybookSkill]) {
      assert.ok(markdown.includes("docs/feature/<safe-branch-name>/"));
      assert.ok(markdown.includes("受托执行模式"));
      assert.ok(markdown.includes("只读分析模式"));
      assert.ok(markdown.includes("独立专项交付模式"));
      assert.ok(markdown.includes("WAITING_USER"));
    }

    assert.ok(branchSkill.includes("任务开始前已有改动"));
    assert.ok(branchSkill.includes("P0/P1/P2"));
    assert.ok(storybookSkill.includes("figma-validation.md"));
    assert.ok(storybookSkill.includes("0.1%"));
  });

  it("contains MCP server, shared schemas, and Plugin UI source", () => {
    const requiredFiles = [
      "package.json",
      ".mcp.json",
      "server/src/index.ts",
      "server/src/tools.ts",
      "shared/schema.ts",
      "ui/src/App.tsx",
      "ui/src/views.tsx"
    ];

    for (const relativePath of requiredFiles) {
      assert.equal(
        existsSync(path.join(PLUGIN_ROOT, relativePath)),
        true,
        `missing plugin source file: ${relativePath}`
      );
    }
  });

  it("records upstream source and in-file provenance for adapted open skills", () => {
    const sources = readJson(SOURCES_PATH);

    for (const entry of sources.entries) {
      if (entry.sourceType !== "adapted-open-workflow") continue;

      // 需求 6.3：制品清单必须记录上游项目、来源地址、固定版本或提交。
      assert.ok(entry.upstream, `missing upstream for ${entry.skill}`);
      assert.ok(entry.upstream.project, `missing upstream.project for ${entry.skill}`);
      assert.ok(entry.upstream.url, `missing upstream.url for ${entry.skill}`);
      assert.ok(entry.upstream.ref, `missing upstream.ref for ${entry.skill}`);

      // 需求 6.3：来源/许可证/适配说明应落到每个 skill 自有文件内。
      const markdown = readText(path.join(PLUGIN_ROOT, "skills", entry.skill, "SKILL.md"));
      assert.ok(markdown.includes("source:"), `${entry.skill} SKILL.md missing source frontmatter`);
      assert.ok(
        markdown.includes("project: "),
        `${entry.skill} SKILL.md missing source.project`
      );
      assert.ok(
        markdown.includes("license: "),
        `${entry.skill} SKILL.md missing source.license`
      );
      assert.ok(
        markdown.includes("adaptation: "),
        `${entry.skill} SKILL.md missing source.adaptation`
      );
    }
  });
});
