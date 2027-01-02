import { defineSimulation, drawCard, drawLabStand, Plot, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import {
  buretteY,
  drawBeaker,
  drawBurette,
  drawBuretteZoom,
  drawCable,
  drawMagneticStirrer,
  drawMeter,
  drawStirBar,
  liquidColor,
  mixColor,
  molarIonConductivity,
  type ChemTheme,
} from '../../../sim-core/chem';
import {
  axisMax,
  checkTask,
  checkUnknown,
  concentrationFromEq,
  curve,
  degreeOfProtolysis,
  ELECTROLYTE_IDS,
  ELECTROLYTES,
  kohlrauschCurve,
  limitingMolarConductivity,
  molarConductivity,
  eqVolumes,
  fitBranches,
  kappaAt,
  lastEq,
  lensItems,
  makeTask,
  measuredKappa,
  measurementVolumes,
  measureStep,
  pretty,
  startVolume,
  stateAt,
  SYSTEM_IDS,
  SYSTEMS,
  unknownConc,
  type CondParams,
  type CondTask,
  type SystemId,
} from './model';
import { drawConductivityCell, drawIonLens, drawLensLegend, drawMiniCurve, ionColor } from './scene';

const L = (de: string, en: string) => ({ de, en });

/** Bürette fasst 50 mL. */
const CAPACITY = 50;
/** Ein Tropfen ≈ 0,05 mL. */
const DROP = 0.05;
/** Messspannung (Wechselspannung, Effektivwert) und Zellkonstante der Messzelle. */
const U_CELL = 2;
const K_CELL = 1;

type Mode = 'labor' | 'kurve' | 'ionen' | 'kohlrausch' | 'vergleich' | 'ueben';
type CompareSet = 'ph' | 'acids' | 'nh3' | 'precip';

const COMPARE_SETS: Record<Exclude<CompareSet, 'ph'>, SystemId[]> = {
  acids: ['hcl-naoh', 'ac-naoh', 'mix-naoh'],
  nh3: ['hcl-nh3', 'ac-nh3', 'naoh-hcl'],
  precip: ['baoh-h2so4', 'nacl-agno3', 'hcl-naoh'],
};

interface Layout {
  scene: Rect | null;
  chart: Rect;
  chart2: Rect | null;
  card: Rect | null;
}

const NONE: Rect = { x: 0, y: 0, w: 1, h: 1 };

/** Aufteilung der Zeichenfläche je Ansicht (breit: nebeneinander, schmal: untereinander). */
function layoutFor(mode: Mode, cmp: CompareSet, w: number, h: number, quizSide: boolean): Layout {
  const wide = w >= 600 && w / h >= 1.1;
  if (mode === 'labor') {
    if (wide) {
      const sw = Math.round(w * 0.45);
      return { scene: { x: 0, y: 0, w: sw, h }, chart: { x: sw, y: 0, w: w - sw, h }, chart2: null, card: null };
    }
    const sh = Math.round(h * 0.5);
    return { scene: { x: 0, y: 0, w, h: sh }, chart: { x: 0, y: sh, w, h: h - sh }, chart2: null, card: null };
  }
  if (mode === 'kurve' || mode === 'ionen' || mode === 'kohlrausch') {
    if (wide) {
      const cw = Math.max(230, Math.min(330, Math.round(w * 0.34)));
      return { scene: null, chart: { x: 0, y: 0, w: w - cw, h }, chart2: null, card: { x: w - cw, y: 0, w: cw, h } };
    }
    const ch = Math.round(h * 0.56);
    return { scene: null, chart: { x: 0, y: 0, w, h: ch }, chart2: null, card: { x: 0, y: ch, w, h: h - ch } };
  }
  if (mode === 'vergleich') {
    if (cmp === 'ph') {
      const top = Math.round(h * 0.52);
      return { scene: null, chart: { x: 0, y: 0, w, h: top }, chart2: { x: 0, y: top, w, h: h - top }, card: null };
    }
    return { scene: null, chart: { x: 0, y: 0, w, h }, chart2: null, card: null };
  }
  // Üben: Text links bzw. oben, Kurve(n) rechts bzw. unten
  if (!quizSide) return { scene: null, chart: NONE, chart2: null, card: null };
  if (wide) return { scene: null, chart: { x: Math.round(w * 0.56), y: Math.round(h * 0.12), w: Math.round(w * 0.44), h: Math.round(h * 0.76) }, chart2: null, card: null };
  return { scene: null, chart: { x: 0, y: Math.round(h * 0.68), w, h: Math.round(h * 0.3) }, chart2: null, card: null };
}

/**
 * Leitfähigkeitstitration (Konduktometrie): Labor mit Bürette, Messzelle,
 * Leitfähigkeitsmessgerät und Teilchen-Lupe (Ionen wandern im Wechselfeld);
 * Auswertung mit Ausgleichsgeraden und Verdünnungskorrektur; Beiträge der
 * einzelnen Ionen; Vergleich mit der pH-Titration und zwischen Systemen;
 * Übungsaufgaben auf zwei Niveaus. Gerechnet wird exakt (Ladungsbilanz,
 * Löslichkeitsprodukt, Kohlrausch).
 */
export default defineSimulation({
  id: 'leitfaehigkeitstitration',
  images: { stand: 'stativ.webp', stirrer: 'magnetruehrer.webp', meter: 'leitfaehigkeitsmessgeraet.webp' },
  animated: true,
  animatedIf: (v) => v.mode === 'labor',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'labor', label: L('Labor', 'Lab') },
        { value: 'kurve', label: L('Kurve auswerten', 'Evaluate curve') },
        { value: 'ionen', label: L('Ionen-Beiträge', 'Ion contributions') },
        { value: 'kohlrausch', label: L('Kohlrausch (eA)', 'Kohlrausch (advanced)') },
        { value: 'vergleich', label: L('Vergleich', 'Compare') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'labor',
    },
    {
      key: 'sys',
      type: 'choice',
      label: L('Titration', 'Titration'),
      options: SYSTEM_IDS.map((id) => ({ value: id, label: SYSTEMS[id].name })),
      default: 'hcl-naoh',
      display: 'menu',
      visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'vergleich' && v.mode !== 'kohlrausch',
    },
    {
      key: 'cmp',
      type: 'choice',
      label: L('Vergleichen', 'Compare'),
      options: [
        { value: 'ph', label: L('mit der pH-Kurve', 'with the pH curve') },
        { value: 'acids', label: L('starke, schwache Säure, Gemisch', 'strong, weak acid, mixture') },
        { value: 'nh3', label: L('Ammoniak und Natronlauge', 'ammonia and sodium hydroxide') },
        { value: 'precip', label: L('Fällungstitrationen', 'precipitation titrations') },
      ],
      default: 'ph',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    {
      key: 'cs',
      type: 'number',
      label: L('Konzentration der Probe', 'Concentration of the sample'),
      min: 0.001,
      max: 0.5,
      step: 0.001,
      default: 0.1,
      unit: 'mol/L',
      visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'kohlrausch' && !(v.mode === 'labor' && v.uk === true),
    },
    {
      key: 'c2',
      type: 'number',
      label: L('zusätzlich Essigsäure', 'additional acetic acid'),
      min: 0,
      max: 0.5,
      step: 0.005,
      default: 0.05,
      unit: 'mol/L',
      visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'vergleich' && v.sys === 'mix-naoh',
    },
    { key: 'vs', type: 'number', label: L('Volumen der Probe (Pipette)', 'Volume of the sample (pipette)'), min: 5, max: 100, step: 1, default: 20, unit: 'mL', visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'kohlrausch' },
    { key: 'aq', type: 'number', label: L('Wasser zugeben', 'Add water'), min: 0, max: 200, step: 5, default: 80, unit: 'mL', visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'kohlrausch' },
    { key: 'ct', type: 'number', label: L('Konzentration der Maßlösung', 'Concentration of the titrant'), min: 0.01, max: 2, step: 0.01, default: 0.5, unit: 'mol/L', visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'kohlrausch' },
    { key: 'v', type: 'number', label: L('Zugegebene Maßlösung', 'Titrant added'), min: 0, max: 50, step: 0.05, default: 2, unit: 'mL', visibleIf: (v) => v.mode === 'labor' || v.mode === 'ionen' },
    {
      key: 'disp',
      type: 'choice',
      label: L('Messgröße', 'Quantity measured'),
      options: [
        { value: 'k', label: L('Leitfähigkeit κ', 'Conductivity κ') },
        { value: 'i', label: L('Stromstärke I bei 2 V', 'Current I at 2 V') },
      ],
      default: 'k',
      visibleIf: (v) => v.mode === 'labor' || v.mode === 'kurve',
    },
    { key: 'lens', type: 'boolean', label: L('Teilchen-Lupe', 'Particle lens'), default: true, visibleIf: (v) => v.mode === 'labor' },
    { key: 'tab', type: 'boolean', label: L('Messtabelle', 'Table of readings'), default: false, visibleIf: (v) => v.mode === 'labor' },
    { key: 'sc', type: 'boolean', label: L('Messwerte streuen (echtes Gerät)', 'Scatter in the readings (real meter)'), default: false, visibleIf: (v) => v.mode === 'labor' || v.mode === 'kurve' },
    { key: 'corr', type: 'boolean', label: L('Verdünnung herausrechnen', 'Correct for dilution'), default: false, visibleIf: (v) => v.mode === 'labor' || v.mode === 'kurve' },
    { key: 'uk', type: 'boolean', label: L('Unbekannte Probe: Konzentration selbst bestimmen', 'Unknown sample: find the concentration yourself'), default: false, visibleIf: (v) => v.mode === 'labor' },
    { key: 'un', type: 'number', label: L('Probe Nr.', 'Sample no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'labor' && v.uk === true },
    { key: 'ua', type: 'text', label: L('Deine Konzentration in mol/L', 'Your concentration in mol/L'), default: '', maxLength: 16, placeholder: L('z. B. 0,085', 'e.g. 0.085'), visibleIf: (v) => v.mode === 'labor' && v.uk === true },
    { key: 'fit', type: 'boolean', label: L('Ausgleichsgeraden', 'Fitted lines'), default: true, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'ex', type: 'boolean', label: L('Gerechnete Kurve zeigen', 'Show calculated curve'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'gs', type: 'boolean', label: L('Erst vermuten: Knick schätzen', 'Guess first: estimate the kink'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'gv', type: 'number', label: L('Deine Vermutung', 'Your guess'), min: 0, max: 50, step: 0.1, default: 3, unit: 'mL', visibleIf: (v) => v.mode === 'kurve' && v.gs === true },
    { key: 'kc', type: 'number', label: L('Konzentration c', 'Concentration c'), min: 0.0001, max: 0.1, step: 0.0001, default: 0.01, unit: 'mol/L', visibleIf: (v) => v.mode === 'kohlrausch' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'drop', label: L('1 Tropfen', '1 drop'), primary: true, visibleIf: (v) => v.mode === 'labor' },
    { id: 'add02', label: L('+ 0,2 mL', '+ 0.2 mL'), visibleIf: (v) => v.mode === 'labor' },
    { id: 'add1', label: L('+ 1 mL', '+ 1 mL'), visibleIf: (v) => v.mode === 'labor' },
    { id: 'restart', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'labor' },
    { id: 'ucheck', label: L('Ergebnis prüfen', 'Check result'), visibleIf: (v) => v.mode === 'labor' && v.uk === true },
    { id: 'unext', label: L('Neue Probe', 'New sample'), visibleIf: (v) => v.mode === 'labor' && v.uk === true },
    { id: 'reveal', label: L('Aufdecken', 'Reveal'), primary: true, visibleIf: (v) => v.mode === 'kurve' && v.gs === true },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'labor'
      ? L(
          'Gib Maßlösung zu und beobachte das Messgerät und die Ionen in der Lupe. Schnelle Ionen (H₃O⁺, OH⁻) wandern weit, langsame kaum.',
          'Add titrant and watch the meter and the ions in the lens. Fast ions (H₃O⁺, OH⁻) travel far, slow ones hardly move.',
        )
      : v.mode === 'kurve'
        ? L(
            'Die Messpunkte liegen auf Geraden. Ihr Schnittpunkt ist der Äquivalenzpunkt – auch wenn direkt am Knick die Punkte etwas abweichen.',
            'The readings lie on straight lines. Where they cross is the equivalence point – even if the points right at the kink deviate a little.',
          )
        : v.mode === 'ionen'
          ? L(
              'Jedes Ion trägt c · λ zur Leitfähigkeit bei. Schieb das Volumen und sieh, welches Ion verschwindet und welches dazukommt.',
              'Each ion contributes c · λ to the conductivity. Move the volume and see which ion disappears and which comes in.',
            )
          : v.mode === 'kohlrausch'
            ? L(
                'Molare Leitfähigkeit Λ = κ / c: Leitfähigkeit je Mol gelöstem Stoff. Starke Elektrolyte verlieren nur wenig, schwache sehr viel, wenn c steigt.',
                'Molar conductivity Λ = κ / c: conductivity per mole of solute. Strong electrolytes lose little, weak ones a lot as c rises.',
              )
          : v.mode === 'vergleich'
            ? L(
                'Gleiche Stoffmenge → Knick beim selben Volumen. Die Form der Kurve verrät, welche Ionen ersetzt werden.',
                'Same amount → kink at the same volume. The shape of the curve tells which ions are replaced.',
              )
            : L('Rechne und gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Work it out and enter the number. A comma or a point are both fine.'),
  readouts: [
    { key: 'meas', label: L('Messwert', 'Reading') },
    { key: 'vol', label: L('Zugegeben', 'Added') },
    { key: 'eqn', label: L('Reaktion', 'Reaction') },
    { key: 'state', label: L('Was passiert', 'What happens'), spoiler: true },
    { key: 'eq', label: L('Äquivalenzpunkt', 'Equivalence point'), spoiler: true },
    { key: 'calc', label: L('Auswertung', 'Evaluation'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Salzsäure mit Natronlauge', 'Hydrochloric acid with NaOH'), values: { mode: 'labor', sys: 'hcl-naoh', cs: 0.1, vs: 20, aq: 80, ct: 0.5, v: 2, lens: true } },
    { id: 'weak', label: L('Schwache Säure: Essigsäure', 'Weak acid: acetic acid'), values: { mode: 'kurve', sys: 'ac-naoh', cs: 0.1, vs: 20, aq: 80, ct: 0.5, fit: true } },
    { id: 'mix', label: L('Gemisch: zwei Knicke', 'Mixture: two kinks'), values: { mode: 'kurve', sys: 'mix-naoh', cs: 0.05, c2: 0.1, vs: 20, aq: 80, ct: 0.5, fit: true } },
    { id: 'baso4', label: L('Barytwasser: fast null', 'Baryta water: almost zero'), values: { mode: 'labor', sys: 'baoh-h2so4', cs: 0.05, vs: 20, aq: 80, ct: 0.5, v: 1.5, lens: true } },
    { id: 'chloride', label: L('Chlorid im Wasser (Fällung)', 'Chloride in water (precipitation)'), values: { mode: 'kurve', sys: 'nacl-agno3', cs: 0.01, vs: 100, aq: 0, ct: 0.05, fit: true } },
    { id: 'weakweak', label: L('Essigsäure mit Ammoniak', 'Acetic acid with ammonia'), values: { mode: 'kurve', sys: 'ac-nh3', cs: 0.1, vs: 20, aq: 80, ct: 0.5, fit: true } },
    { id: 'dilution', label: L('Verdünnung krümmt die Äste', 'Dilution bends the branches'), values: { mode: 'kurve', sys: 'hcl-naoh', cs: 0.1, vs: 20, aq: 0, ct: 0.1, fit: true, corr: false } },
    { id: 'ions', label: L('Welches Ion trägt wie viel?', 'Which ion carries how much?'), values: { mode: 'ionen', sys: 'hcl-naoh', cs: 0.1, vs: 20, aq: 80, ct: 0.5, v: 2 } },
    { id: 'vsph', label: L('Leitfähigkeit und pH', 'Conductivity and pH'), values: { mode: 'vergleich', cmp: 'ph', sys: 'ac-nh3', cs: 0.1, vs: 20, aq: 80, ct: 0.5 } },
    { id: 'kohlrausch', label: L('Starke und schwache Elektrolyte', 'Strong and weak electrolytes'), values: { mode: 'kohlrausch', kc: 0.01 } },
    { id: 'unknown', label: L('Unbekannte Probe', 'Unknown sample'), values: { mode: 'labor', sys: 'hcl-naoh', uk: true, un: 1, v: 0, vs: 20, aq: 80, ct: 0.5, tab: true } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvasLab: 'Labor: Bürette über einem Becherglas mit Messzelle und Leitfähigkeitsmessgerät, daneben die Messkurve',
      canvasCurve: 'Leitfähigkeitskurve mit Messpunkten, Ausgleichsgeraden und Äquivalenzpunkt',
      canvasIons: 'Beiträge der einzelnen Ionen zur Leitfähigkeit als gestapelte Flächen',
      canvasCmp: 'Vergleich von Leitfähigkeitskurven',
      canvasQuiz: 'Übungsaufgabe zur Leitfähigkeitstitration',
      meter: 'Leitfähigkeit',
      meterI: 'Stromstärke',
      xLabel: 'V(Maßlösung) in mL',
      yK: 'κ in mS/cm',
      yKc: "κ' (korrigiert) in mS/cm",
      yI: 'I in mA',
      yIc: "I' (korrigiert) in mA",
      yPh: 'pH',
      measK: 'κ = {k} mS/cm',
      measI: 'I = {k} mA (U = 2 V~)',
      volText: '{v} mL {f}',
      sStart: 'Start: Nur die Probe ist im Becherglas.',
      sEq: 'Äquivalenzpunkt: Probe und Maßlösung in gleicher Stoffmenge – hier knickt die Kurve.',
      eqText: '{v} mL',
      calcText: 'c(Probe) = {ct} mol/L · {v} mL / {vs} mL = {c} mol/L',
      calcMix: 'c(HCl) = {ct} · {v1} / {vs} = {c1} mol/L; c(Essigsäure) = {ct} · ({v2} − {v1}) / {vs} = {c2} mol/L',
      ep: 'ÄP',
      ep2: '{n}. ÄP',
      crossing: 'Schnittpunkt {v} mL',
      beyond: 'Der Äquivalenzpunkt liegt bei {v} mL – mehr, als die Bürette fasst. Konzentrierte Maßlösung nehmen.',
      lensTitle: 'Ionen im Wechselfeld',
      lensNote: 'Weg der Ionen ∝ Ionenleitfähigkeit λ in S·cm²/mol. Wasser ist nicht gezeigt.',
      tabV: 'V in mL',
      cardTitle: 'So entsteht die Kurve',
      cardBefore: 'Vor dem Äquivalenzpunkt',
      cardAfter: 'Danach',
      cardEval: 'Auswertung',
      cardFit: 'Schnittpunkt der Geraden: {v} mL (wahr: {t} mL)',
      cardFitNone: 'Zu wenige Messpunkte für die Geraden.',
      cardCorr: 'Ohne Verdünnungskorrektur sind die Äste leicht gekrümmt, weil das Volumen wächst. Korrektur: κ\' = κ · (V₀ + V) / V₀ mit V₀ = {v0} mL.',
      cardCorrOn: 'Verdünnung herausgerechnet: κ\' = κ · (V₀ + V) / V₀, V₀ = {v0} mL.',
      cardDilute: 'Tipp: viel Wasser vorlegen oder konzentrierte Maßlösung nehmen – dann bleiben die Äste gerade.',
      guessHidden: 'Wo knickt die Kurve? Zieh die Linie auf deine Vermutung und tippe auf „Aufdecken“.',
      guessLine: 'Vermutung',
      guessResult: 'Vermutung {g} mL, Knick {r} mL (Abstand {d} mL)',
      guessGood: 'sehr gut!',
      ionsTitle: 'Ionenleitfähigkeit λ in S·cm²/mol',
      ionsNow: 'Bei {v} mL: κ = {k} mS/cm',
      ionsShare: '{ion}: {c} mmol/L · {l} = {k} mS/cm',
      ionsWhy: 'H₃O⁺ und OH⁻ sind so schnell, weil nicht das Ion selbst wandert: Ein Proton springt über Wasserstoffbrücken von Molekül zu Molekül (Grotthuss-Mechanismus).',
      ionsMolecules: 'Ohne Ladung, leitet nicht: {m}',
      ionsSolid: 'Niederschlag {s}: {n} mmol – leitet nicht',
      canvasKohl: 'Molare Leitfähigkeit über der Wurzel der Konzentration für starke und schwache Elektrolyte',
      kX: '√c mit c in mol/L',
      kY: 'Λ in S·cm²/mol',
      kTitle: 'Bei c = {c} mol/L',
      kRow: '{n}: Λ = {l} S·cm²/mol',
      kAlpha: 'α = {a} %',
      kStrong: 'Starke Elektrolyte (Kohlrausch): Λ = Λ° − k · √c. Die Ionen bremsen sich gegenseitig (Ionenwolke); verlängert man die Gerade bis c = 0, liest man Λ° ab.',
      kWeak: 'Schwache Elektrolyte (Ostwald): K = α² · c / (1 − α). Mit wachsendem c ist ein immer kleinerer Anteil protolysiert – Λ fällt steil. Λ° lässt sich hier nicht durch Verlängern ablesen.',
      kModel: 'Modell: Grenzgesetz von Debye-Hückel-Onsager (gut bis etwa 0,01 mol/L), 25 °C.',
      kLimit: 'Λ° = {l}',
      cmpK: 'Leitfähigkeit',
      cmpPh: 'pH-Wert (gleiche Titration)',
      cmpTau: 'Titrationsgrad τ = V / V(letzter ÄP)',
      unkTask: 'Unbekannte Probe Nr. {n}: {v} mL {s}. Bestimme die Konzentration aus dem Knick und gib sie unten ein.',
      unkHigh: 'Zu groß – prüfe den Schnittpunkt.',
      unkLow: 'Zu klein – prüfe den Schnittpunkt.',
      unkSolution: 'Richtig wäre {c} mol/L.',
      qBad: 'Bitte eine Zahl eingeben.',
      qOk: 'Richtig!',
      qCurve: 'So sieht die Titration aus',
      qChoices: 'Welche Kurve?',
    },
    en: {
      canvasLab: 'Lab: burette above a beaker with conductivity cell and meter, next to it the measured curve',
      canvasCurve: 'Conductivity curve with readings, fitted lines and equivalence point',
      canvasIons: 'Contributions of the individual ions to the conductivity as stacked areas',
      canvasCmp: 'Comparison of conductivity curves',
      canvasQuiz: 'Practice task on conductometric titration',
      meter: 'Conductivity',
      meterI: 'Current',
      xLabel: 'V(titrant) in mL',
      yK: 'κ in mS/cm',
      yKc: "κ' (corrected) in mS/cm",
      yI: 'I in mA',
      yIc: "I' (corrected) in mA",
      yPh: 'pH',
      measK: 'κ = {k} mS/cm',
      measI: 'I = {k} mA (U = 2 V AC)',
      volText: '{v} mL {f}',
      sStart: 'Start: only the sample is in the beaker.',
      sEq: 'Equivalence point: sample and titrant in equal amounts – this is where the curve kinks.',
      eqText: '{v} mL',
      calcText: 'c(sample) = {ct} mol/L · {v} mL / {vs} mL = {c} mol/L',
      calcMix: 'c(HCl) = {ct} · {v1} / {vs} = {c1} mol/L; c(acetic acid) = {ct} · ({v2} − {v1}) / {vs} = {c2} mol/L',
      ep: 'EP',
      ep2: 'EP {n}',
      crossing: 'Crossing {v} mL',
      beyond: 'The equivalence point is at {v} mL – more than the burette holds. Use a more concentrated titrant.',
      lensTitle: 'Ions in the alternating field',
      lensNote: 'Distance travelled ∝ ionic conductivity λ in S·cm²/mol. Water is not shown.',
      tabV: 'V in mL',
      cardTitle: 'How the curve comes about',
      cardBefore: 'Before the equivalence point',
      cardAfter: 'After it',
      cardEval: 'Evaluation',
      cardFit: 'Lines cross at {v} mL (true: {t} mL)',
      cardFitNone: 'Too few readings for the lines.',
      cardCorr: "Without dilution correction the branches are slightly curved because the volume grows. Correction: κ' = κ · (V₀ + V) / V₀ with V₀ = {v0} mL.",
      cardCorrOn: "Dilution corrected: κ' = κ · (V₀ + V) / V₀, V₀ = {v0} mL.",
      cardDilute: 'Tip: put plenty of water in the beaker or use a concentrated titrant – then the branches stay straight.',
      guessHidden: 'Where does the curve kink? Drag the line to your guess and tap “Reveal”.',
      guessLine: 'Guess',
      guessResult: 'Guess {g} mL, kink {r} mL (off by {d} mL)',
      guessGood: 'very good!',
      ionsTitle: 'Ionic conductivity λ in S·cm²/mol',
      ionsNow: 'At {v} mL: κ = {k} mS/cm',
      ionsShare: '{ion}: {c} mmol/L · {l} = {k} mS/cm',
      ionsWhy: 'H₃O⁺ and OH⁻ are so fast because the ion itself does not travel: a proton jumps from molecule to molecule along hydrogen bonds (Grotthuss mechanism).',
      ionsMolecules: 'Uncharged, does not conduct: {m}',
      ionsSolid: 'Precipitate {s}: {n} mmol – does not conduct',
      canvasKohl: 'Molar conductivity against the square root of the concentration for strong and weak electrolytes',
      kX: '√c with c in mol/L',
      kY: 'Λ in S·cm²/mol',
      kTitle: 'At c = {c} mol/L',
      kRow: '{n}: Λ = {l} S·cm²/mol',
      kAlpha: 'α = {a} %',
      kStrong: 'Strong electrolytes (Kohlrausch): Λ = Λ° − k · √c. The ions slow each other down (ionic atmosphere); extending the line to c = 0 gives Λ°.',
      kWeak: 'Weak electrolytes (Ostwald): K = α² · c / (1 − α). As c grows an ever smaller share is protolysed – Λ falls steeply. Here Λ° cannot be read off by extending the curve.',
      kModel: 'Model: Debye–Hückel–Onsager limiting law (good up to about 0.01 mol/L), 25 °C.',
      kLimit: 'Λ° = {l}',
      cmpK: 'Conductivity',
      cmpPh: 'pH (same titration)',
      cmpTau: 'Degree of titration τ = V / V(last EP)',
      unkTask: 'Unknown sample no. {n}: {v} mL of {s}. Find the concentration from the kink and enter it below.',
      unkHigh: 'Too high – check the crossing.',
      unkLow: 'Too low – check the crossing.',
      unkSolution: 'The answer is {c} mol/L.',
      qBad: 'Please enter a number.',
      qOk: 'Correct!',
      qCurve: 'This is what the titration looks like',
      qChoices: 'Which curve?',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasLab'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const num = (x: number, d = 2) => fmt.num(x, d);
    /** Aufgabenmodus (`_hide=1`): Auswertung und Erklärung auch im Bild verdecken. */
    const hideKey = () => ctx.isHidden('calc');
    const chem = (): ChemTheme => ctx.theme;

    let task: CondTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    let revealed = false;
    let visited = new Set<number>();
    let unkResult: { ok: boolean; off: number } | 'bad' | null = null;
    let phase = 0;
    let stir = 0;
    let dropT = 1;

    const showQuizSide = () => p.mode === 'ueben' && (task.kind === 'shape' || verdict === true || tries >= 2);
    const lay = (w: number, h: number) => layoutFor(p.mode as Mode, p.cmp as CompareSet, w, h, showQuizSide());

    const plot = new Plot(surface, { x: [0, 10], y: [0, 10], equalAspect: false, pan: false, zoom: false, controls: false, region: (w, h) => lay(w, h).chart });
    const plot2 = new Plot(surface, { x: [0, 10], y: [0, 14], equalAspect: false, pan: false, zoom: false, controls: false, region: (w, h) => lay(w, h).chart2 ?? NONE });

    plot.addHandle({
      get: () => [p.gv, 0],
      set: (x) => {
        ctx.set({ gv: Math.round(Math.max(0, Math.min(axisMax(params()), x)) * 10) / 10 });
        revealed = false;
      },
      axis: 'x',
      enabled: () => p.mode === 'kurve' && p.gs === true,
      color: () => ctx.theme.series[4]!,
    });

    const unknown = () => p.mode === 'labor' && p.uk === true;
    const params = (): CondParams => ({
      sys: p.sys as SystemId,
      cs: unknown() ? unknownConc(p.un, p.sys as SystemId) : p.cs,
      c2: p.sys === 'mix-naoh' ? p.c2 : 0,
      vs: p.vs,
      aq: p.aq,
      ct: p.ct,
    });
    const sys = () => SYSTEMS[p.sys as SystemId];
    const current = () => p.mode === 'labor' && p.disp === 'i';
    /** Messwert in der gewählten Größe (κ oder I). */
    const shown = (k: number) => (p.disp === 'i' && (p.mode === 'labor' || p.mode === 'kurve') ? (k / K_CELL) * U_CELL : k);
    const yLabel = () => {
      const i = p.disp === 'i' && (p.mode === 'labor' || p.mode === 'kurve');
      return ctx.t(i ? (p.corr ? 'yIc' : 'yI') : p.corr && (p.mode === 'labor' || p.mode === 'kurve') ? 'yKc' : 'yK');
    };

    /* -------------------------------------------------------------- */
    /* Kurven (zwischengespeichert)                                   */
    /* -------------------------------------------------------------- */

    const curveCache = new Map<string, [number, number][]>();
    function cachedCurve(cp: CondParams, xmax: number, corrected: boolean): [number, number][] {
      const key = `${cp.sys}|${cp.cs}|${cp.c2}|${cp.vs}|${cp.aq}|${cp.ct}|${xmax}|${corrected}`;
      let c = curveCache.get(key);
      if (!c) {
        if (curveCache.size > 40) curveCache.clear();
        c = curve(cp, xmax, cp.sys === 'baoh-h2so4' ? 120 : 200, corrected);
        curveCache.set(key, c);
      }
      return c;
    }

    /** Größter Wert der Kurve, für eine ruhige y-Achse beim Titrieren. */
    function yTop(cp: CondParams, xmax: number, corrected: boolean): number {
      const pts = cachedCurve(cp, xmax, corrected);
      const m = Math.max(...pts.map(([, y]) => y));
      return niceCeil(shown(m) * 1.12);
    }

    function niceCeil(x: number): number {
      if (x <= 0) return 1;
      const e = 10 ** Math.floor(Math.log10(x));
      for (const f of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (f * e >= x - 1e-12) return f * e;
      return 10 * e;
    }

    function setupPlots(): void {
      const mode = p.mode as Mode;
      const cp = params();
      if (mode === 'ueben') {
        const xm = axisMax(task.setup);
        plot.setAxes({ x: { label: ctx.t('xLabel'), minStep: 1 }, y: { label: ctx.t('yK') } });
        plot.setRangePadded([0, xm], [0, yTop(task.setup, xm, false)], { left: 44, right: 14, top: 30, bottom: 28 });
        return;
      }
      if (mode === 'kohlrausch') {
        plot.setAxes({ x: { label: ctx.t('kX'), minStep: 0.05 }, y: { label: ctx.t('kY'), minStep: 50 } });
        plot.setRangePadded([0, 0.32], [0, 450], { left: 48, right: 14, top: 30, bottom: 28 });
        return;
      }
      if (mode === 'vergleich' && p.cmp !== 'ph') {
        plot.setAxes({ x: { label: ctx.t('cmpTau'), minStep: 0.5 }, y: { label: ctx.t('yK') } });
        const set = COMPARE_SETS[p.cmp as Exclude<CompareSet, 'ph'>];
        let top = 1;
        for (const id of set) {
          const sp = { ...cp, sys: id, c2: id === 'mix-naoh' ? cp.cs : 0 };
          top = Math.max(top, yTop(sp, lastEq(sp) * 2, false));
        }
        // oben Platz für die Legende, damit sie nicht auf den Kurven liegt
        plot.setRangePadded([0, 2], [0, top], { left: 44, right: 14, top: 112, bottom: 28 });
        return;
      }
      // im Labor reicht die Achse auch bis zum zugegebenen Volumen
      const xm = mode === 'labor' ? Math.max(axisMax(cp), Math.min(CAPACITY, p.v)) : axisMax(cp);
      const corr = p.corr && (mode === 'labor' || mode === 'kurve');
      plot.setAxes({ x: { label: ctx.t('xLabel'), minStep: 0.5 }, y: { label: yLabel() } });
      plot.setRangePadded([0, xm], [0, yTop(cp, xm, corr)], { left: 44, right: 14, top: 30, bottom: 28 });
      plot2.setAxes({ x: { label: ctx.t('xLabel'), minStep: 0.5 }, y: { label: ctx.t('yPh'), minStep: 2 } });
      plot2.setRangePadded([0, xm], [0, 14], { left: 44, right: 14, top: 26, bottom: 28 });
    }

    /* -------------------------------------------------------------- */
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function stateText(v: number): string {
      const eqs = eqVolumes(params());
      const s = sys();
      if (v < 1e-9) return ctx.t('sStart');
      const near = eqs.find((e) => Math.abs(v - e) <= Math.max(0.05, e * 0.02));
      if (near !== undefined) return ctx.t('sEq');
      return v < eqs[eqs.length - 1]! ? s.before[ctx.lang] : s.after[ctx.lang];
    }

    function evaluationText(): string {
      const cp = params();
      const eqs = eqVolumes(cp);
      if (cp.sys === 'mix-naoh' && eqs.length === 2) {
        return tr('calcMix', { ct: num(cp.ct, 2), v1: num(eqs[0]!), v2: num(eqs[1]!), vs: num(cp.vs, 0), c1: num(concentrationFromEq(eqs[0]!, cp.ct, cp.vs), 4), c2: num(concentrationFromEq(eqs[1]! - eqs[0]!, cp.ct, cp.vs), 4) });
      }
      return tr('calcText', { ct: num(cp.ct, 2), v: num(eqs[0]!), vs: num(cp.vs, 0), c: num(concentrationFromEq(eqs[0]!, cp.ct, cp.vs), 4) });
    }

    function updateReadouts(): void {
      const mode = p.mode as Mode;
      if (mode === 'ueben' || mode === 'vergleich' || mode === 'kohlrausch') {
        for (const k of ['meas', 'vol', 'state', 'eq', 'calc']) ctx.readout(k, null);
        ctx.readout('eqn', null);
        // Grenzleitfähigkeit der Essigsäure aus den Ionenwerten (nicht durch Verlängern ablesbar)
        if (mode === 'kohlrausch') ctx.readout('calc', `Λ°(CH₃COOH) = λ(H₃O⁺) + λ(CH₃COO⁻) = ${num(limitingMolarConductivity('acetic'), 1)} S·cm²/mol`);
        return;
      }
      const cp = params();
      const s = sys();
      ctx.readout('eqn', s.equations.join('  ·  '));
      ctx.readout('eq', unknown() ? null : eqVolumes(cp).map((v) => tr('eqText', { v: num(v) })).join('; '));
      ctx.readout('calc', unknown() ? null : evaluationText());
      if (mode === 'labor' || mode === 'ionen') {
        const k = mode === 'labor' ? measuredKappa(cp, p.v, p.sc, false) : kappaAt(cp, p.v);
        ctx.readout('meas', current() ? tr('measI', { k: num(shown(k)) }) : tr('measK', { k: num(k, 3) }));
        ctx.readout('vol', tr('volText', { v: num(p.v), f: s.titrantFormula }));
        ctx.readout('state', stateText(p.v));
      } else {
        ctx.readout('meas', tr('measK', { k: num(kappaAt(cp, 0), 3) }));
        ctx.readout('vol', null);
        ctx.readout('state', null);
      }
    }

    function updateAria(): void {
      const mode = p.mode as Mode;
      const key = mode === 'labor' ? 'canvasLab' : mode === 'kurve' ? 'canvasCurve' : mode === 'ionen' ? 'canvasIons' : mode === 'kohlrausch' ? 'canvasKohl' : mode === 'vergleich' ? 'canvasCmp' : 'canvasQuiz';
      surface.canvas.setAttribute('aria-label', ctx.t(key));
    }

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      let line = '';
      for (const word of t.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (g.measureText(next).width > maxW && line) {
          g.fillText(line, x, y);
          y += lh;
          line = word;
        } else line = next;
      }
      if (line) g.fillText(line, x, y);
      return y + lh;
    }

    /** Zeilenzahl, die `wrapText` mit der aktuellen Schrift braucht. */
    function countLines(t: string, maxW: number): number {
      const g = surface.g;
      let n = 1;
      let line = '';
      for (const word of t.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (g.measureText(next).width > maxW && line) {
          n++;
          line = word;
        } else line = next;
      }
      return n;
    }

    /* -------------------------------------------------------------- */
    /* Labor                                                          */
    /* -------------------------------------------------------------- */

    function drawScene(r: Rect): void {
      const g = surface.g;
      const th = chem();
      const cp = params();
      const v = Math.max(0, Math.min(CAPACITY, p.v));
      const sc = Math.max(0.55, Math.min(r.w / 330, r.h / 380, 1.5));
      const narrow = r.w < 330;
      const withLens = p.lens;
      const cx = r.x + r.w * (withLens ? 0.3 : 0.4);
      const baseY = r.y + r.h - 10 * sc;
      const bh = Math.min(112 * sc, r.h * 0.32);
      const bw = bh * 0.78;
      {
        const plate0 = baseY - 38 * sc;
        const top0 = r.y + 8 * sc;
        drawStand(cx - 76 * sc, top0 + (plate0 - bh * 0.86 - top0) * 0.4, cx - bw * 0.16, baseY, sc);
      }
      const { plateY } = drawMagneticStirrer(g, { x: cx, y: baseY, w: 124 * sc, h: 36 * sc, theme: th, on: true, image: ctx.images.get('stirrer'), plateTop: 0.17 });
      const total = startVolume(cp) + v;
      const level = Math.max(0.12, Math.min(1.05, total / 250));
      const st = stateAt(cp, v);
      // Niederschlag trübt die Lösung
      const cloud = st.precipitate ? Math.min(0.55, (st.precipitate.mmol / Math.max(1e-9, (cp.vs * cp.cs))) * 0.55) : 0;
      const sol = mixColor(liquidColor(th), mixColor(th.text, th.bg, th.dark ? 0.2 : 0.92), cloud);
      drawBeaker(g, { x: cx, y: plateY, h: bh, theme: th, level, liquid: sol, volume: 250, lang: ctx.lang, marks: !narrow });
      drawStirBar(g, { x: cx, y: plateY - 4 * sc, length: 26 * sc, angle: stir, theme: th });
      // Bürette
      const bx = cx - bw * 0.18;
      const top = r.y + 8 * sc;
      const tipY = plateY - bh * 0.86;
      const bH = tipY - top;
      drawBurette(g, { x: bx, top, h: bH, theme: th, lang: ctx.lang, reading: v, capacity: CAPACITY, liquid: liquidColor(th, 1), open: dropT < 1, width: Math.max(8, 11 * sc) });
      if (dropT < 1) {
        const y0 = tipY + 2;
        const yLiquid = plateY - level * bh * 0.8;
        const y = y0 + (yLiquid - y0) * dropT * dropT;
        g.save();
        g.fillStyle = liquidColor(th, 1);
        g.strokeStyle = withAlpha(th.text, 0.4);
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(bx, y, 2.6 * sc, 3.6 * sc, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
      }
      if (!narrow || r.h > 280) {
        const zr = Math.min(30 * sc, r.w * 0.1);
        const zx = bx - zr - 20 * sc;
        const yy = buretteY({ top, h: bH, capacity: CAPACITY }, v);
        const zy = Math.max(top + zr + 4, Math.min(yy, top + bH * 0.7));
        if (zx - zr > r.x + 2) {
          g.save();
          g.strokeStyle = withAlpha(th.muted, 0.6);
          g.setLineDash([3, 3]);
          g.beginPath();
          g.moveTo(zx + zr, zy);
          g.lineTo(bx - 6 * sc, yy);
          g.stroke();
          g.restore();
          drawBuretteZoom(g, { cx: zx, cy: zy, r: zr, reading: v, theme: th, lang: ctx.lang, capacity: CAPACITY });
        }
      }
      // Messzelle und Messgerät
      const px = cx + bw * 0.24;
      const cell = drawConductivityCell(g, { x: px, top: plateY - bh - 30 * sc, bottom: plateY - 10 * sc, w: 15 * sc, theme: th, active: true });
      // groß genug, dass der Messwert in der Anzeige des Fotos lesbar bleibt
      const mw = Math.max(Math.min(140 * sc, r.w * 0.36), Math.min(132, r.w * 0.36));
      const meterImg = ctx.images.get('meter');
      // Foto des Messgeräts (640 × 384) ist flacher als die gezeichnete Ersatzgrafik
      const mh = mw * (meterImg ? 384 / 640 : 0.72);
      const mx = Math.min(r.x + r.w - mw / 2 - 6, px + bw * 0.5 + mw / 2 + 10 * sc);
      const my = r.y + mh / 2 + 24;
      const k = measuredKappa(cp, v, p.sc, p.corr);
      const value = current() ? num(shown(k), 1) : num(k, k < 10 ? 2 : 1);
      const unit = current() ? 'mA' : 'mS/cm';
      const label = ctx.t(current() ? 'meterI' : 'meter');
      const sockets = meterImg ? drawMeterPhoto(meterImg, mx, my, mw, mh, value, unit) : drawMeter(g, { x: mx, y: my, w: mw, h: mh, value, unit, theme: th });
      // Name der Messgröße über dem Gerät (darunter verlaufen die Kabel)
      g.save();
      g.font = `600 12px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = th.text;
      g.fillText(label, mx, my - mh / 2 - 11);
      g.restore();
      drawCable(g, cell.cable.x - 2, cell.cable.y, sockets.minus.x, sockets.minus.y, th.text, 24 * sc);
      drawCable(g, cell.cable.x + 2, cell.cable.y, sockets.plus.x, sockets.plus.y, th.series[1]!, 30 * sc);
      // Teilchen-Lupe
      if (withLens) {
        // Platz für Titel und bis zu fünf Legendenzeilen darunter freihalten
        const legend = 12 * 0.9 + 12 * 1.9 + 5 * 12 * 1.4;
        const free = r.y + r.h - (my + mh / 2 + 18 * sc) - legend;
        const lr = Math.min(r.w * 0.17, r.h * 0.17, 80 * sc, Math.max(34, free / 2));
        const lx = r.x + r.w - Math.max(lr, 55) - 14 * sc;
        const ly = my + mh / 2 + lr + 18 * sc;
        if (ly + lr < r.y + r.h - 4) {
          const items = lensItems(cp, v, 12);
          g.save();
          g.strokeStyle = withAlpha(th.muted, 0.55);
          g.lineWidth = 1.2;
          g.setLineDash([4, 4]);
          g.beginPath();
          g.moveTo(px, plateY - level * bh * 0.45);
          g.lineTo(lx - lr - 8, ly + lr * 0.3);
          g.stroke();
          g.restore();
          drawIonLens(g, { cx: lx, cy: ly, r: lr, items, theme: th, phase, moving: !prefersReducedMotion(), tint: sol, labels: { field: ctx.t('lensTitle') } });
          const fs = Math.max(11, Math.min(12, lr * 0.15));
          const legendW = Math.min(r.w * 0.5, lr * 2.6);
          g.font = `700 ${fs}px ${th.font}`;
          // die Überschrift darf nicht über den Rand laufen
          const lgX = Math.max(r.x + 4, Math.min(lx + lr - legendW, r.x + r.w - g.measureText(ctx.t('lensTitle')).width - 6));
          const titleY = ly + lr + fs * 0.9;
          g.save();
          g.font = `700 ${fs}px ${th.font}`;
          g.fillStyle = th.text;
          g.textAlign = 'left';
          g.textBaseline = 'top';
          g.fillText(ctx.t('lensTitle'), lgX, titleY);
          g.restore();
          const legY = titleY + fs * 1.9;
          const hgt = drawLensLegend(g, { x: lgX, y: legY, w: legendW, items, theme: th, fs, fmt: num });
          if (r.w >= 400 && legY + hgt + fs * 4.2 < r.y + r.h) {
            g.save();
            g.font = `500 ${Math.max(11, fs - 1)}px ${th.font}`;
            g.fillStyle = th.muted;
            g.textAlign = 'left';
            g.textBaseline = 'top';
            wrapText(ctx.t('lensNote'), lgX, legY + hgt + 2, legendW, Math.max(11, fs - 1) * 1.3);
            g.restore();
          }
        }
      }
      const last = lastEq(cp);
      if (last > CAPACITY) {
        g.save();
        g.font = `600 ${Math.max(11, 12 * sc)}px ${th.font}`;
        g.fillStyle = th.series[3]!;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        wrapText(tr('beyond', { v: num(last, 1) }), r.x + 8, r.y + r.h * 0.45, r.w * 0.32, Math.max(11, 12 * sc) * 1.3);
        g.restore();
      }
    }

    /** Foto des Leitfähigkeitsmessgeräts: Messwert in die leere Anzeige, Kabel an die Buchse rechts. */
    function drawMeterPhoto(img: CanvasImageSource, x: number, y: number, w: number, h: number, value: string, unit: string): { minus: { x: number; y: number }; plus: { x: number; y: number } } {
      const g = surface.g;
      const left = x - w / 2;
      const top = y - h / 2;
      g.drawImage(img, left, top, w, h);
      // Anzeige im Foto: x 125 … 490, y 105 … 215 (von 640 × 384)
      const dx = left + w * (125 / 640);
      const dw = w * (365 / 640);
      const dy = top + h * (105 / 384);
      const dh = h * (110 / 384);
      g.save();
      g.fillStyle = '#2b312b';
      g.textBaseline = 'middle';
      g.textAlign = 'right';
      // Messwert und Einheit in einer Zeile (rechtsbündig): beide Größen schrumpfen gemeinsam, bis die Zeile in die Anzeige passt
      let vs = dh * 0.6;
      let us = Math.max(8, vs * 0.72);
      const wid = () => {
        g.font = `600 ${vs}px ${ctx.theme.font}`;
        const wv = g.measureText(value).width;
        g.font = `500 ${us}px ${ctx.theme.font}`;
        return { wv, wu: g.measureText(unit).width };
      };
      while (vs > 6 && wid().wv + wid().wu + vs * 0.4 > dw - 20) {
        vs -= 0.5;
        us = Math.max(8, vs * 0.72);
      }
      const { wu } = wid();
      g.fillText(unit, dx + dw - 10, dy + dh * 0.52);
      g.font = `600 ${vs}px ${ctx.theme.font}`;
      g.fillText(value, dx + dw - 10 - wu - vs * 0.4, dy + dh * 0.5);
      g.restore();
      // Buchse rechts unten im Foto
      const sock = { x: left + w * (548 / 640), y: top + h * (255 / 384) };
      return { minus: { x: sock.x - 2, y: sock.y }, plus: { x: sock.x + 2, y: sock.y } };
    }

    /** Laborstativ mit Klemme: Foto, sonst gezeichnet. */
    function drawStand(rodX: number, armY: number, armTo: number, floorY: number, sc: number): void {
      const g = surface.g;
      const th = ctx.theme;
      const img = ctx.images.get('stand');
      if (img && drawLabStand(g, img, { rodX, armY, armTo: armTo - 4 * sc, floorY, scale: 0.5 * sc, dpr: surface.dpr, dark: th.dark })) {
        drawClamp(armTo, armY, sc);
        return;
      }
      const steel = mixColor(th.muted, th.bg, 0.35);
      const metal = g.createLinearGradient(rodX - 4 * sc, 0, rodX + 4 * sc, 0);
      metal.addColorStop(0, mixColor(steel, th.text, 0.35));
      metal.addColorStop(0.45, mixColor(steel, th.bg, 0.6));
      metal.addColorStop(1, mixColor(steel, th.text, 0.35));
      g.save();
      g.fillStyle = mixColor(th.text, th.bg, th.dark ? 0.55 : 0.15);
      roundRect(g, rodX - 34 * sc, floorY - 9 * sc, 70 * sc, 9 * sc, 3 * sc);
      g.fill();
      g.fillStyle = metal;
      g.fillRect(rodX - 3.5 * sc, armY - 14 * sc, 7 * sc, floorY - 9 * sc - (armY - 14 * sc));
      g.fillStyle = mixColor(steel, th.text, 0.2);
      g.fillRect(Math.min(rodX, armTo), armY - 2.5 * sc, Math.abs(armTo - rodX), 5 * sc);
      g.restore();
      drawClamp(armTo, armY, sc);
    }

    function drawClamp(x: number, y: number, sc: number): void {
      const g = surface.g;
      const th = ctx.theme;
      g.save();
      g.fillStyle = mixColor(th.text, th.bg, th.dark ? 0.45 : 0.25);
      roundRect(g, x - 11 * sc, y - 6 * sc, 22 * sc, 12 * sc, 3 * sc);
      g.fill();
      g.restore();
    }

    /** Messreihe im Labor: Schrittweite + einzeln besuchte Volumina bis v. */
    function labPoints(): [number, number][] {
      const cp = params();
      const step = measureStep(axisMax(cp));
      return measurementVolumes(Math.min(p.v, CAPACITY), step, visited).map((x) => [x, shown(measuredKappa(cp, x, p.sc, p.corr))] as [number, number]);
    }

    function drawLabChart(): void {
      const th = ctx.theme;
      const cp = params();
      const xm = Math.max(axisMax(cp), Math.min(CAPACITY, p.v));
      plot.begin();
      plot.grid();
      const list = labPoints();
      plot.polyline(list, { color: withAlpha(th.series[0]!, 0.4), width: 1.5 });
      for (const [x, y] of list) plot.point(x, y, { color: th.series[0], radius: 3.2 });
      const cur = list[list.length - 1]!;
      plot.point(cur[0], cur[1], { color: th.series[1], radius: 6.5 });
      const right = cur[0] > xm * 0.6;
      plot.text(cur[0], cur[1], `${num(cur[0])} mL · ${num(cur[1], cur[1] < 10 ? 2 : 1)}`, { color: th.series[1], size: 12, weight: 'bold', align: right ? 'right' : 'left', offset: [right ? -10 : 10, -12] });
      plot.axes();
      plot.end();
      if (p.tab) drawTable(list);
      if (unknown()) drawUnknownBox();
    }

    function drawTable(list: [number, number][]): void {
      const g = surface.g;
      const th = ctx.theme;
      const r = plot.rect;
      const fs = r.w < 360 ? 11 : 12;
      const rowH = fs * 1.45;
      const w = fs * 10;
      const maxRows = Math.max(3, Math.floor((r.h * 0.6) / rowH) - 2);
      const rows = list.length > maxRows ? list.slice(list.length - maxRows) : list;
      const h = (rows.length + 1 + (list.length > maxRows ? 1 : 0)) * rowH + 12;
      const x = r.x + r.w - w - 14;
      const y = r.y + 34;
      drawCard(g, { x, y, w, h }, th, th.series[0]);
      g.save();
      g.font = `700 ${fs}px ${th.font}`;
      g.textBaseline = 'middle';
      g.fillStyle = th.muted;
      let yy = y + 6 + rowH / 2;
      g.textAlign = 'right';
      g.fillText(ctx.t('tabV'), x + w * 0.48, yy);
      g.fillText(p.disp === 'i' ? 'I/mA' : 'κ', x + w - 10, yy);
      yy += rowH;
      g.font = `500 ${fs}px ${th.font}`;
      if (list.length > maxRows) {
        g.fillText('…', x + w * 0.48, yy);
        yy += rowH;
      }
      rows.forEach(([v, k], i) => {
        g.fillStyle = i === rows.length - 1 ? th.series[1]! : th.text;
        g.fillText(num(v), x + w * 0.48, yy);
        g.fillText(num(k, k < 10 ? 3 : 2), x + w - 10, yy);
        yy += rowH;
      });
      g.restore();
    }

    function drawUnknownBox(): void {
      const g = surface.g;
      const th = ctx.theme;
      const r = plot.rect;
      const fs = r.w < 360 ? 12 : 13;
      const x = r.x + 50;
      const maxW = Math.min(300, r.w - (p.tab ? fs * 10 + 80 : 70));
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const text = (): number => {
        g.font = `700 ${fs}px ${th.font}`;
        g.fillStyle = th.series[0]!;
        let y = wrapText(tr('unkTask', { n: p.un, s: sys().sample[ctx.lang], v: num(p.vs, 0) }), x, r.y + 36, maxW, fs * 1.35);
        if (unkResult === 'bad') {
          g.fillStyle = th.series[3]!;
          g.font = `600 ${fs}px ${th.font}`;
          y = wrapText(ctx.t('qBad'), x, y + 2, maxW, fs * 1.35);
        } else if (unkResult) {
          g.font = `800 ${fs + 3}px ${th.font}`;
          g.fillStyle = unkResult.ok ? th.series[2]! : th.series[3]!;
          y = wrapText(ctx.t(unkResult.ok ? 'qOk' : unkResult.off > 0 ? 'unkHigh' : 'unkLow'), x, y + 4, maxW, (fs + 3) * 1.3);
          if (unkResult.ok) {
            g.font = `600 ${fs}px ${th.font}`;
            g.fillStyle = th.text;
            y = wrapText(tr('unkSolution', { c: num(params().cs, 3) }), x, y, maxW, fs * 1.35);
          }
        }
        return y;
      };
      // zuerst unsichtbar messen, dann eine deckende Karte unterlegen
      g.globalAlpha = 0;
      const end = text();
      g.globalAlpha = 1;
      drawCard(g, { x: x - 8, y: r.y + 28, w: maxW + 16, h: end - r.y - 24 }, th, th.series[0]);
      text();
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Kurve auswerten                                                */
    /* -------------------------------------------------------------- */

    /** Messreihe für die Auswertung: gleichmäßig über die ganze Achse. */
    function curvePoints(): [number, number][] {
      const cp = params();
      const xm = axisMax(cp);
      return measurementVolumes(xm, measureStep(xm)).map((x) => [x, shown(measuredKappa(cp, x, p.sc, p.corr))] as [number, number]);
    }

    function drawCurveMode(): void {
      const th = ctx.theme;
      const cp = params();
      const xm = axisMax(cp);
      const pts = curvePoints();
      const eqs = eqVolumes(cp);
      plot.begin();
      plot.grid();
      const hidden = p.gs && !revealed;
      if (hidden) {
        for (const [x, y] of pts) if (x <= xm * 0.25) plot.point(x, y, { color: th.series[0], radius: 3.5 });
        plot.vline(p.gv, { color: th.series[4], width: 2.5 });
        plot.text(p.gv, 0, ctx.t('guessLine'), { color: th.series[4], size: 12, weight: 'bold', align: 'left', baseline: 'bottom', offset: [6, -6] });
        plot.axes();
        plot.end();
        const g = surface.g;
        g.save();
        g.font = `600 13px ${th.font}`;
        g.fillStyle = th.text;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        const r = plot.rect;
        wrapText(ctx.t('guessHidden'), r.x + 50, r.y + 30, Math.min(340, r.w - 80), 18);
        g.restore();
        return;
      }
      if (p.ex) plot.polyline(cachedCurve(cp, xm, p.corr).map(([x, y]) => [x, shown(y)] as [number, number]), { color: withAlpha(th.series[0]!, 0.55), width: 2 });
      for (const [x, y] of pts) plot.point(x, y, { color: th.series[0], radius: 3.6 });
      // wahre Äquivalenzpunkte als feine Linien
      eqs.forEach((e, i) => {
        if (e > xm) return;
        plot.vline(e, { color: withAlpha(th.series[1]!, 0.5), width: 1.2, dash: [4, 4] });
        // oben statt an der Achse: dort liegen Achsenname und Zahlen
        plot.text(e, plot.toWorld(0, plot.rect.y)[1], eqs.length > 1 ? tr('ep2', { n: i + 1 }) : ctx.t('ep'), { color: th.series[1], size: 12, weight: 'bold', align: 'left', baseline: 'top', offset: [4, 6] });
      });
      if (p.fit) {
        const fit = fitBranches(pts, eqs, xm, cp.sys);
        const yMax = plot.toWorld(0, plot.rect.y)[1];
        fit.lines.forEach((l, i) => {
          if (!l) return;
          // Gerade über ihr Fenster hinaus bis zum Nachbarschnitt verlängern
          const a = i > 0 && fit.crossings[i - 1] ? Math.min(l.from, fit.crossings[i - 1]![0]) : Math.max(0, l.from - (l.to - l.from) * 0.3);
          const b = i < fit.crossings.length && fit.crossings[i] ? Math.max(l.to, fit.crossings[i]![0]) : l.to;
          const clampY = (x: number) => Math.max(0, Math.min(yMax, l.m * x + l.b));
          plot.segment([a, clampY(a)], [b, clampY(b)], { color: th.series[4], width: 2 });
        });
        fit.crossings.forEach((c) => {
          if (!c) return;
          plot.point(c[0], c[1], { color: th.series[4], radius: 6, hollow: true });
          const right = c[0] < xm * 0.6;
          plot.text(c[0], c[1], tr('crossing', { v: num(c[0]) }), { color: th.series[4], size: 12, weight: 'bold', align: right ? 'left' : 'right', offset: [right ? 10 : -10, -12] });
        });
      }
      if (p.gs) {
        const target = eqs[0]!;
        const d = Math.abs(p.gv - target);
        plot.vline(p.gv, { color: th.series[4], width: 2, dash: [6, 4] });
        plot.text(p.gv, 0, `${tr('guessResult', { g: num(p.gv, 1), r: num(target, 2), d: num(d, 1) })}${d <= Math.max(0.1, target * 0.04) ? ` – ${ctx.t('guessGood')}` : ''}`, {
          color: th.series[4],
          size: 12,
          weight: 'bold',
          align: p.gv > xm * 0.55 ? 'right' : 'left',
          baseline: 'bottom',
          offset: [p.gv > xm * 0.55 ? -6 : 6, -22],
        });
      }
      plot.axes();
      plot.end();
    }

    function cardWriter(box: Rect) {
      const g = surface.g;
      const th = ctx.theme;
      const x = box.x + 14;
      const maxW = box.w - 28;
      let y = box.y + 14;
      const bottom = box.y + box.h - 8;
      return {
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        room: (lines = 1, size = 12) => y + lines * size * 1.35 < bottom,
        head(t: string, color = th.series[0]!) {
          if (y + 16 > bottom) return;
          g.font = `700 13px ${th.font}`;
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, 17) + 2;
        },
        line(t: string, color = th.text, weight = 500, size = 12) {
          g.font = `${weight} ${size}px ${th.font}`;
          // Absatz nur ganz oder gar nicht: lieber einen Erklärsatz weglassen als mitten im Satz abschneiden
          if (y + (countLines(t, maxW) - 1) * size * 1.35 + size > bottom) {
            y = bottom;
            return;
          }
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, size * 1.35);
        },
      };
    }

    function drawCurveCard(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const cp = params();
      const s = sys();
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      drawCard(g, box, th, th.series[0]);
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const w = cardWriter(box);
      const secret = p.gs && !revealed;
      w.head(ctx.t('cardTitle'));
      w.line(s.name[ctx.lang], th.muted, 600);
      w.y += 4;
      if (!secret && !hideKey()) {
        w.line(ctx.t('cardBefore'), th.series[0]!, 700);
        w.line(s.before[ctx.lang]);
        w.y += 3;
        w.line(ctx.t('cardAfter'), th.series[0]!, 700);
        w.line(s.after[ctx.lang]);
        w.y += 6;
      }
      if (!secret) {
        w.head(ctx.t('cardEval'));
        const xm = axisMax(cp);
        const eqs = eqVolumes(cp);
        const fit = fitBranches(curvePoints(), eqs, xm, cp.sys);
        if (!fit.crossings.some((c) => c)) w.line(ctx.t('cardFitNone'), th.muted);
        fit.crossings.forEach((c, i) => {
          if (c) w.line(tr('cardFit', { v: num(c[0]), t: num(eqs[i]!) }), th.series[4]!, 600);
        });
        if (!hideKey()) w.line(evaluationText(), th.text, 500);
        w.y += 4;
      }
      w.line(tr(p.corr ? 'cardCorrOn' : 'cardCorr', { v0: num(startVolume(cp), 0) }), th.muted, 500, 11);
      if (!p.corr && cp.aq < 40) w.line(ctx.t('cardDilute'), th.series[3]!, 600, 11);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Ionen-Beiträge                                                 */
    /* -------------------------------------------------------------- */

    /** Ionen, die irgendwo auf der Kurve merklich beitragen, in fester Reihenfolge. */
    function relevantIons(cp: CondParams, xm: number): string[] {
      const max = new Map<string, number>();
      for (let i = 0; i <= 40; i++) {
        const st = stateAt(cp, (xm * i) / 40);
        for (const x of st.ions) max.set(x.ion, Math.max(max.get(x.ion) ?? 0, x.kappa));
      }
      const top = Math.max(...max.values());
      const order = ['H+', 'OH-', 'Na+', 'NH4+', 'Ba^2+', 'Ag+', 'Cl-', 'NO3-', 'CH3COO-', 'HSO4-', 'SO4^2-'];
      return [...max.entries()].filter(([, k]) => k > top * 0.01).map(([ion]) => ion).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    }

    function drawIonsMode(): void {
      const th = ctx.theme;
      const cp = params();
      const xm = axisMax(cp);
      const ions = relevantIons(cp, xm);
      const n = cp.sys === 'baoh-h2so4' ? 80 : 160;
      const xs = Array.from({ length: n + 1 }, (_, i) => (xm * i) / n);
      const states = xs.map((x) => stateAt(cp, x));
      plot.begin();
      plot.grid();
      let lower = xs.map(() => 0);
      for (const ion of ions) {
        const upper = states.map((st, i) => lower[i]! + (st.ions.find((x) => x.ion === ion)?.kappa ?? 0));
        const poly: [number, number][] = [...xs.map((x, i) => [x, upper[i]!] as [number, number]), ...xs.map((x, i) => [x, lower[i]!] as [number, number]).reverse()];
        plot.polygon(poly, { fill: withAlpha(ionColor(th, ion), th.dark ? 0.55 : 0.45), stroke: ionColor(th, ion), width: 1 });
        // Beschriftung an der dicksten Stelle
        // innen suchen, damit die Beschriftung nicht am Rand abgeschnitten wird
        const i0 = Math.round(n * 0.08);
        let best = i0;
        upper.forEach((u, i) => {
          if (i < i0 || i > n - i0) return;
          if (u - lower[i]! > upper[best]! - lower[best]!) best = i;
        });
        const thick = upper[best]! - lower[best]!;
        if (thick > (plot.toWorld(0, plot.rect.y)[1] || 1) * 0.06) {
          plot.text(xs[best]!, (upper[best]! + lower[best]!) / 2, pretty(ion), { color: th.text, size: 12, weight: 'bold' });
        }
        lower = upper;
      }
      plot.polyline(xs.map((x, i) => [x, lower[i]!] as [number, number]), { color: th.text, width: 2 });
      eqVolumes(cp).forEach((e) => {
        if (e <= xm) plot.vline(e, { color: withAlpha(th.series[1]!, 0.6), width: 1.2, dash: [4, 4] });
      });
      const v = Math.min(p.v, xm);
      plot.vline(v, { color: th.series[4], width: 2 });
      plot.point(v, stateAt(cp, v).kappa, { color: th.series[4], radius: 5 });
      plot.axes();
      plot.end();
    }

    function drawIonsCard(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const cp = params();
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      drawCard(g, box, th, th.series[4]);
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const w = cardWriter(box);
      const v = Math.min(p.v, axisMax(cp));
      const st = stateAt(cp, v);
      w.head(tr('ionsNow', { v: num(v), k: num(st.kappa, 3) }), th.series[4]!);
      for (const x of [...st.ions].sort((a, b) => b.kappa - a.kappa)) {
        if (x.kappa < st.kappa * 0.005) continue;
        w.line(tr('ionsShare', { ion: pretty(x.ion), c: num(x.c * 1000, 2), l: num(molarIonConductivity(x.ion), 1), k: num(x.kappa, 3) }), ionColor(th, x.ion), 600);
      }
      const mol = st.molecules.filter((m) => m.c > 1e-6).map((m) => pretty(m.key));
      if (mol.length) w.line(tr('ionsMolecules', { m: mol.join(', ') }), th.muted);
      if (st.precipitate && st.precipitate.mmol > 1e-6) w.line(tr('ionsSolid', { s: pretty(st.precipitate.salt), n: num(st.precipitate.mmol, 3) }), th.muted);
      w.y += 6;
      // Balken: Ionenleitfähigkeiten der beteiligten Ionen
      w.head(ctx.t('ionsTitle'));
      const ions = relevantIons(cp, axisMax(cp));
      const all = [...new Set(['H+', 'OH-', ...ions])];
      const barX = box.x + 14 + 62;
      const barW = box.w - 28 - 62 - 34;
      const rowH = 17;
      for (const ion of all) {
        if (!w.room(1, 14)) break;
        const lam = molarIonConductivity(ion);
        const y = w.y;
        g.font = `600 12px ${th.font}`;
        g.fillStyle = th.text;
        g.textBaseline = 'middle';
        g.fillText(pretty(ion), box.x + 14, y + rowH / 2);
        g.fillStyle = ionColor(th, ion);
        roundRect(g, barX, y + 3, Math.max(2, (barW * lam) / 350), rowH - 6, 3);
        g.fill();
        g.fillStyle = th.muted;
        g.font = `500 11px ${th.font}`;
        g.fillText(num(lam, 0), barX + (barW * lam) / 350 + 4, y + rowH / 2);
        g.textBaseline = 'top';
        w.y = y + rowH;
      }
      w.y += 6;
      w.line(ctx.t('ionsWhy'), th.muted, 500, 11);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Kohlrausch                                                     */
    /* -------------------------------------------------------------- */

    const kohlColor = (i: number) => ctx.theme.series[[3, 0, 2, 4, 5][i]!]!;

    function drawKohlrausch(): void {
      const th = ctx.theme;
      const x = Math.sqrt(p.kc);
      plot.begin();
      plot.grid();
      ELECTROLYTE_IDS.forEach((id, i) => {
        const col = kohlColor(i);
        const pts = kohlrauschCurve(id);
        plot.polyline(pts, { color: col, width: 3 });
        const weak = ELECTROLYTES[id].K !== undefined;
        const L0 = limitingMolarConductivity(id);
        // Grenzleitfähigkeit auf der y-Achse; bei starken Elektrolyten mit Verlängerung
        if (!weak) {
          plot.segment([0, L0], pts[0]!, { color: col, width: 1.5, dash: [5, 4] });
          plot.point(0, L0, { color: col, radius: 4 });
        } else plot.point(0, L0, { color: col, radius: 4, hollow: true });
        const lam = molarConductivity(id, p.kc);
        plot.point(x, lam, { color: col, radius: 5.5 });
        // Name am rechten Ende der Kurve (schwache: oben am Anfang)
        const end = weak ? pts[Math.round(pts.length * 0.35)]! : pts[pts.length - 1]!;
        // die Linien von KCl und NaCl liegen dicht: KCl darüber, NaCl darunter beschriften
        const below = id === 'nacl';
        plot.text(end[0], end[1], ELECTROLYTES[id].name[ctx.lang], { color: col, size: 12, weight: 'bold', align: weak ? 'left' : 'right', baseline: below ? 'top' : 'bottom', offset: weak ? [6, -4] : [-2, below ? 6 : -6] });
      });
      plot.vline(x, { color: withAlpha(th.muted, 0.7), width: 1.2, dash: [4, 4] });
      plot.axes();
      plot.end();
    }

    function drawKohlCard(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      drawCard(g, box, th, th.series[0]);
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const w = cardWriter(box);
      w.head(tr('kTitle', { c: num(p.kc, 4) }));
      ELECTROLYTE_IDS.forEach((id, i) => {
        const e = ELECTROLYTES[id];
        const lam = molarConductivity(id, p.kc);
        let row = tr('kRow', { n: e.formula, l: num(lam, 1) });
        if (e.K !== undefined) row += ` · ${tr('kAlpha', { a: num(degreeOfProtolysis(id, p.kc) * 100, 2) })}`;
        else row += ` · ${tr('kLimit', { l: num(limitingMolarConductivity(id), 1) })}`;
        w.line(row, kohlColor(i), 600);
      });
      w.y += 6;
      if (!hideKey()) {
        w.line(ctx.t('kStrong'));
        w.y += 4;
        w.line(ctx.t('kWeak'));
        w.y += 4;
      }
      w.line(ctx.t('kModel'), th.muted, 500, 11);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Vergleich                                                      */
    /* -------------------------------------------------------------- */

    function drawCompare(): void {
      const th = ctx.theme;
      const cp = params();
      if (p.cmp === 'ph') {
        const xm = axisMax(cp);
        const eqs = eqVolumes(cp);
        plot.begin();
        plot.grid();
        plot.polyline(cachedCurve(cp, xm, false), { color: th.series[0], width: 3 });
        for (const e of eqs) plot.vline(e, { color: withAlpha(th.series[1]!, 0.6), width: 1.4, dash: [4, 4] });
        // Titel rechts oben; schmal ohne „Leitfähigkeit ·“, damit er die Achsenbeschriftung nicht überdeckt
        const kTitle = `${ctx.t('cmpK')} · ${sys().name[ctx.lang]}`;
        surface.g.font = `bold 12px ${th.font}`;
        // passt er nicht neben die Achsenbeschriftung, rückt er eine Zeile tiefer
        const room = plot.rect.w - 140;
        const fitting = [kTitle, sys().name[ctx.lang]].find((t) => surface.g.measureText(t).width < room);
        plot.text(xm, plot.toWorld(0, plot.rect.y)[1], fitting ?? sys().name[ctx.lang], { color: th.series[0], size: 12, weight: 'bold', align: 'right', baseline: 'top', offset: [-6, fitting ? 4 : 22] });
        plot.axes();
        plot.end();
        const n = cp.sys === 'baoh-h2so4' ? 120 : 240;
        const ph: [number, number][] = [];
        for (let i = 0; i <= n; i++) {
          const x = (xm * i) / n;
          ph.push([x, stateAt(cp, x).pH]);
        }
        plot2.begin();
        plot2.grid();
        plot2.hline(7, { color: th.muted, width: 1, dash: [5, 5] });
        plot2.polyline(ph, { color: th.series[5], width: 3 });
        for (const e of eqs) plot2.vline(e, { color: withAlpha(th.series[1]!, 0.6), width: 1.4, dash: [4, 4] });
        plot2.text(xm, 14, ctx.t('cmpPh'), { color: th.series[5], size: 12, weight: 'bold', align: 'right', baseline: 'top', offset: [-6, 2] });
        // Kein Hinweissatz im Diagramm: Er lag auf der pH-Kurve; der Hinweistext unter der Simulation sagt es.
        plot2.axes();
        plot2.end();
        return;
      }
      const set = COMPARE_SETS[p.cmp as Exclude<CompareSet, 'ph'>];
      plot.begin();
      plot.grid();
      plot.vline(1, { color: withAlpha(th.series[1]!, 0.5), width: 1.2, dash: [4, 4] });
      const colors = [th.series[0]!, th.series[3]!, th.series[2]!];
      set.forEach((id, i) => {
        const sp = { ...cp, sys: id, c2: id === 'mix-naoh' ? cp.cs : 0 };
        const last = lastEq(sp);
        const pts = cachedCurve(sp, last * 2, false).map(([x, y]) => [x / last, y] as [number, number]);
        plot.polyline(pts, { color: colors[i], width: 3 });
      });
      plot.axes();
      plot.end();
      // Legende oben links
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `700 12px ${th.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      // lange Namen umbrechen, damit die Legende im Bild bleibt
      const maxW = r.w - 90;
      let y = r.y + 34;
      set.forEach((id, i) => {
        g.strokeStyle = colors[i]!;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(r.x + 56, y);
        g.lineTo(r.x + 76, y);
        g.stroke();
        g.fillStyle = colors[i]!;
        let line = '';
        for (const word of SYSTEMS[id].name[ctx.lang].split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            g.fillText(line, r.x + 82, y);
            y += 15;
            line = word;
          } else line = next;
        }
        g.fillText(line, r.x + 82, y);
        y += 18;
      });
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const side = showQuizSide();
      const wide = W >= 600 && W / H >= 1.1;
      // Bei „Welche Kurve passt?“ stehen die Antworten im Bild, es darf also nie wegfallen
      const pick = task.kind === 'shape';
      const room = sheet.draw(wide && side ? W * 0.54 : W, pick && side && !wide ? lay(W, H).chart.y : H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[ctx.lang],
        unit: task.unit,
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[ctx.lang],
        score,
      }, side && !wide && !pick ? lay(W, H).chart.y - 14 : undefined);
      if (!room) return;
      if (side && task.kind === 'shape' && task.choices) drawChoices(lay(W, H).chart);
      else if (side) drawQuizCurve();
    }

    function drawChoices(r: Rect): void {
      const g = surface.g;
      const th = chem();
      const list = task.choices!;
      const vertical = r.h > r.w * 0.9;
      const gap = 10;
      const cw = vertical ? r.w : (r.w - gap * 2) / 3;
      const ch = vertical ? (r.h - gap * 2 - 20) / 3 : r.h - 24;
      g.save();
      g.font = `700 13px ${th.font}`;
      g.fillStyle = th.muted;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(ctx.t('qChoices'), r.x, r.y);
      g.restore();
      list.forEach((id, i) => {
        const sp: CondParams = { sys: id, cs: 0.1, c2: id === 'mix-naoh' ? 0.1 : 0, vs: 20, aq: 80, ct: 0.5 };
        const xm = lastEq(sp) * 2;
        const pts = cachedCurve(sp, xm, false);
        const ymax = Math.max(...pts.map(([, y]) => y)) * 1.1;
        const x = vertical ? r.x : r.x + i * (cw + gap);
        const y = vertical ? r.y + 20 + i * (ch + gap) : r.y + 20;
        drawMiniCurve(g, { x, y, w: cw, h: ch, pts, xmax: xm, ymax, theme: th, n: i + 1, xLabel: 'V', yLabel: 'κ' });
      });
    }

    function drawQuizCurve(): void {
      const th = ctx.theme;
      const tp = task.setup;
      const xm = axisMax(tp);
      plot.begin();
      plot.grid();
      plot.polyline(cachedCurve(tp, xm, false), { color: th.series[0], width: 2.5 });
      for (const e of eqVolumes(tp)) if (e <= xm) plot.vline(e, { color: withAlpha(th.series[1]!, 0.6), width: 1.2, dash: [4, 4] });
      plot.axes();
      plot.end();
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `700 12px ${th.font}`;
      g.fillStyle = th.muted;
      g.textAlign = 'left';
      g.textBaseline = 'bottom';
      const title = `${ctx.t('qCurve')}: ${SYSTEMS[tp.sys].name[ctx.lang]}`;
      g.fillText(g.measureText(title).width <= r.w ? title : ctx.t('qCurve'), r.x + 4, r.y - 2);
      g.restore();
    }

    function runCheck(): void {
      const r = checkTask(task, p.qa);
      if (r === null) {
        badInput = true;
        return;
      }
      badInput = false;
      verdict = r;
      tries += 1;
      if (tries === 1) score = { right: score.right + (r ? 1 : 0), all: score.all + 1 };
      setupPlots();
    }

    /* -------------------------------------------------------------- */
    /* Ablauf                                                         */
    /* -------------------------------------------------------------- */

    function addVolume(dv: number): void {
      const v = Math.min(CAPACITY, Math.round((p.v + dv) * 100) / 100);
      visited.add(v);
      dropT = prefersReducedMotion() ? 1 : 0;
      if (!prefersReducedMotion()) ctx.clock.play();
      ctx.set({ v });
    }

    return {
      update(changed, source) {
        if (source === 'init' || source === 'replace' || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        if (['sys', 'cs', 'c2', 'vs', 'aq', 'ct', 'mode', 'un', 'uk'].some((k) => changed.has(k)) || source === 'replace') {
          visited = new Set();
          revealed = false;
        }
        if (changed.has('v') && source === 'input') visited.add(Math.round(p.v * 100) / 100);
        if (changed.has('gs')) revealed = false;
        if (['un', 'uk', 'sys', 'vs', 'ct'].some((k) => changed.has(k)) || source === 'replace') unkResult = null;
        if (changed.has('ua') && unkResult !== null && (unkResult === 'bad' || !unkResult.ok)) unkResult = null;
        setupPlots();
        updateAria();
        updateReadouts();
        if (p.mode === 'labor' && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'drop') return addVolume(DROP);
        if (id === 'add02') return addVolume(0.2);
        if (id === 'add1') return addVolume(1);
        if (id === 'restart') {
          visited = new Set();
          ctx.set({ v: 0 });
          return;
        }
        if (id === 'ucheck') unkResult = checkUnknown(params().cs, p.ua) ?? 'bad';
        else if (id === 'unext') {
          unkResult = null;
          visited = new Set();
          ctx.set({ un: p.un >= 999 ? 1 : p.un + 1, ua: '', v: 0 });
          return;
        } else if (id === 'reveal') revealed = true;
        else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (p.mode !== 'labor') {
          ctx.clock.pause();
          return;
        }
        const h = Math.min(dt, 0.05);
        phase += h;
        stir += h * 9;
        if (dropT < 1) dropT = Math.min(1, dropT + h * 3.2);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        const lo = lay(W, H);
        plot.resize();
        plot2.resize();
        surface.begin();
        const mode = p.mode as Mode;
        if (mode === 'ueben') return drawQuiz(W, H);
        sheet.leave();
        if (mode === 'labor') {
          drawScene(lo.scene!);
          drawLabChart();
        } else if (mode === 'kurve') {
          drawCurveMode();
          if (lo.card) drawCurveCard(lo.card);
        } else if (mode === 'ionen') {
          drawIonsMode();
          if (lo.card) drawIonsCard(lo.card);
        } else if (mode === 'kohlrausch') {
          drawKohlrausch();
          if (lo.card) drawKohlCard(lo.card);
        } else drawCompare();
      },
      destroy: () => surface.destroy(),
    };
  },
});

