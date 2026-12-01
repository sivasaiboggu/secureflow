# SecureFlow wave 6 polish: the audit figures carry the page, daylight on the totals strip

Date: 1 December 2026. Base: remote head `6b4cb399` ("Polish the daylight audit office: tighter type, wider rail, one easing curve") on github.com/sivasaiboggu/secureflow. No pull request: committed directly to main per Siva's standing rule for his own projects.

## Direction

Wave 5 polished the daylight audit office. Wave 6 keeps that character and deepens it, using only the unslop skill (Damir Sokolovsky, CC BY 4.0, https://github.com/heydamir/unslop). Verdict from the audit: light slop, polish mode. No new look, no new features, no section reordering, no wording changes.

- Product: a cloud security console where an auditor reviews what the scans found and records the call on each finding.
- Character: calm, exact, a little warm.
- World: an audit office in daylight, pale stone paper, white case files, one teal stamp, red kept for real danger. Morning light comes through the blinds and falls across the totals strip.
- Moments: the case-file finding drawer with its CVSS meter, the checks-over-time trend, and the totals strip with daylight on it: a soft wash of light that a pointer can stir, then settles still.
- Signature: the case file, one fact per line; mono readouts only for hashes, IDs and scores; figures set bold and tabular, like a widget card in an audit report.

## Audit summary

Checked every group in unslop `references/signs.md` against the 22 wave-5 AFTER screenshots (1440, 768, 390, every main route) and the source. Wave 5 had already cleared the big signs: no gradients, no glows, no emoji, no hype copy, no transition-all, no hover scale, no pulsing motion. What remained was small and specific:

- Type: the audit figures did not carry the page like a real audit report. Posture totals sat at 30px semibold in 16px padding with a 4px figure-to-label gap, smaller than the 60px pass rate beside them. Priority scores sat at 22px semibold. Findings-table CVSS figures were body size at regular weight. Resource breakdown counts were regular weight while the severity and framework counts beside them were strong. `strong` had no weight rule, so it rendered at the browser default 700, past the 600 token cap.
- Spacing: rail 240px, inside the 240-280 token range. Posture totals cells used 16px padding and a 4px gap; the card language wants generous white space. All other values sat on the 4px scale.
- Copy: no exclamation marks, no hype words, no greeting headline, no unverified claims, no trailing periods on short strings. No finding, no wording changed.
- Components: status pills are quiet 10% tints, stat figures are numbers only, one main trend chart with muted grid and one accent line. The findings table already reads like findings. One layout nit: the analytics metric card ends well above its taller log-review neighbour, leaving dead white space inside the card. Content-driven and left as is; no invented content fills it.
- Motion: exactly one easing curve in the codebase, cubic-bezier(0.22, 1, 0.36, 1). Two bare `ease-out` keywords remained in the reduced-motion tier (toast and sheet fades). The loading rule still loops because it is a live loading indicator, kept with the wave-4/5 reason.
- Visuals: no generated images, moments in code (drawer CVSS meter, trend chart). The overview hero (page header plus totals strip) had no daylight in it yet: the strip was a flat rail-colored band, so the light felt assumed rather than seen.
- Footer: the only footer surface is the sign-in page footer with two quiet links. No landing surface exists, and antique sepia does not fit an audit office, so no footer treatment.
- PinUI arch: does not fit, per the brief. A storybook cottage has nothing to do with an audit office. Not built.
- Template check: swapping the product name would not fit another product. The case-file drawer, CVSS meter and framework scores belong to this audit tool only.

## What changed per pass

1. Spacing: posture totals cells go from 16px padding and a 4px figure-to-label gap to 20px vertical, 24px horizontal padding and an 8px gap. Priority rows grow with their larger scores and stay equal to each other. All values stay on the 4px scale.
2. Color: no palette change. The totals strip gets a daylight wash, a tone shift inside the one stone neutral (pale #F3F0E8 where the light lands, rail #EAE7DD where it rests, #E4E0D3 at the far end), which unslop allows for a small tone shift inside one neutral. Red stays only on the critical figure.
3. Icons: no change. Lucide at 16/18px, stroke 1.5, text-role colors, one column. No emoji anywhere.
4. Copy: no change. No user-facing wording changed; the backend copy-guard tests were not tripped.
5. Type: posture totals figures 30px to 32px (`--type-total` 1.875rem to 2rem, the top of the token card-figure range). Priority scores 22px to 28px (new `--type-score` 1.75rem, line-height 1.05). Findings-table CVSS figures now semibold, so the score reads as a figure, not body text. Resource breakdown counts are now strong, matching the severity and framework counts beside them. A base `strong` rule caps all strong text at weight 600, inside the token guide; it previously rendered at the browser default 700. IBM Plex Sans throughout, IBM Plex Mono only for hashes, IDs and readouts. All figures stay tabular.
6. Layout: no change. Rail stays 240px, content cap 1440px, page padding unchanged. No section moved.
7. Details: the three breakdown counts now share one weight and one format. The trend axis labels stay mono from wave 5. Nested radii unchanged.
8. Visuals: shader-inspired daylight on the overview hero surface, drawn in code. The totals strip keeps its static wash, and a soft band of light follows the pointer across the strip (a small `pointermove` handler in Dashboard.tsx sets `--light-x` on the strip; the band is a linear tone shift that glides on `transform`). The strip is `position: relative` with `overflow: hidden` so the light stays inside its rounded corners. The project's own playbook guard bans radial glows outright, so the light is a linear band, not a radial glow. No generated images, no new slots, no image prompt written because nothing needs an image.
9. Motion: the pointer light glides on a 300ms `transform` transition (`--motion-daylight`) under the one easing curve, cubic-bezier(0.22, 1, 0.36, 1), and settles back to rest (50%) when the pointer leaves. It never loops. The two bare `ease-out` keywords in the reduced-motion tier are now the same curve token, so exactly one curve exists anywhere in the codebase. Under reduced motion the moving band is removed and the static wash stays. Durations otherwise unchanged (150ms hover/press, 200ms panels/toasts/status, 300ms meters).

## Easing curve check

Checked cubic-bezier(0.22, 1, 0.36, 1) against cubic-bezier.com and the easing references (easings.net family via search): it is the standard easeOutQuint, fast start with a soft landing, described across the references as the sweet spot for entrances. The animejs easing editor uses the same ease-out family. No refinement: the curve stays exactly as it was, and it is now the only curve in the codebase (one `cubic-bezier` occurrence, in tokens.css).

## Palette and type (measured)

Palette unchanged from wave 4 and 5. Contrast re-measured this round with a node sRGB script (WCAG relative luminance), including the two new wash endpoints:

| Pair | Ratio |
|---|---|
| Ink on paper | 16.04:1 |
| Ink on white | 17.79:1 |
| Ink on wash light (#F3F0E8) | 15.62:1 |
| Ink on wash dark (#E4E0D3) | 13.47:1 |
| Muted on paper | 5.60:1 |
| Muted on white | 6.21:1 |
| Muted on rail | 5.02:1 |
| Muted on wash light | 5.45:1 |
| Muted on wash dark | 4.70:1 |
| Accent on white | 6.41:1 |
| White on accent | 6.41:1 |
| Accent on paper | 5.78:1 |
| Danger on white | 6.57:1 |
| Danger on paper | 5.93:1 |
| Danger on wash light | 5.77:1 |
| Danger on wash dark | 4.98:1 |
| High on white | 5.43:1 |
| Medium on white | 6.25:1 |

Every text pair passes WCAG AA 4.5:1. The tightest new pair is muted text on the dark end of the wash at 4.70:1.

Type: IBM Plex Sans (400/500/600), IBM Plex Mono for hashes, IDs and readouts only. Title clamp(2.375rem, 1.8rem + 1.8vw, 3.5rem), section clamp(1.125rem, 1rem + .35vw, 1.375rem), body 1rem, caption .8125rem, totals figures 2rem, priority scores 1.75rem. Tabular numbers on figures.

## Motion timings

One easing curve: cubic-bezier(0.22, 1, 0.36, 1). Hover and press 150ms, menus and sheets 200ms, meter fills 300ms, daylight glide 300ms, toasts 200ms in and 150ms out, status crossfade 200ms. No looping motion except the live loading rule. No transition-all, no hover scale, no bouncy springs, no animated layout properties. Reduced motion stays tiered: slides become 150ms opacity fades, and the moving daylight band is removed while the static wash stays.

## Tests

Before (1 Dec 2026, base 6b4cb399): backend 215 passed plus 147 subtests, 1 failed in 130.10s; frontend `tsc` plus `vite build` green, `eslint src --max-warnings 0` green.

After (1 Dec 2026, final): backend 215 passed plus 147 subtests, 1 failed (see below); frontend build and lint green. Visual check (`scripts/visual/check.mjs` against a relative-API build): passed login, dashboard, scan, finding triage, policy evidence, analytics, notification persistence and sign-out flows; passed 28 axe audits and overflow checks on 12 routes at 320, 390, 768 and 1440px; passed concurrent session refresh and expired-session return to a finding; passed the three viewport payload checks at 320, 390 and 1280px.

The single backend failure is the same pre-existing `test_readiness_reports_ready_with_a_working_database` (needs a live Postgres database). It predates wave 4 and is not touched by this round. No backend file changed in this diff.

The pointer light was verified live with a non-reduced-motion render: at rest the strip reads `--light-x: 50%`; with the pointer at 85% across the strip it reads `85%`, and the band is visible over the strip in the render.

## Screenshots

Local only, never pushed: `docs/redesign/wave6/screenshots/`. 22 files, the same routes and widths as the wave-5 after set (10 desktop at 1440px, 8 mobile at 390px, policy checks at both widths, finding detail drawer, scan dialog, plus 2 at 768px: `02-overview-768.png` and `04-findings-768.png`). Every screenshot was re-captured from the final build. The overview, findings, finding drawer, mobile overview and daylight close-up were read and checked by eye: no overflow, no clipped text, no misalignment. The totals figures read at 32px with more air around them, the priority scores read at 28px, the CVSS column reads semibold, and the wash is visible across the strip. The moving band does not show in the reduced-motion captures by design; it was verified live instead.

## Files changed

4 paths plus this record: `frontend/src/components/dashboard/Dashboard.tsx`, `frontend/src/index.css`, `frontend/src/theme/tokens.css`, `frontend/src/theme/tokens.json`.

## Notes for the push

- Screenshots are local-only and not in the manifest. `frontend/dist/` and `frontend/dist-visual/` are build outputs and were removed after the checks.
- The screenshot builds used `VITE_API_URL=/api/v1` (relative) so the fixture server could answer API calls; the committed source is unchanged by that, and the default build still points at 127.0.0.1:8000 for local development.
- The backend pytest run needs `pytest` installed in the throwaway venv; `backend/requirements-lite.txt` does not include it. The wave-5 venv at `~/workspace/work/wave5/.sf-venv` was reused.
- The 768px shots are not produced by `scripts/visual/capture.mjs`; they were taken with a throwaway script in the same style and deleted after use.

## Pre-existing items, not touched by this round

- `infrastructure/kubernetes/secrets/secureflow-secrets.yaml` untouched (carries a postgres:postgres dev password already public on main; needs Siva's separate decision).
- The 3 recoloured PNG icons (`frontend/public/icon-192.png`, `icon-512.png`, `secureflow-share.png`) did NOT reach the remote in wave 4 because snapshot pushes are text-only. They still need a real git push from Siva's own machine. They are not in this push manifest.
- `scripts/visual/fixtures.mjs` carries 2 pre-existing fixture placeholders flagged by the secret scan (an example AWS access key placeholder and a synthetic shot token). Untouched by this diff; reported as pre-existing fixtures, 0 real secrets.
- The backend readiness test failure is pre-existing and needs a live Postgres database.
- The exposed Neon password and JWT secret rotation are Siva's step, untouched.

## Unslop checklist

Direction written and followed; spacing on the 4px scale with equal things equal; icons, labels and numbers each in one aligned column; one tinted neutral ramp, three text roles, one accent with contrast; no hue gradients, gradient text, glows, colored shadows or color blobs (the strip wash is a tone shift inside one neutral); no emoji; one icon set at one size and stroke; type chosen for the character, weights 400 to 600, no uppercase tracked labels, no italic, no negative tracking on small text; no exclamation marks, no trailing periods on short strings, no greeting headline, no unverified claims; numbers in one format with tabular figures; nested radii add up; table row states read apart; buttons share the control radius; the first screen is composed as a whole with no dead empty band; no looping or bouncy motion, one easing curve, no animated layout properties; template check passed (the screen fits only this audit tool).

Credit: unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0, https://github.com/heydamir/unslop.
