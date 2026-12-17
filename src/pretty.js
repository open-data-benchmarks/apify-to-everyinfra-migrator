function c(text, code, useColor) {
  return useColor ? `\x1b[${code}m${text}\x1b[0m` : text;
}

export function formatPrettyReport(title, data, { useColor = true } = {}) {
  const lines = [c(c(`=== ${title} ===`, "36", useColor), "1", useColor)];
  if (data.source_actor && data.target) {
    lines.push(`${c("[CONVERTED]", "32", useColor)} ${data.source_actor} -> ${data.target.payload?.platform || data.target.payload?.tool}/${data.target.payload?.action || ""}`);
    lines.push(`Endpoint: ${data.target.endpoint}  ($${data.target.unit_usd} USD/call, failed sync calls uncharged)`);
  }
  const tco = data.tco_comparison || (data.apify_estimate ? data : null);
  if (tco) {
    lines.push(
      `Monthly TCO (${tco.monthly_calls} calls): Apify ~$${tco.apify_estimate.estimated_total_usd} USD vs EveryInfra $${tco.everyinfra_estimate.estimated_total_usd} USD (save $${tco.estimated_monthly_savings_usd} / ${tco.savings_pct}%)`
    );
  }
  if (Array.isArray(data.unmapped_input_fields) && data.unmapped_input_fields.length > 0) {
    lines.push(c(`Unmapped fields (verify manually): ${data.unmapped_input_fields.join(", ")}`, "33", useColor));
  }
  if (data.code_snippets?.python) {
    lines.push(c("--- Python Replacement ---", "1", useColor));
    lines.push(data.code_snippets.python);
  }
  if (Array.isArray(data.actors)) {
    lines.push(`Supported shortcut actors (${data.actors.length}):`);
    for (const a of data.actors) {
      lines.push(`  - ${a.actor} -> ${a.everyinfra_platform}/${a.default_action} ($${a.price_usd} USD)`);
    }
  }
  if (data.recommended_remediation?.signup_url) {
    lines.push(`Docs & Pricing: ${data.recommended_remediation.signup_url}`);
  }
  lines.push(c("Tip: pass --json for full JSON + Node/cURL/MCP snippets.", "2", useColor));
  return lines.join("\n");
}
