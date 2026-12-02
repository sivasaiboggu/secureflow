# SecureFlow look sheet (Signature Studio, wave 7)

## Signature Idea

This product feels like an audit office in daylight with case files open on the desk, so everything looks and moves like pale stone paper, white files and one teal stamp, with figures that carry the page.

## Step 1. Know the product

- For an auditor who opens the console each morning to see what the scans found and record the call on each finding.
- Right before they need it they feel behind: a pile of findings, some serious, and no clear order to work through.
- After, they feel sure: the worst items are on top, each one has a clear next step, and the fixed ones are stamped closed.
- The product lives in an audit office in daylight: pale stone paper, white case files, a window with blinds, one teal stamp.
- When it works well it feels like setting a heavy file down on the desk and stamping it closed.

## Color

- Background paper #F5F3EE, panel white #FFFFFF, ink #16181B.
- One accent: teal #0E6B5C, the stamp. White on teal for the main button.
- Danger red #B42318 only where something is truly critical.
- Daylight wash inside the one stone neutral: pale #F3F0E8 where the light lands, rail #EAE7DD where it rests, #E4E0D3 at the far end.
- Text pairs, all measured (see docs/redesign/wave7/README.md): ink on paper 16.04:1, ink on white 17.79:1, muted on paper 5.60:1, accent on white 6.41:1, white on accent 6.41:1, danger on white 6.57:1.

## Type

- IBM Plex Sans 400/500/600 throughout. IBM Plex Mono only for hashes, IDs and readouts.
- Figures set bold and tabular, like a widget card in an audit report. Totals figures 32px, priority scores 28px, pass rate 60px.
- Body text never wider than about 70 characters per line.

## Shape

- Control 6px, sheet 12px, nested radii add up.
- One line style: 1px stone rules. One shadow style: the sheet shadow only.
- One icon set: Lucide at 16/18px, stroke 1.5, text-role colors.
- Texture: paper. Used in the daylight wash and the desk scene, nowhere else.

## Space

- Airy and slow. 4px scale, rail 240px, content cap 1440px. Generous white space around the figures.

## Movement personality

- Heavy and weighty. One curve only: easeOutCubic, cubic-bezier(0.215, 0.61, 0.355, 1). It starts slow, like a heavy file being set down, and lands firm.
- Hover and press stay quick at 150ms so controls feel responsive. Big moments take longer: sheets 280ms, meters 400ms, daylight glide 450ms, desk light settling 700ms.
- No loops except the live loading rule. No hover lift, no staggered entrances, no radial glow, no shimmer.

## The Signature Moment

- The daylight band on the overview totals strip. A soft band of light follows the pointer across the strip and glides back to rest.
- Supporting moment, one per page at most: the desk scene on sign-in, where the light settles once as the page opens; and the teal FIXED stamp in the finding drawer, which lands like a rubber stamp when a finding is marked fixed.

## Step 4. Ledger check

- Checked against ~/workspace/design-ledger.md. The secureflow row already matches these anchors. No other row matches 2 or more of the five checked fields: the teal family is shared only with voice-receptionist-ai (#0F766E), which differs on movement (Calm and precise), fonts (Sora), corners (16/12/8) and hero (day plate). IBM Plex Sans, the 6px/12px corners, Heavy and weighty movement and the daylight-band hero are unique to this project.
