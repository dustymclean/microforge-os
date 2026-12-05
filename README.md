# MicroForge OS

3D micro-factory workbench for parametric part customization, production queue, spool inventory and illustrative profitability analytics. Data is seeded and held in memory; it is not linked to physical printers or live orders. Local Ollama-assisted part-specification drafts require a downloaded local model. The separate OpenSCAD endpoint exports dimension-checked rectangular block and centered-bore templates without inference. Review generated CAD before manufacturing.

## Quick start (macOS, Linux, Windows)

Install Node.js 22.12+ and npm, then open a terminal in this folder.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. Stop with Ctrl+C. For a different port set the PORT environment variable, or set PORT in a local .env file.

## Optional AI configuration

Install and start Ollama, then run `ollama pull qwen2.5:3b`. Copy .env.example to .env to select another downloaded model, or set OLLAMA_VISION_MODEL to a downloaded vision-capable model for image input. No cloud API key is needed. Review estimated dimensions, costs, material recommendations and CAD output before making any part. Do not use this prototype to certify food-contact or load-bearing parts.

## Production build

```sh
npm run build
```

```sh
npm start
```

## Verification

Run `npm run build && npm test` to exercise the production server and representative API endpoints without a model. The sample/demo experience does not require a live account. AI features require a local model.

Source maintained by Dusty McLean. Proprietary; no license to redistribute is granted.

The seeded names, orders, costs and inventory are fictional demonstration values. This is not connected to physical equipment or a safety-certified manufacturing system.

The OpenSCAD endpoint accepts only supported geometry templates. It rejects unsupported custom features rather than passing off unverified model output as valid CAD. The local vision-model path is optional and has not been exercised with an installed vision model.
