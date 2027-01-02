# TekaTeka

Vite + React + TypeScript app. The home page is a Philippines map with a side panel for your location and nearby cities or municipalities.

## Run locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default `http://localhost:5173`). `npm run dev` also starts the pins API on `http://127.0.0.1:8787`.

The first screen asks for browser location. You can allow location or browse Metro Manila without an account. After you allow location, the left panel names the nearest city or municipality and the map opens close on your location, still scoped to your current area. Log in to rate a pin, add a pin, or comment. The API stores a password hash, not the password. Use **Find city** on the pin list, or expand the panel from province to nearby cities, then to the pins in each city. Use **My location** to return to that spot. If location is denied, the map does not open. The page then shows device steps for turning location back on.

Use **Add pin** on the map, click to place it, check the nearby pins list, then save a title, details, and an optional JPEG, PNG, or WebP image in the form on the map. Click a pin to open its card on the map with the title, details, image, distance, and time added. The pin card shows how long ago it was last checked, and **Still accurate** confirms it if you are in the current 20 km area. **It changed** updates the details. The creator can add the one allowed photo later from the card. The map is treated as a cartesian plane. Pins with the same place name in the same 200 m area show as one item. A new pin cannot be saved within 25 m of an existing pin, and the same place name cannot be saved again in that area. Pins are stored by the pins API in `data/pins.db`. The app loads `GET /api/pins?lat=&lng=&radiusKm=20`, so the API returns only pins inside the current area. Other browsers using the same API can see those pins. The API allows 8 new pins from the same visitor every 10 minutes. Only the pin creator can add one photo, and the server re-encodes that photo so camera GPS and device data are not stored. If the photo upload fails, retry the photo; the pin is already saved. Pins can mention checkpoint or LTO. Those pins save to the map, but comments and reactions stay closed. After log-in, the header switches **Map**, **This week**, and **Rewards**. Tap your EXP for **Rewards**. Adding a pin earns 10 EXP, a photo on your pin earns 5, and confirming someone else’s pin earns 2. Twenty badges unlock as EXP rises, from Pathfinder at 10 EXP to TekaTeka ace at 1000 EXP, and stay on your account. **This week** ranks pins, photos, and confirms since Tuesday 6 AM Manila. Each pin starts at 3 points. Signed-in visitors can upvote or downvote someone else’s pin. Downvote means the pin is outdated, wrong, or harmful. At 0 points the pin is removed, and the location panel changelog notes that it was removed due to votes.

Behind a reverse proxy, set `TRUST_PROXY=1` so the rate limit uses the client IP from the header your proxy sets. The default header is `X-Real-IP`. Set `CLIENT_IP_HEADER` if your proxy uses a different name.

Writes send an `Idempotency-Key`, so a retry does not apply the same vote, confirm, or save twice. `GET /api/health` checks the database. `GET /api/metrics` shows latency, traffic, errors, and in-flight requests.

The location panel stays on the left. Collapse it to a slim rail when you want more map, then expand it again to browse places and pins.

A static `dist/` build cannot save pins by itself. Run `npm start` after `npm run build` to serve the app and the API together, or set `VITE_API_BASE` to a hosted pins API before building. Copy `.env.example` for `PORT`, `TRUST_PROXY`, `COOKIE_SECURE`, and `CORS_ORIGINS`. `GET /api/funnel` shows distinct-visitor counts for the activation steps. Add `?simulated=1` to mark a browser as test traffic.

## Scripts

- `npm run dev` — start the pins API and the Vite dev server
- `npm run build` — typecheck and production build
- `npm run preview` — preview the production build; start the pins API first
- `npm start` — serve `dist/` and the pins API together
- `npm run lint` — run Oxlint
- `npm test` — run pin validation, repository, image, area-filter, and analytics tests
- `npm run test:activation` — open the map in Playwright and print the simulated funnel
- `npm run test:personas` — run a few simulated browser personas and print where each stopped

## Place data

City and municipality names and points come from the PSA PSGC 2026-Q2 release, packaged by [Tenasia/ph-psgc](https://github.com/Tenasia/ph-psgc). Map points are derived from [faeldon/philippines-json-maps](https://github.com/faeldon/philippines-json-maps). Province labels were joined from [open-admin-data/philippines-administrative-divisions](https://github.com/open-admin-data/philippines-administrative-divisions) where names matched uniquely.
