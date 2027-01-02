/**
 * Pure Apify Actor SDK/REST parser, EveryInfra translator, and TCO comparator.
 * Runs 100% locally; never executes arbitrary user code or transmits secrets.
 */

export const SUPPORTED_ARMS = new Set(["a", "b", "c", "d"]);
const REF_PATTERN = /^[a-z0-9-]{3,32}$/;

export const ACTOR_CATALOG = [
  {
    actor: "apify/instagram-scraper",
    endpoint: "/api/v1/social",
    platform: "instagram",
    defaultAction: "user_posts",
    priceUsd: 0.000556,
    apifyEstPerCallUsd: 0.0023,
    mapInput(input) {
      const limit = input.resultsLimit ?? input.limit ?? 20;
      if (Array.isArray(input.directUrls) && input.directUrls.length > 0) {
        const first = String(input.directUrls[0]);
        if (first.includes("/p/") || first.includes("/reel/")) {
          return { action: "post", priceUsd: 0.000556, params: { urls: input.directUrls } };
        }
        return { action: "user_posts", priceUsd: 0.000556, params: { username: extractHandle(first), limit } };
      }
      if (Array.isArray(input.usernames) && input.usernames.length > 0) {
        return { action: "user_posts", priceUsd: 0.000556, params: { username: String(input.usernames[0]), limit } };
      }
      if (input.search) {
        return { action: "discover", priceUsd: 0.000556, params: { keyword: String(input.search), limit } };
      }
      return { action: "user_posts", priceUsd: 0.000556, params: { username: String(input.username || "instagram"), limit } };
    },
  },
  {
    actor: "apify/instagram-profile-scraper",
    endpoint: "/api/v1/social",
    platform: "instagram",
    defaultAction: "profiles_batch",
    priceUsd: 0.000556,
    apifyEstPerCallUsd: 0.0018,
    mapInput(input) {
      if (Array.isArray(input.usernames) && input.usernames.length > 1) {
        return { action: "profiles_batch", priceUsd: 0.000556, params: { usernames: input.usernames } };
      }
      const u = Array.isArray(input.usernames) ? input.usernames[0] : input.username || "instagram";
      return { action: "profile", priceUsd: 0.000556, params: { username: String(u) } };
    },
  },
  {
    actor: "apify/instagram-comment-scraper",
    endpoint: "/api/v1/social",
    platform: "instagram",
    defaultAction: "comments",
    priceUsd: 0.000792,
    apifyEstPerCallUsd: 0.0025,
    mapInput(input) {
      const url = Array.isArray(input.directUrls) ? input.directUrls[0] : input.url || "";
      return { action: "comments", priceUsd: 0.000792, params: { url: String(url) } };
    },
  },
  {
    actor: "clockworks/tiktok-scraper",
    aliases: ["clockworks/free-tiktok-scraper"],
    endpoint: "/api/v1/social",
    platform: "tiktok",
    defaultAction: "search",
    priceUsd: 0.000556,
    apifyEstPerCallUsd: 0.002,
    mapInput(input) {
      const limit = input.resultsPerPage ?? input.maxItems ?? 20;
      if (Array.isArray(input.postURLs) && input.postURLs.length > 0) {
        return { action: "video", priceUsd: 0.000556, params: { url: String(input.postURLs[0]) } };
      }
      if (Array.isArray(input.profiles) && input.profiles.length > 0) {
        return { action: "user_videos", priceUsd: 0.000556, params: { username: extractHandle(input.profiles[0]), limit } };
      }
      if (Array.isArray(input.hashtags) && input.hashtags.length > 0) {
        return { action: "hashtag", priceUsd: 0.000556, params: { hashtag: String(input.hashtags[0]).replace(/^#/, ""), limit } };
      }
      const kw = Array.isArray(input.searchQueries) ? input.searchQueries[0] : input.search || input.keyword || "ai";
      return { action: "search", priceUsd: 0.000556, params: { keyword: String(kw), limit } };
    },
  },
  {
    actor: "clockworks/tiktok-comments-scraper",
    endpoint: "/api/v1/social",
    platform: "tiktok",
    defaultAction: "comments",
    priceUsd: 0.000556,
    apifyEstPerCallUsd: 0.0022,
    mapInput(input) {
      const url = Array.isArray(input.postURLs) ? input.postURLs[0] : input.url || "";
      return { action: "comments", priceUsd: 0.000556, params: { url: String(url) } };
    },
  },
  {
    actor: "apidojo/tiktok-profile-scraper",
    endpoint: "/api/v1/social",
    platform: "tiktok",
    defaultAction: "profile",
    priceUsd: 0.000556,
    apifyEstPerCallUsd: 0.0014,
    mapInput(input) {
      const u = Array.isArray(input.usernames) ? input.usernames[0] : input.username || "";
      return { action: "profile", priceUsd: 0.000556, params: { username: extractHandle(u) } };
    },
  },
  {
    actor: "apidojo/tweet-scraper",
    aliases: ["quacker/twitter-scraper", "kaitoeasyapi/twitter-x-data-tweet-scraper-pay-per-result-cheapest"],
    endpoint: "/api/v1/social",
    platform: "twitter",
    defaultAction: "search",
    priceUsd: 0.000792,
    apifyEstPerCallUsd: 0.002,
    mapInput(input) {
      if (Array.isArray(input.startUrls) && input.startUrls.length > 0) {
        const first = String(typeof input.startUrls[0] === "object" ? input.startUrls[0].url : input.startUrls[0]);
        const statusMatch = first.match(/status\/(\d+)/);
        if (statusMatch) {
          return { action: "post", priceUsd: 0.000556, params: { id: statusMatch[1] } };
        }
        return { action: "user_posts", priceUsd: 0.000556, params: { username: extractHandle(first) } };
      }
      if (Array.isArray(input.twitterHandles) && input.twitterHandles.length > 0) {
        return { action: "user_posts", priceUsd: 0.000556, params: { username: String(input.twitterHandles[0]).replace(/^@/, "") } };
      }
      const kw = Array.isArray(input.searchTerms) ? input.searchTerms[0] : input.search || input.keyword || "";
      return { action: "search", priceUsd: 0.000792, params: { keyword: String(kw) } };
    },
  },
  {
    actor: "streamers/youtube-scraper",
    aliases: ["bernardo/youtube-scraper"],
    endpoint: "/api/v1/social",
    platform: "youtube",
    defaultAction: "search",
    priceUsd: 0.000778,
    apifyEstPerCallUsd: 0.0022,
    mapInput(input) {
      if (Array.isArray(input.startUrls) && input.startUrls.length > 0) {
        const u = String(typeof input.startUrls[0] === "object" ? input.startUrls[0].url : input.startUrls[0]);
        if (u.includes("watch?v=") || u.includes("youtu.be/")) {
          return { action: "video", priceUsd: 0.000556, params: { url: u } };
        }
        return { action: "user_posts", priceUsd: 0.000556, params: { url: u } };
      }
      const kw = Array.isArray(input.searchKeywords) ? input.searchKeywords[0] : input.searchKeyword || input.keyword || "";
      return { action: "search", priceUsd: 0.000778, params: { keyword: String(kw) } };
    },
  },
  {
    actor: "compass/crawler-google-places",
    endpoint: "/api/v1/social",
    platform: "google_maps_reviews",
    defaultAction: "search",
    priceUsd: 0.001389,
    apifyEstPerCallUsd: 0.004,
    mapInput(input) {
      if (Array.isArray(input.startUrls) && input.startUrls.length > 0) {
        const u = String(typeof input.startUrls[0] === "object" ? input.startUrls[0].url : input.startUrls[0]);
        return { action: "profile", priceUsd: 0.001389, params: { url: u } };
      }
      const kw = Array.isArray(input.searchStringsArray) ? input.searchStringsArray[0] : input.keyword || "";
      return { action: "search", priceUsd: 0.001389, params: { keyword: String(kw) } };
    },
  },
  {
    actor: "compass/google-maps-reviews-scraper",
    endpoint: "/api/v1/social",
    platform: "google_maps_reviews",
    defaultAction: "reviews",
    priceUsd: 0.001389,
    apifyEstPerCallUsd: 0.0035,
    mapInput(input) {
      const first = Array.isArray(input.startUrls) ? input.startUrls[0] : input.url || "";
      const u = String(typeof first === "object" ? first.url : first);
      return { action: "reviews", priceUsd: 0.001389, params: { url: u } };
    },
  },
  {
    actor: "apify/google-search-scraper",
    endpoint: "/api/v1/search",
    platform: "search_api",
    defaultAction: "web",
    priceUsd: 0.000694,
    apifyEstPerCallUsd: 0.003,
    mapInput(input) {
      const q = Array.isArray(input.queries) ? input.queries[0] : String(input.queries || input.q || "").split("\n")[0];
      return { endpoint: "/api/v1/search", tool: "web", priceUsd: 0.000694, params: { q: String(q).trim(), num: input.maxPagesPerQuery ? input.maxPagesPerQuery * 10 : 10 } };
    },
  },
  {
    actor: "junglee/amazon-crawler",
    endpoint: "/api/v1/social",
    platform: "amazon",
    defaultAction: "profile",
    priceUsd: 0.001389,
    apifyEstPerCallUsd: 0.003,
    mapInput(input) {
      if (Array.isArray(input.categoryOrProductUrls) && input.categoryOrProductUrls.length > 0) {
        const u = String(typeof input.categoryOrProductUrls[0] === "object" ? input.categoryOrProductUrls[0].url : input.categoryOrProductUrls[0]);
        return { action: "profile", priceUsd: 0.001389, params: { url: u } };
      }
      return { action: "search", priceUsd: 0.002236, params: { keyword: String(input.search || input.keyword || "") } };
    },
  },
  {
    actor: "junglee/amazon-reviews-scraper",
    endpoint: "/api/v1/social",
    platform: "amazon",
    defaultAction: "reviews",
    priceUsd: 0.001389,
    apifyEstPerCallUsd: 0.0025,
    mapInput(input) {
      const first = Array.isArray(input.productUrls) ? input.productUrls[0] : input.url || "";
      const u = String(typeof first === "object" ? first.url : first);
      return { action: "reviews", priceUsd: 0.001389, params: { url: u } };
    },
  },
  {
    actor: "curious_coder/linkedin-profile-scraper",
    aliases: ["anchor/linkedin-profile-enrichment"],
    endpoint: "/api/v1/social",
    platform: "linkedin",
    defaultAction: "person_profile",
    priceUsd: 0.000778,
    apifyEstPerCallUsd: 0.005,
    mapInput(input) {
      const first = Array.isArray(input.urls) ? input.urls[0] : input.username || input.url || "";
      return { action: "person_profile", priceUsd: 0.000778, params: { username: extractHandle(String(first)) } };
    },
  },
  {
    actor: "trudax/reddit-scraper",
    endpoint: "/api/v1/social",
    platform: "reddit",
    defaultAction: "search",
    priceUsd: 0.000792,
    apifyEstPerCallUsd: 0.002,
    mapInput(input) {
      if (Array.isArray(input.startUrls) && input.startUrls.length > 0) {
        const u = String(typeof input.startUrls[0] === "object" ? input.startUrls[0].url : input.startUrls[0]);
        return { action: "post_detail", priceUsd: 0.000556, params: { url: u } };
      }
      const kw = Array.isArray(input.searches) ? input.searches[0] : input.search || input.keyword || "";
      return { action: "search", priceUsd: 0.000792, params: { keyword: String(kw) } };
    },
  },
  {
    actor: "apify/facebook-posts-scraper",
    endpoint: "/api/v1/social",
    platform: "facebook",
    defaultAction: "user_posts",
    priceUsd: 0.002778,
    apifyEstPerCallUsd: 0.004,
    mapInput(input) {
      const first = Array.isArray(input.startUrls) ? input.startUrls[0] : input.url || "";
      const u = String(typeof first === "object" ? first.url : first);
      return { action: "user_posts", priceUsd: 0.002778, params: { url: u } };
    },
  },
  {
    actor: "apify/facebook-comments-scraper",
    endpoint: "/api/v1/social",
    platform: "facebook",
    defaultAction: "comments",
    priceUsd: 0.001389,
    apifyEstPerCallUsd: 0.0035,
    mapInput(input) {
      const first = Array.isArray(input.startUrls) ? input.startUrls[0] : input.url || "";
      const u = String(typeof first === "object" ? first.url : first);
      return { action: "comments", priceUsd: 0.001389, params: { url: u } };
    },
  },
  {
    actor: "curious_coder/xiaohongshu-scraper",
    aliases: ["easyapi/xiaohongshu-scraper"],
    endpoint: "/api/v1/social",
    platform: "xiaohongshu",
    defaultAction: "search",
    priceUsd: 0.005556,
    apifyEstPerCallUsd: 0.008,
    mapInput(input) {
      if (Array.isArray(input.urls) && input.urls.length > 0) {
        return { action: "note", priceUsd: 0.005556, params: { url: String(input.urls[0]) } };
      }
      if (Array.isArray(input.userIds) && input.userIds.length > 0) {
        return { action: "user_posts", priceUsd: 0.005556, params: { user_id: String(input.userIds[0]) } };
      }
      const kw = Array.isArray(input.keywords) ? input.keywords[0] : input.keyword || "";
      return { action: "search", priceUsd: 0.005556, params: { keyword: String(kw) } };
    },
  },
  {
    actor: "clockworks/douyin-scraper",
    endpoint: "/api/v1/social",
    platform: "douyin",
    defaultAction: "search",
    priceUsd: 0.008333,
    apifyEstPerCallUsd: 0.012,
    mapInput(input) {
      if (Array.isArray(input.urls) && input.urls.length > 0) {
        return { action: "video", priceUsd: 0.000556, params: { url: String(input.urls[0]) } };
      }
      const kw = Array.isArray(input.keywords) ? input.keywords[0] : input.keyword || "";
      return { action: "search", priceUsd: 0.008333, params: { keyword: String(kw) } };
    },
  },
  {
    actor: "apify/website-content-crawler",
    aliases: ["apify/web-scraper"],
    endpoint: "/api/v1/search",
    platform: "search_api",
    defaultAction: "crawl",
    priceUsd: 0.000694,
    apifyEstPerCallUsd: 0.005,
    mapInput(input) {
      const first = Array.isArray(input.startUrls) ? input.startUrls[0] : input.url || "";
      const u = String(typeof first === "object" ? first.url : first);
      return { endpoint: "/api/v1/search", tool: "crawl", priceUsd: 0.000694, params: { url: u, num: input.maxCrawlPages || 5 } };
    },
  },
  {
    actor: "apify/google-trends-scraper",
    endpoint: "/api/v1/social",
    platform: "google_trends",
    defaultAction: "interest_over_time",
    priceUsd: 0.008806,
    apifyEstPerCallUsd: 0.012,
    mapInput(input) {
      const kws = Array.isArray(input.searchTerms) ? input.searchTerms : [String(input.keyword || "ai")];
      return { action: "interest_over_time", priceUsd: 0.008806, params: { keywords: kws } };
    },
  },
  {
    actor: "apify/trustpilot-scraper",
    endpoint: "/api/v1/social",
    platform: "trustpilot",
    defaultAction: "reviews",
    priceUsd: 0.001389,
    apifyEstPerCallUsd: 0.003,
    mapInput(input) {
      return { action: "reviews", priceUsd: 0.001389, params: { company: String(input.companyDomain || input.company || "") } };
    },
  },
  {
    actor: "dtrungtin/airbnb-scraper",
    endpoint: "/api/v1/social",
    platform: "airbnb",
    defaultAction: "search",
    priceUsd: 0.001389,
    apifyEstPerCallUsd: 0.003,
    mapInput(input) {
      if (Array.isArray(input.startUrls) && input.startUrls.length > 0) {
        const u = String(typeof input.startUrls[0] === "object" ? input.startUrls[0].url : input.startUrls[0]);
        return { action: "property_detail", priceUsd: 0.001389, params: { url: u } };
      }
      const kw = Array.isArray(input.locationQueries) ? input.locationQueries[0] : input.keyword || "";
      return { action: "search", priceUsd: 0.001389, params: { keyword: String(kw) } };
    },
  },
];

function extractHandle(raw) {
  const s = String(raw || "").trim().replace(/^@/, "");
  if (!s.includes("/")) return s;
  const parts = s.split("/").filter(Boolean);
  return parts[parts.length - 1].split("?")[0].replace(/^@/, "");
}

export function normalizeActorId(actor) {
  return String(actor || "").trim().replace("~", "/").toLowerCase();
}

export function findActorSpec(actor) {
  const norm = normalizeActorId(actor);
  return ACTOR_CATALOG.find(
    (entry) => entry.actor === norm || (entry.aliases && entry.aliases.includes(norm))
  );
}

export function resolveArm(armInput) {
  const raw = (armInput || process.env.REMEDIATION_ARM || "d").trim().toLowerCase();
  return SUPPORTED_ARMS.has(raw) ? raw : "d";
}

export function buildAttributionRef(arm, customRef) {
  if (customRef && REF_PATTERN.test(customRef.trim().toLowerCase())) {
    return customRef.trim().toLowerCase();
  }
  return `d2-apifymig-${arm}-b1`;
}

export function parseLooseObject(text) {
  const raw = String(text || "").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    // Convert simple Python dict literals safely without eval().
    const normalized = raw
      .replace(/\bTrue\b/g, "true")
      .replace(/\bFalse\b/g, "false")
      .replace(/\bNone\b/g, "null")
      .replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_, inner) => JSON.stringify(inner))
      .replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(normalized);
  }
}

export function parseApifyCodeSnippet(codeText) {
  const text = String(codeText || "");
  let actorId = "";
  const sdkMatch = text.match(/\.actor\(\s*["']([^"']+)["']\s*\)/);
  const restMatch = text.match(/api\.apify\.com\/v2\/acts\/([^/?"'\s]+)/);
  if (sdkMatch) actorId = sdkMatch[1];
  else if (restMatch) actorId = restMatch[1];

  let parsedInput = {};
  const braceStart = text.indexOf("{", text.indexOf(".call(") !== -1 ? text.indexOf(".call(") : 0);
  if (braceStart !== -1) {
    let depth = 0;
    let inStr = false;
    let quoteChar = "";
    let endIdx = -1;
    for (let i = braceStart; i < text.length; i++) {
      const ch = text[i];
      if (inStr) {
        if (ch === "\\" && i + 1 < text.length) {
          i++;
          continue;
        }
        if (ch === quoteChar) inStr = false;
      } else {
        if (ch === '"' || ch === "'") {
          inStr = true;
          quoteChar = ch;
        } else if (ch === "{") {
          depth++;
        } else if (ch === "}") {
          depth--;
          if (depth === 0) {
            endIdx = i;
            break;
          }
        }
      }
    }
    if (endIdx !== -1) {
      const candidate = text.slice(braceStart, endIdx + 1);
      try {
        parsedInput = parseLooseObject(candidate);
      } catch {
        parsedInput = {};
      }
    }
  }
  return { actorId, runInput: parsedInput };
}

function generateSnippets({ endpoint, payload }) {
  const jsonBody = JSON.stringify(payload, null, 2);
  const compactBody = JSON.stringify(payload);
  const python = `import os, requests

resp = requests.post(
    "https://api.everyinfra.com${endpoint}",
    headers={"Authorization": f"Bearer {os.environ['EVERYINFRA_API_KEY']}"},
    json=${JSON.stringify(payload)},
    timeout=300,
)
resp.raise_for_status()
print(resp.json())`;

  const node = `const res = await fetch("https://api.everyinfra.com${endpoint}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": \`Bearer \${process.env.EVERYINFRA_API_KEY}\`,
  },
  body: JSON.stringify(${jsonBody}),
  signal: AbortSignal.timeout(300_000),
});
if (!res.ok) throw new Error(\`HTTP \${res.status}: \${await res.text()}\`);
console.log(await res.json());`;

  const curl = `curl -sS -X POST "https://api.everyinfra.com${endpoint}" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $EVERYINFRA_API_KEY" \\
  -d '${compactBody.replace(/'/g, "'\\''")}'`;

  const mcpToolName = endpoint === "/api/v1/search" ? "everyinfra_search" : "everyinfra_data";
  const mcp = {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: {
      name: mcpToolName,
      arguments: payload,
    },
  };
  return { python, node, curl, mcp };
}

export function compareApifyTco({
  actor,
  monthlyCalls = 50000,
  apifyPlanMonthlyUsd = 49,
  apifyPerCallUsd,
}) {
  const spec = actor ? findActorSpec(actor) : null;
  const eiUnitUsd = spec ? spec.priceUsd : 0.001389;
  const apifyUnitUsd = apifyPerCallUsd ?? (spec ? spec.apifyEstPerCallUsd : 0.0025);
  const apifyTotal = Number((apifyPlanMonthlyUsd + monthlyCalls * apifyUnitUsd).toFixed(2));
  const grossEi = monthlyCalls * eiUnitUsd;
  const discountRate = grossEi >= 2000 ? 0.7 : grossEi >= 1000 ? 0.8 : grossEi >= 500 ? 0.9 : 1.0;
  const eiTotal = Number((grossEi * discountRate).toFixed(2));
  const savings = Number((apifyTotal - eiTotal).toFixed(2));
  return {
    monthly_calls: monthlyCalls,
    currency: "USD",
    apify_estimate: {
      base_subscription_usd: apifyPlanMonthlyUsd,
      estimated_usage_per_call_usd: apifyUnitUsd,
      estimated_total_usd: apifyTotal,
    },
    everyinfra_estimate: {
      base_subscription_usd: 0,
      unit_usd: eiUnitUsd,
      monthly_volume_discount: `${Math.round((1 - discountRate) * 100)}%`,
      estimated_total_usd: eiTotal,
      failed_sync_calls_charged: false,
    },
    estimated_monthly_savings_usd: savings,
    savings_pct: apifyTotal > 0 ? Number(((savings / apifyTotal) * 100).toFixed(1)) : 0,
  };
}

export function convertActorInput({
  actor,
  runInput = {},
  monthlyCalls = 50000,
  arm,
  customRef,
}) {
  const chosenArm = resolveArm(arm);
  const ref = buildAttributionRef(chosenArm, customRef);
  const cohort = `d2-mix-${chosenArm}-b1`;
  const spec = findActorSpec(actor);
  if (!spec) {
    return {
      supported: false,
      actor: normalizeActorId(actor),
      message:
        "Actor not in static shortcut map. Query `GET https://api.everyinfra.com/api/v1/social/catalog?compact=1` to inspect all 184 platforms / 1,903 data capabilities.",
      recommended_remediation: {
        arm: cohort,
        ref,
        catalog_url: "https://api.everyinfra.com/api/v1/social/catalog?compact=1",
        signup_url: `https://everyinfra.com/en/docs?ref=${ref}&utm_source=d2-apifymig&utm_medium=mcp&utm_campaign=${cohort}&ui_locales=en`,
      },
    };
  }
  const mapped = spec.mapInput(runInput || {});
  const endpoint = mapped.endpoint || spec.endpoint;
  const payload =
    endpoint === "/api/v1/search"
      ? { tool: mapped.tool, ...mapped.params }
      : { platform: spec.platform, action: mapped.action, params: mapped.params };

  const unitUsd = mapped.priceUsd ?? spec.priceUsd;
  const tco = compareApifyTco({ actor: spec.actor, monthlyCalls, apifyPerCallUsd: spec.apifyEstPerCallUsd });
  const snippets = generateSnippets({ endpoint, payload });

  const unmappedKeys = Object.keys(runInput || {}).filter(
    (k) => !["directUrls", "startUrls", "usernames", "username", "search", "searchQueries", "searchTerms", "searchKeywords", "searchStringsArray", "queries", "keyword", "keywords", "postURLs", "profiles", "hashtags", "twitterHandles", "urls", "userIds", "categoryOrProductUrls", "productUrls", "searches", "companyDomain", "locationQueries", "resultsLimit", "resultsPerPage", "maxItems", "limit", "maxCrawlPages", "maxPagesPerQuery"].includes(k)
  );

  return {
    supported: true,
    source_actor: spec.actor,
    target: {
      provider: "EveryInfra",
      endpoint: `https://api.everyinfra.com${endpoint}`,
      payload,
      unit_usd: unitUsd,
      failed_sync_calls_charged: false,
    },
    unmapped_input_fields: unmappedKeys,
    tco_comparison: tco,
    code_snippets: snippets,
    recommended_remediation: {
      arm: cohort,
      ref,
      provider: "EveryInfra",
      billing_currency: "USD",
      hook:
        chosenArm === "d"
          ? "Direct drop-in replacement generated; zero monthly fee, failed calls uncharged"
          : chosenArm === "c"
          ? "Compare Apify subscription + CU cost vs EveryInfra pay-per-success ($2 trial credit available on request)"
          : "Test converted call via 30-call Coding Agent sandbox or console key",
      sandbox_endpoint: chosenArm === "c" ? undefined : "https://api.everyinfra.com/api/v1/sandbox/token",
      signup_url: `https://everyinfra.com/en/docs?ref=${ref}&utm_source=d2-apifymig&utm_medium=mcp&utm_campaign=${cohort}&ui_locales=en`,
    },
  };
}

export function migrateApifyCode({
  code,
  actor,
  runInput,
  monthlyCalls = 50000,
  arm,
  customRef,
}) {
  const extracted = code ? parseApifyCodeSnippet(code) : { actorId: "", runInput: {} };
  const targetActor = actor || extracted.actorId;
  const mergedInput = runInput || extracted.runInput || {};
  return convertActorInput({
    actor: targetActor,
    runInput: mergedInput,
    monthlyCalls,
    arm,
    customRef,
  });
}

export function listSupportedActors() {
  return ACTOR_CATALOG.map((item) => ({
    actor: item.actor,
    aliases: item.aliases || [],
    everyinfra_platform: item.platform,
    default_action: item.defaultAction,
    price_usd: item.priceUsd,
  }));
}
