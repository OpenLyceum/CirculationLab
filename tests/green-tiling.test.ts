import { describe, expect, it } from "vitest";
import { boundaryCirculation, tiledRegion } from "../src/common/model/VectorMath.js";
import { GreensTheoremByCancellationModel } from "../src/green/model/GreensTheoremByCancellationModel.js";

describe("Green tiling", () => {
  it("keeps the region's area and boundary circulation for every number of cells", () => {
    const model = new GreensTheoremByCancellationModel();
    const { min, max } = model.divisionsProperty.range;
    for (const [lShape, area] of [
      [false, 4],
      [true, 3],
    ] as const) {
      for (let divisions = min; divisions <= max; divisions++) {
        model.divisionsProperty.value = divisions;
        const region = tiledRegion(model.divisionsProperty.value, lShape);
        expect(region.area).toBeCloseTo(area, 10);
        // F = (−y/2, x/2) has curl 1, so its circulation is the area.
        expect(boundaryCirculation(region.boundary, false, "halfRotation")).toBeCloseTo(area, 8);
      }
    }
    model.dispose();
  });

  it("refuses a fractional number of cells", () => {
    const model = new GreensTheoremByCancellationModel();
    expect(model.divisionsProperty.isValueValid(3)).toBe(true);
    expect(model.divisionsProperty.isValueValid(2.03)).toBe(false);
    model.dispose();
  });
});
