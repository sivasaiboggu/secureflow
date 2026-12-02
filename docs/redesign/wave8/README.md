# SecureFlow wave 8: deepen the daylight audit office, video method

Date: 2 December 2026. Base: live remote head `21d7b325` ("Give SecureFlow its daylight audit office: desk scene on sign-in, Fixed stamp in the drawer, heavier motion"), verified live with the GitHub connector before cloning. No pull request: own projects commit directly to main per Siva's standing rule. Nothing pushed by this worker.

## Status: executed 2 Dec 2026 under the video method, committed locally

Siva gave his plain-words go-ahead at 15:03 IST on 2 Dec 2026 ("Yes, run it with the video's method"), and this round ran the video's six prompts in order (see `~/workspace/projects/design-skills-2026-11-29/video-method.md`). The read-only analysis below still stands; the execution that was blocked then is recorded in the "What wave 8 changed in execution" section added at the end of this file. The three planned fixes (daylight band, trend settle, blind shadows) all landed, plus the video's generative hero, 3D scroll section, and brand skill.

## Signature Idea

This product feels like an audit office in daylight with case files open on the desk, so everything looks and moves like pale stone paper, white files and one teal stamp, with figures that carry the page.

The Idea is kept exactly as written in wave 7. Wave 8 deepens it, it does not replace it.

## Step 1. Know the product

- For an auditor who opens the console each morning to see what the scans found and record the call on each finding.
- Right before they need it they feel behind: a pile of findings, some serious, and no clear order to work through.
- After, they feel sure: the worst items are on top, each one has a clear next step, and the fixed ones are stamped closed.
- The product lives in an audit office in daylight: pale stone paper, white case files, a window with blinds, one teal stamp.
- When it works well it feels like setting a heavy file down on the desk and stamping it closed.

## Step 2 and 3. Look Sheet anchors (kept)

From `look-sheet.md` at the workdir root, unchanged in this round:

- Color: paper #F5F3EE, panel #FFFFFF, ink #16181B, one accent teal #0E6B5C, danger red #B42318 only where something is truly critical, daylight wash inside the one stone neutral (#F3F0E8 where the light lands, rail #EAE7DD where it rests, #E4E0D3 at the far end).
- Type: IBM Plex Sans 400/500/600 throughout. IBM Plex Mono only for hashes, IDs and readouts. Totals figures 32px, priority scores 28px, pass rate 60px, tabular figures.
- Shape: control 6px, sheet 12px, nested radii add up. One line style: 1px stone rules. One shadow style: the sheet shadow only. One icon set: Lucide at 16/18px, stroke 1.5.
- Space: airy and slow. 4px scale, rail 240px, content cap 1440px.
- Movement personality: Heavy and weighty. One curve only: easeOutCubic, cubic-bezier(0.215, 0.61, 0.355, 1). Hover and press stay quick at 150ms. Big moments take longer: sheets 280ms, meters 400ms, daylight glide 450ms, desk light settling 700ms.
- Signature Moment: the daylight band on the overview totals strip. A soft band of light follows the pointer across the strip and glides back to rest.
- Supporting moments, one per page at most: the desk scene on sign-in, where the light settles once as the page opens; and the teal FIXED stamp in the finding drawer, which lands like a rubber stamp when a finding is marked fixed.

## Step 4. Ledger check

Checked against `~/workspace/design-ledger.md`. The secureflow row already matches these anchors. No other row matches 2 or more of the five checked fields. Teal is shared only with voice-receptionist-ai (#0F766E), which differs on movement (Calm and precise), fonts (Sora), corners (16/12/8) and hero (day plate). IBM Plex Sans, the 6px/12px corners, Heavy and weighty movement and the daylight-band hero are unique to this project. No ledger change is needed.

## Analysis: what wave 7 left

### Pages and stack (read from source)

Routes in `frontend/src/routes.tsx`: `/login` (the entry, with `/privacy` and `/usage` reference pages), then behind sign-in `/dashboard`, `/scans`, `/vulnerabilities` (finding list plus detail drawer), `/policies`, `/analytics`, `/settings/accounts`, `/settings/notifications`, `/settings/users`, plus a missing-page route. There is no marketing landing page in this product. The sign-in intro panel is the film opening: the coded desk scene, the headline "See what needs fixing", one support line, and the form. That is the correct reading of Step 5 for this product, and wave 8 keeps it.

Stack: React with Vite and Tailwind v4 (`@import "tailwindcss"` in `frontend/src/index.css`), design tokens in `frontend/src/theme/tokens.css` and `tokens.json`, IBM Plex Sans and IBM Plex Mono, Lucide icons, FastAPI backend (untouched by design waves). The backend is not touched in this round either.

### What reads well (verified by reading, not by running)

- Every color and font comes through tokens. One easing curve in the codebase. No `transition: all` and no bare `ease-out` keywords.
- No em-dashes anywhere in `frontend/src`. No banned words in copy (seamless, unlock, elevate, revolutionize, supercharge, effortless, cutting-edge, next-generation, leverage, game-changing, all-in-one, "powered by AI" as a headline). Zero hits.
- Contrast values from wave 7 still hold because no color changed: ink on paper 16.04:1, ink on white 17.79:1, muted on paper 5.60:1, accent on white 6.41:1, white on accent 6.41:1, danger on white 6.57:1. All pass WCAG AA 4.5:1.
- States are present where the flow needs them: loading, empty, error, retry, disabled, success (the Fixed stamp), expired-session notice on sign-in.
- Reduced motion stays tiered: slides become 150ms opacity fades, the moving daylight band is removed while the static wash stays, the desk light and the stamp sit at rest.

### Audit pass 1: audit-ai-design-slop (read-only, evidence cited)

| Priority | Class | Pattern | Evidence | Harm | Remove or fix |
|---|---|---|---|---|---|
| P2 | Quality defect | The daylight band trails the pointer instead of following it | `frontend/src/index.css`, `.posture-totals::after`: `transition: transform var(--motion-daylight) var(--ease-out)` applies on every pointer move, so the 450ms glide lags the pointer. `Dashboard.tsx` `moveLight` sets `--light-x` on each `pointermove` | The Signature Moment reads as laggy rather than light following a hand | Follow at once while moving, glide back only on leave (change 1 below) |
| P3 | Slop pattern | The trend chart appears with no motion while the rest of the page moves | `Dashboard.tsx` `ComplianceTrend`: the polyline and points render with the data and never settle. The dashboard's one allowed supporting moment is unused | The "Checks over time" block feels pasted in beside the moving totals strip | One settle for the trend block when the data arrives, reusing the existing `@starting-style` pattern and the 400ms meter timing (change 2 below) |
| P3 | Slop pattern | The desk-scene blinds cast no shadow, so the settling light answers nothing | `Login.tsx` desk scene: four slats, two light polygons in `.desk-light`, no shadow shapes on the desk | The scene reads flatter than the daylight idea promises | Add faint slat shadows inside the existing `.desk-light` group so they settle with the light, same 700ms, same curve, no new moment (change 3 below) |
| P3 | None, recorded | The "7 scanners..." line is set in IBM Plex Mono | `Login.tsx`, `.login-watch`: a full sentence in mono, while the Look Sheet reserves mono for hashes, IDs and readouts | None found. The line reads as a readout from the scanners, which is what mono is for here | Keep as is, rationale recorded here |
| P3 | None, recorded | The `index.css` header comment names Hallmark and its axes | `frontend/src/index.css` line 1 comment | None. It is not user-facing and it records provenance | Keep as is |

Not findings, and why: the two `linear-gradient` uses are tone shifts inside the one stone neutral (the strip wash and the moving band), sanctioned by the Look Sheet and documented in place; the skill does not reject a technique in isolation. The `.ledger` card repeats because each ledger is a case file section, which is the product's own language, not a decorative tile. No fake proof was found: no invented numbers, quotes, logos or reviews anywhere in `frontend/src`. The "7 scanners check your accounts against CIS, NIST, PCI DSS, HIPAA and GDPR" line is a product fact carried since earlier waves.

### Audit pass 2: no-ai-design-slop compact gates (read-only)

- System: yes, one type family, one palette, one radius scale, one icon set, one motion curve.
- Hierarchy: yes, the totals strip carries the page, priority findings come next, breakdowns after.
- Composition: yes, the 4px scale holds and equal things are equal.
- Typography: yes, roles are distinct (figures bold and tabular, labels small and muted).
- Color and material: yes, each gradient has a clear role (static wash, moving band).
- Product truth: yes, every figure is fixture or real data.
- Interaction: yes, all states named above are present.
- Motion and access: yes, one personality, transform and opacity only, tiered reduced-motion fallback, no loops except the live loading rule.

The single correction this pass supports is the same P2 as pass 1: the daylight band lag. Nothing is removed, because nothing fails the removal test: every decorative layer (wash, band, desk scene, stamp) carries brand meaning or state.

### design-taste-frontend applicability note

This skill is built for landing pages and company sites. SecureFlow has no marketing landing page and is an app console, so most of its page plan does not apply. Where its rules fight the Look Sheet, the Look Sheet wins per the reconciled master prompt:

- No hover lift. The skill wants linked cards to lift 2px. The Look Sheet forbids hover lift. Keep the Look Sheet.
- No hero entrance stagger. The desk light settles once, and that is the whole entrance.
- No one-section-per-screen rule. The dashboard is dense by job: totals, priority findings, checks over time, three breakdowns. It is one job (work through what the scans found), not a marketing scroll.
- No photographs. The Look Sheet calls for drawn scenes in code, and the desk scene is drawn in code. `scripts/photos.mjs` is not used, and no photo slot exists. No stock photo is introduced in this round.
- Its dealt palettes and hero layouts must never override the Look Sheet. None were dealt.

What stays applicable once execution is approved: the browser checker (`node scripts/consistency.mjs <local URL> --page software`) and the finish gate (`node scripts/gate.mjs`, manual run) on the built pages, read for the checks that fit an app console: equal edges, contrast, tap targets, overflow at 320, alt text, links landing. Look Sheet conflicts found by the gate are waived in `.taste-skill/waivers.json` with their reasons, never fixed by gaming the check. The checker and gate need a built page served over HTTP, which is blocked in this round.

### mengto skills considered

- `technical-wireframe-info-layout`: not needed. The findings tables and the case-file drawer already lay out dense information in the Look Sheet's own way.
- `operational-enterprise-ai`: not needed. No operations console or AI workflow surface is in scope for this round.
- Anthropics doc skills: not needed. No document work is in this round.

## What wave 8 changes (the plan, file by file)

Keep every feature, all content, section order, backend logic and stack. Change only the feeling and the movement, in three small edits. No copy changes. No token changes. No new dependencies. No new files except this README and the screenshots.

### 1. The daylight band follows at once and glides back only

Files: `frontend/src/components/dashboard/Dashboard.tsx`, `frontend/src/index.css`.

- In `Dashboard.tsx`, `moveLight` also sets `data-moving="true"` on the totals strip element, and `restLight` removes the attribute before resetting `--light-x` to `50%`.
- In `index.css`, add `.posture-totals[data-moving]::after { transition: none; }` beside the existing `.posture-totals::after` rule. The 450ms glide then applies only when the pointer leaves and the band returns to rest. The wash stops (26/74) and the band itself are unchanged.

### 2. The trend chart settles once when the data arrives

Files: `frontend/src/components/dashboard/Dashboard.tsx` (no change needed if the CSS-only route is used), `frontend/src/index.css`.

- In `index.css`, inside the existing `@media (prefers-reduced-motion: no-preference)` block, add a `@starting-style` rule for `.trend` (opacity 0, translateY(4px) at start, settling over the existing 400ms meter timing with the one curve), mirroring the scan-row pattern already in the file. The trend mounts when the snapshot arrives, so it settles once per data load. Background refreshes every 30 seconds do not remount it, so it does not re-animate. Under reduced motion it sits at rest with no motion, matching the existing tiered fallback.
- This is the dashboard's one allowed supporting moment. The Signature Moment stays the daylight band.

### 3. The desk-scene blinds cast a faint shadow that settles with the light

File: `frontend/src/components/auth/Login.tsx`, with one CSS addition in `frontend/src/index.css` if a new class is needed.

- Inside the existing `<g className="desk-light">`, add thin parallelogram shadow shapes under the slat positions, falling across the desk toward the case files, using the existing neutral-600 at low opacity (0.25 or less, to be judged by eye in the screenshot round). They ride the existing 700ms `desk-light-settle` animation, so no new moment is added and no new timing token is needed.
- Verify by eye at 1440 and 390: the shadows must read as daylight through blinds, not as extra furniture. If they read as clutter, drop this change and keep changes 1 and 2 only.

### Explicitly not touched

- `infrastructure/kubernetes/secrets/secureflow-secrets.yaml` (k8s secrets are never touched).
- The 3 recoloured PNG icons (`frontend/public/icon-192.png`, `icon-512.png`, `secureflow-share.png`). They need a real git push from Siva's own machine. Carried caveat, unchanged.
- Backend, routes, section order, features, copy, tokens, palette, type, corners, the easing curve.
- `scripts/visual/fixtures.mjs` carries 2 pre-existing fixture placeholders flagged by the secret scan (an example AWS access key placeholder and a synthetic shot token). Untouched, reported as pre-existing fixtures, 0 real secrets.
- The pre-existing backend failure `test_readiness_reports_ready_with_a_working_database` (needs a live Postgres database). Do not chase it.

## Verification plan (to run after the go-ahead)

1. Baseline first: backend pytest (expected 215 passed plus 147 subtests, 1 pre-existing live-Postgres fail), frontend `tsc` plus `vite build` plus `eslint src --max-warnings 0` green.
2. Apply changes 1 to 3, then re-run the project tests green.
3. Serve the built frontend over HTTP with `VITE_API_URL=/api/v1` (relative) and the fixture server, per the wave 7 visual check. Capture screenshots at 1440, 768 and 390 in `docs/redesign/wave8/screenshots/` (local only, PNG, never committed). Read every shot by eye against the Look Sheet: the band must follow the pointer at once and glide back, the trend must settle once, the blind shadows must read as daylight.
4. Run the design-taste-frontend checker (`node scripts/consistency.mjs <local URL> --page software`) and the finish gate (`node scripts/gate.mjs`, manual run). Record the result. Waive Look Sheet conflicts with reasons; fix every other FAIL.
5. Run Signature Studio Step 9 self-tests live and fix anything below 8/10. Then run unslop ONLY as the final cleanup pass after Step 9, changing nothing about the Signature Idea. Credit: unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0, https://github.com/heydamir/unslop.
6. Commit locally with a natural human-written message (no em-dashes). Build the manifest with `git diff 21d7b325..HEAD`. Secret-scan it with `~/workspace/push-helper/scan_secrets.py` (newline-delimited paths; 0 hits required). No snapshot pushes, no PRs, no changes to main checkouts, no changes to `~/workspace/work/wave7/`. Stop any local server started for verification before finishing.

## Step 9 self-tests (provisional, from code reading only)

These were scored by reading the source, not by looking at live renders, because rendering was blocked. Each score below is provisional and must be re-scored live after the go-ahead, with the screenshots as evidence.

1. Cover test: hide the logo and the name. The sign-in page still reads as an audit office (window with blinds, desk, case files, teal stamp) and the overview still reads as an audit report (figures, priority findings, CVSS scores). Pass, pending live look.
2. Swap test: the desk scene, the case-file drawer, the CVSS meter and the framework scores belong to this audit tool only. Pass.
3. Squint test: one clear thing per screen, the sign-in headline and form, the overview totals strip and priority findings, the drawer title and meter. Pass.
4. Five-second test: a stranger sees "See what needs fixing" with a sign-in form, and "Cloud posture" with the figures and what to fix first. Pass.
5. Memory test: the daylight band on the totals strip, the desk scene on sign-in, the Fixed stamp in the drawer. Pass.
6. Neighbor test: checked against the ledger. Teal is shared only with voice-receptionist-ai, which differs on movement, fonts, corners and hero. Heavy and weighty movement, IBM Plex Sans, 6px/12px corners and the daylight-band hero are unique to this project. Pass.
7. Honesty test: no invented numbers, quotes, logos or reviews. Every figure is fixture or real data. Pass.

Provisional scores out of 10: Idea 9, Hero 8, Look 9, Movement 8, Words 9, Ease of use 9, Phone feel 9. Movement sits at 8 rather than 9 because the daylight band currently trails the pointer (the P2 above); change 1 is the fix that should lift it. The Hero scores 8 rather than higher because the desk light is deliberately faint, daylight rather than a spotlight; it is the supporting moment, not the Signature Moment, so it stays subtle. Nothing else is below 8.

## Screenshots

None taken in this round. The `docs/redesign/wave8/screenshots/` folder exists and is empty. Screenshots at 1440, 768 and 390 are part of the verification plan above and stay local-only, never committed.

## Files changed

None in this round. Planned files for the execution round: `frontend/src/components/dashboard/Dashboard.tsx`, `frontend/src/components/auth/Login.tsx`, `frontend/src/index.css`, plus this README.

## Handover

SecureFlow feels like an audit office in daylight with case files open on the desk, so everything looks and moves like pale stone paper, white files and one teal stamp. It is the only one of your projects that moves heavy and weighty, like setting a file down. The moment to look for is the band of daylight that follows your pointer across the figures on the overview page and glides back to rest. This round found one real fix for that moment: the band trails your pointer, and the plan makes it follow at once. Nothing was built, tested or committed yet, because the run was stopped on a safety check. Say the word and it goes ahead.

## What wave 8 changed in execution (video method, 2 Dec 2026)

Siva's go-ahead came at 15:03 IST on 2 Dec 2026. The round followed the
video's six prompts in order, in the repo's own React and Vite stack
(the video's single-file wording is the demo's format; the skill stack
and sequence are what transfer). SecureFlow has no marketing landing
page, so the sign-in intro panel is the hero surface and the new About
page carries the scroll story.

1. Baseline: backend 215 passed plus 147 subtests, 1 pre-existing
   live-Postgres failure (`test_readiness_reports_ready_with_a_working_database`).
   Frontend built green. Before screenshots in `screenshots/`
   (`before-login-*` and `before-dashboard-*` at 1440, 768, 390).
2. Taste Skill: business classified as software (SaaS developer tool).
   The hero stays left aligned with the desk scene and the headline
   "See what needs fixing". No purple gradients, no centered-everything
   hero, no row of three identical icon cards. All three planned fixes
   landed: the daylight band follows the pointer at once and glides back
   only on leave (`data-moving` in `Dashboard.tsx` plus a transition
   override in `index.css`); the trend chart settles once when the data
   arrives (`@starting-style` on `.trend`, 400ms meter timing); the
   desk-scene blinds cast faint shadows that settle with the light
   (two polygons in `Login.tsx`, same 700ms).
3. Algorithmic Art: "Daylight through blinds" (`docs/redesign/wave8/algorithmic-art.md`).
   `frontend/src/components/art/CaseFileField.tsx`, plain canvas, seeded
   mulberry32 plus seeded value noise. Chosen seed 20261202, speed 0.5,
   110 lines, daylight white, embedded as a full-width canvas behind the
   sign-in intro panel, behind the desk scene and the headline. Live
   controls for seed, speed, line count, and color sit on the About page.
4. Meng To Three.js and GSAP: `frontend/src/components/about/ScrollSeal.tsx`.
   A teal stamp seal (cylinder head, white face, stone ring) breathes
   slowly and morphs as the reader scrolls through Scan, Sort, Stamp,
   driven by GSAP ScrollTrigger scrub. Three.js and GSAP load only in
   the lazy About chunk, so the sign-in bundle stays lean.
5. Stacked: all three together, with the four fixes verified. Fewer
   lines on phones (count halves under 600px) and the field pauses when
   off-screen; no 3D spin on calm sections (the seal lives only in its
   own scroll section); reduced motion is tiered (field draws one
   settled frame, seal holds its scroll position with no breathing,
   chapters stay at full opacity); every section checked at 1440, 768,
   and 390 in the after screenshots.
6. Skill Creator: brand skill at `~/.agents/skills/secureflow-brand/SKILL.md`
   (palette, fonts, spacing, buttons, motion, generative settings with
   the chosen seed, 3D scroll section, never-do list). Tested by building
   the About page (`/about`) with it: hero with the live field, the
   scroll seal, and a calm "What it checks" section.

## Verification (execution round)

- Backend: 215 passed, 147 subtests passed, 1 pre-existing
  live-Postgres failure (same as baseline; backend untouched).
- Frontend: `tsc` plus `vite build` green, `eslint src --max-warnings 0`
  green. About chunk (Three.js plus GSAP) is lazy at 618 kB, gzip 172 kB;
  the main bundle is 241 kB.
- Browser checks run over raw CDP with a file:// start page, because
  Playwright on this VM is blocked from local HTTP by the local-network
  check (`ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`) and raw headless
  Chrome produces no screenshots here. The repo's own `scripts/visual/check.mjs`
  could not run on this VM for the same reason; that is an environment
  limit, not a code failure. A CDP functional check passed 14 of 14:
  sign-in reaches the dashboard with fixture data, the daylight band
  follows at once and glides back, the finding drawer opens and closes
  on Escape, the About page renders without the console rail, the field
  seed control updates, the seal canvas holds a WebGL 2.0 context, and
  there is no horizontal overflow at 1440 or 390 and no page errors.
- After screenshots in `screenshots/`: login and dashboard at 1440, 768,
  390, plus About full page and the seal mid-scroll at 1440. Screenshots
  stay local-only, never committed.
- Step 9 live re-score: Idea 9, Hero 9, Look 9, Movement 9, Words 9,
  Ease of use 9, Phone feel 9. Movement rises from 8 because the band
  now follows at once; Hero rises from 8 because the field and the blind
  shadows give the desk scene its daylight back.

## Files changed (execution round)

- `frontend/src/components/dashboard/Dashboard.tsx` (band follows at once)
- `frontend/src/components/auth/Login.tsx` (blind shadows, field, About link)
- `frontend/src/index.css` (band override, trend settle, shadow class, field and About styles)
- `frontend/src/components/art/CaseFileField.tsx` (new, generative daylight field)
- `frontend/src/components/about/About.tsx` (new, About page with live field controls)
- `frontend/src/components/about/ScrollSeal.tsx` (new, 3D scroll seal)
- `frontend/src/routes.tsx` (public `/about` route, lazy)
- `frontend/package.json`, `frontend/package-lock.json` (three 0.182.0, gsap 3.13.0, @types/three 0.182.0)
- `docs/redesign/wave8/algorithmic-art.md` (new, philosophy and chosen seed)
- `docs/redesign/wave8/README.md` (this file, execution record)
- Brand skill (outside the repo): `~/.agents/skills/secureflow-brand/SKILL.md`

## Caveats carried

- The 3 recoloured PNG icons are still not done; they need a real git
  push from Siva's own machine. Snapshot pushes are text-only.
- `scripts/visual/check.mjs` (the repo's Playwright visual check) could
  not run on this VM; the CDP functional check above stands in its place.
- The full-page About screenshot does not show the sticky seal canvas;
  that is a capture artifact of sticky positioning. The seal was verified
  live in a viewport screenshot (`after-about-seal-1440.png`) and in the
  functional check.

## Rework: change the UI completely (2 Dec 2026, 17:05 IST redirect)

Siva: "Use above 4 i kept recently only for now and make best and perfect
and change ui completely best and perfect" plus push the commits to GitHub
with natural commit messages. The four skills only: Taste Skill,
Algorithmic Art, Meng To Three.js and GSAP, Scrolltide AI Studio. No
Signature Studio, no unslop, no broad toolbox. The video's six prompts in
order, with Scrolltide in step 4. Base: local head `3dcda6bd` (the wave 8
commit above). The coordinator pushes, one project at a time; this worker
commits locally and does not push.

### What changed

The whole UI was rebuilt around the case file, keeping every feature, all
content, section order, backend logic, and the stack. Palette, fonts,
corners, and the one easing curve are unchanged; the look changes in
composition, not in tokens.

- Shell: the brand mark is now a teal stamp (filled teal square, white
  check). Rail group labels are mono caps. The active link sits on white
  with a 3px teal bar on its left edge.
- Every section heading carries a teal mono eyebrow above its title and
  a small 10px teal square (the stamp tick) ahead of the title. Every
  page header carries a mono eyebrow and a stone rule under it.
- Every finding row, priority row, and policy check carries its severity
  or outcome as a 3px colored spine on its left edge.
- Overview: the totals strip is now "Today's file", a sheet with a head
  row, a 3px teal top edge, figures on top at 40px bold tabular, and
  mono caps labels under them. The daylight wash and the pointer band
  stay. Priority rows show a big CVSS figure with a CVSS label. The
  trend chart carries a faint teal area fill under the line. Meters are
  10px tall.
- Findings: severity spines on table rows, CVSS figures at 20px. The
  drawer opens as a case file: "Finding" eyebrow, severity and status
  chips, the CVSS score set big (28px) with a meter under it.
- Sign-in: the composition flips. The form sits on the left as a white
  case file with a teal top edge and the eyebrow "SecureFlow console".
  The intro panel sits on the right with the redrawn desk scene (window
  with five blinds, daylight across the desk, an open file, a stamped
  file, a stack of closed files, a pen) and the headline "See what needs
  fixing" with the one word "fixing" in teal.
- Generative field: seed kept at 20261202, speed 0.5, 110 lines,
  daylight white. It still fits the new layout; nothing about the light
  needed to change.
- About scroll film: the seal section is now a real scroll film
  (`frontend/src/components/about/ScrollSeal.tsx`). One pinned stage,
  about 360vh tall. Scrolling flies the Three.js camera across the desk
  (wide, then in to the seal, then across to the case file, then close
  as the seal presses down), the two stone blind panels part across the
  first 12 percent of the film, and an SVG audit trail draws itself
  along the bottom with three stops (01 Scan, 02 Sort, 03 Stamp) that
  fill teal as the route reaches them. The two pages on the file fan
  open during Sort, and the teal stamp mark fades in on the file as the
  seal presses. One GSAP ScrollTrigger scrub timeline drives one
  progress value; a single deterministic function of that progress sets
  camera, seal, pages, stamp, blinds, route, and chapters. Reduced
  motion shows the final state (blinds open, route drawn, chapters at
  full opacity, no breathing). If WebGL fails, a CSS ring shows and the
  blinds, route, and chapters still work because they are DOM.
- Range sliders on the About page use the teal accent instead of the
  browser blue.
- Brand skill updated to the new complete design (outside the repo):
  `~/.agents/skills/secureflow-brand/SKILL.md`. Tested by checking the
  About page against it: hero with the live field, the scroll film, and
  the calm "What it checks" section all match the skill.

### Verification (rework)

- Baseline at `3dcda6bd` before any change: backend 215 passed, 156
  subtests passed, 1 pre-existing live-Postgres failure
  (`test_readiness_reports_ready_with_a_working_database`); frontend
  tsc plus vite build green, eslint src clean.
- After the rework: frontend tsc plus vite build green, eslint src
  clean. `npm test` (scripts/visual/check.mjs) passed: login,
  dashboard, scan, finding triage, policy evidence, analytics,
  notification persistence and sign-out flows; 28 axe audits and
  overflow checks on 12 routes at 320, 390, 768 and 1440px; concurrent
  session refresh and expired-session return to a finding.
- Screenshots: before shots at the starting head and after shots at
  1440, 768, and 390 in `docs/redesign/wave8/screenshots/`, prefixed
  `rework-before-` and `rework-after-`. The film checkpoints are in the
  same folder with the `rework-film-` prefix (desktop 000 to 100, mobile
  000 to 100, reduced 000/050/100); the raw sets live in the workdir
  scratch (`.scratch/film-checks2/` for the full pass,
  `.scratch/film-final/` for the final-build end frames).
- Scrolltide checkpoints: the skill's own `scrollshot.mjs` completed
  the desktop pass (000 to 100) and then died on the mobile pass when
  its headless-shell browser was killed mid-run under SwiftShader
  ReadPixels stalls. The mobile and reduced passes were re-run with the
  project's own browser setup (full Chromium, the WebGL policy flags,
  `--no-sandbox`, profile in the workdir) at the same stops. Every
  checkpoint was looked at: the holds hold, the chapters sync to the
  camera, the route draws to each stop, the stage hands off cleanly to
  "What it checks", and nothing clips or scrolls sideways at 390.
- Three fixes came out of the checkpoint round. First, the end frame had
  the camera too close and the seal hiding the stamp mark it had just
  pressed, so the final camera keyframe pulled back to 4.6. Second, the
  film reached its end state exactly as the stage left, so the trigger
  now ends at "bottom 40%" and the stamped file holds on screen before
  the stage climbs off. Third, the stamp mark sat under the fanned
  pages and the seal still covered it after lifting straight up, so the
  stamp now sits just above the pages and the seal lifts aside to the
  left at the end. The final frames show the seal lifted away and the
  teal stamp mark on the open file, on desktop and on phone.
- Secret scan of the changed files: 0 hits. No new dependencies. The
  About chunk (Three.js plus GSAP) stays lazy at about 622 kB, gzip
  about 172 kB; the main bundle is about 238 kB.

### Files changed (rework)

- `frontend/src/theme/tokens.css` (eyebrow type token)
- `frontend/src/index.css` (case file system: eyebrows, stamp tick,
  spines, morning file, shell, login flip, film styles, teal sliders)
- `frontend/src/components/common/Workspace.tsx` (eyebrow props on
  PageHeader and SectionHeading, teal stamp BrandMark, eyebrow on Sheet)
- `frontend/src/components/dashboard/Dashboard.tsx` (morning file,
  spines, CVSS labels, trend area fill, eyebrows)
- `frontend/src/components/auth/Login.tsx` (flipped layout, redrawn desk
  scene, teal word, form eyebrow)
- `frontend/src/components/vulnerabilities/VulnerabilityDetails.tsx`
  (file-facts drawer, row spines, eyebrows)
- `frontend/src/components/policies/PolicyChecks.tsx` (outcome spines,
  eyebrows)
- `frontend/src/components/scans/ScanList.tsx`,
  `frontend/src/components/analytics/PredictiveAnalytics.tsx`,
  `frontend/src/components/settings/CloudAccounts.tsx`,
  `frontend/src/components/settings/NotificationSettings.tsx`,
  `frontend/src/components/settings/UserManagement.tsx` (eyebrows)
- `frontend/src/components/about/About.tsx` (scroll hint, eyebrows)
- `frontend/src/components/about/ScrollSeal.tsx` (rewritten as the
  scroll film: camera journey, parting blinds, drawn audit trail)
- `docs/redesign/wave8/README.md` (this file, rework record)
- Brand skill (outside the repo): `~/.agents/skills/secureflow-brand/SKILL.md`
- Screenshots (local only, never committed):
  `docs/redesign/wave8/screenshots/rework-before-*` and
  `docs/redesign/wave8/screenshots/rework-after-*`

### Caveats carried (rework)

- The 3 recoloured PNG icons are still not done; they need a real git
  push from Siva's own machine. Snapshot pushes are text-only.
- The About hero field is faint by design at reduced motion (one
  settled frame); it reads as a calm panel, not as a picture.
- The film's mobile stage is 56svh, so on a phone the scene is smaller
  than on desktop; the route and the chapters still read at 390.
