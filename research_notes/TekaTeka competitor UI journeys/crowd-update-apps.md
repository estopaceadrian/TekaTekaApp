# Crowd-update apps: GasBuddy, Foursquare/Swarm, and Moovit

Research date: 29 December 2026. Scope is UI, components, marketing, and user journey. Primary sources preferred. Screenshots were not visually inspected; UI claims come from official help copy, store listings, version notes, and cited teardowns. Uncertainty is marked.

TekaTeka context used for the last section: location-first Philippines map web app; header, left panel, map; nearby cities; map pins with optional photos; weekly confirm; up/down votes; EXP and 20 badges. Confirm UI already shows “Checked Xm ago” and weekly agree counts (`src/features/pins/PinConfirmBar.tsx`). Vote UI shows score, up/down counts, and a 0-score removal path (`src/features/pins/PinVoteBar.tsx`, `PRODUCT.md`).

---

## What is each app's first-run and core loop?

### Takeaway
Each app starts from a location visit, then turns that visit into a local fact the next person can use. GasBuddy’s loop is nearby prices → confirm or report → credits/points. Swarm’s loop is arrive → check in → optional tip/photo/place confirm → coins, stickers, mayorship, timeline. Moovit’s loop is nearby stop or line → live status → one-tap report/confirm/update → favorites and alerts. Foursquare City Guide is gone; as of 2026 the consumer Foursquare surface is Swarm.

### Cited Findings
- GasBuddy’s iOS listing (updated 1 Dec 2026, version 702.11.27105) says the community finds and reports gas prices; users search fuel, sort by price, location, or amenities, and help others by reporting a price or reviewing a station. — [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)
- GasBuddy official help (updated 9 Sep 2026): in the app, tap the existing price or **Report Price** if no current price is listed; enter the current price or confirm the price; tap **SUBMIT**. Station name → station details → **Report Prices** is the alternate path. — [Reporting Prices](https://help.gasbuddy.com/hc/en-us/articles/17437148399511-Reporting-Prices)
- GasBuddy marketing (8 Mar 2021, still the official community explainer): with Locations on, GasBuddy shows closest stations; tap station → **report prices** → confirm prices or update them if no longer accurate; points can be used for daily gas prize drawings. Prices at one station can change up to 3 times a day. — [The Power of Community](https://www.gasbuddy.com/go/power-of-community)
- GasBuddy iOS version notes, 8 Oct 2026 (702.8.26903): new onboarding preferences for Location Services, location-based ads, app tracking, and more; Daily Spin & Win wheel moved to the home screen. — [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)
- A 2026 secondary walkthrough says first launch requests location; if the user declines, they can still search by ZIP. It also says no account is required to search prices. This is not official GasBuddy copy. — [Clear Tech Guide, 20 Nov 2026](https://cleartechguide.com/apps-software/how-to-use-gasbuddy-to-find-cheap-gas-nearby/)
- Foursquare City Guide mobile app was sunset 15 Dec 2024; web followed 28 Apr 2025. Foursquare directs remaining consumer use to Swarm. City Guide tips, ratings, photos, and check-in history appear on venue pages in Swarm. — [City Guide Sunset](https://foursquare.com/city-guide-sunset/)
- Swarm iOS listing (version 7.0.45, 19 Dec 2026): one-tap check-ins; add photos and friends; private or public; search nearby places; bookmark lists; timeline; social map; badges, streaks, mayorships; reminders to check in on arrival. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Swarm official check-in help (updated 17 Nov 2025): tap the check-in icon at bottom right; add photo, comment, friend, or sticker; place details show friends’ public check-ins; Timeline → Map shows previous nearby check-ins as pins. — [Swarm check-ins](https://support.foursquare.com/hc/en-us/articles/12534514074012-Swarm-check-ins)
- Swarm iOS 7.0.34 (24 Mar 2026): “Updated onboarding with easier friend discovery and guided first check-in.” — [Swarm App Store version history](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Swarm iOS 7.0.43/7.0.44 (28 Oct 2026): “Help confirm new places: Confirm newly added places when you check in or directly from the map”; Placemaker badge and stats on Profile. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Moovit official Getting Started (updated 29 Dec 2026): three bottom tabs. **Directions** plans a trip and shows Favorites and recent trips. **Stops** is the map of stations around you; tap a station for lines and next arrivals (real-time in green, scheduled in black). **Lines** searches a line, stops, map route, and arrivals. — [Getting Started with Moovit](https://support.moovitapp.com/hc/en-us/articles/211391869-Getting-Started-with-Moovit)
- Moovit crowding help (feature from Android 5.70, June 2020; article updated 9 Oct 2025): Station View shows crowdedness from user reports in the last 10 minutes. Report from Quick Actions → Report → Report crowdedness status. Confirm with checkmark; timestamp becomes “Now”. Update with X, then pick a new status. — [Moovit crowding reports](https://support.moovitapp.com/hc/en-us/articles/360022062080-Ver-5-70-Know-in-real-time-how-crowded-your-station-next-bus-are-and-help-others-know-by-self-reporting)
- A 16 Sep 2025 teardown of one Moovit first-run recorded: splash, welcome/terms, feature carousel, location selection, notification primer, system notification prompt, tracking prompt, then a closable Moovit+ paywall. The teardown itself says this is one recording on one date. — [Shotik Moovit onboarding teardown](https://shotik.app/teardowns/moovit)
- Moovit iOS listing (fetched Dec 2026): real-time arrivals, alerts, live navigation, “Community-Powered Insights” from user-reported station conditions, disruptions, and schedules; favorites for regular routes. Latest listed update 5.208.0 emphasizes Moovit+ AI features, not crowd reporting. — [Moovit App Store](https://apps.apple.com/us/app/moovit-bus-transit-tracker/id498477945)

### Inferences
- GasBuddy’s first useful screen is a nearby price list, not a blank map. The contribution is a number plus a freshness action (confirm or replace).
- Swarm turns presence into a personal log first, then into a public place fact (tip, photo, new-place confirm). Contribution is optional after the check-in.
- Moovit’s crowd fact is short-lived status on a station or line the rider is already looking at. The confirm/update controls sit on the same detail screen as the status.
- City Guide’s sunset means 2026 “Foursquare” consumer UX research should treat Swarm as the live app, plus Placemaker tools for trusted editors.

### Gaps
- No official GasBuddy or Swarm first-run screenshot walkthrough was fetched; first-run details for those two apps are incomplete beyond store notes and secondary guides.
- Moovit’s 2025 teardown may not match the 5.208.0 (late Dec 2026) first-run. Current Moovit onboarding was not re-recorded.
- Whether Moovit still shows the 2020 crowding confirm/X UI in the Dec 2026 build is not confirmed by a 2026 screenshot. The help article is still published (updated Oct 2025).
- swarmapp.com returned almost no marketing copy when fetched on 29 Dec 2026.

---

## Which components carry nearby discovery, place detail, price/status freshness, confirm/update, and rewards?

### Takeaway
Nearby discovery is a sorted local list or map of stops, not a country catalog. Place detail holds the fact, the age of the fact, and the confirm/update action together. Rewards live in a separate score, streak, badge, or draw surface that the header or a dedicated tab can open.

### Cited Findings

**Nearby discovery**
- GasBuddy: with location on, closest stations appear automatically. Users can search fuel type and sort by price, location, or amenities. — [Power of Community](https://www.gasbuddy.com/go/power-of-community); [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)
- GasBuddy iOS notes, 30 Sep 2026: Flash Deals can be found and activated from the Find Gas tab. — [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)
- A 2026 secondary guide describes Find Gas, search, fuel type, distance filter, sort by price, then a station card with brand, address, price, distance, and a gray timestamp such as “15m ago” or “2h ago.” Treat as secondary, not official. — [Clear Tech Guide](https://cleartechguide.com/apps-software/how-to-use-gasbuddy-to-find-cheap-gas-nearby/)
- Swarm: place search for nearby coffee, restaurants, parks; Discovery tab added in the July 2025 iOS redesign (7.0.23, 29 Sep 2025 notes). Explore Map V2 (7.0.36, 4 May 2026) added Discover (personalized places nearby), Events, Swarming Now, and You. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Swarm 7.0.37 (19 May 2026): bubble-text callouts and time-aware quick search pills on the discovery map. 7.0.27: “Search this area” on the Explore map. — [Swarm App Store version history](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Moovit Stops tab: map of stations around you; tap station for lines and next arrivals. Real-time arrivals green; scheduled black. — [Getting Started with Moovit](https://support.moovitapp.com/hc/en-us/articles/211391869-Getting-Started-with-Moovit)
- Moovit 2021 crowding launch: station crowdedness shown on Station Details and Stations Nearby for 10 minutes; line crowdedness shown on Suggested Routes, Itinerary, Route Preview, Stations Nearby, and Station Details. — [Moovit crowding press release, June 2021](https://moovit.com/press-releases/moovit-crowding-report/)

**Place / station detail**
- GasBuddy: tap station name in the price list to open station details, then Report Prices. Station reviews are a second contribution on the same place. — [Reporting Prices](https://help.gasbuddy.com/hc/en-us/articles/17437148399511-Reporting-Prices); [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)
- Swarm: venue pages hold lists (7.0.40), subvenues, events, reservation/delivery where available, tips, ratings, and friends’ check-ins. 7.0.35 improved business info, ratings, and links on the venue page. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082); [Swarm check-ins](https://support.foursquare.com/hc/en-us/articles/12534514074012-Swarm-check-ins)
- Foursquare ratings help (updated 17 Nov 2025): business listing shows an out-of-10 score on the right, plus humanized lines such as “People like this place.” Some pages have no rating when data is insufficient. — [Location Ratings](https://support.foursquare.com/hc/en-us/articles/14901172915100-Location-Ratings)
- Moovit Station View: crowdedness levels, Report on the Quick Actions bar, checkmark to confirm, X to update. — [Moovit crowding reports](https://support.moovitapp.com/hc/en-us/articles/360022062080-Ver-5-70-Know-in-real-time-how-crowded-your-station-next-bus-are-and-help-others-know-by-self-reporting)

**Freshness**
- GasBuddy help does not name the timestamp UI. Official help does say app-submitted prices outweigh web prices because the reporter is more likely nearby, and visitor (signed-out) prices display only if there are no current prices. — [Reporting Prices](https://help.gasbuddy.com/hc/en-us/articles/17437148399511-Reporting-Prices)
- Secondary 2026 guide: gray timestamp under the price; a two-day-old stamp should be treated as an estimate. — [Clear Tech Guide](https://cleartechguide.com/apps-software/how-to-use-gasbuddy-to-find-cheap-gas-nearby/)
- Moovit: crowdedness is shown only from reports in the last 10 minutes; confirm updates the timestamp to “Now.” — [Moovit crowding reports](https://support.moovitapp.com/hc/en-us/articles/360022062080-Ver-5-70-Know-in-real-time-how-crowded-your-station-next-bus-are-and-help-others-know-by-self-reporting)
- Foursquare Places `date_refreshed` is a data-product field for last trustworthy confirmation from trusted sources, Swarm user content, or Placemaker edits; automated system changes no longer refresh it. This is dataset documentation, not a consumer screen. — [FSQ OS Places release notes](https://docs.foursquare.com/data-products/docs/fsq-os-places-release-notes)

**Confirm / update**
- GasBuddy: tap existing price → confirm or enter a new price → SUBMIT. If the price is wrong, report the accurate one so the algorithm can separate good and bad prices. — [Reporting Prices](https://help.gasbuddy.com/hc/en-us/articles/17437148399511-Reporting-Prices)
- Moovit: checkmark confirms; X then a new status updates. — [Moovit crowding reports](https://support.moovitapp.com/hc/en-us/articles/360022062080-Ver-5-70-Know-in-real-time-how-crowded-your-station-next-bus-are-and-help-others-know-by-self-reporting)
- Swarm: confirm newly added places at check-in or from the map (Oct 2026). Missed check-in suggestions: tap to confirm you were there, or dismiss. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082); [Swarm check-ins](https://support.foursquare.com/hc/en-us/articles/12534514074012-Swarm-check-ins)
- Swarm tips: upvote for agreement; downvote reserved for outdated or offensive content. Report tip via three dots → spam, offensive, or outdated. — [Tips](https://support.foursquare.com/hc/en-us/articles/14902904259484-Tips)

**Rewards**
- GasBuddy credits (help updated 2 Dec 2026): earned by reporting prices and completing challenges; up to 1,000 credits per day from price reports; credits enter the Daily Draw. Stats include all-time credits, credits today, unused credits, overall rank, consecutive days reporting. US users without a Win menu item see a trophy near the bottom. — [About Credits](https://help.gasbuddy.com/hc/en-us/articles/17437570603543-About-Credits)
- GasBuddy points / Rewards (help updated 16 Oct 2026): US only. Balance on Home under Find Gas, and on Rewards. Earn via games, receipts, deals, challenges, dining. Daily streak; after a 3-day streak, a bonus points wheel. Points expire after 90 days of inactivity. — [Earning Points](https://help.gasbuddy.com/hc/en-us/articles/29970678057751-Earning-Points)
- GasBuddy iOS notes, 6 Jul 2026: Home tab tracks points progress and how close the user is to unlocking gas savings. — [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)
- Swarm: coins on every check-in, more for photos, friends, new places, or streaks; mayorship for most check-ins in 30 days; stickers from Collectible Categories; sticker upgrades once per week, reset Sunday midnight. — [Fun with Swarm](https://support.foursquare.com/hc/en-us/articles/21163361393948-Fun-with-Swarm-Coins-Mayorship-Collectibles-and-Stickers)
- Swarm listing: badges for daily check-ins, new cities, new places; keep the streak alive. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Moovit rider app store copy does not advertise points or badges for crowding reports. Mooviter Editor badges exist for mapping work, including First Activity, Moderator, and Top Mooviter of the Month. — [Moovit App Store](https://apps.apple.com/us/app/moovit-bus-transit-tracker/id498477945); [Moovit Community & Support](https://support.moovitapp.com/hc/en-us/articles/207695099--Community-Support-Connecting-and-Growing)

### Inferences
- The highest-leverage component is a detail card that shows the fact, how old it is, and a one-tap confirm or replace. GasBuddy and Moovit both put that action on the fact itself.
- Nearby discovery works when the list is already scoped to the visitor’s area and sortable by the decision the user came to make (price, distance, arrival time).
- Rewards that sit on Home (GasBuddy points progress, daily spin) create a return reason even when the user did not come to contribute.
- Moovit keeps casual rider reports separate from the heavier Mooviter editor. Casual users confirm status; trusted editors change the map.

### Gaps
- Official GasBuddy help does not document the timestamp label, color, or stale-price treatment. Timestamp wording comes from a secondary 2026 guide.
- App Store and Play screenshot galleries were not visually reviewed, so layout, iconography, and exact button placement are not documented here.
- Current Swarm venue-page layout after the 2025–2026 redesign is only partly described in version notes.
- Whether Moovit rider reports earn any in-app reputation in 2026 is not stated in the store listing or crowding help.

---

## How do they market savings, accuracy, community, or status?

### Takeaway
GasBuddy markets money saved and community price-spotting. Swarm markets memory, privacy, verified place data, and status (badges, streaks, mayor). Moovit markets confidence while riding: real-time arrivals, alerts, and community-reported conditions. Status marketing is strongest on Swarm; savings marketing is strongest on GasBuddy; Moovit’s crowd pitch is “help the next rider,” not a score.

### Cited Findings
- GasBuddy homepage (fetched 29 Dec 2026): “no one should pay full price at the pump”; “100 million downloads & counting”; save up to 33¢/gal with Pay with GasBuddy+; homepage counters include 900M searches for cheap gas and card-savings totals. Testimonials pair a first name with “Saved $…”. — [gasbuddy.com](https://www.gasbuddy.com)
- GasBuddy iOS/Play copy: “Our community is powered by drivers like you! We rely on GasBuddies to find and report gas prices.” Reporting a price or reviewing a station helps other drivers. Rewards copy: “Saving is a destination.” — [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683); [GasBuddy Google Play](https://play.google.com/store/apps/details?hl=en&id=gbis.gbandroid)
- GasBuddy community post: members report prices because they want to help others save money; shared frustration of overpaying or driving past a cheaper station. — [Power of Community](https://www.gasbuddy.com/go/power-of-community)
- GasBuddy Daily Draw: “$100 in free gas every day”; 1,000 credits per entry; US and eligible Canada, excluding Quebec. — [Daily Draw](https://help.gasbuddy.com/hc/en-us/articles/27606262100759-Daily-Draw)
- Swarm iOS listing: “the original check-in and travel app that turns your daily journeys into a personal location history, social map, and travel journal.” Accuracy claim: every place comes from Foursquare’s verified POI database; “the same data that powers Uber, Apple, and Airbnb.” Status: badges, streaks, mayorships. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Swarm Google Play (updated 17 Dec 2026) repeats the same positioning and adds “Win Mayorships: Become the Mayor of your favorite spots when you visit them the most in the last 30 days.” Play rating shown as 4.6 from 419K reviews; 10M+ downloads. — [Swarm Google Play](https://play.google.com/store/apps/details?hl=en_US&id=com.foursquare.robin)
- Apple Editors’ Choice blurb on the Swarm listing: Swarm helps you remember where you’ve been; see where you and friends checked in; view tips from others who visited before. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Placemaker marketing: “guardians and curators” of the Places dataset; 10 levels; add and improve places to level up and gain influence. — [Placemakers](https://opensource.foursquare.com/placemaker/)
- Moovit iOS listing: “world’s #1 urban mobility app”; real-time arrivals so riders can “plan your trips with confidence”; community-powered insights from user-reported issues; “over 930 million users in more than 3,400 cities.” — [Moovit App Store](https://apps.apple.com/us/app/moovit-bus-transit-tracker/id498477945)
- Moovit Google Play (updated 27 Dec 2026): same feature list; 3.8 stars, 1.54M reviews, 100M+ downloads, Editors’ Choice. — [Moovit Google Play](https://play.google.com/store/apps/details?hl=en_US&id=com.tranzmate)
- Moovit 2021 crowding launch framed the feature as riders helping one another, filling the gap where agencies lack crowd counters. A Moovit executive cited 720,000+ Mooviter editors as proof people contribute to the common good. That headcount is a 2021 claim. — [Moovit crowding press release](https://moovit.com/press-releases/moovit-crowding-report/)
- Moovit 2020 community post: “Be a local hero”; report a schedule change, photo welcome; or join Mooviters and edit in Moovit Editor. — [Be a local hero](https://updates.moovit.com/be-a-local-hero-your-1-minutes-can-make-a-difference/)
- Store-rating split as of late Dec 2026: GasBuddy iOS 4.7 / 448K ratings vs Google Play 2.8 / 813K reviews. Swarm iOS 4.2 / 8.5K vs Play 4.6 / 419K. Moovit iOS 4.6 / 62K vs Play 3.8 / 1.54M. These are listing snapshots, not product-quality scores. — [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683); [GasBuddy Google Play](https://play.google.com/store/apps/details?hl=en&id=gbis.gbandroid); [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082); [Swarm Google Play](https://play.google.com/store/apps/details?hl=en_US&id=com.foursquare.robin); [Moovit App Store](https://apps.apple.com/us/app/moovit-bus-transit-tracker/id498477945); [Moovit Google Play](https://play.google.com/store/apps/details?hl=en_US&id=com.tranzmate)

### Inferences
- GasBuddy’s public story is savings first, community second. The homepage leads with price and card discounts; crowd reporting is the supply chain behind the price.
- Swarm sells identity and memory. Accuracy is borrowed from Foursquare’s B2B place graph, then reinforced with “confirm new places.”
- Moovit sells trip confidence. Crowd reports are a supporting proof point in store copy, while 2026 release notes push paid AI routing.
- Named savings testimonials and download counts are GasBuddy’s trust devices. Swarm uses partner-brand proof (Uber, Apple, Airbnb). Moovit uses scale (cities, users) and agency collaboration.

### Gaps
- No 2026 official GasBuddy page was found that leads with “accuracy” as the headline; accuracy appears in help copy about wrong prices.
- Homepage savings counters on gasbuddy.com have no visible as-of date in the fetched text.
- Paid social, TV, or Philippines-specific campaigns were not researched.
- The 720,000 Mooviter figure is from 2021; a current official headcount was not found.

---

## How do they handle stale data, votes, reports, and contributor reputation?

### Takeaway
Stale crowd facts are handled by showing age, inviting a confirm or replace, and sometimes expiring the fact. Votes are used more for tips and place-edit review than for live prices. Reputation is local and recent: GasBuddy 30-day leaderboards, Swarm mayorship over 30 days, Placemaker and Mooviter levels. Abuse controls include location weighting, visitor-price limits, Rapid Fire, and downvote-for-outdated rules.

### Cited Findings

**Stale data**
- GasBuddy: if a price is wrong, report the accurate one; more accurate prices improve the service. App prices outweigh web prices. Signed-out visitor prices show only when no current price exists. — [Reporting Prices](https://help.gasbuddy.com/hc/en-us/articles/17437148399511-Reporting-Prices)
- GasBuddy community copy: confirm or update if prices are no longer accurate; prices can change up to 3 times a day. — [Power of Community](https://www.gasbuddy.com/go/power-of-community)
- Moovit: user crowdedness is shown only if reported within 10 minutes; confirm resets the timestamp to “Now”; X replaces the status. Where agency real-time crowding exists, Moovit shows the agency feed instead of user reports. — [Moovit crowding reports](https://support.moovitapp.com/hc/en-us/articles/360022062080-Ver-5-70-Know-in-real-time-how-crowded-your-station-next-bus-are-and-help-others-know-by-self-reporting); [Moovit crowding press release](https://moovit.com/press-releases/moovit-crowding-report/)
- Moovit service alerts (help updated 28 Dec 2026): red = severe / no service, yellow = moderate or minor, blue = other agency notices. Favoriting a line enables future alert notifications. — [Check a Line’s Service Status](https://support.moovitapp.com/hc/en-us/articles/212012025-Check-a-Line-s-Service-Status)
- Foursquare ratings: pages without enough data show no rating. — [Location Ratings](https://support.foursquare.com/hc/en-us/articles/14901172915100-Location-Ratings)
- FSQ OS Places (Dec 2026 notes): 1,766,269 places with unresolved flags. Flags mark suspected problems that still need corroboration. — [FSQ OS Places release notes](https://docs.foursquare.com/data-products/docs/fsq-os-places-release-notes)
- A 2022 GasBuddy iOS review says prices are occasionally wrong and that driving to a deal that does not exist is frustrating. This is one user report, not a measured error rate. — [GasBuddy App Store reviews](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)

**Votes and reports**
- Swarm tips: upvote = agreement; downvote = outdated or offensive, not taste. Report as spam, offensive, or outdated. — [Tips](https://support.foursquare.com/hc/en-us/articles/14902904259484-Tips)
- Swarm 7.0.37: new tip upvote push notification. 7.0.27: Opinionator rating prompts for venues visited. 7.0.32: radar notification to rate a venue, including without opening the app. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Placemaker tools: vote agree/disagree on pending data changes; review Details, Attributes, Chains, Categories, Flagged (open/closed, public/private). Flagged venues appear as orange pins; others as black. My Contributions filters Pending / Accepted / Denied. — [Get Started with the Placemaker Tools](https://docs.foursquare.com/data-products/docs/get-started-with-the-placemaker-tools)
- Moovit rider reports: crowding, and historically station/line service status with remarks. 2017 post describes Stations tab → station → 3-dot → Report service status. The 2017 entry path may have changed. — [Report Incidents, 2017](https://updates.moovit.com/report-incidents-conditions-in-stations-and-buses/)
- Moovit Editor moderation (updated 6 May 2026): Level 3+ may get instant approval on some submissions; other edits wait for Moovit review and lock while pending; agency changes always go to moderation; rejections include feedback. — [Moovit Moderation](https://support.moovitapp.com/hc/en-us/articles/19905198567186--Master-Your-Edits-The-Complete-Guide-to-Moovit-Moderation)

**Contributor reputation and abuse**
- GasBuddy in-app leaderboards: Price Report Leaderboard (good prices reported in your area) and Credits Leaderboard; 30-day rolling total; location on and reporting at the station required for price reports to count; ranking uses the member’s top 10 most reported stations and others reporting those same stations. — [Leaderboards help](https://help.gasbuddy.com/hc/en-us/articles/27606147295895-What-are-the-different-Leaderboards-and-how-are-they-determined)
- GasBuddy Top Spotters: last 30 days only; miss a day and it takes 30 consecutive reporting days to recover; location on and reporting at the station required. Article dated 6 Nov 2024. — [Top Spotters](https://help.gasbuddy.com/hc/en-us/articles/27606191793687-What-are-Top-Spotters)
- GasBuddy web Credits Leaderboards: All-Time, Thirty Day, Half Year, Consecutive Days. On 29 Dec 2026 the All-Time table showed “No entries found… Check back later.” — [gasbuddy.com/leaderboards](https://www.gasbuddy.com/leaderboards)
- Swarm mayorship: most check-ins in the last 30 days; one check-in per day counts; ties go to the reigning mayor; check-ins too close together or from third-party apps do not count. — [Fun with Swarm](https://support.foursquare.com/hc/en-us/articles/21163361393948-Fun-with-Swarm-Coins-Mayorship-Collectibles-and-Stickers)
- Swarm Rapid Fire: excessive check-ins in a short window or 24 hours withhold coins, stickers, and mayorships; also if check-in is faster than predicted travel or repeatedly far from the place. Sensitive categories such as medical centers award no coins. — [Checkin Issues](https://support.foursquare.com/hc/en-us/articles/14884420779804-Checkin-Issues)
- Placemakers: 10 levels; progress bar added in earlier FSQ OS notes; Swarm profile can show Placemaker badge and stats (Oct 2026). New Swarm places need name, category, address, then a dropped pin. Help warns against duplicates. — [Placemakers](https://opensource.foursquare.com/placemaker/); [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082); [How to Add Location](https://support.foursquare.com/hc/en-us/articles/14901627020444-How-to-Add-Location-to-Foursquare)
- Mooviter badges are framed as “a Sign of Trust” and regional expertise. Moderator badge is for reviewing pending city changes. — [Moovit Community & Support](https://support.moovitapp.com/hc/en-us/articles/207695099--Community-Support-Connecting-and-Growing)

### Inferences
- Freshness UI plus a confirm/replace action is the main stale-data pattern. Hard expiry (Moovit’s 10 minutes) fits fast-changing status. Soft age labels fit slower facts such as prices or place notes.
- GasBuddy does not ask the crowd to downvote a price. The correction path is to submit a better price, and the algorithm weighs nearby app reports more heavily.
- Swarm downvotes are a quality flag, not a popularity contest. That is closer to “this tip is outdated” than to TekaTeka’s pin score that can remove a pin at 0.
- Reputation that decays (30-day boards, 30-day mayorship) keeps status tied to recent local work. Lifetime badges still exist on Swarm and Mooviter profiles.
- Location-at-the-place is the shared trust rule: GasBuddy leaderboards, Swarm coin/mayorship distance checks, and Moovit “nearby users” crowding validation.

### Gaps
- GasBuddy’s exact stale-price display (hide, gray out, or keep with age) is not in official help.
- No official GasBuddy article was found that describes user votes on prices.
- Whether a Swarm tip downvote hides the tip, lowers rank, or only flags it is not stated.
- Moovit rider-report reputation, if any, is undocumented in the sources fetched.
- Current Mooviter level thresholds were only found in a Portuguese help article via search snippet; the English levels page was not fetched in full.

---

## What onboarding, empty states, and return-visit hooks do they use?

### Takeaway
Onboarding asks for location because nearby value depends on it, then gets the user to one successful local lookup. Empty or missing facts become a contribution prompt (“Report Price,” “Add a new place,” “Report crowdedness”). Return hooks are streaks, daily draws or spins, arrival reminders, favorites alerts, weekly or yearly recaps, and “this fact may be stale, confirm it.”

### Cited Findings

**Onboarding**
- GasBuddy Oct 2026: onboarding preferences for Location Services, location-based ads, app tracking, and more. — [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)
- GasBuddy privacy posts (2019): location features stay off until the user allows them; Drives is opt-in and off by default. A 2026 location disclosure still describes opt-out of precise location, with the note that location features then stop working. — [Empowering the Consumer](https://www.gasbuddy.com/go/empowering-the-consumer); [Location Collection Disclosure, 9 Sep 2026](https://help.gasbuddy.com/hc/en-us/articles/43372430159767-GasBuddy-Location-Collection-and-Sharing-Disclosure)
- Secondary 2026 guide: first launch asks for location; ZIP search remains if denied; account not required to browse prices. — [Clear Tech Guide](https://cleartechguide.com/apps-software/how-to-use-gasbuddy-to-find-cheap-gas-nearby/)
- Swarm Mar 2026: onboarding updated with easier friend discovery and guided first check-in. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Swarm help: enable check-in reminders in profile settings; historical suggestions appear if Swarm thinks you were somewhere and did not check in. — [Swarm check-ins](https://support.foursquare.com/hc/en-us/articles/12534514074012-Swarm-check-ins)
- Moovit teardown, 16 Sep 2025: location selection is the one onboarding question; notification primer before the system prompt; tracking prompt later; soft Moovit+ paywall. — [Shotik teardown](https://shotik.app/teardowns/moovit)
- Moovit Getting Started does not describe first-run screens; it describes the three tabs after the user is in. — [Getting Started with Moovit](https://support.moovitapp.com/hc/en-us/articles/211391869-Getting-Started-with-Moovit)

**Empty states**
- GasBuddy: if no current price is listed, the control is **Report Price** rather than a blank. — [Reporting Prices](https://help.gasbuddy.com/hc/en-us/articles/17437148399511-Reporting-Prices)
- Swarm add-place empty path: check-in (+) → Change location → scroll suggested places → **Add a new place** at the bottom of the list; then name, category, address, drop pin. — [How to Add Location](https://support.foursquare.com/hc/en-us/articles/14901627020444-How-to-Add-Location-to-Foursquare)
- Swarm 7.0.32: check-in suggestions empty state has a “Scan Photo” CTA. 7.0.33: Explore empty state clears when new results appear. 7.0.32: friends empty state supports pull-to-refresh. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Foursquare ratings empty: some pages show no rating until enough likes, tips, or visits exist; the help asks users to contribute. — [Location Ratings](https://support.foursquare.com/hc/en-us/articles/14901172915100-Location-Ratings)
- Moovit: if no crowding report exists in the last 10 minutes, the help says crowdedness is shown “when available.” The empty-state wording on that screen was not fetched. — [Moovit crowding reports](https://support.moovitapp.com/hc/en-us/articles/360022062080-Ver-5-70-Know-in-real-time-how-crowded-your-station-next-bus-are-and-help-others-know-by-self-reporting)
- FSQ OS notes: Swarm can surface nearby “unconfirmed” places during check-in. — [FSQ OS Places release notes](https://docs.foursquare.com/data-products/docs/fsq-os-places-release-notes)

**Return-visit hooks**
- GasBuddy: consecutive days reporting; miss a day and the count resets. Daily Draw entries refresh daily. Daily Spin on home (Oct 2026). Rewards-tab daily streak; 3-day streak unlocks a bonus wheel. Home tab shows points progress toward gas savings (Jul 2026). Points expire after 90 days with no points earned. — [Consecutive Days](https://help.gasbuddy.com/hc/en-us/articles/27606247187607-Consecutive-Days); [Daily Draw](https://help.gasbuddy.com/hc/en-us/articles/27606262100759-Daily-Draw); [Earning Points](https://help.gasbuddy.com/hc/en-us/articles/29970678057751-Earning-Points); [GasBuddy App Store](https://apps.apple.com/us/app/gasbuddy-find-pay-for-gas/id406719683)
- Swarm: arrival check-in reminders; missed-check-in suggestions; streaks; mayorship; sticker upgrade weekly reset; Monthly Recap redesign (Nov 2025); 2026 Year in Review in-app (19 Dec 2026); Trips auto-group out-of-town check-ins (Sep 2026). — [Swarm check-ins](https://support.foursquare.com/hc/en-us/articles/12534514074012-Swarm-check-ins); [Fun with Swarm](https://support.foursquare.com/hc/en-us/articles/21163361393948-Fun-with-Swarm-Coins-Mayorship-Collectibles-and-Stickers); [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Moovit: favorite a station or line for quick access; favorite a line to get major-change notifications; “Notify me about future service alerts to my line.” Live navigation alerts when it is time to get off. — [Getting Started with Moovit](https://support.moovitapp.com/hc/en-us/articles/211391869-Getting-Started-with-Moovit); [Service Status](https://support.moovitapp.com/hc/en-us/articles/212012025-Check-a-Line-s-Service-Status)
- A Google Play Swarm review from 26 Aug 2026 says a redesign felt unfamiliar and less fun; another from 27 Aug 2026 says confirm/cancel on a suggested check-in can disappear. These are individual reports after the 2025–2026 redesign. — [Swarm Google Play](https://play.google.com/store/apps/details?hl=en_US&id=com.foursquare.robin)
- GasBuddy Google Play reviews in 2026 complain about points redemption holds, survey failures, and game notifications. Play rating 2.8 is much lower than iOS 4.7. — [GasBuddy Google Play](https://play.google.com/store/apps/details?hl=en&id=gbis.gbandroid)

### Inferences
- The empty state that works for a crowd map is an invitation to supply the missing fact, placed where the fact would have been.
- Return hooks that match TekaTeka’s weekly confirm are Swarm’s streak/mayor windows and GasBuddy’s consecutive-day count. Both make “come back and do one small local action” visible.
- Arrival reminders and missed-visit suggestions convert a location visit into a contribution after the moment has passed. TekaTeka’s weekly confirm is a slower version of the same idea.
- Heavy first-run paywalls and repeated permission nags show up in competitor reviews as friction. Swarm reviews also show that a redesigned core loop can lose habitual users.

### Gaps
- Official empty-state copy and illustrations for GasBuddy, Swarm, and Moovit were not collected from screenshots.
- GasBuddy first-run screens after the Oct 2026 onboarding change were not walked through.
- Moovit’s current empty crowding state (“no reports in 10 minutes”) was not confirmed on a 2026 screen.
- No reliable source was found for Swarm’s exact first-run permission order in 2026.

---

## What should TekaTeka copy, adapt, or avoid?

### Takeaway
Copy the shared pattern: nearby fact, visible age, one-tap confirm or replace, and a small reward for keeping the fact fresh. Adapt GasBuddy’s confirm-or-update price control and Moovit’s check/X status control to TekaTeka’s weekly pin confirm. Avoid cash-prize loops, paywalled first-run, and vote systems that treat a downvote as dislike rather than “this is stale or wrong.”

### Cited Findings
- TekaTeka already asks for location first, scopes the map to about 20 km, lists nearby cities, and keeps the map closed if location is denied. Pins can be confirmed weekly; confirms earn 2 EXP; votes can remove a pin at 0. Header shows EXP, badge count, and next badge. Weekly board resets Tuesday 6 AM Manila. Source: local product spec `PRODUCT.md` in this repo (not a public URL).
- TekaTeka confirm bar already formats last confirm as “Checked just now / Xm ago / Xh ago” and hides the age line after 48 hours; it also shows how many people confirmed this week. — local source `src/features/pins/PinConfirmBar.tsx`
- GasBuddy puts confirm-or-replace on the price itself, and uses Report Price when no price exists. — [Reporting Prices](https://help.gasbuddy.com/hc/en-us/articles/17437148399511-Reporting-Prices)
- Moovit puts crowdedness, timestamp, checkmark confirm, and X-to-update on Station View, and expires crowd status after 10 minutes. — [Moovit crowding reports](https://support.moovitapp.com/hc/en-us/articles/360022062080-Ver-5-70-Know-in-real-time-how-crowded-your-station-next-bus-are-and-help-others-know-by-self-reporting)
- Swarm added confirm-new-places at check-in or from the map, and shows Placemaker badge/stats on Profile. — [Swarm App Store](https://apps.apple.com/us/app/swarm-check-in-explore-map/id870161082)
- Swarm tip downvotes are for outdated or offensive content. — [Tips](https://support.foursquare.com/hc/en-us/articles/14902904259484-Tips)
- GasBuddy weights nearby app reports above distant web reports, and limits signed-out prices to empty stations. Leaderboard credit requires location on and reporting at the station. — [Reporting Prices](https://help.gasbuddy.com/hc/en-us/articles/17437148399511-Reporting-Prices); [Leaderboards help](https://help.gasbuddy.com/hc/en-us/articles/27606147295895-What-are-the-different-Leaderboards-and-how-are-they-determined)
- Swarm withholds rewards for distant or rapid check-ins. — [Checkin Issues](https://support.foursquare.com/hc/en-us/articles/14884420779804-Checkin-Issues)
- GasBuddy markets savings and a daily cash draw; 2026 Play reviews complain about rewards friction. — [gasbuddy.com](https://www.gasbuddy.com); [Daily Draw](https://help.gasbuddy.com/hc/en-us/articles/27606262100759-Daily-Draw); [GasBuddy Google Play](https://play.google.com/store/apps/details?hl=en&id=gbis.gbandroid)
- Moovit 2026 store notes lead with paid AI commute features; crowd reporting is a listed capability, not the headline. — [Moovit App Store](https://apps.apple.com/us/app/moovit-bus-transit-tracker/id498477945)
- Swarm 2026 Play reviews include redesign confusion and a broken confirm/cancel on suggested check-ins. — [Swarm Google Play](https://play.google.com/store/apps/details?hl=en_US&id=com.foursquare.robin)
- Foursquare add-place help tells users to check for duplicates before creating a listing. TekaTeka already blocks pins within 25 m and duplicate names in a 200 m area. — [How to Add Location](https://support.foursquare.com/hc/en-us/articles/14901627020444-How-to-Add-Location-to-Foursquare); `PRODUCT.md`

### Inferences

**Copy**
- Keep the local fact, its age, and the confirm action on the same pin card. TekaTeka’s “Checked Xm ago” plus weekly agree count is already in this family; keep the age visible past 48 hours in a coarser form (“Checked 5d ago”) so stale pins look stale.
- When a nearby list or pin has no current confirmation, use an empty-state CTA in the same slot as the fact, the way GasBuddy uses **Report Price**.
- Reward the confirm, not only the first pin. GasBuddy credits price reports; TekaTeka already gives 2 EXP for confirming someone else’s pin. Show that earn on the confirm control.
- Require presence for high-trust confirms, matching GasBuddy’s “reporting at the station” rule and Swarm’s distance check. TekaTeka already scopes pins to the current area; confirm should stay tied to that area.
- Show nearby duplicate candidates before save. Swarm’s add-place flow and TekaTeka’s nearby-pin list before save are the same anti-duplicate pattern.

**Adapt**
- Adapt Moovit’s check / X pair: **Still accurate** stays the confirm; a second action should mean “this changed,” then a short update, rather than only a downvote. Weekly cadence fits place notes better than Moovit’s 10-minute expiry.
- Adapt GasBuddy’s confirm-or-replace: if the pin is still true, confirm; if the photo, hours, or note changed, update. Do not make the visitor invent a new pin for a changed fact.
- Adapt Swarm’s “confirm newly added places” for brand-new TekaTeka pins: a first-week confirm from someone other than the author is a useful trust step before the pin looks fully settled.
- Adapt 30-day local leaderboards, not global lifetime rank. TekaTeka’s weekly This week board is already local in time; keep it about pins, photos, and confirms in the visitor’s area.
- Adapt Swarm tip-downvote rules in copy: downvote means outdated, wrong, or harmful, not “I dislike this place.” TekaTeka’s 0-score removal is strong; the vote bar should say what a downvote does.
- Adapt Moovit favorites/alerts only if TekaTeka later notifies on followed cities or pins. The useful piece is a return hook tied to a place the visitor already cares about.
- Adapt Placemaker/Mooviter levels later, as a trusted-editor track. Casual visitors should still be able to confirm without joining an editor program.

**Avoid**
- Avoid cash draws, spin wheels, receipt games, and paid membership as the habit loop. GasBuddy’s 2026 Play rating and reviews show rewards friction can dominate the product.
- Avoid a first-run paywall or a long feature carousel before the nearby map. TekaTeka’s job is to name the current city and show nearby places.
- Avoid hiding the map behind account creation. GasBuddy lets people browse prices signed out; visitor prices are limited, which is a reasonable trust split.
- Avoid treating votes as popularity. A pin that is accurate but unpopular should not fall off the map the way a 0-score pin currently can, unless product intent is explicitly quality control.
- Avoid country-wide empty maps. Competitors open on nearby stations, nearby places, or nearby stops.
- Avoid burying confirm behind a social feed. Moovit and GasBuddy put the update on the place the user already opened.
- Avoid claiming accuracy without a visible age. Competitor trust depends on “how recently someone confirmed this.”

### Gaps
- No Philippines user research was done on whether weekly confirm or 10-minute-style status fits local pin types (checkpoints, LTO, ordinary places).
- TekaTeka copy/adapt/avoid notes are product inferences from competitor patterns, not measured TekaTeka results.
- Screenshot-level layout comparison with Maps.me-style TekaTeka chrome was not possible in this pass.
- Official GasBuddy timestamp UI and current Moovit crowding UI still need a screenshot check before any pixel-level copy.
