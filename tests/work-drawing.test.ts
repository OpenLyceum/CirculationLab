import { describe, expect, it } from "vitest";
import { lineIntegral } from "../src/common/model/VectorMath.js";
import { SameDestinationDifferentWorkModel } from "../src/work/model/SameDestinationDifferentWorkModel.js";

describe("drawing path 2", () => {
  it("runs from A through the stroke to B, keeping points at least one step apart", () => {
    const model = new SameDestinationDifferentWorkModel();
    model.pathProperty.value = "freehand";
    // Nothing drawn yet: path 2 is the straight path.
    expect(model.chosenPath(0.5)).toEqual(model.straightPath(0.5));
    expect(model.penPosition).toEqual(model.start);

    model.draw([-1, 1], true);
    model.draw([-0.99, 1]);
    model.draw([0, 1.5]);
    expect(model.strokeProperty.value).toEqual([
      [-1, 1],
      [0, 1.5],
    ]);
    expect(model.penPosition).toEqual([0, 1.5]);
    expect(model.chosenPath(0)).toEqual(model.start);
    const [x, y] = model.chosenPath(1);
    expect(x).toBeCloseTo(model.end[0], 12);
    expect(y).toBeCloseTo(model.end[1], 12);

    // The gradient field does the same work either way; the rotation does not.
    const gradientGap = lineIntegral("gradient", model.chosenPath) - lineIntegral("gradient", model.straightPath);
    expect(Math.abs(gradientGap)).toBeLessThan(1e-6);
    const rotationGap = lineIntegral("rotation", model.chosenPath) - lineIntegral("rotation", model.straightPath);
    expect(Math.abs(rotationGap)).toBeGreaterThan(0.1);

    model.clearDrawing();
    expect(model.strokeProperty.value).toEqual([]);
    model.draw([0.5, 0.5], true);
    model.reset();
    expect(model.strokeProperty.value).toEqual([]);
    expect(model.pathProperty.value).toBe("upperArc");
    model.dispose();
  });
});
