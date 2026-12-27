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
- Side panel shows the visitor’s current city or area and a searchable list of nearby Philippine cities and municipalities.
- The page asks for location first. The map stays closed until the current area is known.
- After location is known, the map opens close on the visitor and stays scoped to the current area, about 20 km around them. The opening view is street-level, not the full area zoomed out.
- If location permission is denied or unavailable, the page keeps asking and does not open a country-wide map.
- Stack is Vite, React, TypeScript, Leaflet, and react-leaflet.
- Place names and coordinates come from a bundled cities/municipalities dataset.
- Visitors can add a general map pin with a title and details. Other visitors using the same app server can see those pins.
- Pins are for places and notes. They are not checkpoint or enforcement reports.

## Brand Commitments

Product name: TekaTeka. The requested visual reference is a Maps.me-style split layout: header, left panel, and a large map.

## Evidence on Hand

- Current app source under `src/`.
- User-provided Maps.me screenshot used as the layout reference.
- No testimonials, usage metrics, or official place photography.

## Product Principles

- Location comes first: the panel answers where the visitor is.
- Nearby places stay searchable even when geolocation is off.
- The map remains a Philippines map, with pan limits around the archipelago.
- Copy stays factual and short.

## Accessibility & Inclusion

The location panel, search, nearby list, and map controls must be usable by keyboard. Location permission is optional; denial must not block the map.
