# Market Command Centre

A personal, self-hosted market dashboard: live quotes, sector signals, an
earnings calendar, news, a watchlist, rule-based recommendations, and an
optional AI analyst panel — all running entirely in **your own browser**,
refreshed on a button click or an auto-refresh timer.

**The whole point of this app:** once it's deployed, "update" never costs
you a Claude.ai conversation or a token. It talks straight to a free market
data API and (optionally) directly to your own Anthropic API key.

---

## Why this exists / how it's different from the in-chat dashboards

Anything Claude renders as an "artifact" inside claude.ai runs in a fully
sandboxed iframe with **no network access** — that's a deliberate security
boundary, not a bug. That sandbox is why a live "Update" button inside a
chat artifact can never really fetch live data.

This project is **not** a chat artifact. It's a real, ordinary website you
build and host yourself (for free), so it has completely normal browser
network access — it can call a market data API directly, on whatever
schedule you want, forever, for $0 in Claude tokens.

---

## Features

- **Market Mood** — a fear/greed gauge computed from US sector ETF momentum + VIX, plus headline index quotes (S&P 500, Nasdaq, Dow, Russell 2000, VIX, TSX).
- **Sector Signals** — 12 US sector ETFs + 6 Canadian (TSX) sector ETFs, each scored 0-100 with a BUY/HOLD/WATCH/SELL signal computed from live price action.
- **Earnings Calendar** — upcoming reports for the next 9 days, searchable and filterable by day, with a "Today" / "Tomorrow" highlight.
- **Recommendations** — your watchlist ranked by a transparent, explainable momentum score (today's move, position in day's range, trend vs 20/50-day moving averages, RSI).
- **Watchlist** — add/remove any ticker, see live price + mini price chart + signal badge.
- **News** — general market headlines, click through to the source.
- **AI Analyst (optional)** — bring your own Anthropic API key and get a short automatic AI-written summary of risks/opportunities based on the live data snapshot. Calls the Anthropic API directly from your browser; billed to your own account; a Haiku call costs a fraction of a cent.
- **Update now** button + **Auto-refresh** toggle with configurable interval (1/5/15/30 min).
- Built with **React 19 + TypeScript + Vite + Tailwind v4 + Recharts**.

---

## Quick start

### 1. Get a free Finnhub API key (required)

Finnhub's free tier (60 calls/min) easily covers this dashboard's needs and
supports calling its API directly from a browser (CORS-enabled).

1. Go to https://finnhub.io/register
2. Sign up, copy your API key from the dashboard

### 2. Install and run locally

```bash
npm install
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). Click the gear
Settings icon, paste in your Finnhub key, hit **Test** to confirm it works,
then **Save**.

Click **Update now**. That's it — everything populates from live data.

### 3. (Optional) Enable the AI Analyst

1. Get an API key from https://console.anthropic.com/settings/keys
2. Paste it into Settings -> "Anthropic API key"
3. Go to the Market Mood tab, toggle "Enabled" on the AI Analyst card, click **Generate analysis**

This calls `api.anthropic.com` directly from your browser using the
`anthropic-dangerous-direct-browser-access` header — completely separate
from your claude.ai conversations. You can wire this into the auto-refresh
cycle yourself by calling `generateAnalysis()` from `src/services/aiAnalyst.ts`
inside `useMarketData`'s refresh function if you want it to run automatically
every cycle.

---

## Deploying so you can check it from your phone, anywhere

The free, zero-config way is **Vercel**:

```bash
npm install -g vercel
vercel
```

Follow the prompts (defaults are fine — it auto-detects Vite). You'll get a
public URL in under a minute. Your Finnhub/Anthropic keys live only in your
own browser's localStorage, not in the deployed code, so it's safe to deploy
this publicly — just don't share the URL with people you don't want poking
at your watchlist (there's no login system in this MVP).

Netlify, Cloudflare Pages, and GitHub Pages all work just as well — it's a
static site after `npm run build` (output goes to `dist/`).

---

## Project structure

```
src/
  types/            Shared TypeScript types for the whole app
  config/           Sector ETF lists, default watchlist, storage keys
  services/
    finnhub.ts       Live market data client (quotes, candles, earnings, news)
    aiAnalyst.ts     Optional direct-to-Anthropic AI commentary client
    storage.ts       localStorage helpers
  hooks/
    useMarketData.ts Fetches everything + auto-refresh timer
    useWatchlist.ts  Watchlist state + persistence
  utils/
    scoring.ts       Transparent rule-based momentum scoring engine
    format.ts        Currency/percent/date formatting helpers
  components/
    layout/          Header, Tabs, Settings modal
    mood/            Fear/greed gauge + mood panel
    sectors/         Sector signal grid
    charts/          Recharts price chart + sector performance bar chart
    earnings/        Earnings calendar table
    news/            News feed list
    watchlist/       Watchlist with inline mini-charts
    recommendations/ Ranked watchlist recommendations
    analyst/         Optional AI Analyst panel
    common/          Card, Badge, SignalBadge, UpdateButton
  App.tsx            Wires it all together
```

---

## Customizing

- **Add/remove sectors**: edit `src/config/constants.ts` -> `US_SECTORS` / `CA_SECTORS`.
- **Change default watchlist**: edit `DEFAULT_WATCHLIST` in the same file.
- **Tweak the scoring formula**: it's all in `src/utils/scoring.ts`, fully commented, pure functions — easy to adjust weights or add new factors (e.g., volume vs average volume, news sentiment once you wire in a news-sentiment API).
- **Auto-run the AI Analyst on every refresh**: call `generateAnalysis()` inside the `refresh()` function in `src/hooks/useMarketData.ts` and store the result in the snapshot.

---

## Important notes

- This is **not financial advice**. The scoring engine is a transparent
  heuristic based on price momentum — it has no access to news, earnings
  quality, balance sheets, or macro context unless you wire those in
  yourself or use the optional AI Analyst panel.
- Finnhub's free tier covers US-listed earnings well; Canadian (TSX)
  earnings calendar coverage is thinner — Canadian sector ETF *prices* work
  fine, but you may need a different data source for a complete TSX
  earnings calendar.
- API keys are stored in `localStorage` only. If you deploy this app
  publicly, anyone with the URL who opens dev tools on their own browser
  session would only see *their own* locally-entered keys — keys never
  touch a server, because there is no server.
