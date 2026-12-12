# MittenBox recovery checkpoint

- Branch: staging/sticker-preview
- Implementation commits: Motifs `e6f8dacaec1534be657d7d3e268d461a5ab2224b`, Lettering `f8514e37b501f71507415411b71732e3ba12ff59`.
- Completed: Library, Editor and read-only Recipient Preview share the approved Crystal (`acrylic-07.png`, 305 × 294) and Pearl (`pearls-04.png`, 1733 × 1767) RGBA photo masters. Original Pixels uses the source PNG directly. Color/tint settings are independent per material, using the existing color engine. All 21 motif shapes and the existing 12 Pearl-enabled options remain.
- Lettering: Thai, English and mixed input use browser shaping and the existing stroke skeleton worker and layout cache. Four approved English faces and English presets remain. The handoff names Mali for Thai headings and specifies no separate Thai lettering face. Thai lettering uses the actual [Mali Regular](https://github.com/google/fonts/blob/fbdd512151630cf7f45b291cc2c5f3df8b23b720/ofl/mali/Mali-Regular.ttf) under SIL OFL, bundled locally with its license.
- Paths: src/MotifLibrary.jsx, src/PhotographicBeads.jsx, src/bead-material.mjs, src/LetteringLibrary.jsx, src/lettering-engine.mjs, src/lettering-fonts.mjs, public/assets/fonts/mali-regular.ttf, tests/foundation.test.mjs, tests/browser-lettering.html, tests/browser-beads.py.
- Tests: 62 unit tests passed, Vite build passed. Chromium verified font loading, Thai marks, mixed text, worker equivalence, independent profiles, Original Pixels, Editor/Recipient Preview opacity and transform. Reviewed all 16 existing screenshot views and captured 16 feature screenshots at 390 and 1440 px.
- CI: Motifs run 48985460414 passed. Lettering staging CI pending.
- Deployment: auto-deploy off. Current Live SHA `05159adffd9409a235c4a38bf3486359b24c95ce` (dep-dcejv6d9el5s73b0s73g).
- Remaining: verify Lettering GitHub Actions artifacts and deploy the verified staging revision.
- Blockers: no current implementation blockers. This branch exposes a read-only Recipient Preview in the editor; delivery of a separate recipient link was not part of this group.
- Next action: verify CI for HEAD, deploy Render staging, and record deployment ID and Live SHA.
