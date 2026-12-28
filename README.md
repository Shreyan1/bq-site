# Builders’ Quorum website (v1)

Plain HTML, CSS and a little JS. No framework. Only venues.html and assets/field.js are generated (see below). Prepared for GitHub Pages at https://buildersquorum.com.

```
index.html        home: a cover (headline, the positioning sentence, the apply button, four facts and one
                  photograph), the problem (three questions), what a selected team gets, how BQ works in four
                  steps, who should apply, the builders reel, the areas problems come from (one photograph and a
                  list), the three founders, what BQ asks in return, the other ways in (universities, partners, investors, mentors), FAQ and a closing band.
                  `<body class="home">` limits its pacing rules to this page
universities.html an accelerator cohort for students: what students get, the 12-week cycle, mentors, what a
                  university gets and commits, the pilot, ground rules
partners.html     for industry partners and sponsors: the challenge partner offer and commitments, the six
                  ways to partner, plus the hidden "Backed by" section
investors.html    for investors: selected teams matched to their stage, mentor assessments, the investor dinner
                  (one section, by personal invitation), the three founders, the ground rules
network.html      the mentor network: builder and senior mentors, how networking events lead to a role in a
                  cycle, BQ's promise to mentors
venues.html       generated: one open page listing spaces for tech events, with capacity, terms, contact
                  details, filters and an FAQ. Built from data/venues.json by tools/build_venues.py
founders.html     for founders: what the accelerator gives, the four steps, the terms (including equity), the
                  investor dinner and an FAQ
about.html        the three founders (portraits in assets/photos/team/, 520 x 650, cropped to match in size)
                  and why BQ exists. Linked from the footer, the investors and partners dinner sections
privacy.html      privacy policy: what the forms collect, the services that handle it, retention, deletion
terms.html        terms and the refund policy for founder seats. The refund rules (full refund if BQ cancels or
                  moves the date, or if the founder cancels 7 days or more before) are a first draft set on
                  21 December 2026: have a lawyer read both legal pages, and add the registered entity's name
apply.html        "Work with us", a short letter in numbered parts, each on its own soft panel. Four main ways in
                  (university, industry partner or sponsor, investor, mentor), plus a builder option that
                  points to the application page and The BQ Brief; the questions and the "What happens next"
                  column change with the choice. The organiser and venue options only appear when a link
                  from the venues page asks for them. Links can preselect a role:
                  apply.html?role=campus | partner | investor | member | builder | reader | organiser | venue
                  apply.html?role=organiser&venue=Name fills in the space the organiser picked
waitlist.html     the application page for Builders’ Quorum itself (noindex, not in the nav or sitemap). Linked as
                  "Apply to Builders’ Quorum" from the home page, the founders page and every footer. The
                  investor dinner is one answer in its questions. See "Waitlist" below
styles.css        design tokens at the top, then components, then motion
main.js           nav, scroll reveal, sketch drawing, tabs, form, and lazy-loading the hero field
src/field.js      the home hero's Three.js scene. Built into assets/field.js with `npm install` then
                  `npm run build` (run inside website/). Commit the built file; the site needs no build
assets/fonts/     self-hosted woff2 files (Latin only) with their OFL licences, declared at the top of styles.css.
                  The source zip may sit here locally; it is git-ignored
src/land.json     the world's land as a grid of dots for the hero map (about 12,800 dots, 7 KB). Rebuild
                  with `npm run land` (tools/build_land.mjs: Natural Earth 1:50m via world-atlas, Miller
                  projection, spherical land test with d3-geo; takes about two minutes)
assets/photos/    sixteen photographs at 1000 and 2000 px wide, WebP. Credits below
assets/photos/builders/
                  twelve black-and-white portraits for the builders reel on the home page, WebP, all cropped
                  to 4:5 with the head in frame, 800 x 1000 px. Sources and licences below. source/ holds the originals locally and is git-ignored
assets/          logo.svg (icon in header and footer), favicon.svg, apple-touch-icon.png. Copied from ../logo
favicon.ico       16, 32 and 48 px, also from ../logo
404.html, robots.txt, sitemap.xml
tools/            build_venues.py (generates venues.html), build_land.mjs (hero map), check_site.py (checks, see below)
```

The header, footer and pencil filter are repeated on every page. If you change one, change every page. The Venues page is out of the footer and the sitemap while its listings are samples; put both back when it has real listings. 404.html uses root-relative links (`/network.html`) so it works at any path.

## Preview locally

```bash
python3 -m http.server 8000 --directory website
```

Then open http://localhost:8000.

## Checks

```bash
python3 tools/check_site.py          # from website/; Python standard library only
```

It exits 1 if anything fails and prints `file:line [check] message`. It covers CSS class collisions (a bare selector such as `.step` that styles unrelated components on different pages), local links, anchors and ids, image alt, width and height against the real file size, portrait credits against this README, fonts, head tags, JSON-LD, whether `venues.html` is stale against its generator, the CLAUDE.md writing rules (em dashes, brand spelling, Oxford comma, US spelling, Indian place names outside the footer) and leftover square-bracket placeholders such as `[EVENT NAME]`. `FAIL` must be fixed, `WARN` needs a look, `NOTE` is information, and `KNOWN` is a failure the founders have been told about, listed with its reason in `KNOWN` at the top of the script. By default `NOTE` lines are only counted and `KNOWN` ones are grouped; `--verbose` lists every one of them, `--collisions` also lists every shared class, `--quiet` hides warnings and `--root PATH` checks another copy of the site. It runs from any folder. Run it before every push; it takes under a second. The deploy workflow runs it too, and a `FAIL` stops the site being published. It does not render anything, so layout, overflow and contrast still need a look in the browser at 1440 px and 375 px.

## Deploy to GitHub Pages

GitHub Actions publishes the static pages and assets on each push to `main`. In GitHub, open **Settings → Pages** and set the source to **GitHub Actions**. The `CNAME` file sets the custom domain to `buildersquorum.com`. The repository must have GitHub Pages available for its visibility and plan.

In GoDaddy DNS for `buildersquorum.com`, point the apex (`@`) to GitHub Pages with four A records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Add a CNAME record for `www` pointing to `Shreyan1.github.io`. Keep unrelated MX and TXT records (for email and domain verification). Remove only conflicting website records for `@` or `www`. After DNS resolves, return to **Settings → Pages**, confirm the custom domain is `buildersquorum.com`, and enable **Enforce HTTPS** when GitHub offers it. DNS changes can take up to 24 hours to propagate.

## Common changes

- Logo: the chosen mark (11 October 2026) lives in `../logo`, with its own README and build scripts. To update the site, copy `svg/bq-icon.svg` to `assets/logo.svg`, `svg/bq-favicon.svg` to `assets/favicon.svg`, `png/apple-touch-icon.png` to `assets/` and `favicon.ico` to the site root.
- Accent colour: change `--accent` in `styles.css`. `--accent-ink` and `--accent-wash` are derived from it.
- Form: Web3Forms emails submissions to hello@buildersquorum.com. The public access key is set as `FORM_ACCESS_KEY` in `main.js`. If it is emptied, the form sends nothing.
- Apply links go to `waitlist.html#apply`, so they open at the form and not at the top of the page. The two "I’m a builder" links (universities and mentors pages) go to the top, because people there have not read what BQ is yet.
- Header: the button is "Apply" (to `waitlist.html#apply`) on every page. On wide screens it takes the place of "Work with us", which stays in the footer and in the phone menu. On phones "Apply" is a small pill beside Menu (`.header-apply`). The header is copied into every page, so change them together and run `python3 tools/build_venues.py` after.
- FAQ: the answers appear twice in `index.html`, in the visible FAQ and in the FAQPage JSON-LD in `<head>`. Edit both.
- Backed by: `#backers` in `partners.html` is hidden. Open `partners.html?preview` to see it. Only name people and organisations who have agreed in writing.
- Venues: edit `data/venues.json`, then run `python3 website/tools/build_venues.py`. Don't edit `venues.html` by hand. Listings are labelled venue partner or paid, and contact details are shown in full so search engines and AI assistants can read them. Publish only the contacts a venue has agreed to in writing. While any entry has `"sample": true` the page is marked noindex; delete the samples before launch, then add `venues.html` to the sitemap if it isn't there.

## Waitlist

`waitlist.html` is the application page for Builders’ Quorum, the accelerator. The site’s main call to action is "Apply to Builders’ Quorum" (decided by Shreyan, 21 December 2026): the investor dinner is one event, so no button, title or headline asks people to apply for the dinner, and BQ invites the investors itself. Founders for the dinner are selected by BQ from the same applications. The first event is the BQ Investor Dinner (Saturday 30 January 2027, Delhi, venue not booked yet). The dinner is built for 20 to 30 angel and early-stage investors; a small group of founders join on paid seats, and it has one title sponsor and two co-sponsors (shown in `partners.html#dinner` and `investors.html#dinner`). No price is published; the payment link goes to selected founders. It keeps its file name so existing and UTM links still work. BQ reads every application and selects the founders, who then get the venue and a payment link. It is the one page that names a place outside the footer, so it stays out of search (`noindex`), the main nav and the sitemap, and `tools/check_site.py` lists it as KNOWN.

The dinner details are partly drafts. When they change, update these lines (search for the wording shown):

| Detail | Wording now | Where |
|---|---|---|
| Event name | "the BQ Investor Dinner", "the investor dinner" | `waitlist.html` (the cost answer and "What is the BQ Investor Dinner?"), the home FAQ and its FAQPage data, `founders.html#dinner` and its cost answer, `investors.html#dinner`, `partners.html#dinner` |
| Date | "Saturday 30 January 2027" (draft, venue not booked) | `waitlist.html` "What is the BQ Investor Dinner?", the home FAQ, `founders.html#dinner`, `investors.html#dinner`, `partners.html#dinner` |
| Venue | "in Delhi", with the venue shared with selected founders | `waitlist.html` "What is the BQ Investor Dinner?" |
| Investors | "20 to 30 angel and early-stage investors" | `founders.html#dinner`, `partners.html#dinner`. `investors.html#dinner` says "selected and curated" and "by personal invitation" instead of a number |
| Cost | "There is no fee to apply. The three-month programme has a joining fee, which we refund if your team gets investment. We share the exact amount with selected teams before they accept a place. The investor dinner is a separate, ticketed event: only founders BQ selects for it pay for a seat." | the cost answers on `index.html` (and its FAQPage data), `waitlist.html` and `founders.html` |
| Joining fee | "The three-month programme has a joining fee, which we refund if your team gets investment. We share the exact amount with selected teams before they accept a place." (Shreyan, 28 December 2026). The amount stays off the site and out of this repository, which is public. Not decided yet: per person or per team, what counts as investment, when the refund is paid | the terms list and the cost answer on `index.html` (and its FAQPage data) and `founders.html`; the cost answer and "Before you send" on `waitlist.html`; "The accelerator" in `terms.html` |
| Sponsors | "one title sponsor and two co-sponsors", standees in the room | `partners.html#dinner` |
| Founder seat | "Paid, only after you are selected" (no price on the site) | `waitlist.html` "Before you send" and the cost answer; the home FAQ and its FAQPage data; `founders.html` |
| Applications close | not stated | add a closing date to the home closing band and the `waitlist.html` intro ("Four short parts...") when there is one |

Don't put square-bracket placeholders such as `[EVENT NAME]` back on the pages: `tools/check_site.py` fails on them, and the deploy workflow runs it, so a page with one won't be published. The founder seat is paid only after selection; the page never shows a pay button or a price.

- Where applications go: a private Google Sheet, through the Apps Script in `tools/waitlist-sheet.gs` (setup steps at the top of that file). Its web app address is in `WAITLIST_ENDPOINT` in `main.js`. After changing the script, redeploy it (Deploy > Manage deployments > Edit > New version), or the live address keeps the old columns.
- The sheet: an Applications tab with one row per application, a "Repeat email" flag, and Status and Notes columns for selection. An older Requests tab from the seat requests is left as it was. `setup()` also rebuilds a Summary tab that counts every answer (kind of builder, team, role, experience, interest areas, area, where people heard about BQ).
- Tracking: every application gets a six-character code. After sending, people get a link with `?ref=CODE` to share, and applications that arrive through it record the code. `utm_source`, `utm_medium` and `utm_campaign` are saved too, so give each channel its own link, for example `waitlist.html?utm_source=whatsapp&utm_campaign=cdi`.
- The site has no pay button. If there is a ticket price, the payment link goes to selected applicants in their selection email.

## Design system

- Type: Gloock for display, headings and names only. Full sentences are never set in it, because they are hard to read (Shreyan, 28 December 2026): the statement on the home page, FAQ questions, the "What happens next" steps and the application facts are in Urbanist. It has one upright weight, so serif text is never italic or bold, and font synthesis is off so browsers never fake either. Urbanist for everything else: 400 for body text, 500 for interface text (buttons, labels, navigation, small headings) and 800 for the wordmark. To rebuild the fonts, subset to Latin and convert to woff2 with fontTools, keeping the name table, and limit Urbanist's weight axis to 400–800.
- Colour: ink on warm paper (#FBFAF7) with a faint grain, one accent used sparingly. The header and the footer are the dark areas that frame every page, and everything between them stays light, except the builders reel on the home page, which plays on ink like a film. The home page also has one ink chapter ("Who should apply", `.section-ink`) that runs into the reel, the founders on ink, and an ink closing band that runs into the footer. The closing band ends every main page. In the wordmark (header, footer and the large closing mark) the apostrophe and the full stop are always the accent colour: `Builders<span class="accent">’</span> Quorum<span class="accent">.</span>`. Running text spells the name plainly.
- Shape and layout: soft corners. Cards, panels and portraits are rounded (16px; 20px for the panels of the form), buttons and tags are pills, and hairlines still separate rows and sections. Buttons and labels use small tracked capitals. On hover a button's fill rises from its bottom edge, and the arrow on a primary button sits in its own disc and turns towards where it leads. The social links use the same idea: an ink fill grows from where the pointer enters. FAQ questions are set in the serif, with the + in a disc that fills on hover. Hover feedback starts within about a quarter of a second everywhere; slow, calm motion is for scroll reveals, not for answering the pointer. On wide screens each section has a sticky left column with its number (01, 02...) and label, and the content sits on the right. The home page has a ticker of sectors and formats, a large statement that lights up word by word as you scroll, and every page ends with a large wordmark.
- Spacing: section padding tops out at 7rem, and the sticky left column starts at 56rem (896px). The closing band puts its text left and its buttons right from the same width.
- The style sheet is layered: base styles first, then "Layout v2", then the "Refinement pass", which overrides earlier rules. When changing a component, check the refinement pass first.
- Pencil sketches: inline SVG strokes in graphite, with one accent element each. A shared `#pencil` filter roughens the lines. Each stroke has `pathLength="1"`, so CSS can draw it in. To add a sketch, give it `class="sketch"`, put the strokes inside a `<g>`, and give every stroke `pathLength="1"`.
- Living sketches: once drawn, parts keep moving. The rocket bobs and its flame flickers, the pencil writes, the flag waves, the seedling sways and sticky notes wiggle. Dots travel along paths (SMIL `animateMotion`, made by `mover()`), and hero sketches "boil" by swapping between three pencil filters. Moving parts are nested `<g>` groups with classes like `bob`, `sway` or `wave`.
- Hero map (not on any page since the December 2026 home page; the code and `assets/field.js` are kept so it can come back, and `main.js` loads it only where a `[data-field]` element exists): the world's land drawn as ink dots, each one a person, across the full width of the hero (faint behind the text, full on the right). The map is flat and in true proportion (Miller projection, 84°N to 56°S), so continents keep the shapes people know; don't tilt or stretch it. Every couple of seconds someone is found: circled in pencil, labelled with the industry that found them, and linked to the nearest earlier find by an arc. Only the newest circle is in the accent. Near the pointer people come into focus and gather in, the camera shifts with it, a faint circle offers the nearest person and clicking (or tapping) finds them. The scene loads after the page is idle (about 130 KB gzipped), pauses off screen and in background tabs, shows one finished cohort for reduced motion, and is removed for data saver or when WebGL fails. On narrow screens it is a figure below the buttons. Tune it in `src/field.js`, then `npm run build`.
- Photographs: muted colour, the grade Shreyan chose for the printed sponsor booklet (28 December 2026). The files are full colour and `--grade` in `styles.css` sets the look with a CSS filter; very dark, very blue or dim photographs take `grade-lift`, `grade-cool` or `grade-open`, and `grade-done` marks a file that is already graded. The home page and the five audience pages (founders, universities, partners, investors, mentors) open on the same cover: type on paper to the left, one tall photograph running off the right edge, and on phones a band under the buttons. Long pages are broken up with full-width bands (`<figure class="photo photo-band">`). Each photograph is used once on the site and is chosen for what the text beside it says. No photograph shows a logo, a flag or a recognisable public figure. Avoid stock that only signals "technology" (chips, circuit boards) and visible brands. They open upwards as they arrive. They are atmosphere, so `alt` is empty, and none of them is presented as BQ's own people or events. Replace them with photographs from real BQ cohorts and sessions when there are some. The portraits of the founders and of the people in the builders reel stay black and white.
- Founders (`.founders-ink`, `.trio`): three equal portraits on ink, always in the order Vanshika, Shreyan, Mukul, with the titles and wording of the sponsor booklet. The About page has the full text; the home and investors pages use `.founders-short` (portrait, name and title). Change a title on all three pages together.
- Global first: nothing outside the footer says where BQ is based. Language tags are en-GB and spelling is British.
- Accent discipline: vermilion means "chosen". It marks the newest find in the home hero, the selection step (selection on the home page, the shortlist on universities), the one key stroke in each sketch, the brand mark and the current page in the nav. Sub-heading underlines, callouts, note bullets, FAQ toggles, section markers and tags are ink. Keep it that way when adding sections.
- Social links: LinkedIn, Instagram, Facebook and X sit in every footer, in the side panel of `apply.html` and in the Organization `sameAs` in `index.html`. They are round buttons with each platform's mark alone (the name is in `aria-label`) that fill vermilion from the pointer like the sector grid (`.social`, aimed by `main.js`). The marks are in `assets/social.svg`, from Bootstrap Icons (MIT, licence beside it). The profile addresses are repeated in those places, so change them in all of them.
- Speed: fonts are self-hosted and the two above the fold are preloaded, so no request leaves the site before text renders. The paper grain carries its own alpha instead of using `mix-blend-mode`, which made every scroll frame repaint the whole page.
- Motion: on page load the headline rises in and the underline under "worth" draws. Sketches draw stroke by stroke as they scroll into view. Reveals are triggered by scroll position, not IntersectionObserver, so anything already scrolled past is shown at once and fast scrolling never leaves gaps. Other content fades up as you scroll, and there is a reading-progress line under the header. Pages cross-fade in browsers that support view transitions. The builders reel on the home page never holds the page: it scrolls like any section. Its opening lines come out of a blur one by one as you scroll (and blur again if you scroll back), then a film strip of the twelve builders drifts to the left and loops, fading in and out at the edges. It can be dragged or swiped, scrolled sideways on a trackpad or moved with the arrow keys, and it keeps the momentum it is given before settling back to its drift; portraits lean a little into fast motion. Speed eases rather than jumps, so pressing Pause brings it to a soft stop, and scrolling the page gives it a push. It only runs while on screen and goes idle once stopped. With reduced motion or without JS the strip stands still and scrolls sideways. All motion switches off for `prefers-reduced-motion`, and content stays visible without JS.
- Chrome gotcha: match sketch strokes by tag (`path`, `circle`), not with `[pathLength]` selectors. Chrome doesn't restyle camelCase SVG attribute selectors when an ancestor's class changes.

## Before going live

- [ ] Trademark check (IP India, classes 41 and 35) is clean
- [ ] Domain bought. Then add canonical links, `og:url`, and a `url` and `logo` in the Organization JSON-LD. Replace `YOUR-DOMAIN` in `sitemap.xml` and uncomment the sitemap line in `robots.txt`
- [ ] Trademark check on the logo as a device mark, as well as the name
- [ ] Registration and payment for the evenings: pick the tool, put it on a subdomain, and link it from invitations. The request form on this site only collects requests
- [x] 1200x630 PNG for `og:image` (`assets/og.png`, on every page, 21 December 2026)
- [ ] Name the registered entity in the footer and on `terms.html`, and have a lawyer read `privacy.html` and `terms.html`
- [ ] Analytics: none yet. If a counter is added, name it in `privacy.html`, which says the site runs none
- [x] Form endpoint approved and set (Web3Forms), plus a privacy note next to the form
- [x] Contact email in the footer (hello@buildersquorum.com, 19 October 2026)
- [ ] Venues: about 20 confirmed listings with photos before the page is shared, each with written agreement to publish its contact, and a named owner who rechecks every listing every three months

## Positioning

Repositioned as a startup accelerator on 20 December 2026 (decided by Shreyan; it replaces "venture programme" everywhere). The one-sentence description, used word for word in the home lede, the FAQ, meta descriptions and JSON-LD: "Builders’ Quorum is a startup accelerator for early-stage founders and builders. It is open to apply and selected to build: BQ picks the strongest people and teams, works real problems through with them and experienced mentors, and puts the best in front of angel and early-stage investors." It matches the description in the proposal edit brief, so the site and the sponsorship proposal say the same thing.

Say "startup accelerator" (or "the BQ accelerator"), never "venture programme", "incubator" or "programme" for BQ itself. Equity (decided by Shreyan, 21 December 2026): "BQ takes 3 to 5 per cent equity on the investable amount. The exact figure is set out in a written agreement with each team before it joins a cohort." Use that sentence word for word (founders page, home FAQ and its FAQPage data, terms page). BQ does not promise investment, so never say or imply that it funds teams, and never promise that investors will back anyone. Never compare BQ to a named accelerator (such as Y Combinator). Tagline: "Build what’s worth building." Supporting line: "Open to apply. Selected to build." Short line: "Proof over pitch."

BQ helps teams answer three questions before they pitch: is the problem real, will anyone pay and is the case credible. Anyone who builds can apply, and BQ mixes tech and business builders in the same teams. Sectors appear only as examples of where problems come from, never as an entry requirement. Never name or compare BQ to another programme anywhere on the site, in metadata or in JSON-LD. Don't add numbers, partners, mentors, investors or results that the founders have not confirmed.

## Copy that still needs founder sign-off

- The general wording for the first event (name, date, group size, ticket, agenda, closing date), listed under "Waitlist", until the real details replace it
- The 12-week cycle and mentor commitments on the universities page, which come from the partner proposal and are indicative
- The six ways to partner, and "pricing on request" or "scoped to the brief" for universities and partners
- The nav labels "Partners" and "Mentors" (previously "Enterprises" and "Network")
- Work with us: "One of the founders reads every message and writes back", "Never shared outside the BQ team", and the "What happens next" steps for each role
- Venues page (unchanged): "you can change or remove it at any time" and "through the communities we run"

## Photo credits

From Unsplash, under the Unsplash Licence (free for commercial use; credit is not required but we give it), except the last one.

- chalkboard (home cover): Vitaly Gariev, "Woman writing complex formulas on a chalkboard wall" (unsplash.com/photos/4wSQmHIlD0Q)
- hackathon (home band): Alex Kotliarskyi, "People doing office works" (unsplash.com/photos/QBpZGqEMsKg)
- solar (home, areas problems come from): American Public Power Association, "Solar panels on green field" (unsplash.com/photos/513dBrMJ_5w)
- mentor-pod (founders cover): Vitaly Gariev, "Diverse team collaborating on a project in an office" (unsplash.com/photos/PSksbOVDhWk)
- lecture-hall (universities cover): Austin, "A group of people sitting in front of a blackboard" (unsplash.com/photos/N8Z8s3n3qBk)
- table (universities band): Jaykumar Bherwani, "Students studying together at a long table" (unsplash.com/photos/Dg8WzlOE1as)
- london-cranes (universities band): MChe Lee, "London skyline with construction cranes" (unsplash.com/photos/EXLnFP4p3Vg)
- robot-lab (partners cover): Testalize.me, "Industrial robotic arm in blue lit factory" (unsplash.com/photos/9xHsWmh3m_4)
- conference (partners band): Headway, "Crowd of people sitting on chairs inside room" (unsplash.com/photos/F2KRf_QfCqw)
- pitch (investors cover): Teemu Paananen, "Person discussing while standing in front of a large screen" (unsplash.com/photos/bzdhc5b3Bxs)
- small-room (mentors cover): Product School, "People sitting and using laptops" (unsplash.com/photos/XZkk5xT8Xrk)
- team-code (mentors band): Flipsnack, "Two men sitting in front of a laptop computer" (unsplash.com/photos/Hp4RPL_Z6wE)
- team-pitch (not used now): Austin Distel, "Three men sitting while using laptops and watching man beside whiteboard" (unsplash.com/photos/wD1LRb9OeEo)
- robot-arm (not used now): ZHENYU LUO, "White robotic arm in display showroom" (unsplash.com/photos/kE0JmtbvXxM)
- launch (not used now): SpaceX, "Rocket launch light trail at dusk" (unsplash.com/photos/-p-KCm6xB9I)
- conversation (investors, the dinner section): Ron Lach, "A people talking and drinking", from Pexels under the Pexels licence (pexels.com/photo/a-people-talking-and-drinking-8922190). Already graded for the sponsor booklet

Builders reel portraits (`assets/photos/builders/`), all from Wikimedia Commons, cropped to 4:5 and converted to black and white. The reel shows founders whose brands the world still knows and whose start was hard, because that is what BQ helps students do. Keep it to founders who clearly made it, and let each caption carry the struggle in a few words (every fact is from the person's Wikipedia article). All twelve photographs are in the public domain, so the page carries no credit line. Don't add one under a Creative Commons licence unless the page also credits it: the check script fails if one is missing.

- jamsetji-tata: Andhra Patrika annual, 1911, public domain (commons.wikimedia.org/wiki/File:Jamshedji_Nusserwanji_Tata_from_Andhrapatrika_samvatsaradi_sanchika_1911_(page_197_crop).jpg)
- bertha-benz: Bühler, Mannheim, around 1871, Automuseum Dr. Carl Benz, public domain (commons.wikimedia.org/wiki/File:Berthabenzportrait.jpg)
- george-eastman: Paul Nadar, 1890, Smithsonian National Portrait Gallery, public domain (commons.wikimedia.org/wiki/File:George_Eastman_founder_of_Eastman_Kodak_Company.jpg)
- thomas-lipton: Bolles, 1903, Library of Congress, public domain (commons.wikimedia.org/wiki/File:Thomas_Lipton_cph.3a43970.jpg)
- milton-hershey: around 1905, Hershey Community Archives, public domain (commons.wikimedia.org/wiki/File:Milton_S._Hershey_c1905.jpg)
- elizabeth-arden: Alan Fisher, New York World-Telegram and the Sun, 1939, Library of Congress, public domain (commons.wikimedia.org/wiki/File:Elizabeth_Arden_NYWTS.jpg)
- walt-disney: NASA, 1954, public domain (commons.wikimedia.org/wiki/File:Walt_disney_portrait_right.jpg)
- hewlett-packard: Daily Palo Alto Times, 17 February 1960, public domain (commons.wikimedia.org/wiki/File:William_Hewlett_and_David_Packard_1960.jpg)
- estee-lauder: Bill Sauro, New York World-Telegram and the Sun, 1966, Library of Congress, public domain (commons.wikimedia.org/wiki/File:Estee_Lauder_NYWTS.jpg)
- steve-jobs: Bernard Gotfryd, January 1984, Library of Congress (gtfy.01855), public domain (commons.wikimedia.org/wiki/File:Steve_Jobs_and_Macintosh_computer,_January_1984,_by_Bernard_Gotfryd_-_edited.jpg)
- oprah-winfrey: Lawrence Jackson, official White House photograph, 20 November 2013, public domain; cropped so only she is in frame (commons.wikimedia.org/wiki/File:Oprah_Winfrey_receives_2013_Presidential_Medal_of_Freedom.jpg)
- morris-chang: MIT Technique yearbook, 1951, public domain (commons.wikimedia.org/wiki/File:Morris_Chang_1951_MIT_yearbook_portrait.jpg)

Rejected while choosing, so they are not tried again: Commons tags some photographs as public domain on weak grounds. The 1946 G. D. Birla photographs are LIFE pictures by Margaret Bourke-White; the 1914 Harland Sanders photograph was first published by KFC around 2014; the young William Boeing photograph's only source is Pinterest; Ruth Handler's photographs are CC BY 4.0; the 1955 J. R. D. Tata photograph is an Indian government picture whose US status is unclear. The portraits are shown as examples of founders, with a caption saying what each built. Oprah Winfrey and Morris Chang are alive; if either objects, remove the portrait.

## Naming

"BQ Fellow" and "The BQ Brief" are used instead of "Quorum Fellow" and "Quorum Brief" until trademark clearance. Always write the brand as "Builders’ Quorum" or "BQ", never "Quorum" alone.

Research behind the student material (now on the universities page) and the student questions in the form is in `../research/student-demand.md`. The survey draft is in `../survey/bq-survey.md`.
