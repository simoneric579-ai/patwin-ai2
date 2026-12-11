# Patwin AI — Eric AI SMC Terminal

## Project layout
- `www/index.html`: Capacitor web application.
- `worker/src/index.ts`: Cloudflare Worker APIs for market data, Eric AI, Supply & Demand, News IQ and guarded MT5 bridge requests.
- `worker/wrangler.toml`: Worker configuration and static asset binding.
- `backend/`: separate FastAPI / MetaApi bridge and PostgreSQL connectivity service. Existing backend deployment files are retained.

## Worker setup
From the repository root:
```bash
cd worker
npm install
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put TWELVE_DATA_API_KEY
# Optional MetaApi account credentials:
npx wrangler secret put METAAPI_TOKEN
npx wrangler secret put METAAPI_ACCOUNT_ID
# Only after deploying the secured FastAPI MT5 bridge:
npx wrangler secret put MT5_BRIDGE_URL
npx wrangler secret put MT5_BRIDGE_SECRET
npx wrangler deploy
```
The optional Hyperdrive binding remains disabled until a real Cloudflare Hyperdrive configuration ID exists.

## Worker endpoints
- `GET /health`
- `GET /market-data?symbol=XAUUSD`
- `GET /market-candles?symbol=XAUUSD&interval=15min`
- `POST /api/supply-demand/analyze`
- `POST /api/eric/chat` and compatibility alias `POST /chat`
- `POST /api/news-iq` (requires user-supplied verified calendar events)
- `POST /api/analyze-chart` (legacy screenshot route)
- `POST /api/execute-mt5` (validation and optional authenticated bridge forwarding)

## Android
The root Capacitor config points to `www`. Pushes to main trigger the debug APK workflow. Download the APK from the completed GitHub Actions run's Artifacts section. A signed release APK needs Android signing secrets configured in GitHub Actions.

## Safety and limitations
- Gemini analysis is not a guaranteed prediction; confidence is not a win probability.
- News IQ analyzes events supplied by the user; it does not fetch or independently verify a live calendar.
- MT5 orders are not enabled by default. Keep `MT5_LIVE_TRADING_ENABLED=false` in the bridge. Persistent trade logs, duplicate-order prevention and authoritative account-level drawdown controls must be implemented and tested before live execution.
- Never commit API keys, MetaApi tokens, bridge secrets, database URLs or keystores.
- PostgreSQL is external; Docker Compose does not create a database.


## Current deployment source of truth
- Android uses `www/` via `capacitor.config.json`.
- Cloudflare Worker source and its canonical Wrangler configuration are in `worker/`; deploy from that directory with `npm install && npm run deploy`.
- The Worker name is `patwin-ai`, matching `https://patwin-ai.simoneric579.workers.dev`.
- Configure `GEMINI_API_KEY`, `TWELVE_DATA_API_KEY`, and `FINNHUB_API_KEY` as Cloudflare Worker secrets. Never add these values to the repository.
- GitHub Actions builds a debug APK on pushes and pull requests to `main`. Worker deployment runs when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets are configured.
- FX symbols in six-letter form are translated to the provider's `AAA/BBB` notation. Unsupported provider symbols return the provider error; the app must not invent quotes.
