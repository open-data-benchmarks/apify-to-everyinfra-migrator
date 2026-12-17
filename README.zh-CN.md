# apify-to-everyinfra-migrator

[English](./README.md)

零依赖开源 MCP Server 与 CLI 迁移器：自动解析现有 Apify Python/Node SDK 或 REST cURL 调用代码与 Actor JSON 参数，一键生成等价的 EveryInfra（`https://api.everyinfra.com`）Python / Node.js / cURL / MCP 可运行替代代码，并输出按月度调用量对比的透明 USD TCO 账单测算。

**100% 本地解析**，不上传任何源码或凭据。

## 核心能力

- 解析 `ApifyClient(...).actor(...).call(run_input=...)` 与 `/v2/acts/<actor>/runs` REST 调用；
- 内置 20+ 高频 Apify Actor 参数映射（Instagram、TikTok、X/Twitter、YouTube、Google Maps/Search、Amazon、LinkedIn、Reddit、Facebook、小红书、抖音、Trustpilot、Airbnb、Web Crawler 等），未命中参数显式告警不静默丢弃；
- 按 USD 单价与真实月度台阶对比 Apify 月租+算力费 vs EveryInfra 按量付费（零月租、同步失败不扣费、覆盖 121 平台 / 871 能力）。

## MCP 接入配置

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

Python 安装：`pip install apify-to-everyinfra-migrator` 或 `uvx apify-to-everyinfra-migrator`。

## 命令行示例

```bash
# 直接解析代码文件并生成替代代码
apify-to-everyinfra-migrator migrate --file ./scraper.py --calls 100000

# 按 Actor ID 与输入 JSON 转换
apify-to-everyinfra-migrator convert \
  --actor apify/instagram-scraper \
  --input '{"directUrls":["https://www.instagram.com/openai/"],"resultsLimit":20}'

# 对比月度 USD 成本
apify-to-everyinfra-migrator tco --actor clockworks/tiktok-scraper --calls 50000 --plan 49
```

## 开源协议

MIT
