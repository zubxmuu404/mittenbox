# MittenBox recovery checkpoint

- Branch: staging/sticker-preview
- Implementation commit: `e6f8dacaec1534be657d7d3e268d461a5ab2224b`
- Completed: Motifs use approved round Crystal (acrylic-07, 305 × 294) and Pearl (pearls-04, 1733 × 1767) PNG masters. Both RGBA images have transparent and opaque pixels. The original PNGs are used directly for Original Pixels, and the existing material-specific color engine processes copies for tinting. Editor and Library share material controls with independent tint settings. All 21 motif geometries and the existing 12 Pearl-enabled options are preserved.
- Paths: src/MotifLibrary.jsx, src/PhotographicBeads.jsx, src/bead-material.mjs, src/CalendarBuilder.jsx, tests/foundation.test.mjs, tests/browser-beads.py, .github/workflows/staging-ci.yml.
- Tests: 60 unit tests passed, Vite build passed, and Chromium verified Library, Editor and Recipient Preview at 390 and 1440 px. Six motif screenshots captured.
- CI: baseline GitHub Actions run 48979816343 passed at b51bfa9. CI for this group is pending.
- Deployment: existing staging service auto-deploy is off. Live SHA 05159adffd9409a235c4a38bf3486359b24c95ce (dep-dcejv6d9el5s73b0s73g). Deploy after the lettering and full regression gates pass.
- Remaining: photographic Thai/English lettering, full responsive screenshots, CI verification and Render Staging deployment.
- Blockers: no separate approved Thai lettering face was found in the project documents. The handoff specifies Mali for Thai headings.
- Next action: verify self-hosted Mali shaping and lettering photographs through the worker, Editor and Recipient Preview.
