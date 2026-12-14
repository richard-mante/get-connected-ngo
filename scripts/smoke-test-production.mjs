#!/usr/bin/env node
import process from "node:process";

const apiValue = process.env.API_BASE_URL;
const siteValue = process.env.SITE_BASE_URL;
if (!apiValue || !siteValue) {
  console.error("Set API_BASE_URL and SITE_BASE_URL before running this check.");
  process.exit(2);
}

function baseUrl(value, label) {
  const url = new URL(value);
  const allowLocal = process.env.ALLOW_INSECURE_LOCAL === "1";
  if (url.protocol !== "https:" && !(allowLocal && ["localhost", "127.0.0.1"].includes(url.hostname))) {
    throw new Error(label + " must use HTTPS (or set ALLOW_INSECURE_LOCAL=1 for local testing).");
  }
  return url.toString().replace(/\/$/, "");
}

const api = baseUrl(apiValue, "API_BASE_URL");
const site = baseUrl(siteValue, "SITE_BASE_URL");
const timeoutMs = Number(process.env.SMOKE_TIMEOUT_MS ?? 12000);
const results = [];

async function check(label, url, validate) {
  try {
    const response = await fetch(url, {
      headers: { accept: "application/json, text/html;q=0.9" },
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "follow",
    });
    if (!response.ok) {
      let detail = "";
      try {
        const body = await response.json();
        if (body?.checks) detail = " — readiness checks: " + JSON.stringify(body.checks);
      } catch {}
      throw new Error("HTTP " + response.status + detail);
    }
    const detail = validate ? await validate(response) : "HTTP " + response.status;
    results.push({ label, ok: true, detail });
  } catch (error) {
    results.push({ label, ok: false, detail: error instanceof Error ? error.message : String(error) });
  }
}

async function jsonWithItems(response, description) {
  const data = await response.json();
  if (!data || !Array.isArray(data.items)) throw new Error(description + " did not return an items array.");
  return data.items.length + " item(s)";
}

await check("API liveness", api + "/api/health", async response => {
  const data = await response.json();
  if (data?.ok !== true) throw new Error("API health response was not ok.");
  return "API reports healthy";
});

await check("API readiness", api + "/api/ready", async response => {
  const data = await response.json();
  if (data?.ok !== true || !data?.checks) {
    throw new Error("API is not ready: " + JSON.stringify(data?.checks ?? data));
  }
  return "D1, owner, R2, Access, signing, rate-limit secret and CORS checks passed";
});

await check("Published stories API", api + "/api/v1/content?type=story", response => jsonWithItems(response, "Stories API"));
await check("Published programmes API", api + "/api/v1/content?type=program", response => jsonWithItems(response, "Programmes API"));
await check("Published events API", api + "/api/v1/content?type=event", response => jsonWithItems(response, "Events API"));
await check("Public opportunities API", api + "/api/v1/opportunities", response => jsonWithItems(response, "Opportunities API"));

for (const path of ["/", "/programs", "/stories", "/events", "/opportunities", "/contact", "/privacy"]) {
  await check("Website " + path, site + path, async response => {
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) throw new Error("Expected HTML but received " + contentType);
    return "HTTP " + response.status;
  });
}

for (const result of results) {
  console.log((result.ok ? "PASS" : "FAIL") + "  " + result.label + " — " + result.detail);
}
const failed = results.filter(result => !result.ok).length;
console.log("\n" + (results.length - failed) + "/" + results.length + " checks passed.");
if (failed) process.exitCode = 1;
