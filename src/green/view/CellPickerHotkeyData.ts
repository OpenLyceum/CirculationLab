import { HotkeyData } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";

const strings = StringManager.getInstance().getGreensTheoremByCancellationA11yStrings().keyboardHelp;
const repoName = "circulation-lab";

/** The cell picker's keys, shared by its listener and the keyboard-help dialog. */
const CellPickerHotkeyData = {
  /** Step to the neighbouring cell; with nothing chosen, start from the first cell. */
  CHOOSE: new HotkeyData({
    keys: ["arrowLeft", "arrowRight", "arrowUp", "arrowDown"],
    repoName,
    keyboardHelpDialogLabelStringProperty: strings.chooseCellStringProperty,
    keyboardHelpDialogPDOMLabelStringProperty: strings.chooseCellDescriptionStringProperty,
  }),
  CLEAR: new HotkeyData({
    keys: ["escape"],
    repoName,
    keyboardHelpDialogLabelStringProperty: strings.clearCellStringProperty,
    keyboardHelpDialogPDOMLabelStringProperty: strings.clearCellDescriptionStringProperty,
  }),
} as const;

export default CellPickerHotkeyData;
