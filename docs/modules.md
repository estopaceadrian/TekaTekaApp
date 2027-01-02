# TekaTeka modules

Each module owns one job. Other code imports the module `index.ts`, not its inner files. Product rules stay in `docs/spec.md`. Shared numbers and event names stay in `shared/`.

## App shell
- `src/main.tsx` — mount, error boundary, simulated flag
- `src/App.tsx` — location gate, map, panel, pin card, login, This week, rewards
- `src/components/AppHeader.tsx` — header, section nav, login, EXP
- `src/data/phPlaces.ts` — city and municipality points
- `src/lib/http.ts` — API timeout, retry, idempotency key, circuit breaker

## Client features (`src/features/`)
| Module | Job | Public entry |
|---|---|---|
| `analytics` | `track()`, visitor id, simulated flag, error capture | `index.ts` |
| `auth` | login dialog, username, hashed password, session user | `index.ts` |
| `location` | gate, geolocation, 20 km places, panel | `index.ts`; `loadLocationPanel()` after the area is known |
| `map` | Leaflet basemap, pin markers, add-pin click | `index.ts` |
| `pins` | pin list, card, form, confirm question, photos | `index.ts` |
| `social` | comments, reactions, confirm, votes, reports | `index.ts` |
| `gamification` | EXP, badges, rewards page, weekly board page | `index.ts`; `loadWeekPage()` and `loadRewardsPanel()` when those sections open |

## Server modules (`server/modules/`)
| Module | Job | Public entry |
|---|---|---|
| `analytics` | `POST /api/events`, `GET /api/funnel` | `index.ts` |
| `auth` | `/api/auth/*`, hashed password, session user, admin check | `index.ts` |
| `pins` | `/api/pins`, changelog, details update, duplicates | `index.ts` |
| `images` | pin photo upload and read | `index.ts` |
| `social` | comments, reactions, confirm, votes, reports | `index.ts` |
| `gamification` | `/api/rewards`, `/api/leaderboard`, EXP, badges | `index.ts` |
| `admin` | review pins, hide pin or comment | `index.ts` |

## Server core (`server/core/`)
HTTP, CORS, SQLite, session cookie, geo, client IP, rate limits, TTL cache, idempotency keys, health, and request metrics. Feature modules use core. Core does not import feature modules.

## Shared (`shared/`)
| Module | Job |
|---|---|
| `config.ts` | 20 km area, 0.2 km nearby, scores, EXP, rate limits, cache, timeout, retry |
| `analytics` | typed event names and property sanitizing |
| `pins` | categories, duplicates, votes start score, review terms |
| `gamification` | EXP awards, badges, Manila week |

## Rules
- A module may use `shared/` and `server/core/`.
- A client feature may use another feature only through that feature’s `index.ts`.
- A server module may use another server module only through that module’s `index.ts`.
- Analytics event names live only in `shared/analytics/events.ts`.
- Coordinates stay out of analytics payloads.
