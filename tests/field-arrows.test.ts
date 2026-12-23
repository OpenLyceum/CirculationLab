import { describe, expect, it } from "vitest";
import { SHORTEST_ARROW } from "../src/CirculationLabConstants.js";
import { legibleTip } from "../src/common/FieldPlot.js";

describe("legibleTip", () => {
  it("stretches a short arrow to the shortest legible length without turning it", () => {
    const [x, y] = legibleTip([10, 20], [10.3, 20.4]);
    expect(Math.hypot(x - 10, y - 20)).toBeCloseTo(SHORTEST_ARROW, 10);
    expect((y - 20) / (x - 10)).toBeCloseTo(4 / 3, 8);
  });

  it("leaves zero vectors and long arrows alone", () => {
    expect(legibleTip([10, 20], [10, 20])).toEqual([10, 20]);
    expect(legibleTip([10, 20], [40, 20])).toEqual([40, 20]);
  });
});
