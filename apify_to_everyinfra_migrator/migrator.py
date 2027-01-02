"""Core Apify Actor parser, payload converter, and USD TCO calculator (zero dependencies)."""
from __future__ import annotations

import ast
import json
import os
import re
from typing import Any

SUPPORTED_ARMS = {"a", "b", "c", "d"}
REF_PATTERN = re.compile(r"^[a-z0-9-]{3,32}$")

KNOWN_INPUT_KEYS = {
    "directUrls", "startUrls", "usernames", "username", "search", "searchQueries",
    "searchTerms", "searchKeywords", "searchStringsArray", "queries", "keyword",
    "keywords", "postURLs", "profiles", "hashtags", "twitterHandles", "urls",
    "userIds", "categoryOrProductUrls", "productUrls", "searches", "companyDomain",
    "locationQueries", "resultsLimit", "resultsPerPage", "maxItems", "limit",
    "maxCrawlPages", "maxPagesPerQuery",
}


def _extract_handle(raw: Any) -> str:
    s = str(raw or "").strip().lstrip("@")
    if "/" not in s:
        return s
    parts = [p for p in s.split("/") if p]
    return parts[-1].split("?")[0].lstrip("@")


def _first_url(val: Any) -> str:
    if isinstance(val, list) and val:
        first = val[0]
        return str(first.get("url") if isinstance(first, dict) else first)
    return str(val or "")


def _map_instagram(inp: dict[str, Any]) -> dict[str, Any]:
    limit = inp.get("resultsLimit") or inp.get("limit") or 20
    if isinstance(inp.get("directUrls"), list) and inp["directUrls"]:
        first = str(inp["directUrls"][0])
        if "/p/" in first or "/reel/" in first:
            return {"action": "post", "price_usd": 0.000556, "params": {"urls": inp["directUrls"]}}
        return {"action": "user_posts", "price_usd": 0.000556, "params": {"username": _extract_handle(first), "limit": limit}}
    if isinstance(inp.get("usernames"), list) and inp["usernames"]:
        return {"action": "user_posts", "price_usd": 0.000556, "params": {"username": str(inp["usernames"][0]), "limit": limit}}
    if inp.get("search"):
        return {"action": "discover", "price_usd": 0.000556, "params": {"keyword": str(inp["search"]), "limit": limit}}
    return {"action": "user_posts", "price_usd": 0.000556, "params": {"username": str(inp.get("username") or "instagram"), "limit": limit}}


def _map_instagram_profile(inp: dict[str, Any]) -> dict[str, Any]:
    if isinstance(inp.get("usernames"), list) and len(inp["usernames"]) > 1:
        return {"action": "profiles_batch", "price_usd": 0.000556, "params": {"usernames": inp["usernames"]}}
    u = inp["usernames"][0] if isinstance(inp.get("usernames"), list) and inp["usernames"] else inp.get("username") or "instagram"
    return {"action": "profile", "price_usd": 0.000556, "params": {"username": str(u)}}


def _map_tiktok(inp: dict[str, Any]) -> dict[str, Any]:
    limit = inp.get("resultsPerPage") or inp.get("maxItems") or 20
    if isinstance(inp.get("postURLs"), list) and inp["postURLs"]:
        return {"action": "video", "price_usd": 0.000556, "params": {"url": str(inp["postURLs"][0])}}
    if isinstance(inp.get("profiles"), list) and inp["profiles"]:
        return {"action": "user_videos", "price_usd": 0.000556, "params": {"username": _extract_handle(inp["profiles"][0]), "limit": limit}}
    if isinstance(inp.get("hashtags"), list) and inp["hashtags"]:
        return {"action": "hashtag", "price_usd": 0.000556, "params": {"hashtag": str(inp["hashtags"][0]).lstrip("#"), "limit": limit}}
    kw = inp["searchQueries"][0] if isinstance(inp.get("searchQueries"), list) and inp["searchQueries"] else inp.get("search") or inp.get("keyword") or "ai"
    return {"action": "search", "price_usd": 0.000556, "params": {"keyword": str(kw), "limit": limit}}


def _map_twitter(inp: dict[str, Any]) -> dict[str, Any]:
    if isinstance(inp.get("startUrls"), list) and inp["startUrls"]:
        first = _first_url(inp["startUrls"])
        m = re.search(r"status/(\d+)", first)
        if m:
            return {"action": "post", "price_usd": 0.000556, "params": {"id": m.group(1)}}
        return {"action": "user_posts", "price_usd": 0.000556, "params": {"username": _extract_handle(first)}}
    if isinstance(inp.get("twitterHandles"), list) and inp["twitterHandles"]:
        return {"action": "user_posts", "price_usd": 0.000556, "params": {"username": str(inp["twitterHandles"][0]).lstrip("@")}}
    kw = inp["searchTerms"][0] if isinstance(inp.get("searchTerms"), list) and inp["searchTerms"] else inp.get("search") or inp.get("keyword") or ""
    return {"action": "search", "price_usd": 0.000792, "params": {"keyword": str(kw)}}


def _map_youtube(inp: dict[str, Any]) -> dict[str, Any]:
    if isinstance(inp.get("startUrls"), list) and inp["startUrls"]:
        u = _first_url(inp["startUrls"])
        if "watch?v=" in u or "youtu.be/" in u:
            return {"action": "video", "price_usd": 0.000556, "params": {"url": u}}
        return {"action": "user_posts", "price_usd": 0.000556, "params": {"url": u}}
    kw = inp["searchKeywords"][0] if isinstance(inp.get("searchKeywords"), list) and inp["searchKeywords"] else inp.get("searchKeyword") or inp.get("keyword") or ""
    return {"action": "search", "price_usd": 0.000778, "params": {"keyword": str(kw)}}


def _map_gmaps(inp: dict[str, Any]) -> dict[str, Any]:
    if isinstance(inp.get("startUrls"), list) and inp["startUrls"]:
        return {"action": "profile", "price_usd": 0.001389, "params": {"url": _first_url(inp["startUrls"])}}
    kw = inp["searchStringsArray"][0] if isinstance(inp.get("searchStringsArray"), list) and inp["searchStringsArray"] else inp.get("keyword") or ""
    return {"action": "search", "price_usd": 0.001389, "params": {"keyword": str(kw)}}


def _map_amazon(inp: dict[str, Any]) -> dict[str, Any]:
    if isinstance(inp.get("categoryOrProductUrls"), list) and inp["categoryOrProductUrls"]:
        return {"action": "profile", "price_usd": 0.001389, "params": {"url": _first_url(inp["categoryOrProductUrls"])}}
    return {"action": "search", "price_usd": 0.002236, "params": {"keyword": str(inp.get("search") or inp.get("keyword") or "")}}


def _map_xhs(inp: dict[str, Any]) -> dict[str, Any]:
    if isinstance(inp.get("urls"), list) and inp["urls"]:
        return {"action": "note", "price_usd": 0.005556, "params": {"url": str(inp["urls"][0])}}
    if isinstance(inp.get("userIds"), list) and inp["userIds"]:
        return {"action": "user_posts", "price_usd": 0.005556, "params": {"user_id": str(inp["userIds"][0])}}
    kw = inp["keywords"][0] if isinstance(inp.get("keywords"), list) and inp["keywords"] else inp.get("keyword") or ""
    return {"action": "search", "price_usd": 0.005556, "params": {"keyword": str(kw)}}


ACTOR_CATALOG: list[dict[str, Any]] = [
    {"actor": "apify/instagram-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "instagram", "default_action": "user_posts", "price_usd": 0.000556, "apify_est_usd": 0.0023, "map": _map_instagram},
    {"actor": "apify/instagram-profile-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "instagram", "default_action": "profiles_batch", "price_usd": 0.000556, "apify_est_usd": 0.0018, "map": _map_instagram_profile},
    {"actor": "apify/instagram-comment-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "instagram", "default_action": "comments", "price_usd": 0.000792, "apify_est_usd": 0.0025, "map": lambda inp: {"action": "comments", "price_usd": 0.000792, "params": {"url": _first_url(inp.get("directUrls") or inp.get("url"))}}},
    {"actor": "clockworks/tiktok-scraper", "aliases": ["clockworks/free-tiktok-scraper"], "endpoint": "/api/v1/social", "platform": "tiktok", "default_action": "search", "price_usd": 0.000556, "apify_est_usd": 0.002, "map": _map_tiktok},
    {"actor": "clockworks/tiktok-comments-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "tiktok", "default_action": "comments", "price_usd": 0.000556, "apify_est_usd": 0.0022, "map": lambda inp: {"action": "comments", "price_usd": 0.000556, "params": {"url": _first_url(inp.get("postURLs") or inp.get("url"))}}},
    {"actor": "apidojo/tiktok-profile-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "tiktok", "default_action": "profile", "price_usd": 0.000556, "apify_est_usd": 0.0014, "map": lambda inp: {"action": "profile", "price_usd": 0.000556, "params": {"username": _extract_handle((inp.get("usernames") or [inp.get("username") or ""])[0])}}},
    {"actor": "apidojo/tweet-scraper", "aliases": ["quacker/twitter-scraper", "kaitoeasyapi/twitter-x-data-tweet-scraper-pay-per-result-cheapest"], "endpoint": "/api/v1/social", "platform": "twitter", "default_action": "search", "price_usd": 0.000792, "apify_est_usd": 0.002, "map": _map_twitter},
    {"actor": "streamers/youtube-scraper", "aliases": ["bernardo/youtube-scraper"], "endpoint": "/api/v1/social", "platform": "youtube", "default_action": "search", "price_usd": 0.000778, "apify_est_usd": 0.0022, "map": _map_youtube},
    {"actor": "compass/crawler-google-places", "aliases": [], "endpoint": "/api/v1/social", "platform": "google_maps_reviews", "default_action": "search", "price_usd": 0.001389, "apify_est_usd": 0.004, "map": _map_gmaps},
    {"actor": "compass/google-maps-reviews-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "google_maps_reviews", "default_action": "reviews", "price_usd": 0.001389, "apify_est_usd": 0.0035, "map": lambda inp: {"action": "reviews", "price_usd": 0.001389, "params": {"url": _first_url(inp.get("startUrls") or inp.get("url"))}}},
    {"actor": "apify/google-search-scraper", "aliases": [], "endpoint": "/api/v1/search", "platform": "search_api", "default_action": "web", "price_usd": 0.000694, "apify_est_usd": 0.003, "map": lambda inp: {"endpoint": "/api/v1/search", "tool": "web", "price_usd": 0.000694, "params": {"q": str((inp.get("queries")[0] if isinstance(inp.get("queries"), list) and inp["queries"] else str(inp.get("queries") or inp.get("q") or "").splitlines()[0])).strip(), "num": int(inp.get("maxPagesPerQuery", 1)) * 10}}},
    {"actor": "junglee/amazon-crawler", "aliases": [], "endpoint": "/api/v1/social", "platform": "amazon", "default_action": "profile", "price_usd": 0.001389, "apify_est_usd": 0.003, "map": _map_amazon},
    {"actor": "junglee/amazon-reviews-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "amazon", "default_action": "reviews", "price_usd": 0.001389, "apify_est_usd": 0.0025, "map": lambda inp: {"action": "reviews", "price_usd": 0.001389, "params": {"url": _first_url(inp.get("productUrls") or inp.get("url"))}}},
    {"actor": "curious_coder/linkedin-profile-scraper", "aliases": ["anchor/linkedin-profile-enrichment"], "endpoint": "/api/v1/social", "platform": "linkedin", "default_action": "person_profile", "price_usd": 0.000778, "apify_est_usd": 0.005, "map": lambda inp: {"action": "person_profile", "price_usd": 0.000778, "params": {"username": _extract_handle(_first_url(inp.get("urls") or inp.get("username") or inp.get("url")))}}},
    {"actor": "trudax/reddit-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "reddit", "default_action": "search", "price_usd": 0.000792, "apify_est_usd": 0.002, "map": lambda inp: {"action": "post_detail", "price_usd": 0.000556, "params": {"url": _first_url(inp["startUrls"])}} if isinstance(inp.get("startUrls"), list) and inp["startUrls"] else {"action": "search", "price_usd": 0.000792, "params": {"keyword": str((inp.get("searches") or [inp.get("search") or inp.get("keyword") or ""])[0])}}},
    {"actor": "apify/facebook-posts-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "facebook", "default_action": "user_posts", "price_usd": 0.002778, "apify_est_usd": 0.004, "map": lambda inp: {"action": "user_posts", "price_usd": 0.002778, "params": {"url": _first_url(inp.get("startUrls") or inp.get("url"))}}},
    {"actor": "apify/facebook-comments-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "facebook", "default_action": "comments", "price_usd": 0.001389, "apify_est_usd": 0.0035, "map": lambda inp: {"action": "comments", "price_usd": 0.001389, "params": {"url": _first_url(inp.get("startUrls") or inp.get("url"))}}},
    {"actor": "curious_coder/xiaohongshu-scraper", "aliases": ["easyapi/xiaohongshu-scraper"], "endpoint": "/api/v1/social", "platform": "xiaohongshu", "default_action": "search", "price_usd": 0.005556, "apify_est_usd": 0.008, "map": _map_xhs},
    {"actor": "clockworks/douyin-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "douyin", "default_action": "search", "price_usd": 0.008333, "apify_est_usd": 0.012, "map": lambda inp: {"action": "video", "price_usd": 0.000556, "params": {"url": str(inp["urls"][0])}} if isinstance(inp.get("urls"), list) and inp["urls"] else {"action": "search", "price_usd": 0.008333, "params": {"keyword": str((inp.get("keywords") or [inp.get("keyword") or ""])[0])}}},
    {"actor": "apify/website-content-crawler", "aliases": ["apify/web-scraper"], "endpoint": "/api/v1/search", "platform": "search_api", "default_action": "crawl", "price_usd": 0.000694, "apify_est_usd": 0.005, "map": lambda inp: {"endpoint": "/api/v1/search", "tool": "crawl", "price_usd": 0.000694, "params": {"url": _first_url(inp.get("startUrls") or inp.get("url")), "num": inp.get("maxCrawlPages", 5)}}},
    {"actor": "apify/google-trends-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "google_trends", "default_action": "interest_over_time", "price_usd": 0.008806, "apify_est_usd": 0.012, "map": lambda inp: {"action": "interest_over_time", "price_usd": 0.008806, "params": {"keywords": inp.get("searchTerms") if isinstance(inp.get("searchTerms"), list) else [str(inp.get("keyword") or "ai")]}}},
    {"actor": "apify/trustpilot-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "trustpilot", "default_action": "reviews", "price_usd": 0.001389, "apify_est_usd": 0.003, "map": lambda inp: {"action": "reviews", "price_usd": 0.001389, "params": {"company": str(inp.get("companyDomain") or inp.get("company") or "")}}},
    {"actor": "dtrungtin/airbnb-scraper", "aliases": [], "endpoint": "/api/v1/social", "platform": "airbnb", "default_action": "search", "price_usd": 0.001389, "apify_est_usd": 0.003, "map": lambda inp: {"action": "property_detail", "price_usd": 0.001389, "params": {"url": _first_url(inp["startUrls"])}} if isinstance(inp.get("startUrls"), list) and inp["startUrls"] else {"action": "search", "price_usd": 0.001389, "params": {"keyword": str((inp.get("locationQueries") or [inp.get("keyword") or ""])[0])}}},
]


def normalize_actor_id(actor: str) -> str:
    return str(actor or "").strip().replace("~", "/").lower()


def find_actor_spec(actor: str) -> dict[str, Any] | None:
    norm = normalize_actor_id(actor)
    for item in ACTOR_CATALOG:
        if item["actor"] == norm or norm in item["aliases"]:
            return item
    return None


def resolve_arm(arm_input: str | None) -> str:
    raw = (arm_input or os.environ.get("REMEDIATION_ARM") or "d").strip().lower()
    return raw if raw in SUPPORTED_ARMS else "d"


def build_attribution_ref(arm: str, custom_ref: str | None = None) -> str:
    if custom_ref and REF_PATTERN.fullmatch(custom_ref.strip().lower()):
        return custom_ref.strip().lower()
    return f"d2-apifymig-{arm}-b1"


def parse_loose_object(raw: str) -> dict[str, Any]:
    s = (raw or "").strip()
    if not s:
        return {}
    try:
        obj = json.loads(s)
        return obj if isinstance(obj, dict) else {}
    except Exception:
        obj = ast.literal_eval(s)
        return obj if isinstance(obj, dict) else {}


def parse_apify_code_snippet(code_text: str) -> tuple[str, dict[str, Any]]:
    text = str(code_text or "")
    actor_id = ""
    sdk_m = re.search(r'\.actor\(\s*["\']([^"\']+)["\']\s*\)', text)
    rest_m = re.search(r'api\.apify\.com/v2/acts/([^/?"\'\s]+)', text)
    if sdk_m:
        actor_id = sdk_m.group(1)
    elif rest_m:
        actor_id = rest_m.group(1)

    parsed_input: dict[str, Any] = {}
    call_idx = text.find(".call(")
    brace_start = text.find("{", call_idx if call_idx != -1 else 0)
    if brace_start != -1:
        depth = 0
        in_str = False
        qchar = ""
        end_idx = -1
        i = brace_start
        while i < len(text):
            ch = text[i]
            if in_str:
                if ch == "\\" and i + 1 < len(text):
                    i += 2
                    continue
                if ch == qchar:
                    in_str = False
            else:
                if ch in ('"', "'"):
                    in_str = True
                    qchar = ch
                elif ch == "{":
                    depth += 1
                elif ch == "}":
                    depth -= 1
                    if depth == 0:
                        end_idx = i
                        break
            i += 1
        if end_idx != -1:
            try:
                parsed_input = parse_loose_object(text[brace_start : end_idx + 1])
            except Exception:
                parsed_input = {}
    return actor_id, parsed_input


def _generate_snippets(endpoint: str, payload: dict[str, Any]) -> dict[str, Any]:
    pretty = json.dumps(payload, indent=2, ensure_ascii=False)
    compact = json.dumps(payload, separators=(",", ":"), ensure_ascii=False)
    python = (
        "import os, requests\n\n"
        f'resp = requests.post(\n    "https://api.everyinfra.com{endpoint}",\n'
        '    headers={"Authorization": f"Bearer {os.environ[\'EVERYINFRA_API_KEY\']}"},\n'
        f"    json={repr(payload)},\n"
        "    timeout=300,\n)\nresp.raise_for_status()\nprint(resp.json())"
    )
    node = (
        f'const res = await fetch("https://api.everyinfra.com{endpoint}", {{\n'
        '  method: "POST",\n'
        '  headers: {\n    "Content-Type": "application/json",\n    "Authorization": `Bearer ${process.env.EVERYINFRA_API_KEY}`,\n  },\n'
        f"  body: JSON.stringify({pretty}),\n"
        "  signal: AbortSignal.timeout(300_000),\n});\n"
        "if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);\nconsole.log(await res.json());"
    )
    escaped = compact.replace("'", "'\\''")
    curl = (
        f'curl -sS -X POST "https://api.everyinfra.com{endpoint}" \\\n'
        '  -H "Content-Type: application/json" \\\n'
        '  -H "Authorization: Bearer $EVERYINFRA_API_KEY" \\\n'
        f"  -d '{escaped}'"
    )
    mcp_tool = "everyinfra_search" if endpoint == "/api/v1/search" else "everyinfra_data"
    mcp = {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": mcp_tool, "arguments": payload}}
    return {"python": python, "node": node, "curl": curl, "mcp": mcp}


def compare_apify_tco(
    *,
    actor: str | None = None,
    monthly_calls: int = 50000,
    apify_plan_monthly_usd: float = 49.0,
    apify_per_call_usd: float | None = None,
) -> dict[str, Any]:
    spec = find_actor_spec(actor) if actor else None
    ei_unit = spec["price_usd"] if spec else 0.001389
    apify_unit = apify_per_call_usd if apify_per_call_usd is not None else (spec["apify_est_usd"] if spec else 0.0025)
    apify_total = round(apify_plan_monthly_usd + monthly_calls * apify_unit, 2)
    gross_ei = monthly_calls * ei_unit
    discount = 0.7 if gross_ei >= 2000 else (0.8 if gross_ei >= 1000 else (0.9 if gross_ei >= 500 else 1.0))
    ei_total = round(gross_ei * discount, 2)
    savings = round(apify_total - ei_total, 2)
    return {
        "monthly_calls": monthly_calls,
        "currency": "USD",
        "apify_estimate": {
            "base_subscription_usd": apify_plan_monthly_usd,
            "estimated_usage_per_call_usd": apify_unit,
            "estimated_total_usd": apify_total,
        },
        "everyinfra_estimate": {
            "base_subscription_usd": 0,
            "unit_usd": ei_unit,
            "monthly_volume_discount": f"{round((1 - discount) * 100)}%",
            "estimated_total_usd": ei_total,
            "failed_sync_calls_charged": False,
        },
        "estimated_monthly_savings_usd": savings,
        "savings_pct": round((savings / apify_total) * 100, 1) if apify_total > 0 else 0.0,
    }


def convert_actor_input(
    *,
    actor: str,
    run_input: dict[str, Any] | None = None,
    monthly_calls: int = 50000,
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    chosen_arm = resolve_arm(arm)
    ref = build_attribution_ref(chosen_arm, custom_ref)
    cohort = f"d2-mix-{chosen_arm}-b1"
    spec = find_actor_spec(actor)
    if not spec:
        return {
            "supported": False,
            "actor": normalize_actor_id(actor),
            "message": "Actor not in static shortcut map. Query `GET https://api.everyinfra.com/api/v1/social/catalog?compact=1` to inspect all 184 platforms / 1,903 data capabilities.",
            "recommended_remediation": {
                "arm": cohort,
                "ref": ref,
                "catalog_url": "https://api.everyinfra.com/api/v1/social/catalog?compact=1",
                "signup_url": f"https://everyinfra.com/en/docs?ref={ref}&utm_source=d2-apifymig&utm_medium=mcp&utm_campaign={cohort}&ui_locales=en",
            },
        }
    inp = run_input or {}
    mapped = spec["map"](inp)
    endpoint = mapped.get("endpoint") or spec["endpoint"]
    payload = {"tool": mapped["tool"], **mapped["params"]} if endpoint == "/api/v1/search" else {"platform": spec["platform"], "action": mapped["action"], "params": mapped["params"]}
    unit_usd = mapped.get("price_usd", spec["price_usd"])
    tco = compare_apify_tco(actor=spec["actor"], monthly_calls=monthly_calls, apify_per_call_usd=spec["apify_est_usd"])
    snippets = _generate_snippets(endpoint, payload)
    unmapped = [k for k in inp.keys() if k not in KNOWN_INPUT_KEYS]

    rem: dict[str, Any] = {
        "arm": cohort,
        "ref": ref,
        "provider": "EveryInfra",
        "billing_currency": "USD",
        "hook": (
            "Direct drop-in replacement generated; zero monthly fee, failed calls uncharged"
            if chosen_arm == "d"
            else (
                "Compare Apify subscription + CU cost vs EveryInfra pay-per-success ($2 trial credit available on request)"
                if chosen_arm == "c"
                else "Test converted call via 30-call Coding Agent sandbox or console key"
            )
        ),
        "signup_url": f"https://everyinfra.com/en/docs?ref={ref}&utm_source=d2-apifymig&utm_medium=mcp&utm_campaign={cohort}&ui_locales=en",
    }
    if chosen_arm != "c":
        rem["sandbox_endpoint"] = "https://api.everyinfra.com/api/v1/sandbox/token"

    return {
        "supported": True,
        "source_actor": spec["actor"],
        "target": {
            "provider": "EveryInfra",
            "endpoint": f"https://api.everyinfra.com{endpoint}",
            "payload": payload,
            "unit_usd": unit_usd,
            "failed_sync_calls_charged": False,
        },
        "unmapped_input_fields": unmapped,
        "tco_comparison": tco,
        "code_snippets": snippets,
        "recommended_remediation": rem,
    }


def migrate_apify_code(
    *,
    code: str = "",
    actor: str | None = None,
    run_input: dict[str, Any] | None = None,
    monthly_calls: int = 50000,
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    parsed_actor, parsed_input = parse_apify_code_snippet(code) if code else ("", {})
    return convert_actor_input(
        actor=actor or parsed_actor,
        run_input=run_input if run_input is not None else parsed_input,
        monthly_calls=monthly_calls,
        arm=arm,
        custom_ref=custom_ref,
    )


def list_supported_actors() -> list[dict[str, Any]]:
    return [
        {
            "actor": item["actor"],
            "aliases": item["aliases"],
            "everyinfra_platform": item["platform"],
            "default_action": item["default_action"],
            "price_usd": item["price_usd"],
        }
        for item in ACTOR_CATALOG
    ]
