import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

// 当前测试文件路径用于推导仓库根目录。
const TEST_FILE = fileURLToPath(import.meta.url);

// 仓库根目录用于读取插件路由 Golden Prompt 资产。
const REPO_ROOT = path.resolve(path.dirname(TEST_FILE), "..");

// Golden Prompt 文件必须随插件制品内置，发布前用于验证路由边界。
const GOLDEN_PROMPTS_PATH = path.join(REPO_ROOT, "plugins/front-dev-flow/skills/routing-golden-prompts.json");

// 读取 JSON 文件并返回解析结果。
function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

// 简单本地路由器用于证明 Golden Prompt 中的正负向边界可判定。
function routePrompt(prompt) {
  const text = prompt.toLowerCase();
  const hasFrontDevFlowNamespace = text.includes("$front-dev-flow:");
  const hasFrontendDeliveryIntent = /(前端需求|修复 bug|figma|storybook|当前分支|测试范围|继续上次任务|检查环境|实施计划)/i.test(prompt);
  const hasExplicitNonTrigger = /(解释概念|写一首诗|闲聊|后端服务|数据库迁移|git 提交|push|部署)/i.test(prompt);

  if (hasExplicitNonTrigger && !hasFrontDevFlowNamespace) {
    return "NO_TRIGGER";
  }

  if (hasFrontDevFlowNamespace || hasFrontendDeliveryIntent) {
    return "TRIGGER";
  }

  return "NO_TRIGGER";
}

describe("front-dev-flow routing Golden Prompts", () => {
  it("ships direct, indirect, boundary, and negative prompt groups", () => {
    assert.equal(existsSync(GOLDEN_PROMPTS_PATH), true, "missing routing Golden Prompt file");

    const golden = readJson(GOLDEN_PROMPTS_PATH);

    assert.equal(golden.plugin, "front-dev-flow");
    for (const groupName of ["direct", "indirect", "boundary", "negative"]) {
      assert.ok(Array.isArray(golden[groupName]), `missing group ${groupName}`);
      assert.ok(golden[groupName].length >= 2, `group ${groupName} needs at least two prompts`);
    }
  });

  it("routes positive prompts and rejects negative prompts", () => {
    const golden = readJson(GOLDEN_PROMPTS_PATH);
    const positive = [...golden.direct, ...golden.indirect, ...golden.boundary.filter((item) => item.expected === "TRIGGER")];
    const negative = [...golden.negative, ...golden.boundary.filter((item) => item.expected === "NO_TRIGGER")];

    for (const item of positive) {
      assert.equal(routePrompt(item.prompt), "TRIGGER", `expected trigger: ${item.prompt}`);
      assert.ok(item.skill.startsWith("$front-dev-flow:"));
    }

    for (const item of negative) {
      assert.equal(routePrompt(item.prompt), "NO_TRIGGER", `expected no trigger: ${item.prompt}`);
      assert.equal(item.expected, "NO_TRIGGER");
    }
  });
});
