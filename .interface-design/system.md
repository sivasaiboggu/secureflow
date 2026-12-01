# SecureFlow interface system

## Master

Incident register. Use the visual language of an audit office in daylight: bright, legible, calm, with danger reserved for real danger. Give findings the most space and keep severity legible in text. Use existing scan and finding data.

Use IBM Plex Sans at 400, 500 and 600 for prose, labels, numbers and status lines, with tabular numbers for CVSS, counts and times. Use IBM Plex Mono at 400, 500 and 600 only for hashes, IDs and data readouts, never for body copy. Keep body copy near 68 characters per line. Write every visible string in plain human words.

Use one warm stone ramp and one deep teal accent. Light is the only theme. The foundation is paper `#f5f3ee`, panel `#ffffff`, rail `#eae7dd`, rule `#e2ded4`, ink `#16181b`, muted `#5a635e`, and accent `#0e6b5c`. Reserve red `#b42318` for critical findings only; high is `#b54708`, medium is `#7a5c00`, and teal is the accent and the success tone. Read theme values from `frontend/src/theme/tokens.css`.

Motion answers a state change and nothing else. Finding status changes crossfade in 200ms. The finding drawer slides from the right. Tables show static skeleton rows while they load. Toasts slide in from below in 200ms and leave faster, in 150ms. Live scan rows fade in as the feed updates. The view picker opens instantly when it comes from the keyboard (Ctrl+K); from the button it opens as a normal sheet. No pulsing dots, no decorative pulse, no stagger. Every animation respects prefers-reduced-motion, tiered: slides become short opacity fades, movement goes, the change still reads.

Use a 4px grid. Controls use 6px corners, sheets use 12px, and the full-height evidence drawer has square corners. Use borders for structure and shadows for overlays. Use Lucide with 1.5px strokes for regular text and 2px for semibold. Use native controls, 44px hit areas, instant focus outlines and no motion for keyboard focus. Press feedback uses a 150ms transform and respects reduced motion.

Cap the workspace at 1488px. Use a side rail from 1024px and wrapped navigation below it.

## Overrides

- Dashboard. Lead from posture counts to priority findings. Keep the checks-over-time trend beside the queue at wide widths.
- Findings. Use one register with a distinct filter band. Place status and CVSS under the visible row columns on narrow screens. Keep evidence and the status decision in the existing native drawer.
- Policy checks. Keep filters beside results at wide widths and above the results on narrow screens. Expand evidence in place.
- Scans. Put history first. Start a scan in the existing account selection dialog.
- Cloud accounts. Pair the saved inventory with registration. Stack them on narrow screens.
- Sign in. Use one focused form. Show product context beside it when there is room.
