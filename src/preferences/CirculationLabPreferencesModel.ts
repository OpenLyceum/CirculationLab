/**
 * CirculationLabPreferencesModel.ts
 *
 * Model for the simulation-specific preferences shown in Preferences →
 * Simulation. Each preference Property takes its initial value from the
 * corresponding query parameter in circulationLabQueryParameters.
 *
 * The sim's one preference is whether the Div & Curl screen asks for a
 * prediction before it shows its measurements.
 */
import { BooleanProperty } from "scenerystack/axon";
import type { Tandem } from "scenerystack/tandem";
import CirculationLabNamespace from "../CirculationLabNamespace.js";
import circulationLabQueryParameters from "./circulationLabQueryParameters.js";

export class CirculationLabPreferencesModel {
  /** Whether Div & Curl hides its measurements until the student predicts a sign. */
  public readonly predictFirstProperty: BooleanProperty;

  public constructor(tandem?: Tandem) {
    this.predictFirstProperty = new BooleanProperty(
      circulationLabQueryParameters.predictFirst,
      tandem ? { tandem: tandem.createTandem("predictFirstProperty") } : undefined,
    );
  }

  public reset(): void {
    this.predictFirstProperty.reset();
  }
}

CirculationLabNamespace.register("CirculationLabPreferencesModel", CirculationLabPreferencesModel);
