# Circulation Lab — Implementation Notes

How the code is organised and why. The mathematics, ranges and defaults are in [model.md](model.md).

## Architecture

Five screens, each a model of plain Properties and a view that draws one canvas plot:

| Folder | Screen | Model |
|---|---|---|
| `src/work/` | Work | `SameDestinationDifferentWorkModel` — endpoints, path kind, progress, drawn stroke |
| `src/gate/` | Gate | `FluxThroughAGateModel` — centre, length, angle, flip |
| `src/probe/` | Div & Curl | `DivergenceVsCurlModel` — centre, size, flux/circulation mode, `Prediction` |
| `src/green/` | Green | `GreensTheoremByCancellationModel` — field, L-shape, divisions, stage, flip, selected cell |
| `src/stokes/` | Stokes | `OneRimTwoSurfacesModel` — cap shape, height, yaw, flip |

The models hold only inputs. Every readout is computed on demand from the pure functions in `src/common/model/VectorMath.ts` (field library, `lineIntegral`, `polylinePath`, `pathBetween`, gate, probe, `tiledRegion`, `boundaryCirculation`, `curlIntegral`, caps, `stokesTotals`), so the tests exercise the mathematics without a view.

Shared view code in `src/common/`:

- `LabView.ts`: the screen shell (title, plot, control panel, Reset All, combo-box list layer), `PlotCanvas` (a `CanvasNode` repainted when any listed dependency, colour or the locale changes), `Plane` (model ↔ canvas mapping), slider/checkbox/combo/button helpers and `addPointDrag` (drag anywhere on the plot to move a point).
- `PointGrip.ts`: `addPointGrip`, a visible, focusable grip (Work A/B and pen, gate ends, probe corner) with pointer and keyboard drag.
- `FieldPlot.ts`: field-arrow grid, the field combo entries, superscripts on canvas.
- `Projection.ts`: orthographic projection for the Stokes cap.
- `GatedNode.ts`, `model/Prediction.ts`: predict-then-reveal (Div & Curl only).

## Key design decisions

- **`LabView.ts` stays identical to ContourExplorer's copy** apart from the sim prefix; `Projection.ts` is also shared with DoubleIntegralBuilder. That is why the grips live in a separate `PointGrip.ts`. Copy fixes across the sims rather than letting the files drift.
- **Integrals are computed, even where the answer is known.** The Stokes curl flux is integrated over 64 rings although it must equal π; the Green curl integral is quadrature, not `curl × area`. The readouts are evidence, so they come from the same numerics a student would trust.
- **Simpson per smooth piece.** `lineIntegral` splits a path at its declared `corners` and keeps the difference quotient for r′ inside each piece; integrating across a corner would smear the kink and break path independence for the detour and drawn paths. A drawn polyline has up to 242 vertices, so it uses 8 panels per segment instead of 64.
- **Exact edge pairing in `tiledRegion`.** Cells are built in integer grid coordinates, and an edge cancels when the key `"b:a"` of its reverse is already present. Only then are vertices mapped to \([-1, 1]^2\); matching floating-point world coordinates would miss pairs.
- **Selection is cleared in the model.** `GreensTheoremByCancellationModel` lazy-links `divisionsProperty` and `lShapeProperty` to reset `selectedCellProperty` (range −1…63), so a stale index never points at a different cell.
- **The prediction is judged when committed** (`Prediction.answeredAs`), so moving the probe after answering does not flip the verdict. It re-arms only on field or mode changes.
- **Drawing:** a plot drag calls `clearDrawing()` and then `draw(point, true)`, so every drag starts a new stroke; only the pen grip extends one. Pen keyboard moves are forced, so Shift+arrow steps (0.01, below `STROKE_MIN_STEP`) still add points.

## Query parameters and preferences

Declared and documented in `src/preferences/circulationLabQueryParameters.ts`.

| Parameter | Type (default) | Effect | Live preference? |
|---|---|---|---|
| `predictFirst` | boolean (`true`) | Div & Curl asks for the sign at the centre before showing the readouts and edge arrows. With it off, `DivergenceVsCurlScreenView` gates on `prediction.revealedProperty \|\| !predictFirst`, so the evidence shows at once, and the question, sign buttons and feedback are hidden. | Yes: Preferences → Simulation checkbox |

`main.ts` builds one `CirculationLabPreferencesModel` and passes it positionally to
`DivergenceVsCurlScreen`. The shared `Prediction.ts` and `GatedNode.ts` are untouched (they
stay identical across the math sims); the preference is applied in the view only. Reset All
does not touch preferences.

## Rendering

- Field arrows: `drawField` scales by `strongest(field)` over the sampling grid, so arrow length is relative within a field, not comparable between fields.
- Gate: end grips clamp the length so both ends stay within ±2.5, and the plot has a `clipArea` so a grip near the edge cannot grow the node's bounds and shift the layout.
- Green: cell labels are drawn only for at most 16 cells (`MAX_LABELLED_CELLS`); beyond that they overlap.
- Stokes: a 6 × 32 ring-sector mesh projected with `orthographic(yaw, 31, 126, [295, 276])`, painter-sorted by mean depth, then the rim, orientation arrows, normals and curl arrows. Horizontal drag turns it at 0.4° per pixel.
- Each screen passes a `listParent` to `LabView`, layered above the plot and panel so open combo lists are never clipped.

## Accessibility

| Screen | Pointer | Keyboard |
|---|---|---|
| Work | drag A, B or the pen grip; drag on the plot to draw a new stroke | arrows on A, B or the pen (0.05, Shift 0.01) |
| Gate | drag on the plot moves the centre; end grips turn and resize | plot drag target, end grips, sliders |
| Div & Curl | drag on the plot moves the centre; corner grip resizes | plot target; corner grip (offsets are summed, so each arrow key changes the side by 0.05); sliders; sign buttons |
| Green | click a cell to select it | arrow keys on the cell picker, Escape clears; Back/Next for stages |
| Stokes | horizontal drag turns the view | view-angle slider |

`LabView` sets `pdomOrder: [plot, panel, reset]` on an inner container. Each screen's summary (`LabScreenSummaryContent`) includes live `details` text; on Div & Curl the details withhold the measurements until the prediction is made, matching what `GatedNode` hides visually. Each screen has its own `*KeyboardHelpContent.ts`.

## Testing

- `tests/vector-math.test.ts`: divergence and curl against finite differences of F; exact path independence for the curl-free fields (preset paths and a drawn zigzag); probe ratios converging to the pointwise values; Green for the nonlinear fields; Stokes for every cap.
- `tests/work-drawing.test.ts`: stroke spacing, A → stroke → B, path independence for `gradient`, clear and reset.
- `tests/prediction.test.ts`: the shared `Prediction` (hidden until committed, judged at commit, re-arms, stops listening once disposed).
- `tests/probe-prediction.test.ts`: Div & Curl judges the divergence sign, then the curl sign, and stays revealed while the square moves.
- `tests/predict-first-preference.test.ts`: the `predictFirst` preference starts from its query parameter, and turning it off shows the Div & Curl evidence live.
- `tests/browser/plot-keyboard.spec.ts`: keyboard operation of the plot grips in a real browser.
