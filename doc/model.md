# Circulation Lab — Model

The mathematics behind Circulation Lab: planar vector fields, work and flux line integrals, divergence and scalar curl as limits, Green's theorem and Stokes' theorem. How the code is organised is in [implementation-notes.md](implementation-notes.md).

## Overview

Five screens, one idea each:

| Screen | Students manipulate | Students compare |
|---|---|---|
| **Work** — Same Destination, Different Work | endpoints A and B, the second path (or a path they draw), progress t | W₁(t) along the straight path with W₂(t) along the second path; the loop integral |
| **Gate** — Flux Through a Gate | gate centre, length, angle, normal direction | the flux ∫ F · n ds and the arrows of F · n along the gate |
| **Div & Curl** — Divergence vs. Curl | probe centre and size | net flux / area and circulation / area with ∇ · F and (∇ × F)z at the centre |
| **Green** — Green's Theorem by Cancellation | tiling, region shape, stage, selected cell | sum of cell circulations, outer boundary circulation, ∬ (∇ × F)z dA |
| **Stokes** — One Rim, Two Surfaces | cap shape, height, view angle | rim circulation with curl flux through the cap |

## Planar vector fields

Every plane screen picks its field \(\mathbf{F}(x, y) = (P, Q)\) from one library (`src/common/model/VectorMath.ts`). The first six are affine, so divergence and curl are constant; the last four vary from place to place, so a shrinking probe or a finer tiling has something to converge to.

| Key | \(\mathbf{F}(x, y)\) | \(\nabla \cdot \mathbf{F}\) | \((\nabla \times \mathbf{F})_z\) | Curl-free |
|---|---|---|---|---|
| `uniform` | \((1, 0)\) | \(0\) | \(0\) | yes |
| `source` | \((x, y)\) | \(2\) | \(0\) | yes |
| `rotation` | \((-y, x)\) | \(0\) | \(2\) | no |
| `halfRotation` | \((-y/2, x/2)\) | \(0\) | \(1\) | no |
| `shear` | \((y, 0)\) | \(0\) | \(-1\) | no |
| `gradient` | \((1 + x, y)\) | \(2\) | \(0\) | yes |
| `stretch` | \((x^3, y)\) | \(3x^2 + 1\) | \(0\) | yes |
| `mixed` | \((xy, x - y)\) | \(y - 1\) | \(1 - x\) | no |
| `waves` | \((\sin y, \cos x)\) | \(0\) | \(-\sin x - \cos y\) | no |
| `swirl` | \(e^{-r^2/2}(-y, x)\) | \(0\) | \((2 - r^2)e^{-r^2/2}\) | no |

`swirl` spins counterclockwise inside \(r = \sqrt{2}\) and clockwise outside it. The "curl-free" verdict is a fixed property of the field (`isConservative`), not a numerical test: all four curl-free fields are smooth on the whole plane, so they are gradients and their work is path independent.

Field arrows are sampled on a grid of spacing 0.5 over \([-2.5, 2.5]^2\) and scaled so the strongest vector on that grid is drawn 0.42 units long.

## Work

Path 1 is the segment \(\mathbf{r}_1(t) = A + t(B - A)\), \(t \in [0, 1]\). Path 2 is one of:

- **Half circle to the left** (default) or **to the right** of travel, with AB as a diameter.
- **Up, across and down**: up one unit from A, across to \(B + (0, 1)\), down to B, each leg a third of \(t\).
- **Your own path**: the polyline A → drawn points → B, traversed at constant speed. A new drawn point must be at least 0.05 from the previous one, and a stroke keeps at most 240 points. Starting a drag on the plot starts a new stroke; the pen grip extends the current one.

Readouts:

\[
W_i(t) = \int_0^t \mathbf{F}(\mathbf{r}_i(s)) \cdot \mathbf{r}_i'(s)\,ds, \qquad
\oint \mathbf{F} \cdot d\mathbf{r} = W_1(1) - W_2(1)
\]

(out along path 1, back along path 2), and whether the field is curl-free. For the curl-free fields the loop integral is zero for every second path, drawn ones included.

| Control | Range | Default | Step |
|---|---|---|---|
| Field | all 10 | `gradient` | — |
| Second path | left, right, up-across-down, drawn | left half circle | — |
| A | \(x \in [-1.5, 1.5]\), \(y \in [-0.8, 0.6]\) | \((-1, 0)\) | 0.05 (Shift 0.01) |
| B | same | \((1, 0)\) | 0.05 (Shift 0.01) |
| Progress \(t\) | \([0, 1]\) | 0 | 0.02 |

## Gate

A segment of length \(L\) centred at \((x, y)\) at angle \(\theta\), with ends \((x, y) \mp \tfrac{L}{2}(\cos\theta, \sin\theta)\) and unit normal \(\mathbf{n} = (-\sin\theta, \cos\theta)\) (negated by **Flip the normal**). The flux is

\[
\int_{\text{gate}} \mathbf{F} \cdot \mathbf{n}\,ds = L \int_0^1 \mathbf{F}\bigl(\mathbf{a} + t(\mathbf{b} - \mathbf{a})\bigr) \cdot \mathbf{n}\,dt .
\]

Nine arrows at the midpoints of nine equal parts of the gate show \(\mathbf{F} \cdot \mathbf{n}\) along \(\pm\mathbf{n}\).

| Control | Range | Default | Step |
|---|---|---|---|
| Field | all 10 | `uniform` | — |
| Length \(L\) | \([0.4, 2.4]\) | 1.4 | 0.1 |
| Centre \(x, y\) | \([-1.5, 1.5]\) each | \((0, 0)\) | 0.05 |
| Angle \(\theta\) | \([0°, 360°]\) | 0° | 5° |
| Flip the normal | on/off | off | — |

Dragging an end grip turns and resizes the gate about its fixed centre; the length is capped so both ends stay on the \([-2.5, 2.5]^2\) plane.

## Div & Curl

An axis-aligned square of side \(s\) (area \(A = s^2\)) centred at \((x, y)\), with edges ① bottom, ② right, ③ top, ④ left traversed counterclockwise. For each edge the sim computes the outward flux \(\int \mathbf{F} \cdot \mathbf{n}\,ds\) and the circulation \(\int \mathbf{F} \cdot d\mathbf{r}\), then

\[
\frac{1}{A}\oint \mathbf{F} \cdot \mathbf{n}\,ds \xrightarrow{s \to 0} \nabla \cdot \mathbf{F}(x, y), \qquad
\frac{1}{A}\oint \mathbf{F} \cdot d\mathbf{r} \xrightarrow{s \to 0} (\nabla \times \mathbf{F})_z(x, y),
\]

shown beside the exact values at the centre. For the affine fields the ratios equal the exact values at every size; for the last four fields they converge as \(s\) shrinks. Edge arrows share one scale, set by the largest of the four edge contributions.

**Predict, then reveal.** Before the readouts and edge arrows appear, students predict the sign (positive, zero, negative) of \(\nabla \cdot \mathbf{F}\) at the centre, or of \((\nabla \times \mathbf{F})_z\) when **Show circulation** is on. Values within \(10^{-9}\) of zero count as zero. The answer is judged at the moment of commitment; a new field or mode asks again, moving or resizing the square does not.

| Control | Range | Default | Step |
|---|---|---|---|
| Field | all 10 | `source` | — |
| Centre \(x, y\) | \([-1.25, 1.25]\) each | \((0.4, 0.3)\) | 0.05 |
| Side \(s\) | \([0.1, 1.6]\) | 1 | 0.1 slider; 0.05 per arrow key on the corner grip |
| Show circulation | on/off | off (flux) | — |

## Green

\[
\oint_{\partial R} \mathbf{F} \cdot d\mathbf{r} = \iint_R (\nabla \times \mathbf{F})_z\,dA
\]

\(R\) is the square \([-1, 1]^2\) (area 4) or, with **L-shaped region**, that square minus \([0, 1]^2\) (area 3). It is tiled with square cells of side \(1/d\), so \(4d^2\) cells (\(3d^2\) for the L), at most 64.

- **Stage 0:** each cell's oriented boundary, with its circulation written on it when there are at most 16 cells.
- **Stage 1:** shared interior edges, traversed in opposite directions by neighbouring cells, are crossed out.
- **Stage 2:** only the outer boundary \(\partial R\) remains.

Readouts give the sum of cell circulations, the cancellation of the shared pairs, the boundary circulation and \(\iint (\nabla \times \mathbf{F})_z\,dA\). Selecting a cell shows its neighbours' shared edges running the other way, and compares its circulation with the midpoint estimate \((\nabla \times \mathbf{F})_z(x_c, y_c)\,\Delta A\), \(\Delta A = 1/d^2\). **Reverse orientation** negates every circulation and integral.

Only the six fields with non-zero curl are offered: `halfRotation` (default), `rotation`, `shear`, `mixed`, `waves`, `swirl`.

| Control | Range | Default |
|---|---|---|
| Cells per unit \(d\) | 1–4 | 2 |
| L-shaped region | on/off | off |
| Stage | 0, 1, 2 (Back / Next) | 0 |
| Reverse orientation | on/off | off |

Changing \(d\) or the region shape clears the selected cell.

## Stokes

\[
\oint_{\partial S} \mathbf{F} \cdot d\mathbf{r} = \iint_S (\nabla \times \mathbf{F}) \cdot \mathbf{n}\,dS
\]

for \(\mathbf{F} = (-y/2, x/2, 0)\), whose curl is \(\hat{\mathbf{k}}\). The rim is the unit circle in \(z = 0\), so the rim circulation is \(\pi\) (counterclockwise seen from \(+z\); \(-\pi\) reversed). Three caps over the unit disk, with \(r = \sqrt{x^2 + y^2}\):

| Surface | Height |
|---|---|
| Paraboloid (default) | \(z = h(1 - r^2)\) |
| Dome | \(z = h\sqrt{1 - r^2}\) |
| Cone | \(z = h(1 - r)\) |

Because the curl is \(\hat{\mathbf{k}}\), \((\nabla \times \mathbf{F}) \cdot \mathbf{n}\,dS\) is the projected area element, so every cap at every height (including the flat disk, \(h = 0\)) has curl flux \(\pi\).

| Control | Range | Default | Step |
|---|---|---|---|
| Cap height \(h\) | \([0, 1.5]\) | 0.7 | 0.05 |
| View angle (yaw) | \([-75°, 40°]\), pitch fixed at 31° | −25° | 5° |
| Reverse orientation | on/off | off | — |

## Numerical methods

- **Line integrals** (work, gate flux, probe edges, cell and boundary circulation): composite Simpson's rule with 64 panels on each smooth piece; a drawn polyline uses 8 panels per segment. \(\mathbf{r}'(t)\) is a central difference with \(h = 10^{-6}\), kept inside the piece so it never straddles a corner. Exact to rounding for the polynomial fields on straight edges; very accurate for `waves` and `swirl`.
- **Curl integral (Green):** 3 × 3 Gauss–Legendre on each cell, exact for polynomials of degree 5 in each variable.
- **Curl flux (Stokes):** midpoint rule over 64 rings, \(\sum n_z \cdot 2\pi r \sqrt{1 + (dz/dr)^2}\,\Delta r\). Since \(n_z\sqrt{1 + (dz/dr)^2} = 1\) the integrand is \(2\pi r\), and the midpoint rule is exact for it, so the readout is \(\pi\) to rounding. The slope is evaluated with \(r\) clamped to \([10^{-6}, 1 - 10^{-6}]\) to avoid the cone apex and the dome's vertical edge.

## Simplifications and assumptions

- Every plane field is smooth on all of \(\mathbb{R}^2\). Singular fields (point vortex, \(1/r^2\) source) are left out, so "curl-free" always means "conservative" and Green's theorem needs no holes.
- The curl-free verdict is hard-coded per field, not measured.
- The Stokes screen uses one field and one rim; only the surface changes.
- All readouts are numerical; they agree with the exact values to the digits shown, not to machine precision.

## References

- No external data. The content follows the standard vector-calculus sequence of a multivariable calculus course (line integrals, flux, divergence and curl, Green's and Stokes' theorems), for example OpenStax *Calculus Volume 3*, chapter *Vector Calculus*.
