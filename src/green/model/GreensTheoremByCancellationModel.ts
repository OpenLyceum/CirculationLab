import { BooleanProperty, NumberProperty, StringUnionProperty } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import type { Field } from "../../common/model/VectorMath.js";

/** Fields offered on the Green's theorem screen: each has curl somewhere, so circulation builds up. */
export const greenFields = [
  "halfRotation",
  "rotation",
  "shear",
  "mixed",
  "waves",
  "swirl",
] as const satisfies readonly Field[];

export class GreensTheoremByCancellationModel implements TModel {
  public readonly fieldProperty = new StringUnionProperty<(typeof greenFields)[number]>("halfRotation", {
    validValues: greenFields,
  });
  public readonly lShapeProperty = new BooleanProperty(false);
  /** Cells per unit length. A whole number, or the tiling would no longer fit the region. */
  public readonly divisionsProperty = new NumberProperty(2, { numberType: "Integer", range: new Range(1, 4) });
  public readonly stageProperty = new NumberProperty(0, { range: new Range(0, 2) });
  public readonly flippedProperty = new BooleanProperty(false);
  /** Index of the highlighted cell in `tiledRegion(...).cells`, or −1 for none. */
  public readonly selectedCellProperty = new NumberProperty(-1, { numberType: "Integer", range: new Range(-1, 63) });
  public readonly properties = [
    this.fieldProperty,
    this.lShapeProperty,
    this.divisionsProperty,
    this.stageProperty,
    this.flippedProperty,
    this.selectedCellProperty,
  ] as const;

  public constructor() {
    // A new tiling renumbers the cells, so the old selection no longer means anything.
    const clear = () => {
      this.selectedCellProperty.value = -1;
    };
    this.divisionsProperty.lazyLink(clear);
    this.lShapeProperty.lazyLink(clear);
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
