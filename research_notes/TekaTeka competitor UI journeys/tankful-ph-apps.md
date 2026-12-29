# TankFul and comparable Philippine crowd-sourced local information apps

Research date: 29 December 2026 (Asia/Manila). Scope is UI, components, marketing, and user journey. Backend architecture is out of scope except where a public page names a trust or verification rule that the UI surfaces.

Method note: TankFul’s live map is a JavaScript app. Public HTML, about/legal pages, and the shipped client copy were used as primary sources. Rendered screenshots of the live map were not captured in this pass, so layout claims below are taken from the live HTML/CSS/JS, not from a visual walkthrough. Station counts and empty-state copy on TankFul pages changed between search-index snapshots and the 29 Dec 2026 fetch; dated figures are marked.

---

## What is TankFul's first-run and core loop? Which screens and components carry that loop?

### Takeaway
TankFul is a free Philippine fuel-price web app, not a store-listed native app. First-run is a marketing landing, then a location prompt, then a map-plus-station-list loop: find nearby prices, tap a station, snap or type the price board, confirm stale prices, and earn points. The loop is carried by the landing overlay, location banner, map legend and pins, bottom/side station sheet, station card, report form, Tuesday Price Watch, and Top Reporters board.

### Cited Findings
- TankFul’s public product is a browser app at `https://tankfulph.com/tankful/`. The page title is “Gas Price Philippines Today: Cheapest Gas Near You | TankFul.” The noscript fallback says the map needs JavaScript. The web app manifest uses `display: standalone`, `lang: en-PH`, and the slogan “Cheaper gas, for moments that last.” — [TankFul home](https://tankfulph.com/tankful/); [TankFul manifest](https://tankfulph.com/tankful/manifest.webmanifest)
- No Google Play listing for this TankFul product was found in this research. Search results for “TankFul Play Store” returned unrelated apps named Tankful. Treat TankFul PH as a web/PWA product unless a later store listing appears. — search observation, 29 Dec 2026
- First visit, unless a staff/report/city deep link is present, shows a landing overlay (`tankful.seen` in local storage). Hero copy: “Cheaper gas, for moments that last.” Subhead: “Cheapest gas near you, and the best day to fill up.” Primary CTA: “Find cheap gas near me.” Secondary: “Just show me the map.” Header also has “Open the map.” — live TankFul client, [TankFul home](https://tankfulph.com/tankful/)
- After the landing is dismissed, the app quietly requests location and shows a location banner: “Show stations near you” / “See prices at the stations around you.” / “Use my location,” with a “Not now” close control. If location is denied, the banner becomes “Location is off” with device-specific steps, including a Facebook/Instagram/TikTok/LINE/Viber in-app browser warning. If GPS is slow, a toast says “Still looking. GPS can take a moment indoors.” If location fails, the user can tap the map: hint “Tap the map where you are,” then toast “Got it. Nearest stations first.” — live TankFul client
- Core layout from the live HTML/CSS: header (logo, optional vehicle picker, “0 pts,” menu), map with brand/fuel/city filter pills, a two-row map legend, locate and compass buttons, “Search This Area,” and a station sheet. On viewports ≥760px the main grid is map plus a 390px station panel. On smaller screens the station list is a bottom sheet with peek/half/full states. — live TankFul HTML/CSS, [TankFul home](https://tankfulph.com/tankful/)
- Map legend, as labeled in the live markup: down-arrow ₱ = cheaper, up-arrow ₱ = pricier, `~ Est.` = estimate; check = reported today; check = 1–3 days; clock = older; yellow check = Station. A longer note under the station list explains navy pins with a down arrow are below the local average, orange pins with an up arrow are above it, dashed/`~` prices are estimates, and each station shows its cheapest product in the selected gas type. — live TankFul client
- Station list empty/loading states: “Finding gas stations near you… This can take a few seconds.” Failure: “Couldn't load stations right now.” + “Try again.” Count line: “N found · cheapest first” or “nearest first.” Summary can show average price and “cheapest saves ₱X on Y L.” List rows include brand mark, name, product, address, distance, freshness, peso price, fill-up total for the chosen liters, and a favorite star. Footer action: “Add a missing station.” — live TankFul client
- About page core loop: “Open the map to see gas stations near you, with the price for your fuel on each pin. The cheapest stations show first. Tap a station to see every product it sells, when the price was last reported, and directions. When you are at a station, snap a photo of the price board. TankFul reads the prices on your phone, so reporting takes seconds and no typing.” — [About TankFul](https://tankfulph.com/tankful/about)
- Station card actions observed in client copy: “Update price,” “Directions,” confirm/vouch, “I filled up here.” Stale prompt: “Still the price here?” or, for estimates, “Know the price here?” with “One tap helps the next driver.” and “It changed.” Own-report impact line: “Your report helped N drivers this week.” Recent Reports empty state: “No reports yet. Be the first and earn 10 pts.” — live TankFul client
- Report form: “Add a photo of the price board” / “We read the prices for you. +5 pts” / “Take Photo” / “From Gallery.” Users tap products, type prices or use −/+, then “Send N prices.” Helper: “Reports show right away. A photo or two matching reports mark a price as verified.” — live TankFul client
- Contribution prompts tied to place and time: if GPS is within 0.12 km of a station, a card says “You're at [station]. Report today's prices? Just snap the board.” After tapping Directions, a later return can ask “Did you gas up at [station]?” / “Is [fuel] still ₱X?” with “Yes, same” or “It changed.” A floating dock button is labeled “Snap a price,” with a first-visits tip: “Shout out a price. Snap the board or type it.” — live TankFul client
- After first sign-in, onboarding asks to add a vehicle (“Add my vehicle,” “Try sample vehicles,” “Skip for now”), then four tip cards: Pick Your Ride; Spot the Savings (“Navy is cheap, orange is steep.”); Fill Up, Save Up; Help Other Drivers. Last button: “Start saving.” Completion toast: “You're all set. Drive safe!” Menu “How it works” reopens the tips. — live TankFul client
- Returning users skip the landing. Guests can browse and report. Sign-in is required to keep points/badges, save favorites, and track fill-ups. Guest toast after a report: “Sign in to keep your points.” About FAQ: “Yes. Signing in with Google lets you save vehicles, favorite stations and track what you save.” Sign-in UI also offers email. — [About TankFul](https://tankfulph.com/tankful/about); live TankFul client
- Coverage copy is not fully consistent. About FAQ: “Gas stations across the Philippines. Live driver prices start in Metro Manila and grow to other regions as more drivers report.” Prices-by-city page on 29 Dec 2026 listed 1034 stations across 17 Metro Manila cities, plus links for Cebu, Davao, and other provinces. — [About TankFul](https://tankfulph.com/tankful/about); [Gas Prices in Metro Manila Today](https://tankfulph.com/tankful/gas-prices/)

### Inferences
- TankFul’s first-run is closer to a local utility than to a social network: sell the savings job, ask for location, show nearby prices, then ask for a contribution only after the user is looking at a station or standing at one.
- The Maps.me-like split (map + list) is already TankFul’s desktop pattern; phone uses a bottom sheet. TekaTeka’s left panel is a reasonable PH web-map cousin, but TankFul puts the contribution CTA on the map dock, not only inside the list.
- Guest-first browsing plus delayed sign-in is the acquisition pattern. Account creation is framed as keeping points, vehicles, and favorites, not as a gate to seeing the map.

### Gaps
- This pass did not capture live screenshots or complete a geolocated session, so exact visual hierarchy, pin crowding, and whether the landing always appears on first visit in every browser were not visually confirmed.
- No TankFul PH App Store or Play listing, ratings, or review corpus was found.
- Whether live driver prices outside Metro Manila are actually populated on 29 Dec 2026 was not verified station by station. The Quezon City SEO page that day said: “No driver reports from Quezon City in the last 7 days yet.” — [Quezon City gas prices](https://tankfulph.com/tankful/gas-prices/quezon-city.html)

---

## How does TankFul market trust, freshness, price updates, and contributor rewards?

### Takeaway
TankFul markets trust by labeling estimate vs driver-reported vs station-verified prices, dating freshness on the pin, and tying the weekly Tuesday 6 AM price change to a “be first” contribution window. Rewards are points, seven named badges, a weekly Top Reporters board, city teams, and share cards. Copy stays practical and peso-based, with a family/budget story on the landing page.

### Cited Findings
- Trust labeling is explicit. Landing footer: “Until a driver reports a station, its price is an estimate.” About FAQ: driver reports usually come with a photo; unreported stations show an estimate from the latest weekly price range and are marked as estimates. Terms: “Always check the price at the pump.” Independence line: not affiliated with government or oil companies. — [TankFul home landing copy](https://tankfulph.com/tankful/); [About TankFul](https://tankfulph.com/tankful/about); [Terms](https://tankfulph.com/tankful/terms.html)
- Freshness is a first-class UI system: Today / 1–3 d / Older / Station / Estimate, plus “N drivers agree” when a reported price has two or more agreeing drivers. Station-verified chip: “Verified By Station” / “Station staff confirmed N prices [time].” — live TankFul client
- Tuesday cadence is the freshness story. About: oil companies usually change pump prices every Tuesday at 6 AM after a Monday announcement. Landing “Best Day to Fill Up” and a weekly gasoline-change strip are part of the first-run page. Prices page: “Prices change every Tuesday at 6 AM. Estimates come out Thursday or Friday.” — [About TankFul](https://tankfulph.com/tankful/about); [Gas Prices in Metro Manila Today](https://tankfulph.com/tankful/gas-prices/)
- Tuesday Price Watch UI: from Monday 5 PM to Tuesday 6 AM, banner “Prices Change Tuesday, 6 AM” / “Be the first to report your station.” On Tuesday, “Tuesday Price Watch,” “N stations updated since 6 AM today,” “Be First To Report,” and “earn the First Reporter badge.” Station chip: “Be The First Reporter” / “Share the new price, earn a badge.” — live TankFul client
- Price-update marketing on the landing: “First With Tuesday Prices — Drivers report new prices the moment they change, so you know before you go.” “Shout Out a Price — Snap the price board or type it. Help other drivers and earn badges.” — live TankFul landing, also indexed at [TankFul home](https://tankfulph.com/tankful/)
- Contributor rewards, as listed in “How Points Work”: Report a price +10; add a price board photo +5; confirm or vouch +2; say Yes when asked if you gassed up +2. Invite a driver who joins +10 each (up to 10 invites); join from a friend’s invite +10 once; share TankFul or a share card +5 once a day. “Perks Are Coming Soon.” Fine print: rules may change. — live TankFul client
- Seven badges, each paying bonus points once: First Report (+10), Photo Proof (+10), Trusted Reporter (+25, 10 reports), Local Hero (+25, 5 reports in one city), Smart Saver (+25, ₱500 saved), First Reporter (+15, first at a station after Tuesday 6 AM), Road Buddy (+10, invited driver joined). Unearned badges show a lock and a progress bar. Earning one opens a “Badge Earned!” celebration with confetti, “Woohoo!”, and “See my badges.” — live TankFul client
- Leaderboards: “Top Reporters This Week,” reset Tuesday 6 AM. Empty state: “No prices shared yet this week. Share one and take the top spot.” Full board has Drivers and Cities tabs. City copy: “Every city is a team.” “A city's score is the live prices drivers share for its stations since Tuesday, 6 AM.” “Free for everyone, no prizes.” Share cards exist for rank, city rank, and monthly savings. Invite copy tells users to paste the link in Messenger, Viber, or a group chat. — live TankFul client
- Privacy marketing that supports trust: guests get a random ID; reports show a chosen nickname or “Driver,” never the Google name; location is used on device and not saved to the account; price-board photos are described as read on the phone and not uploaded. Policy effective 15 Dec 2026, cites the Data Privacy Act. — [Privacy Policy](https://tankfulph.com/tankful/privacy.html)
- Audience and value marketing: “Made for Every Driver” lists delivery riders, TNVS drivers, moms on the school run, weekend road trippers, everyday car owners. “Free, and Built by Drivers.” “No ads in your way.” Why-we-built copy is emotional: pesos saved are for family and monthly budget. SEO acquisition uses city, fuel, and brand pages. — live TankFul landing; [Gas Prices in Metro Manila Today](https://tankfulph.com/tankful/gas-prices/)
- Station-owner loop: “Own or run this station? Get a free poster to confirm your prices.” Staff confirm via poster QR; drivers then see Verified By Station until the next Tuesday change. — live TankFul client; [Contact](https://tankfulph.com/tankful/contact.html)
- Contact form includes “Wrong price” and “Station fix,” and nudges: “Faster: report it in the app and earn points.” — [Contact](https://tankfulph.com/tankful/contact.html)

### Inferences
- TankFul treats freshness as a public status, not a hidden backend quality score. The pin, list row, and station card all repeat the same age language.
- The weekly reset is both a data rule and a retention mechanic: Tuesday creates a reason to reopen, report, and check rank.
- Rewards are contribution-shaped. Savings tracking (“Smart Saver,” fill-up log) gives non-reporters a second reason to sign in.
- “No prizes” on city teams is a trust choice: competition without cash, which fits a factual local-info product.

### Gaps
- No public TankFul usage metrics, retention numbers, or reporter counts were found on official pages.
- No independent review of TankFul accuracy was found. The Quezon City page’s “no driver reports in the last 7 days” line on 29 Dec 2026 suggests coverage can be thin even in a core city; that is one page, not a full audit.
- The privacy page says photos are not uploaded; the client also contains an AI photo-read fallback. Whether any photo leaves the device in production was not independently verified.
- Search-index snapshots of the landing page showed older DOE “as of” dates and older station counts than the 29 Dec 2026 fetch. Treat indexed snippets as stale unless re-fetched.

---

## Which other Philippine apps (fuel, traffic, civic, local deals, barangay info) use similar map + crowd update patterns?

### Takeaway
The closest 2026 Philippine pattern is fuel-price maps: Gas PH, GasWatch PH, MetroFuel Tracker, Odigo, and GasPriceToday all mix official DOE ranges with driver reports on a map or station list. Traffic/civic cousins are Waze, Sakay.ph, and newer pin-and-photo civic maps such as Dasig Bantay. Local-deal maps exist, but most are catalog or bank-promo maps rather than weekly crowd verification.

### Cited Findings

**Fuel**
- Gas PH (`gas-ph.com` plus iOS/Android): community-reported prices, map view, confirm other drivers’ prices, track contributions, snap a price board, Tuesday 6 AM reset, Price Watch, favorites, “My contributions.” Play listing on 29 Dec 2026: 10K+ downloads, contains ads. iOS: 4.5 from 22 ratings; subtitle “Tipid Gasolina Sulit Na Byahe.” Site on 29 Dec 2026 showed “Drivers joined 12,300+,” “Prices shared 19,800+,” “Stations reported 2,400+,” newest reports with relative times, and “Tap to capture price board.” — [gas-ph.com](https://gas-ph.com/); [Gas PH App Store](https://apps.apple.com/ph/app/gas-ph/id6747882475); [Gas PH Play](https://play.google.com/store/apps/details?id=com.angelesrenjo.gasphv2&hl=en)
- GasWatch PH: browser tracker, “No app download needed,” DOE advisories plus community reports, color-coded map (Best Deal / Average / Expensive), report from a station card, no account required. When In Manila, 13 Mar 2026, and Philstar Interaksyon, 16 Mar 2026, covered the launch and the bayanihan reporting pitch. Homepage FAQ still showed “As of November 24, 2026” figures when fetched 29 Dec 2026. — [GasWatch PH](https://gaswatchph.com/); [When In Manila](https://www.wheninmanila.com/this-new-website-helps-drivers-find-cheaper-gas-in-metro-manila/); [Interaksyon](https://interaksyon.philstar.com/trends-spotlights/2026/03/16/310531/pinay-platform-prices-fuel-cooking-gas/)
- MetroFuel Tracker: live map, community-reported prices, color-coded pins. Manila Bulletin, 10 Mar 2026, described a free browser app, no download or sign-up, GPS verification so a user can submit only if physically at the station, and a bayanihan pitch aimed at TNVS riders and commuters. Prices page on 29 Dec 2026 claimed 5620 stations and 153 cities. — [MetroFuel Tracker](https://metrofueltracker.com/); [MetroFuel prices](https://metrofueltracker.com/prices); [Manila Bulletin](https://mb.com.ph/2026/03/10/developer-launches-free-crowdsourced-gas-price-tracker-for-metro-manila)
- Odigo: map of gas and EV prices; labels Driver reported / Odigo estimate / DOE estimate; freshness next to the price; Street Cred tiers; guest browse; account for cred, reviews, saved stations. Play listing: 50+ downloads, updated 16 Aug 2026. Founder Reddit post 16 Jul 2026. — [Odigo](https://getodigo.com/); [Odigo Play](https://play.google.com/store/apps/details?id=com.getodigo.app&hl=en); [Reddit launch post](https://www.reddit.com/r/Tech_Philippines/comments/1uxrivj/re_made_an_app_to_track_gas_and_ev_prices_across/)
- GasPriceToday (iOS, launched around 18–19 Dec 2026): free DOE estimates plus photographed “user validated” prices; snap to earn credits; validated prices cost 1 credit and stay unlocked 30 minutes; 3 free credits after email confirm; large buttons; camera in-app; “no faces, no plates, never while driving.” — [GasPriceToday App Store](https://apps.apple.com/ph/app/gaspricetoday/id6845855978)
- TipidGas about page was in the search results (seed OSM + DOE, photo log, crowd verify) but the live fetch redirected to a parked-domain page on 29 Dec 2026, so TipidGas is not treated as a currently verified live product. — search hit [TipidGas about](https://tipidgas.ph/about/); fetch failed/redirected

**Traffic and commute**
- Waze is the established PH crowd map for traffic, hazards, closures, and place updates. Philippine community docs describe in-app reports, editor Update Requests, and flood reporting as a closure. Waze Help: points and badges live on profile/Achievements; leaderboard compares rank. — [PH Wazeopedia tips](https://www.waze.com/discuss/t/philippines-other-questions-and-tips/377148); [Waze Help: points & level](https://support.google.com/waze/answer/6273631?hl=en)
- Sakay.ph: Metro Manila commute map/directions; Play listing 500K+ downloads, 4.2 stars, updated 18 Dec 2026. Site: “The best data, from you”; each directions leg has a place to submit corrections. Advisories for new routes, failures, and fares were described as coming “soon.” — [Sakay.ph](https://www.sakay.ph/); [Sakay Play](https://play.google.com/store/apps/details?id=com.byimplication.sakay&hl=en)
- Older MMDA traffic apps are not current crowd-map products. “MMDA for Android” was removed from Play in July 2019. Current MMDA Play listing found here is a Vehicle Management Portal for violations, not a crowd traffic map. MMDA’s public updates now center on Facebook/website. — [AppBrain: MMDA for Android](https://www.appbrain.com/app/mmda-for-android%E2%84%A2/edu.up.ittc.mmda); [MMDA Vehicle Management Portal](https://play.google.com/store/apps/details?hl=en_US&id=com.mmda.vehicleportal)

**Civic / barangay**
- Dasig Bantay launch post, 11 Feb 2026: browser reporting in 60 seconds, GPS-first, visual categories, public crisis map, upvote “I see this too” to avoid duplicate pins, no login to view the map. Roadmap items include “Still Happening?” polls and optional Reliable Reporter status. — [Dasig Bantay launch](https://dasig.org/blog/dasig-bantay-report)
- Tambuli Civic about copy (search-indexed; live fetch returned 402): guest report with photo, PSGC location down to barangay, resident Confirm vs moderator review vs Sent to LGU, public timeline, map and leaderboard. — [Tambuli about](https://tambuli.org/about) via search index, 29 Dec 2026
- Resibo and EcoMap appeared in search as pin-and-photo civic maps with verification timelines. Live fetches failed (Resibo 526; EcoMap connection drop), so they are named only as search hits, not verified live UIs. — search hits [Resibo](https://resibo.pilipiknow.online/); [EcoMap](https://ecomap.site/)

**Local deals**
- tara: free web map of credit-card dining promos in Metro Manila and Metro Cebu. “Open it near you. Tap a pin.” Pin card has a fixed fact order and a source link. Preview without sign-in; Google sign-in to see the full map. Counts dated 29 Dec 2026. — [tara](https://jetzetsph.com/tara/)
- ZoPromo (iOS): snap a store promo, GPS-tag the business, local feed plus map pins. Developer is not identified on the listing as a Philippine company; include only as a nearby-deals map pattern, not as a confirmed PH-built civic product. — [ZoPromo App Store](https://apps.apple.com/ph/app/zopromo-deals-near-you/id6770198342)
- B-ticket and Metrobank M Here are nearby-deal maps, but they are merchant/bank catalogs, not crowd-verified local facts. — [B-ticket](https://b-ticket.ph/); [Metrobank M Here](https://www.metrobank.com.ph/articles/metrobank-m-here-nearby-card-promos)

### Inferences
- In the Philippines, the densest public map + crowd-update cluster in 2026 is fuel, because Tuesday price changes create a weekly freshness problem that DOE ranges cannot fully solve.
- Civic maps that work in PH marketing copy start with GPS, a photo, a short category, and a public pin. Duplicate control is “confirm / I see this too,” not a second report.
- Deal maps teach pin-card discipline and location-first opening, but they are a weaker model for TekaTeka’s confirm/vote/EXP loop.

### Gaps
- No current official MMDA crowd traffic app was found.
- Barangay information apps beyond incident reporting (hours, officials, services) were not found as public map products with enough UI documentation.
- TipidGas, Resibo, EcoMap, and Tambuli live UIs were not fully fetched.
- Gas PH, GasWatch, MetroFuel, and Odigo live in-app screens were not walked through; findings are from listings, homepages, and press.

---

## What onboarding, empty states, contribution prompts, verification, leaderboards, and reward UI do they use?

### Takeaway
Across these products, onboarding is short and job-first: location, then nearby results. Empty states ask the user to be first. Contribution is a photo or a one-tap confirm. Verification is shown as labels, counts, and age, not as a hidden score. Leaderboards and badges exist, but the strongest PH pattern is a weekly board tied to a real local clock, plus a visible “your report helped” impact line.

### Cited Findings

**Onboarding**
- TankFul: landing → location banner → map. Vehicle and four tip cards appear after first sign-in, skippable. Fuel type is remembered. Deep links for `report` or `city` skip the landing. — live TankFul client; [About TankFul](https://tankfulph.com/tankful/about)
- Gas PH iOS notes: version 2.2.0 added “New onboarding flow + overlay,” fuel preference on the account screen, and a favorites empty-state polish. — [Gas PH App Store](https://apps.apple.com/ph/app/gas-ph/id6747882475)
- Odigo marketing: “Three taps to a cheaper fill-up. Open the map… No sign-in needed.” Guest browse; account only for Street Cred, reviews, saved stations. — [Odigo](https://getodigo.com/)
- GasPriceToday: “Very large buttons and few steps.” One-tap “Use my location.” DOE vs user-validated switch. — [GasPriceToday App Store](https://apps.apple.com/ph/app/gaspricetoday/id6845855978)
- GasWatch PH: “No app, no account, no hassle.” CTA “Find Cheapest Near Me.” — [GasWatch PH](https://gaswatchph.com/)
- Dasig: GPS auto-detect, one tap to confirm, large category icons, no install. — [Dasig Bantay](https://dasig.org/blog/dasig-bantay-report)
- tara: open near you; unsigned users see a small map preview. — [tara](https://jetzetsph.com/tara/)

**Empty states**
- TankFul Top Reporters: “No prices shared yet this week. Share one and take the top spot.” Station reports: “No reports yet. Be the first and earn 10 pts.” Profile history: “Nothing yet. Open a station and tap Report.” Favorites: “Tap the star on any station to keep it here.” City SEO page: “No driver reports from Quezon City in the last 7 days yet. Report a price board and you'll be the first.” — live TankFul client; [Quezon City gas prices](https://tankfulph.com/tankful/gas-prices/quezon-city.html)
- Gas PH reviews repeatedly say the app is simple but only works if more people update local prices. — [Gas PH App Store reviews](https://apps.apple.com/ph/app/gas-ph/id6747882475)

**Contribution prompts**
- TankFul: dock “Snap a price”; at-station card; stale “Still the price here?”; post-directions “Did you gas up…?”; Tuesday “Be First To Report”; list “Add a missing station.” — live TankFul client
- Gas PH: confirm prices other drivers reported; scan price board; mark a fuel out of stock for 24 hours; swipe last five reports with date and reporter. — [Gas PH App Store](https://apps.apple.com/ph/app/gas-ph/id6747882475); [Gas PH Play](https://play.google.com/store/apps/details?id=com.angelesrenjo.gasphv2&hl=en)
- GasWatch: tap a pin or row, then “Update Price”; no account. — [GasWatch PH](https://gaswatchph.com/)
- Odigo: report a price, review, flag a problem, update an amenity. Scan price board. — [Odigo](https://getodigo.com/)
- Sakay: correction/suggestion on each directions leg. — [Sakay.ph](https://www.sakay.ph/)
- Dasig: if a pin already exists, upvote “I see this too” instead of filing a duplicate. — [Dasig Bantay](https://dasig.org/blog/dasig-bantay-report)
- Waze PH: report traffic/hazards/closures; “There / Not there” style confirmation is part of the wider Waze points table (2 points per tap in the USA Wazeopedia table). — [PH Wazeopedia](https://www.waze.com/discuss/t/philippines-other-questions-and-tips/377148); [USA Wazeopedia points](https://www.waze.com/discuss/t/your-rank-and-points/377943)

**Verification UI**
- TankFul: estimate vs reported vs station-verified; photo or two matching reports = verified; “N drivers agree”; age checks; out-of-range station confirm toast “looks off.” — live TankFul client
- Odigo: every price shows source and freshness; “A fresh report beats everything else.” Three labeled sources. — [Odigo](https://getodigo.com/)
- GasPriceToday: “Two kinds of price, clearly labelled.” User-validated price shows time and how many drivers confirmed it today. Location used to check the user is at the station when snapping. — [GasPriceToday App Store](https://apps.apple.com/ph/app/gaspricetoday/id6845855978)
- MetroFuel: Manila Bulletin says GPS presence is required to submit. — [Manila Bulletin](https://mb.com.ph/2026/03/10/developer-launches-free-crowdsourced-gas-price-tracker-for-metro-manila)
- Gas PH: community-reported and confirmed; last five reports with date and who reported; flag a photo that doesn’t belong. — [Gas PH App Store](https://apps.apple.com/ph/app/gas-ph/id6747882475)
- Dasig/Tambuli: community confirm is separate from moderator/LGU status; public timeline shows who said what. — [Dasig Bantay](https://dasig.org/blog/dasig-bantay-report); [Tambuli about](https://tambuli.org/about) via search index

**Leaderboards and rewards**
- TankFul: weekly Top Reporters, city teams, points in the header, badge grid with progress, celebration modal, invite progress “N of 10 invites,” profile KPIs for reports, stations, first reports, drivers helped. — live TankFul client
- Odigo Street Cred: Review +5, + photo +8, report price +2, amenity +2, problem +2. Tiers: Cruiser 0, Local 10, Veteran 50, Pro 200, Legend 1,000. “No daily caps, no streaks to keep up.” — [Odigo](https://getodigo.com/)
- GasPriceToday: credits, not badges; credits expire after 60 days; validated prices are gated. — [GasPriceToday App Store](https://apps.apple.com/ph/app/gaspricetoday/id6845855978)
- Waze: points, level, badges on Achievements; leaderboard for rank. PH editor levels are community-gated. — [Waze Help](https://support.google.com/waze/answer/6273631?hl=en); [PH Wazeopedia](https://www.waze.com/discuss/t/philippines-other-questions-and-tips/377148)
- Gas PH listings mention tracking contributions, but no public badge list or leaderboard copy was found on the store pages fetched here. — [Gas PH Play](https://play.google.com/store/apps/details?id=com.angelesrenjo.gasphv2&hl=en)

### Inferences
- The reusable PH contribution pattern is: show the fact, show how old it is, offer one confirm tap, offer a photo update, then show that the contribution counted.
- Empty leaderboards that invite the first reporter are more useful than hiding the board until it is full.
- Paywalling verified local facts, as GasPriceToday does with credits, is a trust and acquisition risk for a public map.
- Civic products separate “neighbors confirmed” from “officially reviewed.” TekaTeka’s weekly “Still accurate” confirm is closer to the neighbor-confirm pattern than to LGU verification.

### Gaps
- Gas PH, GasWatch, MetroFuel, and Odigo in-app empty states, badge screens, and exact onboarding slides were not visually inspected.
- No public TankFul or Gas PH screenshots of the leaderboard were archived in this pass.
- Waze’s current in-app PH onboarding flow was not fetched from a 2026 store listing.

---

## What should a Philippines location map copy, adapt, or avoid?

### Takeaway
TekaTeka should copy TankFul’s location-first loop, freshness labels, one-tap weekly confirm, guest browsing, and short factual empty states. It should adapt Tuesday-reset boards, city teams, and photo-assisted contribution to pins rather than fuel prices. It should avoid paywalled facts, checkpoint/enforcement social features, cash-prize leaderboards, emotional overclaiming, and any UI that opens a country-wide map before location is known.

### Cited Findings
- TekaTeka constraints from the product brief: location first; map stays closed until the current area is known; Maps.me-style header, left panel, map; factual short copy; weekly pin confirm; up/down votes; EXP and 20 badges; no checkpoint/enforcement social features. — TekaTeka `PRODUCT.md`
- TankFul already uses a PH web-map pattern close to TekaTeka: location prompt, nearby list, map pins, OSM attribution, guest use, weekly Tuesday 6 AM reset. TekaTeka’s weekly board also resets Tuesday 6 AM Manila. — live TankFul client; `PRODUCT.md`
- Copy patterns that match TekaTeka’s “factual short copy” rule: TankFul station and confirm strings (“Still the price here?”, “One tap helps the next driver.”), Odigo source labels, tara’s fixed pin-card fact order, Dasig’s category + location + photo. — sources cited above
- Patterns that conflict with TekaTeka constraints: GasPriceToday credit gate; ZoPromo comments/stories/social graph; Waze enforcement-camera reporting in PH Area Manager duties; civic LGU dispatch maps; TankFul landing’s longer emotional “moments that last” story. — [GasPriceToday](https://apps.apple.com/ph/app/gaspricetoday/id6845855978); [ZoPromo](https://apps.apple.com/ph/app/zopromo-deals-near-you/id6770198342); [PH Waze Area Managers](https://www.waze.com/discuss/t/philippines-champs-and-ams/377145); [Dasig](https://dasig.org/blog/dasig-bantay-report); live TankFul landing
- PH distribution realities visible in these products: in-app browsers from Facebook and similar apps break location (TankFul help copy); Messenger/Viber/group chat are the invite channels TankFul names; no-install browser use is a repeated fuel and civic pitch; DOE/Tuesday is a shared national clock for fuel apps. — live TankFul client; [GasWatch PH](https://gaswatchph.com/); [Dasig](https://dasig.org/blog/dasig-bantay-report)

### Inferences

**Copy**
- Location banner with a clear allow action, a not-now path, and device-specific denied-location help, including in-app browser warnings.
- Freshness on the pin and card: today / this week / older, plus “N people confirmed this week.”
- One-tap confirm for stale facts, with a second action when the fact changed.
- Empty states that name the next useful action: be first, confirm, or add a pin.
- Guest browse and contribute; sign-in to keep EXP, badges, and weekly rank.
- Source/age labels on every crowd fact.
- Nearby duplicate check before save, which TekaTeka already plans and which Dasig handles with “I see this too.”
- Weekly board reset on a Manila clock, with a visible countdown.
- Impact line after a contribution: the fact is live, or N people used/confirmed it.
- SEO or share pages for cities, if TekaTeka later needs acquisition beyond the map.

**Adapt**
- TankFul’s photo board reader becomes TekaTeka’s optional pin photo: useful proof, not a required OCR flow.
- TankFul’s “You’re at this station” prompt becomes a nearby-pin confirm prompt when the visitor is close to an existing pin.
- TankFul city teams can become a city/municipality weekly board, matching TekaTeka’s nearby-cities panel. Keep “no prizes.”
- TankFul’s 7 badges are a smaller set than TekaTeka’s 20. Keep TekaTeka’s next-badge header chip; borrow TankFul’s locked badge + progress bar + one celebration, without mascot-heavy copy if it fights the factual voice.
- Odigo’s three-source label is the model if TekaTeka ever mixes official place data with visitor pins: always say which is which.
- Gas PH “last five reports, with date and who” is a good changelog pattern for pin history.
- Dasig/Tambuli public status timelines are useful if a pin is removed by votes: say what happened, when, and that it left the map.
- tara’s pin card with the same facts in the same order is a good model for TekaTeka’s pin card: title, details, photo, distance, time added, confirms, votes.

**Avoid**
- Opening a nationwide map when location is denied. TankFul allows tap-to-set location; TekaTeka’s product rule is stricter and should stay stricter.
- Paywalling confirms, votes, or “fresh” pin details.
- Cash prizes, streaks that punish missed days, or credit systems that expire.
- Social feeds, comments-as-growth, stories, or follower graphs.
- Checkpoint, camera, or enforcement reporting. Waze PH documents camera processing; TekaTeka’s brief keeps those notes from becoming social features.
- Claiming official government status. Fuel apps repeatedly say they are independent and “always check the pump.”
- Hiding estimate vs observed. Unlabeled crowd data is the failure mode these apps spend copy preventing.
- Long first-run essays before the map. TankFul’s landing is useful for SEO, but returning users skip it; TekaTeka’s home should stay the map.
- Using stale indexed numbers in product copy. Several fuel sites showed older “as of” dates than the research day.

### Gaps
- No comparative usability test was run across these apps.
- TekaTeka-specific conversion or retention impact of any copied component is unknown; none of the sources measured that for a general Philippines place map.
- Whether Filipino users prefer English, Taglish, or Tagalog UI chrome was not established. Observed products mix English UI with Taglish marketing lines such as Gas PH’s “Sama-sama tayong makatipid sa gasolina” and GasWatch’s “Para Sa Mga Kababayan Natin.”

---

## Source list (primary and dated)

- TankFul home / live client: https://tankfulph.com/tankful/ (fetched 29 Dec 2026)
- TankFul about: https://tankfulph.com/tankful/about
- TankFul prices by city: https://tankfulph.com/tankful/gas-prices/ (fetched 29 Dec 2026; 1034 stations, 17 cities)
- TankFul Quezon City: https://tankfulph.com/tankful/gas-prices/quezon-city.html (fetched 29 Dec 2026)
- TankFul privacy: https://tankfulph.com/tankful/privacy.html (effective 15 Dec 2026)
- TankFul terms: https://tankfulph.com/tankful/terms.html (effective 10 Dec 2026)
- TankFul contact: https://tankfulph.com/tankful/contact.html
- TankFul manifest: https://tankfulph.com/tankful/manifest.webmanifest
- Gas PH site: https://gas-ph.com/ (fetched 29 Dec 2026)
- Gas PH App Store: https://apps.apple.com/ph/app/gas-ph/id6747882475
- Gas PH Play: https://play.google.com/store/apps/details?id=com.angelesrenjo.gasphv2&hl=en
- GasWatch PH: https://gaswatchph.com/
- When In Manila, 13 Mar 2026: https://www.wheninmanila.com/this-new-website-helps-drivers-find-cheaper-gas-in-metro-manila/
- Interaksyon, 16 Mar 2026: https://interaksyon.philstar.com/trends-spotlights/2026/03/16/310531/pinay-platform-prices-fuel-cooking-gas/
- MetroFuel Tracker: https://metrofueltracker.com/ and https://metrofueltracker.com/prices
- Manila Bulletin, 10 Mar 2026: https://mb.com.ph/2026/03/10/developer-launches-free-crowdsourced-gas-price-tracker-for-metro-manila
- Odigo: https://getodigo.com/ and https://play.google.com/store/apps/details?id=com.getodigo.app&hl=en
- GasPriceToday: https://apps.apple.com/ph/app/gaspricetoday/id6845855978
- Sakay.ph: https://www.sakay.ph/ and Play listing
- Waze PH / Help: links cited above
- Dasig Bantay, 11 Feb 2026: https://dasig.org/blog/dasig-bantay-report
- tara: https://jetzetsph.com/tara/ (counts dated 29 Dec 2026)
