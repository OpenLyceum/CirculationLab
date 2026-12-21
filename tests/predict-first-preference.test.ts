import type { Node } from "scenerystack/scenery";
import { describe, expect, it } from "vitest";
import { GatedNode } from "../src/common/GatedNode.js";
import { CirculationLabPreferencesModel } from "../src/preferences/CirculationLabPreferencesModel.js";
import circulationLabQueryParameters from "../src/preferences/circulationLabQueryParameters.js";
import { DivergenceVsCurlModel } from "../src/probe/model/DivergenceVsCurlModel.js";
import { DivergenceVsCurlScreenView } from "../src/probe/view/DivergenceVsCurlScreenView.js";

function findGatedNode(root: Node): GatedNode | null {
  if (root instanceof GatedNode) {
    return root;
  }
  for (const child of root.children) {
    const found = findGatedNode(child);
    if (found) {
      return found;
    }
  }
  return null;
}

describe("predictFirst preference", () => {
  it("starts from the query parameter and resets to it", () => {
    const preferences = new CirculationLabPreferencesModel();
    expect(circulationLabQueryParameters.predictFirst).toBe(true);
    expect(preferences.predictFirstProperty.value).toBe(true);
    preferences.predictFirstProperty.value = false;
    preferences.reset();
    expect(preferences.predictFirstProperty.value).toBe(true);
  });

  it("shows the Div & Curl measurements without a prediction while it is off", () => {
    const preferences = new CirculationLabPreferencesModel();
    const model = new DivergenceVsCurlModel();
    const view = new DivergenceVsCurlScreenView(model, preferences);
    const evidence = findGatedNode(view)?.children[0];
    expect(evidence).toBeDefined();

    expect(evidence?.visible).toBe(false);
    preferences.predictFirstProperty.value = false;
    expect(evidence?.visible).toBe(true);
    preferences.predictFirstProperty.value = true;
    expect(evidence?.visible).toBe(false);
    model.prediction.commit("positive");
    expect(evidence?.visible).toBe(true);
  });
});
