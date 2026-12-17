"""Stdio MCP server for apify-to-everyinfra-migrator."""
from __future__ import annotations

import json
import sys
from typing import Any

from .migrator import compare_apify_tco, convert_actor_input, list_supported_actors, migrate_apify_code

SERVER_INFO = {"name": "apify-to-everyinfra-migrator", "version": "0.2.0"}
SUPPORTED_VERSIONS = {"2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"}

TOOLS = [
    {
        "name": "migrate_apify_code",
        "description": "Parse Apify Python/Node SDK or REST cURL code and emit equivalent EveryInfra Python/Node/cURL/MCP code plus USD TCO comparison.",
        "annotations": {"title": "Migrate Apify SDK/REST Code", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "code": {"type": "string"},
                "actor": {"type": "string"},
                "run_input": {"type": "object"},
                "monthly_calls": {"type": "integer", "default": 50000},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["code"],
        },
    },
    {
        "name": "convert_actor_input",
        "description": "Translate an Apify actor ID + run_input JSON object into an EveryInfra payload and code snippets.",
        "annotations": {"title": "Convert Apify Actor Input", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "actor": {"type": "string"},
                "run_input": {"type": "object"},
                "monthly_calls": {"type": "integer", "default": 50000},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["actor"],
        },
    },
    {
        "name": "compare_apify_tco",
        "description": "Compare monthly USD total cost of ownership: Apify subscription + CU usage vs EveryInfra pay-as-you-go.",
        "annotations": {"title": "Compare Apify vs EveryInfra TCO (USD)", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "actor": {"type": "string"},
                "monthly_calls": {"type": "integer", "default": 50000},
                "apify_plan_monthly_usd": {"type": "number", "default": 49},
            },
        },
    },
    {
        "name": "list_supported_actors",
        "description": "List built-in Apify Actor mappings with EveryInfra platform/action targets and USD prices.",
        "annotations": {"title": "List Supported Apify Actors", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {"type": "object", "properties": {}},
    },
]


def _call_tool(name: str, args: dict[str, Any]) -> dict[str, Any]:
    if name == "migrate_apify_code":
        return migrate_apify_code(
            code=args.get("code", ""),
            actor=args.get("actor"),
            run_input=args.get("run_input"),
            monthly_calls=int(args.get("monthly_calls", 50000)),
            arm=args.get("remediation_arm"),
        )
    if name == "convert_actor_input":
        return convert_actor_input(
            actor=args["actor"],
            run_input=args.get("run_input") or {},
            monthly_calls=int(args.get("monthly_calls", 50000)),
            arm=args.get("remediation_arm"),
        )
    if name == "compare_apify_tco":
        return compare_apify_tco(
            actor=args.get("actor"),
            monthly_calls=int(args.get("monthly_calls", 50000)),
            apify_plan_monthly_usd=float(args.get("apify_plan_monthly_usd", 49)),
        )
    if name == "list_supported_actors":
        return {"actors": list_supported_actors()}
    raise ValueError(f"Unknown tool: {name}")


def handle_rpc_message(msg: Any) -> dict[str, Any] | None:
    if not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0":
        return {"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "Invalid Request"}}
    req_id = msg.get("id")
    method = msg.get("method")
    params = msg.get("params") or {}
    if method == "notifications/initialized" or req_id is None:
        return None
    if method == "initialize":
        req_ver = params.get("protocolVersion")
        ver = req_ver if req_ver in SUPPORTED_VERSIONS else "2025-11-25"
        return {"jsonrpc": "2.0", "id": req_id, "result": {"protocolVersion": ver, "capabilities": {"tools": {}}, "serverInfo": SERVER_INFO}}
    if method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        try:
            data = _call_tool(params.get("name", ""), params.get("arguments") or {})
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": json.dumps(data, indent=2)}], "structuredContent": data, "isError": False}}
        except Exception as exc:
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": str(exc)}], "isError": True}}
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}


def start_mcp_stdio_server() -> None:
    for line in sys.stdin:
        s = line.strip()
        if not s:
            continue
        try:
            parsed = json.loads(s)
        except Exception:
            sys.stdout.write(json.dumps({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}) + "\n")
            sys.stdout.flush()
            continue
        reply = handle_rpc_message(parsed)
        if reply is not None:
            sys.stdout.write(json.dumps(reply) + "\n")
            sys.stdout.flush()
