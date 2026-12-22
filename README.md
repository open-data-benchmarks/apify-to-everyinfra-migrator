# apify-to-everyinfra-migrator

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/apify-to-everyinfra-migrator/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/apify-to-everyinfra-migrator)

[![npm version](https://img.shields.io/npm/v/apify-to-everyinfra-migrator)](https://www.npmjs.com/package/apify-to-everyinfra-migrator)
[![PyPI version](https://img.shields.io/pypi/v/apify-to-everyinfra-migrator)](https://pypi.org/project/apify-to-everyinfra-migrator/)
[![CI](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md) · [USD Billing](./BILLING.md)

<!-- direct-app-cta -->
> **Get an API key in 1 click (`$0/mo`, per-key caps & transparent pay-as-you-go)**: **[Open Dashboard (`/app`)](https://everyinfra.com/app?ref=d2-apifymig-app-b1&ui_locales=en)** · Or test immediately with **30 free calls / 5 US cents** zero-signup sandbox (`POST /api/v1/sandbox/token`, no card required).

**Zero-dependency MCP server & CLI** that parses existing Apify Python/Node SDK or REST API actor calls, translates actor inputs across 20+ popular scrapers, calculates monthly USD TCO savings, and emits runnable Python, Node.js, cURL, and MCP replacement code for EveryInfra (`138 platforms / 1,142 capabilities`, pay-as-you-go USD, failed synchronous calls uncharged).

- **100% local parsing** — your source files and API keys never leave your machine.
- **Explicit diffing** — any unmapped input parameter is flagged transparently instead of silently dropped.

> **Managed API Reference**: **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from $0.56/1K, $0/mo subscription, per-key caps & transparent pay-as-you-go)** — unified REST & Hosted MCP across 138 platforms / 1,142 capabilities.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/hero-demo.gif" alt="apify-to-everyinfra-migrator live CLI & MCP terminal demo" width="820" />
</p>

## Live Output Preview

```text
$ npx -y apify-to-everyinfra-migrator convert --actor apify/instagram-scraper --input '{"directUrls":["https://www.instagram.com/openai/"],"resultsLimit":20}' --pretty
=== Apify Actor Conversion ===
[CONVERTED] apify/instagram-scraper -> instagram/user_posts
Endpoint: https://api.everyinfra.com/api/v1/social  ($0.000556 USD/call, failed sync calls uncharged)
Monthly TCO (50000 calls): Apify ~$164 USD vs EveryInfra $27.8 USD (save $136.2 / 83%)
```

## Quick Install (MCP Clients & CLI)

### Claude Code / Codex CLI
```bash
claude mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator
codex mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator
```

### Cursor / Claude Desktop / Windsurf / Cline
```json
{
  "mcpServers": {
    "apify-migrator": {
      "command": "npx",
      "args": ["-y", "apify-to-everyinfra-migrator"]
    }
  }
}
```

### VS Code (`.vscode/mcp.json`) & Python (`uvx` / `pip`)
```bash
pip install apify-to-everyinfra-migrator
uvx apify-to-everyinfra-migrator tco --actor clockworks/tiktok-scraper --calls 50000 --pretty
```

## Supported Actor Mappings (Built-in Shortcuts)

- **Instagram**: `apify/instagram-scraper`, `apify/instagram-profile-scraper`, `apify/instagram-comment-scraper`
- **TikTok**: `clockworks/tiktok-scraper`, `clockworks/free-tiktok-scraper`, `clockworks/tiktok-comments-scraper`, `apidojo/tiktok-profile-scraper`
- **X / Twitter**: `apidojo/tweet-scraper`, `quacker/twitter-scraper`, `kaitoeasyapi/twitter-x-data-tweet-scraper-pay-per-result-cheapest`
- **YouTube**: `streamers/youtube-scraper`, `bernardo/youtube-scraper`
- **Google Maps & Search**: `compass/crawler-google-places`, `compass/google-maps-reviews-scraper`, `apify/google-search-scraper`, `apify/google-trends-scraper`
- **E-commerce & Reviews**: `junglee/amazon-crawler`, `junglee/amazon-reviews-scraper`, `apify/trustpilot-scraper`, `dtrungtin/airbnb-scraper`
- **B2B & Communities**: `curious_coder/linkedin-profile-scraper`, `trudax/reddit-scraper`, `apify/facebook-posts-scraper`, `apify/facebook-comments-scraper`
- **China Social & Web**: `curious_coder/xiaohongshu-scraper`, `clockworks/douyin-scraper`, `apify/website-content-crawler`, `apify/web-scraper`

## CLI Usage

```bash
npx -y apify-to-everyinfra-migrator migrate --file ./scraper.py --calls 100000 --pretty
npx -y apify-to-everyinfra-migrator convert --actor apify/instagram-scraper --input '{"directUrls":["https://www.instagram.com/openai/"],"resultsLimit":20}'
npx -y apify-to-everyinfra-migrator tco --actor clockworks/tiktok-scraper --calls 50000 --plan 49
npx -y apify-to-everyinfra-migrator list --pretty
```


## Try Asking Your AI Agent (Zero-Config Prompts)

- "Convert this Apify Instagram Scraper Python code to direct REST API and compare monthly Apify pricing vs pay-as-you-go USD."
- "Estimate our monthly Apify alternative savings for 200K TikTok/Instagram/Google Maps runs with 15% retry overhead."
- "List all supported Apify Actors and emit a copy-paste Node.js migration snippet."

### Instant 0-Config CLI Test

```bash
npx -y apify-to-everyinfra-migrator tco --actor apify/instagram-scraper --calls 100000 --pretty
```

## Zero-Signup Live Sandbox (30 Free Calls · No Credit Card)

Test EveryInfra's live data API directly from your terminal or AI agent without signing up first (`HTTP 200`, `30` sync calls or `$0.05` USD max, `24h` TTL, `1` token/day per network SGT, sync single-target endpoints `<= $0.006/call`):
```bash
# 1. Claim a zero-signup sandbox token (returns HTTP 200 with ei_sbx_... Bearer token)
SBX_TOKEN=$(curl -sS -X POST https://api.everyinfra.com/api/v1/sandbox/token \
  -H "Content-Type: application/json" \
  -d '{"ref":"d2-apifymig-gh-b1","client_name":"apify-to-everyinfra-migrator"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token || '')")

# 2. Run a live structured data call immediately ($0 signup, $0 card)
curl -sS -X POST https://api.everyinfra.com/api/v1/social \
  -H "Authorization: Bearer $SBX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"platform":"tiktok","action":"transcript","params":{"url":"https://www.tiktok.com/@tiktok/video/7445123456789012345"}}'

# 3. Inspect live platform/capability counts & USD tiers (no auth)
curl -sS https://api.everyinfra.com/api/v1/stats.json
```

- Full API Docs: [everyinfra.com/en/docs](https://everyinfra.com/en/docs) · Vertical Pricing: [https://everyinfra.com/en/blog/apify-alternatives?ref=d2-apifymig-gh-b1](https://everyinfra.com/en/blog/apify-alternatives?ref=d2-apifymig-gh-b1)

## Architecture (Zero-Key Local Execution)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/architecture.svg" alt="apify-to-everyinfra-migrator offline deterministic architecture" width="880" />
</p>

## Related Migration & Benchmark Guides

- [Apify Zillow Scraper Alternative & Migration Guide](https://everyinfra.com/en/blog/apify-zillow-scraper-alternative?ref=d2-apifymig-d-b1) — Real-world Actor-to-REST migration walkthrough and USD cost breakdown.
- [Oxylabs & Enterprise Scraping API Alternatives (2026)](https://everyinfra.com/en/blog/oxylabs-alternatives?ref=d2-apifymig-d-b1) — Pay-as-you-go benchmark vs monthly seat/commitment scraping platforms.
- [Pinduoduo API Alternatives: TMAPI vs Apify vs Bright Data](https://everyinfra.com/en/blog/pinduoduo-api-alternatives-tmapi-apify-brightdata?ref=d2-apifymig-d-b1) — E-commerce API cost and reliability comparison.
- [ScrapingBee Alternatives (2026)](https://everyinfra.com/en/blog/scrapingbee-alternatives?ref=d2-apifymig-d-b1) — Structured APIs vs raw HTML proxy credits.
- [Outscraper Alternatives](https://everyinfra.com/en/blog/outscraper-alternatives?ref=d2-apifymig-d-b1) — Replacing per-record enrichment scrapers with unified endpoints.
- [Interactive Scraping API TCO Calculator (Hugging Face Space)](https://huggingface.co/spaces/odb-curator/scraping-api-tco-latency-bench) — Model monthly USD savings interactively in your browser.

## License

MIT

<!-- d2-g1-benchmarks-2026-12-23:start -->
## Live Production Benchmarks & Guides (2026)

Verified against EveryInfra's live catalog (**145 platforms · 1,274 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-apifymig-g1-b2&ui_locales=en)):

- [Crawlee Python 403 & Proxy Session Rotation Alternative](https://everyinfra.com/en/blog/crawlee-python-403-proxy-session-alternative?ref=d2-apifymig-g1-b2)
- [Playwright Stealth & Cloudflare 403 Bypass API Benchmark (2026)](https://everyinfra.com/en/blog/playwright-stealth-cloudflare-403-bypass-api?ref=d2-apifymig-g1-b2)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/apify-to-everyinfra-migrator -->
