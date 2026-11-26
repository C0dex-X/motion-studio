---
name: typography-designer
description: Typography for MOTION-STUDIO — font pairing, type scale, kinetic typography, animated titles and end cards, readability on video. Use whenever text appears on screen.
---

# Typography Designer

## Studio type kit (local OFL fonts — link `fonts/fonts.css`, never a font CDN)
| Family | Role |
|---|---|
| Inter (100–900) | neutral UI, captions, SaaS |
| Archivo (100–900) | bold advertising display, kinetic type |
| Space Grotesk (300–700) | tech / startup display |
| JetBrains Mono (100–800) | HUD, data, code, counters |
| Cormorant Garamond 500 + italic | luxury, editorial, cinematic serif |

Proven pairings: Cormorant italic + Inter caps (luxury) · Archivo 800 + JetBrains Mono (bold/tech) · Space Grotesk + Inter (SaaS).
Add brand fonts to `assets/fonts/` and an `@font-face` in the project's `fonts/fonts.css` (check the licence allows video use).

## Scale on a 1920×1080 frame
Hero 120–200 px · headline 72–110 px · sub 36–48 px · labels/captions ≥ 28 px (the check's readability floor: 2.6% of the short side). On 1080×1920 the same floor is 28 px.
Tight display tracking (-0.02 to -0.04em); wide tracking (0.2–0.5em) only for small caps labels. Line-height 0.95–1.05 for display.

## Kinetic typography techniques
- Masked rise: lines/words in `overflow:hidden` wrappers, `yPercent: 110 → 0`, `expo.out`, stagger 0.07–0.14 s. Add padding-bottom ~0.15em to masks (italic/descenders clip otherwise).
- SplitText (`vendor/SplitText.min.js`): `type: "words"`/`"chars"`/`"lines"`, `mask: "words"`.
- Scale punch on beats: scale 1.15 → 1 over 0.25 s `power3.out`.
- Scramble (ScrambleTextPlugin) for HUD/tech only.
- Highlight bar: `scaleX 0 → 1` from left behind the key word.
- Never animate `letterSpacing` — it snaps; simulate with per-char `x` offsets or scale.

## Readability
Reading time 0.5 s + 0.3 s/word; closing lines ≥ 2 s. Max ~7 words per line on screen. Contrast WCAG AA (the check tests it). No text at frame edges (5% safe area).

## Example tasks
- Title sequence: serif italic title masked in by line, small caps credit fades 0.4 s later.
- Lyric/quote kinetic piece: one phrase per beat, alternate scale and weight for rhythm.
