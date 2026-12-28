# yuvrajchaudhary.com

[yuvrajchaudhary.com](https://yuvrajchaudhary.com) is a single wall of drawings, paintings and photographs. In a new tab it opens with a four-second animation: a construction drawing of the page, computed from its own layout, is drawn in red, the works appear in it, and the signature is written as the drawing clears.

The last line of the page reads *math & art*. The wall shows the art. The drawing shows the math that places it, once, and is then removed.

https://github.com/user-attachments/assets/11bbd054-19d3-43f8-868a-13ffce7b5e67

*The signature is held down and unwrites itself, the wall goes out, the opening plays. The disc is the pointer. Window of 1512 × 860 pixels, 60 frames per second, real time.*

## The wall

Nineteen works and six words hang on a grid of nine columns; a word stands for an album. Every work has the same area. One of width $w$ and height $h$ is shown at

```math
w' = S\sqrt{w/h}, \quad h' = S\sqrt{h/w} ,
```

so that $w'h' = S^2$ and aspect ratio does not decide how large a work appears. A justified row, the common alternative, fixes the height, and would give the widest work here three times the area of the narrowest. Works hang on the center line of their row, and the outer columns are flush with the edges of the wall.

$S$, the side of a square work, is the module. In windows wider than 1000 and higher than 500 pixels a place is $2.475 S$ wide and $2S$ high, the type is $0.205 S$ but at least 11 pixels, and the ink of the signature is $S$ high. With $W$ and $H$ the window in pixels,

```math
S = \min\big( [\,1\,\mathrm{rem} + 0.026\,W\,]_2,\ \lfloor R \rfloor_2 \big),
```

```math
R = \min\big( R_x,\ \max(2\,\mathrm{rem},\ R_y) \big),
```

```math
\begin{aligned}
R_x &= \frac{0.94\,W}{9 \cdot 2.475}, \\[6pt]
R_y &= \frac{H - 0.04\min(W,H)}{8} .
\end{aligned}
```

$R_x$ is the room for nine columns, $R_y$ that for four rows, the last of them text. $[x]_2$ is the nearest even number and $\lfloor x \rfloor_2$ the next lower one: with an even $S$, the center line and the edges of a square fall on whole pixels. The other heights are rounded too, so on a laptop areas deviate from $S^2$ by up to 3%.

Narrower windows have six columns, or still nine if they are low, and four below 600 pixels. Since 25 is not a multiple of 9, 6 or 4, the last row always has a gap, and the signature hangs in it.

All text is set in capitals of Apfel Grotezk, tracked by 0.04 em, in a single gray. The face was chosen for its wide capitals, on average 0.81 times as wide as high; a narrower one, at 0.72, looked tall at this size. The dot under three of the works marks a medal.

## The drawing

<picture><source media="(prefers-color-scheme: dark)" srcset="drawing-dark.png"><img src="drawing-light.png" alt="The page at 1512 by 860 pixels covered by its construction drawing in red: rulers, grid, dimensions, two profiles of coverage, the enlarged signature running out of the lower right corner."></picture>

*The drawing after 1.5 seconds; its notes are legible at full size. The last numbers at the lower left are still counting, and the empty frame in the third row belongs to a photograph that has flickered twice and is about to stay.*

The drawing is SVG, computed in the visitor's window from the page as it is laid out there: 1,514 parts at 1512 × 860, 470 on a phone. *Window* is the axes, the edges of the wall and the grid. *Cover* is how much of each column and row of pixels is taken up by works, words and signature, two projections of the page at right angles; either one adds up to 4.8% of the window. *Frames* are the outlines of the works, with the square of equal area dashed and the deviation from $S^2$ written below. *Strokes* and *Ink* take the signature apart: its strokes laid straight, the four longest with the width of the pen, and its ink column by column.

The signature appears a second time, enlarged. The center of the enlargement is the point where the slant of stroke 13, the stem of the h, meets the right edge of the wall. A homothety maps every line through its center onto itself, so the two signatures share both the slant and the edge. The factor, 4.46 at this size, puts the foot line of the large one on a multiple of $S/2$ from the top of the wall, where the foot lines of the rows also lie.

A note that would touch a work, a word, a stroke or another note is left out. Horizontal and vertical lines are snapped to the physical pixels of the screen.

Red was compared with azure, magenta and ultraviolet, on white and on black. Two thirds of the chroma in the works is orange, ochre and brown. Azure, the complement, is the weakest of the four in thin lines and quotes the blueprint. Magenta recalls the guide lines of design software. Ultraviolet was the runner-up. Red is related to the works, several of which are sketchbook pages with notes in red, and it stays distinct from the gray and black of the page. Its cost is that red-blind visitors see it darker on black, at 3.7 : 1 instead of 5.6 : 1.

## The four seconds

<picture><source media="(prefers-color-scheme: dark) and (max-width: 600px)" srcset="score-dark-phone.svg"><source media="(prefers-color-scheme: dark)" srcset="score-dark.svg"><source media="(max-width: 600px)" srcset="score-light-phone.svg"><img src="score-light.svg" alt="A score of the opening over four seconds. Each moving part is a thin horizontal line from its arrival to its departure, in seven red groups; below them the works, some preceded by one or two short flashes, and two staircases, the strokes of the red and of the final signature."></picture>

*Each line is one part, from arrival to departure. The short dashes are works that flicker before they stay. The two staircases are the red and the final signature, one stroke or dot to a step. The line that outlasts the others under Measures is the slant. The small overview at the upper right of the drawing is left out.*

https://github.com/user-attachments/assets/991ff807-1c29-4a05-8d73-d9138d0efa08

*The wall goes out and the opening plays, at a quarter of the speed.*

Four fifths of the drawing are on the page for 0.7 seconds, long enough to recognize a construction drawing and too short to read one.

It runs on a clock of its own. With $\tau$ the time of the visitor and $t$ the time of the drawing, both in seconds,

```math
\frac{dt}{d\tau} = \min\big(1,\ 0.3 + 1.27\,(t - 0.05)\big)
```

from $t = 0.05$ on. After that first moment at full speed the drawing drops to 0.3 and accelerates exponentially until, one second in, it runs at full speed again; from then on $\tau = t + 0.40$. The slow start replaces a pause, which would have looked like loading. All times on this page are in $\tau$ unless $t$ is named.

Parts arrive from the rim of the window inwards. Most lines grow along their length with a quintic ease-out; a part takes 0.2 seconds at the median. The columns of *Cover* and *Ink* overshoot like a damped spring. Frames close from their corners, from the middle of their sides, or in one turn around, starting 22% too large. Numbers count up; notes are typed or flicker on. The large signature is written meanwhile, and its measurements follow the pen.

A work appears once its own frame is drawn, after up to two false starts of 20 to 70 milliseconds. It fades in, is wiped from the left, or opens from its middle, upright or sideways.

A frame leaves as soon as its work stands, and the measurements of the signature leave from left to right. Most of the rest leaves toward the signature, the nearest last. With $d$ the distance from the middle of the signature, $q = \max(0, 1 - d/0.886W)$ and $U$ uniform on $[0, 1]$, such a part begins to go at

```math
t = 1.11 + 0.52\,q^{1.3} + 0.07\,U .
```

Lines shrink toward their point nearest to the signature, the columns of *Cover* sink back to their base, notes fade. Arrival leads the eye to the middle, departure to the signature, which is being written by then.

The order of the groups is fixed. A delay of up to 0.07 in $t$ for most parts, the duration of each, and the way a frame or a work appears are random, drawn once before the start.

All red is gone after 2.4 seconds, except the slant. The slant does not run on $t$ but on the share of the signature that is written. Its upper end reaches the tip of stroke 13 as the pen sets down there and then moves with the pen; its lower end arrives at the foot as the stroke is finished, after 2.7 seconds. Pen and line read the same variable, so they coincide in every frame.

## The signature

<picture><source media="(prefers-color-scheme: dark)" srcset="line-dark.svg"><img src="line-light.svg" alt="A close-up of the middle of the signature. Pairs of points face each other along both sides of every stroke, joined by short red ribs, with a red line through their middles."></picture>

*Detail. The points are those of the file. The red line is the middle of facing points, the ribs are the width of the pen.*

The signature was written in ink, digitized at 2331 × 1179 pixels and traced: 268 points along 22 strokes were read off that picture and then corrected against the ink. Let $D$ be its darkness, from 0 to 1, $D_\sigma$ a slightly blurred copy, $\mathbf n$ the normal of a curve $\mathbf p$ and $u$ the offset along it. The centroid of the ink across the line is

```math
m = \frac{\sum_{|u| \le r} u\,g(u)}{\sum_{|u| \le r} g(u)},
```

```math
g(u) = D_\sigma(\mathbf p + u\,\mathbf n)\, e^{-\frac32 (u/r)^2}.
```

Smoothed along the stroke to $\bar m$, it moves the curve:

```math
\mathbf p \leftarrow \mathbf p + \lambda\,\bar m\,\mathbf n .
```

Long lines take four passes with $\lambda = 0.8$ and $r = 4$ pixels, letters two with $0.35$ and $2.5$; a smoothing spline is fitted at the end. The width of the pen is an integral and not a threshold,

```math
b(s) = \int_{-\alpha}^{\beta} D\big(\mathbf p(s) + u\,\mathbf n(s)\big)\,du ,
```

with $\alpha$ and $\beta$ the distances to the end of the ink or, between letters, halfway to the next line. The gray rim of a hairline thus counts for the ink it holds. Where another stroke crosses a long line, the width is interpolated from both sides.

Four changes were made to the measured shape. No line is thinner than 1.3 pixels of the picture. Long strokes taper where the pen lifts. The width varies by a further 5% of smoothed noise, to keep the edge of a line on paper. And stroke 12, the long line under the letters, was leveled and given a flat lower edge; its deviation, smoothed, was subtracted from everything around it, so the letters move with it and none gets a kink.

The outline of a stroke runs up one side of the pen and back down the other with equal point counts, so the script on the page recovers middle and width from the file alone. All 27 outlines, 22 strokes and 5 dots, are closed uniform quadratic B-splines on a grid 8000 units wide.

On the wall, the last letter and not the bounding box is flush with the right edge; the tail, 9.4% of the ink, runs into the margin. The picture is cropped so that the lower edge of stroke 12 lies at exactly half its height. At every even height it falls between two rows of pixels, on the line on which the words stand.

## The hand

<picture><source media="(prefers-color-scheme: dark) and (max-width: 600px)" srcset="pen-dark-phone.svg"><source media="(prefers-color-scheme: dark)" srcset="pen-dark.svg"><source media="(max-width: 600px)" srcset="pen-light-phone.svg"><img src="pen-light.svg" alt="Above, the signature in gray with its strokes numbered and a red point wherever the pen is at each sixtieth of a second: far apart on the great curves, close together in the letters. Below, the speed of the pen over the same two and a half seconds, one hill for each stroke with a notch where it turns."></picture>

*The pen at every sixtieth of a second, and its speed over the same intervals. The notches in strokes 5, 11, 12 and 20 are their turns; the small steps come from the polyline on which curvature is measured. The points on the axis are the dots of the signature.*

Strokes are written one after another, in an order read off the ink. In units of the file, a stroke of length $L$ takes $L^{0.69}$, a dot 9, and a lift over a distance $d$ takes $8 + \sqrt d$, the last one 1.7 times that. The sum is scaled to 1.84 seconds, 16% of it lifts. Within a stroke, with $\kappa$ the curvature at arc length $s$, the pen moves at

```math
v(s) \propto \frac{\left(0.4 + \sin \pi s / L\right)^{0.7}}{\left(\kappa(s) + \kappa_0\right)^{0.26}},
```

with $1/\kappa_0$ equal to 0.35 widths of the signature, which keeps the speed finite where the line is straight.

The terms have counterparts in the study of motor control. Duration that grows more slowly than length is the isochrony of drawing movements [1]. Speed that falls with a power of curvature is the two-thirds law, with an exponent of 1/3 for tangential speed [2]. A single hill between two rests is the profile of a smooth reaching movement [3], except that this pen lands and leaves in motion, at about 40% of its cruising speed. The constants were set by eye, on film, and not fitted to a recording.

Over the last 13% before the final dot, speed falls linearly with the share written, to 0.35 of what it was. After a rest of 0.3 seconds the dot is set in 0.2.

A half-written stroke is drawn as its own outline, cut on both sides at the same arc length of the middle line. An animated dash would need a line of constant width, and a moving mask would uncover a stroke too early where it crosses itself.

## Rendering

The opening is one function, `render(t, clock)`, of the time of the drawing and that of the visitor. Once the random values are drawn, the state of every part follows from these two and not from the previous frame, so any moment can be rendered alone. The tests and the figures on this page rely on that.

Lines of the same layer, color and weight share one path, which makes six elements of 1,264 parts. In the busiest frames about 100 attributes are written instead of 1,340, in about one millisecond of script.

Everything is slowest when a browser does it for the first time, so five moments are rendered invisibly beforehand. The clock then waits until three frame intervals in a row each differ by less than 4 milliseconds from the one before, for half a second at most. Its steps are capped at 40 milliseconds: after a stall the drawing continues where it was and does not jump.

The opening begins when all nineteen works are decoded. If that takes more than a second, the ruler of the drawing appears first, without numerals, and fills with the files. If the opening cannot begin in time, or fails, the finished wall is shown.

There is no animation library, and the scripts are served as they were written.

## Holding, pointing, opening

Held for 1.1 seconds, the signature unwrites itself. Each stroke disappears from its beginning, in the order of writing, except stroke 12, which goes last because the letters stand on it. Released early, the strokes return at three times the speed. Once it is gone, the works and words flicker out from the edges inwards, off, on at reduced opacity, off, and the opening begins again.

The pointer is a disc of 6 pixels, and of 12 over anything that can be pressed; 8 went unnoticed while the hand moved, 16 drew attention to itself. It is composited by difference, $c' = |1 - c|$ in each channel, so it inverts what it lies on. Over middle gray, where $c \approx c'$, it nearly vanishes. The remedy would be an outline, and outlines were ruled out for the finished page. With a mouse the hit area of a work is its visible edge; the larger target for fingers is switched off. The pointer is hidden while the opening plays.

Words that can be pressed go from 8.2 : 1 on white, or 11 : 1 on black, to 21 : 1 in 0.2 seconds. Selected text is inverted. With a mouse, a work opens when the button goes down, without a transition; its file is fetched and decoded from the moment the pointer enters.

## Rejected

- Works that snap into focus out of a blur, with chromatic aberration and film grain. The effect drew more attention than the work.
- The blurred wall behind an opened work. An empty ground does the same without an effect.
- Titles and dates. The wall shows only the works.
- An album represented by one of its pictures. Nothing says that there is more behind it.
- Outlines and underlines for links and focus. On the keyboard, the other works step back instead.
- The large signature shrinking onto the small one. At the end nothing should move but the pen.

## Fallbacks

With reduced motion or forced colors there is no opening. Without scripts every work is a link to its file. All works have alternative text.

## Files

[`index.html`](../index.html) is the wall, [`style.css`](../style.css) its sizes and colors, [`wall.js`](../wall.js) the opened works, albums, pointer and holding, [`opening.js`](../opening.js) the drawing, the hand and the four seconds, [`signature.svg`](../signature.svg) the traced signature. The repository contains only what is served, not the tracing, the script behind the figures or the tests.

Signature and works © Yuvraj Chaudhary, except one photograph from a family archive. Typeface: [Apfel Grotezk](https://github.com/collletttivo/apfel-grotezk) by Luigi Gorlero, Collletttivo, under the [SIL Open Font License](../type/OFL.txt).

## References

1. P. Viviani and G. McCollum, “The relation between linear extent and velocity in drawing movements”, *Neuroscience* 10 (1983). [doi:10.1016/0306-4522(83)90094-5](https://doi.org/10.1016/0306-4522%2883%2990094-5)
2. F. Lacquaniti, C. Terzuolo and P. Viviani, “The law relating the kinematic and figural aspects of drawing movements”, *Acta Psychologica* 54 (1983). [doi:10.1016/0001-6918(83)90027-6](https://doi.org/10.1016/0001-6918%2883%2990027-6)
3. T. Flash and N. Hogan, “The coordination of arm movements: an experimentally confirmed mathematical model”, *Journal of Neuroscience* 5 (1985). [doi:10.1523/JNEUROSCI.05-07-01688.1985](https://doi.org/10.1523/JNEUROSCI.05-07-01688.1985)
