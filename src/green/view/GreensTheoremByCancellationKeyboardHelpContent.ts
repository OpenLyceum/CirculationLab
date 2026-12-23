import {
  BasicActionsKeyboardHelpSection,
  ComboBoxKeyboardHelpSection,
  KeyboardHelpIconFactory,
  KeyboardHelpSection,
  KeyboardHelpSectionRow,
  SliderControlsKeyboardHelpSection,
  TwoColumnKeyboardHelpContent,
} from "scenerystack/scenery-phet";
import { StringManager } from "../../i18n/StringManager.js";
import CellPickerHotkeyData from "./CellPickerHotkeyData.js";

export class GreensTheoremByCancellationKeyboardHelpContent extends TwoColumnKeyboardHelpContent {
  public constructor() {
    const { controls } = StringManager.getInstance().getGreensTheoremByCancellationA11yStrings();
    // Nothing on this screen drags: the arrow keys choose a cell instead.
    const cellPicker = new KeyboardHelpSection(controls.cellPickerStringProperty, [
      KeyboardHelpSectionRow.fromHotkeyData(CellPickerHotkeyData.CHOOSE, {
        icon: KeyboardHelpIconFactory.arrowKeysRowIcon(),
      }),
      KeyboardHelpSectionRow.fromHotkeyData(CellPickerHotkeyData.CLEAR),
    ]);
    super(
      [new BasicActionsKeyboardHelpSection(), new ComboBoxKeyboardHelpSection()],
      [cellPicker, new SliderControlsKeyboardHelpSection()],
    );
  }
}
