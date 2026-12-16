import { NumberProperty, Property, StringUnionProperty } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { STROKE_MAX_POINTS, STROKE_MIN_STEP } from "../../CirculationLabConstants.js";
import {
  type Field,
  fields,
  type Path,
  type PathKind,
  type Point,
  pathBetween,
  pathKinds,
  polylinePath,
} from "../../common/model/VectorMath.js";

/** The second path: one of the preset shapes, or one the student draws. */
export const workPaths = [...pathKinds, "freehand"] as const;
export type WorkPath = PathKind | "freehand";

/** Two paths from A to B, the straight one and a chosen or drawn one, in a chosen field. */
export class SameDestinationDifferentWorkModel implements TModel {
  public readonly fieldProperty = new StringUnionProperty<Field>("gradient", { validValues: fields });
  public readonly pathProperty = new StringUnionProperty<WorkPath>("upperArc", { validValues: workPaths });
  public readonly progressProperty = new NumberProperty(0, { range: new Range(0, 1) });
  public readonly startXProperty = new NumberProperty(-1, { range: new Range(-1.5, 1.5) });
  public readonly startYProperty = new NumberProperty(0, { range: new Range(-0.8, 0.6) });
  public readonly endXProperty = new NumberProperty(1, { range: new Range(-1.5, 1.5) });
  public readonly endYProperty = new NumberProperty(0, { range: new Range(-0.8, 0.6) });
  /** The drawn points between A and B; the freehand path runs A → these points → B. */
  public readonly strokeProperty = new Property<readonly Point[]>([]);
  public readonly properties = [
    this.fieldProperty,
    this.pathProperty,
    this.progressProperty,
    this.startXProperty,
    this.startYProperty,
    this.endXProperty,
    this.endYProperty,
    this.strokeProperty,
  ] as const;

  public get start(): Point {
    return [this.startXProperty.value, this.startYProperty.value];
  }

  public get end(): Point {
    return [this.endXProperty.value, this.endYProperty.value];
  }

  public get straightPath(): Path {
    return pathBetween("segment", this.start, this.end);
  }

  public get chosenPath(): Path {
    const kind = this.pathProperty.value;
    return kind === "freehand"
      ? polylinePath([this.start, ...this.strokeProperty.value, this.end])
      : pathBetween(kind, this.start, this.end);
  }

  /** Where drawing continues from: the last drawn point, or A before anything is drawn. */
  public get penPosition(): Point {
    return this.strokeProperty.value.at(-1) ?? this.start;
  }

  /**
   * Adds a drawn point if it is at least STROKE_MIN_STEP from the last one (`force` skips that
   * check for the first point of a stroke). Past STROKE_MAX_POINTS the stroke stops growing.
   */
  public draw(point: Point, force = false): void {
    const stroke = this.strokeProperty.value;
    const [x, y] = this.penPosition;
    const far = Math.hypot(point[0] - x, point[1] - y) >= STROKE_MIN_STEP - 1e-9;
    if ((force || far) && stroke.length < STROKE_MAX_POINTS) {
      this.strokeProperty.value = [...stroke, point];
    }
  }

  public clearDrawing(): void {
    this.strokeProperty.value = [];
  }

  public reset(): void {
    for (const property of this.properties) {
      property.reset();
    }
  }

  public dispose(): void {
    for (const property of this.properties) {
      property.dispose();
    }
  }
}
