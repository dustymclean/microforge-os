# MicroForge OS

3D micro-factory workbench for parametric part customization, production queue, spool inventory and illustrative profitability analytics. Data is seeded and held in memory; it is not linked to physical printers or live orders. Gemini-assisted analysis and CAD generation require your own API key. Review generated CAD before manufacturing.

## Quick start (macOS, Linux, Windows)

Install Node.js 22.12+ and npm, then open a terminal in this folder.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. Stop with Ctrl+C. For a different port set the PORT environment variable, or set PORT in a local .env file.

## Optional AI configuration

Copy .env.example to .env, then add your own GEMINI_API_KEY. Never commit this file. Do not expose the local service to the public internet. External AI features depend on provider access, model availability and quota.

## Production build

```sh
npm run build
```

```sh
npm start
```

## Verification

Run `npm run build && npm test` to exercise the production server and representative API endpoints without a live key. The sample/demo experience does not require a live account. Live external integrations require credentials and independent verification.

Source maintained by Dusty McLean. Proprietary; no license to redistribute is granted.
