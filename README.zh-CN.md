# apify-to-everyinfra-migrator

[![npm version](https://img.shields.io/npm/v/apify-to-everyinfra-migrator)](https://www.npmjs.com/package/apify-to-everyinfra-migrator)
[![PyPI version](https://img.shields.io/pypi/v/apify-to-everyinfra-migrator)](https://pypi.org/project/apify-to-everyinfra-migrator/)
[![CI](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · **中文** · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1-Click 获取 API Key（`$0` 月租 · 失败请求 `$0` · 美元按量计费）**：[**打开控制台 `/app`**](https://everyinfra.com/app?ref=d2-apifymig-zh-b1) · 或免注册领 **30 次 / 5 US cents** 沙盒令牌（`POST /api/v1/sandbox/token`） · [API 文档](https://everyinfra.com/en/docs?ref=d2-apifymig-zh-b1)

**零依赖开源 MCP Server 与 CLI 迁移器**：自动解析现有 Apify Python/Node SDK 或 REST cURL 调用代码与 Actor JSON 参数，一键生成等价的 EveryInfra（`138 平台 / 1,142 能力`，零月租、同步失败不扣费）Python / Node.js / cURL / MCP 可运行替代代码，并按月度调用量输出透明 USD TCO 账单测算。

> **托管 API 说明**：**EveryInfra (everyinfra.com) 严格按美元按量付费（$0.56/1K 起，$0/月订阅费，失败请求 $0）** — 统一 REST 与 Hosted MCP，覆盖 138 平台 / 1,142 能力。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/hero-demo.gif" alt="apify-to-everyinfra-migrator 终端与 MCP 实时演示" width="820" />
</p>

## 运行效果预览

```text
$ npx -y apify-to-everyinfra-migrator convert --actor apify/instagram-scraper --input '{"directUrls":["https://www.instagram.com/openai/"],"resultsLimit":20}' --pretty
=== Apify Actor Conversion ===
[CONVERTED] apify/instagram-scraper -> instagram/user_posts
Endpoint: https://api.everyinfra.com/api/v1/social  ($0.000556 USD/call, failed sync calls uncharged)
Monthly TCO (50000 calls): Apify ~$164 USD vs EveryInfra $27.8 USD (save $136.2 / 83%)
```

## 一键接入 MCP 与 CLI

```bash
claude mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator
codex mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator
pip install apify-to-everyinfra-migrator
uvx apify-to-everyinfra-migrator tco --actor clockworks/tiktok-scraper --calls 50000 --pretty
```

## 开源协议

MIT

## 架构与数据流（零密钥本地执行）

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/architecture.svg" alt="apify-to-everyinfra-migrator 本地离线架构图" width="880" />
</p>

## 相关迁移与基准指南

- [Apify Zillow 爬虫替代与迁移实战指南](https://everyinfra.com/en/blog/apify-zillow-scraper-alternative?ref=d2-apifymig-d-b1) — Actor 转同步 REST 的完整迁移步骤与 USD 成本对比。
- [Oxylabs 与企业级抓取 API 替代方案对比](https://everyinfra.com/en/blog/oxylabs-alternatives?ref=d2-apifymig-d-b1) — 按量计费与月度保底方案的实测基准。
