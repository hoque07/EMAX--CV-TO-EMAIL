# EMAX interface design

## Reference

The desktop homepage of [The Fold](https://thefold.news/) was inspected on 6 December 2026. The masthead, large serif lead, narrow rules, two-column reading grid, and halftone artwork are visible in the desktop night edition. The light-edition capture reported a paper background near `#EEEAE3`, ink near `#2D2926`, and square controls. Its reported type families are Pavilion for display and Newsreader for body copy. These are reference observations. Its mobile layout was outside this review.

## EMAX design choices

| Role | Value |
| --- | --- |
| Paper | `#F5F0E6` |
| Form and report surfaces | `#FCF9F1` |
| Ink | `#26261F` |
| Accent and primary actions | `#204F56` |
| Editorial labels | `#894630` |
| Section rules | `#C9C1B1` |
| Headings and draft text | Georgia, Times New Roman, serif |
| Fields, navigation, and labels | System sans-serif |

The masthead links to the workspace and the explanation of how EMAX works. The lead pairs a serif headline with the existing original CV-to-email animation, recast in warm ink colors and a printed dot pattern. The workspace uses an asymmetric desktop grid and a single column at narrow widths. Flat panels, thin rules, and consistent serif headings carry the design into the report and draft editor.

The site uses EMAX artwork and interface icons. The shared motion code controls text and icon reveals, and CSS drives the animated background and lead illustration. Both follow the device's reduced-motion preference. The hostname and publishing configuration determine whether admin controls are visible.
