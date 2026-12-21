/**
 * circulationLabQueryParameters.ts
 *
 * Sim-specific startup query parameters. This is the single place where every
 * sim-specific query parameter is declared and documented. Public-facing
 * parameters (intended for end users / sharing links) must set `public: true`.
 *
 * ── How to add a query parameter ──────────────────────────────────────────────
 * 1. Add an entry below with a `type`, `defaultValue`, and (if user-facing)
 *    `public: true`. Add `isValidValue` to bound numeric ranges.
 * 2. If it should also be user-editable at runtime, surface it as a preference
 *    in CirculationLabPreferencesModel (initialize that Property from this query parameter).
 *
 * Usage: append e.g. `?predictFirst=false` to the sim URL.
 */
import { logGlobal } from "scenerystack/phet-core";
import { QueryStringMachine } from "scenerystack/query-string-machine";
import CirculationLabNamespace from "../CirculationLabNamespace.js";

const circulationLabQueryParameters = QueryStringMachine.getAll({
  /**
   * Whether the Div & Curl screen asks the student to predict the sign of
   * ∇ · F (or of (∇ × F)z) at the square's centre before it shows the flux and
   * circulation readouts and the edge arrows. On by default: committing to a
   * sign first is what makes the measurement mean something. Turn it off for a
   * lecture demo or a worked example, where the readouts should be visible from
   * the start. Also editable in Preferences → Simulation.
   */
  predictFirst: {
    type: "boolean",
    defaultValue: true,
    public: true,
  },
});

CirculationLabNamespace.register("circulationLabQueryParameters", circulationLabQueryParameters);

// Log query parameters (for the console / PhET-iO).
logGlobal("phet.chipper.queryParameters");

export default circulationLabQueryParameters;
