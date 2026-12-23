import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { roundSymmetric, toFixedNumber, Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Circle, DragListener, KeyboardDragListener } from "scenerystack/scenery";
import CirculationLabColors from "../CirculationLabColors.js";
import type { Plane, PlotCanvas } from "./LabView.js";
import type { Point } from "./model/VectorMath.js";

/** Grips snap to this grid while dragged, and move this far per arrow-key press (Shift: a fifth). */
const GRIP_SNAP = 0.05;

export type PointGripOptions = {
  /** Accessible name of the grip's tab stop. */
  name: TReadOnlyProperty<string>;
  /** Where the grip sits, in model coordinates. */
  position: () => Point;
  /** Receives the dragged or nudged model point; the caller constrains it. */
  moveTo: (point: Point) => void;
  /** Properties whose changes can move the grip. */
  dependencies: readonly TReadOnlyProperty<unknown>[];
  /** Snap pointer drags to the grip grid (default true). */
  snap?: boolean;
  /**
   * Round arrow-key moves to hundredths (default true). Pass false when the grip can sit between
   * hundredths, so that `moveTo` gets the exact step and rounds its own result.
   */
  roundKeys?: boolean;
  cursor?: string;
};

/**
 * A visible, focusable grip on a canvas plot. Pointer drags and arrow keys both report a model point,
 * and the grip follows its `position` whenever a dependency changes. Added last, it sits above any
 * whole-plot drag surface. Returns the grip, so a view can hide it.
 */
export function addPointGrip(plot: PlotCanvas, plane: Plane, options: PointGripOptions): Circle {
  const { position, moveTo, snap = true, roundKeys = true } = options;
  const node = new Circle(9, {
    fill: CirculationLabColors.textColorProperty,
    stroke: CirculationLabColors.panelBackgroundColorProperty,
    lineWidth: 2,
    cursor: options.cursor ?? "move",
    tagName: "div",
    ariaRole: "application",
    focusable: true,
    focusHighlight: Shape.circle(0, 0, 14),
    accessibleName: options.name,
    accessibleNameBehavior: (_node, behavior, label) => ({ ...behavior, ariaLabel: label }),
  });
  node.touchArea = node.localBounds.dilated(10);
  const round = (value: number) => (snap ? toFixedNumber(roundSymmetric(value / GRIP_SNAP) * GRIP_SNAP, 2) : value);
  const listener = new DragListener({
    drag: (event) => {
      const local = plot.globalToLocalPoint(event.pointer.point);
      const [mx, my] = plane.unproject([local.x, local.y]);
      moveTo([round(mx), round(my)]);
    },
  });
  // Screen y points down, so the keyboard position stores −y.
  const keyboard = new KeyboardDragListener({
    dragDelta: GRIP_SNAP,
    shiftDragDelta: GRIP_SNAP / 5,
    positionProperty: {
      get value() {
        const [x, y] = position();
        return new Vector2(x, -y);
      },
      set value(next: Vector2) {
        moveTo(roundKeys ? [toFixedNumber(next.x, 2), toFixedNumber(-next.y, 2)] : [next.x, -next.y]);
      },
    },
  });
  node.addInputListener(listener);
  node.addInputListener(keyboard);
  plot.addChild(node);
  const layout = Multilink.multilinkAny(options.dependencies, () => {
    const [sx, sy] = plane.project(position());
    node.setTranslation(sx, sy);
  });
  plot.addDisposable({
    dispose: () => {
      layout.dispose();
      node.removeInputListener(keyboard);
      node.removeInputListener(listener);
      keyboard.dispose();
      listener.dispose();
      node.dispose();
    },
  });
  return node;
}
