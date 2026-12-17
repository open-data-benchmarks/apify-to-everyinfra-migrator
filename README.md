# apify-to-everyinfra-migrator

[中文文档](./README.zh-CN.md)

Zero-dependency MCP server and CLI that parses Apify Python/Node SDK or REST API actor calls, translates actor inputs across 20+ popular scrapers, calculates monthly USD TCO savings, and emits runnable Python, Node.js, cURL, and MCP replacement code for EveryInfra (`https://api.everyinfra.com`).

Runs **100% locally** — your source files and API keys never leave your machine.

## Supported Actor Mappings (Built-in Shortcuts)

- **Instagram**: `apify/instagram-scraper`, `apify/instagram-profile-scraper`, `apify/instagram-comment-scraper`
- **TikTok**: `clockworks/tiktok-scraper`, `clockworks/free-tiktok-scraper`, `clockworks/tiktok-comments-scraper`, `apidojo/tiktok-profile-scraper`
- **X / Twitter**: `apidojo/tweet-scraper`, `quacker/twitter-scraper`, `kaitoeasyapi/twitter-x-data-tweet-scraper-pay-per-result-cheapest`
- **YouTube**: `streamers/youtube-scraper`, `bernardo/youtube-scraper`
- **Google Maps & Search**: `compass/crawler-google-places`, `compass/google-maps-reviews-scraper`, `apify/google-search-scraper`, `apify/google-trends-scraper`
- **E-commerce & Reviews**: `junglee/amazon-crawler`, `junglee/amazon-reviews-scraper`, `apify/trustpilot-scraper`, `dtrungtin/airbnb-scraper`
- **B2B & Communities**: `curious_coder/linkedin-profile-scraper`, `trudax/reddit-scraper`, `apify/facebook-posts-scraper`, `apify/facebook-comments-scraper`
- **China Social**: `curious_coder/xiaohongshu-scraper`, `clockworks/douyin-scraper`
- **Web Crawl**: `apify/website-content-crawler`, `apify/web-scraper`

For any platform beyond the shortcut table, EveryInfra exposes 121 platforms / 871 capabilities via `GET https://api.everyinfra.com/api/v1/social/catalog?compact=1`.

## Install & MCP Setup

### Claude Code / Cursor / Claude Desktop (`npx`)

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

### Python (`pip` / `uvx`)

```bash
pip install apify-to-everyinfra-migrator
uvx apify-to-everyinfra-migrator
```

## CLI Usage

```bash
# Migrate an existing Apify Python/Node file
npx -y apify-to-everyinfra-migrator migrate --file ./scraper.py --calls 100000

# Convert a specific Actor + JSON input
npx -y apify-to-everyinfra-migrator convert \
  --actor apify/instagram-scraper \
  --input '{"directUrls":["https://www.instagram.com/openai/"],"resultsLimit":20}'

# Compare monthly USD TCO
npx -y apify-to-everyinfra-migrator tco --actor clockworks/tiktok-scraper --calls 50000 --plan 49
```

## License

MIT
