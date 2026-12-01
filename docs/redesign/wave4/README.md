# SecureFlow wave 4 redesign: the audit office, in daylight

Date: 1 December 2026. Base: remote head `0f74a56d` on github.com/sivasaiboggu/secureflow.
This push carries local commit `d862e99` ("Record the wave 3 verification in the redesign notes")
plus the wave 4 work below. No pull request: committed directly to main per Siva's standing
rule for his own projects.

## Plan

Wave 3 built a dark night-watch console (near-black slate, phosphor green, monospace readouts).
Wave 4 is the opposite: a daylight audit office. Pale stone paper, white panels, dark ink, one
deep teal accent, IBM Plex Sans throughout, light theme only. No purple-blue gradients, no
violet or indigo, no AI-slop colours anywhere. Copy is plain human words; technical terms stay
only where the product genuinely needs them (Terraform plan, CVSS, CVE and framework names,
`CLOUD_CREDENTIALS_KEY`).

Inspiration (per the brief): grafana.com, tailscale.com, linear.app. Design rules from the
workspace playbook and skills-rules.md sections 1 to 17, including the open-source round
recorded in section 17 (124 skills in `~/.agents/skills/`, 78 entries in `sources/`).

## Palette (final, measured)

| Token | Hex | OKLCH | Use |
|---|---|---|---|
| Paper | #F5F3EE | oklch(0.964 0.007 88.643) | Page background |
| Panel | #FFFFFF | oklch(1.000 0.000 0.000) | Cards, tables, sheets |
| Ink | #16181B | oklch(0.199 0.005 248.000) | Headings, body text |
| Accent teal | #0E6B5C | oklch(0.474 0.083 178.102) | Primary actions, links, focus, success |
| Danger | #B42318 | oklch(0.484 0.152 29.000) | Critical findings only |
| High | #B54708 | oklch(0.550 0.133 52.000) | High severity |
| Medium | #7A5C00 | oklch(0.492 0.101 86.389) | Medium severity, warning tone |
| Muted | #5A635E | oklch(0.490 0.014 161.648) | Secondary text |
| Hairline | #E2DED4 | oklch(0.910 0.008 88.000) | Borders, dividers |
| Rail | #EAE7DD | oklch(0.930 0.008 90.000) | Side rail, section heads |
| Hover | #EFEDE6 | oklch(0.950 0.006 90.000) | Row and control hover |
| Control border | #8A938C | oklch(0.650 0.015 165.000) | Input borders |

Contrast, measured with a node sRGB script: ink on paper 16.04:1, ink on white 17.79:1,
muted on paper 5.60:1, muted on white 6.21:1, muted on rail 5.02:1, accent on white 6.41:1,
white on accent 6.41:1, danger on white 6.57:1, high on white 5.43:1, medium on white 6.25:1.
Every pair passes WCAG AA 4.5:1.

Two brief-pinned values were refined by one step after measurement, and the change is recorded
here rather than hidden:

- Muted #5F6B66 became #5A635E. The brief value measured 4.49:1 on the rail (#EAE7DD), one
  point under AA. The new value measures 5.02:1 on rail, 5.60:1 on paper, 6.21:1 on white.
- Medium/warning #856D00 became #7A5C00. The brief value measured 4.40:1 on its own 10 percent
  tint over white (the status badge background), failing the axe audit. The new value measures
  5.44:1 on the same tint, 4.92:1 on its tint over paper, 6.25:1 on white.

## Type and shape

- IBM Plex Sans for prose, labels, numbers, status text, headings (tabular numbers on).
- IBM Plex Mono only for hashes, IDs, code, and readouts (`.mono`, `code`, `pre`, `.policy-id`,
  `.login-watch` stay mono; `.number`, `time`, `.status`, `.posture-number` moved to sans).
- Radius: 6px controls, 12px sheets. The full-height evidence drawer has square corners by
  design, so it can sit flush against the right edge.
- Spacing scale unchanged from wave 3 (4 to 80px).

## theme-factory

theme-factory (Anthropic, section 17) was run against the brief-pinned palette and fonts. Its
closest presets: Botanical Garden (cream #f5f3ed, one digit from the paper #F5F3EE) and Ocean
Depths (teal accent family, #2d8b8b, which is too light for text at about 3.5:1, so the deeper
brief teal #0E6B5C at 6.41:1 was kept). No preset matches the brief, so per the skill a custom
theme was generated: "Audit Office Daylight" (paper #F5F3EE, panel #FFFFFF, ink #16181B, teal
#0E6B5C; headers IBM Plex Sans 600, body IBM Plex Sans 400, data IBM Plex Mono). No palette
or font change resulted; the brief values were validated, apart from the two measured
refinements above.

## Motion

Archetype from motion-design (LottieFiles): Corporate. Durations 150 to 300ms,
cubic-bezier(0.2, 0, 0, 1), 0 to 3 percent overshoot. Enter longer than exit (toast 200ms in,
150ms out). Exits stay ease-out per better-ui and Emil, which win over motion-design's
accelerate-exit rule for this codebase. Only transform, opacity and filter animate; no
`transition: all`; no decorative motion of any kind.

| Screen | Motion added |
|---|---|
| Sign in | None (static page; press feedback on the sign-in button only) |
| Overview | Meter fills 300ms ease-out; live scan rows fade in (opacity plus 4px rise, 200ms); refresh status swaps with a 200ms opacity and blur crossfade |
| Scans | Skeleton table while loading (static stone bars, no movement); new scan rows fade in; dialog sheet slides from the right, 200ms |
| Findings | Skeleton table while loading; finding status badge crossfades on change (opacity plus blur 2px to 0, 200ms); triage and plan notices crossfade the same way instead of appearing instantly; drawer slides from the right, 200ms |
| Finding detail drawer | Slides from the right edge (the trigger side); closes back to the right; status, triage and plan notices crossfade |
| Policy checks | Row expand and collapse, 200ms; no sequenced entrances |
| Analytics | Press feedback on buttons; outcome notices crossfade 200ms |
| Accounts, notifications, users | Press feedback on buttons; saved-preference notice crossfades 200ms |
| Toasts (all screens) | Slide up 200ms in, 150ms out, opacity plus translateY |
| View picker | Instant when opened from the keyboard (Ctrl+K), since it is a 100-plus-times-a-day action; animated only from the button |
| Reduced motion | Motion is tiered, not removed: sheets and toasts become 150ms opacity fades; movement is dropped, opacity is kept |

## New skills used per screen (section 17 round)

| Skill | Where it was used | What it changed |
|---|---|---|
| theme-factory | All screens | Validated the palette and font pairings; produced the custom "Audit Office Daylight" theme; no palette or font change, two measured refinements recorded above |
| motion-design | All screens | Corporate archetype, timing table, enter longer than exit, three-motion-layers rule reviewed and not applied literally (no ambient layer on a security console; the brief bans decorative motion) |
| framer-motion-core | All screens | Motion values as CSS custom property tokens; transform, opacity and filter only |
| framer-motion-variants | Findings, drawer, toasts | Variant state machines mapped to CSS: toast entering, visible, leaving via `@starting-style` plus `data-leaving`; finding status open, in review, fixed, dismissed via keyed remount; drawer closed and open with exit state via `display: allow-discrete` |
| framer-motion-gestures | All screens | whileTap scale 0.97 kept (Emil 0.97 and better-ui 0.96 beat the skill's 0.95 example); whileHover scale rejected (hover is background fill only, per playbook); whileFocus scale rejected (focus must not move); drag and swipe not applicable (no draggable surfaces) |
| framer-motion-layout | Drawer, findings | layoutId shared-element mapped to the drawer sliding from the trigger side; crossfade with layoutId mapped to the status crossfade; AnimatePresence exit states mapped to toast leaving and sheet `display: allow-discrete` |
| framer-motion-scroll | None | useScroll, useTransform, parallax, useInView rejected: the brief bans scroll-driven motion |
| framer-motion-react | Toasts, drawer | AnimatePresence modes reviewed; sync behaviour used; LazyMotion and SSR not applicable |
| accessible-animation | All screens | Motion tiered under reduced motion instead of removed |
| review-animations | All screens | Ten Non-Negotiable Standards audit: justified motion, frequency-appropriate (view picker instant from keyboard), ease-out curves, sub-300ms, origin and physical correctness (drawer from right edge), no scale(0), interruptible transitions, GPU-only properties, reduced-motion tiered, asymmetric enter and exit, Corporate cohesion |
| animation-performance, 60fps-animation | All screens | Transform, opacity and filter only; no `transition: all`; no will-change needed; shadows static, never animated |
| choreograph | Findings, drawer, toasts | One entrance per container; no sequenced entrances on high-frequency UI; exits simultaneous, shorter and simpler; exit matches entry (drawer slides back right on close); direction follows the mental model (new content enters from the right); interruption via interruptible transitions |
| find-animation-opportunities | Findings, view picker | Gate run: view picker rejected for animation as a high-frequency keyboard action; triage and plan feedback notices were a teleporting-state seam and now crossfade; findings-list rows left static as high-frequency filter navigation; press feedback on buttons only, links and rows use hover fill plus focus ring |
| micro-interaction | Toasts, drawer, notices | Pure CSS path with `@starting-style` plus `allow-discrete`, matching the existing implementation; state, not just decoration (feedback notices now crossfade instead of appearing instantly) |
| oklch-skill | Tokens | Values reformatted to 3 decimals; hue-drift note recorded (neutral ramp hues span 88 to 93 degrees at the light end; dark-end hue variance is noise at chroma under 0.02); muted lightness 0.490 now sits under the 0.45 heuristic after the darkening |
| tailwind-v4 | Tokens | `@theme` plus oklch confirmed consistent |
| staggerChildren and sequenced entrances | None | Reviewed and rejected per the brief and playbook ban on sequenced entrances |
| lottie-animation, cinematic-gsap-lenis-motion-system, gsap-* | None | Reviewed; no Lottie, GSAP or scroll-linked motion in this project; the standing rule is to keep the existing stack (CSS transitions plus React state), so no new runtime dependency was added |

## Copy changes

Plain human words everywhere; technical terms kept only where the product needs them.
Login heading "See what needs fixing"; intro "Check your cloud accounts, look over what the
scans found, and save a fix to review."; watch line "7 scanners check your accounts against
CIS, NIST, PCI DSS, HIPAA and GDPR." Dashboard description "What your latest checks found, and
what to fix first."; "Checks over time", "Checks passed", "Scores by framework", "Nothing
critical or high is open", "Values by scan", "Loading the overview...". Scans: "Start a check
on a cloud account and follow it as it runs.", "Finished runs cover the checks this deployment
can run." Findings: "Look over what the scans found, and mark each one as you deal with it.",
"What you decided", "Record your call. Choose Fixed after you check the fix worked.", label
"Finding status", statuses REMEDIATED to "Fixed", "Status saved.", "Already marked fixed",
"Related checks", "No findings yet" body "When a scan finds something, it shows up here.",
table header "Triage" to "Status". Policy checks: "See which checks passed and failed, and
what each one found.", "Open a check to see what it found.", "Account check", "Resource
check", "Whole account". Analytics: "Look over CloudTrail events and metric readings. Scanner
severity uses CVSS rules." (pinned by a backend test, restored verbatim), "Review the sample
event, or paste in one of your own.", "Check eight metric readings for anything out of the
ordinary.", "Check unavailable", "This check is not set up on this deployment yet.",
"Uncalibrated score ... (a rough guide, not a verdict)" (pinned by a backend test),
"Nothing stood out. Check the numbers yourself before you move on.", "Checked with:
{algorithm}". Notifications: "Choose how you want to hear about new findings. Your choices
stay in this browser.", "Where this is saved", "Your choices stay in this browser. Sending
alerts from the server needs server setup." Reference pages: "Notification choices stay in
the browser."; usage page "Finished live scans cover the checks this deployment can run."

Brand assets recoloured to the new palette: `secureflow.svg` (paper tile #f5f3ee, teal #0e6b5c
mark), `icon-192.png`, `icon-512.png`, `secureflow-share.png` regenerated from the SVG,
`secureflow.webmanifest` background and theme colour #f5f3ee, `index.html` theme-color #f5f3ee.
`slate-grain.png` is unused in `src` and was left untouched.

## Detector results

Uizze slop counts, per screen (same on every screen; the system shares one stylesheet):
1 accent hue (teal #0E6B5C; severity red, orange and olive are functional, not accents); 0
corner radii outside the stated scale (6px controls, 12px sheets, 0 for the drawer by design);
0 emoji in nav, buttons or headings; 0 gradients; 0 different labels for the same action; 0
glass effects (no backdrop-filter, no translucency except the dim drawer backdrop); one warm
stone grey family only; 0 purple-blue gradients, 0 violet, 0 indigo.

Impeccable `detect`: source scan of `frontend/src` found 0 findings across 22 files (regex
only; the tool notes parsed-page rules did not run there). Rendered scan of /login, /dashboard
and /vulnerabilities on the fixture server (Playwright Chromium 1255 via a no-sandbox wrapper,
since the tool could not find a browser on its own) returned 3 warnings, all `cream-palette`
on the paper background, and 3 advisories, all low-contrast muted #5F6B66 on rail #EAE7DD at
4.49:1. The advisories were fixed by darkening muted to #5A635E (5.02:1 on rail); a re-run
showed 0 advisories. The 3 cream-palette warnings are waived with reason: the paper #F5F3EE
is brief-pinned and deliberately chosen as pale stone audit paper, not a reflex default; the
accent is deep teal, not terracotta; the type is IBM Plex Sans, not serif display. The brief
wins over the saturated-pattern warning. No P0 or P1 findings anywhere.

Unslop detector: `detect --list-rules` shows exactly 33 rules. `detect frontend/src` found
0 findings in 21 files. Compared against Impeccable before using both on the same screen:
Unslop's static rules and Impeccable's rendered rules agree on the outcome (the only real
issue either found was the muted-on-rail contrast, which Impeccable's rendered scan caught
and which is now fixed); Unslop's static pass adds nothing Impeccable contradicts.

Hallmark `sloplint.mjs frontend/src --tier floor --render --url http://127.0.0.1:8901`: clean,
0 FAIL, 0 REFLEX, 0 WARN across 19 files and 1 URL. The render tier itself did not run: no
puppeteer-core is available in this environment (only playwright-core); the Playwright visual
check below covers the rendered pages instead.

better-interface review, applied in order: accessibility (28 axe audits pass, focus order and
skip link verified by the visual check, focus ring is a 2px teal outline, status changes are
announced by text, not colour alone); layout (single 12-column grid, one rail, one content
column, cards aligned to the 4 to 80px spacing scale, no overflow at 320, 390, 768 or 1440px);
writing (plain human words, one voice, labels match the action, no marketing words); typography
(one family, two weights, mono reserved for IDs and code, tabular numbers on figures); colours
(one accent, severity colours carry text labels, every pair passes 4.5:1, no purple-blue);
UI (one primary action per screen, destructive actions absent, disabled states are visibly
disabled, dialogs trap focus and close with Escape). Rules not applied, with reasons: none of
the better-interface rules were skipped; the only deviations from a skill's suggestion are the
ones recorded under motion-design and framer-motion-gestures above.

review-animations audit (Ten Non-Negotiable Standards): justified motion on every screen;
frequency-appropriate (view picker instant from keyboard, press feedback 150ms); ease-out and
custom curves; sub-300ms everywhere; origin and physical correctness (drawer from the right
edge); no scale(0); interruptible via CSS transitions; GPU-only properties; reduced-motion
tiered; asymmetric enter and exit (toast 200ms in, 150ms out); Corporate cohesion.

## Tests

Before (wave 3 baseline, 1 Dec 2026): backend 215 passed plus 147 subtests, 1 pre-existing
readiness failure needing a live Postgres database; frontend build and lint green.

After (1 Dec 2026, final): backend 215 passed plus 147 subtests, 1 failed, in 130.40s. The
single failure is the same pre-existing `test_readiness_reports_ready_with_a_working_database`
(needs a live Postgres database). Frontend `tsc` plus `vite build` green; `eslint src
--max-warnings 0` green. Visual check (`scripts/visual/check.mjs`, fixture build): exit 0.
Passed 28 axe audits and overflow checks on 12 routes at 320, 390, 768 and 1440px. Passed
concurrent session refresh and expired-session return to a finding. Three viewport payload
checks pass at 320, 390 and 1280px (demo account payload, disabled secrets, labelled scans,
no document overflow).

Two copy edits during this round tripped backend copy-guard tests and were fixed before the
final run: the analytics strings "Scanner severity uses CVSS rules" and "Uncalibrated score"
are pinned by `test_runtime_claims.py` and were restored verbatim; the word "shimmer" in
skeleton comments tripped `test_user_facing_copy.py` and was removed from both comments.
Lesson recorded in the wave 3 notes and repeated here: check backend copy-guard tests before
renaming pinned strings.

## Screenshots

Local only, never pushed: `docs/redesign/wave4/screenshots/`. Before: 18 files (10 desktop
at 1440px plus 8 mobile at 390px). After: 22 files (10 desktop at 1440px, 8 mobile at 390px,
policy checks at both widths, finding detail drawer, scan dialog, plus 2 at 768px:
`02-overview-768.png` and `04-findings-768.png`). Every after screenshot was re-captured
from the final build after the muted and medium token refinements. All ten desktop screens,
the mobile overview and the two 768px views were read and checked by eye: no overflow, no
clipped text, no misalignment.

## Files changed

24 paths plus this record: `.interface-design/system.md`, `frontend/index.html`,
`frontend/public/icon-192.png`, `frontend/public/icon-512.png`,
`frontend/public/secureflow-share.png`, `frontend/public/secureflow.svg`,
`frontend/public/secureflow.webmanifest`, `frontend/src/App.tsx`,
`frontend/src/components/analytics/PredictiveAnalytics.tsx`,
`frontend/src/components/auth/Login.tsx`,
`frontend/src/components/common/ReferencePages.tsx`,
`frontend/src/components/common/Workspace.tsx`,
`frontend/src/components/dashboard/Dashboard.tsx`,
`frontend/src/components/policies/PolicyChecks.tsx`,
`frontend/src/components/scans/ScanList.tsx`,
`frontend/src/components/settings/NotificationSettings.tsx`,
`frontend/src/components/vulnerabilities/VulnerabilityDetails.tsx`,
`frontend/src/index.css`, `frontend/src/main.tsx`, `frontend/src/theme/tokens.css`,
`frontend/src/theme/tokens.json`, `scripts/visual/check.mjs`, `scripts/visual/fixtures.mjs`.

## Pre-existing items, not touched by this round

- `scripts/visual/fixtures.mjs` line 16 carries a pre-existing em-dash in a comment ("(9.8 +
  7.5 + 5.3 + 7.1 + 5.0) / 5 = 6.94 - the mean of the five", with an em-dash before "the
  mean"). It predates wave 4; the wave 4 diff adds 0 em-dashes. Left untouched.
- `infrastructure/kubernetes/secrets/secureflow-secrets.yaml` untouched (carries a
  postgres:postgres dev password already public on main; needs Siva's separate decision).
- The exposed Neon password and JWT secret rotation are Siva's step, untouched.
- The backend readiness test failure is pre-existing and needs a live Postgres database.
