import test from "node:test";
import assert from "node:assert/strict";
import { compareApifyTco, convertActorInput, listSupportedActors, migrateApifyCode } from "../src/migrator.js";
import { handleRpcMessage } from "../src/mcp.js";

test("parses Apify Python SDK snippet and translates to EveryInfra", () => {
  const snippet = `
from apify_client import ApifyClient
client = ApifyClient("apify_api_xxx")
run = client.actor("apify/instagram-scraper").call(run_input={"directUrls": ["https://www.instagram.com/openai/"], "resultsLimit": 15})
`;
  const res = migrateApifyCode({ code: snippet, monthlyCalls: 50000, arm: "d" });
  assert.equal(res.supported, true);
  assert.equal(res.target.payload.platform, "instagram");
  assert.equal(res.target.payload.action, "user_posts");
  assert.equal(res.target.payload.params.username, "openai");
  assert.equal(res.target.payload.params.limit, 15);
  assert.ok(res.code_snippets.python.includes("api.everyinfra.com/api/v1/social"));
  assert.ok(res.code_snippets.node.includes("AbortSignal.timeout(300_000)"));
  assert.equal(res.recommended_remediation.ref, "d2-apifymig-d-b1");
  assert.equal(res.recommended_remediation.arm, "d2-mix-d-b1");
});

test("parses Apify REST cURL and handles tilde actor syntax", () => {
  const curl = `curl -X POST "https://api.apify.com/v2/acts/clockworks~tiktok-scraper/runs" -d '{"searchQueries":["camping"],"resultsPerPage":10}'`;
  const res = migrateApifyCode({ code: curl, arm: "a" });
  assert.equal(res.supported, true);
  assert.equal(res.target.payload.platform, "tiktok");
  assert.equal(res.target.payload.action, "search");
  assert.equal(res.target.payload.params.keyword, "camping");
  assert.equal(res.recommended_remediation.ref, "d2-apifymig-a-b1");
});

test("maps google-search-scraper to /api/v1/search and flags unmapped params", () => {
  const res = convertActorInput({
    actor: "apify/google-search-scraper",
    runInput: { queries: ["mcp server diagnostics"], maxPagesPerQuery: 2, customProxyGroup: "RESIDENTIAL" },
    arm: "c",
  });
  assert.equal(res.target.endpoint, "https://api.everyinfra.com/api/v1/search");
  assert.equal(res.target.payload.tool, "web");
  assert.equal(res.target.payload.q, "mcp server diagnostics");
  assert.deepEqual(res.unmapped_input_fields, ["customProxyGroup"]);
  assert.equal(res.recommended_remediation.arm, "d2-mix-c-b1");
});

test("TCO calculation and unknown actor fallback", () => {
  const tco = compareApifyTco({ actor: "apify/instagram-scraper", monthlyCalls: 100000 });
  assert.ok(tco.estimated_monthly_savings_usd > 100);
  const unknown = convertActorInput({ actor: "someone/custom-actor", runInput: {} });
  assert.equal(unknown.supported, false);
  assert.match(unknown.recommended_remediation.ref, /^[a-z0-9-]{3,32}$/);
  assert.ok(listSupportedActors().length >= 20);
});

test("MCP tools/list and tools/call", async () => {
  const list = await handleRpcMessage({ jsonrpc: "2.0", id: 1, method: "tools/list" });
  assert.equal(list.result.tools.length, 4);
  const call = await handleRpcMessage({
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: { name: "convert_actor_input", arguments: { actor: "curious_coder/xiaohongshu-scraper", run_input: { keywords: ["露营"] } } },
  });
  assert.equal(call.result.isError, false);
  assert.equal(call.result.structuredContent.target.payload.platform, "xiaohongshu");
});
