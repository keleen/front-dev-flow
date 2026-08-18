import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, it } from "node:test";
import playwright from "../plugins/front-dev-flow/node_modules/playwright/index.js";

// Playwright 包以 CommonJS 暴露，默认导入后解构浏览器启动器。
const { chromium } = playwright;

// 当前测试文件路径用于推导仓库根目录。
const TEST_FILE = fileURLToPath(import.meta.url);

// 仓库根目录用于定位 Plugin UI HTML 资源和测试截图目录。
const REPO_ROOT = path.resolve(path.dirname(TEST_FILE), "..");

// Plugin UI 静态 HTML 资源路径，模拟 MCP Apps 宿主 iframe 加载的内容。
const UI_HTML_PATH = path.join(REPO_ROOT, "plugins/front-dev-flow/ui/public/front-dev-flow.html");

// 浏览器截图输出目录已在 .gitignore 中忽略，只作为本地验证证据。
const SCREENSHOT_DIR = path.join(REPO_ROOT, "output/playwright");

// 真实浏览器打开 Plugin UI 并在指定 viewport 下执行断言。
async function withPage(viewport, callback) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport });

  try {
    await page.goto(pathToFileURL(UI_HTML_PATH).href);
    await callback(page);
  } finally {
    await browser.close();
  }
}

describe("front-dev-flow Plugin UI browser rendering", () => {
  it("renders all required views without horizontal overflow on mobile and desktop", async () => {
    mkdirSync(SCREENSHOT_DIR, { recursive: true });

    for (const viewport of [
      { width: 390, height: 900 },
      { width: 1024, height: 900 }
    ]) {
      await withPage(viewport, async (page) => {
        for (const label of ["任务设置", "需求方案审批", "计划与用例审批", "工作流总览", "阻断恢复", "交付摘要", "产物浏览"]) {
          await assert.doesNotReject(page.getByRole("heading", { name: label }).waitFor());
        }

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(overflow <= 1, `horizontal overflow at ${viewport.width}px: ${overflow}`);

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `front-dev-flow-${viewport.width}.png`),
          fullPage: true
        });
      });
    }
  });

  it("keeps every inline card to at most two primary actions and supports 200 percent text zoom", async () => {
    await withPage({ width: 390, height: 900 }, async (page) => {
      await page.addStyleTag({ content: "html { font-size: 200%; }" });

      const cardButtonCounts = await page.locator("[data-view='inline-card']").evaluateAll((cards) =>
        cards.map((card) => card.querySelectorAll("button").length)
      );

      assert.ok(cardButtonCounts.length >= 5);
      for (const count of cardButtonCounts) {
        assert.ok(count <= 2, `inline card has too many actions: ${count}`);
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 1, `horizontal overflow at 200% text zoom: ${overflow}`);
    });
  });
});
