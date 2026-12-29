# Builders’ Quorum website (v1)

Plain HTML, CSS and a little JS. No framework. Only venues.html and assets/field.js are generated (see below). Prepared for GitHub Pages at https://buildersquorum.com.

```
index.html        home: the cover, what BQ is for in one sentence, what a selected team gets, the four steps,
                  the builders reel, the three founders, two doors (investors, work with us) and the closing
investors.html    for investors: what they get, the investor dinner (one marked section, easy to remove) and
                  who is inviting them
work-with-us.html "Work with us": one section each for universities (#universities), companies and sponsors
                  (#partners) and mentors (#mentors), then the contact form (#write). Links can preselect a role:
                  /work-with-us?role=campus | partner | investor | member | builder | reader | organiser | venue
                  /work-with-us?role=organiser&venue=Name fills in the space the organiser picked. The organiser
                  and venue options only appear when a link from the venues page asks for them
apply.html        "Apply": the application form (#form), what BQ asks in return (#terms) and questions
                  (#questions), which are also in the page's FAQPage data: change both. See "Applications" below
about.html        the three founders (portraits in assets/photos/team/, 520 x 650), why BQ exists and the rules
venues.html       generated: one open page listing spaces for tech events, with capacity, terms, contact
                  details, filters and an FAQ. Built from data/venues.json by tools/build_venues.py
founders.html, universities.html, partners.html, network.html, waitlist.html
                  old addresses. Each sends people to the section that replaced it, with or without scripts.
                  Keep them, because the links are out in messages and documents, but never link to them
privacy.html      privacy policy: what the forms collect, the services that handle it, retention, deletion
terms.html        terms and the refund policy. Founder seats at the dinner are not refundable (Shreyan,
                  29 December 2026), except where BQ cancels or moves the dinner.
                  Privacy: details are kept until someone asks for them to be deleted (Shreyan, same day).
                  Have a lawyer read both legal pages, and add the registered entity's name
styles.css        design tokens at the top, then components, then motion
main.js           nav, scroll effects, the reel, venue filters and both forms
src/field.js      a Three.js map of the world, not used on any page now. Built into assets/field.js with `npm install` then
                  `npm run build` (run inside website/). Commit the built file; the site needs no build
assets/fonts/     self-hosted woff2 files (Latin only) with their OFL licences, declared at the top of styles.css.
                  The source zip may sit here locally; it is git-ignored
src/land.json     the world's land as a grid of dots for the hero map (about 12,800 dots, 7 KB). Rebuild
                  with `npm run land` (tools/build_land.mjs: Natural Earth 1:50m via world-atlas, Miller
                  projection, spherical land test with d3-geo; takes about two minutes)
assets/photos/    photographs at 1000, 1400 and 2000 px wide, WebP. The ones in use are stored in grey to keep
                  them small (the colour versions are in the history before 28 December 2026). Credits below
assets/photos/builders/
                  twelve black-and-white portraits for the builders reel on the home page, WebP, all cropped
                  to 4:5 with the head in frame, 800 x 1000 px. Sources and licences below. source/ holds the originals locally and is git-ignored
assets/          logo.svg (icon in header and footer), favicon.svg, apple-touch-icon.png. Copied from ../logo
favicon.ico       16, 32 and 48 px, also from ../logo
404.html, robots.txt, sitemap.xml
googled3dbe2f4fc1f97e7.html
                  proves to Google Search Console that the site is ours. Keep the name and content exactly as they
                  are, because Google checks it again later. It is not a page, so leave it out of the sitemap
tools/            build_venues.py (generates venues.html), build_land.mjs (hero map), check_site.py (checks, see below),
                  serve.py (local preview)
```

The header and footer are repeated on every page. If you change one, change every page and run `python3 tools/build_venues.py`. The Venues page is out of the footer and the sitemap while its listings are samples; put both back when it has real listings. 404.html uses root-relative links (`/about`) so it works at any path.

Addresses leave out `.html` (Shreyan, 28 December 2026): link to `/` for the home page, and to `investors` or `apply#form` for the others. GitHub Pages finds the file behind them. `main.js` tidies a longer address that someone arrives with. On the same day the application moved from `/waitlist` to `/apply`, and Work with us moved from `/apply` to `/work-with-us`. `waitlist.html` and the script at the top of `apply.html` send old links on with everything they carry (`?ref=`, `utm_` values, `?role=`).

Nine pages became five on 28 December 2026 because the same facts were scattered over all of them. Each fact now has one home: what a team gets is on Home, terms and questions are on Apply, the dinner is on Investors, and everything for universities, companies and mentors is on Work with us. Before adding a line, check that no other page already says it.

## Preview locally

```bash
python3 tools/serve.py
```

Then open http://localhost:8000.

## Checks

```bash
python3 tools/check_site.py          # Python standard library only
```

It exits 1 if anything fails and prints `file:line [check] message`. It fails on links to old addresses and on links that end in `.html`. It covers CSS class collisions (a bare selector such as `.step` that styles unrelated components on different pages), local links, anchors and ids, image alt, width and height against the real file size, portrait credits against this README, fonts, head tags, JSON-LD, whether `venues.html` is stale against its generator, the CLAUDE.md writing rules (em dashes, brand spelling, Oxford comma, US spelling, Indian place names outside the footer) and leftover square-bracket placeholders such as `[EVENT NAME]`. `FAIL` must be fixed, `WARN` needs a look, `NOTE` is information, and `KNOWN` is a failure the founders have been told about, listed with its reason in `KNOWN` at the top of the script. By default `NOTE` lines are only counted and `KNOWN` ones are grouped; `--verbose` lists every one of them, `--collisions` also lists every shared class, `--quiet` hides warnings and `--root PATH` checks another copy of the site. It runs from any folder. Run it before every push; it takes under a second. The deploy workflow runs it too, and a `FAIL` stops the site being published. It does not render anything, so layout, overflow and contrast still need a look in the browser at 1440 px and 375 px.

## Deploy to GitHub Pages

GitHub Actions publishes the static pages and assets on each push to `main`. In GitHub, open **Settings → Pages** and set the source to **GitHub Actions**. The `CNAME` file sets the custom domain to `buildersquorum.com`. The repository must have GitHub Pages available for its visibility and plan.

In GoDaddy DNS for `buildersquorum.com`, point the apex (`@`) to GitHub Pages with four A records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Add a CNAME record for `www` pointing to `Shreyan1.github.io`. Keep unrelated MX and TXT records (for email and domain verification). Remove only conflicting website records for `@` or `www`. After DNS resolves, return to **Settings → Pages**, confirm the custom domain is `buildersquorum.com`, and enable **Enforce HTTPS** when GitHub offers it. DNS changes can take up to 24 hours to propagate.

## Common changes

- Logo: the chosen mark (11 October 2026) lives in `../logo`, with its own README and build scripts. To update the site, copy `svg/bq-icon.svg` to `assets/logo.svg`, `svg/bq-favicon.svg` to `assets/favicon.svg`, `png/apple-touch-icon.png` to `assets/` and `favicon.ico` to the site root.
- Accent colour: change `--accent` in `styles.css`. `--accent-ink` is the same colour with 18% black, so change both.
- Form: Web3Forms emails submissions to hello@buildersquorum.com. The public access key is set as `FORM_ACCESS_KEY` in `main.js`. If it is emptied, the form sends nothing.
- Apply links go to `/apply#form`, so they open at the form and not at the top of the page.
- Header: the button is "Apply" (to `/apply#form`) on every page. On phones it is a button beside Menu (`.header-apply`).
- The founders’ roles are on the home, investors and about pages. Change them together.
- Removing the investor dinner: delete the marked section in `investors.html` and follow the note there. Then remove "or on the investor dinner" under "Other ways to partner" in `work-with-us.html` and the seat and refund sections in `terms.html`.
- Venues: edit `data/venues.json`, then run `python3 tools/build_venues.py`. Don't edit `venues.html` by hand. Listings are labelled venue partner or paid, and contact details are shown in full so search engines and AI assistants can read them. Publish only the contacts a venue has agreed to in writing. While any entry has `"sample": true` the page is marked noindex; delete the samples before launch, then add `venues.html` to the sitemap if it isn't there.

## Applications

`apply.html` is the application page for Builders’ Quorum, the accelerator. The site’s main call to action is "Apply to Builders’ Quorum" (Shreyan, 21 December 2026): the investor dinner is one event, so no button, title or headline asks people to apply for it, and BQ invites the investors itself.

The form is one HTML form in four fieldsets. `main.js` shows them one at a time with a list of parts beside them (a line above them on phones). Continue checks the part you are on and says in words what is missing. Back and the browser’s own Back button return to the part before. The answers are kept in the visitor’s own tab (`sessionStorage`), so a refresh doesn’t lose them, and cleared once they are sent; the privacy page says so. Without scripts all four parts show, one after another.

| Detail | Wording | Where |
|---|---|---|
| Joining fee | "The three-month programme has a joining fee, which we refund if an investor you meet through BQ invests in your team. We share the full terms with selected teams before they accept a place. Students who join through their university don’t pay it, because the university’s fee covers them." (Shreyan, 28 and 29 December 2026). This is all the site says about it: every other detail goes to interested teams in documents before onboarding, and stays out of this repository, which is public. Other lines don’t explain the fee, and never suggest that the programme is free or that equity is the only cost | once on `/apply#terms`, once in "The accelerator" in `terms.html` |
| Equity | the sentence under "Positioning" | the same two places |
| Investor dinner | "Saturday 30 January 2027", "By personal invitation", "selected and curated". No number of guests, no price and no venue | `/investors#dinner`; the paid founder seats and their refunds are in `terms.html` |
| Applications close | not stated | add a closing date to the home closing band and the cover of `apply.html` when there is one |

Don't put square-bracket placeholders such as `[EVENT NAME]` back on the pages: `tools/check_site.py` fails on them, and the deploy workflow runs it, so a page with one won't be published.

- Where applications go: a private Google Sheet, through the Apps Script in `tools/waitlist-sheet.gs` (setup steps at the top of that file). Its web app address is in `WAITLIST_ENDPOINT` in `main.js`. After changing the script, redeploy it (Deploy > Manage deployments > Edit > New version), or the live address keeps the old columns.
- The sheet: an Applications tab with one row per application, a "Repeat email" flag, and Status and Notes columns for selection. An older Requests tab from the seat requests is left as it was. `setup()` also rebuilds a Summary tab that counts every answer (kind of builder, team, role, experience, interest areas, area, where people heard about BQ).
- Tracking: every application gets a six-character code. After sending, people get a link with `?ref=CODE` to share, and applications that arrive through it record the code. `utm_source`, `utm_medium` and `utm_campaign` are saved too, so give each channel its own link, for example `buildersquorum.com/apply?utm_source=whatsapp&utm_campaign=cdi`.
- The site has no pay button. If there is a ticket price, the payment link goes to selected applicants in their selection email.

## Design system

Black, ivory and one thin red line. Simpler means more elegant, not basic (Shreyan, 28 December 2026): few things on a screen, set large, with a lot of space.

- Type: Gloock for headings and names only. Full sentences are never set in it, because they are hard to read. It has one upright weight, so serif text is never italic or bold. Urbanist for everything else: 400 for text, 500 for interface text and 800 for the wordmark. To rebuild the fonts, subset to Latin and convert to woff2 with fontTools, keeping the name table, and limit Urbanist’s weight axis to 400–800.
- Colour: ink #15151A, ivory #FBFAF7 and vermilion #E0482B. The accent is a line, a word or a full stop, never an area: it shows where you are (the page in the header, the part of the form, the row you point at). Wherever the wordmark stands alone its apostrophe and full stop are in the accent; running text spells the name plainly.
- Layout: square corners, hairlines and no cards, icons, numbers or small capital labels. A section is either ivory or `.on-ink`. `.pair` keeps its heading in view beside a list, form or questions.
- Photographs: all black and white, neutral and deep, for a private and exclusive feel (Shreyan, 28 December 2026). `--grade` in `styles.css` sets the look; a photograph that starts out dark, flat or bright takes a grade class. Text never sits on a photograph. Each one is used once on the site and is chosen for what the text beside it says. None shows a logo, a flag or a recognisable public figure. They are atmosphere, so `alt` is empty, and none is presented as BQ’s own people or events. Replace them with photographs from real cohorts when there are some.
- Founders: three equal portraits, always in the order Vanshika, Shreyan, Mukul. The About page has each founder’s role, one line and one paragraph, and no list of credentials (Shreyan, 28 December 2026). Vanshika leads the relationships, investors included. Mukul decides how the business operates and its direction. Shreyan runs technology and operations (29 December 2026).
- Global first: nothing outside the footer says where BQ is based. Language tags are en-GB and spelling is British.
- Social links: LinkedIn, Instagram, Facebook and X sit in every footer and in the Organization `sameAs` in `index.html`. The marks are in `assets/social.svg`, from Bootstrap Icons (MIT, licence beside it).

### What moves

Everything moves for a reason: it answers the pointer, follows the scroll or shows where you are. All of it is skipped with `prefers-reduced-motion`, everything is visible without scripts, and nothing ever holds the page.

- Home cover: the headline rises line by line while the photograph opens. Every page has a red line under the header that grows as you read, and pages cross-fade where the browser can.
- Home statement: a red thread draws itself down to the sentence, which lights up word by word.
- What a selected team gets (`.story`): the photograph stays in place and changes with the point you are reading or pointing at.
- Four steps (`.path`): the red line reaches one step after another as they come up the screen, or runs to the one you point at.
- Builders reel: drifts and loops. It can be dragged, swiped, scrolled sideways or moved with the arrow keys, and Pause brings it to a soft stop. It only runs while it is on screen.
- Founders on Home and Investors: pointing at one brings up their line and dims the others. Each opens that founder on the About page. On touch screens the lines always show.
- Work with us: the button in each section picks that role in the form and brings you to it. Someone who arrives with a role sees it as one line with "Change" beside it. A sent message gives way to a thank-you with what happens next.
- Questions: one is open at a time.

## Before going live

- [ ] Trademark check (IP India, classes 41 and 35) is clean
- [ ] Trademark check on the logo as a device mark, as well as the name
- [ ] Registration and payment for the evenings: pick the tool, put it on a subdomain, and link it from invitations. The request form on this site only collects requests
- [x] 1200x630 PNG for `og:image` (`assets/og.png`, on every page, 21 December 2026)
- [ ] Name the registered entity in the footer and on `terms.html`, and have a lawyer read `privacy.html` and `terms.html`
- [ ] Analytics: none yet. If a counter is added, name it in `privacy.html`, which says the site runs none
- [x] Form endpoint approved and set (Web3Forms), plus a privacy note next to the form
- [x] Contact email in the footer (hello@buildersquorum.com, 19 October 2026)
- [ ] Venues: about 20 confirmed listings with photos before the page is shared, each with written agreement to publish its contact, and a named owner who rechecks every listing every three months

## Positioning

Repositioned as a startup accelerator on 20 December 2026 (decided by Shreyan; it replaces "venture programme" everywhere). The one-sentence description, used word for word on the home cover, the About page and in JSON-LD: "Builders’ Quorum is a startup accelerator for early-stage founders and builders. It is open to apply and selected to build: BQ picks the strongest people and teams, works real problems through with them and experienced mentors, and puts the best in front of angel and early-stage investors." It matches the description in the proposal edit brief, so the site and the sponsorship proposal say the same thing.

Say "startup accelerator" (or "the BQ accelerator"), never "venture programme", "incubator" or "programme" for BQ itself. Equity (decided by Shreyan, 21 December 2026): "BQ takes 3 to 5 per cent equity on the investable amount. The exact figure is set out in a written agreement with each team before it joins a cohort." Use that sentence word for word (`/apply#terms` and `terms.html`). BQ does not promise investment, so never say or imply that it funds teams, and never promise that investors will back anyone. Never compare BQ to a named accelerator (such as Y Combinator). Tagline: "Build what’s worth building." Supporting line: "Open to apply. Selected to build." Short line: "Proof over pitch."

BQ helps teams answer three questions before they pitch: is the problem real, will anyone pay and is the case credible. Anyone who builds can apply, and BQ mixes tech and business builders in the same teams. Sectors appear only as examples of where problems come from, never as an entry requirement. Never name or compare BQ to another programme anywhere on the site, in metadata or in JSON-LD. Don't add numbers, partners, mentors, investors or results that the founders have not confirmed.

The three months, or about 12 weeks, start when a team is selected and end at the pitch finale (Shreyan, 28 December 2026). Never count them from the application, and don’t say how long selection takes, because that has not been decided.

How investors meet teams (Shreyan, 29 December 2026): only after thorough mentorship. An interested investor can meet a team before the finale, in person or at the investor’s office, and the cycle ends with a finale in a small room. By joining a cohort a team agrees that BQ shares its profile and its mentors’ assessment with BQ’s investors, so don’t write “if the team agrees” about profiles. `/apply#terms`, `terms.html` and `privacy.html` say so before anyone joins, and so does the note beside the Send button. It covers people who applied before 29 December 2026 only once they accept the terms on joining, because the form promised them otherwise. Every other introduction is opt-in. Address investors as senior people: “Mentorship”, not a chance to mentor. Nobody scores teams: an investor who likes a team can invest. A finale has one title sponsor and one co-sponsor, with space for a media partner, and a sponsor can be an investor’s firm. Never let sponsoring read as earlier or better access to teams, because every investor sees the same teams at the same time.

## Copy that still needs founder sign-off

- The mentor commitments on Work with us, which come from the partner proposal and are indicative
- The ways to partner, and "pricing on request" for universities
- Work with us: "One of the founders reads every message and writes back" and what happens next for each role
- Venues page (unchanged): "you can change or remove it at any time" and "through the communities we run"

## Photo credits

From Unsplash, under the Unsplash Licence (free for commercial use; credit is not required but we give it), except the last one.

- chalkboard (home cover): Vitaly Gariev, "Woman writing complex formulas on a chalkboard wall" (unsplash.com/photos/4wSQmHIlD0Q)
- hackathon (home, a place you earn): Alex Kotliarskyi, "People doing office works" (unsplash.com/photos/QBpZGqEMsKg)
- solar (home, a problem someone has): American Public Power Association, "Solar panels on green field" (unsplash.com/photos/513dBrMJ_5w)
- listening (home, people who test your case): Molla Monir, "Businesswoman engaging in professional conversation", from Pexels under the Pexels licence (pexels.com/photo/businesswoman-engaging-in-professional-conversation-41422458)
- mentor-pod (not used now): Vitaly Gariev, "Diverse team collaborating on a project in an office" (unsplash.com/photos/PSksbOVDhWk)
- lecture-hall (Work with us, universities): Austin, "A group of people sitting in front of a blackboard" (unsplash.com/photos/N8Z8s3n3qBk)
- table (Apply cover): Jaykumar Bherwani, "Students studying together at a long table" (unsplash.com/photos/Dg8WzlOE1as)
- london-cranes (not used now): MChe Lee, "London skyline with construction cranes" (unsplash.com/photos/EXLnFP4p3Vg)
- robot-lab (Work with us, companies and sponsors): Testalize.me, "Industrial robotic arm in blue lit factory" (unsplash.com/photos/9xHsWmh3m_4)
- conference (home band): Headway, "Crowd of people sitting on chairs inside room" (unsplash.com/photos/F2KRf_QfCqw)
- pitch (investors cover): Teemu Paananen, "Person discussing while standing in front of a large screen" (unsplash.com/photos/bzdhc5b3Bxs)
- small-room (Work with us, mentors): Product School, "People sitting and using laptops" (unsplash.com/photos/XZkk5xT8Xrk)
- team-code (not used now): Flipsnack, "Two men sitting in front of a laptop computer" (unsplash.com/photos/Hp4RPL_Z6wE)
- team-pitch (not used now): Austin Distel, "Three men sitting while using laptops and watching man beside whiteboard" (unsplash.com/photos/wD1LRb9OeEo)
- robot-arm (not used now): ZHENYU LUO, "White robotic arm in display showroom" (unsplash.com/photos/kE0JmtbvXxM)
- launch (home, a pitch to the right stage): SpaceX, "Rocket launch light trail at dusk" (unsplash.com/photos/-p-KCm6xB9I)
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

Research behind the student material (now on Work with us) and the student questions in the form is in `../research/student-demand.md`. The survey draft is in `../survey/bq-survey.md`.
