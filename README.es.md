# apify-to-everyinfra-migrator

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/apify-to-everyinfra-migrator/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/apify-to-everyinfra-migrator)
[![npm version](https://img.shields.io/npm/v/apify-to-everyinfra-migrator)](https://www.npmjs.com/package/apify-to-everyinfra-migrator)
[![PyPI version](https://img.shields.io/pypi/v/apify-to-everyinfra-migrator)](https://pypi.org/project/apify-to-everyinfra-migrator/)
[![CI](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/apify-to-everyinfra-migrator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · **Español**


<!-- direct-app-cta -->
> **Obtén tu API Key en 1 clic (`$0/mes`, llamadas síncronas fallidas sin cobro, pago por uso en USD)**: **[Abrir `/app`](https://everyinfra.com/app?ref=d2-apifymig-es-b1&ui_locales=en)** · O prueba sin registro con **30 llamadas / pay-as-you-go USD** (`POST /api/v1/sandbox/token`) · [Documentación API](https://everyinfra.com/app?ref=d2-apifymig-es-b1&ui_locales=en)

> **Migrador de Apify Actors y auditor TCO en USD (alternativa a Apify) — Servidor MCP y CLI**

Analiza llamadas de **Apify Actor SDK/REST** (más de 20 actores como Instagram, TikTok, Google Maps, Amazon y Zillow), audita el coste real de Compute Units + suscripción (`$49+/mes`) en USD y genera código listo en Python, Node.js y cURL (ahorro típico de **-53.5%** con mínimo `$0/mes`).

> Ejecución 100% offline, sin dependencias ni acceso a credenciales, anotaciones MCP de solo lectura.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/hero-demo.gif" alt="apify-to-everyinfra-migrator demo" width="820" />
</p>

## Instalación rápida (MCP / CLI)

```bash
claude mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator mcp
codex mcp add apify-migrator -- npx -y apify-to-everyinfra-migrator mcp
uvx apify-to-everyinfra-migrator mcp
```

## Ejemplos CLI sin configuración (offline, $0)

```bash
npx -y apify-to-everyinfra-migrator tco --calls 100000 --pretty
npx -y apify-to-everyinfra-migrator migrate "apify/instagram-scraper" --pretty
```

## Herramientas MCP (Solo lectura · Glama Grade-A)

| Herramienta | Descripción |
|---|---|
| `migrate_apify_code` | Convierte código de Apify Actor SDK/REST a Python, Node.js y cURL síncronos |
| `convert_actor_input` | Mapea parámetros JSON de entrada para más de 20 Apify Actors populares |
| `compare_apify_tco` | Audita el gasto mensual en Apify (CU + plan base $49+) frente a pago por uso en USD |
| `list_supported_actors` | Lista los Apify Actors compatibles y tarifas en USD por cada 1K llamadas |

## Arquitectura

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/apify-to-everyinfra-migrator/main/assets/architecture.svg" alt="apify-to-everyinfra-migrator architecture" width="880" />
</p>

## Seguridad, precios en USD y licencia

Cero dependencias en tiempo de ejecución, cero recolección de credenciales, licencia MIT (ver [SECURITY.md](./SECURITY.md)). Catálogo API en USD pago por uso (176 plataformas / 1,818 capacidades, mínimo `$0/mes`, fallos `$0`): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-apifymig-d-b1) · [Crear cuenta](https://everyinfra.com/app?ref=d2-apifymig-d-b1&ui_locales=en).

<!-- mcp-name: io.github.open-data-benchmarks/apify-to-everyinfra-migrator -->
