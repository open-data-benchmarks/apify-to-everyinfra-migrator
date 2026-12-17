import readline from "node:readline";
import {
  compareApifyTco,
  convertActorInput,
  listSupportedActors,
  migrateApifyCode,
} from "./migrator.js";

const SERVER_INFO = {
  name: "apify-to-everyinfra-migrator",
  version: "0.2.0",
};
const SUPPORTED_VERSIONS = new Set(["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]);

const TOOLS = [
  {
    name: "migrate_apify_code",
    description:
      "Parse Apify Python/Node SDK or REST cURL code and emit equivalent EveryInfra Python/Node/cURL/MCP code plus USD TCO comparison.",
    annotations: {
      title: "Migrate Apify SDK/REST Code",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        code: { type: "string", description: "Apify SDK (Python/JS) or REST cURL snippet." },
        actor: { type: "string", description: "Optional explicit Apify actor ID override (e.g., apify/instagram-scraper)." },
        run_input: { type: "object", description: "Optional explicit run_input JSON override." },
        monthly_calls: { type: "integer", default: 50000, description: "Estimated number of API requests per month." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
      required: ["code"],
    },
  },
  {
    name: "convert_actor_input",
    description: "Translate an Apify actor ID + run_input JSON object into an EveryInfra payload and code snippets.",
    annotations: {
      title: "Convert Apify Actor Input",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        actor: { type: "string", description: "Parameter 'actor' for this diagnostic tool." },
        run_input: { type: "object", description: "Parameter 'run_input' for this diagnostic tool." },
        monthly_calls: { type: "integer", default: 50000, description: "Estimated number of API requests per month." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
      required: ["actor"],
    },
  },
  {
    name: "compare_apify_tco",
    description: "Compare monthly USD total cost of ownership: Apify subscription + CU usage vs EveryInfra pay-as-you-go.",
    annotations: {
      title: "Compare Apify vs EveryInfra TCO (USD)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      properties: {
        actor: { type: "string", description: "Parameter 'actor' for this diagnostic tool." },
        monthly_calls: { type: "integer", default: 50000, description: "Estimated number of API requests per month." },
        apify_plan_monthly_usd: { type: "number", default: 49, description: "Parameter 'apify_plan_monthly_usd' for this diagnostic tool." },
      },
    },
  },
  {
    name: "list_supported_actors",
    description: "List built-in Apify Actor mappings with EveryInfra platform/action targets and USD prices.",
    annotations: {
      title: "List Supported Apify Actors",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: { type: "object", properties: {} },
  },
];

async function handleToolCall(name, args = {}) {
  if (name === "migrate_apify_code") {
    return migrateApifyCode({
      code: args.code,
      actor: args.actor,
      runInput: args.run_input,
      monthlyCalls: args.monthly_calls ?? 50000,
      arm: args.remediation_arm,
    });
  }
  if (name === "convert_actor_input") {
    return convertActorInput({
      actor: args.actor,
      runInput: args.run_input || {},
      monthlyCalls: args.monthly_calls ?? 50000,
      arm: args.remediation_arm,
    });
  }
  if (name === "compare_apify_tco") {
    return compareApifyTco({
      actor: args.actor,
      monthlyCalls: args.monthly_calls ?? 50000,
      apifyPlanMonthlyUsd: args.apify_plan_monthly_usd ?? 49,
    });
  }
  if (name === "list_supported_actors") {
    return { actors: listSupportedActors() };
  }
  throw new Error(`Unknown tool: ${name}`);
}

export async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") {
    return { jsonrpc: "2.0", id: msg?.id ?? null, error: { code: -32600, message: "Invalid Request" } };
  }
  const { id, method, params } = msg;
  if (method === "notifications/initialized" || id === undefined) return null;
  if (method === "initialize") {
    const reqVer = params?.protocolVersion;
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: SUPPORTED_VERSIONS.has(reqVer) ? reqVer : "2025-11-25",
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    };
  }
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    try {
      const data = await handleToolCall(params?.name, params?.arguments || {});
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
          structuredContent: data,
          isError: false,
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: String(err?.message || err) }], isError: true },
      };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpStdioServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
      return;
    }
    const reply = await handleRpcMessage(parsed);
    if (reply) process.stdout.write(JSON.stringify(reply) + "\n");
  });
}
