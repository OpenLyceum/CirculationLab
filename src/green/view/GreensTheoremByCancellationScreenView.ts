import { Range } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { DragListener, HBox, HotkeyData, KeyboardListener, Node, Rectangle } from "scenerystack/scenery";
import type { ScreenViewOptions } from "scenerystack/sim";
import { Utterance } from "scenerystack/utterance-queue";
import { PLOT_HEIGHT, PLOT_WIDTH } from "../../CirculationLabConstants.js";
import { canvasText, drawField, fieldChoices, midpoint } from "../../common/FieldPlot.js";
import {
  arrow,
  button,
  checkbox,
  comboBox,
  computed,
  format,
  LabView,
  line,
  Plane,
  PlotCanvas,
  type PlotColors,
  plotLabel,
  slider,
} from "../../common/LabView.js";
import {
  boundaryCirculation,
  curl,
  curlIntegral,
  type Edge,
  type Field,
  fieldLabel,
  type Point,
  tiledRegion,
} from "../../common/model/VectorMath.js";
import { StringManager } from "../../i18n/StringManager.js";
import { type GreensTheoremByCancellationModel, greenFields } from "../model/GreensTheoremByCancellationModel.js";
import CellPickerHotkeyData from "./CellPickerHotkeyData.js";

// Cell circulations are written on the cells while they stay legible.
const MAX_LABELLED_CELLS = 16;

/** The midpoint of a square cell, from the corners of its four edges. */
function cellCenter(cell: readonly Edge[]): Point {
  const x = cell.reduce((sum, [[px]]) => sum + px, 0) / cell.length;
  const y = cell.reduce((sum, [[, py]]) => sum + py, 0) / cell.length;
  return [x, y];
}

type Pen = {
  context: CanvasRenderingContext2D;
  plane: Plane;
  colors: PlotColors;
  flipped: boolean;
};

/** An arrow along part of an edge, set `inset` to the left of it, reversed when the orientation is flipped. */
function directed({ context, plane, flipped }: Pen, edge: Edge, color: string, width: number, inset: number): void {
  const [a, b] = edge;
  const [x, y] = midpoint(edge);
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const start: Point = [x - dx * 0.31 - dy * inset, y - dy * 0.31 + dx * inset];
  const end: Point = [x + dx * 0.31 - dy * inset, y + dy * 0.31 + dx * inset];
  arrow(context, plane.project(flipped ? end : start), plane.project(flipped ? start : end), color, width);
}

function shadeCells({ context, plane, colors }: Pen, cells: readonly Edge[][], chosen: Edge[] | undefined): void {
  for (const cell of cells) {
    const color = cell === chosen ? colors.alternate : colors.accent;
    context.globalAlpha = cell === chosen ? 0.35 : 0.13;
    line(
      context,
      cell.map((edge) => plane.project(edge[0])),
      color,
      1,
      color,
    );
    context.globalAlpha = 1;
  }
}

/** Stage 1: every cell's own circulation, with the chosen cell and its neighbours' shared sides picked out. */
function drawCellCirculations(pen: Pen, cells: readonly Edge[][], chosen: Edge[] | undefined, field: Field): void {
  const { colors, plane, context, flipped } = pen;
  for (const cell of cells) {
    for (const edge of cell) {
      directed(pen, edge, cell === chosen ? colors.alternate : colors.accent, cell === chosen ? 2.5 : 1.5, 0.14);
    }
    if (cells.length <= MAX_LABELLED_CELLS) {
      const [cx, cy] = plane.project(cellCenter(cell));
      plotLabel(context, format(boundaryCirculation(cell, flipped, field)), [cx - 14, cy + 4], colors.ink);
    }
  }
  if (!chosen) {
    return;
  }
  // Across each shared side, the neighbour runs the same edge the other way.
  const near = ([ax, ay]: Point, [bx, by]: Point) => Math.abs(ax - bx) + Math.abs(ay - by) < 1e-9;
  const reverses = ([a, b]: Edge) => chosen.some(([c, d]) => near(a, d) && near(b, c));
  for (const edge of cells.flat()) {
    if (reverses(edge)) {
      directed(pen, edge, colors.ink, 2, 0.14);
    }
  }
}

/** Stage 2: each shared edge, run both ways and crossed out. */
function drawCancellingPairs(pen: Pen, shared: readonly Edge[]): void {
  const { context, plane, colors } = pen;
  for (const edge of shared) {
    directed(pen, edge, colors.alternate, 1.2, 0.17);
    directed(pen, [edge[1], edge[0]], colors.alternate, 1.2, 0.17);
    const [x, y] = plane.project(midpoint(edge));
    line(
      context,
      [
        [x - 3, y - 3],
        [x + 3, y + 3],
      ],
      colors.ink,
    );
    line(
      context,
      [
        [x - 3, y + 3],
        [x + 3, y - 3],
      ],
      colors.ink,
    );
  }
}

export class GreensTheoremByCancellationScreenView extends LabView {
  public constructor(model: GreensTheoremByCancellationModel, options?: ScreenViewOptions) {
    const manager = StringManager.getInstance();
    const {
      controls: s,
      responses: r,
      headingStringProperty,
      screenSummary,
    } = manager.getGreensTheoremByCancellationA11yStrings();
    const {
      fieldProperty,
      divisionsProperty,
      flippedProperty,
      lShapeProperty,
      stageProperty,
      selectedCellProperty,
      properties,
    } = model;
    const formula = computed([fieldProperty], () => `F = ${fieldLabel(fieldProperty.value)}`);
    const region = () => tiledRegion(divisionsProperty.value, lShapeProperty.value);
    const stageLabels = [s.cellsStringProperty, s.pairsStringProperty, s.boundaryStringProperty];
    const stage = computed([stageProperty, ...stageLabels], () => stageLabels[stageProperty.value]?.value ?? "");
    const circulation = computed(
      properties,
      () =>
        `∮ F · dr = ${format(boundaryCirculation(region().boundary, flippedProperty.value, fieldProperty.value), 4)}`,
    );
    const curlTotal = computed(
      properties,
      () =>
        `∬ (∇ × F)<sub>z</sub> dA = ${format(curlIntegral(fieldProperty.value, region().cells, flippedProperty.value), 4)}`,
    );
    const cellSum = computed(properties, () => {
      const sign = flippedProperty.value ? -1 : 1;
      const total = region().cells.reduce(
        (sum, cell) => sum + boundaryCirculation(cell, false, fieldProperty.value),
        0,
      );
      return `${s.cellSumStringProperty.value} = ${format(sign * total, 4)}`;
    });
    const pairs = computed(properties, () => `${region().shared.length} × (w − w) = 0`);
    // One cell's circulation, and the curl estimate it approaches as the cells shrink.
    const selectedText = () => {
      const cell = region().cells[selectedCellProperty.value];
      const own = cell ? format(boundaryCirculation(cell, flippedProperty.value, fieldProperty.value), 4) : "—";
      return `${s.selectedStringProperty.value}: ∮ F · dr = ${own}`;
    };
    const selected = computed([...properties, s.selectedStringProperty], selectedText);
    const estimate = computed([...properties, s.curlEstimateStringProperty], () => {
      const cell = region().cells[selectedCellProperty.value];
      const sign = flippedProperty.value ? -1 : 1;
      const value = cell
        ? format(sign * curl(fieldProperty.value, cellCenter(cell)) * (1 / divisionsProperty.value) ** 2, 4)
        : "—";
      return `${s.curlEstimateStringProperty.value} = ${value}`;
    });
    const details = computed(
      [formula, stage, circulation, curlTotal, cellSum, pairs, selected, estimate],
      () =>
        `${canvasText(formula.value)}. ${stage.value}. ${cellSum.value}. ${pairs.value}. ${circulation.value}. ${curlTotal.value.replace(/<[^>]+>/g, "")}. ${selected.value}. ${estimate.value.replace(/<[^>]+>/g, "")}.`,
    );

    const plane = new Plane(new Range(-1.6, 1.6), new Range(-1.55, 1.55));
    const plot = new PlotCanvas(properties, (context, colors) => {
      const { cells, boundary, shared } = region();
      const currentStage = stageProperty.value;
      const pen: Pen = { context, plane, colors, flipped: flippedProperty.value };
      const chosen = cells[selectedCellProperty.value];
      plane.axes(context, colors);
      drawField(context, plane, fieldProperty.value, colors);
      shadeCells(pen, cells, chosen);
      if (currentStage === 0) {
        drawCellCirculations(pen, cells, chosen, fieldProperty.value);
      } else {
        for (const edge of boundary) {
          line(context, edge.map(plane.project), colors.accent, 2);
          directed(pen, edge, colors.accent, 2.5, 0);
        }
      }
      if (currentStage === 1) {
        drawCancellingPairs(pen, shared);
      }
      plotLabel(context, canvasText(formula.value), [16, 25], colors.ink);
      plotLabel(context, stage.value, [16, 396], colors.ink);
    });

    // Click a cell, or use the arrow keys, to single it out; Escape clears the choice.
    const picker = new Rectangle(0, 0, PLOT_WIDTH, PLOT_HEIGHT, {
      fill: "transparent",
      cursor: "pointer",
      tagName: "div",
      ariaRole: "application",
      focusable: true,
      accessibleName: s.cellPickerStringProperty,
      accessibleNameBehavior: (_node, behavior, label) => ({ ...behavior, ariaLabel: label }),
    });
    const pick = new DragListener({
      start: (event) => {
        const local = plot.globalToLocalPoint(event.pointer.point);
        const [x, y] = plane.unproject([local.x, local.y]);
        const half = 0.5 / divisionsProperty.value;
        const index = region().cells.findIndex((cell) => {
          const [cx, cy] = cellCenter(cell);
          return Math.abs(x - cx) <= half && Math.abs(y - cy) <= half;
        });
        selectedCellProperty.value = index === selectedCellProperty.value ? -1 : index;
      },
    });
    const keys = new KeyboardListener({
      keyStringProperties: HotkeyData.combineKeyStringProperties([
        CellPickerHotkeyData.CHOOSE,
        CellPickerHotkeyData.CLEAR,
      ]),
      fire: (_event, pressed) => {
        const { cells } = region();
        const current = cells[selectedCellProperty.value];
        if (pressed === "escape") {
          selectedCellProperty.value = -1;
          return;
        }
        if (!current) {
          selectedCellProperty.value = 0;
          return;
        }
        const size = 1 / divisionsProperty.value;
        const steps: Readonly<Record<string, Point>> = {
          arrowLeft: [-1, 0],
          arrowRight: [1, 0],
          arrowUp: [0, 1],
          arrowDown: [0, -1],
        };
        const [dx, dy] = steps[pressed] ?? [0, 0];
        const [cx, cy] = cellCenter(current);
        const next = cells.findIndex((cell) => {
          const [x, y] = cellCenter(cell);
          return Math.abs(x - cx - dx * size) < size / 4 && Math.abs(y - cy - dy * size) < size / 4;
        });
        if (next >= 0) {
          selectedCellProperty.value = next;
        }
      },
    });
    picker.addInputListener(pick);
    picker.addInputListener(keys);
    picker.addDisposable(pick, keys);
    plot.addChild(picker);
    plot.addDisposable(picker);
    const back = button(s.backStringProperty, () => {
      stageProperty.value = Math.max(0, stageProperty.value - 1);
    });
    const next = button(s.nextStringProperty, () => {
      stageProperty.value = Math.min(2, stageProperty.value + 1);
    });
    stageProperty.link((value) => {
      back.enabled = value > 0;
      next.enabled = value < 2;
    });
    const listParent = new Node();
    super(
      {
        title: headingStringProperty,
        summary: screenSummary,
        details,
        plot,
        listParent,
        controls: [
          comboBox(fieldProperty, fieldChoices(greenFields), listParent, s.fieldStringProperty),
          checkbox(s.lShapeStringProperty, lShapeProperty),
          slider(s.divisionsStringProperty, divisionsProperty, 1),
          new HBox({ spacing: 8, children: [back, next] }),
          checkbox(s.flippedStringProperty, flippedProperty),
        ],
        readouts: [stage, cellSum, pairs, circulation, curlTotal, selected, estimate],
        reset: () => model.reset(),
      },
      options,
    );

    const stageUtterance = new Utterance();
    const stageListener = () => {
      stageUtterance.alert = StringUtils.fillIn(r.stageChangedStringProperty.value, {
        stage: stage.value,
        circulation: circulation.value,
      });
      this.addAccessibleContextResponse(stageUtterance);
    };
    const cellUtterance = new Utterance();
    const cellListener = (index: number) => {
      const cell = region().cells[index];
      if (cell) {
        // Many cells share a value, so say which one this is by its centre on the axes.
        const [x, y] = cellCenter(cell);
        cellUtterance.alert = StringUtils.fillIn(r.cellSelectedStringProperty.value, {
          x: format(x, 3),
          y: format(y, 3),
          selected: selectedText(),
        });
      } else {
        cellUtterance.alert = r.cellClearedStringProperty.value;
      }
      picker.addAccessibleContextResponse(cellUtterance);
    };
    stageProperty.lazyLink(stageListener);
    selectedCellProperty.lazyLink(cellListener);
    this.addDisposable({
      dispose: () => {
        stageProperty.unlink(stageListener);
        selectedCellProperty.unlink(cellListener);
      },
    });
  }
}
