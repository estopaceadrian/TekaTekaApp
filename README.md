# TekaTeka

Vite + React + TypeScript app. The home page is a Philippines map with a side panel for your location and nearby cities or municipalities.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default `http://localhost:5173`).

The page asks for browser location first. After you allow it, the panel names the nearest city or municipality and the map opens close on your location, still scoped to your current area. If location is denied, the map does not open.

Use **Add pin** to click the map, then save a title and details. Pins are stored by the local app server in `data/pins.json`, so other browsers using the same server can see them. Pins are for places and notes.

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — typecheck and production build
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint

## Place data

City and municipality names and points come from the PSA PSGC 2026-Q2 release, packaged by [Tenasia/ph-psgc](https://github.com/Tenasia/ph-psgc). Map points are derived from [faeldon/philippines-json-maps](https://github.com/faeldon/philippines-json-maps). Province labels were joined from [open-admin-data/philippines-administrative-divisions](https://github.com/open-admin-data/philippines-administrative-divisions) where names matched uniquely.
