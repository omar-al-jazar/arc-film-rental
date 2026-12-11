# ARC status

The only handoff between Cursor and Claude Code (the old `LOCAL-HANDOFF.md` and `BARAKAT-CLAUDE-TASK.md` are gone). Whoever finishes a task updates this file in the same pull request. GitHub is newer than this file: check open pull requests and unmerged branches before trusting it.

Last updated 11 Dec 2026, by Claude.

## Now: bright shop in review (#49, `claude/hallmark-hero`); pixel-art prototype next

`https://arcfilmrental.com` serves `/rent` through the Cloudflare tunnel (`arc-rent` → Barakat `127.0.0.1:3001`). Porkbun NS → Cloudflare (`ace` / `haley`).

**Shop (merged in #32):** signed-out `/` → `/rent`; full-viewport hero (Lighting Equipment lockup, one Arabic headline, CTA smooth-scrolls to `#camera`); three chapter screens (camera / lighting / grip); full list at `/rent/gear`; logo PNGs in `public/lighting-*.png`; `presentPublicGear` + `kitRank` prefer kit/package leads. Hold copy/code is 10 minutes.

**Live DB (Barakat only, not a migration):** kit id `130` = **Grip package** (Stingers, clamps, and flags.). Deploy folder is **not** a git checkout — rsync, then `docker compose build app && up -d --no-deps app` (use `--no-cache` if COPY layers look stale).

| Area | Status |
|---|---|
| Phase 1–2 + security + Arabic/Thmanyah | Live |
| Shop hero + chapters + logo lockup | Merged (#32, `d2f640c`); live |
| Bright shop (Hallmark redesign, #49) | Whole `/rent` on daylight paper (nav stays dark); hero R is the original drawing (3D block model dropped on 2 Dec) with a moving light; gear photos whole in a white 4:3 frame on chapters and kit page. In review, not deployed |
| Junk photo filter | Merged (#33); live |
| Chapter leads with a photo | Merged (#34); live |
| CI (lint, tsc, tests, build) | Merged (#35, `8ce8f32`); runs on every PR and push to `main` |
| Grip package rename (id 130) | Live in Barakat Postgres |
| Photos for LGT-0080, GRP-0018, GRP-0031, CAM-0019 | Live in Barakat Postgres (hotlinked vendor images) |
| Brag video | `brag-output/brag.mp4` on `main` |
| Official domain / HTTPS | `arcfilmrental.com` live via Cloudflare tunnel |
| Public brand string | `ARC` in hero, screen-reader logo label, and page titles, both locales (#41). Needs a Barakat redeploy to go live |
| Business WhatsApp | Set in live `rental_settings` (`9665…68`); reserve shows the wa.me button |
| Owner alert on hold | Customer's WhatsApp button only. Omar chose WhatsApp over email/Telegram; no automatic alert |

## Open work

1. (#40) Real photos for the last 3 pieces: GRP-0005 Grip package (own bundle), LGT-0079 Barkan (`/equipment/barkan.jpg` does not exist), LGT-0081 "Pipelight Pank 88" (real product name unclear). CAM-0019 uses a DZOFilm family shot; swap for a photo of the actual kit. Then chapter polish.
2. (#46) Owner photo upload from Edit: private bucket, served at `/rent/photo/<name>` through the app. `ready-for-agent`; unblocks #40.
3. (#42) Optional: automatic WhatsApp alert to Omar on every hold (Meta WhatsApp Cloud API: business verification, approved template, per-message fee). Not started; only if Omar asks.
4. (#43) PCA gaps: durable rate limits (both limiters are in-process `Map`s), reserve idempotency, decimal money, audit trail.
5. (#44) Hosting gaps (see `docs/HOSTING-BACKEND-PLAN.md`): HSTS, nightly offsite backup, uptime check, fix `scripts/barakat-redeploy-app.sh`.

## Next up, in order

1. Build #46 (photo upload), then Omar's own photos for #40; chapter polish.
2. Redeploy Barakat so `ARC` goes live.
3. PCA and hosting hardening.

## Waiting on the user

- Photos for the 4 pieces in #40.
- Building number and extra number (Saudi National Address) for the LocalBusiness data; check the SPL National Address app.

## Known problems

- Login limiter shared-bucket risk behind `tailscale serve` if no per-client IP. Clear: `docker compose restart app` on Barakat.
- CSP still allows `'unsafe-inline'` / `'unsafe-eval'` until nonces.
- Barakat deploy folder is **not** a git checkout — rsync from a Tailscale machine, then rebuild app. `scripts/barakat-redeploy-app.sh` `git pull` fails until that is fixed.
- `npm run lint` may still flag an unescaped apostrophe in `components/rent/kit-booking.tsx`.
- Cloud agents cannot reach Barakat Tailscale; deploy/verify from Omar’s laptop (`ssh barakat`).
- `WEBAUTHN_RP_ID` / `WEBAUTHN_RP_ORIGINS` on Barakat's `.env` not checked against `arcfilmrental.com`.

## Log

- 24 Nov, 4:18 AM: Security live @ `d559aef`.
- 24 Nov, 4:38 AM: #28 merged (`7719ed7`).
- 24 Nov, 12:12 PM Riyadh: Rsync `7719ed7` → Barakat; rebuild; `/` `/login` `/rent` `/rent/CAM-0005` 200; `data-locale=ar`. Domain purchased (hostname TBD).
- 24 Nov, 1:46 PM Riyadh: `/` for a signed-out visitor redirects to `/rent`. Staff sign-in stays at `/login`.
- 24 Nov, 2:05 PM Riyadh: `/rent` gear is a product grid (picture, English name, day rate). Barcode rows are gone. Admin link points at the current `/login`.
- 24 Nov, 2:30 PM Riyadh: Each category is a full-screen chapter. Pieces slide sideways as large posters, photo first.
- 24 Nov, 2:28 PM Riyadh: A new reserve holds the dates for 10 minutes. Confirm still clears the clock. Live kit page shows ١٠ دقائق.
- 24 Nov, evening: Cloudflare tunnel + Porkbun NS → CF; domain live.
- 25 Nov, ~6:20 PM Riyadh: Hero (lockup + Arabic + smooth `#camera` CTA) + **Grip package** rename deployed to Barakat via rsync/`--no-cache` rebuild. GitHub still behind.
- 26 Nov, 10:05 PM Riyadh: STATUS rewritten for Claude handoff. Uncommitted shop files remain on `cursor/public-home-is-shop`.
- 26 Nov, 10:05 PM Riyadh: #32 merged (`d2f640c`).
- 26 Nov, 10:31 PM Riyadh: Shop and stock search now skip `.ico`/`.svg`/`.gif`, logo, icon, diagram and spinner URLs (`lib/photo-url.ts`). Found 7 bad pieces by scanning all 67 live kit pages.
- 26 Nov, ~10:40 PM Riyadh: #33 deployed (rsync without deletes; app rebuilt). Grip chapter went blank: its lead had only the junk GIF.
- 26 Nov, 10:55 PM Riyadh: #34 each chapter leads with its top piece that has a photo; deployed.
- 26 Nov, 11:10 PM Riyadh: CI added (lint, tsc, `npm test`, placeholder build) on PRs and `main`.
- 27 Nov, 4:29 PM Riyadh: #35 merged (`8ce8f32`); first CI run green.
- 27 Nov, 7:55 PM Riyadh: Docs drift check. Removed the stale Cursor/Barakat handoff docs; hosting plan status refreshed.
- 27 Nov, 9:10 PM Riyadh: PR #31 closed. Live DB photos set for LGT-0080 (Antari), GRP-0018 (Matthews flag), GRP-0031 (bounce board, replaces trampoline), CAM-0019 (DZO family shot). All 4 kit pages show them; image URLs return 200.
- 29 Nov: Business WhatsApp saved in live `rental_settings`. Read fresh on every reserve (`getPublicBusinessWhatsapp`), so no redeploy. Not tested with a real hold.
- 30 Nov: Matt Pocock engineering skills set up: `docs/agents/` (GitHub Issues tracker, default triage labels, single-context domain docs) plus an `## Agent skills` block in `CLAUDE.md`. Labels `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human` created on GitHub.
- 30 Nov: Open work filed as GitHub issues #40–#44 (`needs-triage`, `enhancement`).
- 30 Nov: Public brand is `ARC` (#41); replaced `[YOUR BRAND]` in `lib/rent/i18n.ts`. #40 triaged `ready-for-human`; #46 (photo upload) filed and triaged `ready-for-agent`.
- 1 Dec: Hero redesigned with Hallmark at Omar's request: bright daylight paper, the R mark alone (no wordmark), tungsten pool under it, support sentence now shown. Nav shows the `ARC` wordmark and its logo link uses `me-auto` (was `mr-auto`, which pushed it the wrong way in Arabic). Chapters below unchanged. Local dev DB needed migrations 0011–0013 to render `/rent`.
- 1 Dec: Omar asked for the whole shop bright: `.rent` tokens are now light, `.rent-nav` keeps the dark slate. `text-primary` on paper uses `--primary-ink` (#9a5200). Chapters and the kit page show gear as product on paper (white 4:3 frame, `object-contain`), which fixes the black bars on the square Apple Box. Hero R is now a 3D CSS model (`components/rent/logo-3d.tsx`, hand-built from the flat logo) turning every 18s; hover pauses, reduced motion keeps it still.
- 2 Dec: Omar: the 3D block R lost the logo's geometry. Hero now shows `public/lighting-mark.png` untouched; a masked light sweep, a slow float and the amber pool's breathing make it feel lit. `components/rent/logo-3d.tsx` removed. A true spin needs the designer's 3D or vector source.
- 2 Dec: Omar saw soft, stepped edges on the R at hero size: `lighting-mark.png` is only 400x541. Traced it into `public/lighting-mark.svg` (12 face polygons with gradient stops sampled from the PNG; difference against the PNG is near zero apart from edge hairlines). Hero, nav and the light-sweep mask now use the SVG.
- 2 Dec: Hero R gets a switcher (Original / Sun / Arcade, `components/rent/hero-mark.tsx`). Sun relights each traced face (`lib/rent/mark-svg.ts`, face = top/x/y) as a sun orbits; Arcade floats the R over a neon grid. The camera chapter shows the Alexa cut out of its photo (`public/gear/CAM-0005.png`), floating with its own shadow; other chapters keep the white frame until they get cutouts.
- 3 Dec: Omar picked the Sun: the hero R is now only the sun view (`components/rent/hero-mark.tsx`). Switcher, Original light-sweep and Arcade removed, with their styles and copy.
- 3 Dec: SkyPanel (LGT-0069) and Apple Box (GRP-0006) cut out with macOS Vision and float like the Alexa (`public/gear/<barcode>.png`). Chapters give the gear two-thirds of a wider stage (up to 68% of screen height). All shop numbers are English digits (0-9) in Arabic too. Header "WhatsApp us" is now a real wa.me link to the business number; the customer's post-hold WhatsApp message is now written in the customer's voice (`holdRequestText`). All three cutouts share one 16:9 stage so they read the same size. Shop footer shows rakan@arcfilmrental.com and WhatsApp.
- 3 Dec: Omar chose VAT-inclusive prices: `quote()` total = rate x days + fee, VAT shown as the 15% already inside it; footer says so in Arabic and English. SkyPanel re-cut from a 2000px white-background product shot (front view, pole faded); Alexa re-cut with Vision (no baked shadow line), upscaled 2x. Next: a cart (one dates for all pieces, one hold, one WhatsApp message).
- 3 Dec: Cart (`/rent/cart`). Pieces are added from the kit page ("أضف للسلة"); the cart is a `rent_cart` cookie of barcodes (max 10) and the nav shows its count. One form books every piece on the same dates: `reserveGear` takes many `barcode` fields and inserts one `bookings` row per piece in a single statement (all held or none), delivery fee on the first row only, one WhatsApp message listing all pieces. After the hold the cart empties and a `rent_last_hold` cookie keeps the WhatsApp button on the cart page. Rows of one cart share customer, dates and hold time but have no cart id yet.
- 3 Dec: Omar: the shop showed one piece per chapter and no way to the other 64. Nav now has "كل المعدات" and each chapter ends with "شوف الكل (N)" to its section of `/rent/gear` (#58). Checked locally: all 67 kit links reachable from `/rent`.
- 3 Dec: `GLOSSARY.md` added (shop, price, booking and warehouse terms). Cart tests (#60) at four seams agreed with Omar: cart price (`quoteCart` in `lib/rent/cart-rules.ts`, now used by both the booking form and `reserveGear`), cart cookie parsing, the hold message and last-hold link safety. 14 tests pass. The all-or-none insert is not unit-tested (needs Postgres). Omar judged the "see all" list a fail; per-category photo pages are #61.
- 3 Dec: Omar judged the "see all" text list a UX fail and picked a page per category (#61). `/rent/gear/camera|lighting|grip` are photo grids (white 4:3 frame, name, day rate, ×count, add to cart) with category tabs; `/rent/gear` redirects to cameras. Chapter buttons read "كل الكاميرات (14)" etc. Photo links stored as `http://` were blocked by the CSP everywhere (`img-src https:`); the catalog now upgrades them to `https://`. Dead vendor photos show a faint ARC mark (`components/rent/gear-photo.tsx`).
- 4 Dec: Omar's review of #63: cart remove is a red trash can; the native date fields are replaced by an inline shadcn calendar (Arabic, English digits, RTL, booked days struck out). Shop photos are now hosted in `public/gear/photos/` (55 webp files, 2.2 MB) and mapped per barcode in `lib/rent/hosted-photos.ts`; the catalog prefers them over the stored vendor URL. Wrong photos replaced with the real product: Monitor 19" = Atomos Sumo 19, SmallHD = Ultra 7, ARRI Signature Prime, DZOFilm Vespid, amaran Lantern for F22 (the "balloon" for 22c), amaran F21c, Aputure LS C120d II, Nanlux Evoke 2400B, Nanlite PavoTube II 60X, Astera Titan kit, Manfrotto Magic Arm, Matthews flag. Hidden (ARC mark): Grip package, Pipelight. Still vendor-linked (vendors time out): EZFX EZ Jib, Godox FL1600R, Godox FL400R, Barkan.
- 5 Dec: #62, #63, #64 merged and deployed. Live DB: CAM-0024/25 renamed `Sumo Monitor 19"`. Kit page: free days in the 14-day strip are solid green; each piece has a short Riyadh-Arabic blurb and a specs table. Specs list only what the product name settles; Barkan, Pipelight, Hollyland, Dedolight, T1 and generator have a blurb only.
- 5 Dec: Omar asked to edit these from the owner page. Migration `0014_shop_text.sql`: Arabic line lives in `public_description` (added in 0007, unused until now), specs in a new `specs` jsonb list of `{label, value}`; the migration fills all 140 live pieces by barcode. Inventory Edit dialog has Arabic and English description fields and spec rows; saving refreshes `/rent`. Spec labels are stored in Arabic; the English shop translates the 11 standard ones (`specLabel`). Migration not yet applied on Barakat. Edit dialog not clicked through locally (no local owner PIN).
- 5 Dec: Omar found no active order after his test holds: both lapsed after 10 minutes unconfirmed, and web holds only showed on `/owner/bookings`. Booking flow rebuilt (#66): web holds last 2 hours; reserve button reads احجزها. Migration `0015_staff_bookings.sql`: `order_ref` groups a cart into one order, `source` (web/staff), `note`, `checkout_order_id`; staff (owner and manager) may update and add bookings; `hand_over_booking` RPC puts a confirmed order out on one desk checkout; `return_by_barcode` marks the booking returned; `create_checkout` refuses a piece a live booking needs before the due date. Manager home is now **Today** (to confirm, pickups, out, coming up), plus **Calendar** (free days link to Add booking) and **Add booking** (gear, dates, customer, optional agreed total, note). Owner Bookings shows the same board above the history. Checked locally end to end: add → hand over → return → Returned. Local owner PIN is now `DEV_OWNER_PIN` in `.env`.
- 6 Dec: #66 merged and deployed; migration 0015 applied on Barakat. GitHub repo renamed `arcks-warehouse` → `arc-film-rental` (old URLs redirect). Omar is giving it to LifeOS as its work tracker.
- 6 Dec: Marketing-ready pass (#68): Arabic link preview card (`public/og.png`, 1200x630) on every shop page; kit pages preview their own photo. Titles and descriptions now say what we do ("ARC — تأجير معدات تصوير بالرياض", "إيجار <piece> بالرياض — ARC"), canonical URLs, cart not indexed. `/sitemap.xml` lists shop, 3 categories and every kit page (built per request); robots.txt points at it. CSP allows Cloudflare Web Analytics (Omar turns it on in the Cloudflare dashboard).
- 7 Dec: Lens sets (#lens-sets PR, migration `0017_lens_sets.sql`, needs 0016 first): the 6 "Sony G Master Lens" rows are now the 14/24/35/50/85/135 GM lenses, the 5 DZOFilm rows are Arles 25/35/50/75/100, CAM-0026 is SmallHD Cine 7, CAM-0006 is the Signature 15mm and CAM-0031..0035 are the other five Signature primes. New `gear_sets` + `gear_set_members`: a set books each of its real pieces (one order, set price on the first row), so a set and its singles can never double-book. Pages: `/rent/set/[slug]`, sets listed at the top of their category, in the sitemap. Set rate null = singles added up; owner sets it.
- 7 Dec: Staff pages in Arabic (owner, manager, login, 404): right to left, Thmanyah (`app/fonts.ts` shared with the shop), Riyadh-dialect copy, digits stay Western, dates `ar-SA-u-nu-latn-ca-gregory` (Gregorian forced). Zone names shown in Arabic. New Owner → **الأسعار** (`/owner/prices`): one day rate per product name (saves every unit with that name) and the set rates (blank = lenses added up). Built on #70.
- 7 Dec: Home page: the three full-screen chapters became three category tiles (no prices), "Camera" is now "Cameras & lenses" / "كاميرات وعدسات", covers are the Alexa Mini LF, Aputure STORM XT52 (LGT-0033) and a new Panther Classic Plus dolly (GRP-0040, migration 0016, 1,500 SAR placeholder). The hero sun now circles the R on a path that never touches it (`lib/rent/sun-path.ts`, tested).
- 7 Dec: Gear photos (`claude/gear-photos`): every Sony lens and the A7S III now use Sony's own photo (one per lens, no more shared 24-70 shot); DZOFilm Arles 25/35/50/75/100 each show their own lens (were a Vespid photo); SmallHD Cine 7 (was an Ultra 7); ARRI Signature 35/47/75/125 show their focal length, 15 and 25 share ARRI's unnumbered shot; flags 1m and 90x60 get solid-flag photos instead of the floppy; PavoTube 240/120/60 read as 60X (8ft) / 30X (4ft) / 15X (2ft); new photos for EZFX Jib and Godox FL400R (KNOWLED F400R). Still no photo: Godox FL1600R, Barkan, grip package, Pipelight. SkyPanel S60 and S60-C still share one photo.
- 7 Dec: Home tiles (`claude/tiles-motion-align`): cover photos now sit absolutely inside a fixed 4:3 stage, so the wide Alexa no longer stretches the camera tile and its divider lines up with lighting and grip; float doubled (20px with a 1.5° tilt, deeper shadow pulse).
- 7 Dec: Hero sun now moves on a true circle (`lib/rent/sun-path.ts`), radius = farthest R corner + sun + 12px gap; the test also checks the path is a circle. Fits the existing 84px/112px room above and below the logo.
- 7 Dec: Shop nav could not be reached by scrolling up: the hero was a snap point and the nav was not, so the page snapped back to 73px (nav height). The nav is now a snap point too; checked in headless Chrome (scroll returns to 0).
- 7 Dec: Home gets a third section, **Crew by the day** (`#crew`, nav link الطاقم): 10 roles in 4 departments (`lib/rent/crew.ts`), + / − per role, shoot-day range calendar (days counted inclusive), optional note; the request opens WhatsApp to the business number with the list written out (`crewRequestText`, tested). No rates stored yet: the message asks for the day rate. Section hides if no business WhatsApp. Home sections now change like Apple / GTA VI: the one you leave sinks back and fades while the next rises over it with rounded top corners (CSS scroll timelines, transforms only, so scroll snap is unchanged; reduced motion and browsers without scroll timelines just scroll). Checked in local Docker build + headless Chrome.
- 7 Dec: Crew adds Grip assistant (11 roles). The crew section is now a dark scene over a looping film-crew video (`public/crew/on-set.mp4`, 12s, 0.9 MB, two Pexels clips by Elias Cherian, free licence, joined with ffmpeg; `on-set.jpg` poster, shown alone under reduced motion). Cards stay white paper.
- 7 Dec: Omar on a phone: the live shop still hid the nav (swipe-up stops at 114px) and scrolling stuck; the crew clip looked sped up. Scroll snap is now off on touch screens (`pointer: coarse`), desktop keeps it; phone swipe test on the local build reaches 0 both ways. Crew background is now only the normal-speed Pexels clip (36604687), black and white, 7.8s plain loop, 350 KB; the time-lapse clip is dropped.
- 11 Dec, 1:07 PM Riyadh: SEO report (HOTH, grade C+) fixes started. Cloudflare Always Use HTTPS turned on; http:// and http://www now 301 to https. `<html lang>` was hard-coded `en` on Arabic pages; the root layout now uses the shop locale cookie (`ar` by default, `en` if picked). Staff pages on `main` are still English but also get `ar` until the staff Arabic work lands. #77 merged and deployed (only `app/layout.tsx` rsynced); live `/rent` says `lang="ar"`, `en` with the English cookie.
- 11 Dec: Shop title and description lengthened for search (report: title 31, description 78 chars). Arabic title 58, description 147; English 53 / 157. They name ARRI, Sony, Aputure, SkyPanel, the 2-hour hold, WhatsApp and crew by the day. Used on `/rent` and the category pages.
- 11 Dec: #78 merged and deployed (only `lib/rent/i18n.ts` rsynced); live titles checked in both languages. LocalBusiness JSON-LD on `/rent` (`localBusinessJsonLd` in `lib/rent/seo.ts`): name, Riyadh, SA, email, WhatsApp as telephone, logo, SAR. No street address or opening hours yet: Omar to give them (and set up a Google Business Profile). Not rendered locally (local Docker image is old); check live after deploy.
- 11 Dec, 1:55 PM Riyadh: LocalBusiness JSON-LD now has the address: Al Aqtar Street, Ad Duraihimiyah, Riyadh 12791, and the map pin 24.59032, 46.69236. Both come from OpenStreetMap for Omar's map link. The building number and extra number (Saudi National Address) are still missing; Omar can check them in the SPL National Address app.
- 11 Dec, 2:55 PM Riyadh: LocalBusiness JSON-LD says open 24 hours, every day (Omar: it is a 24-hour business). Building number still missing; reminder filed as an issue.
- 11 Dec, 3:20 PM Riyadh: #79 merged and deployed (5 files rsynced, app rebuilt); live `/rent` JSON-LD shows the address, pin and 24/7 hours. Building number reminder is #80.
- 11 Dec: Audit fixes. Sign-in and shop limits now key on Cloudflare's `cf-connecting-ip` (the first `x-forwarded-for` entry is whatever the visitor sends, so the PIN lockout could be skipped with a fake header). Shop holds store and count the phone in one form (`9665…`), so spacing tricks no longer get past the 3-per-15-minutes limit; staff now see that form on new web holds. Migration `0018_revoke_anon_staff_rpcs.sql` stops the anon role running `create_checkout`, `return_by_barcode`, `hand_over_booking` and `user_has_passkey`; not yet applied on Barakat.
