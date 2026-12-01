# SecureFlow wave 5 redesign: the audit office, in daylight, polished

Date: 1 December 2026. Base: remote head `d00894ab` ("Redesign SecureFlow as a daylight audit office") on github.com/sivasaiboggu/secureflow. No pull request: committed directly to main per Siva's standing rule for his own projects.

## Direction

Wave 4 built the daylight audit office. Wave 5 keeps that character and polishes what the audit found, using only the unslop skill (Damir Sokolovsky, CC BY 4.0, https://github.com/heydamir/unslop). Verdict from the audit: light slop, polish mode. No new look, no new features, no section reordering.

- Product: a cloud security console where an auditor reviews what the scans found and records the call on each finding.
- Character: calm, exact, a little warm.
- World: an audit office in daylight, pale stone paper, white case files, one teal stamp, red kept for real danger.
- Moments: the case-file finding drawer with its CVSS meter, and the checks-over-time trend on the overview.
- Signature: the case file, one fact per line; mono readouts only for hashes, IDs and scores.

## Audit summary

Checked every group in unslop `references/signs.md` against 18 BEFORE screenshots (1440 and 390, every main route) and the source. Wave 4 had already cleared the big signs: no gradients, no glows, no emoji, no hype copy, no transition-all, no hover scale, no pulsing motion. What remained was small and specific:

- Type: negative letter spacing tighter than the token guide in five places (h1 -.045em, h2/h3 -.025em, brand -.055em, posture number -.05em, posture totals dd -.04em).
- Spacing: the side rail was 224px against a 240-280 token range; nav group labels sat 4px above their items against an 8px token; skeleton bars were 14px and meter tracks 6px, both off the 4px scale.
- Copy: the sign-in watch line broke "PCI DSS" across two lines; one code comment named the banned unslop-anything clone.
- Details: trend chart axis labels were sans caption while the mono-for-readouts rule says readouts are mono.
- Motion: two easing curves existed (--ease-out and an unused --ease-drawer); the standing rule wants one curve, cubic-bezier(0.22, 1, 0.36, 1).
- Template check: swapping the product name would not fit another product. The case-file drawer, CVSS meter and framework scores belong to this audit tool only.

## What changed per pass

1. Spacing: nav group label margin 4px to 8px; skeleton bar height 14px to 16px; meter track height 6px to 8px. All values now sit on the 4px scale.
2. Color: no change. The wave-4 palette is kept exactly (paper #F5F3EE, panel #FFFFFF, ink #16181B, teal #0E6B5C, danger #B42318, high #B54708, medium #7A5C00, muted #5A635E, hairline #E2DED4, rail #EAE7DD). Contrast re-measured this round, see below.
3. Icons: no change. Lucide at 16/18px, stroke 1.5, text-role colors, one column. No emoji anywhere.
4. Copy: "PCI DSS" in the sign-in watch line now uses a non-breaking space, so the framework name never splits across lines. The stale comment in Dashboard.tsx that named the unslop-anything clone is reworded to a plain note ("Axis ticks for the fixed 0-100 score scale, not data."). No user-facing wording changed otherwise; the backend copy-guard tests were not tripped.
5. Type: h1 tracking -.045em to -.02em; h2/h3 -.025em to 0; brand wordmark -.055em to -.02em; posture number -.05em to -.02em; posture number unit and posture totals figures -.04em to 0. Headings stay at weight 600, body at 400/500, IBM Plex Sans throughout, IBM Plex Mono only for hashes, IDs and readouts.
6. Layout: side rail 224px to 240px, the bottom of the unslop token range (240-280). Content cap 1440px and page padding unchanged. No section moved.
7. Details: trend chart axis labels (scale and dates) now use IBM Plex Mono, matching the mono-for-readouts rule used by the login watch line and policy IDs. The three breakdown cards keep their shared list pattern but already vary in width (1.3fr/1fr/1fr); left as is.
8. Visuals: no generated images, no new slots. The two moments stay in code: the drawer CVSS meter and the overview trend chart. No image prompt was written because nothing needs an image.
9. Motion: one easing curve now, cubic-bezier(0.22, 1, 0.36, 1), applied through --ease-out. The unused --ease-drawer token is removed. Durations unchanged (150ms hover/press, 200ms panels/toasts/status, 300ms meters). The loading rule still loops (scaleX 0 to 1, 800ms linear infinite) because it is a live loading indicator, not decoration; under reduced motion it becomes a static full bar, as before.

## Palette and type (measured)

Palette unchanged from wave 4. Contrast re-measured this round with a node sRGB script (WCAG relative luminance):

| Pair | Ratio |
|---|---|
| Ink on paper | 16.04:1 |
| Ink on white | 17.79:1 |
| Muted on paper | 5.60:1 |
| Muted on white | 6.21:1 |
| Muted on rail | 5.02:1 |
| Muted on hover surface | 5.30:1 |
| Accent on white | 6.41:1 |
| White on accent | 6.41:1 |
| Accent on paper | 5.78:1 |
| Danger on white | 6.57:1 |
| Danger on paper | 5.93:1 |
| High on white | 5.43:1 |
| Medium on white | 6.25:1 |
| Medium on its 10% tint | 5.47:1 |

Every text pair passes WCAG AA 4.5:1.

Type: IBM Plex Sans (400/500/600), IBM Plex Mono for hashes, IDs and readouts only. Title clamp(2.375rem, 1.8rem + 1.8vw, 3.5rem), section clamp(1.125rem, 1rem + .35vw, 1.375rem), body 1rem, caption .8125rem. Tabular numbers on figures.

## Motion timings

One easing curve: cubic-bezier(0.22, 1, 0.36, 1). Hover and press 150ms, menus and sheets 200ms, meter fills 300ms, toasts 200ms in and 150ms out, status crossfade 200ms. No looping motion except the live loading rule. No transition-all, no hover scale, no bouncy springs, no animated layout properties. Reduced motion stays tiered: slides become 150ms opacity fades.

## Tests

Before (1 Dec 2026, base d00894ab): backend 215 passed plus 147 subtests, 1 failed in 19.75s; frontend `tsc` plus `vite build` green, `eslint src --max-warnings 0` green.

After (1 Dec 2026, final): backend 215 passed plus 147 subtests, 1 failed (see below); frontend build and lint green. Visual check (`scripts/visual/check.mjs` against a relative-API build): passed login, dashboard, scan, finding triage, policy evidence, analytics, notification persistence and sign-out flows; passed 28 axe audits and overflow checks on 12 routes at 320, 390, 768 and 1440px; passed concurrent session refresh and expired-session return to a finding; passed the three viewport payload checks at 320, 390 and 1280px.

The single backend failure is the same pre-existing `test_readiness_reports_ready_with_a_working_database` (needs a live Postgres database). It predates wave 4 and is not touched by this round.

## Screenshots

Local only, never pushed: `docs/redesign/wave5/screenshots/`. Before: 18 files (10 desktop at 1440px, 8 mobile at 390px). After: 22 files (10 desktop at 1440px, 8 mobile at 390px, policy checks at both widths, finding detail drawer, scan dialog, plus 2 at 768px: `02-overview-768.png` and `04-findings-768.png`). Every after screenshot was re-captured from the final build. The overview, sign-in, findings, finding drawer, scans and mobile overview were read and checked by eye: no overflow, no clipped text, no misalignment. The "PCI DSS" line now stays whole, the trend labels read in mono, and the rail sits at 240px.

## Files changed

5 paths plus this record: `frontend/src/components/auth/Login.tsx`, `frontend/src/components/dashboard/Dashboard.tsx`, `frontend/src/index.css`, `frontend/src/theme/tokens.css`.

## Notes for the push

- Screenshots are local-only and not in the manifest. `frontend/dist/` and `frontend/dist-visual/` are gitignored build outputs and were removed after the checks.
- The screenshot builds used `VITE_API_URL=/api/v1` (relative) so the fixture server could answer API calls; the committed source is unchanged by that, and the default build still points at 127.0.0.1:8000 for local development.
- The backend pytest run needs `pytest` installed in the throwaway venv; `backend/requirements-lite.txt` does not include it.
- `/tmp` on this VM is a 512M tmpfs and ran out of space during the first venv install; the throwaway venv lives at `~/workspace/work/wave5/.sf-venv` instead.

## Pre-existing items, not touched by this round

- `infrastructure/kubernetes/secrets/secureflow-secrets.yaml` untouched (carries a postgres:postgres dev password already public on main; needs Siva's separate decision).
- The 3 recoloured PNG icons (`frontend/public/icon-192.png`, `icon-512.png`, `secureflow-share.png`) did NOT reach the remote in wave 4 because snapshot pushes are text-only. They still need a real git push from Siva's own machine. They are not in this push manifest.
- `scripts/visual/fixtures.mjs` carries 2 pre-existing fixture placeholders flagged by the secret scan (an example AWS access key placeholder and a synthetic shot token). Untouched by this diff; reported as pre-existing fixtures, 0 real secrets.
- The backend readiness test failure is pre-existing and needs a live Postgres database.
- The exposed Neon password and JWT secret rotation are Siva's step, untouched.

## Unslop checklist

Direction written and followed; spacing on the 4px scale with equal things equal; icons, labels and numbers each in one aligned column; one tinted neutral ramp, three text roles, one accent with contrast; no hue gradients, gradient text, glows, colored shadows or color blobs; no emoji; one icon set at one size and stroke; type chosen for the character, weights 400 to 600, no uppercase tracked labels, no italic, no negative tracking on small text; no exclamation marks, no trailing periods on short strings, no greeting headline, no unverified claims; numbers in one format with tabular figures; nested radii add up; table row states read apart; buttons share the control radius; the first screen is composed as a whole with no dead empty band; no looping or bouncy motion, one easing curve, no animated layout properties; template check passed (the screen fits only this audit tool).

Credit: unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0, https://github.com/heydamir/unslop.
