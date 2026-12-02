# Downloads MCP: landing evidence

Captured locally with Playwright Chromium, on `next dev --port 3217`.

| File | Source of `/downloads` data |
|---|---|
| `downloads-1-item-{desktop,mobile}.png` | e2e stub (`e2e/fixtures/downloads-api-stub.mjs`), mode `one` |
| `downloads-2-items-{desktop,mobile}.png` | e2e stub, mode `two` (Android + Windows) |
| `downloads-empty-state-desktop.png` | e2e stub, mode `empty` (valid empty list, so the empty state shows) |
| `downloads-api-error-fallback-desktop.png` | e2e stub, mode `error` (HTTP 500, so the hardcoded fallback shows: 1.0.1 / 30.7 MB) |
| `downloads-live-local-dashboard-api-desktop.png` | A **real local potencia-dashboard** from the Downloads MCP PR (`feat/downloads-mcp`): local D1 mock, migration 0010 and the APK seed, with `DOWNLOADS_API_URL=http://localhost:43215/api/downloads/public`. The page shows the API's `sizeLabel` "30.7 MB". |
| `local-dashboard-public-api.json` | The JSON that local dashboard returned |

Against the local dashboard, `/downloads/potencia-dashboard.apk` returned 307 to the R2 APK URL with `X-Robots-Tag: noindex`, and `/downloads/nope` returned 404.
