# MUKI AI — Smart Trading Terminal

## Single source of truth
- Android application: `www/` (loaded by Capacitor).
- App branding and launcher icon: `assets/muki-icon.svg` and `scripts/generate-icons.mjs`.
- Cloudflare Worker: `worker/src/index.ts` and `worker/wrangler.toml`.
- Optional MT5 bridge service: `backend/`.

## Cloudflare Worker setup
From the repository root:
```bash
cd worker
npm install
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put TWELVE_DATA_API_KEY
npx wrangler secret put FINNHUB_API_KEY
# Optional MetaApi account credentials:
npx wrangler secret put METAAPI_TOKEN
npx wrangler secret put METAAPI_ACCOUNT_ID
# Only after deploying the secured FastAPI MT5 bridge:
npx wrangler secret put MT5_BRIDGE_URL
npx wrangler secret put MT5_BRIDGE_SECRET
npx wrangler deploy
```

The deployed Worker currently retains its existing Cloudflare resource name and URL so the installed app and saved Worker connection continue to work. Its public app name is MUKI AI.

## Worker endpoints
- `GET /health`
- `GET /market-data?symbol=XAUUSD`
- `GET /market-candles?symbol=XAUUSD&interval=15min`
- `POST /api/supply-demand/analyze`
- `POST /api/eric/chat` and compatibility alias `POST /chat`
- `POST /api/news-iq` (requires user-supplied verified calendar events)
- `POST /api/analyze-chart`
- `POST /api/execute-mt5` (guarded bridge forwarding)

## Android build
Pushes to `main` run the **Build MUKI AI Android APK** workflow. Download the APK from that run's Artifacts section. The workflow produces a debug APK; a signed release build requires Android signing secrets.

## Deployment
The **Deploy MUKI AI Cloudflare Worker** workflow runs when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are configured as GitHub repository secrets.

## Safety and limitations
- Gemini analysis is not a guaranteed prediction; confidence is not a win probability.
- News IQ analyzes supplied events and does not independently verify a live calendar unless a calendar source is integrated.
- MT5 order execution is not enabled by default. Keep `MT5_LIVE_TRADING_ENABLED=false` until the bridge, logging, duplicate-order prevention and account-level drawdown controls are implemented and tested.
- Never commit API keys, MetaApi tokens, bridge secrets, database URLs or keystores.
- FX symbols are normalized to provider notation; unsupported symbols must return provider errors rather than invented quotes.
