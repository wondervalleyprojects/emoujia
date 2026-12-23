# Design

Emoujia wears Public Wonder, the Wonder Valley Projects design system, in its Lab face. It was built to V4 and, from 0.3.0, takes its token names and font families from the studio site's (V5). Where the two differed, the site won. The deck and the Specimen are the sources of truth; this file says how they apply here.

## Face and light

- **Always Lab night** (Japhy, 22 Dec 2026): Ink `#0A0E2A` ground, white text, muted `#B4BAD6`, Signal `#FA3A6B` for the invitation bracket, the log marks and the lines. The embed sets these roles itself and does not follow its host's light. emoujia.com is night too, with no light switch.
- **Cards and the slip** are Studio Blue `#133284` with a `#3D5BB8` edge. No white cards.
- The emoji are the only color. The studio adds none of its own beyond the Lab palette.

Inside the studio site the embed uses the site's tokens and type. On emoujia.com, `src/standalone.css` defines the same names. Components use roles, not hex codes, except the cards, the wait's blue curves and the share card.

### What changed from V4 to the site's names (20 Nov 2026)

| Emoujia 0.2.0 | The site, and Emoujia from 0.3.0 |
| --- | --- |
| `--pw-font-heavy`, family "Shapiro Heavy", weight 700 | `--pw-font-display`, family "Shapiro", weight 400 |
| `--pw-font-wide`, "Shapiro Wide" at 700 | `--pw-font-label`, "Shapiro Wide" at 400 |
| `--pw-ease` | `--pw-motion-ease` (same curve) |
| `--pw-role-hover` (a set color) | none; the tint is mixed from the text color |
| none | `--pw-role-accent-text` |
| `--pw-font-emoji` | none; the embed keeps its own emoji stack |
| Light on `:root[data-light]`, night by default | The site: `html[data-site-face="lab"]` with `data-theme`, day by default. emoujia.com keeps night by default and its own switch |
| 44px, 6px, 3px, 4px written in | `--pw-tap-min`, `--pw-sheet-bracket-open`, `--pw-sheet-bracket-underline`, `--pw-sheet-arrow-nudge` |
| Record line 13px | `--pw-record-web` 15px (13px minimum, `--pw-record-web-min`, for the casing line) |
| Barlow as stand-in | The site: Arial. emoujia.com: Barlow, through each Shapiro face's own source list |

The site sets `font-synthesis: none`; so does the embed, so Shapiro is never faked bold. Lab day and Lab night role colors are the same values in both. The site's `tokens.css` header still says "Version 4"; that file is the site's.

## Type

| Use | Face | Fallback |
| --- | --- | --- |
| Hero, essence, buttons, the name | Shapiro 75 Heavy, as "Shapiro" | Arial Black (site), Barlow 700 (emoujia.com) |
| The Oracle's lines, and nothing else | Shapiro 36 Inclined Text, as `--pw-font-oracle` | the host's body text face, upright |
| Labels (emoujia.com's masthead, the name on the share card) | Shapiro 75 Heavy Wide, spaced caps | Arial (site), Barlow 700 (emoujia.com) |
| Interface text | Shapiro 45 Welter Text | Arial (site), Barlow 400 (emoujia.com) |
| The machine's words, the Record line, the casing line, the log | DM Mono | |

The reading itself is set in DM Mono because it is the machine's own words, the Lab's stated exception. Labels are never mono.

**The Oracle's italic is an exception** (Japhy, 22 Dec 2026). Public Wonder has no italic. The Oracle alone speaks in one, with no quote marks, so its lines are never taken for the machine's words or the studio's. It is the real Inclined file, never a slant the browser makes (`font-synthesis: none`). The Oracle has no gender: never "she", "her", "he" or "him".

Shapiro is licensed and never committed to this public repo. See [Operations](OPERATIONS.md#fonts). Barlow, the system's sanctioned stand-in, fills in until the files are deployed.

## Composition

- **Masthead strip:** a rule, then who (Wonder Valley Projects Lab), what (Emoujia), when.
- **Two columns on a wide mount, one on a phone.** The door: words, then the spread. The table: cards, then the Oracle and the log. The reading: the cards, held in view, then the slip.
- **The slip** is one Studio Blue field, 600px at most, its parts divided by dashed lines. One part prints per tap.
- Corners are 0. No shadows, glows, blur, gradients (the bug's fade is the only one), cards or pills.

## The Emoujia pattern

Open circles, three joined in Signal. The band at the foot of every view and at the top of the share card is the Brand Kit's own file, `public/Pattern_Emoujia-A-Gesture-lab-pattern.svg`, shown unchanged. The card back is the same idea at card size (`src/components/Card.tsx`).

## The share card

Two sizes, Lab night, drawn on a canvas in the browser (`src/lib/shareCard.ts`) with the fonts its host page declares: a post, 1080 by 1350, and a story, 1080 by 1920. On a story only the band sits in the top 250 pixels and nothing in the bottom 340, where phones draw their own controls. In order: the band; EMOUJIA and READ BY A MACHINE; "I let an oracle read my most-used emoji."; the essence; the ruling sign and the next nine emoji (or the three); "What do yours say?" and EMOUJIA.COM; the bug and the Record line. A long essence gets smaller until every word fits. JPEG, under 560 KB. It replaces comp E.

## Motion

150ms for hover and focus. Everything that answers a tap moves for 320ms or less, on the system's curve.

**The wait is an exception** (Japhy, 22 Dec 2026). Its steps may move for up to 2.4 seconds, because they are a performance, not a response. Each plays once; nothing loops. If the reading is slow, three more log lines arrive with no movement, then the table holds still.

Under reduced motion nothing is dealt, turned or drawn: the lines appear, the cards are face up once the reading arrives, and every button works.

## The embed

No header, footer, masthead, light switch or page title of its own: the host supplies them. Two columns when the mount is wide enough (container queries, so it follows the mount, not the window). The order: the door; the crop, or the three-emoji screen; the wait and the turn; the last card; the reading; the share card and the email; after a three-emoji reading, the offer to come back with a screenshot; "Read someone else", and "Build with the Lab" if the host gives it; the Record line; the casing line.

**Crop.** Before a screenshot is sent, the person sees it with a box over the keyboard and the rest shaded with four plain fields (no shadows). Drag the box or a corner; arrow keys move it, Shift and arrow keys change its size; the screen reader hears its size. "Read this part" sends only what is inside; "Send the whole screenshot" sends all of it.

**The fallback.** Three empty slots the shape of cards, filled from the person's own keyboard. Typing in one moves to the next. It counts "1 of 3" and refuses anything that is not an emoji. Nothing is offered to pick from.

**Focus** moves to each new part. The Oracle's lines and the log are announced politely; the lines and curves drawn on the table are hidden from screen readers.

## Controls

- **The invitation bracket** `[READ MY EMOJI]` is a real button in DM Mono Medium, in the accent. On hover or focus it opens 6px each side and gains a 3px underline. Screen readers hear "Your part: read my emoji."
- Everything else is a plain underlined text link. There are no outlined buttons.
- Tap targets are at least 44px.

## Machine work, labeled

- "The words on the slip are the machine's own. No person reviewed them." It comes last, with the casing line.
- `CASING · MODEL GEMINI-2.5-FLASH · EDITS 0`, naming the model that actually answered.
- The Record line at the foot of the reading and on the card: `RECORD · LAB · EMOUJIA · [DATE] · MACHINE UNREVIEWED`. Under 480px it stacks one field per row; screen readers hear each field by name.

## The bug

`public/wvp-bug.svg` is the master (LOGO-001), never redrawn or faded. 40px in the header and footer, 48px on the card, and the favicon.
