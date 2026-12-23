import { describe, expect, it } from "vitest";
import { DivergenceVsCurlModel } from "../src/probe/model/DivergenceVsCurlModel.js";

describe("Div & Curl prediction", () => {
  it("judges the sign of the divergence, then of the curl, and keeps the measurements open while the square moves", () => {
    const model = new DivergenceVsCurlModel();
    // The source field spreads out everywhere: positive divergence, no curl.
    expect(model.sign).toBe("positive");
    model.predict("positive");
    expect(model.prediction.verdictProperty.value).toBe("right");
    model.xProperty.value = -0.5;
    expect(model.prediction.revealedProperty.value).toBe(true);
    model.circulationProperty.value = true;
    expect(model.prediction.revealedProperty.value).toBe(false);
    model.predict("positive");
    expect(model.prediction.verdictProperty.value).toBe("wrong");
    expect(model.prediction.answeredAs).toBe("zero");
    model.fieldProperty.value = "rotation";
    expect(model.prediction.revealedProperty.value).toBe(false);
    model.dispose();
  });

  it("remembers the point it judged, and follows a second answer elsewhere", () => {
    const model = new DivergenceVsCurlModel();
    model.fieldProperty.value = "mixed";
    // ∇ · F = y − 1 changes sign inside the probe's range.
    model.predict("negative");
    model.yProperty.value = 1.25;
    expect(model.judgedAtProperty.value).toEqual([0.4, 0.3]);
    expect(model.prediction.answeredAs).toBe("negative");
    model.predict("positive");
    expect(model.prediction.verdictProperty.value).toBe("right");
    expect(model.judgedAtProperty.value).toEqual([0.4, 1.25]);
    expect(model.prediction.answeredAs).toBe("positive");
    model.reset();
    expect(model.judgedAtProperty.value).toBeNull();
    model.dispose();
  });
});
