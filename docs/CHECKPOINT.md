# MittenBox recovery checkpoint

- Branch: staging/sticker-preview. Publishing core `3586930bf9fffda24656745ce694adaa593a6050`. Initial staging integration `f8006e457454a31b8c04102ca6435961e5ce83f3`. Public homepage metadata `04aaa8ca22f5490d102e9d5971aa25fe7b08e70c`.
- Completed: Publish creates separate recipient and private edit links that expire after 30 days. The server stores a versioned calendar snapshot with door layout, styling, supported raster uploads and box content. Server-side hashes, access roles, expiry and optimistic revisions are checked. Recipient view shows every door and reuses the read-only canvas for photos, Motifs and Thai/English Lettering. Opened doors remain local to each browser.
- Supabase: `mittenbox-staging` (`fneejutjfntbaqajophz`), migration `mittenbox_private_publications` applied. Verified RLS, denied SELECT for anon/authenticated, and service role access. `mittenbox-publishing` Edge Function version 1 is active, uses server credentials and checks publication capabilities itself. Browser CORS is limited to the existing Staging origin.
- Previous deployment: [Render Staging](https://mittenbox-sticker-preview.onrender.com/) was live at `f8006e457454a31b8c04102ca6435961e5ce83f3` (`dep-dcemd059el5s73b7u91g`). Existing static frontend uses the public Edge Function URL via `VITE_MITTENBOX_PUBLICATIONS_URL`. No Node service was added. Verified live frontend script, 200 for the homepage and robots.txt, public title/description, and CORS preflight.
- Previous tests: 65 unit tests, Vite build and [GitHub Actions run 48990760081](https://github.com/zubxmuu404/mittenbox/actions/runs/48990760081) passed. Direct HTTPS tested create, read, edit, role denial and stale revision against live Supabase. Live browser tests used separate sender, recipient, edit and wrong-role contexts and exercised pictures, Motifs, mixed Thai/English Lettering, opened state, editing and Picture Window. Synthetic live verification links were expired afterward.
- Paths: `server/publications.mjs`, `supabase/publishing.sql`, `supabase/functions/mittenbox-publishing/`, `src/publication-client.mjs`, `src/Publication.jsx`, `src/PublishControls.jsx`, `tests/publications.test.mjs`, `tests/browser-publishing.py`.
- Remaining: Search Console indexing status remains unverified. Staging publishing is complete. Production is outside this rollout.

## Creator feedback and demo reset
- Implementation 858fa18d790dddf32eaf019a0164515e70fa9961 was live on [Staging](https://mittenbox-sticker-preview.onrender.com/) via dep-dcevl029lscs73f8hfvg. Verified HTTP 200, new publishing and player strings and absent old home storage key.
- src/main.jsx resets the demo on entry, preserving recipient progress. src/CalendarBuilder.jsx keeps wide preview/tools stable, adds Back/Next divider and separate Publish step with retained editor state. src/paper-settings.mjs retires Texture.
- src/MusicCard.jsx and src/music-link.mjs add provider players and outbound fallback. src/PublishControls.jsx hides optional creator support until VITE_MITTENBOX_SUPPORT_URL is configured.
- 66 unit tests, build, local responsive, beads and publishing browser suites passed. Desktop and mobile inspected. [CI passed](https://github.com/zubxmuu404/mittenbox/actions/runs/49001963377).
- Remaining and blockers — At that rollout the support URL was pending and the player iframe was stubbed in browser tests. No production changes.

## iPad editor feedback, music covers and support
- Implementation `5913223f5b88d086a8d1223bb6ed925a060adf0f` was live on [Render Staging](https://mittenbox-sticker-preview.onrender.com/) via `dep-dcf07h7f3r2c73f9dsl0`. Confirmed HTTP 200, new bundle and browser entry through Setup → Style → Boxes with compact identity, portrait music card and transform handles.
- `src/CalendarBuilder.jsx` moves identity into Calendar details on Boxes, groups paper and opacity settings, and supports pointer and keyboard manipulation. `src/object-transform.mjs` calculates rotated local axes, distinct width and height handles, and rotation. Existing Undo still commits one step per pointer gesture.
- `src/FrozenFrames.jsx` groups frame choice, colors/pattern and crop. `src/MusicCard.jsx` offers horizontal and portrait designs with optional square cover images stored with the publication. `src/PublishControls.jsx` links to EasyDonate below the creator links. The supplied URL was observed redirecting to the public zubxmuu page.
- 70 unit tests, Vite build, browser editor controls, responsive, publishing, beads and frame regression passed locally. [CI passed](https://github.com/zubxmuu404/mittenbox/actions/runs/49056773747), with [responsive screenshots](https://github.com/zubxmuu404/mittenbox/actions/runs/49056773747/artifacts/16652236470).
- Remaining: validate gesture comfort and real provider audio on physical iPad. Deploy applies to staging only. Next action: collect iPad feedback on handle size and the two music cards.

## Compact previews, photo openings and music polish
- Implementation `f18b33806c5f2c8e6dd49550d034f7171eb58336` was live on [Render Staging](https://mittenbox-sticker-preview.onrender.com/) via `dep-dcf0kn8m7kps73cq1h70`. Verified the deployed stylesheet and browser navigation through compact Style → Boxes.
- `src/CalendarBuilder.jsx` and `src/scrapbook-ui.css` collapse calendar details in Style, fit the wide-screen canvas and calendar preview to available space, and move rotation outside the selection when space allows.
- `src/frame-opening.mjs` and `src/FrozenFrames.jsx` crop slot photos using the connected transparency of the approved material artwork. The shared renderer uses the mask in the editor, preview and recipient views.
- `src/MusicCard.jsx` and `src/app.css` refine both square-cover layouts and size the player dialog by provider. Playback links and stored cover images remain compatible.
- 71 unit tests and build passed. Browser checks covered compact preview sizes, pointer and simulated touch, circle/oval pixels in editor and read-only preview, and compact Apple Music player with a stub. Existing responsive, frame, publishing and bead browser suites passed locally. [CI](https://github.com/zubxmuu404/mittenbox/actions/runs/49059066526) and [screenshots](https://github.com/zubxmuu404/mittenbox/actions/runs/49059066526/artifacts/16652798291).
- Remaining and next action: collect physical iPad feedback for the new sizing, placement and player dialog. Provider audio was not part of the automated check for this rollout.

## Scrapbook finishing touches
- Implementation `e7fb51c6d01b7b6699f5924ccb5d56befe350780` was live on [Render Staging](https://mittenbox-sticker-preview.onrender.com/) via `dep-dcf1nr0m7kps73ctlfk0`. Verified homepage HTTP 200 and the new JavaScript and stylesheet.
- `src/main.jsx`, `src/ScrapbookExamples.jsx` and `src/scrapbook-finish.css` add layered paper, tape, a demo prompt and three examples. `src/Publication.jsx` adds a compact recipient gift label. Style and Boxes get clearer selected states and dividers.
- 71 unit tests and build passed. Publishing, responsive, editor-controls and bead browser suites passed. Checked desktop and Thai mobile home plus mobile recipient screenshots. [CI](https://github.com/zubxmuu404/mittenbox/actions/runs/49065587022) and [screenshots](https://github.com/zubxmuu404/mittenbox/actions/runs/49065587022/artifacts/16655113774).
- Remaining: collect visual feedback on physical devices. No new blocker. Next action: review updated home and recipient design on iPad.

## Recipient envelope and creator tools
- Implementation `f4675dc78015146de9b116b2b34e68c9f32acb2f` was live on [Render Staging](https://mittenbox-sticker-preview.onrender.com/) via `dep-dcf2a6lg1s2s7396jgeg`. Verified HTTP and new bundle.
- `src/Publication.jsx` and `src/scrapbook-finish.css` add the envelope, replay, reduced-motion handling, sender note and revised header/number styling. `src/CalendarBuilder.jsx` offers recipient preview and optional message. The existing API preserves the message in design metadata.
- `src/box-layouts.mjs` provides area-based classes and alternate arrangements for 5–25 boxes across four ratios. Existing published coordinates are preserved by default during edits. `src/card-tools.mjs` adds three empty-box layouts and reusable image stickers with optional circle crop.
- `src/drafts.mjs` stores the latest unpublished builder draft and custom stickers in IndexedDB on the same browser. `src/PublishControls.jsx` shares the recipient link with clipboard fallback; publication credentials are separate from the draft.
- 72 unit tests, build, browser publishing, editor controls, responsive and beads passed locally. Mocked native share passed. [CI](https://github.com/zubxmuu404/mittenbox/actions/runs/49068809082) and [screenshots](https://github.com/zubxmuu404/mittenbox/actions/runs/49068809082/artifacts/16656573214).
- Remaining: verify the real iOS share sheet and animation on a physical device. Next action: collect feedback from the staging gift and draft flows.

## Cozy experience rollout
- Implementation `b70f00ecd6caa7b181cc0b1341f12f4255a26004` live on [Render Staging](https://mittenbox-sticker-preview.onrender.com/) via `dep-dcf2qk56e07s73bcbr2g`; verified deployed HTML noindex, generic Open Graph image and opt-in MP3 asset. The existing Supabase staging Edge Function is on version 2; status advertises scheduling and anonymous reads are denied. No schema changes.
- `src/Cozy.jsx`, `src/cozy.css`, `src/CozyAudio.jsx` add scoped website themes, ambient effects, header controls, licensed CC0 source and original short SFX. Selector includes optional seasonal mode. Background playback pauses for the gift player. Audio provenance in `public/assets/audio/README.txt`.
- `src/Publication.jsx`, `src/ScheduledGift.jsx`, `src/CalendarBuilder.jsx`, and `server/publications.mjs` add opening options, separate gift ambience and optional scheduling. Locked responses omit the calendar and its photos; server checks release instant and existing 30-day expiry. Scheduling does not retract content already delivered.
- `src/ScrapbookExamples.jsx`, `src/gift-templates.mjs`, `seo.mjs` add reusable occasion palette/pattern previews, a compact how-to and footer, generic previews, and an explicit Production metadata mode.
- 75 unit tests and build passed. Local Chromium responsive, publishing, editor controls, beads and cozy checks passed; targeted playback check verified opt-in decoding and pause/resume with a simulated gift player. [CI](https://github.com/zubxmuu404/mittenbox/actions/runs/49071698012) · [screenshots](https://github.com/zubxmuu404/mittenbox/actions/runs/49071698012/artifacts/16657849358).
- Remaining: physical device checks for audio/provider playback and native sharing, production public URL/GSC/real social crawlers, and curated full-gift inspiration previews. Current gallery provides palettes and patterns; detailed card starters remain in Boxes. No Production deployment or indexing. Next action: owner walkthrough by feature group.

## Recipient and atmosphere feedback
- Implementation `e818cc0df631758b067e3b66f3f40a6259fe17de` is Live on [Render Staging](https://mittenbox-sticker-preview.onrender.com/) via `dep-dcf35vrl550s73fqcu50`. Verified HTTP 200 and current JS/CSS. Existing deploy reused.
- `src/scrapbook-finish.css` removes both recipient text frames while keeping line placement. `src/Cozy.jsx` and `src/cozy.css` strengthen seasonal colors and distribute larger particles while retaining reduced-motion behavior. `src/CalendarBuilder.jsx` hides the 15-size guide and retains Main/Alternate.
- [CI](https://github.com/zubxmuu404/mittenbox/actions/runs/49073755127) passed unit tests, build and all five browser suites. Inspected actual [Desktop and Mobile images](https://github.com/zubxmuu404/mittenbox/actions/runs/49073755127/artifacts/16659421228) from that run. The static screenshots use reduced motion; CI checks particle coverage with motion enabled.
- No code changes during verification. No production, main, database or cost changes. Next action: owner review on physical mobile.

## 2026-12-13 · Eight feedback refinements
- Staging implementation a65078b6aa4e3a094fdb584182c8aea5803b14e3 live on Render dep-dcf53cnf3r2c73fop1e0. Verified changed live JS/CSS and byte-identical supplied envelope JPEG. No production changes.
- src/Cozy.jsx, cozy.css, cozy-settings.mjs: all six falling themes including snow dots/flakes. main.jsx, ScrapbookExamples.jsx, scrapbook-finish.css: bare demo, idle hint, number clarity, loading and compact player. CalendarBuilder.jsx: layer thumbnails/locks and no opening selector. Publication.jsx and letter.jpg: single envelope, replay, skip, remembered state. Legacy opening choices display the envelope.
- npm test 75 passed, build passed, five Chromium suites passed, updated tests/browser-cozy.py and tests/browser-publishing.py. CI 49084998557 succeeded. Reviewed desktop/mobile screens and sampled mid-open frame. Tested layer lock/unlock at 390 and 1280.
- Next: owner test iOS Safari and LINE animation, layer interactions and music. Actual device behavior and Adobe Stock license scope not independently verified.

## Note Add controls · 2026-12-13
- 79fd99a5fe5c2e9375cf7c9b41457bfb420afd9e live on staging dep-dcf5aet6e07s73bkm5v0. Verified all four JS action groups and live CSS. src/CalendarBuilder.jsx, StickerLibrary.jsx, MotifLibrary.jsx, LetteringLibrary.jsx and scrapbook-ui.css use tool-local sticky green plus buttons. Direct custom sticker insertion preserved.
- Unit/build and responsive checks passed, CI 49086325089 success. tests/browser-responsive.py checks color, visibility and 48px height across four widths. Next: native iOS keyboard and scrolling feedback. No production change.

## Public beta 2026-12-13
- Owner authorized public static site https://mittenbox.onrender.com/ on Render srv-dcf6qr5g1s2s739kp470, manual deploy only. Live frontend f2a3c6e08b3f3749f3c042482b8aad76fd32b35a via dep-dcf6qrdg1s2s739kp530. Staging remains separate. Verified public canonical, robots and homepage-only sitemap. No Search Console submission.
- Existing shared Supabase publishing Edge v3 allows both exact origins. handler.mjs and tests/publications.test.mjs, npm test 75 passed, live preflight 204 both, unrelated origin 403. Next: real public link round trip and Search Console verification. No main merge.
