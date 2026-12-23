import { BooleanProperty, NumberProperty, Property, StringUnionProperty } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { Prediction } from "../../common/model/Prediction.js";
import { curl, divergence, type Field, fields, type Point } from "../../common/model/VectorMath.js";

/** The sign the student predicts for ∇ · F (flux mode) or (∇ × F)z (circulation mode) at the centre. */
export const signs = ["positive", "zero", "negative"] as const;
export type Sign = (typeof signs)[number];

export class DivergenceVsCurlModel implements TModel {
  public readonly fieldProperty = new StringUnionProperty<Field>("source", { validValues: fields });
  public readonly xProperty = new NumberProperty(0.4, { range: new Range(-1.25, 1.25) });
  public readonly yProperty = new NumberProperty(0.3, { range: new Range(-1.25, 1.25) });
  public readonly sizeProperty = new NumberProperty(1, { range: new Range(0.1, 1.6) });
  public readonly circulationProperty = new BooleanProperty(false);
  /**
   * Before measuring, the student reads the field and predicts the sign of the divergence (or,
   * in circulation mode, the curl) at the square's centre. The measurements stay hidden until
   * they commit; a new field or mode asks again, while moving the square keeps them shown, so the
   * feedback names the point that was judged.
   */
  public readonly prediction = new Prediction<Sign>(() => this.sign, [this.fieldProperty, this.circulationProperty]);
  /** Where the square was centred when the last prediction was judged: the sign can differ elsewhere. */
  public readonly judgedAtProperty = new Property<Point | null>(null);
  public readonly properties = [
    this.fieldProperty,
    this.xProperty,
    this.yProperty,
    this.sizeProperty,
    this.circulationProperty,
  ] as const;

  /** Commits the student's prediction for the square's present centre. */
  public predict(choice: Sign): void {
    this.judgedAtProperty.value = [this.xProperty.value, this.yProperty.value];
    this.prediction.commit(choice);
  }

  /** The sign of ∇ · F, or of (∇ × F)z in circulation mode, at the centre of the square. */
  public get sign(): Sign {
    const at = [this.xProperty.value, this.yProperty.value] as const;
    const value = this.circulationProperty.value
      ? curl(this.fieldProperty.value, at)
      : divergence(this.fieldProperty.value, at);
    return value > 1e-9 ? "positive" : value < -1e-9 ? "negative" : "zero";
  }

  public reset(): void {
    for (const property of this.properties) {
      property.reset();
    }
    this.prediction.reset();
    this.judgedAtProperty.reset();
  }

  public dispose(): void {
    this.prediction.dispose();
    this.judgedAtProperty.dispose();
    for (const property of this.properties) {
      property.dispose();
    }
  }
}
