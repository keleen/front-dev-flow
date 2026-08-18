import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 当前测试文件路径用于推导仓库根目录。
const TEST_FILE = fileURLToPath(import.meta.url);

// 仓库根目录用于读取插件 MCP 和 UI 契约。
const REPO_ROOT = path.resolve(path.dirname(TEST_FILE), "..");

// front-dev-flow 插件根目录包含 MCP server 和 Plugin UI 源码。
const PLUGIN_ROOT = path.join(REPO_ROOT, "plugins", "front-dev-flow");

// MCP 配置文件必须指向 TypeScript 构建后的真实入口。
const MCP_CONFIG_PATH = path.join(PLUGIN_ROOT, ".mcp.json");

// MCP server 入口源码必须注册 UI resource 和绑定工具模板。
const SERVER_INDEX_PATH = path.join(PLUGIN_ROOT, "server", "src", "index.ts");

// Plugin UI HTML 资源是 MCP Apps 宿主渲染 iframe 的模板。
const UI_HTML_PATH = path.join(PLUGIN_ROOT, "ui", "public", "front-dev-flow.html");

// 读取 JSON 文件并返回解析后的对象。
function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

// 读取 UTF-8 文本文件以便做轻量契约断言。
function readText(filePath) {
  return readFileSync(filePath, "utf8");
}

describe("front-dev-flow MCP and UI contract", () => {
  it("points .mcp.json at the TypeScript build output", () => {
    const config = readJson(MCP_CONFIG_PATH);
    const args = config.mcpServers["front-dev-flow"].args;

    assert.deepEqual(args, ["./dist/server/src/index.js"]);
  });

  it("ships an iframe HTML resource for MCP Apps UI hosts", () => {
    assert.equal(existsSync(UI_HTML_PATH), true, "missing Plugin UI HTML resource");

    const html = readText(UI_HTML_PATH);

    assert.ok(html.includes('<div id="root"'));
    assert.ok(html.includes("front-dev-flow"));
    assert.ok(html.includes("script"));
    for (const label of ["任务设置", "需求方案审批", "计划与用例审批", "工作流总览", "阻断恢复", "交付摘要", "产物浏览"]) {
      assert.ok(html.includes(label), `missing UI view label: ${label}`);
    }
  });

  it("binds interactive tools to the shared UI template metadata", () => {
    const source = readText(SERVER_INDEX_PATH);

    assert.ok(source.includes('registerResource("front-dev-flow-ui"'));
    assert.ok(source.includes("readFileSync"));
    assert.ok(source.includes("fileURLToPath(import.meta.url)"));
    assert.ok(source.includes('"text/html;profile=mcp-app"'));
    assert.ok(source.includes('_meta.ui.resourceUri'));
    assert.ok(source.includes('"ui://front-dev-flow/workflow.html"'));
    assert.ok(source.includes('"openai/outputTemplate"'));
    assert.ok(source.includes('"openai/widgetAccessible"'));
  });

  it("registers guarded workflow write tools for initialization, approvals, gates, findings, and finalization", () => {
    const source = readText(SERVER_INDEX_PATH);

    for (const toolName of [
      "initialize_task_artifacts",
      "record_approval",
      "record_quality_gate",
      "record_review_finding",
      "finalize_delivery"
    ]) {
      assert.ok(source.includes(`"${toolName}"`), `missing tool registration: ${toolName}`);
    }
    assert.ok(source.includes("destructiveHint: false"));
    assert.ok(source.includes("idempotentHint: true"));
    assert.ok(source.includes("openWorldHint: false"));
    assert.ok(source.includes("WORKFLOW_ACTION_UI_META"));
    assert.ok(source.includes('visibility: ["model", "app"]'));
  });
});
