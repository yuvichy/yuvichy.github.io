# A construction drawing as the opening of a web page

[yuvrajchaudhary.com](https://yuvrajchaudhary.com)

<picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="drawing-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset="drawing-light.png"><source type="video/mp4" media="(prefers-color-scheme: dark)" srcset="https://github.com/user-attachments/assets/201a9460-c5ca-4200-b8a6-5fd5f16dcdbd"><source type="video/mp4" media="(prefers-color-scheme: light)" srcset="https://github.com/user-attachments/assets/918f3a30-56a8-4be2-9900-77f7ebf9e6a3"><source media="(prefers-color-scheme: dark)" srcset="opening-dark.avif"><img src="opening-light.avif" alt="The signature unwrites itself, the works go out, a red construction drawing covers the page, the works return and the signature is written again."></picture>

**Figure 1.** The sequence in real time, replayed by holding the signature. The page is removed first. Viewport 1512 × 860 px.

**Abstract.** When the website is first loaded in a tab, a red drawing of its construction precedes the finished page. The drawing is computed at run time from the geometry of the layout and is removed after 2.7 s, while a kinematic model of the pen writes the signature of the artist. The sequence takes 4 s. It is intended to show the construction of the page once, for long enough to be recognized and too briefly to be read. Values refer to a viewport of 1512 × 860 CSS pixels unless noted otherwise.

## 1. Sequence

The sequence has four overlapping phases: the drawing is constructed, the works appear within it, the drawing is removed, and the final signature is written. The first three are intended to be recognized as a whole, the last to be followed. The final signature therefore begins 0.9 s before the rest of the drawing has disappeared, and its last 1.2 s take place on the finished page.

<picture><source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="drawing-dark.png"><source media="(prefers-reduced-motion: reduce)" srcset="drawing-light.png"><source type="video/mp4" media="(prefers-color-scheme: dark)" srcset="https://github.com/user-attachments/assets/8fcaa452-deb1-449d-97ad-27efe848655e"><source type="video/mp4" media="(prefers-color-scheme: light)" srcset="https://github.com/user-attachments/assets/2bf13f8a-ae84-4c7b-93f9-c58bf0ce50b2"><source media="(prefers-color-scheme: dark)" srcset="quarter-dark.avif"><img src="quarter-light.avif" alt="The same sequence, slower."></picture>

**Figure 2.** The sequence at one quarter of its speed.

Each work first appears 0.09 to 0.19 s after its own outline is complete and remains visible after at most 0.45 s, while other outlines are still being drawn. At least 80% of the elements of the drawing are present for 0.7 s. This interval was set by eye such that the image can be identified as a construction drawing but its annotations cannot be read.

## 2. Construction drawing

<picture><source media="(prefers-color-scheme: dark)" srcset="drawing-dark.png"><img src="drawing-light.png" alt="The page covered by its construction drawing: rulers, grid, dimensions, two coverage profiles and the enlarged signature, which runs out of the lower right corner."></picture>

**Figure 3.** The drawing 1.5 s after the start.

The drawing is generated as SVG from the computed geometry of the page. It has 1,514 elements at this size and 470 at 390 × 844 px. Works that are not square are shown together with the square of equal area (Section 4) and their deviation from it. The profiles along the upper and left edges give the covered part of each column and row of pixels, 4.8% of the viewport in total. In the lower half the signature is decomposed: its strokes are straightened and listed in the order of writing, and its ink is summed by column. A copy of the layout at 1 : 8 is placed in the upper right corner.

The signature is repeated at 4.46 times its size by a homothety whose center is the point where the extension of stroke 13, the stem of the h, meets the right margin. Since lines through the center of a homothety are invariant, this line belongs to both signatures, which have the same position relative to the margin. The ratio is limited by the lower edge of the viewport and adjusted such that the baseline of the enlarged signature lies a multiple of $S/2$ below the top of the first row, as do the baselines of the rows ($S$ is defined in Section 4).

Annotations are placed only where they intersect no work, word, stroke or other annotation, and are otherwise omitted. Lines parallel to the axes are snapped to device pixels.

Red, magenta, ultraviolet and azure were compared at approximately equal contrast on white and on black. In OKLCH, 62% of the chroma of the works lies at hue angles between 30° and 90°, that is, in orange, ochre and brown. Red was selected because it is adjacent to this range and is also the color of the notes in the artist's sketchbooks. Azure, approximately complementary to the works, reaches the lowest chroma of the four at the same contrast. For protanopic viewers, simulated after Machado et al. [1], the contrast of the lines on black falls from 5.6 : 1 to 3.7 : 1.

## 3. Timing

### 3.1 Tempo

Let $\tau$ be the time elapsed since the start of the drawing and $t$ the time in which the drawing is scheduled, both in seconds. From $t = 0.05$ on, they are related by

```math
\frac{dt}{d\tau} = \min\big(1,\ 0.3 + 1.27\,(t - 0.05)\big) .
```

After an initial 0.05 s at nominal tempo, the drawing proceeds at 30% of it and accelerates exponentially until $\tau = 1$, after which $\tau = t + 0.40$. At constant tempo, it appeared to be present from the first frame. Heer and Robertson [2] recommend easing at both ends of a transition, and Dragicevic et al. [3] found that it improves the tracking of objects between two states. Since no object has to be tracked here, only the beginning is slowed.

<picture><source media="(prefers-color-scheme: dark) and (max-width: 600px)" srcset="score-dark-phone.svg"><source media="(prefers-color-scheme: dark)" srcset="score-dark.svg"><source media="(max-width: 600px)" srcset="score-light-phone.svg"><img src="score-light.svg" alt="A chart over four seconds. Each element is a horizontal line from its onset to its removal, in seven red groups, followed by the works and by two staircases for the strokes of the enlarged and the final signature."></picture>

**Figure 4.** Presence of each element over $\tau$, and the tempo $dt/d\tau$. *Window*: axes and grid. *Ruler*: ticks along the upper edge. *Cover*: coverage profiles. *Frames*: outlines of the works and their annotations. *Measures*: dimensions and the extension of stroke 13, which is removed last. *Strokes* and *Ink*: decomposition of the signature. Short bars under *Works* are flashes that precede the lasting onset. Under *Hand*, each step is one stroke or dot of the enlarged signature (red) and of the final one. The reduced copy of the layout is omitted.

### 3.2 Onset and removal

**Table 1.** Motion by type of element. Durations in parentheses, in seconds of $t$.

| Element | Onset | Removal |
| :-- | :-- | :-- |
| Right margin and baseline of the final signature | from both borders (0.23–0.45) | from both ends to the final signature (0.42) |
| Baseline of the enlarged signature | from the left border (0.22) | from both ends (0.42) |
| Grid | from both borders (0.23–0.52) | by distance (Eq. 1), toward the nearest point (0.20–0.34) |
| Ruler | from the upper border (0.07–0.13) | by distance (0.20–0.34) |
| Dimensions | from one end (0.11–0.32) | by distance (0.20–0.34) |
| Outlines of works | one of three variants, contracting from 1.22 times the size (0.13–0.26) | once the work is visible (0.16) |
| Coverage profiles | damped oscillation, Eq. 2 (0.30–0.49) | by distance (0.20–0.34) |
| Annotations | typed, counted up or flickering (0.07–0.32) | with the element described, fading (0.16–0.34) |
| Decomposed signature | in step with the enlarged signature | from left to right (0.24) |
| Enlarged signature | written, Section 5.1 (0.74) | stroke by stroke in random order, fading (0.16 each) |
| Reduced copy of the layout | leaves the page and shrinks to 1 : 8, scale interpolated geometrically (0.50) | fading (0.18) |
| Works and words | flickering, then uncovered (0.10–0.22) | none |

Onsets proceed from the border of the viewport to its center. Removal proceeds toward the final signature. For the elements marked *by distance* in Table 1, at a distance $d$ from the middle of the signature, it begins at

```math
t = 1.11 + 0.52\,q^{1.3} + 0.07\,U , \quad (1)
```

where $q = \max(0, 1 - d/0.886W)$, $W$ is the width of the viewport, and $U$ is uniform between 0 and 1. The staggering is intended to lead the gaze inward and then to the signature. It is not intended to support the tracking of objects, which staggered onsets do not improve and can impair [4].

Lines extend with a quintic ease-out, axes and outlines with a quintic ease-in-out, and the straightened strokes linearly. The median onset takes 0.13 in $t$, or 0.2 s. The columns of the coverage profiles and of the ink follow

```math
1 - e^{-6.2\,x} \cos 7.5\,x , \quad (2)
```

where $x$ is the elapsed fraction of the onset, and exceed their final length by up to 10%. Elements in place remain in motion at small amplitude. Dashes advance by 26 px/s, and the columns oscillate by 3.5% of their length.

Before a work remains visible, it is shown zero to two times at 45% opacity for 20 to 70 ms, at intervals of 25 to 95 ms. It then reaches full opacity, either in place or while being uncovered from the left, from its vertical axis or from its horizontal axis. In the sequence of Figure 1, no work flashes more than twice within one second. WCAG 2.2 permits three flashes [5].

The extension of stroke 13 is removed by the motion of the pen. Its removal is not scheduled in $t$ but parameterized by the fraction of the final signature that has been written. The upper end reaches the tip of the stroke when the pen is set down and then follows the pen. The lower end reaches the foot when the stroke is complete, at $\tau = 2.7$.

In an earlier version, the enlarged signature shrank onto the final one. This was replaced so that the pen is the only moving element at the end.

All random values are sampled once before the start. They comprise the delays, at most 0.07 in $t$ for elements of the drawing and 0.34 for the removal of the enlarged strokes, most durations in Table 1, the variants of onset, and the flashes of the works.

## 4. Layout

Let $S$ be the side of a square work. A work of width $w$ and height $h$ is scaled to

```math
w' = S\sqrt{w/h}, \quad h' = S\sqrt{h/w} ,
```

so that every work has the area $S^2$. In justified rows, which equalize height, the widest work would have three times the area of the narrowest.

$S$ also determines the other dimensions. A cell measures $2.475 S$ by $2S$, the type $0.205 S$ with a minimum of 11 px, and the ink of the signature is $S$ high. For viewports of $W$ by $H$ pixels that are wider than 1000 and higher than 500 px,

```math
S = \min\big( 1\,\mathrm{rem} + 0.026\,W,\ R \big),
```

```math
R = \min\big( R_x,\ \max(2\,\mathrm{rem},\ R_y) \big),
```

```math
\begin{aligned}
R_x &= \frac{0.94\,W}{9 \cdot 2.475}, \\[6pt]
R_y &= \frac{H - 0.04\min(W,H)}{8} ,
\end{aligned}
```

where $R_x$ and $R_y$ bound $S$ by the width of nine columns and the height of four rows. The first argument of $S$ is rounded to the nearest even integer and the second down to an even integer, so that the axis of a row and the edges of a square work coincide with pixel boundaries. The remaining heights are rounded to integers, which introduces an area error of up to 3% at laptop sizes.

Viewports up to 1000 px wide use six columns, and those below 600 px four. Viewports up to 500 px high keep nine columns down to a width of 600 px. The constants differ in these cases. In every arrangement the 25 items, 19 single works and six albums, leave the last row incomplete, and the signature occupies the remaining space.

Albums were first represented by one of their images and could not be distinguished from single works. They are now represented by words. The typeface, Apfel Grotezk, was selected for the proportions of its capitals, whose mean ratio of width to height is 0.81.

## 5. Signature

### 5.1 Kinematics

<picture><source media="(prefers-color-scheme: dark) and (max-width: 600px)" srcset="pen-dark-phone.svg"><source media="(prefers-color-scheme: dark)" srcset="pen-dark.svg"><source media="(max-width: 600px)" srcset="pen-light-phone.svg"><img src="pen-light.svg" alt="Above, the signature with numbered strokes and the position of the pen at each sixtieth of a second. Below, the speed of the pen over two and a half seconds, with peaks within the strokes and dips at the turns."></picture>

**Figure 5.** Position of the pen in the final signature at intervals of 1/60 s, and its speed in widths of the signature per second. Points on the time axis mark the dots of the signature.

Strokes are written one at a time, in an order inferred from the image. With the width of the signature set to 8000 units, a stroke of length $L$ takes $L^{0.69}$ units of time and a pen lift over a distance $d$ takes $8 + \sqrt d$. The total is scaled to 1.84 s, which the ending described below extends to 2.45 s. Within a stroke, the tangential speed at arc length $s$ is

```math
v(s) \propto \frac{\left(0.4 + \sin \pi s / L\right)^{0.7}}{\left(\kappa(s) + \kappa_0\right)^{0.26}},
```

where $\kappa$ is the curvature. The constant $\kappa_0$, the inverse of 0.35 signature widths, bounds the speed on straight segments.

The model follows three results on human movement qualitatively. Duration grows more slowly than length, which is known as isochrony [6]. Speed decreases with curvature according to the two-thirds law, with an exponent of 1/3 [7], compared with 0.26 here. Point-to-point movements that minimize jerk have a speed profile with a single peak [8], which corresponds to the numerator. Unlike in such movements, the pen does not come to rest. At equal curvature, it enters and leaves a stroke at about 40% of the speed at its middle.

Over the last 13% of the nominal writing time before the final dot, the speed decreases to 0.35 of its value, linearly in the fraction written. The dot follows after a rest of 0.3 s.

A partially written stroke is drawn as its own outline, truncated on both sides at the same arc length of the centerline. A dashed path would require constant width, and a mask would reveal parts of a stroke prematurely where it crosses itself.

### 5.2 Tracing

<picture><source media="(prefers-color-scheme: dark)" srcset="line-dark.svg"><img src="line-light.svg" alt="Detail of the signature. Control points face each other in pairs across every stroke, joined by red segments, with a red centerline."></picture>

**Figure 6.** Control points of the outlines, with the centerline and width recovered from them.

The signature was written in ink and digitized at 2331 × 1179 px. An initial polyline of 268 points in 22 strokes was refined against the image. Let $D$ be the darkness of the image between 0 and 1, $D_\sigma$ a copy smoothed with $\sigma = 0.6$ px, $n$ the normal of the curve $p$, and $u$ the offset along it. The centroid of the ink within a distance $r$ of the curve is

```math
m = \frac{\sum_{|u| \le r} u\,g(u)}{\sum_{|u| \le r} g(u)},
```

```math
g(u) = D_\sigma(p + u\,n)\, e^{-\frac32 (u/r)^2},
```

and the curve is updated by

```math
p \leftarrow p + \lambda\,\bar m\,n ,
```

where $\lambda$ is the step size and $\bar m$ is $m$ smoothed along the curve. Long strokes take four iterations with $\lambda = 0.8$ and $r = 4$ px, letters two with $\lambda = 0.35$ and $r = 2.5$ px, followed by a smoothing spline. The centroid is biased where the background differs between the two sides of a line, as it does next to another stroke. Steger [9] describes a detector that corrects this bias.

The width of the pen is

```math
b(s) = \int_{-\alpha}^{\beta} D\big(p(s) + u\,n(s)\big)\,du ,
```

where $\alpha$ and $\beta$ are the distances to the end of the ink or, between letters, half the distance to the neighboring stroke. Unlike a threshold, the integral retains the partially covered pixels, which make up a large part of a hairline. Where another stroke crosses a long line, $b$ is interpolated.

The width has a lower bound of 1.3 px and is varied by smoothed noise with a standard deviation of 5%. Long strokes are tapered where the pen lifts. Stroke 12, the long horizontal line, was straightened so that its lower edge coincides with the baseline of the words, and the correction was propagated smoothly to the strokes around it. The last letter is aligned with the right margin, and 9.4% of the ink extends beyond it.

Each stroke is stored as a closed uniform quadratic B-spline whose control points correspond in pairs across the path of the pen. Centerline and width can therefore be recovered from the outline alone (Figure 6).

## 6. Implementation

The sequence is a function `render(t, clock)` of $t$ and $\tau$. Once the random values are sampled, each frame is independent of the preceding one and can be evaluated in isolation. The figures were generated in this way.

Elements of equal layer, color and weight share a path, so that six paths hold 1,264 of the elements. In the densest frames this reduces the number of attributes written from about 1,170 to about 140. In eight runs in headless browsers on an Apple M1 Max at 60 Hz, no frame interval exceeded 17 ms in Chromium or 26 ms in WebKit.

Five states are rendered invisibly in advance, so that the cost of first execution does not fall within the animation. The clock starts after three consecutive frame intervals that each differ by less than 4 ms from the preceding one, or after 0.5 s. Its steps are limited to 40 ms, so that a stall delays the drawing without skipping any of it.

The start is deferred until all works are decoded. If this takes longer than 1 s, the ruler of the drawing serves as a progress indicator. The sequence is omitted if reduced motion or forced colors are requested, and the finished page is shown if it cannot start or fails. Without scripts, each work links to its file.

Holding the signature for 1.1 s removes it stroke by stroke and then restarts the sequence. If it is released early, the strokes return at three times the speed. The pointer is a disk of 6 px that grows to 12 px over interactive elements. It is composited by difference, $c' = 1 - c$ for channel values between 0 and 1, and consequently has little contrast against middle gray. Works open without a transition. An earlier transition with blur and chromatic aberration was removed because its reversal within 0.08 s was perceived as vibration.

## 7. Limitations

The parameters of Sections 3 and 5.1 were adjusted by eye and were not fitted to recorded movement. The order of the strokes is inferred from a single image. Neither the recognition of the drawing nor the effect of its timing on gaze was tested with viewers, and the frame intervals were not measured on phones.

## Code availability

The drawing, its timing and the pen model are in [`opening.js`](../opening.js), the layout in [`style.css`](../style.css), the interaction in [`wall.js`](../wall.js), and the outlines in [`signature.svg`](../signature.svg). The tracing, the scripts for the figures and the tests are not included.

Signature and works © Yuvraj Chaudhary, except one photograph from a family archive. [Apfel Grotezk](https://github.com/collletttivo/apfel-grotezk) by Luigi Gorlero, Collletttivo, is used under the [SIL Open Font License](../type/OFL.txt).

## References

1. G. M. Machado, M. M. Oliveira and L. A. F. Fernandes. A physiologically-based model for simulation of color vision deficiency. *IEEE Transactions on Visualization and Computer Graphics* 15(6), 2009. [doi:10.1109/TVCG.2009.113](https://doi.org/10.1109/TVCG.2009.113)
2. J. Heer and G. G. Robertson. Animated transitions in statistical data graphics. *IEEE Transactions on Visualization and Computer Graphics* 13(6), 2007. [doi:10.1109/TVCG.2007.70539](https://doi.org/10.1109/TVCG.2007.70539)
3. P. Dragicevic, A. Bezerianos, W. Javed, N. Elmqvist and J.-D. Fekete. Temporal distortion for animated transitions. *Proceedings of CHI*, 2011. [doi:10.1145/1978942.1979233](https://doi.org/10.1145/1978942.1979233)
4. F. Chevalier, P. Dragicevic and S. L. Franconeri. The not-so-staggering effect of staggered animated transitions on visual tracking. *IEEE Transactions on Visualization and Computer Graphics* 20(12), 2014. [doi:10.1109/TVCG.2014.2346424](https://doi.org/10.1109/TVCG.2014.2346424)
5. W3C. *Web Content Accessibility Guidelines (WCAG) 2.2*, Success Criterion 2.3.1. [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/#three-flashes-or-below-threshold)
6. P. Viviani and G. McCollum. The relation between linear extent and velocity in drawing movements. *Neuroscience* 10(1), 1983. [doi:10.1016/0306-4522(83)90094-5](https://doi.org/10.1016/0306-4522%2883%2990094-5)
7. F. Lacquaniti, C. Terzuolo and P. Viviani. The law relating the kinematic and figural aspects of drawing movements. *Acta Psychologica* 54, 1983. [doi:10.1016/0001-6918(83)90027-6](https://doi.org/10.1016/0001-6918%2883%2990027-6)
8. T. Flash and N. Hogan. The coordination of arm movements: an experimentally confirmed mathematical model. *Journal of Neuroscience* 5(7), 1985. [doi:10.1523/JNEUROSCI.05-07-01688.1985](https://doi.org/10.1523/JNEUROSCI.05-07-01688.1985)
9. C. Steger. An unbiased detector of curvilinear structures. *IEEE Transactions on Pattern Analysis and Machine Intelligence* 20(2), 1998. [doi:10.1109/34.659930](https://doi.org/10.1109/34.659930)
