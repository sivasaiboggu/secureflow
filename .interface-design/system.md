# SecureFlow interface system

## Master

Incident register. Use the visual language of a cloud security console. Give findings the most space and keep severity legible in text. Use existing scan and finding data.

Use Barlow at 400, 600 and 700. Use tabular numbers for CVSS, counts and times. Keep body copy near 68 characters per line.

Use one cool graphite ramp and one blue accent. The dark foundation is canvas `#101820`, rail `#141e28`, surface `#1a2733`, rule `#2d3e4d`, text `#edf3f8`, and accent `#8bc7f3`. Light mode uses the same semantic roles. Reserve red, orange, amber and green for status. Read theme values from `frontend/src/theme/tokens.css`.

Use a 4px grid. Controls use 6px corners, sheets use 12px, and the full-height evidence drawer has square corners. Use borders for structure and shadows for overlays. Use Lucide with 1.5px strokes for regular text and 2px for semibold. Use native controls, 44px hit areas, instant focus outlines and no motion for keyboard focus. Press feedback uses a 150ms transform and respects reduced motion.

Cap the workspace at 1488px. Use a side rail from 1024px and wrapped navigation below it.

## Overrides

- Dashboard. Lead from posture counts to priority findings. Keep the compliance trend beside the queue at wide widths.
- Findings. Use one register with a distinct filter band. Place triage status and CVSS under the visible row columns on narrow screens. Keep evidence and triage in the existing native drawer.
- Policy checks. Keep filters beside results at wide widths and above the results on narrow screens. Expand evidence in place.
- Scans. Put history first. Start a scan in the existing account selection dialog.
- Cloud accounts. Pair the saved inventory with registration. Stack them on narrow screens.
- Sign in. Use one focused form. Show product context beside it when there is room.
