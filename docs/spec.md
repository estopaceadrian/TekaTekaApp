# TekaTeka spec

TekaTeka is a location-first Philippines map. It is for people in the Philippines who open a browser and need to see their current area and nearby pins. Product source of truth: `PRODUCT.md`. Rules: `AGENTS.md`. Design: Maps.me split — header, left panel, map.

## The one flow
1. **Allow location.** The gate asks for location → `location_prompt_shown`. Grant → `location_granted`. Deny or fail → `location_denied`. The visitor can also browse Metro Manila. Login is not required to open the map.
2. **See the current area.** The map opens within 20 km of the visitor → `map_opened`. The panel names the nearest city or municipality.
3. **Open a nearby pin.** The pin card opens → `pin_opened`. Guests can read the pin, votes, and comments.
4. **Rate, pin, or comment.** Vote, add a pin, or comment → login dialog → `signed_up` or `logged_in`. Still accurate → `pin_confirmed`. New pin → `pin_saved`.

Activation: first `pin_confirmed` or `pin_saved` in the current 20 km area.

## Features
**Location gate.** Header plus **Allow your location**, **Use my location**, **Browse Metro Manila**, and **Log in**. Locating, denied, and unavailable each have their own copy. Denied and unavailable show device steps. In-app browsers (Facebook, Instagram, TikTok, LINE, Viber) warn to open Safari or Chrome. Retry stays on the gate.

**Map and panel.** After location or Browse Metro Manila, the map opens street-level, pan-limited to the current 20 km area. **My location** returns there. Header sections: **Map**, **This week**, **Rewards**. Search, layer chips (**All layers**, **Routes**, **Alerts**, **Spots**), and the nearby list sit in the desktop rail and the phone sheet. Route and alert layers stay empty until that data exists. Pins refresh every 15 seconds and pause while the tab is hidden.

**Pins.** `GET /api/pins?lat=&lng=&radiusKm=20` returns only pins in the current area. Same place name within 200 m shows as one item. Click a pin or list row to open the card: category, title, photo, details, author, distance, time added, votes, confirm, reactions, comments. Comments and replies can take a reaction. A comment or reply can include one photo.

**Add pin.** **Add pin** needs login. Click the map, check nearby pins within 500 m, then save title, details, category, and an optional JPEG, PNG, or WebP. A pin cannot save within 25 m of another pin, or reuse the same place name within 200 m. 8 writes per visitor per 10 minutes. The pin is live at once. Titles that mention checkpoint or LTO stay on the map; comments and reactions stay closed until review.

**Still accurate / It changed.** Signed-in visitor in the current 20 km area. Confirm someone else’s pin once per Manila week (Tuesday 6:00). Author cannot confirm or vote their own pin. Card shows confirms this week and last check age. **It changed** updates details and writes the changelog. Within 0.2 km, a nearby prompt offers **Open pin**. After the first successful confirm, ask once, optional: **Was this pin still accurate?** Yes / No / Skip.

**Votes.** Each pin starts at 3. Signed-in visitor votes once: upvote +1, downvote −1. The card shows upvote, score, and downvote in one row. At 0 the pin leaves the map and the changelog says **Removed due to votes**.

**Login.** Guests can use location, the map, pins, and **This week**. **Log in** or **Create account** opens when the visitor rates, adds a pin, comments, or opens **Rewards**. Username 3–20 characters and password 8+. The map stays closed until the current area is known.

**Accounts, EXP, badges.** Username 3–20 characters, password 8+. The API stores a scrypt hash, not the password. Session cookie HttpOnly, SameSite=Lax, 7 days. EXP: +10 pin, +5 photo, +2 confirm. Header shows EXP, badge count, next badge. **Rewards** is its own section: 20 badges from Pathfinder at 10 EXP to TekaTeka ace at 1000 EXP. Badges stay. **This week** is its own section and ranks pins, photos, and confirms since Tuesday 6:00 Manila.

**Photos.** Only the creator adds one photo, at save or later. No faces, plates, or screenshots. Server re-encodes and drops camera metadata. Failed upload keeps the pin; retry the photo.

**Reliability.** Writes send an `Idempotency-Key`. A retry with the same key returns the first answer, so a lost vote response does not toggle the vote. The browser times out API calls, retries safe reads and keyed writes with backoff, and stops calling a failing API for a short time. Pin list and changelog reads use a 5 second cache that clears on pin writes. `GET /api/health` checks the database. `GET /api/metrics` reports latency, traffic, errors, and in-flight requests.

## Rules that shape the design
- Map opens after location or Browse Metro Manila. Pins, confirm, and detail updates stay inside 20 km.
- One typed events file. No coordinates in analytics payloads.
- Product numbers live in `shared/config.ts`.
- Copy stays factual and short. Loading, empty, error, and phone states match the same style.
- Add a scale-out box only when one server or one database is the named problem. Load balancers, Redis, replicas, shards, object storage, a CDN, and queues stay later.

## Analytics
Events live in `shared/analytics/events.ts`. Browser `track()` and server `capture()` accept only those names. Every event carries `environment` (`dev` or `prod`) and `simulated`. `?simulated=1` marks the browser. After login, later events carry the account id so the anonymous location steps stay on the same visitor id. Store events in SQLite. `GET /api/funnel` returns distinct-visitor counts. Simulated traffic stays out unless `includeSimulated=1`.

| Event | Fired from | Key properties |
|---|---|---|
| `location_prompt_shown` | gate | `status` |
| `location_granted` | map open | — |
| `location_denied` | gate | `reason` |
| `map_opened` | map open | — |
| `pin_opened` | pin card | `own_pin` |
| `login_opened` | login dialog | — |
| `signed_up` | register | — |
| `logged_in` | login | — |
| `pin_confirmed` | Still accurate | `nearby` |
| `pin_saved` | add pin | `has_photo` |
| `pin_updated` | It changed | — |
| `pin_voted` | vote | `value` |
| `confirm_question_shown` | after first confirm | — |
| `confirm_question_answered` | question | `answer` |
| `client_error` | browser | `message`, `route` |
| `server_error` | API 5xx | `message`, `route`, `status` |

Funnel: `location_prompt_shown` → `location_granted` → `map_opened` → `pin_opened` → `pin_confirmed` or `pin_saved`. `signed_up` and `logged_in` fire when a guest logs in to rate, add a pin, or comment.

Drop-off to watch: location never granted; map open and no pin; vote, add, or comment opens login and the visitor leaves.

Flag, later: `nearby-confirm-km`, default 0.2, fall back to config if unread. Experiment, later: nearby prompt at 0.2 km vs 0.5 km, metric `pin_confirmed`. Survey: the one confirm question above.

Errors: browser exceptions and API 5xx, with route and status. Analytics must not block the map.

## Config
`CURRENT_AREA_RADIUS_KM=20`, `NEARBY_CONFIRM_KM=0.2`, `PIN_START_SCORE=3`, EXP 10/5/2, `MAX_WRITES=8`, `MAX_LOGIN_ATTEMPTS=20`, window 10 minutes, cache 5 seconds, API timeout 8 seconds.

## Modules
Each module owns one job and exposes one `index.ts`. The map is in `docs/modules.md`. Client features: analytics, auth, location, map, pins, social, gamification. Server modules: analytics, auth, pins, images, social, gamification, admin. Shared: config, analytics, pins, gamification.

## Out of scope
Billing, teams, country catalog, checkpoint social, AI site builder, third-party session replay, email recovery, PostHog.

## Build order
Each step ends with lint, tests, and the build passing, plus something visible in the browser. Analytics first, then the one flow, then the rest.

1. **Typed events.** One events file, `track` / `capture`, SQLite store, `GET /api/funnel`. *See it:* grant location and the funnel shows `location_granted` and `map_opened`.
2. **Location gate.** Ask, deny, unavailable, in-app warning. Map stays closed. *See it:* deny location and the map does not open.
3. **Map and panel.** 20 km area, nearest place, Find city, phone rail. *See it:* grant location and the panel names the current city.
4. **Pins.** Area list, collapse, pin card. *See it:* a pin in the current area appears; a pin outside 20 km does not.
5. **Add pin.** Login, place, nearby check, duplicate rules, rate limit. *See it:* save a pin and it appears on the map.
6. **Still accurate and It changed.** 20 km, once per week, changelog. *See it:* confirm another visitor’s pin and the card shows Confirmed this week.
7. **Accounts, votes, EXP, badges, weekly board.** *See it:* log in, vote, and open Rewards.
8. **Photos.** One creator photo, re-encoded. *See it:* add a photo and the card shows it.
9. **Error capture.** Browser and API 5xx. *See it:* a forced client error is stored as `client_error`.
10. **Confirm question.** Once after the first confirm. *See it:* the question appears, then stays gone after an answer.
11. **Config, CI, release hardening.** Shared numbers, CORS, Secure cookie, `.env.example`, lint/test/build on push. *See it:* CI runs; local login still works.
12. **Playwright activation and personas.** Simulated grant, deny, in-app, confirm, add. *See it:* each run prints where it stopped, and the confirm event is recorded.
13. **Reliability.** Idempotent writes, timeouts, retries, pin-read cache, health, and metrics. *See it:* the same vote key sent twice leaves the score unchanged, and `GET /api/health` returns ok.
