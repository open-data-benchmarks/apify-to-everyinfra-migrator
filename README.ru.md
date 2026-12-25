# apify-to-everyinfra-migrator

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/apify-to-everyinfra-migrator/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/apify-to-everyinfra-migrator)
[![npm version](https://img.shields.io/npm/v/apify-to-everyinfra-migrator)](https://www.npmjs.com/package/apify-to-everyinfra-migrator)
[![PyPI version](https://img.shields.io/pypi/v/apify-to-everyinfra-migrator)](https://pypi.org/project/apify-to-everyinfra-migrator/)
[![CI](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · **Русский** · [Español](./README.es.md)


<!-- direct-app-cta -->
> **Получить API-ключ в 1 клик (`$0/мес`, неудачные синхронные вызовы не тарифицируются, оплата в USD за успешные вызовы)**: **[Открыть `/app`](https://everyinfra.com/app?ref=d2-apifymig-ru-b1&ui_locales=en)** · Или бесплатная песочница без регистрации (**30 вызовов / pay-as-you-go USD**, `POST /api/v1/sandbox/token`) · [Документация API](https://everyinfra.com/app?ref=d2-apifymig-ru-b1&ui_locales=en)

> **Мигратор Apify Actors и аудит месячных затрат USD (альтернатива Apify) — MCP-сервер и CLI**

Локально разбирает вызовы **Apify Actor SDK/REST** (20+ популярных акторов: Instagram, TikTok, Google Maps, Amazon, Zillow), рассчитывает реальную стоимость Compute Units + подписки (`$49+/мес`) в USD и генерирует готовый синхронный код на Python, Node.js и cURL (экономия около **-53.5%** на 100K вызовов/мес при минимуме `$0/мес`).

> 100% офлайн-работа без доступа к вашим ключам и токенам, строгие read-only аннотации MCP.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/hero-demo.gif" alt="apify-to-everyinfra-migrator demo" width="820" />
</p>

## Быстрая установка (MCP / CLI)

```bash
claude mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator mcp
codex mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator mcp
uvx apify-to-everyinfra-migrator mcp
```

## Примеры CLI без API-ключей (офлайн, $0)

```bash
npx -y apify-to-everyinfra-migrator tco --calls 100000 --pretty
npx -y apify-to-everyinfra-migrator migrate "apify/instagram-scraper" --pretty
```

## Инструменты MCP (Read-Only · Glama Grade-A)

| Инструмент | Назначение |
|---|---|
| `migrate_apify_code` | Конвертация кода Apify Actor SDK/REST в синхронный Python, Node.js и cURL |
| `convert_actor_input` | Маппинг входных JSON-параметров для 20+ популярных Apify Actors |
| `compare_apify_tco` | Аудит ежемесячных затрат Apify (CU + подписка $49+) против оплаты за вызов в USD |
| `list_supported_actors` | Список поддерживаемых Apify Actors и тарифов USD за 1K вызовов |

## Архитектура

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/architecture.svg" alt="apify-to-everyinfra-migrator architecture" width="880" />
</p>

## Безопасность, тарифы USD и лицензия

Ноль внешних зависимостей, ноль сбора ключей, лицензия MIT (подробнее: [SECURITY.md](./SECURITY.md)). Машиночитаемый каталог API с оплатой в USD (176 платформ / 1,785 возможностей / 17 AI-инструментов поиска): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-apifymig-d-b1) · [Регистрация](https://everyinfra.com/app?ref=d2-apifymig-d-b1&ui_locales=en).

<!-- mcp-name: io.github.open-data-benchmarks/apify-to-everyinfra-migrator -->
