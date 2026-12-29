# Google Maps Local Guides and Waze: contribution UX, marketing, and user journeys

Research date: 29 December 2026. Observations are from official help pages, product pages, Play Store listings, a Google blog post dated 7 April 2026, and a small number of secondary teardowns. Live app screens were not captured in this pass. Where a UI claim comes from a secondary writeup, it is labeled as such. Waze client rank names (Baby / Grown-Up / Warrior / Knight / Royalty) appear on community Wazeopedia, not on current official Waze Help pages; that uncertainty is marked below.

TekaTeka context used for inferences: location-first Philippines map web app; Maps.me-style header, left panel, map; visitors share location, see nearby cities, add pins with optional photos, confirm pins weekly, vote pins up/down, earn EXP and 20 badges. Constraints: location first, factual short copy.

---

## What is the first-run journey on Google Maps and Waze?

### Takeaway

Google Maps (especially on the web) opens a usable map first and asks for location when the visitor wants “My location.” Waze’s first-run is a short legal and account sequence, then a map that cannot navigate without GPS. Neither product’s official help describes a long onboarding tour; contribution is a later, signed-in step.

### Cited Findings

- Google Maps computer help says to open Google Maps, type an address or place name, and press Enter or click Search. Results appear as red mini-pins or red dots; square pins are ads. — [Search locations on Google Maps](https://support.google.com/maps/answer/3092445?hl=en)
- On computer, the visitor can hide the side panel with an arrow on the right of the panel, and can turn the side bar off from Menu. A Recents tab sits on the left. — [Search locations on Google Maps](https://support.google.com/maps/answer/3092445?hl=en)
- On computer, My location is at the bottom right. The blue dot shows location. A light blue circle around the dot means Maps is unsure; a smaller circle means more certainty. If the blue dot is missing or gray, Maps shows the last location visited. Maps estimates location from sources such as the web browser. — [Find & improve your location’s accuracy in Google Maps](https://support.google.com/maps/answer/2839911?hl=en)
- Computer help tells the visitor to give Maps location permission in the browser. If permission is missing, a message can say “Google Maps does not have permission to use your location.” If asked to share location, the visitor can choose Allow. — [Find & improve your location’s accuracy in Google Maps](https://support.google.com/maps/answer/2839911?hl=en)
- After a place is found, Google Maps help lists getting directions, info such as business hours and menus, and Street View. — [Get started with Google Maps](https://support.google.com/maps/answer/144349?hl=en)
- On the Android app, the home screen has three bottom tabs: Explore (“Choose where to go”), You (lists, saved trips, notifications, messages), and Contribute (“Share experiences, add info and reviews, and fix problems”). Location Sharing, Timeline, and Offline maps sit under the profile picture. — [Get started with Google Maps](https://support.google.com/maps/answer/144349?hl=en)
- A secondary teardown of the Google Maps Android app (19 of 20 screens captured on a real phone) states: “No tour: straight to the map after a location permission prompt.” It describes a system dialog with Allow while using, Only this time, or Don’t allow. This is not an official Google source. — [How Google Maps works](https://busy.dev/apps-library/google-maps)
- The same teardown describes map home as a full map with search bar, layers, locate and directions buttons, Explore/You/Contribute, and a place discovery sheet. Official Android help independently confirms the three bottom tabs and search-to-place flow. — [How Google Maps works](https://busy.dev/apps-library/google-maps); [Get started with Google Maps](https://support.google.com/maps/answer/144349?hl=en)
- Official Waze first-run help: open Waze, tap Get Started, read the license agreement and terms of use, read the privacy policy, then sign up with a Google account or email. — [Create a Waze account](https://support.google.com/waze/answer/6262597?hl=en)
- If email verification fails, Waze offers Continue as guest. Guest use is framed as a way to use Waze now; a recoverable personal account requires a verified email. — [Create a Waze account](https://support.google.com/waze/answer/6262597?hl=en)
- Waze requires location to navigate: “To navigate with Waze, you need to turn on your phone’s location and allow Waze to use your phone’s location.” — [Allow Waze to use your GPS](https://support.google.com/waze/answer/6083679?hl=en)
- After destination search, Waze help says: tap the search bar, type an address or point of interest, tap the destination, tap Go now. — [About Waze](https://www.waze.com/about)
- A 2020 independent UX writeup of Waze first-run described a welcome screen with core features and a large Get started button, terms, then a location request, then a map. That writeup is dated March 2020 and is not current official documentation. — [Waze UX writeup](https://medium.com/@stijn.hellem/waze-ccf6de25a2db)
- Google Maps Play Store listing (updated 15 December 2026) leads with navigation, then “Discover over 250 million businesses and places,” then “Explore with confidence knowing 500 million users contribute and keep the map up to date each year.” — [Google Maps on Google Play](https://play.google.com/store/apps/details?hl=en&id=com.google.android.apps.maps)
- Waze Play Store listing (updated 22 December 2026) leads with “Know what's ahead on the road with the help from other drivers” and “a live map that harnesses the local knowledge of tens of millions of drivers.” Contribution is listed as “Share what’s happening on the road with other drivers by reporting live incidents and hazards.” — [Waze on Google Play](https://play.google.com/store/apps/details?hl=en&id=com.waze)

### Inferences

- Google Maps web is closer to TekaTeka than the native apps: search, left panel, map, optional My location. Google Maps web still opens a country-scale map without location. TekaTeka’s rule that the map stays closed until the current area is known is stricter than Google Maps web.
- Waze treats location as a hard requirement for the core job (navigate). TekaTeka’s “keep asking, do not open a country-wide map” is closer to Waze than to Google Maps web.
- Both store listings sell the reader job first (navigate, find places, avoid surprises) and mention contribution as a later community fact. First-run is not a contribution funnel.
- Official Google Maps help does not document a first-run tour. The “no tour” claim is supported by a secondary teardown, not by Google Help.

### Gaps

- Official Google Maps Help does not describe the exact first-launch permission dialog copy or whether the Android app can be used after Don’t allow. The busy.dev teardown is the only screen-level source found for that dialog.
- Official Waze Help documents Get Started, terms, privacy, and signup, but does not document the post-signup home screen, first-drive prompt, or whether a guest can report. The 2020 Medium writeup is too old to treat as 2026 UI.
- No 2026 official source was found for Google Maps web first visit (cookie banner, location prompt timing, or whether the map opens before permission).
- App store screenshot archives were found, but individual 2026 screenshot captions were not retrieved in this pass. Play Store listings were used for marketing copy, not for screenshot-level UI.

---

## Which map, place card, contribute, confirm, photo, and report components drive contribution?

### Takeaway

Contribution is driven by a small set of reusable surfaces: map + search, a place card with facts and actions, a dedicated Contribute hub, photo attach flows, Suggest an edit / fact-check prompts, and in-the-moment confirm prompts (“Is this still here?” / “Still there” / “Not there”). Waze adds a one-tap report button and editor review before a new place appears.

### Cited Findings

**Map and search**

- Google Maps computer: search box, category buttons that change with transport mode, filters (price, hours, hotel), results as mini-pins, side panel that can be hidden. Place info includes address, hours, phone, website, ratings or reviews. — [Search locations on Google Maps](https://support.google.com/maps/answer/3092445?hl=en)
- A place can be opened by selecting a mini pin, dropping a pin, or searching. — [Search locations on Google Maps](https://support.google.com/maps/answer/3092445?hl=en)

**Place card**

- On computer, after search, the rating sits below the place name; clicking the review count opens reviews. Write a review is on the left panel after scrolling. — [Add, edit, or delete Google Maps reviews & ratings](https://support.google.com/maps/answer/6230175?hl=en)
- Reviews are public and cannot be anonymous. The date on a review is the publish date. Helpful votes are shown; the voter’s name is not shown to others. Reviews can be flagged as inappropriate. — [Add, edit, or delete Google Maps reviews & ratings](https://support.google.com/maps/answer/6230175?hl=en)
- A secondary 2026 icon guide describes the mobile place card as sliding up from the bottom, with rating, Directions, Save, Share, Close, and swipe-up tabs such as Overview, Reviews, Photos. Official help confirms rating, reviews, photos, and directions on a place, but does not list every tab name. — [Google Maps Icons and Symbols](https://techpp.app/explained/google-maps-icons-symbols); [Get started with Google Maps](https://support.google.com/maps/answer/144349?hl=en)
- The same secondary guide lists Contribute-tab round buttons: Add place, Update place, Add review, Add photo, Answer questions, and a New Contributor badge that starts gray. Official help confirms Add place, Write review, Add Photo, Edit map, and Contribute more, but does not list every icon. — [Google Maps Icons and Symbols](https://techpp.app/explained/google-maps-icons-symbols); [Use the Contribute tab](https://support.google.com/maps/answer/9678350?hl=en)

**Contribute hub**

- Android Contribute tab: add places, write reviews, upload photos, suggest an edit, submit road and place corrections, manage Maps profile, find contribution views and impact. Sign-in is required to find content on the tab. First-time contributors “follow the on-screen instructions to get started.” — [Use the Contribute tab](https://support.google.com/maps/answer/9678350?hl=en)
- Contribute tasks listed in official help: Edit map; Write review (choose a place, tap stars, optional text); Add Photo (select photos, Select a place, Post; locations suggested from photo location; “Somewhere else?” if wrong); Contribute more (prompted to share experiences of places visited). If Timeline is on, suggested places to review appear. — [Use the Contribute tab](https://support.google.com/maps/answer/9678350?hl=en)
- Contribute tab also shows past contributions, total review views, and total photo views. — [Use the Contribute tab](https://support.google.com/maps/answer/9678350?hl=en)
- “Find content to contribute” lists: places to review; photos to add; questions to answer; places with missing info such as hours or phone; places with info that must be verified, such as hours or closures. Path: Contribute, scroll to bottom, Contribute now. — [Contribute to Google Maps & earn points](https://support.google.com/maps/answer/6304221?co=GENIE.Platform%3DAndroid&hl=en)
- Computer: Menu > Your contributions. Contribute tab can suggest places to review. — [Add, edit, or delete Google Maps reviews & ratings](https://support.google.com/maps/answer/6230175?hl=en)
- Add a missing place on computer: search the address, click Add a missing place. On Android: Contribute > Add place. The place “shows publicly once it’s added.” — [Add a missing place to Google Maps](https://support.google.com/maps/answer/6320846?hl=en)

**Photos**

- Photos and videos up to 30 seconds can be added to places of interest. They cannot be added to addresses, coordinates, private residences, or geographical areas. Posted media is public with the contributor’s name, other contributions, and location info on the media. — [Add, remove & share photos or videos in Google Maps](https://support.google.com/maps/answer/2622947?hl=en)
- Computer place page: scroll down, Add photos & videos. Computer Your contributions > Contribute > Add your photos to Maps only appears if phone photos have location and Timeline is on. — [Add, remove & share photos or videos in Google Maps](https://support.google.com/maps/answer/2622947?hl=en)
- Android place page: Photos > Add a photo, from gallery or camera. Explore also has Add a post. Google Photos share sheet can Add to Maps. — [Add, remove & share photos or videos in Google Maps](https://support.google.com/maps/answer/2622947?co=GENIE.Platform%3DAndroid&hl=en) (Android path from search snippet of the same help article; computer fetch confirmed place-page and contributions paths)
- Photo updates: place page > Updates > By visitors > Add a photo update. Allowed topics include hours changes, seasonal menus, new products, renovations, exhibits. Most recent update shows first. — [Post photo updates of a place](https://support.google.com/maps/answer/10028567?hl=en)
- April 2026 Google blog: if media access is on, recent-experience photos and videos are highlighted on the Contribute tab; “All you have to do is tap and post.” Photo/video recommendations were global on Android, with iOS expansion “in the coming months.” Gemini caption drafts were English, iOS, U.S. at announcement. — [3 updates that make contributing to Maps easier](https://blog.google/products-and-platforms/products/maps/contributor-updates/)
- Photo quality tips: photo at the correct location, not a selfie, not blurry, no superimposed text. — [Tips for contributing high quality reviews & photos](https://support.google.com/maps/answer/10357321?hl=en)
- Media policy: use media you captured at the location; location should be the primary subject; avoid screenshots, stock, collages, heavy filters. — [Tips for posting media to Maps](https://support.google.com/contributionpolicy/answer/7411351?hl=en)

**Confirm, edit, report (Google Maps)**

- Check the facts: when Google needs verification, the user can verify place existence, hours, closures, reopenings, and earn 1 point per fact checked. Suggested edits are based on Timeline and Search History. Location must be on to enter moderator mode. Path: Contribute > More ways to contribute > swipe categories > Check the facts. “Only answer questions about facts you can verify with direct knowledge.” — [Check facts about places on Google Maps](https://support.google.com/maps/answer/7186667?hl=en)
- Place status edits: Suggest an edit > Place closed or not here. Options: Temporarily closed, Permanently closed, Doesn’t exist here, Duplicate, Offensive/harmful/misleading, Not open to the public, Moved, Reopened. “Do not mark a place open or closed based on its hours.” Edits are reviewed and can take time to publish. Sign-in required. Some attributes are country-limited. — [Mark a place reopened or closed on Google Maps](https://support.google.com/maps/answer/10552932?hl=en)
- During navigation, Google Maps can show a Report control. Incident types include Crash, Slowdown, Mobile speed camera, Police, Construction, Lane closure, Object on road, Flooded road, Low visibility, Unplowed road. “Only make a report if it's safe to do so.” — [Use navigation in Google Maps](https://support.google.com/maps/answer/3273406?hl=en)
- When near a reported incident, Maps prompts “Is this still here?” with Yes or No. — [Use navigation in Google Maps](https://support.google.com/maps/answer/3273406?hl=en)
- Photos can be reported: open gallery, More > Report a problem. Photo updates: Updates > More > Report update. — [Add, remove & share photos or videos in Google Maps](https://support.google.com/maps/answer/2622947?hl=en); [Post photo updates of a place](https://support.google.com/maps/answer/10028567?hl=en)

**Waze report, confirm, place, photo**

- Hazard report: tap the report control, tap Hazard. Hazard is selected by default. Optional types: Construction, Car on shoulder, Broken traffic light, Pothole, Object. Tap Report, or wait a few seconds and Waze sends automatically. Voice: “Talk to Waze… use everyday language.” — [Report road hazards](https://support.google.com/waze/answer/13739290?hl=en)
- Wrong report: tap Not there. That decreases how long the report stays on the map. Display time “changes based on the number of users who react to them.” — [Report road hazards](https://support.google.com/waze/answer/13739290?hl=en)
- A report cannot be edited or removed after it is added. It “only becomes visible to other drivers if multiple other users report the same issue.” — [Report road hazards](https://support.google.com/waze/answer/13739290?hl=en)
- Excessive reporting: Waze limits reports; suggested limit is about once per minute. Blocks: first flag 24 hours, second 7 days, third 30 days. — [Report road hazards](https://support.google.com/waze/answer/13739290?hl=en)
- Confirm: when driving by a reported location, a pop-up appears. Tap Still there or Not there. Badges are earned for reporting and confirming. Confirm/report badges are not supported on Android Auto, AAOS, or CarPlay. — [Earn badges](https://support.google.com/waze/answer/12237550?hl=en)
- Add a place: menu > Place > take a photo > name > category > house number > Done. Volunteer map editors review it. The submitter gets an email with the decision. Photo rules: clear outdoor shot of that place; no faces, no full license plates, no interiors in the default rule. — [Add a place to the map](https://support.google.com/waze/answer/6262592?hl=en)
- Edit an existing place: search > result > More > Edit > Done. Same editor review and email. — [Add a place to the map](https://support.google.com/waze/answer/6262592?hl=en)
- Map Editor suggestion mode shows a banner: “Any changes will be approved before being published.” The button says Send for review instead of Save. Local editors review; both suggester and editor get map-edit credit. — [Suggest an edit on the Waze Map Editor](https://support.google.com/waze/answer/14324943?hl=en)
- Anyone with a Waze account can become a map editor at waze.com/editor. About page claims 500,000+ volunteer Map Editors and 2 billion+ edits annually. — [About Waze](https://www.waze.com/about)

### Inferences

- The contribution loop is: see a place or incident → one obvious action on that object (review, photo, edit, report) → optional later hub that lists unfinished tasks near the user.
- Confirm is a proximity prompt, not a settings page. Google Maps uses “Is this still here?” Yes/No during navigation. Waze uses Still there / Not there when driving past a report. TekaTeka’s weekly “Still accurate” is the same job with a slower clock.
- Waze hides a new report from other drivers until multiple people report the same issue. That is a trust gate TekaTeka does not currently use; TekaTeka instead starts pins at 3 points and removes them at 0.
- Google Maps publishes a newly added place immediately (“shows publicly once it’s added”). Waze holds a newly added place until editors approve it. TekaTeka currently publishes pins immediately, with later vote-based removal.
- Photo attach is place-scoped. Google Maps refuses photos on raw addresses and coordinates. TekaTeka pins are general map notes, so a photo-on-pin rule is closer to “this note,” not “this business listing.”

### Gaps

- Official help does not give pixel-level layouts of the 2026 Contribute tab, place card tabs, or Waze report sheet. Secondary teardowns fill some of that, with the risk that UI changed after capture.
- Official Waze Help does not document the exact report-button placement on the 2026 map (orange button is mentioned on About as “orange Report menu icon,” but the hazard article uses an icon that did not render in the fetch).
- No official source was found for whether Google Maps computer shows Check the facts or Contribute now. Fact-check help is written for phone or tablet.
- Waze community posts say photos of existing places are prompted on arrival and must be taken in-app. Official add-place help requires a camera photo for a new place. The arrival prompt for existing places was not confirmed on a current official help page in this pass.

---

## How do Local Guides points, levels, badges, and Waze points/ranks work in the UI?

### Takeaway

Google Maps shows Local Guide level, points, and permanent badges on the Contribute profile, with points delayed up to 24 hours. Waze shows points under the profile name and level plus badges under Achievements, and keeps a login-gated web leaderboard. Google’s ladder is absolute points and named badges. Waze’s public documentation is clearer on point values than on current in-app rank names.

### Cited Findings

**Google Local Guides points and levels**

- Local Guides is a global community that writes reviews, shares photos, answers questions, adds or edits places, and checks facts. Contributions earn points. The program is for individuals, not businesses. — [About Local Guides](https://support.google.com/maps/answer/6225846?hl=en)
- Official point table: Review 10; review over 200 characters +10 bonus; Rating 1; Photo 5; Photo tags 3; Video 7; Caption 10; Answer 1; Q&A response 3; Edit 5; Place added 15; Road added 15; Fact checked 1; Reported incorrect 1. — [Local Guides points, levels & badging](https://support.google.com/maps/answer/6225851?hl=en)
- Levels: 1 = 0; 2 = 15; 3 = 75; 4 = 250; 5 = 500; 6 = 1,500; 7 = 5,000; 8 = 15,000; 9 = 50,000; 10 = 100,000. The Local Guides badge on contributions means Level 4 and at least 250 points. Level 4 “helps your contributions to places get noticed.” — [Local Guides points, levels & badging](https://support.google.com/maps/answer/6225851?hl=en)
- Points and level can take up to 24 hours to update. Points do not expire, but can decrease if content is removed for policy violations. Points from permanently closed businesses that were removed do not count. — [Local Guides points, levels & badging](https://support.google.com/maps/answer/6225851?hl=en)
- Benefits named on the help page: higher levels, early access to Google features, invites to special events. — [Local Guides points, levels & badging](https://support.google.com/maps/answer/6225851?hl=en)
- Computer: Menu > Your contributions > name; points are on the profile. Android: Contribute > name > contribution count. — [Contribute to Google Maps & earn points](https://support.google.com/maps/answer/6304221?hl=en)
- Profile: Contribute > View your profile. Under the name: Local Guide level and points. Arrow opens badges and contribution count. Profile also shows views, reactions, topic chips, and a bio up to 200 characters. — [View & edit your Google Maps profile](https://support.google.com/maps/answer/9320433?hl=en)

**Google badges**

- Badges are permanent and visible to anyone who visits the profile. — [Add to Google Maps and earn badges](https://support.google.com/maps/answer/9197204?hl=en)
- New Contributor: 2 photos, 2 reviews, 2 answered questions. — [Add to Google Maps and earn badges](https://support.google.com/maps/answer/9197204?hl=en)
- Reviewer: Novice 3 reviews; Expert 25 reviews + 5 long reviews + 5 reactions; Master 100 reviews + 50 long reviews + 50 reactions. — [Add to Google Maps and earn badges](https://support.google.com/maps/answer/9197204?hl=en)
- Photographer: Novice photos of 3 places; Expert 25 places + 100 photos + 100,000 views; Master 100 places + 1,000 photos + 1,000,000 views. Director badges use the same pattern for videos. — [Add to Google Maps and earn badges](https://support.google.com/maps/answer/9197204?hl=en)
- Trailblazer: first photo, first review, and add a place (1 / 10 / 50). Fact Finder: place updates and answered questions (Novice: 3 updates + 25 answers). — [Add to Google Maps and earn badges](https://support.google.com/maps/answer/9197204?hl=en)
- April 2026: total points will be displayed on the Contribute tab; Local Guide levels highlighted on profiles; achievement badges updated so “expert fact-finder, a master photographer or a rising novice” is clear at a glance; high-level contributors get gold-colored profiles. Rolling out globally on Android, iOS, and desktop. — [3 updates that make contributing to Maps easier](https://blog.google/products-and-platforms/products/maps/contributor-updates/)
- The same post claims a community of over 500 million contributors. — [3 updates that make contributing to Maps easier](https://blog.google/products-and-platforms/products/maps/contributor-updates/)

**Waze points, level, badges, leaderboard**

- Points require a connected, verified email. — [Earn points on Waze](https://support.google.com/waze/answer/6273662?hl=en)
- Official point table: complete a drive 5; button report 6; voice report 9; tap There or Not there 2; gas types/prices 8; map edit 3; place photo 9; place update 6 for the first detail of the day then 3; new street name 6; house numbers 3. A detail is category, location, hours, services, description, phone, or website. — [Earn points on Waze](https://support.google.com/waze/answer/6273662?hl=en)
- View points: open Waze, tap profile, View profile. Points sit below the name. Achievements shows level and badges. — [View your points & level](https://support.google.com/waze/answer/6273631?hl=en)
- Official help points to a Waze Leaderboard to compare points with other Wazers. — [View your points & level](https://support.google.com/waze/answer/6273631?hl=en)
- Badges: earned by reporting and by confirming other Wazers’ reports. View: profile > Achievements; See all next to “Badges earned.” History shows views and confirmations on the user’s reports. — [Earn badges](https://support.google.com/waze/answer/12237550?hl=en)
- Waze staff announcement, 12 December 2023: leaderboard was removed from the app “to make way for the new gamification system,” then relaunched at waze.com/leaderboard, login required. Default board is where the user drove most in the past 30 days. Each user appears on a global board and one local board. Top section shows username, mood, points, and rank. Own points real-time; others may be up to 24 hours old. — [New Leaderboard Now Live!](https://www.waze.com/discuss/t/new-leaderboard-now-live/329759)
- Staff follow-ups: 30 January 2024, users ranked below 500 can see their rank at the bottom of the table. 21 June 2024, Weekly and Monthly time slicers added. — [New Leaderboard Now Live!](https://www.waze.com/discuss/t/new-leaderboard-now-live/329759)
- Community Wazeopedia (USA, 7 August 2024) lists client levels: Waze Baby (“Drive 100 miles to become a Grown up”); Grown-Up (can pick a new mood); Warrior (top 10% in region, shield); Knight (top 4%, sword); Royalty (top 1%, crown). Top percentages recalculated monthly, so the points needed can rise. Client ranks are separate from editor ranks. This page also says higher client levels grow reporting permissions and report influence on routing. — [Your Rank and Points](https://www.waze.com/discuss/t/your-rank-and-points/377943)
- The same Wazeopedia page says users no longer receive points for mileage, only a flat 5 points per drive, matching official help. It also lists editor ranks 1–6 with edit-count suggestions and lock permissions. — [Your Rank and Points](https://www.waze.com/discuss/t/your-rank-and-points/377943)
- Official Waze Help pages fetched in this pass do not list Baby / Grown-Up / Warrior / Knight / Royalty, and do not list badge names or badge thresholds.

### Inferences

- Google’s UI lesson: put the score on the contribution home, put level on the public profile, and use a first visible badge (Level 4 / New Contributor) as social proof on later contributions.
- Google pays more for adding a missing place (15) than for a photo (5) or a fact check (1). TekaTeka currently pays 10 EXP for a pin, 5 for a photo, 2 for a confirm. That is the same shape: create > enrich > verify.
- Google badges mix volume, quality (200+ character reviews), and social proof (reactions, photo views). TekaTeka’s 20 EXP-threshold badges are simpler and closer to Local Guide levels than to Google’s skill badges.
- Waze pays for presence (a completed drive) as well as contribution. TekaTeka has no “I opened the map today” reward; its weekly board is contribution-only.
- Waze moved the competitive leaderboard off the driving UI. TekaTeka’s weekly This week board in the location panel is closer to a local contribution board than to Waze’s old in-app scoreboard. A weekly reset is a TekaTeka choice; Waze staff later added weekly/monthly slicers on the web board.
- Waze rank names and “drive 100 miles” should not be copied as current official UI without a 2026 in-app check. Official 2026 help only confirms points, level, badges, and a leaderboard.

### Gaps

- Official Waze Help does not publish current client rank names, rank thresholds, or the full badge catalog. Wazeopedia (2024) is community documentation and may be stale in 2026.
- Official Google Help does not document the gold profile treatment; that claim is from the April 2026 blog and may still be rolling out as of 29 December 2026.
- No official source was found for whether Local Guide points appear immediately in the header the way TekaTeka shows EXP after login. Help says points can take up to 24 hours.
- Waze leaderboard page requires login; live 2026 board contents were not inspected.
- Google Local Guides marketing page mentions early access and a forum, but does not list current physical rewards. Older “Local Guides perks” programs were not researched.

---

## How do they show freshness, trust, and “is this still accurate?”

### Takeaway

Freshness is shown as dates, recency order, and in-the-moment confirm prompts. Trust is shown as public attribution, review counts, helpful votes, Local Guide level, editor review, and delayed or gated publication. “Is this still accurate?” is asked as a short Yes/No or Still there/Not there, and only of people with a reason to know.

### Cited Findings

- Google Maps review date is the publish date. If a review is edited, the last-edit date becomes the post date. — [Add, edit, or delete Google Maps reviews & ratings](https://support.google.com/maps/answer/6230175?hl=en)
- Place rating and review count sit under the place name. Helpful vote totals are public. — [Add, edit, or delete Google Maps reviews & ratings](https://support.google.com/maps/answer/6230175?hl=en)
- Photo updates: “For places that have multiple updates, the most recent update shows up first.” Updates can cover hours changes, renovations, and similar time-sensitive facts. — [Post photo updates of a place](https://support.google.com/maps/answer/10028567?hl=en)
- Check the facts covers existence, hours, closures, and reopenings. Users are told to answer only with direct knowledge. — [Check facts about places on Google Maps](https://support.google.com/maps/answer/7186667?hl=en)
- Contribute now includes “Places with info that must be verified, like business hours or closures.” — [Contribute to Google Maps & earn points](https://support.google.com/maps/answer/6304221?co=GENIE.Platform%3DAndroid&hl=en)
- Navigation prompt: “Is this still here?” Yes or No. — [Use navigation in Google Maps](https://support.google.com/maps/answer/3273406?hl=en)
- Local Guides badge on contributions signals Level 4 / 250 points, “helps your contributions to places get noticed.” — [Local Guides points, levels & badging](https://support.google.com/maps/answer/6225851?hl=en)
- April 2026: gold-colored profiles to help readers “spot high-level contributors.” — [3 updates that make contributing to Maps easier](https://blog.google/products-and-platforms/products/maps/contributor-updates/)
- UGC policy: posts must be based on real experiences; fake content, stolen photos, and incorrect edits can be removed. Google uses people and machine learning. Places, areas, or categories can have UGC suspended. — [Maps user-generated content policy](https://support.google.com/contributionpolicy/answer/7422880?hl=en)
- Local Guides guidelines: contributions must be based on real experiences; fake edits, stolen photos, and incorrect edits are prohibited. — [Local Guides community guidelines](https://support.google.com/maps/answer/7358351?hl=en)
- Google listing sources include crawled web content, licensed data, user contributions, business owners, and Google’s own interactions with a place. Review summaries use reviews from the past year. — [How Google sources and uses information in local listings](https://support.google.com/local-listings/answer/9851099?hl=en)
- Places API documents `relativePublishTimeDescription` on reviews and `visitDate` truncated to year and month. That is API evidence that recency is a first-class review field; it does not by itself prove the exact consumer UI string. — [Places API Place resource](https://developers.google.com/maps/documentation/places/web-service/reference/rest/v1/places)
- A 2020 third-party post described “Updated by the business” under hours. That source is old and not official 2026 Maps Help. — [Hours last updated notification](https://www.chatmeter.com/resource/blog/google-my-business-updatenew-hours-last-updated-notification-added-to-gmb-profiles/)
- Waze reports are temporary. Display time changes with how many users react. Not there shortens display. — [Report road hazards](https://support.google.com/waze/answer/13739290?hl=en)
- Waze confirm pop-up: Still there or Not there. — [Earn badges](https://support.google.com/waze/answer/12237550?hl=en)
- A Waze Product Expert on a November 2025 community thread said a user cannot tap Still there on their own report, and unconfirmed hazard alerts disappear. Community answers are not official policy pages. — [Pothole reports disappearance](https://support.google.com/waze/thread/391387980/pothole-reports-disappearance?hl=en)
- Waze place adds and edits wait for volunteer editor review; the submitter is emailed the decision. — [Add a place to the map](https://support.google.com/waze/answer/6262592?hl=en)
- Waze Map Editor suggestion banner: “Any changes will be approved before being published.” — [Suggest an edit on the Waze Map Editor](https://support.google.com/waze/answer/14324943?hl=en)
- Waze About: maps kept up to date by volunteer editors using satellite imagery, government feeds, and user reports. — [About Waze](https://www.waze.com/about)
- Google Maps blue-dot accuracy circle is a location-trust UI: smaller circle, more certainty. — [Find & improve your location’s accuracy](https://support.google.com/maps/answer/2839911?hl=en)

### Inferences

- Both products separate “this fact is old” from “this fact is false.” Google asks Check the facts and Suggest an edit. Waze lets later drivers vote Still there / Not there and lets time expire the report.
- TekaTeka already has the right primitives: time added on the pin card, weekly Still accurate, vote score, changelog when a pin is removed. The missing competitor patterns are: recency on the card as a first-class line; a confirm prompt when the visitor is near the pin; a public count of this week’s confirms; and a trust mark for repeat contributors.
- Google asks confirmers to use direct knowledge and location. TekaTeka’s weekly confirm is account-gated, not location-gated. A location-near-pin rule would match both competitors more closely.
- Waze’s “cannot confirm your own report” is a useful trust rule. TekaTeka already blocks voting on one’s own pin; the product notes say confirm is for someone else’s pin.
- Immediate public pins (Google add place, TekaTeka) need a fast correction path. Editor-reviewed pins (Waze) need a waiting state. TekaTeka’s vote-to-zero removal is a third model: publish first, community can retire.

### Gaps

- Official 2026 Google Maps Help fetched here does not document the exact consumer strings “Updated by visitors” or “Updated by the business.” Those strings appear in older community or SEO posts.
- Official Waze Help does not state the default lifetime of a report in minutes or hours, only that lifetime changes with reactions.
- Official Waze Help does not confirm the “cannot confirm your own report” rule; that comes from a 2025 community expert reply.
- No source was found for a Google Maps place-card “last confirmed” count comparable to TekaTeka’s weekly confirm tally.
- Live 2026 place cards were not opened in this research pass, so current freshness labels on Philippine listings are unverified.

---

## What marketing or in-product prompts turn a reader into a contributor?

### Takeaway

Marketing sells local usefulness and a large contributor community. In-product conversion is a Contribute tab, task lists of nearby unfinished work, photo suggestions from the camera roll, post-visit review prompts, impact stats (views), and points that appear after publish. Waze converts during the drive: report what you see, then confirm what others reported.

### Cited Findings

- Local Guides marketing page headline: “Share your world as a Local Guide.” Subheads: make an impact on your community; everyone can contribute; “Tap Contribute in the Google Maps app to get started.” Actions listed: write a review, add a photo, update the facts, add a missing place, update the map. Then: “Earn points, level up and unlock benefits,” including early access to new Google features. Community stories are place-specific (small businesses, trails, heritage). — [Local Guides](https://maps.google.com/localguides/)
- About Local Guides: “Millions of people rely on contributions from Local Guides to decide where to go, what to do, and how to get there.” — [About Local Guides](https://support.google.com/maps/answer/6225846?hl=en)
- Play Store: “Explore with confidence knowing 500 million users contribute and keep the map up to date each year.” Reader benefits listed first: reviews, photos, busy times, questions. — [Google Maps on Google Play](https://play.google.com/store/apps/details?hl=en&id=com.google.android.apps.maps)
- April 2026 product marketing: “Local knowledge from people around the world plays a big part in how Google Maps delivers fresh information.” Three conversion changes: highlight recent photos on Contribute; Gemini caption drafts; show points, levels, badges, and gold profiles. — [3 updates that make contributing to Maps easier](https://blog.google/products-and-platforms/products/maps/contributor-updates/)
- Contribute tab: first-time users follow on-screen instructions. Suggested reviews appear if Timeline is on. Contribute more prompts sharing of places visited. Impact: total review views and photo views. — [Use the Contribute tab](https://support.google.com/maps/answer/9678350?hl=en)
- Contribute now task list: places to review, photos to add, questions, missing info, info that must be verified. — [Contribute to Google Maps & earn points](https://support.google.com/maps/answer/6304221?co=GENIE.Platform%3DAndroid&hl=en)
- Computer Your contributions > Contribute suggests places to review. — [Add, edit, or delete Google Maps reviews & ratings](https://support.google.com/maps/answer/6230175?hl=en)
- Points are awarded if content is published, and can take 24 hours. — [Contribute to Google Maps & earn points](https://support.google.com/maps/answer/6304221?hl=en)
- Waze Play Store: community knowledge first, then “Share what’s happening on the road with other drivers by reporting live incidents and hazards.” — [Waze on Google Play](https://play.google.com/store/apps/details?hl=en&id=com.waze)
- Waze About headline: “Behind every waze route is an amazing volunteer community mapping the world.” FAQ: community-driven; over 200 million drivers. — [About Waze](https://www.waze.com/about)
- Waze Communities page: “From map editors to localizers, a global community of volunteers builds waze - join in!” Map editors: “Own your streets - edit and fix waze map for instant real-world impact.” Testimonials stress local roads, safety, and time saved. — [Waze Communities](https://www.waze.com/en/communities)
- Waze in-product conversion: report from the map; confirm pop-up when driving past a report; badges for both; History shows views and confirmations. — [Earn badges](https://support.google.com/waze/answer/12237550?hl=en)
- Waze points for driving, reporting, confirming, and editing. Email verification required to earn points. — [Earn points on Waze](https://support.google.com/waze/answer/6273662?hl=en)
- A July 2026 Play Store review complained that a full-screen voice-report prompt appears after a destination is chosen and driving starts. That is user-reported, not official UI documentation, but it is evidence that Waze still pushes contribution during a drive. — [Waze on Google Play](https://play.google.com/store/apps/details?hl=en&id=com.waze)
- Google reviews help: “Your reviews and opinions are voluntary. We don’t pay reviewers.” — [Add, edit, or delete Google Maps reviews & ratings](https://support.google.com/maps/answer/6230175?hl=en)

### Inferences

- The reader-to-contributor turn is usually a small ask attached to a place the person already opened, or a task list of nearby gaps. It is rarely a separate marketing site.
- Google’s 2026 changes reduce contribution friction (suggested photos, caption drafts) and increase visible status (points on Contribute, gold profiles). TekaTeka already shows EXP, badge count, and next badge in the header after login. That matches Google’s “see progress” pattern.
- Waze converts by making contribution part of the current trip. TekaTeka’s equivalent is: after the visitor sees nearby pins, offer Still accurate or a missing pin, with short factual copy.
- Impact stats (views, confirmations) are a return-visit hook. TekaTeka’s changelog and weekly board can play that role if they show what the visitor’s pin or confirm did.
- Community-size claims (500 million contributors; 200 million drivers) work for Google and Waze. TekaTeka has no usage metrics on hand and should not invent them. Local copy can stay factual: nearby pins, this week’s confirms, time added.

### Gaps

- Official help does not quote the exact first-time Contribute onboarding screens or the exact “Contribute now” card copy.
- No official source was found for Google Maps web prompts such as “How was [place]?” after a visit. Timeline-based suggested reviews are documented for the app.
- Waze official help does not document a first-drive contribution coach mark. The 2020 Medium writeup described a “start driving” balloon; that is not current evidence.
- No Philippines-specific Local Guides or Waze campaign pages were found in this pass.

---

## What should a small Philippines map product copy, adapt, or avoid?

### Takeaway

Copy the location-to-place-to-small-ask loop, the place card, weekly or nearby confirm, public recency, and a visible score with a next badge. Adapt Google’s Contribute hub and Waze’s Still there / Not there into TekaTeka’s left panel and pin card, in short factual English. Avoid navigation-scale gamification, unverified community-size claims, anonymous reviews, and contribution prompts that interrupt the first location answer.

### Cited Findings

- TekaTeka product constraints: location first; map stays closed until the current area is known; left panel for current city and nearby places; pins with title, details, optional image; weekly Still accurate; up/down votes; EXP and 20 badges; weekly This week board; factual short copy; Maps.me-style header, left panel, map. — [PRODUCT.md](file:///Users/adrianestopace/Desktop/TekaTekaApp/PRODUCT.md) (internal product notes, not a public competitor source)
- Google Maps web already uses search + side panel + map + My location. — [Search locations on Google Maps](https://support.google.com/maps/answer/3092445?hl=en); [Find & improve your location’s accuracy](https://support.google.com/maps/answer/2839911?hl=en)
- Google contribution entry points are Contribute, the place card, and Check the facts. — [Use the Contribute tab](https://support.google.com/maps/answer/9678350?hl=en); [Check facts about places on Google Maps](https://support.google.com/maps/answer/7186667?hl=en)
- Google freshness and trust tools: review dates, most-recent photo updates, fact checks, Suggest an edit, “Is this still here?”, Local Guide badge, public attribution. — [Add, edit, or delete Google Maps reviews & ratings](https://support.google.com/maps/answer/6230175?hl=en); [Post photo updates of a place](https://support.google.com/maps/answer/10028567?hl=en); [Use navigation in Google Maps](https://support.google.com/maps/answer/3273406?hl=en); [Local Guides points, levels & badging](https://support.google.com/maps/answer/6225851?hl=en)
- Waze freshness and trust tools: temporary reports, Still there / Not there, multi-user visibility, editor review, rate limits. — [Report road hazards](https://support.google.com/waze/answer/13739290?hl=en); [Earn badges](https://support.google.com/waze/answer/12237550?hl=en); [Add a place to the map](https://support.google.com/waze/answer/6262592?hl=en)
- Google photos cannot be attached to bare coordinates or private residences. — [Add, remove & share photos or videos in Google Maps](https://support.google.com/maps/answer/2622947?hl=en)
- Waze place photos: outdoor, clear, no faces, no full plates. — [Add a place to the map](https://support.google.com/waze/answer/6262592?hl=en)
- Google UGC: real experience, no fake engagement, no incentivized reviews. — [Maps user-generated content policy](https://support.google.com/contributionpolicy/answer/7422880?hl=en); [Prohibited & restricted content](https://support.google.com/contributionpolicy/answer/7400114?hl=en)
- TekaTeka already withholds comments on some sensitive pin titles until review, while still allowing weekly Still accurate. — [PRODUCT.md](file:///Users/adrianestopace/Desktop/TekaTekaApp/PRODUCT.md)

### Inferences

**Copy**

- First screen answers “where am I?” before any contribution ask. Google and Waze both treat location as the start of usefulness. TekaTeka already does this, more strictly than Google Maps web.
- Pin card should keep title, details, photo, distance, and time added, then add one confirm action and the vote control. That matches place-card + “is this still accurate?” without adding a review essay.
- Show recency in plain words: time added, confirms this week, last confirm if available. Google and Waze both treat time as a trust signal.
- After login, keep EXP, badge count, and next badge in the header. Google’s 2026 change was to make points and level harder to miss.
- A nearby-task list in the left panel (“pins to confirm,” “pins with no photo”) is the small-product version of Contribute now.
- Weekly board scoped to the visitor’s area is closer to Waze’s local leaderboard than to a global fame board. Keep it weekly and local.
- Photo rules in short copy: photo of this place, no faces, no plates, no screenshots. Both products publish those rules.

**Adapt**

- Google’s Contribute tab is a third home destination. TekaTeka has no bottom tabs; put the same jobs in the left panel and on the pin card.
- Waze Still there / Not there is a two-button confirm. TekaTeka’s Still accurate is one-sided. A “Not accurate” path already exists as downvote; keep the labels factual and distinct: confirm freshness vs vote quality.
- Google fact check is a yes/no about a specific fact. TekaTeka pins are free-text notes, so confirm should stay “still accurate,” not a fake hours editor.
- Waze holds new places for editor review. TekaTeka publishes immediately. For a small product, keep publish-first, but keep the existing nearby-pin check, 25 m duplicate block, vote-to-remove, and review gate on sensitive titles.
- Google pays 1 point for a fact check and 15 for a new place. TekaTeka’s 2 EXP confirm vs 10 EXP pin is the same incentive shape. Keep confirm cheaper than create so farming confirms is less attractive than adding a real pin.
- Waze requires a verified email to earn points. TekaTeka already requires sign-in for votes and shows EXP after login. Keep contribution rewards behind an account.
- Waze rate-limits reports. TekaTeka already limits how many new pins one visitor can save in a short window. Keep that; consider a similar limit on confirms if abuse appears.

**Avoid**

- Do not block the first location answer with a contribution tour, badge pitch, or leaderboard. Neither official first-run flow leads with gamification.
- Do not copy Waze driving ranks, moods, or “drive 100 miles.” TekaTeka is a stationary local map, not a navigation client. Rank names are also not confirmed on 2026 official Waze Help.
- Do not copy Google’s 10-level, 100,000-point ladder or million-view photographer badges. TekaTeka’s 20 EXP badges to 1000 EXP fit a small community better.
- Do not claim “millions of contributors” or invent Philippine usage numbers. Product notes say there are no testimonials or usage metrics.
- Do not allow anonymous pins or reviews. Google reviews are public and named.
- Do not attach photos to raw coordinates with no place title. Google refuses media on addresses and coordinates.
- Do not use long marketing copy. Competitor help and store listings are short and job-first. TekaTeka’s copy rule matches that.
- Do not interrupt a phone-sized map with a full-screen contribution prompt. A 2026 Waze store review shows how that fails when the user is trying to drive; TekaTeka’s risk is interrupting the first map open.
- Do not treat police, checkpoint, or similar pins as ordinary social posts. TekaTeka already closes comments on those titles. Google and Waze both have special handling for incident reports and policy-sensitive places.

**Philippines-specific notes (inference, not sourced from a PH campaign)**

- Nearby cities and municipalities are the right first local objects. Google Explore and Waze search assume a dense POI graph; TekaTeka’s bundled city list is the honest first dataset.
- English factual labels (Still accurate, This week, My location) match both products’ help-center tone. No source in this pass documented Tagalog or Taglish UI on Google Maps or Waze Philippines.
- Location permission denial should keep a short ask. Google Maps web can still show a map; TekaTeka’s product rule is stricter and closer to Waze’s “location required for the core job.”

### Gaps

- No Philippines-specific UX teardown of Google Maps or Waze was found. All UI findings are global product documentation.
- No source compared Maps.me contribution UX; that layout reference is internal to TekaTeka and was out of this assignment’s competitor set.
- Live 2026 screens of Google Maps PH and Waze PH were not captured, so local language, police-report availability, and Contribute availability in the Philippines are unverified.
- Official Google Help notes that some edit and report features are country-limited. Which of those features are live in the Philippines was not confirmed.

---

## Source notes for the report writer

Primary sources used (fetched or official help, 2026 copyright where shown):

- Google Maps Help: get started, search, location accuracy, Contribute tab, contribute and earn points, Local Guides points/levels, badges, About Local Guides, check facts, mark closed, add missing place, reviews, photos, photo updates, profile, navigation reports, quality tips, UGC policy.
- Local Guides marketing: https://maps.google.com/localguides/
- Google blog, 7 April 2026: contributor updates.
- Google Play: Google Maps listing updated 15 December 2026; Waze listing updated 22 December 2026.
- Waze Help: create account, GPS, earn points, view points, badges, report hazards, add a place, suggest an edit.
- Waze About and Communities pages.
- Waze staff leaderboard announcement (2023–2024) on Waze Discuss.

Secondary or community sources, used only with labels:

- busy.dev Google Maps screen teardown.
- techpp.app icon guide, dated 30 October 2026.
- Wazeopedia USA “Your Rank and Points,” 7 August 2024.
- Waze community thread on pothole confirm, November 2025.
- Medium Waze first-run writeup, March 2020 (historical only).
- Chatmeter 2020 post on hours “last updated” (historical only).

Internal context:

- TekaTeka PRODUCT.md, read 29 December 2026.
