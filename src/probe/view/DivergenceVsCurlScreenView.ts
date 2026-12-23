import { DerivedProperty } from "scenerystack/axon";
import { Range, toFixedNumber } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { HBox, Node, RichText, VBox } from "scenerystack/scenery";
import type { ScreenViewOptions } from "scenerystack/sim";
import { Utterance } from "scenerystack/utterance-queue";
import Colors from "../../CirculationLabColors.js";
import { canvasText, drawField, fieldChoices, midpoint } from "../../common/FieldPlot.js";
import { GatedNode } from "../../common/GatedNode.js";
import {
  addPointDrag,
  arrow,
  button,
  checkbox,
  comboBox,
  computed,
  format,
  LabView,
  line,
  Plane,
  PlotCanvas,
  plotLabel,
  slider,
} from "../../common/LabView.js";
import { curl, divergence, fieldLabel, fields, probeTotals, squareEdges } from "../../common/model/VectorMath.js";
import { addPointGrip } from "../../common/PointGrip.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { CirculationLabPreferencesModel } from "../../preferences/CirculationLabPreferencesModel.js";
import { type DivergenceVsCurlModel, type Sign, signs } from "../model/DivergenceVsCurlModel.js";

export class DivergenceVsCurlScreenView extends LabView {
  public constructor(
    model: DivergenceVsCurlModel,
    preferences: CirculationLabPreferencesModel,
    options?: ScreenViewOptions,
  ) {
    const manager = StringManager.getInstance();
    const {
      controls: s,
      responses: r,
      headingStringProperty,
      screenSummary,
    } = manager.getDivergenceVsCurlA11yStrings();
    const { fieldProperty, xProperty, yProperty, sizeProperty, circulationProperty, prediction, judgedAtProperty } =
      model;
    const { predictFirstProperty } = preferences;
    // With the "predict first" preference off, the evidence is never gated.
    const revealedProperty = new DerivedProperty(
      [prediction.revealedProperty, predictFirstProperty],
      (committed, predictFirst) => committed || !predictFirst,
    );
    const properties = [...model.properties, prediction.verdictProperty, revealedProperty] as const;
    const formula = computed([fieldProperty], () => `F = ${fieldLabel(fieldProperty.value)}`);
    const edges = () => squareEdges([xProperty.value, yProperty.value], sizeProperty.value);
    const totals = () => probeTotals(fieldProperty.value, edges());
    const totalsText = computed(properties, () => {
      const { netFlux, netCirculation } = totals();
      return `∮ F · n ds = ${format(netFlux)}     ∮ F · dr = ${format(netCirculation)}`;
    });
    const normalized = computed(properties, () => {
      const area = sizeProperty.value ** 2;
      const { netFlux, netCirculation } = totals();
      return `∮ F · n ds / A = ${format(netFlux / area, 3)}      ∮ F · dr / A = ${format(netCirculation / area, 3)}`;
    });
    // What the ratios approach as the square shrinks onto its centre.
    const exact = computed(properties, () => {
      const at = [xProperty.value, yProperty.value] as const;
      return `${s.limitStringProperty.value}  ∇ · F = ${format(divergence(fieldProperty.value, at), 3)}   (∇ × F)<sub>z</sub> = ${format(curl(fieldProperty.value, at), 3)}`;
    });
    const sides = computed(properties, () => {
      const result = totals();
      const values = circulationProperty.value ? result.circulation : result.flux;
      const formulaSymbol = circulationProperty.value ? "F · dr" : "F · n ds";
      return `${formulaSymbol} ①–④: ${values.map((value) => format(value)).join(" / ")}`;
    });
    const questionText = () =>
      circulationProperty.value ? s.predictCurlStringProperty.value : s.predictDivergenceStringProperty.value;
    const question = computed([circulationProperty], questionText);
    const plainQuestion = () => questionText().replace(/<[^>]+>/g, "");
    const feedbackDependencies = [prediction.verdictProperty, prediction.answeredAsProperty, judgedAtProperty];
    const feedback = computed(feedbackDependencies, () => {
      const verdict = prediction.verdictProperty.value;
      const answer = prediction.answeredAs;
      const judgedAt = judgedAtProperty.value;
      if (verdict === null || answer === null || judgedAt === null) {
        return "";
      }
      const sentence = StringUtils.fillIn(s.predictAnswerStringProperty.value, {
        value: s[`${answer}StringProperty`].value.toLowerCase(),
        x: format(judgedAt[0]),
        y: format(judgedAt[1]),
      });
      return `${verdict === "right" ? s.predictRightStringProperty.value : s.predictWrongStringProperty.value} ${sentence}`;
    });
    const details = computed(
      [
        formula,
        totalsText,
        normalized,
        exact,
        sides,
        xProperty,
        yProperty,
        sizeProperty,
        revealedProperty,
        question,
        feedback,
      ],
      () => {
        const start = `${canvasText(formula.value)}. (x, y) = (${format(xProperty.value)}, ${format(yProperty.value)}). A = ${format(sizeProperty.value ** 2)}.`;
        // The measurements answer the prediction, so the description holds them back too.
        return revealedProperty.value
          ? `${start} ${feedback.value} ${totalsText.value}. ${normalized.value}. ${exact.value.replace(/<[^>]+>/g, "")}. ${sides.value}.`
          : `${start} ${plainQuestion()} ${s.gateMeasureStringProperty.value}`;
      },
    );
    const plane = new Plane(new Range(-2.55, 2.55), new Range(-2.55, 2.55));
    const plot = new PlotCanvas(properties, (context, colors) => {
      plane.axes(context, colors);
      drawField(context, plane, fieldProperty.value, colors);
      const result = totals();
      edges().forEach((edge, index) => {
        if (!revealedProperty.value) {
          line(context, edge.map(plane.project), colors.accent, 3);
          return;
        }
        const [[x, y], [a, b]] = edge;
        const [u, v] = midpoint(edge);
        line(context, edge.map(plane.project), colors.accent, 3);
        const length = sizeProperty.value;
        const tx = (a - x) / length;
        const ty = (b - y) / length;
        const nx = ty;
        const ny = -tx;
        const circulation = circulationProperty.value;
        const contribution = (circulation ? result.circulation : result.flux)[index] ?? 0;
        // Each arrow's length is the edge's contribution per unit length, on a shared scale.
        const largest = Math.max(1e-9, ...(circulation ? result.circulation : result.flux).map(Math.abs));
        const reach = (0.4 * contribution) / largest;
        const tail = plane.project([u + 0.1 * nx, v + 0.1 * ny]);
        const tip = plane.project([
          u + 0.1 * nx + reach * (circulation ? tx : nx),
          v + 0.1 * ny + reach * (circulation ? ty : ny),
        ]);
        arrow(context, tail, tip, colors.alternate);
        const caption = ["①", "②", "③", "④"][index];
        plotLabel(
          context,
          `${caption} ${format(contribution)}`,
          plane.project([u + 0.44 * nx + 0.08, v + 0.44 * ny]),
          colors.ink,
        );
      });
      plotLabel(context, canvasText(formula.value), [16, 25], colors.ink);
    });
    addPointDrag(plot, plane, xProperty, yProperty, s.dragTargetStringProperty);
    // The upper-right corner resizes the square about its centre. Its offsets are summed, so every
    // arrow key grows or shrinks the square by one step. The corner sits at half the size, which can
    // fall between hundredths, so only the resulting size is rounded.
    addPointGrip(plot, plane, {
      name: s.cornerStringProperty,
      position: () => [xProperty.value + sizeProperty.value / 2, yProperty.value + sizeProperty.value / 2],
      moveTo: ([px, py]) => {
        const reach = Math.max(0, px - xProperty.value) + Math.max(0, py - yProperty.value);
        sizeProperty.value = sizeProperty.range.constrainValue(toFixedNumber(reach, 2));
      },
      dependencies: [xProperty, yProperty, sizeProperty],
      roundKeys: false,
      cursor: "nesw-resize",
    });
    const panelText = (value: typeof question, bold = false) =>
      new RichText(value, {
        font: `${bold ? "bold " : ""}14px sans-serif`,
        lineWrap: 300,
        fill: Colors.textColorProperty,
      });
    const reading = (value: typeof question, bold = false) =>
      new RichText(value, {
        font: `${bold ? "bold " : ""}15px sans-serif`,
        maxWidth: 300,
        fill: Colors.textColorProperty,
      });
    const verdictUtterance = new Utterance();
    const predict = (sign: Sign) => {
      model.predict(sign);
      verdictUtterance.alert = `${feedback.value} ${totalsText.value}`;
      choices.addAccessibleContextResponse(verdictUtterance);
    };
    const signButtons = signs.map((sign) => button(s[`${sign}StringProperty`], () => predict(sign)));
    // The buttons say only "Positive", "Zero" and "Negative", so their group carries the question.
    const choices = new HBox({
      spacing: 8,
      children: signButtons,
      tagName: "div",
      ariaRole: "group",
      accessibleName: computed([circulationProperty], plainQuestion),
      accessibleNameBehavior: (_node, behavior, label) => ({ ...behavior, ariaLabel: label }),
    });
    const promptBox = new VBox({
      spacing: 8,
      align: "left",
      visibleProperty: predictFirstProperty,
      children: [panelText(question, true), choices, panelText(feedback)],
    });
    const listParent = new Node();
    super(
      {
        title: headingStringProperty,
        summary: screenSummary,
        details,
        plot,
        listParent,
        controls: [
          comboBox(fieldProperty, fieldChoices(fields), listParent, s.fieldStringProperty),
          slider(s.xStringProperty, xProperty, 0.05),
          slider(s.yStringProperty, yProperty, 0.05),
          slider(s.sizeStringProperty, sizeProperty, 0.1),
          checkbox(s.circulationStringProperty, circulationProperty),
          promptBox,
          reading(formula, true),
          new GatedNode(
            new VBox({
              spacing: 8,
              align: "left",
              children: [reading(totalsText), reading(normalized), reading(exact), reading(sides)],
            }),
            revealedProperty,
            s.gateMeasureStringProperty,
          ),
        ],
        readouts: [],
        reset: () => model.reset(),
      },
      options,
    );

    const modeUtterance = new Utterance();
    const modeListener = (showCirculation: boolean) => {
      modeUtterance.alert = StringUtils.fillIn(
        showCirculation ? r.showingCirculationStringProperty.value : r.showingFluxStringProperty.value,
        // A new mode asks a new question, and the totals would answer it.
        { details: predictFirstProperty.value ? plainQuestion() : totalsText.value },
      );
      this.addAccessibleContextResponse(modeUtterance);
    };
    circulationProperty.lazyLink(modeListener);
    this.addDisposable({ dispose: () => circulationProperty.unlink(modeListener) });
    this.addDisposable(promptBox);
    this.addDisposable(revealedProperty);
  }
}
