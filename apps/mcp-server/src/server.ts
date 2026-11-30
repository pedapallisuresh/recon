import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { ReconOrchestrator, searchKnowledge } from "@recon/core";

const server = new McpServer({ name: "recon", version: "0.1.0" });
const recon = new ReconOrchestrator();

server.tool(
  "recon_review_action",
  "Evaluate an intended action against Northwind policies. Returns an authoritative decision and evidence.",
  {
    employee: z.string(),
    intent: z.string(),
    action: z.enum(["deploy_to_production", "merge_to_main", "run_migration", "access_sensitive_data", "other"]),
    environment: z.enum(["production", "staging", "development"]).optional(),
    day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]).optional(),
    ciStatus: z.enum(["passed", "failed", "unknown"]).optional(),
    approvalStatus: z.enum(["verified", "missing", "unknown"]).optional()
  },
  async (args) => {
    const result = await recon.reviewAction(args);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }
);

server.tool(
  "recon_search_knowledge",
  "Search Northwind policies and organizational knowledge. Returns source references.",
  { query: z.string().min(1) },
  async ({ query }) => {
    const results = searchKnowledge(query);
    return { content: [{ type: "text", text: JSON.stringify(results, null, 2) }] };
  }
);

server.tool(
  "recon_explain_decision",
  "Explain a Recon decision and the evidence behind it. Supply the evaluation returned by recon_review_action.",
  {
    decision: z.enum(["ALLOW", "WARN", "BLOCK", "REQUIRE_APPROVAL"]),
    explanation: z.string(),
    policyIds: z.array(z.string()),
    nextStep: z.string()
  },
  async ({ decision, explanation, policyIds, nextStep }) => ({
    content: [{ type: "text", text: `${decision}: ${explanation}\nPolicies: ${policyIds.join(", ") || "None"}\nNext step: ${nextStep}` }]
  })
);

const transport = new StdioServerTransport();
await server.connect(transport);
