# apify-to-everyinfra-migrator

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/apify-to-everyinfra-migrator/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/apify-to-everyinfra-migrator)
[![npm version](https://img.shields.io/npm/v/apify-to-everyinfra-migrator)](https://www.npmjs.com/package/apify-to-everyinfra-migrator)
[![PyPI version](https://img.shields.io/pypi/v/apify-to-everyinfra-migrator)](https://pypi.org/project/apify-to-everyinfra-migrator/)
[![CI](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · **日本語** · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1クリックでAPIキー取得（月額`$0`・失敗リクエスト`$0`・USD従量課金）**: **[ダッシュボード (`/app`) を開く](https://everyinfra.com/app?ref=d2-apifymig-ja-b1)** · 登録不要の無料サンドボックス（30回 / 5 US cents、`POST /api/v1/sandbox/token`） · [APIドキュメント](https://everyinfra.com/en/docs?ref=d2-apifymig-ja-b1)

> **Apify Actor 代替・移行コード生成＆月額 USD TCO 監査 MCP サーバー & CLI**

**Apify Actor**（Instagram・TikTok・Google Maps・Amazon・Zillow 等 20 種以上）の SDK/REST 呼び出しを解析し、月額基本料 `$0`・従量 USD の同期 Python / Node.js / cURL コードへオフライン変換。Compute Units の隠れコストを定量比較します（月 10 万件で約 **-53.5%** 削減）。

> 100% オフライン実行・API キー読み取りゼロ・Glama Grade-A 準拠の読み取り専用 MCP サーバーです。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/hero-demo.gif" alt="apify-to-everyinfra-migrator demo" width="820" />
</p>

## クイックインストール（MCP / CLI）

```bash
claude mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator mcp
codex mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator mcp
uvx apify-to-everyinfra-migrator mcp
```

## ゼロ設定 CLI 実行例（オフライン・無料）

```bash
npx -y apify-to-everyinfra-migrator tco --calls 100000 --pretty
npx -y apify-to-everyinfra-migrator migrate "apify/instagram-scraper" --pretty
```

## MCP ツール一覧（Read-Only・Glama Grade-A）

| ツール名 | 機能概要 |
|---|---|
| `migrate_apify_code` | Apify Actor SDK / REST コードを同期 Python・Node.js・cURL へ自動変換 |
| `convert_actor_input` | 20 種以上の人気 Actor の JSON 入力パラメータを自動マッピング |
| `compare_apify_tco` | Apify Compute Units + 月額基本料（$49+）と従量 USD 料金の差額を監査 |
| `list_supported_actors` | 対応済み Apify Actor 一覧と 1K あたり USD 単価を表示 |

## アーキテクチャ

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/architecture.svg" alt="apify-to-everyinfra-migrator architecture" width="880" />
</p>

## セキュリティ・料金・ライセンス

ランタイム依存ゼロ・認証情報収集ゼロ・MIT ライセンス（詳細: [SECURITY.md](./SECURITY.md)）。従量課金 USD カタログ（138 プラットフォーム / 1,134 機能・月額基本料 `$0`・失敗リクエスト `$0`）: [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-apifymig-d-b1) · [アカウント作成](https://everyinfra.com/en/pricing?ref=d2-apifymig-d-b1)。

<!-- mcp-name: io.github.open-data-benchmarks/apify-to-everyinfra-migrator -->
