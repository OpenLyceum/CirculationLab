# Implementation Notes — Circulation Lab

## Architecture & File Map

The simulation follows the standard SceneryStack bootstrap chain (`src/main.ts` imports `src/brand.ts` → `src/splash.ts` → `src/assert.ts` → `src/init.ts` first) and registers five independent screens:

| Screen package | Model | View | Keyboard help |
|---|---|---|---|
| `src/work/` | `SameDestinationDifferentWorkModel.ts` | `SameDestinationDifferentWorkScreenView.ts` | `SameDestinationDifferentWorkKeyboardHelpContent.ts` |
| `src/gate/` | `FluxThroughAGateModel.ts` | `FluxThroughAGateScreenView.ts` | `FluxThroughAGateKeyboardHelpContent.ts` |
| `src/probe/` | `DivergenceVsCurlModel.ts` | `DivergenceVsCurlScreenView.ts` | `DivergenceVsCurlKeyboardHelpContent.ts` |
| `src/green/` | `GreensTheoremByCancellationModel.ts` | `GreensTheoremByCancellationScreenView.ts` | `GreensTheoremByCancellationKeyboardHelpContent.ts` |
| `src/stokes/` | `OneRimTwoSurfacesModel.ts` | `OneRimTwoSurfacesScreenView.ts` | `OneRimTwoSurfacesKeyboardHelpContent.ts` |

Each screen directory also contains its `*Screen.ts` entry point (`SameDestinationDifferentWorkScreen.ts`, `FluxThroughAGateScreen.ts`, `DivergenceVsCurlScreen.ts`, `GreensTheoremByCancellationScreen.ts`, `OneRimTwoSurfacesScreen.ts`).

### Core & Shared Modules

- `src/CirculationLabConstants.ts`: Hoisted layout dimensions (`SCREEN_VIEW_MARGIN`, `PANEL_CORNER_RADIUS`, `PLOT_WIDTH = 590`, `PLOT_HEIGHT = 420`, `PLOT_MARGIN`, `PANEL_MIN_WIDTH`, `PANEL_GAP`, `TITLE_TO_PLOT_GAP`), field-grid constants (`FIELD_LIMIT`, `FIELD_STEP`, `LONGEST_ARROW`), gate defaults/bounds, `SIMPSON_PANELS`, and freehand stroke thresholds (`STROKE_MIN_STEP`, `STROKE_MAX_POINTS`).
- `src/CirculationLabColors.ts`: `ProfileColorProperty` definitions supporting default and Projector Mode color profiles.
- `src/CirculationLabNamespace.ts`: Simulation namespace registration.
- `src/common/model/VectorMath.ts`: Pure mathematical calculations—10-field library, `lineIntegral`, `polylinePath`, `pathBetween`, `gateGeometry`, `gateFlux`, `squareEdges`, `probeTotals`, `tiledRegion`, `boundaryCirculation`, `curlIntegral`, `capPoint`, `capNormal`, and `stokesTotals`.
- `src/common/LabView.ts`: Shared screen shell and widget helpers kept structurally aligned with `ContourExplorer` (`LabView`, `PlotCanvas`, `Plane`, `computed`, `format`, `slider`, `checkbox`, `comboBox`, `button`, `choice`, `addPointDrag`, and canvas helpers `line`, `arrow`, `dot`, `plotLabel`).
- `src/common/LabScreenSummaryContent.ts`: Extracted `ScreenSummaryContent` subclass instantiated by `LabView` with each screen’s play-area, control-area, interaction-hint, and live `details` properties.
- `src/common/PointGrip.ts`: Local `addPointGrip` factory building visible, focusable Scenery `Circle` grips with both `DragListener` and `KeyboardDragListener` support (returns the grip node so screens can toggle visibility). Kept separate from `LabView.ts` so `LabView.ts` stays aligned with `ContourExplorer`.
- `src/common/FieldPlot.ts`: Field-arrow grid renderer (`drawField`, `strongest`), `fieldChoices` combo-box descriptors, `canvasText` superscript converter, and `midpoint`.
- `src/common/Projection.ts`: Orthographic 3D projection (`orthographic`) shared with `ContourExplorer` and `DoubleIntegralBuilder`.
- `src/common/CirculationLabButtonOptions.ts`, `src/common/CirculationLabPanel.ts`, `src/common/CirculationLabScreenIcons.ts`: Shared button styling, panel wrapper, and home/navbar screen icons.

## Rendering & Geometry Details

- **Plot rendering (`PlotCanvas`):** Subclasses Scenery `CanvasNode` (`590 × 420` px) and repaints whenever any supplied model dependency, active color profile property, or `localeProperty` changes.
- **Green’s theorem edge pairing:** `tiledRegion` builds cells in integer grid coordinates first so opposite-direction shared edges match by exact string keys (`"${b}:${a}"`) before transforming vertices into world coordinates `[-1, 1]²`.
- **Stokes 3D view:** Projects a `6 × 32` ring-sector mesh of the chosen cap using `orthographic(yaw, 31, 126, [295, 276])` and painter-sorts faces by average projected depth before drawing the rim, orientation arrows, surface normals, and vertical curl arrows.
- **Combo-box layering:** Each screen passes a `listParent` `Node` to `LabView`, which places it above the plot, control panel, and Reset All button so open drop-down lists are never clipped.

## Interactive Handles & Keyboard Navigation

| Screen | Direct pointer interaction | Keyboard interaction |
|---|---|---|
| **Work** | Drag `A` or `B` `PointGrip`; in `freehand` mode, drag anywhere on the plot canvas to start/extend a stroke or drag the pen `PointGrip` | Tab to `A`, `B`, or (in `freehand` mode) the drawing pen `PointGrip` and move with arrow keys (`0.05` step; Shift+arrow `0.01` step, each step extending the stroke) |
| **Gate** | Drag anywhere on the plot (`addPointDrag`) to move the gate center; drag either end `PointGrip` to rotate and resize around the center (clamped to the plot plane; `plot.clipArea` prevents bounds growth) | Tab to the plot target for center `(x, y)` or either end `PointGrip`, or use the length, `x`, `y`, and angle sliders |
| **Div & Curl** | Drag anywhere on the plot (`addPointDrag`) to move the probe center; drag the upper-right corner `PointGrip` to resize about the center | Tab to the plot target or the corner `PointGrip` (horizontal and vertical offsets are summed so every arrow key changes side length by one step), or use the sliders |
| **Green** | Click any cell on the plot to select/deselect it | Focus the cell picker overlay and use arrow keys to step across adjacent cells (`Escape` clears selection); Back/Next buttons step cancellation stages |
| **Stokes** | Drag horizontally on the plot (`YAW_PER_PIXEL = 0.4`) to rotate the view | Use the View angle slider (and Surface, Cap height, Reverse orientation controls) |

## Accessibility, Localization & Preferences

- **PDOM structure:** `LabView` wraps `title`, `plot`, `panel`, `reset`, and `listParent` in an inner `content` `Node` and sets `pdomOrder: [config.plot, panel, reset]` on that container rather than directly on `ScreenView`.
- **Summaries & keyboard help:** Each screen supplies strings via `src/i18n/StringManager.ts` to `LabScreenSummaryContent` and pairs its `Screen` with a dedicated `*KeyboardHelpContent.ts` (`TwoColumnKeyboardHelpContent`).
- **Localization:** Supports dynamic locale switching via `src/i18n/strings_en.json`, `src/i18n/strings_es.json`, and `src/i18n/strings_fr.json`. Numeric readouts and axis ticks format through `Intl.NumberFormat(localeProperty.value, ...)`.
- **Preferences & query parameters:** `src/main.ts` enables Projector Mode, Interactive Highlights, and Dynamic Locale in `PreferencesModel`. Simulation-specific scaffolding lives in `src/preferences/CirculationLabPreferencesModel.ts`, `src/preferences/CirculationLabPreferencesNode.ts`, and `src/preferences/circulationLabQueryParameters.ts` (currently no custom sim preferences or public query parameters).

## Disposal & Memory Management

- Every screen model stores its Axon properties in a `readonly properties` tuple and disposes all of them in `dispose()`. (`GreensTheoremByCancellationModel` links `divisionsProperty` and `lShapeProperty` to clear `selectedCellProperty`, and all three are disposed together.)
- `PlotCanvas` unlinks every model, color, and locale dependency in its disposable callback.
- `addPointDrag`, `addPointGrip`, and screen-local overlays (`canvas` pencil, cell `picker`, Stokes `turn`) remove and dispose their input listeners and `Multilink` instances when disposed.

## Tooling & Testing

- **Runtime & stack:** Node `>=26` (`engines.node` and `devEngines.runtime`), TypeScript 7, Biome, Vite 8, SceneryStack 3, Knip (`npm run check:unused`), and dependency-cruiser (`npm run check:architecture`).
- **Unit & model tests (Vitest + happy-dom):**
  - `tests/setup.ts`: test environment setup.
  - `tests/vector-math.test.ts`: verifies analytical divergence/curl against finite differences, conservative path independence (presets and drawn zigzag), probe convergence, Green’s theorem on nonlinear fields, and Stokes’ theorem across all cap shapes.
  - `tests/work-drawing.test.ts`: covers freehand stroke spacing, `A → stroke → B` construction, path independence in the gradient field, clear, and reset.
  - `tests/memory-leak.test.ts` (with `tests/helpers/memoryLeak.ts`): verifies GC reclamation and disposal idempotency for all five screen models.
- **Policy & architecture tests:** `tests/architecture.node-test.ts` and `tests/biome-plugins.node-test.ts` (`npm run test:architecture`).
- **Browser, soak & fuzz tests (Playwright / Vitest):**
  - `tests/browser/plot-keyboard.spec.ts` (`npm run test:browser`): end-to-end keyboard interaction checks on plot controls.
  - `tests/soak/headless.soak.ts` (with `tests/helpers/headlessSoak.ts`) and `tests/soak/browser.spec.ts` (`npm run test:soak`).
  - `tests/fuzz/fuzz.spec.ts` (`npm run test:fuzz`, `test:fuzz:quick`, `test:fuzz:long`).
