# SecureFlow look sheet (wave 11, 5 Dec 2026)

## Signature Idea

This product feels like an inspection yard at first light, so everything looks and moves like bone paper, ink and one safety yellow tag, with the day's figures on a tally board that the scanner sweeps across once.

## Step 1. Know the product

- For an auditor who opens the console each morning to see what the scans found and record the call on each finding.
- Right before they need it they feel behind: a pile of findings, some serious, and no clear order to work through.
- After, they feel sure: the worst items are on top, each one has a clear next step, and the fixed ones are tagged closed.
- The product lives in an inspection yard: bone paper, steel ink, one safety yellow tag, and a tally board by the gate.
- When it works well it feels like walking the yard with a tag gun, marking each finding as you pass it, and watching the board fill in.

## References (collected first, 5 Dec 2026)

- getshipframe.com: plain two-line headline, before and after framing, numbered steps, one job per screen, 16 curated fonts. Borrowed: plain headlines, numbered steps in the About film, restrained tool-like density.
- 60fps.design: motion as documentable data, trigger, opening state, movement, settle; animate transform and opacity only. Borrowed: the sweep and the tag land are each one named moment with a start state, a settle, and a timing.
- godly.website: award-level sites, editorial density. Borrowed: the yard photograph as a full plate on sign-in, not a decoration strip.

## Color

- Background paper #F6F3EA, panel white #FFFFFF, ink #1C1A16.
- One accent: safety yellow #F2B705, the tag. Ink on yellow for the main button.
- Deep tag yellow #7A5200 for every place the accent has to be read as text: eyebrows, links, focus rings, status words, the trend line, the film route.
- Danger red #B42318 only where something is truly critical. High #B54708, warning #7A5C00, success #2E6B34.
- Text pairs, all measured: ink on paper 15.66:1, ink on white 17.37:1, muted on paper 6.56:1, muted on white 7.28:1, deep tag yellow on white 6.92:1, deep tag yellow on paper 6.24:1, ink on tag yellow 9.56:1, danger on white 6.57:1, high on white 5.43:1, warning on white 6.25:1, success on white 6.42:1. All pass WCAG AA.

## Type

- Zilla Slab 400/500/600/700 for display: headlines, brand, and the big figures. IBM Plex Sans 400/500/600 for body and UI. IBM Plex Mono only for hashes, IDs and readouts.
- Figures set bold and tabular, like a widget card in an audit report. Totals figures 40px, priority scores 28px, pass rate 60px.
- Body text never wider than about 70 characters per line; the About hero and field paragraphs cap at 60ch so no rendered line passes 80 characters.

## Shape

- Control 6px, sheet 14px.
- One line style: 1px bone rules. One shadow style: the sheet shadow only.
- One icon set: Lucide at 16/18px, stroke 1.5, text-role colors.
- Texture: none. The yard photograph on sign-in is the only image; everything else is flat paper and ink.

## Space

- Airy and slow. 4px scale, rail 240px, content cap 1440px. Generous white space around the figures.

## Movement personality

- Deliberate and direct. One curve only: easeOutQuint, cubic-bezier(0.22, 1, 0.36, 1). It starts fast and settles firm, like a tag pressed onto a file.
- Hover and press stay quick at 120ms so controls feel responsive. Big moments take longer: sheets 260ms, meters 350ms, the sweep 600ms.
- No loops except the live loading rule. No hover lift, no staggered entrances, no radial glow, no shimmer.

## The Signature Moment

- The sweep: a yellow rule draws itself across the top of the tally board once when the dashboard loads, like the scanner passing over the yard, and stays drawn. One animation, transform only, 600ms.
- Supporting moment, one per page at most: the yellow FIXED tag in the finding drawer, which lands once when a finding is marked fixed; and the yellow seal in the About scroll film, which presses the tag mark onto the file as the route draws itself.

## Photographs

- One real photograph: the yard on sign-in (Unsplash, photo-1504307651254-35680f356dfd, w=1600), two workers in orange vests and hard hats checking steel rods on a building site. Curl-verified HTTP 200, image/jpeg. Credit ("Photo: Unsplash") sits in the sign-in footer line. The image hides itself if it fails to load, so the panel holds as a clean bone plate. Headless Chrome on this VM cannot reach external HTTPS, so the photo only renders on a real network.

## Impeccable detect (wave 11, closing audit)

- Fixed: line length over 80 rendered characters on the About hero and field paragraphs (capped at 60ch); a lone last word on the sign-in line (text-wrap: pretty on body copy); yellow status text on pale yellow at 1.71:1 (accent tone text now uses deep tag yellow, found by the project's own axe check).
- Waived with reason, recorded here: the 3px yellow top edge on the sign-in form (a file-tab mark that follows the 14px radius, verified in render); the sweep bar and the two severity spines (the sweep is the signature moment, a top edge not a side bar; the spines are the functional severity signal in triage lists, and a full border around every row would add noise); the mono-caps eyebrow labels (the product's file-label system, used identically on every screen for three waves, not a hero kicker); the bone paper background (a deliberate palette from the yard world, not a reflex default); the repeating-gradient blind slats in the scroll film (a functional part of the blinds-parting moment, not surface decoration).

## Step 4. Ledger check

- Checked against ~/workspace/design-ledger.md. The secureflow row now matches these anchors. No other row matches 2 or more of the five checked fields: the safety yellow family is used by no other project, Zilla Slab is used by no other project, the 14px/6px corners differ from every row, Deliberate and direct movement is used by no other project, and the tally-board sweep hero is unique to this project. The oxblood of wave 9 and the teal of wave 8 are both gone.
