# Algorithmic art: Daylight through blinds

## The movement: Settled Light

Light in an audit office does not flash or sweep. It comes through the
blinds in thin shafts, lands on the desk, and stays there while the work
goes on. Settled Light is a generative movement built on that one fact:
a few hundred thin lines, each following a slow field the way dust
follows sun, drawn so faintly that the page stays a page. The algorithm
is the craft. Every line is placed by a seeded random generator and
moved by a small value-noise field, tuned until the result reads as
daylight rather than decoration. The same seed always draws the same
light, because an audit tool should not change its face between visits.

The field is a slow current, not a storm. Lines begin above the panel
and fall down and to the right at the angle blinds would throw them,
bending a little as the noise field turns them. No line is bright. Each
is drawn at a tenth of full strength or less, so the light builds only
where many lines cross, the way real shafts overlap on a desk. The
motion is slow on purpose: the speed control tops out at a drift, never
a rush. The eye should notice the light once, then forget it and read.

The quiet conceptual thread is the case file itself. A finding moves
through three states in this product: found, worked, stamped closed.
The field keeps that order in its parameters. Daylight lines are the
found state, open and pale. Teal lines are the stamp, rare and exact,
never more than a few. Ink lines are the record, the faintest of all.
Someone who knows the product feels the three states in the light;
everyone else simply sees a calm panel.

The algorithm is tuned, not random. Line count, speed, and color are
the only controls, and each has a narrow honest range. Fewer lines on a
phone, because a small panel cannot hold the same light. The animation
pauses when the panel leaves the screen, because light that no one sees
should not burn power. When the visitor asks for less motion, the field
draws one settled frame and stops. That restraint is the point: the
movement is careful, patient work, the product of long refinement, and
it shows in the quiet of the result.

## The piece

Component: `frontend/src/components/art/CaseFileField.tsx`. Plain
canvas, no extra library. Seeded with mulberry32 plus a seeded value
noise field. Particles trace the field and leave short faint segments;
trails emerge from the accumulation.

Parameters: seed (any whole number), speed (0 to 1), line count
(20 to 220), color (daylight white, teal, ink). Live controls for all
four sit on the About page (`/about`), which renders the same component.

## Chosen seed

Seed **20261202**, speed 0.5, 110 lines, daylight white. Embedded as a
full-width canvas behind the sign-in intro panel, behind the desk scene
and the headline, so the headline stays perfectly readable. On phones
the count halves to 55. The seed was picked by eye from the screenshot
round: the light crosses the panel without touching the headline or the
stamp.
