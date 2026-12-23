# AGENTS.md — Circulation Lab

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).

## Project

Circulation Lab (`circulation-lab`) teaches line integrals, flux and circulation, and the theorems of Green and Stokes. Every plane screen chooses its field from a combo box. The fields are uniform, source, rotation, half rotation, shear and gradient (constant divergence and curl), plus (x³, y), (xy, x − y), (sin y, cos x) and a swirl whose spin reverses at r = √2. In those last four, divergence or curl varies from place to place.

- **Work:** the straight path from A to B and a chosen second path (half circle to the left or right, up-across-down, or one the student draws). Move A or B by dragging or with the arrow keys. A drawn path runs A → stroke → B as a polyline (`polylinePath`): dragging on the plot starts a new stroke, and the drawing pen grip (arrow keys, or drag) extends it from its last point. Points closer than `STROKE_MIN_STEP` are skipped and a stroke keeps at most `STROKE_MAX_POINTS`. Clear drawing empties it. Readouts give W₁(t) and W₂(t), the loop integral (out along 1, back along 2) and whether the field is curl-free.
- **Gate:** a movable gate with adjustable length. Arrows along it show F · n. Drag anywhere to move its centre; drag either end grip (or use the arrow keys on it) to turn and resize it about the centre.
- **Div & Curl:** the square probe's net flux and circulation, each divided by area, beside the exact divergence and curl at the centre. Shrink the probe to watch the ratios converge, with the size slider or the upper-right corner grip (each arrow key changes the side by one step; Shift by a hundredth). Edge arrows are scaled by each edge's contribution.
- **Green:** a tiled region in the field. Cell circulations are written on the cells, shared edges cancel stage by stage (Back/Next), and readouts compare the boundary circulation with the curl integral (Gauss–Legendre on each cell). Click a cell, or use the arrow keys on the cell picker (Escape clears), to pick it out: its neighbours' shared edges are drawn running the other way, and readouts give its own circulation beside (∇ × F)z at its centre × ΔA. Changing the tiling clears the choice. The number of cells per unit is always whole, so the region keeps its area.
- **Stokes:** a paraboloid cap, dome or cone over the unit rim, with curl arrows on it. Turn it by dragging or with the slider. Its curl flux is computed and always equals the rim circulation, π.

## Key files

| File | Purpose |
|---|---|
| `src/common/PointGrip.ts` | `addPointGrip`: visible, keyboard-capable grip on a plot (Work endpoints and drawing pen, gate ends, probe corner); returns the grip so a view can hide it. Local to this sim, so `LabView.ts` stays identical to ContourExplorer's |
| `src/common/model/VectorMath.ts` | Field library (F, divergence, curl, conservative flag), `lineIntegral` (Simpson per smooth piece; a path may set its own panel count), the paths, `polylinePath` for drawn paths, the gate, `probeTotals`, `tiledRegion`, `boundaryCirculation`, `curlIntegral`, cap shapes, `stokesTotals` |
| `src/common/FieldPlot.ts` | Field arrows scaled to the strongest vector in view (`legibleTip` keeps weak nonzero ones visible), field combo-box entries, canvas text with superscripts |
| `src/common/LabView.ts` | Shared with Contour Explorer (kept identical apart from the prefix): layout, sliders, checkbox, `button`, `comboBox`, `PlotCanvas`, `Plane`, canvas helpers |
| `src/green/view/CellPickerHotkeyData.ts` | The cell picker's keys, shared by its listener and the keyboard-help dialog |
| `src/common/Projection.ts` | Orthographic projection, shared with Contour Explorer and Double Integral Builder |
| `tests/work-drawing.test.ts` | Drawing path 2: spacing, A → stroke → B, path independence for the gradient field, clear and reset |
| `tests/vector-math.test.ts` | Divergence and curl against F, path independence exactly for the curl-free fields (presets and a drawn zigzag), probe convergence, Green for nonlinear fields, Stokes for every cap |

## Predict, then reveal

Div & Curl asks for the sign of ∇ · F (or of (∇ × F)z in circulation mode) at the square's centre before measuring. The flux and circulation readouts and the edge arrows wait behind the gate. A new field or mode asks again, and announces the question rather than the totals; moving or resizing the square does not, so the feedback names the point that was judged (`judgedAtProperty`). Commit through `model.predict`, which records that point.

The `predictFirst` preference (`?predictFirst=false`, or Preferences → Simulation) turns the gate off: `DivergenceVsCurlScreenView` ORs it into the revealed state and hides the question. It is applied in the view so the shared files below stay identical.

`src/common/model/Prediction.ts` (the commitment and its verdict, judged when made; listed properties re-arm it) and `src/common/GatedNode.ts` (hides the evidence, on screen and in the PDOM, behind a dashed placeholder of the same size) are shared by the math sims. Keep the copies identical apart from the Colors import, and copy a fix to every sim that has them.

## Compliance carve-outs

None yet.

## Testing

See the shared Vitest setup (`vitest.config.ts`, `tests/setup.ts`) and `tests/memory-leak.test.ts` for disposal coverage. Add sim-specific unit tests under `tests/` as physics and UI logic land.

## Accessibility

Follow [Baton/ACCESSIBILITY.md](https://github.com/OpenLyceum/Baton/blob/main/ACCESSIBILITY.md): PDOM names, per-screen `*ScreenSummaryContent`, and keyboard-help content. Document any intentional deviations under Compliance carve-outs.
