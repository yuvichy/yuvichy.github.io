
<h3 align="center">[yuvrajchaudhary.com](https://yuvrajchaudhary.com)</h3>


<picture><source media="(prefers-reduced-motion: reduce)" srcset="drawing-light.png"><source type="video/mp4" media="(prefers-color-scheme: dark)" srcset="https://github.com/user-attachments/assets/201a9460-c5ca-4200-b8a6-5fd5f16dcdbd"><source type="video/mp4" media="(prefers-color-scheme: light)" srcset="https://github.com/user-attachments/assets/918f3a30-56a8-4be2-9900-77f7ebf9e6a3"><source media="(prefers-color-scheme: dark)" srcset="opening-dark.avif"><img src="opening-light.avif" alt="The signature unwrites itself, the works go out, a red construction drawing covers the page, the works return and the signature is written again."></picture>

On the first load in a tab, a drawing of the page's own construction precedes the page. It is computed at run time from the layout and removed after 2.7 s, while the signature is written. Holding the signature replays the sequence, as shown above. All values refer to a viewport of 1512 × 860 px.

## Drawing

<picture><source media="(prefers-color-scheme: dark)" srcset="drawing-dark.png"><img src="drawing-light.png" alt="The page covered by its construction drawing: rulers, grid, dimensions, two coverage profiles and the enlarged signature, which runs out of the lower right corner."></picture>

*1.5 s after the start.*

The drawing is generated as SVG and has 1,479 elements at this size, 469 at 390 × 844 px. The profiles along the upper and left edges give the covered part of each column and row of pixels, 4.8% of the viewport in total. Works that are not square are overlaid with the square of equal area. In the lower half, the strokes of the signature are straightened and listed in the order of writing, and its ink is summed by column.

The signature is enlarged 4.46 times by a homothety whose center is the point where the extension of the stem of the h meets the right margin. Lines through the center of a homothety are invariant, so this line belongs to both signatures. The ratio is adjusted such that the baseline of the enlarged signature falls on the horizontal grid lines of the layout, which are half the side of a square work apart.

Annotations are placed only where they intersect no work, word, stroke or other annotation. Lines parallel to the axes are snapped to device pixels.

Red, magenta, ultraviolet and azure were compared at approximately equal contrast. In OKLCH, 62% of the chroma of the works lies between hue angles of 30° and 90°, in orange, ochre and brown. Red was selected because it is adjacent to this range and is also the color of the notes in the artist's sketchbooks. Azure, roughly complementary to the works, reaches the lowest chroma of the four at the same contrast.

## Timing

<picture><source media="(prefers-reduced-motion: reduce)" srcset="drawing-light.png"><source type="video/mp4" media="(prefers-color-scheme: dark)" srcset="https://github.com/user-attachments/assets/8fcaa452-deb1-449d-97ad-27efe848655e"><source type="video/mp4" media="(prefers-color-scheme: light)" srcset="https://github.com/user-attachments/assets/2bf13f8a-ae84-4c7b-93f9-c58bf0ce50b2"><source media="(prefers-color-scheme: dark)" srcset="quarter-dark.avif"><img src="quarter-light.avif" alt="The same sequence, slower."></picture>

*One quarter of the speed.*

The sequence lasts 4 s and has four overlapping phases: the drawing is constructed, the works appear within it, the drawing is removed, and the signature is written. The first three are meant to register as a whole. At least 80% of the drawing is present for 0.7 s, set by eye to be too short for reading the annotations. The signature is meant to be followed. It begins 0.9 s before the drawing has cleared except for the extension of the stem of the h, which the pen removes. The last 1.2 s run on the finished page.

<picture><source media="(max-width: 600px)" srcset="score-phone.svg"><source media="(prefers-color-scheme: dark)" srcset="score-dark.svg"><img src="score-light.svg" alt="A chart over four seconds. Each element is a horizontal line from its onset to its removal, in seven red groups, followed by the works and by two staircases for the strokes of the enlarged and the final signature."></picture>

*Each line is one element, from its onset to its removal. Short bars before a work stays are flashes. The two staircases are the strokes of the enlarged signature (red) and of the final one.*

The drawing is scheduled in its own time $t$. From $t = 0.05$ on, it is related to elapsed time $\tau$, both in seconds, by

```math
\frac{dt}{d\tau} = \min\big(1,\ 0.3 + 1.27\,(t - 0.05)\big) ,
```

which slows the drawing to 30% of its nominal tempo and then accelerates it exponentially until $\tau = 1$. From then on, $\tau = t + 0.4$. At constant tempo the drawing seemed to be present from the first frame.

Onsets proceed from the border of the viewport to its center. Most lines of the ruler, the grid, the coverage profiles and the dimensions are removed toward the signature. At a distance $d$ from the middle of the signature, removal begins at

```math
t = 1.11 + 0.52\,q^{1.3} + 0.07\,U ,
```

where $q = \max(0, 1 - d/0.886W)$, $W$ is the width of the viewport and $U$ is uniform between 0 and 1. An outline is removed once its work is visible, the straightened strokes and the ink sums from left to right, and the enlarged signature stroke by stroke in random order.

Lines extend with a quintic ease-out, axes and outlines with a quintic ease-in-out. The bars of the coverage profiles and of the ink sums grow as $1 - e^{-6.2x} \cos 7.5x$, where $x$ is the elapsed fraction of the onset. They overshoot by up to 10% and then keep oscillating by 3.5% of their length. Each work first appears 0.09 to 0.19 s after its own outline is complete, with up to two flashes at 45% opacity. It is then uncovered from the left, from its vertical axis or from its horizontal axis, or fades in place.

The extension of the stem is coupled to the pen. Its upper end reaches the tip of the stroke when the pen is set down and then follows it. Its lower end reaches the foot when the stroke is complete.

In an earlier version, the enlarged signature shrank onto the final one. This was replaced so that the pen is the only moving element at the end.

## Layout

A work of width $w$ and height $h$ is scaled to

```math
w' = S\sqrt{w/h}, \quad h' = S\sqrt{h/w} ,
```

so that every work has the area $S^2$, up to 3% of rounding error at laptop sizes. In justified rows, the widest work would have three times the area of the narrowest.

The remaining dimensions derive from $S$. A cell measures $2.475S$ by $2S$, the type $0.205S$, and the ink of the signature is $S$ high. On viewports wider than 1000 px and higher than 500 px,

```math
S = \min\big( 1\,\mathrm{rem} + 0.026\,W,\ R \big),
```

where $R$ is the largest size at which nine columns and four rows, the last of them text, fit within the margins. The first argument is rounded to the nearest even integer and the second down to one, so that the axis of a row and the edges of a square work fall on pixel boundaries. Up to a width of 1000 px there are six columns, below 600 px four; viewports up to 500 px high keep nine from a width of 600 px on. In every arrangement the last row of works is incomplete, and the signature occupies the rest of it.

Albums were first represented by one of their images and could not be distinguished from single works. They are now represented by words. The typeface, Apfel Grotezk, was selected for the width of its capitals, on average 0.81 of their height.

## Signature

<picture><source media="(max-width: 600px)" srcset="pen-phone.svg"><source media="(prefers-color-scheme: dark)" srcset="pen-dark.svg"><img src="pen-light.svg" alt="Above, the signature with numbered strokes and the position of the pen at each sixtieth of a second. Below, the speed of the pen over two and a half seconds, with peaks within the strokes and dips at the turns."></picture>

*Position of the pen every 1/60 s, and its speed in widths of the signature per second.*

Strokes are written one at a time. A stroke of length $L$ takes a time proportional to $L^{0.69}$, so that long strokes are faster but still take longer. Within a stroke, the speed at arc length $s$ is

```math
v(s) \propto \frac{\left(0.4 + \sin \pi s / L\right)^{0.7}}{\left(\kappa(s) + \kappa_0\right)^{0.26}},
```

where $\kappa$ is the curvature and $\kappa_0$ bounds the speed on straight segments. The numerator is largest at the middle of a stroke. At equal curvature, the pen enters and leaves at about 40% of the speed there. The denominator slows the pen in turns. In handwriting, speed falls approximately with the cube root of curvature; here the exponent is 0.26 instead of 1/3. Toward the end the speed falls to 35%, and the final dot follows after a rest of 0.3 s. The strokes follow the order in which the signature is written by hand, and the constants were set by eye.

A partially written stroke is drawn as its own outline, truncated on both sides at the same arc length of the centerline. A dashed path would require constant width, and a mask would reveal parts of a stroke too early where it crosses itself.

<picture><source media="(prefers-color-scheme: dark)" srcset="line-dark.svg"><img src="line-light.svg" alt="Detail of the signature. Control points face each other in pairs across every stroke, joined by red segments, with a red centerline."></picture>

*Control points of the outlines, with the centerline and width recovered from them.*

The signature was written in ink and traced from an image of 2331 × 1179 px. Each stroke began as a coarse polyline and was moved iteratively to the centroid of the ink across the line. The width at $s$ is the integral of the darkness $D$, between 0 and 1, along the normal $n$ of the centerline $p$,

```math
b(s) = \int D\big(p(s) + u\,n(s)\big)\,du ,
```

taken on both sides to the end of the ink or halfway to a neighboring stroke. This retains the partially covered pixels that a threshold would discard. In a hairline these are a large part of the ink. The stored width is at least 1.3 px and is varied by smoothed noise with a standard deviation of 5%. The long horizontal stroke was straightened to coincide with the baseline of the words, and the correction was propagated smoothly to the strokes around it. The last letter is aligned with the right margin, and 9.4% of the ink extends beyond it.

Each stroke is stored as a closed quadratic B-spline whose control points correspond in pairs across the path of the pen.

## Rendering

The sequence is a function `render(t, clock)` of $t$ and $\tau$. All random values are sampled before the start, so that each frame can be evaluated independently of the preceding one.

Elements of equal layer, color and weight share a path. Six paths hold 1,231 of the elements, which reduces the attributes written in the densest frames from about 1,140 to about 140. On an Apple M1 Max at 60 Hz, no frame interval exceeded 17 ms in Chromium or 26 ms in WebKit (headless, eight runs each).

Five states are rendered invisibly in advance, so that the cost of first execution does not fall within the animation. The clock starts once the frame intervals are even to within 4 ms, or after 0.5 s. Its steps are limited to 40 ms, so that a stall delays the drawing without skipping any of it.

The start is deferred until all works are decoded. After 1 s of waiting, the ruler of the drawing serves as a progress indicator. If the sequence cannot start within 4 s, or within 4 s of the appearance of the ruler, the finished page is shown without it. The sequence is omitted if reduced motion or forced colors are requested.

## Interaction

The signature has to be held for 1.1 s, during which it is removed stroke by stroke. If it is released early, the strokes return at three times the speed.

The pointer is a disk of 6 px that grows to 12 px over interactive elements and is composited by difference, so that it inverts what lies beneath it. Works open without a transition. An earlier transition with blur and chromatic aberration was removed because its reversal within 0.08 s was perceived as vibration.

## Files

- [`opening.js`](../opening.js): the drawing, its timing and the pen
- [`style.css`](../style.css): the layout
- [`wall.js`](../wall.js): the interaction
- [`signature.svg`](../signature.svg): the outlines of the signature

The site uses no libraries. The tracing, the scripts for the figures and the tests are not included.

Signature and works © Yuvraj Chaudhary, except one photograph from a family archive. [Apfel Grotezk](https://github.com/collletttivo/apfel-grotezk) by Luigi Gorlero, Collletttivo, is used under the [SIL Open Font License](../type/OFL.txt).
