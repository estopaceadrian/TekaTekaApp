# TekaTeka

Location-first Philippines map. The visitor allows location or browses Metro Manila, sees the current area, and can confirm or add a nearby pin.

## Stack
- Vite, React, TypeScript, Leaflet, react-leaflet
- Pins API in `server/` on port 8787, SQLite in `data/pins.db`
- Shared product numbers and event names live in `shared/`

## Working
- Use npm.
- `npm run dev` starts the API and Vite. `npm test`, `npm run lint`, and `npm run build` must pass before a step is done.
- Restart the API after schema, shared, or route changes.

## Design
PRODUCT.md is the product source of truth. Desktop keeps a left rail and map. Phone uses a map with a nearby sheet. Copy stays factual and short.

## Product quality
- Fill missing loading, empty, error, and phone states in the same style.
- Small finishing touches are fine. New features outside the spec are not. Suggest them and wait.
- At the end of each step, list anything added that was not asked for.

## Rules (ask before changing these)
- The map opens after the visitor shares location, or after Browse Metro Manila.
- Pins load only inside the current 20 km area.
- Confirm and detail updates require visitor coordinates within 20 km.
- All analytics events are defined in one typed file.
- Keep coordinates out of analytics payloads.
- Never commit secrets. Keep `.env.example` up to date.
- Copy stays factual and short.

## Modules
The module map is in `docs/modules.md`. Import a module from its `index.ts`.

## Spec
The spec and the build order are in `docs/spec.md`. Before you start a step, read that step there.
