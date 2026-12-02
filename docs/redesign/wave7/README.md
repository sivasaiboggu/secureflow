# SecureFlow wave 7: the audit office in daylight, Signature Studio

Date: 2 December 2026. Base: local commit `c1fb9a5` ("Make the audit figures carry the page and put daylight on the totals strip"), remote wave-6 head `c814654e` on github.com/sivasaiboggu/secureflow. No pull request: committed directly to main per Siva's standing rule for his own projects. Nothing pushed by this worker; the coordinator pushes.

## Signature Idea

This product feels like an audit office in daylight with case files open on the desk, so everything looks and moves like pale stone paper, white files and one teal stamp, with figures that carry the page.

## Direction

Wave 6 deepened the daylight audit office. Wave 7 gives it a Signature Studio identity of its own, using only the signature-studio skill (Steps 1 to 10 in order), with unslop as the final cleanup pass after the self-tests. The Look Sheet is `look-sheet.md` at the workdir root; it was written before the edits and the edits follow it.

- Product: a cloud security console where an auditor reviews what the scans found and records the call on each finding.
- Character: calm, exact, a little warm.
- World: an audit office in daylight, pale stone paper, white case files, a window with blinds, one teal stamp.
- Moments: the daylight band on the overview totals strip (the Signature Moment), the desk scene on sign-in, the teal Fixed stamp in the finding drawer.
- Signature: the case file, one fact per line; mono readouts only for hashes, IDs and scores; figures set bold and tabular, like a widget card in an audit report.

## What changed

1. Sign-in: the ShieldCheck icon is replaced by a desk scene drawn in code, a window with blinds, daylight falling across the desk, an open case file with a teal stamp, and a stack of closed files. The light in the scene settles once when the page opens (700ms, the one curve). No image, no new copy. Headline, support line, form and footer links unchanged.
2. Finding drawer: when a finding is marked Fixed, a teal stamp reading "Fixed" lands under the status pills, set at a slight angle with a double rule, like a rubber stamp on the case file. It lands once when the drawer shows it (280ms, the one curve) and never loops. The status pill, the form and every other drawer section are unchanged.
3. Movement personality: Heavy and weighty, the Look Sheet's choice. The one easing curve changes from the wave-6 easeOutQuint, cubic-bezier(0.22, 1, 0.36, 1), to easeOutCubic, cubic-bezier(0.215, 0.61, 0.355, 1). It starts slow, like a heavy file being set down, and lands firm. Durations lengthen to match: sheets 200ms to 280ms, meters 300ms to 400ms, daylight glide 300ms to 450ms, toasts and rows 200ms to 250ms, status 200ms to 250ms, plus a new 700ms settle for the desk light. Hover and press stay quick at 150ms so controls feel responsive.
4. Daylight band: the band on the overview totals strip widens a little (from 32/68 to 26/74) so the light reads more clearly across the strip. It is still a linear tone shift inside the one stone neutral, not a glow, and it still follows the pointer and glides back to rest.
5. Copy: no user-facing wording changed anywhere. The backend copy-guard tests were not tripped.
6. Tokens: `tokens.json` motion values updated to match `tokens.css`, including the new `settle` value.

## Easing curve check

cubic-bezier(0.215, 0.61, 0.355, 1) is the standard easeOutCubic from the easings.net family: slow start, firm landing, no overshoot. It is now the only curve in the codebase (one `cubic-bezier` occurrence, in tokens.css). No bare `ease-out` keywords remain. The wave-6 curve was easeOutQuint, fast start with a soft landing; the new curve is slower to start, which fits a heavy file being set down rather than a quick entrance.

## Palette and type (measured)

Palette unchanged from waves 4, 5 and 6. Contrast re-checked against the same values:

| Pair | Ratio |
|---|---|
| Ink on paper | 16.04:1 |
| Ink on white | 17.79:1 |
| Ink on wash light (#F3F0E8) | 15.62:1 |
| Ink on wash dark (#E4E0D3) | 13.47:1 |
| Muted on paper | 5.60:1 |
| Muted on white | 6.21:1 |
| Muted on rail | 5.02:1 |
| Accent on white | 6.41:1 |
| White on accent | 6.41:1 |
| Accent on paper | 5.78:1 |
| Danger on white | 6.57:1 |
| Danger on paper | 5.93:1 |
| High on white | 5.43:1 |
| Medium on white | 6.25:1 |

Every text pair passes WCAG AA 4.5:1. The new desk scene uses only Look Sheet colors: surface white, line, neutral-600 for the slats, white light at 0.5 and 0.3 opacity, wash dark #E4E0D3 for the desk, teal for the stamp.

Type: IBM Plex Sans (400/500/600), IBM Plex Mono for hashes, IDs and readouts only. Title clamp(2.375rem, 1.8rem + 1.8vw, 3.5rem), section clamp(1.125rem, 1rem + .35vw, 1.375rem), body 1rem, caption .8125rem, totals figures 2rem, priority scores 1.75rem. Tabular numbers on figures.

## Motion timings

One easing curve: cubic-bezier(0.215, 0.61, 0.355, 1). Hover and press 150ms, sheets 280ms, meter fills 400ms, daylight glide 450ms, desk light settle 700ms, toasts 250ms in and 150ms out, status crossfade 250ms, rows 250ms. No looping motion except the live loading rule. No transition-all, no hover scale, no bouncy springs, no staggered entrances, no animated layout properties. Reduced motion stays tiered: slides become 150ms opacity fades, the moving daylight band is removed while the static wash stays, and the desk light and the stamp sit at rest with no motion.

## Tests

Before (2 Dec 2026, base c1fb9a5): backend 215 passed plus 147 subtests, 1 failed; frontend `tsc` plus `vite build` green, `eslint src --max-warnings 0` green.

After (2 Dec 2026, final): backend 215 passed plus 147 subtests, 1 failed (see below); frontend `tsc`, `vite build` and `eslint src --max-warnings 0` green. Visual check (`scripts/visual/check.mjs` against a relative-API build): passed login, dashboard, scan, finding triage, policy evidence, analytics, notification persistence and sign-out flows; passed 28 axe audits and overflow checks on 12 routes at 320, 390, 768 and 1440px; passed concurrent session refresh and expired-session return to a finding; passed the three viewport payload checks at 320, 390 and 1280px.

The single backend failure is the same pre-existing `test_readiness_reports_ready_with_a_working_database` (needs a live Postgres database). It predates wave 4 and is not touched by this round. No backend file changed in this diff.

The pointer light was verified live with a non-reduced-motion render: at rest the strip reads its 50% default; with the pointer at 85% across the strip it reads `85%`, and after the pointer leaves it glides back to `50%`.

The Fixed stamp was verified live: opening a finding, choosing Fixed and saving shows the teal stamp under the status pills with "Status saved." beside the form.

## Step 9 self-tests

1. Cover test: hide the logo and the name. The sign-in page still reads as an audit office (window with blinds, desk, case files, teal stamp) and the overview still reads as an audit report (figures, priority findings, CVSS scores). Pass.
2. Swap test: the desk scene, the case-file drawer, the CVSS meter and the framework scores belong to this audit tool only. Pass.
3. Squint test: one clear thing per screen, the sign-in headline and form, the overview totals strip and priority findings, the drawer title and meter. Pass.
4. Five-second test: a stranger sees "See what needs fixing" with a sign-in form, and "Cloud posture" with the figures and what to fix first. Pass.
5. Memory test: the daylight band on the totals strip, the desk scene on sign-in, the Fixed stamp in the drawer. Pass.
6. Neighbor test: checked against the ledger. Teal is shared only with voice-receptionist-ai, which differs on movement, fonts, corners and hero. Heavy and weighty movement, IBM Plex Sans, 6px/12px corners and the daylight-band hero are unique to this project. Pass.
7. Honesty test: no invented numbers, quotes, logos or reviews. Every figure is fixture or real data. Pass.

Scores out of 10: Idea 9, Hero 8, Look 9, Movement 9, Words 9, Ease of use 9, Phone feel 9. Nothing below 8. The Hero scores 8 rather than higher because the desk light is deliberately faint, daylight rather than a spotlight; it is the supporting moment, not the Signature Moment, so it stays subtle.

## Screenshots

Local only, never pushed: `docs/redesign/wave7/screenshots/`. 22 files, the same routes and widths as the wave-6 after set (10 desktop at 1440px, 8 mobile at 390px, policy checks at both widths, finding detail drawer, scan dialog, plus 2 at 768px: `02-overview-768.png` and `04-findings-768.png`). Every screenshot was re-captured from the final build. The sign-in page, overview, finding drawer, mobile overview and mobile sign-in were read and checked by eye: no overflow, no clipped text, no misalignment. The desk scene reads on desktop and mobile, the totals figures read at 32px with air around them, the priority scores read at 28px, and the wash is visible across the strip. The moving band and the settling light do not show in the reduced-motion captures by design; both were verified live instead. The Fixed stamp does not appear in the standard finding-detail shot because that fixture finding is Open; it was verified live in a separate throwaway render and reads as a tilted teal stamp under the status pills.

## Files changed

7 paths: `frontend/src/components/auth/Login.tsx`, `frontend/src/components/vulnerabilities/VulnerabilityDetails.tsx`, `frontend/src/index.css`, `frontend/src/theme/tokens.css`, `frontend/src/theme/tokens.json`, `look-sheet.md`, `docs/redesign/wave7/README.md`.

## Notes for the push

- Screenshots are local-only and not in the manifest. `frontend/dist/` and `frontend/dist-visual/` are build outputs and not in the manifest.
- The screenshot builds used `VITE_API_URL=/api/v1` (relative) so the fixture server could answer API calls; the committed source is unchanged by that, and the default build still points at 127.0.0.1:8000 for local development.
- The backend pytest run needs `pytest` installed in the throwaway venv; `backend/requirements-lite.txt` does not include it. The wave-5 venv at `~/workspace/work/wave5/.sf-venv` was reused.
- The 768px shots are not produced by `scripts/visual/capture.mjs`; they were taken with a throwaway script in the same style and deleted after use.
- The stamp verification render and the pointer-light check used throwaway scripts in `/tmp`; they are not part of the repo.

## Pre-existing items, not touched by this round

- `infrastructure/kubernetes/secrets/secureflow-secrets.yaml` untouched (carries a postgres:postgres dev password already public on main; needs Siva's separate decision).
- The 3 recoloured PNG icons (`frontend/public/icon-192.png`, `icon-512.png`, `secureflow-share.png`) did NOT reach the remote in wave 4 because snapshot pushes are text-only. They still need a real git push from Siva's own machine. They are not in this push manifest.
- `scripts/visual/fixtures.mjs` carries 2 pre-existing fixture placeholders flagged by the secret scan (an example AWS access key placeholder and a synthetic shot token). Untouched by this diff; reported as pre-existing fixtures, 0 real secrets.
- The backend readiness test failure is pre-existing and needs a live Postgres database.
- The exposed Neon password and JWT secret rotation are Siva's step, untouched.

## Unslop checklist

Direction written and followed; spacing on the 4px scale with equal things equal; icons, labels and numbers each in one aligned column; one tinted neutral ramp, three text roles, one accent with contrast; no hue gradients, gradient text, glows, colored shadows or color blobs (the strip wash and the daylight band are tone shifts inside one neutral); no emoji; one icon set at one size and stroke; type chosen for the character, weights 400 to 600, no uppercase tracked labels, no italic, no negative tracking on small text; no exclamation marks, no trailing periods on short strings, no greeting headline, no unverified claims; numbers in one format with tabular figures; nested radii add up; table row states read apart; buttons share the control radius; the first screen is composed as a whole with no dead empty band; no looping or bouncy motion, one easing curve, no animated layout properties; template check passed (the screen fits only this audit tool).

The unslop audit of the wave-7 diff itself found no new slop signs: no emoji, no hype words, no exclamation marks in copy, no transition-all, no hover scale, no pulsing motion, no 700-plus weights, no new gradients beyond the two tone shifts inside the one stone neutral. Nothing in the diff needed changing in the cleanup pass, so no edit was made there. The Signature Idea is unchanged.

Credit: unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0, https://github.com/heydamir/unslop.

## Handover

SecureFlow feels like an audit office in daylight with case files open on the desk, so everything looks and moves like pale stone paper, white files and one teal stamp. It is the only one of your projects that moves heavy and weighty, like setting a file down. The moment to look for is the band of daylight that follows your pointer across the figures on the overview page and glides back to rest. Sign-in now shows the office itself, a window with blinds and a stamped case file, and a fixed finding gets a teal stamp in its drawer. One thing to check: the three recoloured app icons still need a real git push from your own machine.
