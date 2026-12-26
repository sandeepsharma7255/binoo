# Pulseframe

This folder contains the source of the private Binomo OTC analysis app and a portable build script. The top-level START-HERE.txt explains how to run the ready-to-use edition. The hosted app and the local edition use the same signal engine and chart components.

## Source map

- app/page.jsx manages the dashboard, data source, selection, replay, settings and alerts.
- app/chart.jsx renders the candlestick, line and RSI charts.
- app/analysis.jsx renders the vote gauge, indicator table, timeframe scan and historical comparisons.
- app/globals.css provides the responsive layout.
- app/api/feed/route.js and app/chatgpt-auth.ts require the hosted sign-in environment.
- lib/engine.js contains the calculations and validates incoming data.
- engine.test.mjs covers aligned bars, missing and delayed data, indicators, CSV and historical comparisons.
- build-portable.mjs bundles the browser edition and its licences from the locked dependencies.
- The sibling local folder contains a standalone Node server for personal loopback use.

## Rebuild

Use Node.js 22.13 or newer. Run these commands from the source directory.

```sh
npm ci
node --test engine.test.mjs
node build-portable.mjs
```

The HTML file is generated one level above this folder. Local mode uses the loopback server for provider requests. The offline file runs practice and CSV replay by itself.

## Hosted edition

The original hosted backend assumes a private Sites deployment with authenticated request headers and HTTPS. The project identifier in .openai/hosting.json has been replaced with a placeholder. A new hosted installation needs its own private project, host configuration and sign-in support. Do not use the development identity simulation or the local adapter as public access control. No changes to the hosted site are required to use the portable version.

The app uses data from an independent provider. Signal votes are not win probabilities. The sample dataset is synthetic. The application has no order placement function.

