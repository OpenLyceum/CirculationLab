import { describe, expect, it } from "vitest";
import { DivergenceVsCurlModel } from "../src/probe/model/DivergenceVsCurlModel.js";

describe("Div & Curl prediction", () => {
  it("judges the sign of the divergence, then of the curl, and keeps the measurements open while the square moves", () => {
    const model = new DivergenceVsCurlModel();
    // The source field spreads out everywhere: positive divergence, no curl.
    expect(model.sign).toBe("positive");
    model.prediction.commit("positive");
    expect(model.prediction.verdictProperty.value).toBe("right");
    model.xProperty.value = -0.5;
    expect(model.prediction.revealedProperty.value).toBe(true);
    model.circulationProperty.value = true;
    expect(model.prediction.revealedProperty.value).toBe(false);
    model.prediction.commit("positive");
    expect(model.prediction.verdictProperty.value).toBe("wrong");
    expect(model.prediction.answeredAs).toBe("zero");
    model.fieldProperty.value = "rotation";
    expect(model.prediction.revealedProperty.value).toBe(false);
    model.dispose();
  });
});
