# Test results

29 December 2026, production build, installed Google Chrome on macOS.

- Unit tests: 9 of 9 passed.
- Browser tests: all 24 pass. In the last full run 20 passed and 4 were stopped by a mistake in a new image check (it misread "304 not modified" replies). The check was corrected and those 4 passed on the same build.

## What is covered

| Check | Where |
| --- | --- |
| Full adventure by clicking the art | 1440×900 and 768×1024 |
| Full adventure by touch, map panning | 360×800 (emulated phone) |
| All four characters, walking to the first stop | desktop |
| Movie question: right, wrong, "Tell me", skipped | reduced motion |
| Every badge once, rapid taps on Collect badge | clicks and game rules |
| Quick Travel mid-quest, Back, Escape, focus return | desktop |
| Map keeps the target, Back does not farm, refresh starts fresh | desktop |
| Gray to gold, night switch, satchel, note, replay | desktop |
| Certificate with blank, long and Unicode names | desktop |
| Keyboard only: start through the first badge | desktop |
| Reduced motion: nothing animates | desktop |
| Missing images: whole story still works, PDF fallback offered | desktop |
| PDFs identical to the originals, no outside requests | all |
| 44px targets and 200% text | all three sizes |

Screenshots are in `docs/screenshots`.

## Limitations

- Tested only in Chrome. Safari, Firefox, real phones and screen readers have not been tried.
- 200% text was checked on the first scene, not on every screen. On a 360px phone the line fills most of the screen and the panel scrolls.
- The keyboard-only test covers the first chapter, not the whole adventure.
- Progress is kept in memory only, as designed, so a refresh starts again.
