# Incident register redesign

## Baseline

GitHub main was `abb13c146f4cf298176b794142152f3c1a0c4f28`. The work used a clean clone. PR #4 at `ccc08c1` listed 19 backend paths. No file in this change overlaps that list.

| Route | Screen and baseline states |
| --- | --- |
| `/` | Redirects to the dashboard or sign-in based on the session. |
| `/login` | Sign-in. Initial form, pending submit, validation/API error, resubmit and expired-session notice. |
| `/dashboard` | Cloud posture. Loading, full fetch failure, stale snapshot and refresh, plus empty or unavailable sections. |
| `/vulnerabilities` | Findings. Loading, empty results, filtered empty, error, retry and pagination. |
| `/vulnerabilities?finding=…` | Evidence and triage drawer. Loading, missing or failed fetch, retry, save feedback and conflict recovery. |
| `/policies` | Policy checks. Loading results, empty, error and retry. The scan selector had an error and retry but no pending state. |
| `/scans` | History and start-scan dialog. Loading, empty, error, retry, stale history and submission feedback. |
| `/settings/accounts` | Saved accounts and registration. Loading, empty, error, retry and submission feedback. |
| `/analytics` | Log and metric review. Initial forms, pending, error, resubmit, results and detector unavailable. |
| `/settings/notifications` | Local preferences. Initial and saved states and a browser storage error. |
| `/settings/users` | Directory. Loading, empty, error and retry. |
| `/privacy`, `/usage` | Static reference screens. |
| `*` | Page not found and a return link. |

The route boundary handled lazy loading and render failures. Main had one auth screen and a dashboard readiness summary. It had no standalone forecast or readiness view. The original CSS and JSON tokens paired sRGB with OKLCH. They included a 12-step slate ramp, light and dark variants, a blue action accent, semantic severity colors, a 4px spacing grid, 6px controls and 12px sheets. The interface used system UI for text and JetBrains Mono for data.

## Direction and references

Selected Mobbin and Page Flows. Page Flows desktop references were unavailable from this environment. The usable references came from Mobbin.

- Better Stack incident dashboard. Keep the search field and the incident list together. [Reference](https://mobbin.com/explore/screens/1e6425c6-9e2f-43b7-a041-cc6ac778be50)
- Stripe dashboard shell. Use a persistent navigation edge. [Reference](https://mobbin.com/explore/screens/37e72894-2a2b-47f3-b85c-4c29270716a6)
- Stripe dashboard table. Align numeric cells and hold column positions. [Reference](https://mobbin.com/explore/screens/2d08fd60-5e64-40de-8228-60ddd35342a6)
- Stripe permission error. Keep recovery near the affected surface. [Reference](https://mobbin.com/explore/screens/832c87e4-44c3-4b4d-b028-04ba7f32ce9f)
- Stripe sign-in. Put the form and its primary action in one compact column. [Reference](https://mobbin.com/explore/screens/f35ac0f9-dcb8-4060-b2fb-54f48f15740f)
- Linear project dashboard. Give active work more room than secondary panels. [Reference](https://mobbin.com/explore/screens/f3f67643-02a7-49c9-a337-66eaf46c896b)
- Linear command list. Keep the view picker short and keyboard-driven. [Reference](https://mobbin.com/explore/screens/6f97cc9a-49ce-44ee-9a99-0a2a86ea97b5)

The first plan led with the compliance trend. The implementation moves priority findings forward and gives their full register the strongest surface emphasis. The design system records foundation colors, Barlow roles, spacing and per-screen overrides in [.interface-design/system.md](../.interface-design/system.md).

## Review and fixes

The manual Better Interface pass used upstream `672ae44` and its accessibility, layout, writing, typography, colors, UI and motion references. Findings are ordered by impact.

| Rank | Evidence and correction |
| --- | --- |
| High | The rail initially put utilities below navigation while keyboard order reached utilities first. Utilities now follow the brand in both orders. Sign-in errors also describe the affected controls. |
| Medium | Retry used multiple labels for data recovery, and scans retained the error during an explicit retry. Use “Retry” for fetch failures and show pending states when the UI has no data. Policy filters now announce scan-list loading. |
| Medium | The findings header paired a thick accent edge with rounded corners. Impeccable flagged this in the first build. The solid register header cleared the finding. |
| Low | The shared status glyph repeated the text. Removed the glyph, kept the text and preserved the semantic color. |

The screen critique checked task order and surface hierarchy. Dashboard puts priority findings ahead of the compliance trend. The findings table keeps the searchable subject and severity columns together on narrow screens. The drawer retains evidence, triage and plan controls in reading order. Policy evidence expands under its own result. Scan history remains visible behind the account picker. Cloud accounts put the inventory before registration. Sign-in moves supporting context aside on desktop and gives the form the full phone width. Analytics, notification preferences, the directory, static reference views and the 404 use the shared shell and hierarchy.

The technical audit exercised both themes with axe, keyboard and focus behavior where covered by the browser suite, and responsive layouts in Chromium. It did not include a physical phone, a screen reader session or 200% zoom.

## Uizze count

One cool graphite family, one action accent, Lucide, and corner radii of 0, 6 and 12px. The table shows the worst count observed across 1440, 768 and 390px. The automated count excludes user-agent checkbox and radio geometry. Labels received a source and interaction review. Opening the scan form and submitting it are distinct actions.

| Screen | Accent hues | Off-scale corners | Emoji | Gradients | Action label conflicts | Glass |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Cloud posture | 1 | 0 | 0 | 0 | 0 | 0 |
| Findings | 1 | 0 | 0 | 0 | 0 | 0 |
| Finding and triage drawer | 1 | 0 | 0 | 0 | 0 | 0 |
| Policy checks | 1 | 0 | 0 | 0 | 0 | 0 |
| Scans | 1 | 0 | 0 | 0 | 0 | 0 |
| Start a scan | 1 | 0 | 0 | 0 | 0 | 0 |
| Cloud accounts | 1 | 0 | 0 | 0 | 0 | 0 |
| Sign-in | 1 | 0 | 0 | 0 | 0 | 0 |
| Log and metric review | 1 | 0 | 0 | 0 | 0 | 0 |
| Notifications | 1 | 0 | 0 | 0 | 0 | 0 |
| User directory | 1 | 0 | 0 | 0 | 0 | 0 |
| Data and privacy | 1 | 0 | 0 | 0 | 0 | 0 |
| Usage scope | 1 | 0 | 0 | 0 | 0 | 0 |
| Page not found | 1 | 0 | 0 | 0 | 0 | 0 |

## Verification

The Chromium capture used the repository’s seeded browser fixture. It saved 140 before and after PNGs for 14 views at 1440, 1024, 768, 390 and 375px. These images show fixture data, not a production account. Full captures, scripts and the count log are together in the local review bundle.

| Command | Result |
| --- | --- |
| `git ls-remote origin refs/heads/main refs/pull/4/head` | Confirmed the starting main and PR #4 head. The GitHub connector supplied the 19 changed paths. |
| `npm ci --cache /workspace/work/npm-cache` | Passed on the baseline and working checkout. The first attempt with the default home cache failed because the runtime could not create it. |
| `npm uninstall @fontsource-variable/jetbrains-mono --cache /workspace/work/npm-cache` and `npm install --save-exact @fontsource/barlow --cache /workspace/work/npm-cache` | Replaced the font dependency. |
| `VITE_API_URL=/api/v1 npm run build` | Passed on both revisions. |
| `npm run lint` | Passed. |
| `npm test` | Passed 40 axe audits, overflow checks on 12 routes at 320, 390, 768 and 1440px, end-to-end flows and demo-account checks. An initial run against an unconfigured API build timed out. The CI-style build resolved it. |
| `DATABASE_URL=sqlite:////tmp/secureflow-ui-ci.sqlite PYTHONDONTWRITEBYTECODE=1 /workspace/secureflow/backend/.venv/bin/python -m pytest tests -q` | 196 passed, 151 subtests passed, two dependency deprecation warnings. |
| `node /workspace/work/capture-secureflow.mjs` | 140 PNGs. |
| `node /workspace/work/check-secureflow-states.mjs` | Passed loading, empty, error and retry checks on the affected data views and submission recovery on sign-in. |
| `node /workspace/work/count-secureflow-slop.mjs > /workspace/work/secureflow-report/uizze-count.ndjson` | 42 view-width records. No document overflow in those records. |
| `DO_NOT_TRACK=1 npm_config_cache=/workspace/work/npm-cache npx --yes --offline impeccable detect frontend/dist --json` | Returned `[]` after the findings-header fix. |
| `DO_NOT_TRACK=1 npm_config_cache=/workspace/work/npm-cache npx --yes ui-skills get baseline-ui` | The registry request failed. |
| `git diff --check` | Passed. |

The readiness test returned 503 on clean main when run without a database URL. The same test passed with the SQLite configuration modeled on CI. This change leaves the readiness probe and test intact.

## Skill coverage and exceptions

- Hallmark Floor. CSS colors and type use tokens, with the existing HTML theme-color metadata and static brand assets outside the stylesheet. The document uses horizontal clipping. Headings wrap and balance. Focus is instant. Motion changes only transform and respects reduced motion. The React app requires JavaScript. The existing no-script message explains that dependency.
- Anthropic, boraoztunc and Taste. The design uses the findings register as its distinguishing surface, one family, a restrained palette and responsive spacing. The plan changed before implementation. Product tables and evidence retain their real copy and may exceed 80 words or run below the fold. No image, marketing hero or photography was added to this product interface.
- Better Interface and Vercel. The review covered native controls, labels and autocomplete, visible focus, modal Escape and restoration, responsive order, numeric alignment, URL-backed filters, recovery copy, token roles, touch target sizing and reduced motion. Existing compact inline links and native controls retain their semantics. No new composite widget required roving focus. Exact concentric radii yield to the fixed 0, 6 and 12px scale on the padded sign-in panel.
- Emil Kowalski and Better Motion. Retained the project’s existing 0.97 pointer press at 150ms. Focus, search, navigation and disclosure stay immediate. There is no icon transition, drawer entrance, stagger, parallax, blur or scroll reveal.
- UI UX Pro Max and Interface Design. The project system records Master and Overrides. Manual design review and the count covered all rendered views. The named design-review, design-deslop and UI UX Pro Max scripts were unavailable in the missing local skill bundle.
- Impeccable. Used original upstream `89dd7ea` for the built-output detector. Critique and audit were manual, using the upstream criteria and browser evidence. This does not represent the independent dual-agent critique workflow. Applied polish after the ranked review. The built-output detector had no remaining findings.
- UI Skills. Fetched the upstream registry source at `995847c`. The registry could not return the requested Baseline UI skill, so this report does not claim that skill’s review.
- Uizze and Hallmark tooling. The local skill bundle and `sloplint.mjs` were unavailable. The browser count and visual review ran independently of that script and do not certify its FAIL or REFLEX checks.
- Unslop Anything was unavailable. The requested file check failed. No clone or detector ran. Impeccable and the Uizze count ran.
- ThinkUI, Stitch and Scroll-world stayed out of the workflow. Diagram, clone and slide skills had no applicable deliverable. The existing compliance chart stayed in place.
- Stop-slop. Reviewed the new copy and commit wording for active voice, direct actions and punctuation. Existing security guidance and operational content retain their meaning.
