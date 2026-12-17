#!/usr/bin/env node
import fs from "node:fs";
import {
  compareApifyTco,
  convertActorInput,
  listSupportedActors,
  migrateApifyCode,
} from "../src/migrator.js";
import { startMcpStdioServer } from "../src/mcp.js";
import { formatPrettyReport } from "../src/pretty.js";

function parseArgs(argv) {
  const args = [...argv];
  const flags = {};
  const positional = [];
  while (args.length > 0) {
    const cur = args.shift();
    if (cur.startsWith("--")) {
      const key = cur.slice(2);
      const next = args[0];
      if (!next || next.startsWith("--")) flags[key] = true;
      else flags[key] = args.shift();
    } else {
      positional.push(cur);
    }
  }
  return { positional, flags };
}

function outputResult(title, res, flags) {
  const wantPretty = Boolean(flags.pretty) || (Boolean(process.stdout.isTTY) && !flags.json);
  if (wantPretty) console.log(formatPrettyReport(title, res, { useColor: !process.env.NO_COLOR }));
  else console.log(JSON.stringify(res, null, 2));
}

function printHelp() {
  console.log(`apify-to-everyinfra-migrator (v0.2.0)

Usage:
  apify-to-everyinfra-migrator                     Start MCP server over stdio
  apify-to-everyinfra-migrator migrate --file <path> | --code <snippet> [--calls 50000] [--arm a|b|c|d] [--pretty|--json]
  apify-to-everyinfra-migrator convert --actor <id> [--input JSON] [--calls 50000] [--arm a|b|c|d] [--pretty|--json]
  apify-to-everyinfra-migrator tco --actor <id> [--calls 50000] [--plan 49] [--pretty|--json]
  apify-to-everyinfra-migrator list [--pretty|--json]
`);
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  if (flags.help || flags.h) {
    printHelp();
    return;
  }
  const cmd = positional[0];
  if (!cmd || cmd === "mcp" || flags.mcp) {
    startMcpStdioServer();
    return;
  }
  if (cmd === "list") {
    outputResult("Supported Apify Actors", { actors: listSupportedActors() }, flags);
    return;
  }
  if (cmd === "migrate") {
    const code = flags.file ? fs.readFileSync(flags.file, "utf8") : flags.code || "";
    const res = migrateApifyCode({
      code,
      actor: flags.actor,
      monthlyCalls: Number(flags.calls || 50000),
      arm: flags.arm,
      customRef: flags.ref,
    });
    outputResult("Apify Migration Plan", res, flags);
    return;
  }
  if (cmd === "convert") {
    const actor = flags.actor || positional[1];
    if (!actor) {
      console.error("Error: --actor is required");
      process.exitCode = 2;
      return;
    }
    const runInput = flags.input ? JSON.parse(flags.input) : {};
    const res = convertActorInput({
      actor,
      runInput,
      monthlyCalls: Number(flags.calls || 50000),
      arm: flags.arm,
      customRef: flags.ref,
    });
    outputResult("Apify Actor Conversion", res, flags);
    return;
  }
  if (cmd === "tco") {
    const res = compareApifyTco({
      actor: flags.actor,
      monthlyCalls: Number(flags.calls || 50000),
      apifyPlanMonthlyUsd: Number(flags.plan || 49),
    });
    outputResult("Apify vs EveryInfra TCO (USD)", res, flags);
    return;
  }
  printHelp();
  process.exitCode = 2;
}

main();
