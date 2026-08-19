import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ArtifactIndexInputSchema,
  DoctorInputSchema,
  FinalizeDeliveryInputSchema,
  InitializeTaskArtifactsInputSchema,
  RecordApprovalInputSchema,
  RecordQualityGateInputSchema,
  RecordReviewFindingInputSchema,
  WorkflowStatusInputSchema,
  finalizeDelivery,
  getWorkflowStatus,
  initializeTaskArtifacts,
  listArtifacts,
  recordApproval,
  recordQualityGate,
  recordReviewFinding,
  runDoctor,
  suggestTaskSettings
} from "./tools.js";
import { SafeBranchSuggestionInputSchema } from "../../shared/schema.js";

// MCP Apps UI 模板 URI，所有需要界面的工具都绑定到同一个工作流组件。
const WORKFLOW_UI_URI = "ui://front-dev-flow/workflow.html";

// MCP Apps UI 资源 MIME 类型必须带 profile，宿主才会按组件 iframe 渲染。
const MCP_APP_RESOURCE_MIME_TYPE = "text/html;profile=mcp-app";

// 当前 server 模块目录用于从源码和构建产物中稳定定位插件根目录。
const SERVER_MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));

// 插件根目录由 server/src 目录向上推导，避免依赖宿主启动时的 process.cwd()。
const PLUGIN_ROOT = path.resolve(SERVER_MODULE_DIR, "../../..");

// 工具描述元数据绑定 _meta.ui.resourceUri 和 openai/outputTemplate，兼容 MCP Apps UI 与 OpenAI 宿主。
const WORKFLOW_UI_META = {
  ui: { resourceUri: WORKFLOW_UI_URI, visibility: ["model", "app"] },
  "openai/outputTemplate": WORKFLOW_UI_URI,
  "openai/widgetAccessible": true
};

// 有用户动作的工具使用同一 UI 模板，并明确保留模型与 app 两种可见性以支持 Markdown 降级。
const WORKFLOW_ACTION_UI_META = {
  ui: { resourceUri: WORKFLOW_UI_URI, visibility: ["model", "app"] },
  "openai/outputTemplate": WORKFLOW_UI_URI,
  "openai/widgetAccessible": true,
  "openai/toolInvocation/invoking": "正在记录 front-dev-flow 动作",
  "openai/toolInvocation/invoked": "front-dev-flow 动作已记录"
};

// 受控写工具注解说明工具会写入本地任务产物，但不删除、覆盖外部数据或访问开放网络。
const GUARDED_WRITE_ANNOTATIONS = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false
};

// UI HTML 文件路径以插件根目录为基准，确保源码和构建产物都读取同一资源。
const WORKFLOW_UI_HTML_PATH = path.resolve(PLUGIN_ROOT, "ui/public/front-dev-flow.html");

// 读取 Plugin UI HTML 模板，作为 MCP Apps iframe 的真实资源内容。
function readWorkflowUiHtml(): string {
  return readFileSync(WORKFLOW_UI_HTML_PATH, "utf8");
}

// MCP 服务实例声明插件名称、版本和跨工具的安全指引。
const server = new McpServer(
  {
    name: "front-dev-flow",
    version: "1.0.3+codex.20260819"
  },
  {
    instructions:
      "front-dev-flow tools expose read-only projections and guarded workflow actions. Skills remain the source of delivery process rules."
  }
);

// 注册 Plugin UI HTML 资源，供支持 MCP Apps UI 的宿主 iframe 渲染。
server.registerResource("front-dev-flow-ui", WORKFLOW_UI_URI, {
  title: "front-dev-flow Workflow UI",
  description: "Inline cards and fullscreen views for front-dev-flow tasks.",
  mimeType: MCP_APP_RESOURCE_MIME_TYPE
}, async (uri) => ({
  contents: [
    {
      uri: uri.href,
      mimeType: MCP_APP_RESOURCE_MIME_TYPE,
      text: readWorkflowUiHtml(),
      _meta: {
        ui: {
          prefersBorder: true
        },
        "openai/widgetPrefersBorder": true
      }
    }
  ]
}));

// 注册只读环境健康检查工具，供 doctor 入口和故障恢复卡片使用。
server.registerTool(
  "doctor",
  {
    title: "front-dev-flow Doctor",
    description: "Return the read-only environment health checklist for a front-dev-flow task.",
    inputSchema: DoctorInputSchema.shape,
    _meta: WORKFLOW_UI_META,
    annotations: { readOnlyHint: true }
  },
  async (input) => runDoctor(DoctorInputSchema.parse(input))
);

// 注册任务设置建议工具，供任务设置卡片和 Markdown 降级使用。
server.registerTool(
  "suggest_task_settings",
  {
    title: "Suggest task settings",
    description: "Suggest a safe branch name and docs/feature artifact root.",
    inputSchema: SafeBranchSuggestionInputSchema.shape,
    _meta: WORKFLOW_UI_META,
    annotations: { readOnlyHint: true }
  },
  async (input) => {
    const structuredContent = suggestTaskSettings(SafeBranchSuggestionInputSchema.parse(input));

    return {
      structuredContent,
      content: [{ type: "text" as const, text: structuredContent.markdown }]
    };
  }
);

// 注册工作流状态查询工具，供 Fullscreen 总览和继续任务前校验使用。
server.registerTool(
  "get_workflow_status",
  {
    title: "Get workflow status",
    description: "Return a structured front-dev-flow status projection for the selected task.",
    inputSchema: WorkflowStatusInputSchema.shape,
    _meta: WORKFLOW_UI_META,
    annotations: { readOnlyHint: true }
  },
  async (input) => getWorkflowStatus(WorkflowStatusInputSchema.parse(input))
);

// 注册任务产物初始化工具，仅允许创建 docs/feature/<safe-branch-name>/ 下的受控文件。
server.registerTool(
  "initialize_task_artifacts",
  {
    title: "Initialize front-dev-flow artifacts",
    description: "Create the approved docs/feature/<safe-branch-name>/ artifact directory and recovery state.",
    inputSchema: InitializeTaskArtifactsInputSchema.shape,
    _meta: WORKFLOW_ACTION_UI_META,
    annotations: GUARDED_WRITE_ANNOTATIONS
  },
  async (input) => initializeTaskArtifacts(InitializeTaskArtifactsInputSchema.parse(input))
);

// 注册审批记录工具，把用户决定绑定到当前文档版本。
server.registerTool(
  "record_approval",
  {
    title: "Record front-dev-flow approval",
    description: "Record a user approval bound to an exact front-dev-flow document version.",
    inputSchema: RecordApprovalInputSchema.shape,
    _meta: WORKFLOW_ACTION_UI_META,
    annotations: GUARDED_WRITE_ANNOTATIONS
  },
  async (input) => recordApproval(RecordApprovalInputSchema.parse(input))
);

// 注册质量门记录工具，用于保存测试、构建、视觉验收和审查证据。
server.registerTool(
  "record_quality_gate",
  {
    title: "Record front-dev-flow quality gate",
    description: "Record a quality gate result with optional evidence path for final delivery.",
    inputSchema: RecordQualityGateInputSchema.shape,
    _meta: WORKFLOW_ACTION_UI_META,
    annotations: GUARDED_WRITE_ANNOTATIONS
  },
  async (input) => recordQualityGate(RecordQualityGateInputSchema.parse(input))
);

// 注册审查发现记录工具，用于跟踪 P0/P1/P2/P3 的清零状态。
server.registerTool(
  "record_review_finding",
  {
    title: "Record front-dev-flow review finding",
    description: "Record or update a review finding that participates in final delivery gating.",
    inputSchema: RecordReviewFindingInputSchema.shape,
    _meta: WORKFLOW_ACTION_UI_META,
    annotations: GUARDED_WRITE_ANNOTATIONS
  },
  async (input) => recordReviewFinding(RecordReviewFindingInputSchema.parse(input))
);

// 注册终态裁决工具，防止未清零问题被误报为 COMPLETED。
server.registerTool(
  "finalize_delivery",
  {
    title: "Finalize front-dev-flow delivery",
    description: "Finalize delivery state and generate delivery-report.md after enforcing completion gates.",
    inputSchema: FinalizeDeliveryInputSchema.shape,
    _meta: WORKFLOW_ACTION_UI_META,
    annotations: GUARDED_WRITE_ANNOTATIONS
  },
  async (input) => finalizeDelivery(FinalizeDeliveryInputSchema.parse(input))
);

// 注册产物索引工具，供产物浏览 Fullscreen 与交付摘要入口使用。
server.registerTool(
  "list_artifacts",
  {
    title: "List front-dev-flow artifacts",
    description: "List expected artifacts under docs/feature/<safe-branch-name>/.",
    inputSchema: ArtifactIndexInputSchema.shape,
    _meta: WORKFLOW_UI_META,
    annotations: { readOnlyHint: true }
  },
  async (input) => listArtifacts(ArtifactIndexInputSchema.parse(input))
);

// 启动 stdio transport，使本地 Codex Plugin 能按宿主生命周期启动 MCP。
async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

// 顶层启动入口将异常写入 stderr，并让宿主感知启动失败。
main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
