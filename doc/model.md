# Model — Circulation Lab

Circulation Lab models planar vector fields, line integrals, flux, divergence, scalar curl, Green’s theorem, and Stokes’ theorem across five interactive screens.

## Planar Vector Field Library

All four planar screens draw from a shared library of ten smooth vector fields \(\mathbf{F}(x, y) = (P(x, y), Q(x, y))\). The first six are affine fields with constant divergence and scalar curl; the last four have spatially varying divergence, curl, or both, so shrinking probes and subdividing cells show genuine convergence.

| Key | Formula \(\mathbf{F}(x, y)\) | Divergence \(\nabla \cdot \mathbf{F}\) | Scalar curl \((\nabla \times \mathbf{F})_z\) | Conservative (\(\nabla \times \mathbf{F} = 0\)) |
|---|---|---|---|---|
| `uniform` | \((1, 0)\) | \(0\) | \(0\) | Yes |
| `source` | \((x, y)\) | \(2\) | \(0\) | Yes |
| `rotation` | \((-y, x)\) | \(0\) | \(2\) | No |
| `halfRotation` | \((-y/2, x/2)\) | \(0\) | \(1\) | No |
| `shear` | \((y, 0)\) | \(0\) | \(-1\) | No |
| `gradient` | \((1 + x, y)\) | \(2\) | \(0\) | Yes |
| `stretch` | \((x^3, y)\) | \(3x^2 + 1\) | \(0\) | Yes |
| `mixed` | \((xy, x - y)\) | \(y - 1\) | \(1 - x\) | No |
| `waves` | \((\sin y, \cos x)\) | \(0\) | \(-\sin x - \cos y\) | No |
| `swirl` | \(e^{-r^2/2}(-y, x)\), \(r^2 = x^2 + y^2\) | \(0\) | \((2 - r^2)e^{-r^2/2}\) | No |

Notice that `swirl` reverses its local spin across the circle \(r = \sqrt{2}\).

---

## Screen Models

### 1. Work (`Same Destination, Different Work`)

Compares the work done by a chosen planar field along two paths connecting endpoints \(A = (x_A, y_A)\) and \(B = (x_B, y_B)\):

- **Path 1 (fixed shape):** Straight segment \(\mathbf{r}_1(t) = A + t(B - A)\), \(t \in [0, 1]\).
- **Path 2 (selectable):**
  - **Half circle to the left** (`upperArc`, default): semicircle with diameter \(AB\) curving to the left of travel from \(A\) to \(B\).
  - **Half circle to the right** (`lowerArc`): semicircle with diameter \(AB\) curving to the right of travel.
  - **Up, across and down** (`detour`): three-leg piecewise-linear path rising \(+1\) in \(y\) from \(A\), crossing to \((x_B, y_B + 1)\), and dropping \(-1\) in \(y\) to \(B\), with corners at \(t = 1/3, 2/3\).
  - **Your own path** (`freehand`): a user-drawn polyline \(A \to \text{stroke} \to B\) parameterized at constant arc-length speed. Drawn pointer points require at least \(0.05\) plane units of spacing from the previous vertex (`STROKE_MIN_STEP`, bypassed on the first stroke point and on pen-grip keyboard nudges) and retain up to \(240\) vertices (`STROKE_MAX_POINTS`).

**Computed quantities:**

- Partial work along each path up to progress \(t \in [0, 1]\):
  \[
  W_1(t) = \int_0^t \mathbf{F}(\mathbf{r}_1(s)) \cdot \mathbf{r}_1'(s)\,ds, \qquad W_2(t) = \int_0^t \mathbf{F}(\mathbf{r}_2(s)) \cdot \mathbf{r}_2'(s)\,ds.
  \]
- Full closed-loop circulation (out along Path 1, back along Path 2):
  \[
  \oint \mathbf{F} \cdot d\mathbf{r} = W_1(1) - W_2(1).
  \]
- **Conservative verdict:** Reports whether \(\nabla \times \mathbf{F} = 0\) everywhere (exact path independence for `uniform`, `source`, `gradient`, and `stretch`).

**Controls, ranges, and defaults:**

| Control | Range | Default | Step |
|---|---|---|---|
| Vector field | All 10 fields | `gradient` | — |
| Second path | `upperArc`, `lowerArc`, `detour`, `freehand` | `upperArc` | — |
| Endpoint \(A\) | \(x \in [-1.5, 1.5]\), \(y \in [-0.8, 0.6]\) | \((-1, 0)\) | \(0.05\) (Shift: \(0.01\)) |
| Endpoint \(B\) | \(x \in [-1.5, 1.5]\), \(y \in [-0.8, 0.6]\) | \((1, 0)\) | \(0.05\) (Shift: \(0.01\)) |
| Path progress \(t\) | \([0, 1]\) | \(0\) | \(0.02\) |

---

### 2. Gate (`Flux Through a Gate`)

Measures flux across a movable, rotatable, resizable straight segment of length \(L\) centered at \((x, y)\) at orientation angle \(\theta\):

- **Endpoints:** \(\mathbf{a}, \mathbf{b} = (x, y) \mp \tfrac{L}{2}(\cos\theta, \sin\theta)\).
- **Unit normal:** Left-hand normal \(\mathbf{n} = (-\sin\theta, \cos\theta)\), negated when **Flip the normal** is checked.
- **Flux:**
  \[
  \int_{\text{gate}} \mathbf{F} \cdot \mathbf{n}\,ds = L \int_0^1 \mathbf{F}\!\bigl(\mathbf{a} + t(\mathbf{b} - \mathbf{a})\bigr) \cdot \mathbf{n}\,dt.
  \]
- Nine sample arrows placed at midpoints along the gate show local normal components \(\mathbf{F} \cdot \mathbf{n}\) pointing along \(\pm\mathbf{n}\), scaled relative to the strongest field vector on the plot grid.

**Controls, ranges, and defaults:**

| Control | Range | Default | Step |
|---|---|---|---|
| Vector field | All 10 fields | `uniform` | — |
| Gate length \(L\) | \([0.4, 2.4]\) | \(1.4\) | \(0.1\) |
| Gate center \(x, y\) | \([-1.5, 1.5] \times [-1.5, 1.5]\) | \((0, 0)\) | \(0.05\) |
| Gate angle \(\theta\) | \([0^\circ, 360^\circ]\) | \(0^\circ\) | \(5^\circ\) |
| Flip the normal | boolean | `false` | — |

Dragging either end grip rotates and resizes the gate around its fixed center while keeping both endpoints inside the \([-2.5, 2.5]^2\) plot plane.

---

### 3. Div & Curl (`Divergence vs. Curl`)

Places an axis-aligned square probe of side length \(s\) (area \(A = s^2\)) centered at \((x, y)\) with four counterclockwise edges ①–④ (bottom, right, top, left) and outward unit normals \(\mathbf{n}\) (each edge tangent rotated \(90^\circ\) clockwise).

- Computes each edge’s outward flux \(\int \mathbf{F} \cdot \mathbf{n}\,ds\) and counterclockwise circulation \(\int \mathbf{F} \cdot d\mathbf{r}\), their totals \(\oint \mathbf{F} \cdot \mathbf{n}\,ds\) and \(\oint \mathbf{F} \cdot d\mathbf{r}\), and the area-normalized ratios:
  \[
  \frac{1}{A}\oint \mathbf{F} \cdot \mathbf{n}\,ds \xrightarrow{s \to 0} \nabla \cdot \mathbf{F}(x, y), \qquad
  \frac{1}{A}\oint \mathbf{F} \cdot d\mathbf{r} \xrightarrow{s \to 0} (\nabla \times \mathbf{F})_z(x, y).
  \]
- Displays the exact pointwise \(\nabla \cdot \mathbf{F}(x, y)\) and \((\nabla \times \mathbf{F})_z(x, y)\) at the probe center alongside the ratios.
- Edge arrows are scaled proportionally to each edge’s signed contribution on a shared scale across the four sides.

**Controls, ranges, and defaults:**

| Control | Range | Default | Step |
|---|---|---|---|
| Vector field | All 10 fields | `source` | — |
| Probe center \(x, y\) | \([-1.25, 1.25] \times [-1.25, 1.25]\) | \((0.4, 0.3)\) | \(0.05\) |
| Probe side length \(s\) | \([0.1, 1.6]\) | \(1\) | \(0.1\) |
| Show circulation on edges | boolean (off = flux, on = circulation) | `false` | — |

---

### 4. Green (`Green’s Theorem by Cancellation`)

Demonstrates Green’s theorem,
\[
\oint_{\partial R} \mathbf{F} \cdot d\mathbf{r} = \iint_R (\nabla \times \mathbf{F})_z\,dA,
\]
by tiling a domain \(R\) with square cells of side \(1/d\) (area \(\Delta A = 1/d^2\)) and cancelling shared interior edges stage by stage.

- **Domains:** The square \([-1, 1] \times [-1, 1]\) (area \(4\)) or an L-shaped region obtained by removing the upper-right quadrant \([0, 1] \times [0, 1]\) (area \(3\)).
- **Available fields:** The six non-conservative fields with nonzero curl (`halfRotation` default, `rotation`, `shear`, `mixed`, `waves`, `swirl`).
- **Cancellation stages:**
  - **Stage 0 (Cell circulations):** Draws each cell’s oriented boundary and labels its individual circulation when the cell count is at most \(16\).
  - **Stage 1 (Cancel shared pairs):** Highlights every interior shared edge traversed in opposite directions by adjacent cells with a cross-out mark, alongside the surviving outer boundary.
  - **Stage 2 (Outer boundary):** Shows only the surviving oriented outer boundary \(\partial R\).
- **Cell inspection:** Clicking or keyboard-selecting a cell highlights it and draws its neighbors’ opposite-direction shared edges, comparing the cell’s exact circulation \(\oint_{\partial C} \mathbf{F} \cdot d\mathbf{r}\) against the midpoint estimate \((\nabla \times \mathbf{F})_z(x_c, y_c)\,\Delta A\). Changing the tiling clears the selection.
- **Readouts:** Sum of all cell circulations, shared-pair cancellation identity \(N_{\text{shared}} \times (w - w) = 0\), outer boundary circulation \(\oint \mathbf{F} \cdot d\mathbf{r}\), double curl integral \(\iint (\nabla \times \mathbf{F})_z\,dA\), and the selected cell’s circulation and curl estimate. Reversing orientation negates every circulation and integral.

**Controls, ranges, and defaults:**

| Control | Range | Default | Step |
|---|---|---|---|
| Vector field | 6 rotational fields | `halfRotation` | — |
| Use an L-shaped region | boolean | `false` | — |
| Cells per unit \(d\) | \(\{1, 2, 3, 4\}\) (up to \(64\) cells) | \(2\) | \(1\) |
| Stage | \(0, 1, 2\) (Back / Next buttons) | \(0\) | \(1\) |
| Reverse orientation | boolean | `false` | — |
| Selected cell | \(-1\) (none) or cell index | \(-1\) | — |

---

### 5. Stokes (`One Rim, Two Surfaces`)

Demonstrates Stokes’ theorem,
\[
\oint_{\partial S} \mathbf{F} \cdot d\mathbf{r} = \iint_S (\nabla \times \mathbf{F}) \cdot \mathbf{n}\,dS,
\]
for the 3D vector field \(\mathbf{F}(x, y, z) = (-y/2, x/2, 0)\), whose curl is the constant vertical vector \(\nabla \times \mathbf{F} = (0, 0, 1)\).

- **Shared boundary:** The unit circle \(x^2 + y^2 = 1\) in \(z = 0\), giving rim circulation \(\oint \mathbf{F} \cdot d\mathbf{r} = \pm \pi\) (positive counterclockwise viewed from \(+z\), reversed when **Reverse orientation** is checked).
- **Surfaces over the unit disk (\(r = \sqrt{x^2 + y^2} \le 1\)):**
  - **Paraboloid cap** (`paraboloid`, default): \(z = h(1 - r^2)\)
  - **Dome** (`dome`): \(z = h\sqrt{1 - r^2}\)
  - **Cone** (`cone`): \(z = h(1 - r)\)
- Because \(\nabla \times \mathbf{F} = \hat{\mathbf{k}}\), the integrand \((\nabla \times \mathbf{F}) \cdot \mathbf{n}\,dS\) equals the signed projected area element \(\pm\,dx\,dy\), so the curl flux through the flat disk and through every cap shape and height equals the rim circulation \(\pm\pi\).

**Controls, ranges, and defaults:**

| Control | Range | Default | Step |
|---|---|---|---|
| Surface | `paraboloid`, `dome`, `cone` | `paraboloid` | — |
| Cap height \(h\) | \([0, 1.5]\) | \(0.7\) | \(0.05\) |
| View angle (yaw) | \([-75^\circ, 40^\circ]\) (fixed pitch \(31^\circ\)) | \(-25^\circ\) | \(5^\circ\) |
| Reverse orientation | boolean | `false` | — |

---

## Numerical Methods & Simplifications

- **Line and edge integrals:** Computed using composite Simpson’s rule (`SIMPSON_PANELS = 64` panels per smooth segment; `8` panels per straight segment of a freehand polyline). Path derivatives \(\mathbf{r}'(t)\) use finite differences with \(h = 10^{-6}\) clamped inside each smooth piece between declared corners.
- **Curl double integral (Green):** Evaluated per cell using a \(3 \times 3\) Gauss–Legendre quadrature rule (exact for polynomials up to degree \(5\) in each variable, and high-order accurate for the trigonometric and Gaussian fields).
- **Curl surface flux (Stokes):** Numerically integrated over \(64\) concentric radial rings using the unit surface normal \(\mathbf{n}\) and annular area element \(2\pi r \sqrt{1 + (dz/dr)^2}\,dr\). To avoid derivative singularities at the cone apex (\(r = 0\)) and dome equator (\(r = 1\)), the slope evaluation clamps \(r \in [10^{-6}, 1 - 10^{-6}]\).
- **Field arrow display:** Arrows are sampled on \([-2.5, 2.5]^2\) with spacing \(0.5\) and scaled relative to the largest vector magnitude on that grid so the longest drawn arrow has length \(0.42\) model units (`FIELD_LIMIT`, `FIELD_STEP`, `LONGEST_ARROW`).
- **Smoothness assumption:** Every planar field in the library is smooth on \(\mathbb{R}^2\); singular fields (such as \(1/r^2\) point sources or vortices) are intentionally omitted so Green’s theorem holds without holes or branch cuts.
