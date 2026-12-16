import type { TReadOnlyProperty } from "scenerystack/axon";
import { Range, type Vector2 } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { DragListener, Node, Rectangle } from "scenerystack/scenery";
import type { ScreenViewOptions } from "scenerystack/sim";
import { Utterance } from "scenerystack/utterance-queue";
import { PLOT_HEIGHT, PLOT_WIDTH } from "../../CirculationLabConstants.js";
import { canvasText, drawField, fieldChoices } from "../../common/FieldPlot.js";
import {
  arrow,
  button,
  comboBox,
  computed,
  dot,
  format,
  LabView,
  line,
  Plane,
  PlotCanvas,
  plotLabel,
  slider,
} from "../../common/LabView.js";
import { fieldLabel, fields, isConservative, lineIntegral, type Point } from "../../common/model/VectorMath.js";
import { addPointGrip } from "../../common/PointGrip.js";
import { StringManager } from "../../i18n/StringManager.js";
import {
  type SameDestinationDifferentWorkModel,
  type WorkPath,
  workPaths,
} from "../model/SameDestinationDifferentWorkModel.js";

// Enough samples to follow a drawn path through its corners.
const PATH_SAMPLES = 240;

export class SameDestinationDifferentWorkScreenView extends LabView {
  public constructor(model: SameDestinationDifferentWorkModel, options?: ScreenViewOptions) {
    const manager = StringManager.getInstance();
    const {
      controls: s,
      responses: r,
      headingStringProperty,
      screenSummary,
    } = manager.getSameDestinationDifferentWorkA11yStrings();
    const {
      fieldProperty,
      pathProperty,
      progressProperty,
      startXProperty,
      startYProperty,
      endXProperty,
      endYProperty,
      properties,
    } = model;
    const start = (): Point => model.start;
    const end = (): Point => model.end;
    const straight = () => model.straightPath;
    const chosen = () => model.chosenPath;
    const drawing = () => pathProperty.value === "freehand";
    const formula = computed([fieldProperty], () => `F = ${fieldLabel(fieldProperty.value)}`);
    const work = computed(properties, () => {
      const t = progressProperty.value;
      return `W<sub>1</sub>(t) = ${format(lineIntegral(fieldProperty.value, straight(), t), 4)}      W<sub>2</sub>(t) = ${format(lineIntegral(fieldProperty.value, chosen(), t), 4)}`;
    });
    // Out along the straight path and back along the chosen one.
    const loop = computed(properties, () => {
      const field = fieldProperty.value;
      return `${s.loopStringProperty.value}: ∮ F · dr = W<sub>1</sub> − W<sub>2</sub> = ${format(lineIntegral(field, straight()) - lineIntegral(field, chosen()), 4)}`;
    });
    const verdict = computed([fieldProperty, s.conservativeStringProperty, s.notConservativeStringProperty], () =>
      isConservative(fieldProperty.value) ? s.conservativeStringProperty.value : s.notConservativeStringProperty.value,
    );
    const plain = (markup: string) => markup.replace(/<[^>]+>/g, "");
    const details = computed(
      [formula, work, loop, verdict, ...properties],
      () =>
        `${canvasText(formula.value)}. A = (${format(startXProperty.value)}, ${format(startYProperty.value)}), B = (${format(endXProperty.value)}, ${format(endYProperty.value)}). ${s[`${pathProperty.value}StringProperty`].value}${drawing() ? ` (${model.strokeProperty.value.length})` : ""}. t = ${format(progressProperty.value)}. ${plain(work.value)}. ${plain(loop.value)}. ${verdict.value}`,
    );
    const xRange = startXProperty.range;
    const yRange = startYProperty.range;
    // A half-circle can extend by at most half the diagonal of the endpoint rectangle.
    const radius = Math.hypot(xRange.getLength(), yRange.getLength()) / 2;
    const planeX = new Range(xRange.min - radius, xRange.max + radius);
    const planeY = new Range(yRange.min - radius, yRange.max + radius);
    const plane = new Plane(planeX, planeY);
    const plot = new PlotCanvas(properties, (context, colors) => {
      plane.axes(context, colors);
      drawField(context, plane, fieldProperty.value, colors);
      for (const [path, color, number] of [
        [straight(), colors.accent, "1"],
        [chosen(), colors.alternate, "2"],
      ] as const) {
        const p = (t: number) => plane.project(path(t));
        const curve = (last: number) =>
          Array.from({ length: PATH_SAMPLES + 1 }, (_, i) => p((last * i) / PATH_SAMPLES));
        context.save();
        context.globalAlpha = 0.65;
        context.setLineDash([4, 4]);
        line(context, curve(1), color, 1.5);
        context.restore();
        line(context, curve(progressProperty.value), color, 4);
        arrow(context, p(0.42), p(0.5), color);
        dot(context, p(progressProperty.value), color, 5);
        const tag = p(0.67);
        plotLabel(context, number, [tag[0] + 5, tag[1] - 7], color);
      }
      const [a, b] = [plane.project(start()), plane.project(end())];
      plotLabel(context, "A", [a[0] - 16, a[1] + 18], colors.ink);
      plotLabel(context, "B", [b[0] + 8, b[1] + 18], colors.ink);
      plotLabel(context, canvasText(formula.value), [16, 25], colors.ink);
    });
    // Freehand: drag anywhere to draw a new stroke. This canvas DragListener is pointer-only;
    // the pen grip below is the keyboard way to draw, and both add to the same stroke.
    const toModel = (point: Vector2): Point => {
      const local = plot.globalToLocalPoint(point);
      const [x, y] = plane.unproject([local.x, local.y]);
      return [planeX.constrainValue(x), planeY.constrainValue(y)];
    };
    const canvas = new Rectangle(0, 0, PLOT_WIDTH, PLOT_HEIGHT, { fill: "transparent", cursor: "crosshair" });
    const pencil = new DragListener({
      start: (event) => {
        model.clearDrawing();
        model.draw(toModel(event.pointer.point), true);
      },
      drag: (event) => model.draw(toModel(event.pointer.point)),
    });
    canvas.addInputListener(pencil);
    canvas.addDisposable(pencil);
    plot.addChild(canvas);
    plot.addDisposable(canvas);
    const pen = addPointGrip(plot, plane, {
      name: s.penStringProperty,
      position: () => model.penPosition,
      // Every pen move counts, so Shift+arrow's small steps draw too.
      moveTo: ([x, y]) => {
        const next: Point = [planeX.constrainValue(x), planeY.constrainValue(y)];
        const [px, py] = model.penPosition;
        model.draw(next, next[0] !== px || next[1] !== py);
      },
      dependencies: [model.strokeProperty, startXProperty, startYProperty],
      cursor: "crosshair",
    });
    const clear = button(s.clearDrawingStringProperty, () => {
      model.clearDrawing();
      clear.addAccessibleContextResponse(r.drawingClearedStringProperty);
    });
    const hint = computed([pathProperty, s.drawHintStringProperty], () =>
      drawing() ? s.drawHintStringProperty.value : "",
    );
    pathProperty.link(() => {
      canvas.pickable = drawing();
      pen.visible = drawing();
      clear.visible = drawing();
    });
    const grip = (x: typeof startXProperty, y: typeof startYProperty, name: TReadOnlyProperty<string>) =>
      addPointGrip(plot, plane, {
        name,
        position: () => [x.value, y.value],
        moveTo: ([px, py]) => {
          x.value = x.range.constrainValue(px);
          y.value = y.range.constrainValue(py);
        },
        dependencies: [x, y],
      });
    grip(startXProperty, startYProperty, s.endpointAStringProperty);
    grip(endXProperty, endYProperty, s.endpointBStringProperty);
    const listParent = new Node();
    super(
      {
        title: headingStringProperty,
        summary: screenSummary,
        details,
        plot,
        listParent,
        controls: [
          comboBox(fieldProperty, fieldChoices(fields), listParent, s.fieldStringProperty),
          comboBox(
            pathProperty,
            workPaths
              .filter((kind) => kind !== "segment")
              .map((kind: WorkPath) => ({ value: kind, label: s[`${kind}StringProperty`] })),
            listParent,
            s.pathStringProperty,
          ),
          clear,
          slider(s.progressStringProperty, progressProperty, 0.02),
        ],
        readouts: [formula, work, loop, verdict, hint],
        reset: () => model.reset(),
      },
      options,
    );

    const fieldUtterance = new Utterance();
    const fieldListener = () => {
      fieldUtterance.alert = StringUtils.fillIn(r.fieldChangedStringProperty.value, {
        field: canvasText(formula.value),
        verdict: verdict.value,
      });
      this.addAccessibleContextResponse(fieldUtterance);
    };
    const pathUtterance = new Utterance();
    const pathListener = (path: WorkPath) => {
      pathUtterance.alert = StringUtils.fillIn(r.pathChangedStringProperty.value, {
        path: s[`${path}StringProperty`].value,
        loop: plain(loop.value),
      });
      this.addAccessibleContextResponse(pathUtterance);
    };
    fieldProperty.lazyLink(fieldListener);
    pathProperty.lazyLink(pathListener);
    this.addDisposable({
      dispose: () => {
        fieldProperty.unlink(fieldListener);
        pathProperty.unlink(pathListener);
      },
    });
  }
}
