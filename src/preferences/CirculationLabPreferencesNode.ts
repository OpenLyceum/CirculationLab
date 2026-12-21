/**
 * CirculationLabPreferencesNode.ts
 *
 * Custom preferences UI shown in Preferences → Simulation. Controls are bound
 * to CirculationLabPreferencesModel Properties (whose initial values come from
 * circulationLabQueryParameters).
 */
import { Text, VBox } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import { Checkbox } from "scenerystack/sun";
import type { Tandem } from "scenerystack/tandem";
import CirculationLabColors from "../CirculationLabColors.js";
import CirculationLabNamespace from "../CirculationLabNamespace.js";
import { StringManager } from "../i18n/StringManager.js";
import type { CirculationLabPreferencesModel } from "./CirculationLabPreferencesModel.js";

export class CirculationLabPreferencesNode extends VBox {
  public constructor(preferencesModel: CirculationLabPreferencesModel, tandem?: Tandem) {
    const prefStrings = StringManager.getInstance().getPreferences();

    // The Preferences dialog is always white, so use the dark "light control surface"
    // colors (readable on white in both default and projector profiles), not textColorProperty.
    const header = new Text(prefStrings.titleStringProperty, {
      font: new PhetFont({ size: 18, weight: "bold" }),
      fill: CirculationLabColors.controlSurfaceTextColorProperty,
    });

    const predictFirstCheckbox = new Checkbox(
      preferencesModel.predictFirstProperty,
      new Text(prefStrings.predictFirstStringProperty, {
        font: new PhetFont(14),
        fill: CirculationLabColors.controlSurfaceTextColorProperty,
      }),
      {
        checkboxColor: CirculationLabColors.controlSurfaceTextColorProperty,
        checkboxColorBackground: CirculationLabColors.controlSurfaceColorProperty,
        spacing: 8,
        ...(tandem && { tandem: tandem.createTandem("predictFirstCheckbox") }),
      },
    );

    super({
      align: "left",
      spacing: 12,
      children: [header, predictFirstCheckbox],
    });
  }
}

CirculationLabNamespace.register("CirculationLabPreferencesNode", CirculationLabPreferencesNode);
