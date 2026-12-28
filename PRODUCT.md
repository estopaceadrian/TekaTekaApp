# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People in the Philippines who open TekaTeka in a browser and need to see where they are, with nearby cities and municipalities on a map.

## Product Purpose

The home page is a map of the Philippines with a side panel for the visitor’s location. Success is: the visitor can see their current city or area, search nearby cities and municipalities, and move the map to a selected place.

## Positioning

TekaTeka’s home surface is a location-first Philippines map. The side panel is the visitor’s own location and nearby local places, not a country catalog.

## Operating Context

Used in a desktop or mobile browser. The page asks for geolocation, then names the nearest Philippine city or municipality and lists nearby places. OpenStreetMap tiles provide the basemap.

## Capabilities and Constraints

- Home page is the map layout only. The earlier know-your-rights card is not shown on home.
- The left panel shows the visitor’s current city or area. It can expand from the province to nearby cities, then to the pins in each city.
- The page asks for location first. The map stays closed until the current area is known.
- After location is known, the map opens close on the visitor and stays scoped to the current area, about 20 km around them. The opening view is street-level. **My location** returns the map to the visitor.
- If location permission is denied or unavailable, the page keeps asking and does not open a country-wide map.
- Stack is Vite, React, TypeScript, Leaflet, and react-leaflet.
- Place names and coordinates come from a bundled cities/municipalities dataset.
- Visitors can add a general map pin with a title, details, and an optional image. Clicking a pin opens a card on the map with the title, details, image, distance, and time added. The pin form opens on the map after the pin is placed. Before save, the form lists nearby pins so the visitor can check what is already there. The map is treated as a cartesian plane. Pins with the same place name in the same 200 m area show as one item. A new pin cannot be saved within 25 m of an existing pin, and the same place name cannot be saved again in that area. Pins are saved by a separate API in SQLite, so a static frontend still needs that API to load and store them. The API returns only pins inside the visitor’s current area. Other visitors using the same API can see those pins. The API limits how many new pins one visitor can save in a short window.
- The location panel stays on the left on desktop and phone. It can collapse to a slim rail and expand to the full location tree.
- Pins can note ordinary places, including titles that mention checkpoint or LTO. Those pins stay on the map, but comments and reactions stay closed until you review them. Any signed-in visitor can still tap **Still accurate** on those pins once per week to vouch the note is current; confirmations show how many people agreed this week and earn light points.
- Adding a pin earns 10 points. Adding a photo to your pin earns 5 more. Confirming someone else’s pin earns 2. Points show in the header after log-in. Tap your name to open **Rewards**: titled progress tracks (adding pins, photos, confirming pins, this week), the full badge list, and how points are earned. Badges stay once earned (first pin, photo proof, map contributor, trusted reporter, good eye, regular confirmer, trusted confirmer, week leader). The location panel shows a weekly **This week** board (pins, photos, and confirms since Tuesday 6 AM Manila) that resets each week.
- Only the pin creator can add one photo. The server re-encodes the photo and does not keep the original camera metadata.

## Brand Commitments

Product name: TekaTeka. The requested visual reference is a Maps.me-style split layout: header, left panel, and a large map.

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

The location panel, search, nearby list, and map controls must be usable by keyboard. If location is denied, the page keeps asking and does not open the map.
