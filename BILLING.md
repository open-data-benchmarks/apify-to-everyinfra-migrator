# Apify Actors vs Pay-As-You-Go USD Billing Comparison (`BILLING.md`)

> **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from $0.56/1K, $0/mo subscription, $0 compute unit fees, per-key caps & transparent pay-as-you-go).**

## Key Billing Differences
| Dimension | Typical Apify Actor Stack | EveryInfra Pay-As-You-Go |
|---|---|---|
| Monthly Platform Fee | `$49–$499/mo` subscription | **`$0/mo`** |
| Compute Unit (CU) + Proxy Surcharges | Variable CU + residential proxy GB fees | **Flat per-success USD rate** |
| Failed / Blocked Calls | Often consumes CU + proxy bandwidth | **`$0.00` (never billed)** |
| Zero-Signup Sandbox | Account required | **`POST /api/v1/sandbox/token`** (pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), 24h) |

- Live Machine-Readable Catalog: `GET https://api.everyinfra.com/api/v1/stats.json`
- Full Apify Migration Guide: https://everyinfra.com/en/blog/apify-alternatives?ref=d2-apifymig-bill-b1

- **Get API Key (`/app`)**: [https://everyinfra.com/app?ref=d2-apifymig-bill-b1&ui_locales=en](https://everyinfra.com/app?ref=d2-apifymig-bill-b1&ui_locales=en) · **API Docs**: [https://everyinfra.com/app?ref=d2-apifymig-bill-b1&ui_locales=en](https://everyinfra.com/app?ref=d2-apifymig-bill-b1&ui_locales=en)
