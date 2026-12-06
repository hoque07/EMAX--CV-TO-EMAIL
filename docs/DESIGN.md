# EMAX interface design

## Reference

The desktop homepage of [The Fold](https://thefold.news/) was inspected on 6 December 2026. The masthead, large serif lead, narrow rules, two-column reading grid, and halftone artwork are visible in the desktop night edition. The light-edition capture reported a paper background near `#EEEAE3`, ink near `#2D2926`, and square controls. Its reported type families are Pavilion for display and Newsreader for body copy. These are reference observations. Its mobile layout was outside this review.

## EMAX design choices

| Role | Value |
| --- | --- |
| Page | Ink `#232622`, paper `#F5F0E6` |
| Form and report surfaces | Ink `#2E332C`, paper `#FCF9F1` |
| Text | Ink `#F0E7D2`, paper `#26261F` |
| Accent and primary actions | Ink `#A9D9CB`, paper `#204F56` |
| Editorial labels | Ink `#EFBD87`, paper `#894630` |
| Section rules | Ink `#686B5A`, paper `#C9C1B1` |
| Display headings | Instrument Serif, Georgia, serif |
| Draft text | Georgia, Times New Roman, serif |
| Fields, navigation, and labels | System sans-serif |

The masthead links to the workspace and the explanation of how EMAX works. Ink is the default edition. The view switch stores a visual preference in the browser, and both editions keep the same layout and controls. The lead pairs a serif headline on a paper band with the original CV-to-email animation, recast as a three-color halftone print. The workspace uses an asymmetric desktop grid and a single column at narrow widths. Flat panels and thin rules carry the design into the report and draft editor.

The display font is self-hosted with its SIL Open Font License. [Instrument Serif project](https://github.com/Instrument/instrument-serif) · [Font license](../public/site/fonts/OFL-Instrument-Serif.txt)

The site uses EMAX artwork and interface icons. The shared motion code controls text and icon reveals, and CSS drives the animated background and lead illustration. Both follow the device's reduced-motion preference. The hostname and publishing configuration determine whether admin controls are visible.
