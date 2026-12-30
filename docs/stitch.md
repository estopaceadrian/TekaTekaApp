# TekaTeka Stitch spec

Use this file in [Google Stitch](https://stitch.withgoogle.com). Import `DESIGN.md` first as the design system. Then generate one screen at a time, starting with **Map**. Keep later screens on that same system.

Product rules stay in `PRODUCT.md` and `docs/spec.md`. This file is the screen spec for Stitch.

## How to generate

1. Create a Stitch project named TekaTeka.
2. Import `DESIGN.md`.
3. Paste one screen prompt below.
4. Generate desktop first, then the phone variant of the same screen.
5. Do not add streaks, mascots, a country catalog, or a weekly board in the side panel.

Shared chrome after login and location:

- Header row: TekaTeka mark and name on the left. EXP pill, badge count, next badge, and **Log out** on the right.
- Section row: **Map**, **This week**, **Rewards**.
- Copy stays factual and short.

Sample place: Dagupan City. Sample account: demo, 2 EXP, 0 of 20 badges, next badge Pathfinder.

---

## 1. Landing

Log in or create an account for TekaTeka. The map stays closed until the visitor is signed in.

**PLATFORM:** Web, desktop and phone

**PAGE STRUCTURE:**
1. **Page:** Centered stack on cool paper. No map.
2. **Brand:** Green pin mark, then **TekaTeka**.
3. **Lede:** Log in or create an account. The map opens after your area is known.
4. **Form:** Tabs **Log in** and **Create account**. Username, password with show/hide, primary **Log in**.
5. **Register state:** Same form, username hint **3–20 letters, numbers, or underscore.**, primary **Register**.

**CONTENT:** Username demo. Empty password field. Error line if login fails.

---

## 2. Location gate

Ask for location after login. The map stays closed.

**PLATFORM:** Web, desktop and phone

**PAGE STRUCTURE:**
1. **Header:** TekaTeka mark, EXP HUD, **Log out**. No section nav yet.
2. **Main:** **Allow your location**. Allow location to open the map on your current area. Then open a nearby pin, or add one.
3. **Action:** Primary **Use my location**.
4. **Denied variant:** **Location is off**. Allow location for this site, then try again. The map opens only after your area is known. Device steps. Warn that Facebook, Instagram, TikTok, LINE, or Viber in-app browsers often block location.
5. **Unavailable variant:** **Location is unavailable**. This browser could not read your location. Try again from a browser that can share location.

---

## 3. Map

Home surface. Show the current area and nearby pins.

**PLATFORM:** Web, desktop-first. Also generate a phone frame.

**PAGE STRUCTURE:**
1. **Header:** Brand, EXP HUD for demo · 2 EXP · 0/20 · Next: Pathfinder, **Log out**.
2. **Section nav:** **Map** active, **This week**, **Rewards**.
3. **Left panel:** Dagupan City, You are here. Compact primary **Add pin** beside secondary **Find city**. Then **Pins to confirm**: first row EXP stall, 1.2 km away · Still accurate · +2 EXP. Two quieter nearby pins. City pin list with title, details, score, distance, time. **Changelog** at the bottom: Pin changes in this area.
4. **Map:** Street-level OpenStreetMap of Dagupan, visitor dot, nearby pins, **My location**, map **Add pin**.
5. **Phone:** Collapsed 52px rail with Dagupan City and pin count. Expanded panel covers most of the map. No weekly board on the rail or in the panel.

**CONTENT:** Pins such as Night market, Covered court, Photo stall. Distances 1.2 km, 3.1 km, 5.2 km. Changelog: Covered court, Details updated · 16h ago.

**DO NOT:** Put This week, rank, or EXP totals at the bottom of the side panel.

---

## 4. Find city

Browse nearby cities from the current province.

**PLATFORM:** Web, desktop and phone

**PAGE STRUCTURE:**
1. **Same header and Map section** as the Map screen.
2. **Panel:** Province name Pangasinan. Nearby city count. Search field **Find city**.
3. **List:** Dagupan City marked Here, then nearby cities with distance and pin count.
4. **Pins to confirm** stays above the city list.

---

## 5. Add pin

Place a pin, check nearby pins, then save.

**PLATFORM:** Web, desktop and phone

**PAGE STRUCTURE:**
1. **Panel:** **Cancel add pin** and **Find city**. Hint: Tap a pin to preview on the map, then click the map to place yours.
2. **Map form after click:** Nearby pins within 500 m. Category, Title, Details, Photo (optional). Primary **Save pin · +10 EXP**, or **Save pin · +15 EXP** when a photo is attached.
3. **Photo hint:** Photo of this place. No faces, no plates, no screenshots.
4. **Duplicate error:** A pin with this place name is already in this area. Or a pin is already at this spot.

---

## 6. Pin card

Open one nearby pin on the map.

**PLATFORM:** Web, desktop and phone

**PAGE STRUCTURE:**
1. **Map remains visible** behind or beside the card. Phone uses a bottom sheet.
2. **Card head:** Category badge, title, close.
3. **Body:** Optional photo, details, author · distance · time.
4. **Votes:** Upvote, score such as 3 pts, downvote in one row.
5. **Freshness:** 1 person confirmed this week. Checked 16h ago. Primary **Still accurate**. Secondary **It changed**.
6. **Social:** Reactions, quiet **Report**, comments and one-level replies. A comment can include one photo.
7. **Nearby prompt variant:** You are near Night market. Still accurate? **Open pin**, **Dismiss**.
8. **After first confirm:** Was this pin still accurate? **Yes**, **No**, **Skip**.

**CONTENT:** Night market. Night market by the river. 3 pts. 0.4 km away. 2d ago.

---

## 7. This week

Weekly EXP board. This is its own section, not a panel widget.

**PLATFORM:** Web, desktop and phone

**PAGE STRUCTURE:**
1. **Same header.** **This week** is the active section. Map workspace is hidden.
2. **Page:** Centered column. Headline **This week**. Meta: You are #6 · 2 EXP · resets Tue 6 AM.
3. **Board:** Ranked rows with rank, username, score. Highlight demo.
4. **Empty:** No scores yet. Add or confirm a pin.
5. **Loading:** Loading this week…
6. **Error:** Leaderboard unavailable.

**CONTENT:**
1. later1798552578840 · 15 EXP
2. expbadge1798543587 · 10 EXP
3. photo1798552492501 · 10 EXP
6. demo · 2 EXP

---

## 8. Rewards

Badge page for the signed-in account.

**PLATFORM:** Web, desktop and phone

**PAGE STRUCTURE:**
1. **Same header.** **Rewards** is the active section. Map workspace is hidden.
2. **Page:** Headline **Rewards**. 2 EXP. demo · 0 of 20 badges.
3. **Next badge:** Pathfinder, 2 of 10 EXP, progress meter.
4. **Earn chips:** +10 EXP pin, +5 EXP photo, +2 EXP confirm.
5. **Groups:** Trail, Town, Region, Atlas. Two-column badge tiles with mark, name, and EXP progress.
6. **Trail badges:** Pathfinder 10, Street scout 25, Barangay walker 40, Local guide 60, Place keeper 80.

**DO NOT:** Show Rewards as a modal over the map.

---

## 9. Badge unlock

Interrupt only when a new badge is earned.

**PLATFORM:** Web, desktop and phone

**PAGE STRUCTURE:**
1. **Dialog over the current section.** Badge mark, badge name, Reached 10 EXP.
2. **Action:** Close.

---

## Phone notes

- Width about 390px.
- Header keeps the pin mark, 2 EXP, and **Log out**.
- Section nav stays under the header.
- Map starts with the slim left rail.
- Pin card is a bottom sheet.
- This week and Rewards stay full pages with the same header.
