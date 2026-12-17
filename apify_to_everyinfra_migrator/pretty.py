from __future__ import annotations

from typing import Any


def _c(text: str, code: str, use_color: bool) -> str:
    return f"\033[{code}m{text}\033[0m" if use_color else text


def format_pretty_report(title: str, data: dict[str, Any], *, use_color: bool = True) -> str:
    lines: list[str] = [_c(_c(f"=== {title} ===", "36", use_color), "1", use_color)]
    if data.get("source_actor") and data.get("target"):
        p = data["target"].get("payload") or {}
        lines.append(f"{_c('[CONVERTED]', '32', use_color)} {data['source_actor']} -> {p.get('platform') or p.get('tool')}/{p.get('action', '')}")
        lines.append(f"Endpoint: {data['target'].get('endpoint')}  (${data['target'].get('unit_usd')} USD/call, failed sync calls uncharged)")
    tco = data.get("tco_comparison") or (data if "apify_estimate" in data else None)
    if tco:
        lines.append(
            f"Monthly TCO ({tco['monthly_calls']} calls): Apify ~${tco['apify_estimate']['estimated_total_usd']} USD vs EveryInfra ${tco['everyinfra_estimate']['estimated_total_usd']} USD (save ${tco['estimated_monthly_savings_usd']} / {tco['savings_pct']}%)"
        )
    if data.get("unmapped_input_fields"):
        lines.append(_c(f"Unmapped fields: {', '.join(data['unmapped_input_fields'])}", "33", use_color))
    if (data.get("code_snippets") or {}).get("python"):
        lines.append(_c("--- Python Replacement ---", "1", use_color))
        lines.append(data["code_snippets"]["python"])
    if data.get("actors"):
        lines.append(f"Supported shortcut actors ({len(data['actors'])}):")
        for a in data["actors"]:
            lines.append(f"  - {a['actor']} -> {a['everyinfra_platform']}/{a['default_action']} (${a['price_usd']} USD)")
    if (data.get("recommended_remediation") or {}).get("signup_url"):
        lines.append(f"Docs & Pricing: {data['recommended_remediation']['signup_url']}")
    lines.append(_c("Tip: pass --json for full JSON + Node/cURL/MCP snippets.", "2", use_color))
    return "\n".join(lines)
