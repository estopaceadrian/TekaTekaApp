# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People in the Philippines who open TekaTeka in a browser and need to see where they are, with nearby cities and municipalities on a map.

## Product Purpose

The home page is a map of the Philippines with nearby routes, alerts, and spots. Success is: the visitor can see their current city or area, search nearby places, and move the map to a selected place.

## Positioning

TekaTeka’s home surface is a location-first Philippines map. The side panel is the visitor’s own location and nearby local places, not a country catalog.

## Operating Context

Used in a desktop or mobile browser. The page asks for geolocation, then names the nearest Philippine city or municipality and lists nearby places. OpenStreetMap tiles provide the basemap.

## Capabilities and Constraints

- The first screen asks for location. The visitor can allow location or tap **Browse Metro Manila** without an account. The map layout is the home surface. The earlier know-your-rights card is not shown on home.
- The left panel shows the visitor’s current city or area. **Find city** is on the default pin list. It can expand from the province to nearby cities, then to the pins in each city. The expanded panel lists nearby **Pins to confirm**.
- The page asks for location. The visitor can allow location or tap **Browse Metro Manila**.
- After location is known, the map opens close on the visitor and stays scoped to the current area, about 20 km around them. The opening view is street-level. **My location** returns the map to the visitor.
- If location permission is denied or unavailable, the page keeps asking and still offers **Browse Metro Manila**. Denied copy includes device steps and a warning that in-app browsers often block location.
- Stack is Vite, React, TypeScript, Leaflet, and react-leaflet.
- Place names and coordinates come from a bundled cities/municipalities dataset.
- Visitors can browse nearby pins without an account. Adding a pin, rating a pin, and commenting need login. Visitors can add a general map pin with a title, details, and an optional image. Clicking a pin opens a card on the map with the title, details, image, distance, and time added. The pin form opens on the map after the pin is placed. Before save, the form lists nearby pins so the visitor can check what is already there. The map is treated as a cartesian plane. Pins with the same place name in the same 200 m area show as one item. A new pin cannot be saved within 25 m of an existing pin, and the same place name cannot be saved again in that area. Pins are saved by a separate API in SQLite, so a static frontend still needs that API to load and store them. The API returns only pins inside the visitor’s current area. Other visitors using the same API can see those pins. The API limits how many new pins one visitor can save in a short window.
- Desktop keeps a left rail with search, layer chips, and the nearby list. Phone shows search and chips over the map and a nearby sheet at the bottom.
- Pins can note ordinary places, including titles that mention checkpoint or LTO. Those pins stay on the map, but comments and reactions stay closed until you review them. Any signed-in visitor can still tap **Still accurate** on those pins once per week to vouch the note is current, if they are in the current 20 km area. Confirmations show how many people agreed this week, how long ago the pin was last checked, and earn 2 EXP. **It changed** lets a signed-in visitor in the current 20 km area update the pin details.
- Adding a pin earns 10 EXP. Adding a photo to your pin earns 5 more. Confirming someone else’s pin earns 2. After log-in, the header shows your EXP, badge count, and the next badge. The header switches **Map**, **This week**, and **Rewards**. Guests can open **This week**. **Rewards** asks for login. **Rewards** lists 20 badges unlocked by EXP, from Pathfinder at 10 EXP to TekaTeka ace at 1000 EXP, plus how EXP is earned. Badges stay once earned. **This week** ranks pins, photos, and confirms since Tuesday 6 AM Manila and resets each week.
- Each pin starts with 3 points. A signed-in visitor can upvote or downvote someone else’s pin once. An upvote adds 1. A downvote subtracts 1 and means the pin is outdated, wrong, or harmful. The pin card shows upvote, score, and downvote in one row. When the pin score reaches 0, the pin leaves the map and the location panel changelog records that it was removed due to votes. Detail updates also appear in the changelog.
- Only the pin creator can add one photo, at save or later from the pin card. The photo should show this place, with no faces, plates, or screenshots. The server re-encodes the photo and does not keep the original camera metadata.
- A signed-in visitor can comment on a pin and reply once. Comments and replies can take a reaction. A comment or reply can include one JPEG, PNG, or WebP photo of the place, with no faces, plates, or screenshots. The server re-encodes that photo.
- The app records a short activation funnel: location prompt, location granted, map opened, pin opened, then confirm or save. Sign-up happens when a guest rates, adds a pin, or comments. Event payloads do not include coordinates. After the first successful **Still accurate**, the pin card asks once, optional: **Was this pin still accurate?**

## Brand Commitments

Product name: TekaTeka. The requested visual reference is the Stitch screens for location entry and the Philippines map.

## Evidence on Hand

- Current app source under `src/`.
- User-provided Maps.me screenshot used as the layout reference.
- No testimonials, usage metrics, or official place photography.

## Product Principles

- Location comes first: the panel answers where the visitor is.
- Nearby places are searchable after the current area is known.
- The map remains a Philippines map, with pan limits around the archipelago.
- Copy stays factual and short.

## Accessibility & Inclusion

The nearby list, search, and map controls must be usable by keyboard. If location is denied, the page keeps asking and still offers Browse Metro Manila.
