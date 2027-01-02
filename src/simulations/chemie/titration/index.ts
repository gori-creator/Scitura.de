import { drawPhElectrodePhoto } from './ph-electrode-photo';
import { defineSimulation, drawCard, drawLabStand, Plot, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import {
  buretteY,
  drawBeaker,
  drawBurette,
  drawBuretteZoom,
  drawCable,
  drawMagneticStirrer,
  drawMeter,
  drawPhProbe,
  drawChargeBadge,
  drawSmallCharge,
  drawSphere,
  drawSphereShadow,
  drawStirBar,
  indicatorFormColor,
  indicatorSolutionColor,
  INDICATORS,
  liquidColor,
  mixColor,
  readIndicatorColors,
  SMALL_ION_RADIUS,
  type ChemTheme,
  type Indicator,
  type IndicatorPalette,
} from '../../../sim-core/chem';
import {
  allEqVolumes,
  bufferCapacityAt,
  checkUnknown,
  measurementVolumes,
  unknownConc,
  approximations,
  axisMax,
  checkTask,
  concentrationFromEq,
  curve,
  eqVolumes,
  fractionsAt,
  halfEq,
  halfEqPKa,
  indicatorById,
  indicatorResult,
  lensParticles,
  mainEq,
  makeTask,
  measuredPH,
  phAt,
  SAMPLES,
  sampleMmol,
  slopeAt,
  tangentMethod,
  speciesNames,
  startDegree,
  titrantFormula,
  titrantName,
  volumeAtPH,
  type LensParticle,
  type SampleId,
  type TitrationParams,
  type TitrationTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

/** Bürette fasst 50 mL. */
const CAPACITY = 50;
/** Ein Tropfen ≈ 0,05 mL. */
const DROP = 0.05;
/** Breite der Leiste mit den Umschlagbereichen (Ansicht Indikator). */
const LADDER_W = 9 * 13 + 18;
const LADDER_W_NARROW = 9 * 10 + 14;

type Mode = 'labor' | 'kurve' | 'indikator' | 'vergleich' | 'mehr' | 'ueben';

interface Layout {
  scene: Rect | null;
  chart: Rect;
  dist: Rect | null;
  card: Rect | null;
}

/**
 * Nebeneinander, sobald die Fläche breit genug und eher quer ist. Nicht nach fester Breite
 * (700): `autoZoom` rechnet 810 px auf 699,99… logische Pixel herunter, dann war das Labor
 * bei 1360 px Fensterbreite gestapelt und die Kennwerte-Karte fehlte.
 */
function isWide(w: number, h: number): boolean {
  return w >= 600 && w / h >= 1.1;
}

/** Aufteilung der Zeichenfläche je Ansicht. */
function layoutFor(mode: Mode, w: number, h: number, quizPlot: boolean): Layout {
  const wide = isWide(w, h);
  const none = { x: 0, y: 0, w: 0, h: 0 };
  if (mode === 'labor' || mode === 'indikator') {
    const share = mode === 'labor' ? 0.46 : 0.44;
    // Indikator: Leiste mit allen Umschlagbereichen rechts neben dem Diagramm
    const lw = mode === 'indikator' ? (wide ? LADDER_W : LADDER_W_NARROW) : 0;
    if (wide) {
      const sw = Math.round(w * share);
      return { scene: { x: 0, y: 0, w: sw, h }, chart: { x: sw, y: 0, w: w - sw - lw, h }, dist: null, card: lw ? { x: w - lw, y: 0, w: lw, h } : null };
    }
    const sh = Math.round(h * (mode === 'labor' ? 0.5 : 0.42));
    return { scene: { x: 0, y: 0, w, h: sh }, chart: { x: 0, y: sh, w: w - lw, h: h - sh }, dist: null, card: lw ? { x: w - lw, y: sh, w: lw, h: h - sh } : null };
  }
  if (mode === 'mehr') {
    if (wide) {
      const cw = Math.round(w * 0.3);
      const top = Math.round(h * 0.58);
      return { scene: null, chart: { x: 0, y: 0, w: w - cw, h: top }, dist: { x: 0, y: top, w: w - cw, h: h - top }, card: { x: w - cw, y: 0, w: cw, h } };
    }
    const top = Math.round(h * 0.56);
    return { scene: null, chart: { x: 0, y: 0, w, h: top }, dist: { x: 0, y: top, w, h: h - top }, card: null };
  }
  if (mode === 'ueben') {
    if (!quizPlot) return { scene: null, chart: none, dist: null, card: null };
    if (wide) return { scene: null, chart: { x: Math.round(w * 0.58), y: Math.round(h * 0.3), w: Math.round(w * 0.42), h: Math.round(h * 0.62) }, dist: null, card: null };
    return { scene: null, chart: { x: 0, y: Math.round(h * 0.68), w, h: Math.round(h * 0.3) }, dist: null, card: null };
  }
  // Kurve, Vergleich: Diagramm über die ganze Fläche, Karte mit Formeln (Kurve, breit)
  if (mode === 'kurve' && wide) {
    const cw = Math.round(w * 0.32);
    return { scene: null, chart: { x: 0, y: 0, w: w - cw, h }, dist: null, card: { x: w - cw, y: 0, w: cw, h } };
  }
  return { scene: null, chart: { x: 0, y: 0, w, h }, dist: null, card: null };
}

/**
 * Säure-Base-Titration: Labor mit Bürette, Becherglas, pH-Meter und
 * Teilchen-Lupe; Auswertung der Kurve (Äquivalenz- und Halbäquivalenzpunkt,
 * Steigung, Schulnäherungen, erst vermuten); Indikatorwahl mit
 * Titrationsfehler; Vergleich von Kurven; mehrprotonige Säuren mit
 * Verteilungsdiagramm; Übungsaufgaben auf zwei Niveaus.
 * Gerechnet wird exakt über die Ladungsbilanz (Chemie-Kern, 25 °C).
 */
export default defineSimulation({
  id: 'titration',
  // Laborstativ als Foto (gleiche Datei wie beim Fadenpendel); ohne Bild gezeichnet
  images: { stand: 'stativ.webp', electrode: 'ph-elektrode.webp', stirrer: 'magnetruehrer.webp' },
  animated: true,
  animatedIf: (v) => v.mode === 'labor',
  layout: { aspect: 1.65, aspectNarrow: 0.62 },
  // Selten gebrauchte Anzeige-Schalter zugeklappt, damit im Labor zuerst das Wichtige zu sehen ist
  groups: [{ id: 'more', label: L('Messtabelle und Messfehler', 'Table and measurement error') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'labor', label: L('Labor: selbst titrieren', 'Lab: titrate yourself') },
        { value: 'kurve', label: L('Kurve auswerten', 'Analyse the curve') },
        { value: 'indikator', label: L('Indikator wählen', 'Choose an indicator') },
        { value: 'vergleich', label: L('Kurven vergleichen', 'Compare curves') },
        { value: 'mehr', label: L('Mehrprotonige Säuren und Carbonat', 'Polyprotic acids and carbonate') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'labor',
    },
    {
      key: 's',
      type: 'choice',
      label: L('Probe im Becherglas', 'Sample in the beaker'),
      options: [
        { value: 'acetic', label: L('Essigsäure (schwach)', 'acetic acid (weak)') },
        { value: 'hcl', label: L('Salzsäure (stark)', 'hydrochloric acid (strong)') },
        { value: 'formic', label: L('Ameisensäure (schwach)', 'formic acid (weak)') },
        { value: 'nh3', label: L('Ammoniak-Lösung (schwache Base)', 'ammonia solution (weak base)') },
        { value: 'naoh', label: L('Natronlauge (starke Base)', 'sodium hydroxide solution (strong base)') },
        { value: 'h3po4', label: L('Phosphorsäure (dreiprotonig)', 'phosphoric acid (triprotic)') },
        { value: 'oxalic', label: L('Oxalsäure (zweiprotonig)', 'oxalic acid (diprotic)') },
        { value: 'na2co3', label: L('Natriumcarbonat (Soda)', 'sodium carbonate (soda)') },
      ],
      default: 'acetic',
      display: 'menu',
      visibleIf: (v) => v.mode === 'labor' || v.mode === 'kurve' || v.mode === 'indikator' || (v.mode === 'vergleich' && v.cmp === 'conc'),
    },
    {
      key: 'sp',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: [
        { value: 'h3po4', label: L('Phosphorsäure H₃PO₄', 'phosphoric acid H₃PO₄') },
        { value: 'oxalic', label: L('Oxalsäure H₂C₂O₄', 'oxalic acid H₂C₂O₄') },
        { value: 'na2co3', label: L('Natriumcarbonat Na₂CO₃', 'sodium carbonate Na₂CO₃') },
      ],
      default: 'h3po4',
      visibleIf: (v) => v.mode === 'mehr',
    },
    {
      key: 'cmp',
      type: 'choice',
      label: L('Vergleich', 'Comparison'),
      options: [
        { value: 'sw', label: L('stark gegen schwach', 'strong vs weak') },
        { value: 'pks', label: L('drei Säurestärken', 'three acid strengths') },
        { value: 'conc', label: L('drei Konzentrationen', 'three concentrations') },
      ],
      default: 'sw',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    { key: 'cs', type: 'number', label: L('Konzentration der Probe', 'Concentration of the sample'), min: 0.001, max: 1, step: 0.001, default: 0.1, unit: 'mol/L', visibleIf: (v) => v.mode !== 'ueben' && !(v.mode === 'labor' && v.uk === true) },
    { key: 'vs', type: 'number', label: L('Volumen der Probe (Pipette)', 'Volume of the sample (pipette)'), min: 5, max: 50, step: 1, default: 20, unit: 'mL', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'ct', type: 'number', label: L('Konzentration der Maßlösung', 'Concentration of the titrant'), min: 0.001, max: 1, step: 0.001, default: 0.1, unit: 'mol/L', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'aq', type: 'number', label: L('Wasser zugeben', 'Add water'), min: 0, max: 100, step: 5, default: 0, unit: 'mL', visibleIf: (v) => v.mode === 'labor' || v.mode === 'kurve' },
    { key: 'v', type: 'number', label: L('Zugegebene Maßlösung', 'Titrant added'), min: 0, max: 50, step: 0.05, default: 12, unit: 'mL', visibleIf: (v) => v.mode === 'labor' || v.mode === 'indikator' },
    {
      key: 'ind',
      type: 'choice',
      label: L('Indikator', 'Indicator'),
      options: [
        { value: 'none', label: L('kein Indikator', 'no indicator') },
        ...INDICATORS.map((i) => ({ value: i.id, label: L(`${i.name.de} (${i.range[0].toString().replace('.', ',')}–${i.range[1].toString().replace('.', ',')})`, `${i.name.en} (${i.range[0]}–${i.range[1]})`) })),
      ],
      default: 'phenolphthalein',
      display: 'menu',
      visibleIf: (v) => v.mode === 'labor' || v.mode === 'indikator',
    },
    { key: 'lens', type: 'boolean', label: L('Teilchen-Lupe', 'Particle lens'), default: true, visibleIf: (v) => v.mode === 'labor' },
    { key: 'tab', type: 'boolean', label: L('Messtabelle', 'Table of readings'), default: false, visibleIf: (v) => v.mode === 'labor', group: 'more' },
    { key: 'uk', type: 'boolean', label: L('Unbekannte Probe: Konzentration selbst bestimmen', 'Unknown sample: find the concentration yourself'), default: false, visibleIf: (v) => v.mode === 'labor' },
    { key: 'un', type: 'number', label: L('Probe Nr.', 'Sample no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'labor' && v.uk === true },
    { key: 'ua', type: 'text', label: L('Deine Konzentration in mol/L', 'Your concentration in mol/L'), default: '', maxLength: 16, placeholder: L('z. B. 0,085', 'e.g. 0.085'), visibleIf: (v) => v.mode === 'labor' && v.uk === true },
    { key: 'sc', type: 'boolean', label: L('Messwerte streuen (echtes pH-Meter)', 'Scatter in the readings (real pH meter)'), default: false, visibleIf: (v) => v.mode === 'labor', group: 'more' },
    { key: 'gs', type: 'boolean', label: L('Erst vermuten: Äquivalenzpunkt schätzen', 'Guess first: estimate the equivalence point'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'gv', type: 'number', label: L('Deine Vermutung', 'Your guess'), min: 0, max: 50, step: 0.1, default: 10, unit: 'mL', visibleIf: (v) => v.mode === 'kurve' && v.gs === true },
    { key: 'dv', type: 'boolean', label: L('Steigung dpH/dV zeigen', 'Show slope dpH/dV'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'tg', type: 'boolean', label: L('Tangentenverfahren', 'Tangent method'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'bc', type: 'boolean', label: L('Pufferkapazität β zeigen', 'Show buffer capacity β'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'ap', type: 'boolean', label: L('Schulnäherungen vergleichen', 'Compare school approximations'), default: false, visibleIf: (v) => v.mode === 'kurve' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'drop', label: L('1 Tropfen', '1 drop'), primary: true, visibleIf: (v) => v.mode === 'labor' },
    { id: 'add05', label: L('+ 0,5 mL', '+ 0.5 mL'), visibleIf: (v) => v.mode === 'labor' },
    { id: 'add2', label: L('+ 2 mL', '+ 2 mL'), visibleIf: (v) => v.mode === 'labor' },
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
          'Gib Maßlösung aus der Bürette zu und beobachte pH-Meter, Farbe und Teilchen. Wo macht der pH-Wert einen Sprung?',
          'Add titrant from the burette and watch the pH meter, the colour and the particles. Where does the pH jump?',
        )
      : v.mode === 'kurve'
        ? L(
            'Äquivalenzpunkt: gleich viel Maßlösung wie Probe (Stoffmenge). Halbäquivalenzpunkt: pH = pKs. Mit „Erst vermuten“ ziehst du den Punkt selbst.',
            'Equivalence point: as much titrant as sample (amount). Half-equivalence point: pH = pKa. With “Guess first” you drag the point yourself.',
          )
        : v.mode === 'indikator'
          ? L(
              'Ein Indikator passt, wenn sein Umschlagbereich im steilen Sprung liegt. Rechts: alle Umschlagbereiche.',
              'An indicator fits if its colour-change range lies in the steep jump. On the right: all colour-change ranges.',
            )
          : v.mode === 'vergleich'
            ? L(
                'Gleiche Stoffmenge → gleiches Volumen am Äquivalenzpunkt. Verschieden sind Startwert, Sprunghöhe und pH am Äquivalenzpunkt.',
                'Same amount → same volume at the equivalence point. Start value, height of the jump and pH at the equivalence point differ.',
              )
            : v.mode === 'mehr'
              ? L(
                  'Jedes Proton hat seinen eigenen pKs. Einen Sprung sieht man nur, wenn sich die pKs-Werte deutlich unterscheiden und die Stufe nicht zu schwach ist.',
                  'Each proton has its own pKa. A jump is only visible if the pKa values differ clearly and the step is not too weak.',
                )
              : L('Rechne und gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Work it out and enter the number. A comma or a point are both fine.'),
  readouts: [
    { key: 'ph', label: L('pH-Wert', 'pH') },
    { key: 'vol', label: L('Zugegeben', 'Added') },
    { key: 'eqn', label: L('Reaktion', 'Reaction') },
    { key: 'state', label: L('Was passiert', 'What happens') },
    { key: 'eq', label: L('Äquivalenzpunkt', 'Equivalence point'), spoiler: true },
    { key: 'calc', label: L('Auswertung', 'Evaluation'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Essigsäure mit Natronlauge', 'Acetic acid with sodium hydroxide'), values: { mode: 'labor', s: 'acetic', cs: 0.1, vs: 20, ct: 0.1, v: 0, aq: 0, ind: 'phenolphthalein', lens: true, sc: false } },
    { id: 'strong', label: L('Salzsäure mit Natronlauge', 'Hydrochloric acid with sodium hydroxide'), values: { mode: 'labor', s: 'hcl', cs: 0.1, vs: 20, ct: 0.1, v: 19.5, aq: 0, ind: 'bromothymol-blue', lens: true, sc: false } },
    { id: 'ammonia', label: L('Ammoniak mit Salzsäure', 'Ammonia with hydrochloric acid'), values: { mode: 'labor', s: 'nh3', cs: 0.1, vs: 20, ct: 0.1, v: 10, aq: 0, ind: 'methyl-red', lens: true, sc: false } },
    { id: 'vinegar', label: L('Essig aus dem Supermarkt (1 : 10 verdünnt)', 'Vinegar from the shop (diluted 1 : 10)'), values: { mode: 'labor', s: 'acetic', cs: 0.083, vs: 10, ct: 0.1, v: 0, aq: 40, ind: 'phenolphthalein', lens: false, sc: true } },
    { id: 'eqnot7', label: L('pH am Äquivalenzpunkt ist nicht 7', 'pH at the equivalence point is not 7'), values: { mode: 'kurve', s: 'acetic', cs: 0.1, vs: 20, ct: 0.1, aq: 0, gs: false, dv: false, ap: false } },
    { id: 'guess', label: L('Erst vermuten: Wo liegt der Äquivalenzpunkt?', 'Guess first: where is the equivalence point?'), values: { mode: 'kurve', s: 'formic', cs: 0.075, vs: 20, ct: 0.1, aq: 0, gs: true, gv: 10, dv: false, ap: false } },
    { id: 'approx', label: L('Schulnäherungen und ihre Grenzen', 'School approximations and their limits'), values: { mode: 'kurve', s: 'acetic', cs: 0.001, vs: 20, ct: 0.001, aq: 0, gs: false, dv: false, ap: true } },
    { id: 'slope', label: L('Steigung: der steilste Punkt', 'Slope: the steepest point'), values: { mode: 'kurve', s: 'hcl', cs: 0.1, vs: 20, ct: 0.1, aq: 0, gs: false, dv: true, ap: false, tg: false } },
    { id: 'tangent', label: L('Tangentenverfahren', 'Tangent method'), values: { mode: 'kurve', s: 'acetic', cs: 0.1, vs: 20, ct: 0.1, aq: 0, gs: false, dv: false, ap: false, tg: true } },
    { id: 'dilute', label: L('Mit Wasser verdünnen', 'Dilute with water'), values: { mode: 'kurve', s: 'acetic', cs: 0.1, vs: 20, ct: 0.1, aq: 80, gs: false, dv: false, ap: false } },
    { id: 'wrongInd', label: L('Falscher Indikator: Methylorange bei Essigsäure', 'Wrong indicator: methyl orange with acetic acid'), values: { mode: 'indikator', s: 'acetic', cs: 0.1, vs: 20, ct: 0.1, v: 8, ind: 'methyl-orange' } },
    { id: 'rightInd', label: L('Passender Indikator: Phenolphthalein', 'Suitable indicator: phenolphthalein'), values: { mode: 'indikator', s: 'acetic', cs: 0.1, vs: 20, ct: 0.1, v: 20, ind: 'phenolphthalein' } },
    { id: 'sw', label: L('Stark gegen schwach', 'Strong vs weak'), values: { mode: 'vergleich', cmp: 'sw', cs: 0.1, vs: 20, ct: 0.1 } },
    { id: 'conc', label: L('Sprunghöhe hängt von der Konzentration ab', 'Height of the jump depends on the concentration'), values: { mode: 'vergleich', cmp: 'conc', s: 'hcl', cs: 0.1, vs: 20, ct: 0.1 } },
    { id: 'phos', label: L('Phosphorsäure: zwei Sprünge', 'Phosphoric acid: two jumps'), values: { mode: 'mehr', sp: 'h3po4', cs: 0.1, vs: 20, ct: 0.1 } },
    { id: 'soda', label: L('Soda mit Salzsäure', 'Soda with hydrochloric acid'), values: { mode: 'mehr', sp: 'na2co3', cs: 0.1, vs: 20, ct: 0.1 } },
    { id: 'unknown', label: L('Unbekannte Säure: pKs bestimmen', 'Unknown acid: find the pKa'), values: { mode: 'kurve', s: 'formic', cs: 0.05, vs: 25, ct: 0.1, aq: 0, gs: false, dv: false, ap: false } },
    { id: 'unknownSample', label: L('Unbekannte Probe: Konzentration bestimmen', 'Unknown sample: find the concentration'), values: { mode: 'labor', s: 'hcl', vs: 20, ct: 0.1, v: 0, aq: 0, ind: 'bromothymol-blue', lens: false, sc: true, tab: true, uk: true, un: 1, ua: '' } },
    { id: 'buffer', label: L('Pufferkapazität: wo puffert die Lösung?', 'Buffer capacity: where does the solution buffer?'), values: { mode: 'kurve', s: 'acetic', cs: 0.1, vs: 20, ct: 0.1, aq: 0, gs: false, dv: false, ap: false, tg: false, bc: true } },
    { id: 'quiz', label: L('Üben: zwölf Aufgabenarten', 'Practice: twelve kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvasLab: 'Bürette über einem Becherglas auf einem Magnetrührer, daneben pH-Meter und Teilchen-Lupe; rechts die Messwerte als Titrationskurve',
      canvasCurve: 'Titrationskurve: pH-Wert gegen zugegebenes Volumen der Maßlösung mit Äquivalenzpunkt und Halbäquivalenzpunkt',
      canvasInd: 'Titrationskurve mit den Umschlagbereichen der Indikatoren als farbige Balken',
      canvasCmp: 'Mehrere Titrationskurven im Vergleich',
      canvasPoly: 'Titrationskurve einer mehrprotonigen Probe und darunter die Anteile der Teilchensorten',
      canvasQuiz: 'Übungsaufgabe zur Titration',
      xAcid: 'V(NaOH) in mL',
      xBase: 'V(HCl) in mL',
      yPh: 'pH',
      yFrac: 'Anteil in %',
      neutral: 'neutral (pH 7)',
      ep: 'ÄP',
      ep2: '{n}. ÄP',
      noJump: 'kein Sprung',
      half: '½ ÄP: pH = pKs = {p}',
      halfBase: '½ ÄP: pH = pKs(NH₄⁺) = {p}',
      halfCarb: '½ ÄP: pH = pKs(HCO₃⁻) = {p}',
      buffer: 'Pufferbereich',
      slope: 'Steigung dpH/dV',
      slopeMax: 'steilste Stelle: {v} mL',
      tangentEP: 'Tangentenverfahren: {v} mL',
      guessLine: 'deine Vermutung',
      guessHidden: 'Kurve verdeckt – ziehe die Linie dorthin, wo du den Äquivalenzpunkt erwartest, und decke dann auf.',
      guessResult: 'Deine Vermutung {g} mL, richtig {r} mL ({d} mL daneben)',
      guessGood: 'Sehr gut getroffen!',
      measured: 'Messwerte',
      tabV: 'V in mL',
      unkTask: 'Probe Nr. {n}: {v} mL {s} mit unbekannter Konzentration. Titriere, lies den Äquivalenzpunkt ab, berechne c und gib sie unten ein.',
      unkHigh: 'Zu hoch – prüfe Äquivalenzpunkt und Rechnung.',
      unkLow: 'Zu niedrig – prüfe Äquivalenzpunkt und Rechnung.',
      unkSolution: 'Die Probe hatte c = {c} mol/L.',
      bufferMax: 'Pufferkapazität β: am größten bei {v} mL',
      current: 'jetzt',
      approxTitle: 'Schulnäherung gegen exakte Rechnung',
      approxStart: 'Start',
      approxHalf: 'Halbäquivalenzpunkt',
      approxEq: 'Äquivalenzpunkt',
      approxExcess: 'Überschuss (1,5 · V(ÄP))',
      approxExact: 'exakt {e}',
      approxWarn: 'Achtung: Protolysegrad {a} % – die Näherung „c(HA) bleibt gleich“ gilt nur bis etwa 5 %.',
      approxNone: 'Für mehrprotonige Proben gibt es hier keine einfachen Näherungen.',
      cardTitle: 'Kennwerte',
      cardStart: 'Start-pH',
      cardEq: 'Äquivalenzpunkt',
      cardHalf: 'Halbäquivalenzpunkt',
      cardN: 'Stoffmenge der Probe',
      cardFormula: 'c(Probe) = c(Maßlösung) · V(ÄP) / V(Probe)',
      indTitle: 'Umschlagbereiche',
      indTitle2: 'Umschlag-|bereiche',
      indFits: 'passt (≤ 1 %)',
      indChange: 'Umschlag bei {v}\u00a0mL',
      indError: 'Titrationsfehler {e}\u00a0%',
      indGood: 'passt (Fehler höchstens 1\u00a0%)',
      indBad: 'ungeeignet',
      indNever: 'schlägt in diesem Bereich nicht um',
      indNone: 'Wähle einen Indikator.',
      indSuitable: 'Geeignet: {l}',
      lens: 'Teilchen-Lupe',
      lensNote: 'H₃O⁺ und OH⁻ nur angedeutet',
      meter: 'pH-Meter',
      beyond: 'Äquivalenzpunkt bei {v} mL – mehr als eine Bürettenfüllung (50 mL). Weniger Probe oder stärkere Maßlösung nehmen.',
      cmpSW: 'gleiche Konzentration: beide brauchen {v} mL',
      cmpConc: 'Konzentration (Probe = Maßlösung)',
      sStart: 'Start: Nur die Probe ist im Becherglas.',
      sBufferAcid: 'Pufferbereich: Säure und ihre korrespondierende Base nebeneinander – der pH steigt nur langsam.',
      sBufferBase: 'Pufferbereich: NH₃ und NH₄⁺ nebeneinander – der pH sinkt nur langsam.',
      sStrongAcid: 'Es ist noch Säure übrig; jede Zugabe neutralisiert einen Teil davon.',
      sStrongBase: 'Es ist noch Lauge übrig; jede Zugabe neutralisiert einen Teil davon.',
      sEq: 'Äquivalenzpunkt: Genau so viel Maßlösung wie Probe (Stoffmenge) – hier ist die Kurve am steilsten.',
      sAfterAcid: 'Natronlauge im Überschuss: Der pH wird von den OH⁻-Ionen bestimmt.',
      sAfterBase: 'Salzsäure im Überschuss: Der pH wird von den H₃O⁺-Ionen bestimmt.',
      sBetween: 'Zwischen den Äquivalenzpunkten: zweiter Pufferbereich.',
      eqText: '{v} mL, pH {p}',
      eqTexts: '{l}',
      calcText: 'c(Probe) = {ct} mol/L · {v} mL / {vs} mL = {c} mol/L',
      calcStage: 'c(Probe) = {ct} mol/L · {v} mL / ({k} · {vs} mL) = {c} mol/L',
      calcVinegar: '{c} mol/L in der Verdünnung → {p} g Essigsäure in 100 mL Essig',
      volText: '{v} mL {f}',
      distTitle: 'Anteile der Teilchensorten',
      qBad: 'Bitte eine Zahl eingeben.',
      qOk: 'Richtig!',
      qCurve: 'So sieht die Titration aus',
    },
    en: {
      canvasLab: 'Burette above a beaker on a magnetic stirrer, next to it a pH meter and a particle lens; on the right the readings as a titration curve',
      canvasCurve: 'Titration curve: pH against the volume of titrant added, with equivalence point and half-equivalence point',
      canvasInd: 'Titration curve with the colour-change ranges of the indicators as coloured bars',
      canvasCmp: 'Several titration curves compared',
      canvasPoly: 'Titration curve of a polyprotic sample and below it the fractions of the species',
      canvasQuiz: 'Practice task on titration',
      xAcid: 'V(NaOH) in mL',
      xBase: 'V(HCl) in mL',
      yPh: 'pH',
      yFrac: 'fraction in %',
      neutral: 'neutral (pH 7)',
      ep: 'EP',
      ep2: 'EP {n}',
      noJump: 'no jump',
      half: '½ EP: pH = pKa = {p}',
      halfBase: '½ EP: pH = pKa(NH₄⁺) = {p}',
      halfCarb: '½ EP: pH = pKa(HCO₃⁻) = {p}',
      buffer: 'buffer region',
      slope: 'slope dpH/dV',
      slopeMax: 'steepest point: {v} mL',
      tangentEP: 'tangent method: {v} mL',
      guessLine: 'your guess',
      guessHidden: 'Curve hidden – drag the line to where you expect the equivalence point, then reveal.',
      guessResult: 'Your guess {g} mL, correct {r} mL ({d} mL off)',
      guessGood: 'Very well done!',
      measured: 'readings',
      tabV: 'V in mL',
      unkTask: 'Sample no. {n}: {v} mL of {s} with unknown concentration. Titrate, read off the equivalence point, calculate c and enter it below.',
      unkHigh: 'Too high – check the equivalence point and your calculation.',
      unkLow: 'Too low – check the equivalence point and your calculation.',
      unkSolution: 'The sample had c = {c} mol/L.',
      bufferMax: 'buffer capacity β: largest at {v} mL',
      current: 'now',
      approxTitle: 'School approximation vs exact calculation',
      approxStart: 'start',
      approxHalf: 'half-equivalence point',
      approxEq: 'equivalence point',
      approxExcess: 'excess (1.5 · V(EP))',
      approxExact: 'exact {e}',
      approxWarn: 'Careful: degree of protolysis {a} % – the approximation “c(HA) stays the same” only holds up to about 5 %.',
      approxNone: 'There are no simple approximations here for polyprotic samples.',
      cardTitle: 'Key values',
      cardStart: 'start pH',
      cardEq: 'equivalence point',
      cardHalf: 'half-equivalence point',
      cardN: 'amount of sample',
      cardFormula: 'c(sample) = c(titrant) · V(EP) / V(sample)',
      indTitle: 'Colour-change ranges',
      indTitle2: 'Colour-change|ranges',
      indFits: 'fits (≤ 1 %)',
      indChange: 'changes at {v}\u00a0mL',
      indError: 'titration error {e}\u00a0%',
      indGood: 'suitable (error at most 1\u00a0%)',
      indBad: 'unsuitable',
      indNever: 'does not change in this range',
      indNone: 'Choose an indicator.',
      indSuitable: 'Suitable: {l}',
      lens: 'Particle lens',
      lensNote: 'H₃O⁺ and OH⁻ only hinted',
      meter: 'pH meter',
      beyond: 'Equivalence point at {v} mL – more than one burette filling (50 mL). Use less sample or a stronger titrant.',
      cmpSW: 'same concentration: both need {v} mL',
      cmpConc: 'concentration (sample = titrant)',
      sStart: 'Start: only the sample is in the beaker.',
      sBufferAcid: 'Buffer region: the acid and its conjugate base side by side – the pH rises only slowly.',
      sBufferBase: 'Buffer region: NH₃ and NH₄⁺ side by side – the pH falls only slowly.',
      sStrongAcid: 'There is still acid left; each addition neutralises part of it.',
      sStrongBase: 'There is still base left; each addition neutralises part of it.',
      sEq: 'Equivalence point: exactly as much titrant as sample (amount) – the curve is steepest here.',
      sAfterAcid: 'Excess sodium hydroxide: the pH is set by the OH⁻ ions.',
      sAfterBase: 'Excess hydrochloric acid: the pH is set by the H₃O⁺ ions.',
      sBetween: 'Between the equivalence points: second buffer region.',
      eqText: '{v} mL, pH {p}',
      eqTexts: '{l}',
      calcText: 'c(sample) = {ct} mol/L · {v} mL / {vs} mL = {c} mol/L',
      calcStage: 'c(sample) = {ct} mol/L · {v} mL / ({k} · {vs} mL) = {c} mol/L',
      calcVinegar: '{c} mol/L in the dilution → {p} g acetic acid in 100 mL vinegar',
      volText: '{v} mL {f}',
      distTitle: 'Fractions of the species',
      qBad: 'Please enter a number.',
      qOk: 'Correct!',
      qCurve: 'This is what the titration looks like',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasLab'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(700, 420);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

    let task: TitrationTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    let revealed = false;
    /** Volumina, bei denen im Labor gemessen wurde (zusätzlich zu den vollen mL). */
    let visited = new Set<number>();
    let stir = 0;
    let dropT = 1;

    const showQuizPlot = () => p.mode === 'ueben' && (verdict === true || tries >= 2);
    const lay = (w: number, h: number) => layoutFor(p.mode as Mode, w, h, showQuizPlot());

    const plot = new Plot(surface, { x: [0, 50], y: [0, 14], equalAspect: false, pan: false, zoom: false, controls: false, region: (w, h) => lay(w, h).chart });
    const dist = new Plot(surface, { x: [0, 50], y: [0, 100], equalAspect: false, pan: false, zoom: false, controls: false, region: (w, h) => lay(w, h).dist ?? { x: 0, y: 0, w: 1, h: 1 } });

    plot.addHandle({
      get: () => [p.gv, 7],
      set: (x) => {
        ctx.set({ gv: Math.round(Math.max(0, Math.min(axisMax(params()), x)) * 10) / 10 });
        revealed = false;
      },
      axis: 'x',
      enabled: () => p.mode === 'kurve' && p.gs === true,
      color: () => ctx.theme.series[4]!,
    });

    // Indikatorfarben aus dem Theme (bei Themenwechsel neu lesen)
    let palette: IndicatorPalette = readIndicatorColors();
    let paletteKey = '';
    const pal = (): IndicatorPalette => {
      const key = `${ctx.theme.dark}${ctx.theme.bg}`;
      if (key !== paletteKey) {
        palette = readIndicatorColors();
        paletteKey = key;
      }
      return palette;
    };
    const chem = (): ChemTheme => ctx.theme;

    /** Aktuelle Probe (Mehrprotonig: eigene Auswahl). */
    const sampleId = (): SampleId => (p.mode === 'mehr' ? (p.sp as SampleId) : (p.s as SampleId));
    /** Unbekannte Probe im Labor: Konzentration aus der Probennummer, nicht vom Regler. */
    const unknown = () => p.mode === 'labor' && p.uk === true;
    const params = (): TitrationParams => ({
      sample: sampleId(),
      cs: unknown() ? unknownConc(p.un, sampleId()) : p.cs,
      vs: p.vs,
      ct: p.ct,
      water: p.mode === 'labor' || p.mode === 'kurve' ? p.aq : 0,
    });
    let unkResult: { ok: boolean; off: number } | 'bad' | null = null;
    const sample = () => SAMPLES[sampleId()];
    const indicator = (): Indicator | null => (p.ind === 'none' ? null : indicatorById(p.ind));
    const xLabel = () => ctx.t(sample().kind === 'acid' ? 'xAcid' : 'xBase');
    const num = (x: number, d = 2) => fmt.num(x, d);
    /** Aufgabenmodus (`_hide=1`): Kennwerte, Näherungen und „passt“ auch im Bild verdecken. */
    const hideKey = () => p.mode !== 'ueben' && ctx.isHidden('eq');

    /* -------------------------------------------------------------- */
    /* Diagramm einrichten                                            */
    /* -------------------------------------------------------------- */

    function setupPlot(): void {
      const mode = p.mode as Mode;
      let xmax = mode === 'labor' ? labMax() : axisMax(params());
      if (mode === 'vergleich') xmax = axisMax({ ...params(), sample: p.cmp === 'conc' ? sampleId() : 'hcl' });
      if (mode === 'ueben') xmax = axisMax(task.setup);
      plot.setAxes({ x: { label: mode === 'ueben' ? ctx.t(SAMPLES[task.setup.sample].kind === 'acid' ? 'xAcid' : 'xBase') : xLabel(), minStep: 1 }, y: { label: ctx.t('yPh'), minStep: 1 } });
      plot.setRangePadded([0, xmax], [0, 14], { left: 40, right: 16, top: 32, bottom: 26 });
      // die Achsenbeschriftung steht schon im oberen Diagramm (unten läge sie auf den Kurven)
      dist.setAxes({ x: { label: '', minStep: 1 }, y: { label: ctx.t('yFrac'), minStep: 25 } });
      // oben Platz für den Titel über der Beschriftung der Teilchensorten
      dist.setRangePadded([0, xmax], [0, 100], { left: 40, right: 16, top: 44, bottom: 26 });
    }

    /** Labor: die Achse reicht auch bis zum zugegebenen Volumen, damit der Messpunkt nicht über den Rand läuft. */
    function labMax(): number {
      return Math.max(axisMax(params()), Math.min(CAPACITY, p.v));
    }

    /* -------------------------------------------------------------- */
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function stateText(v: number): string {
      const s = sample();
      const tp = params();
      const eqs = eqVolumes(tp);
      const acidic = s.kind === 'acid';
      const near = eqs.find((e) => Math.abs(v - e) <= Math.max(0.15, e * 0.015));
      if (v < 1e-9) return ctx.t('sStart');
      if (near !== undefined) return ctx.t('sEq');
      const last = eqs[eqs.length - 1]!;
      if (v > last) return ctx.t(acidic ? 'sAfterAcid' : 'sAfterBase');
      if (eqs.length > 1 && v > eqs[0]!) return ctx.t('sBetween');
      if (s.strong) return ctx.t(acidic ? 'sStrongAcid' : 'sStrongBase');
      return ctx.t(acidic ? 'sBufferAcid' : 'sBufferBase');
    }

    function updateReadouts(): void {
      const mode = p.mode as Mode;
      if (mode === 'ueben') {
        for (const k of ['ph', 'vol', 'eqn', 'state', 'eq', 'calc']) ctx.readout(k, null);
        return;
      }
      const tp = params();
      const s = sample();
      ctx.readout('eqn', s.equations.join('  ·  '));
      const eqs = eqVolumes(tp);
      ctx.readout('eq', eqs.map((v, i) => (eqs.length > 1 ? `${i + 1}. ` : '') + tr('eqText', { v: num(v), p: num(phAt(tp, v)) })).join('; '));
      // Auswertung mit der Titrationsformel (letzter sichtbarer Äquivalenzpunkt)
      const k = s.visibleEq[s.visibleEq.length - 1]!;
      const veq = mainEq(tp);
      const c = concentrationFromEq(veq, tp.ct, tp.vs, k);
      let calc = k === 1 ? tr('calcText', { ct: num(tp.ct, 3), v: num(veq), vs: num(tp.vs, 0), c: num(c, 4) }) : tr('calcStage', { ct: num(tp.ct, 3), v: num(veq), k, vs: num(tp.vs, 0), c: num(c, 4) });
      if (s.id === 'acetic' && tp.vs === 10 && Math.abs(tp.cs - 0.083) < 0.02) calc += ` · ${tr('calcVinegar', { c: num(c, 4), p: num(c * 10 * 6.005, 2) })}`;
      ctx.readout('calc', unknown() ? null : calc);
      if (unknown()) ctx.readout('eq', null);
      if (mode === 'labor' || mode === 'indikator') {
        const pH = mode === 'labor' ? measuredPH(tp, p.v, p.sc) : phAt(tp, p.v);
        ctx.readout('ph', `pH = ${num(pH)}`);
        ctx.readout('vol', tr('volText', { v: num(p.v), f: titrantFormula(s) }));
        ctx.readout('state', stateText(p.v));
      } else {
        ctx.readout('ph', `pH(0) = ${num(phAt(tp, 0))}`);
        ctx.readout('vol', null);
        ctx.readout('state', null);
      }
    }

    function updateAria(): void {
      const mode = p.mode as Mode;
      const key = mode === 'labor' ? 'canvasLab' : mode === 'kurve' ? 'canvasCurve' : mode === 'indikator' ? 'canvasInd' : mode === 'vergleich' ? 'canvasCmp' : mode === 'mehr' ? 'canvasPoly' : 'canvasQuiz';
      surface.canvas.setAttribute('aria-label', ctx.t(key));
    }

    /* -------------------------------------------------------------- */
    /* Labor: Szene                                                   */
    /* -------------------------------------------------------------- */

    /** Rolle → Farbe in der Teilchen-Lupe. */
    function particleColor(role: LensParticle['role']): string {
      const th = ctx.theme;
      switch (role) {
        case 'acid':
          return th.series[1]!;
        case 'base':
          return th.series[0]!;
        case 'mid':
          return th.series[4]!;
        case 'h3o':
          return th.series[3]!;
        case 'oh':
          return th.series[5]!;
        default:
          return mixColor(th.muted, th.bg, 0.25);
      }
    }

    function drawScene(r: Rect, withLens: boolean, cxShare = withLens ? 0.36 : 0.42): { textX: number; textY: number; textW: number } {
      const g = surface.g;
      const th = chem();
      const tp = params();
      const s = sample();
      const v = Math.max(0, Math.min(CAPACITY, p.v));
      const pH = measuredPH(tp, v, p.mode === 'labor' && p.sc);
      const exactPH = phAt(tp, v);
      const sc = Math.max(0.55, Math.min(r.w / 330, r.h / 380, 1.5));
      const narrow = r.w < 330;
      // Rührer und Becherglas
      const cx = r.x + r.w * cxShare;
      const baseY = r.y + r.h - 10 * sc;
      {
        // Stativ (hinten): links neben dem Rührer, Ausleger bis zur Bürette
        const bh0 = Math.min(118 * sc, r.h * 0.34);
        const plate0 = baseY - 38 * sc;
        const top0 = r.y + 8 * sc;
        drawStand(cx - 82 * sc, top0 + (plate0 - bh0 * 0.86 - top0) * 0.4, cx - bh0 * 0.78 * 0.16, baseY, sc);
      }
      const { plateY } = drawMagneticStirrer(g, { x: cx, y: baseY, w: 128 * sc, h: 38 * sc, theme: th, on: p.mode === 'labor', image: ctx.images.get('stirrer'), plateTop: 0.17 });
      const bh = Math.min(118 * sc, r.h * 0.34);
      const bw = bh * 0.78;
      const total = tp.vs + (tp.water ?? 0) + v;
      const level = Math.max(0.12, Math.min(1.05, total / 250));
      const sol = indicatorSolutionColor(pal(), indicator(), exactPH, th);
      // Rührfisch zuerst (liegt im Glas, Flüssigkeit darüber halb durchsichtig)
      drawBeaker(g, { x: cx, y: plateY, h: bh, theme: th, level, liquid: sol, volume: 250, lang: ctx.lang, marks: !narrow });
      drawStirBar(g, { x: cx, y: plateY - 4 * sc, length: 28 * sc, angle: stir, theme: th });
      // Bürette: Spitze im Becherglas links von der Mitte
      const bx = cx - bw * 0.16;
      const top = r.y + 8 * sc;
      const tipY = plateY - bh * 0.86;
      const bH = (tipY - top) / 1;
      // Stativ links neben dem Rührer, Klemme an der Bürette
      drawBurette(g, { x: bx, top, h: bH, theme: th, lang: ctx.lang, reading: v, capacity: CAPACITY, liquid: liquidColor(th), open: dropT < 1, width: Math.max(8, 11 * sc) });
      // fallender Tropfen
      if (dropT < 1) {
        const y0 = tipY + 2;
        const yLiquid = plateY - level * bh * 0.8;
        const y = y0 + (yLiquid - y0) * dropT * dropT;
        g.save();
        g.fillStyle = liquidColor(th);
        g.strokeStyle = withAlpha(th.text, 0.4);
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(bx, y, 2.6 * sc, 3.6 * sc, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
      }
      // Lupe auf die Bürettenskala
      if (!narrow || r.h > 280) {
        // Abstand zur Bürette so, dass die Lupe die Zahlen der Bürettenskala nicht berührt (Zahlen reichen etwa 34 sc nach links)
        const gapZ = 36 * sc;
        const zr = Math.min(34 * sc, r.w * 0.11, (bx - gapZ - r.x - 4) / 2);
        const zx = bx - zr - gapZ;
        const zy = Math.max(top + zr + 4, Math.min(buretteY({ top, h: bH, capacity: CAPACITY }, v), top + bH * 0.7));
        if (zr >= 12 && zx - zr > r.x + 2) {
          g.save();
          g.strokeStyle = withAlpha(th.muted, 0.6);
          g.setLineDash([3, 3]);
          g.beginPath();
          g.moveTo(zx + zr, zy);
          g.lineTo(bx - 6 * sc, buretteY({ top, h: bH, capacity: CAPACITY }, v));
          g.stroke();
          g.restore();
          drawBuretteZoom(g, { cx: zx, cy: zy, r: zr, reading: v, theme: th, lang: ctx.lang, capacity: CAPACITY });
        }
      }
      // pH-Elektrode rechts im Becherglas und Messgerät
      const px = cx + bw * 0.24;
      const electrode = ctx.images.get('electrode');
      const probeBox = { x: px, top: plateY - bh - 34 * sc, bottom: plateY - 8 * sc, w: 9 * sc, theme: th };
      const probe = electrode ? drawPhElectrodePhoto(g, electrode, probeBox.x, probeBox.top, probeBox.bottom) : drawPhProbe(g, probeBox);
      const mw = Math.max(84, Math.min(96 * sc, r.w * 0.3));
      const mh = mw * 0.72;
      const mx = Math.min(r.x + r.w - mw / 2 - 6, px + bw * 0.55 + mw / 2 + 12 * sc);
      const my = r.y + mh / 2 + 24;
      const sockets = drawMeter(g, { x: mx, y: my, w: mw, h: mh, value: num(pH), unit: 'pH', theme: th });
      // Name über dem Gerät (im Gerät läge er bei kleinen Geräten auf der Anzeige)
      g.save();
      g.font = `600 12px ${th.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = th.text;
      g.fillText(ctx.t('meter'), mx, my - mh / 2 - 11);
      g.restore();
      drawCable(g, probe.cable.x, probe.cable.y, sockets.minus.x, sockets.minus.y, th.text, 26 * sc);
      // Teilchen-Lupe
      if (withLens) {
        // Platz für die Legende darunter freihalten (bis zu vier Sorten und zwei Zeilen Hinweis)
        const legend = 11 * 1.1 + 4 * 11 * 1.35 + 2 * 11 * 1.3 + 4;
        const free = r.y + r.h - (my + mh / 2 + 12 * sc) - legend;
        const lr = Math.min(r.w * 0.19, r.h * 0.2, 92 * sc, Math.max(34, free / 2));
        const lx = r.x + r.w - Math.max(lr, 66) - 8 * sc;
        const ly = my + mh / 2 + lr + 12 * sc;
        if (ly + lr < r.y + r.h - 4) drawLens(lx, ly, lr, v, sol, cx + bw * 0.1, plateY - level * bh * 0.4);
      }
      // Hinweis, wenn der Äquivalenzpunkt nicht in die Bürette passt
      const last = mainEq(tp);
      if (last > CAPACITY) {
        g.save();
        g.font = `600 ${Math.max(11, 12 * sc)}px ${th.font}`;
        g.fillStyle = th.series[3]!;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        wrapText(tr('beyond', { v: num(last, 1) }), r.x + 8, r.y + r.h * 0.5, r.w * 0.3, Math.max(11, 12 * sc) * 1.3);
        g.restore();
      }
      void s;
      return { textX: cx + bw / 2 + 14 * sc, textY: plateY - bh * 1.05, textW: r.x + r.w - (cx + bw / 2 + 14 * sc) - 6 };
    }

    /** Laborstativ mit Klemme: Foto, sonst gezeichnet (Fuß, Stange, Ausleger, Klemme). */
    function drawStand(rodX: number, armY: number, armTo: number, floorY: number, sc: number): void {
      const g = surface.g;
      const th = ctx.theme;
      const img = ctx.images.get('stand');
      const scale = 0.5 * sc;
      if (img && drawLabStand(g, img, { rodX, armY, armTo: armTo - 4 * sc, floorY, scale, dpr: surface.dpr, dark: th.dark })) {
        drawClamp(armTo, armY, sc);
        return;
      }
      const metal = g.createLinearGradient(rodX - 4 * sc, 0, rodX + 4 * sc, 0);
      const steel = mixColor(th.muted, th.bg, 0.35);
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

    /** Bürettenklemme am Ende des Auslegers. */
    function drawClamp(x: number, y: number, sc: number): void {
      const g = surface.g;
      const th = ctx.theme;
      g.save();
      g.fillStyle = mixColor(th.text, th.bg, th.dark ? 0.45 : 0.25);
      roundRect(g, x - 11 * sc, y - 6 * sc, 22 * sc, 12 * sc, 3 * sc);
      g.fill();
      g.restore();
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

    /** Kreisförmige Lupe mit Teilchen und Legende darunter. */
    function drawLens(cx: number, cy: number, r: number, v: number, sol: string, fromX: number, fromY: number): void {
      const g = surface.g;
      const th = ctx.theme;
      const parts = lensParticles(params(), v, 8);
      // Verbindungslinie zum Becherglas
      g.save();
      g.strokeStyle = withAlpha(th.muted, 0.55);
      g.lineWidth = 1.2;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(fromX, fromY);
      g.lineTo(cx - r * 0.95, cy + r * 0.2);
      g.stroke();
      g.restore();
      // Kreis
      g.save();
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.fillStyle = mixColor(sol, th.bg, 0.55);
      g.fill();
      g.clip();
      // Teilchen auf festen, gestreuten Plätzen
      const all: LensParticle['role'][] = [];
      const labels: string[] = [];
      for (const it of parts) for (let i = 0; i < it.count; i++) {
        all.push(it.role);
        labels.push(it.label);
      }
      const n = all.length;
      const pr = Math.max(3, Math.min(r * 0.11, (r * 1.5) / Math.sqrt(Math.max(1, n)) / 2));
      const spots = lensSpots(n, r - pr - 2);
      // Bewegung: leichtes Zittern beim Rühren
      const wob = p.mode === 'labor' && !prefersReducedMotion() ? 1 : 0;
      spots.forEach(([sx, sy], i) => {
        const role = all[i]!;
        const jx = wob * Math.sin(stir * 1.7 + i * 2.1) * pr * 0.35;
        const jy = wob * Math.cos(stir * 1.3 + i * 1.3) * pr * 0.35;
        const x = cx + sx + jx;
        const y = cy + sy + jy;
        const col = particleColor(role);
        const it = parts.find((q) => q.label === labels[i]);
        drawSphereShadow(g, x, y, pr, th.dark);
        drawSphere(g, x, y, pr, col, { dark: th.dark });
        // Ladung: kleine Ionen mit Vorzeichen mittig, größere mit Abzeichen
        if (it && it.charge !== 0) {
          if (pr < SMALL_ION_RADIUS) drawSmallCharge(g, x, y, pr, it.charge, th);
          else drawChargeBadge(g, x + pr * 0.72, y - pr * 0.72, it.charge, Math.max(7, Math.min(pr * 0.42, 12)), th);
        }
      });
      g.restore();
      g.save();
      g.lineWidth = 3;
      g.strokeStyle = th.text;
      g.beginPath();
      g.arc(cx, cy, r, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      // Legende unter der Lupe
      const fs = Math.max(11, Math.min(13, r * 0.15));
      let y = cy + r + fs * 1.1;
      g.save();
      g.font = `600 ${fs}px ${th.font}`;
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      const lx = cx - r;
      for (const it of parts) {
        drawSphereShadow(g, lx + fs * 0.4, y, fs * 0.4, th.dark);
        drawSphere(g, lx + fs * 0.4, y, fs * 0.4, particleColor(it.role), { dark: th.dark });
        g.fillStyle = th.text;
        g.fillText(`${it.label}  ${it.count}`, lx + fs * 1.1, y);
        y += fs * 1.35;
      }
      g.font = `500 ${Math.max(11, fs - 2)}px ${th.font}`;
      g.fillStyle = th.muted;
      wrapText(ctx.t('lensNote'), lx, y, Math.max(2 * r, 120), Math.max(11, fs - 2) * 1.3);
      g.restore();
    }

    /** Gleichmäßig verteilte Plätze in einem Kreis (Sonnenblumen-Muster). */
    function lensSpots(n: number, R: number): [number, number][] {
      const out: [number, number][] = [];
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < n; i++) {
        const rr = R * Math.sqrt((i + 0.5) / n);
        const a = i * golden;
        out.push([rr * Math.cos(a), rr * Math.sin(a)]);
      }
      return out;
    }

    /* -------------------------------------------------------------- */
    /* Diagramme                                                      */
    /* -------------------------------------------------------------- */

    function baseChart(labelLeft = false): void {
      plot.begin();
      plot.grid();
      plot.hline(7, { color: ctx.theme.muted, width: 1.2, dash: [5, 5] });
      plot.text(labelLeft ? 0 : plot_xmax() * 0.98, 7, ctx.t('neutral'), { color: ctx.theme.muted, size: 11, align: labelLeft ? 'left' : 'right', baseline: 'bottom', offset: [labelLeft ? 6 : 0, -3] });
    }
    const plot_xmax = () => plot.toWorld(plot.rect.x + plot.rect.w - 16, 0)[0];

    function eqMarkers(tp: TitrationParams, color: string, withHidden = false): void {
      if (hideKey()) return;
      const s = SAMPLES[tp.sample];
      const vis = eqVolumes(tp);
      const all = withHidden ? allEqVolumes(tp) : vis;
      all.forEach((v, i) => {
        if (v > plot_xmax()) return;
        const visible = vis.some((x) => Math.abs(x - v) < 1e-9);
        const pH = phAt(tp, v);
        plot.segment([v, 0], [v, pH], { color, width: 1.2, dash: [4, 4], alpha: visible ? 1 : 0.6 });
        plot.point(v, pH, { color, radius: visible ? 6 : 4, hollow: !visible });
        const label = !visible ? ctx.t('noJump') : all.length > 1 ? tr('ep2', { n: s.allEq[i]! }) : ctx.t('ep');
        const g = surface.g;
        g.font = `700 12px ${ctx.theme.font}`;
        const full = `${label}: ${num(v, 1)} mL · pH ${num(pH)}`;
        const short = `${label}: ${num(v, 1)} mL`;
        const acid = s.kind === 'acid';
        // links zählt erst rechts von der pH-Achse als Platz
        const fits = (text: string, left: boolean) => (left ? plot.px(v) - 12 - g.measureText(text).width > plot.px(0) + 4 : plot.px(v) + 12 + g.measureText(text).width < plot.rect.x + plot.rect.w - 4);
        // erst mit pH-Wert, dann ohne; Säuren zuerst links, Basen zuerst rechts (dort liegt die Kurve nicht)
        const [textLabel, leftSide] = ([full, short].flatMap((t) => [[t, acid], [t, !acid]]) as [string, boolean][]).find(([t, left]) => fits(t, left)) ?? [short, false];
        const dy = leftSide ? (acid ? -10 : 12) : acid ? 12 : -10;
        plot.text(v, pH, textLabel, { color, size: 12, weight: 'bold', align: leftSide ? 'right' : 'left', offset: [leftSide ? -9 : 9, dy] });
      });
    }

    function drawCurveMode(): void {
      const th = ctx.theme;
      const tp = params();
      const s = sample();
      const xmax = axisMax(tp);
      const pts = curve(tp, xmax, 400);
      baseChart();
      const hidden = p.gs && !revealed;
      // Pufferbereich (pKs ± 1) bei schwachen Proben
      const pk = halfEqPKa(s);
      const he = halfEq(tp);
      if (pk !== null && he && !hidden) {
        const v1 = volumeAtPH(tp, s.kind === 'acid' ? pk - 1 : pk + 1, xmax);
        const v2 = volumeAtPH(tp, s.kind === 'acid' ? pk + 1 : pk - 1, xmax);
        if (v1 !== null && v2 !== null) {
          plot.polygon(
            [
              [v1, 0],
              [v2, 0],
              [v2, 14],
              [v1, 14],
            ],
            { fill: withAlpha(th.series[5]!, th.dark ? 0.14 : 0.09) },
          );
          plot.text((v1 + v2) / 2, 13.4, ctx.t('buffer'), { color: th.series[5], size: 11, weight: 'bold' });
        }
      }
      if (hidden) {
        // nur die ersten Messpunkte bis 20 % des Bereichs
        plot.polyline(pts.filter(([v]) => v <= xmax * 0.12), { color: th.series[0], width: 3 });
        const gx = p.gv;
        plot.vline(gx, { color: th.series[4], width: 2.5 });
        plot.text(gx, 1.2, ctx.t('guessLine'), { color: th.series[4], size: 12, weight: 'bold', align: 'left', offset: [6, 0] });
        plot.axes();
        plot.end();
        const g = surface.g;
        g.save();
        g.font = `600 13px ${th.font}`;
        g.fillStyle = th.text;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        const r = plot.rect;
        wrapText(ctx.t('guessHidden'), r.x + 44, r.y + 26, Math.min(360, r.w - 70), 18);
        g.restore();
        return;
      }
      plot.polyline(pts, { color: th.series[0], width: 3 });
      // Steigung (auf 0 … 13 skaliert)
      if (p.dv) {
        const sl = pts.map(([v]) => [v, Math.abs(slopeAt(tp, v, xmax / 800))] as [number, number]);
        const mx = Math.max(...sl.map(([, y]) => y));
        const scaled = sl.map(([v, y]) => [v, (y / mx) * 12.5] as [number, number]);
        plot.polyline(scaled, { color: th.series[3], width: 2 });
        const top = sl.reduce((a, b) => (b[1] > a[1] ? b : a));
        plot.point(top[0], 12.5, { color: th.series[3], radius: 4 });
        plot.text(top[0], 12.5, tr('slopeMax', { v: num(top[0], 2) }), { color: th.series[3], size: 12, weight: 'bold', align: 'left', offset: [8, 2] });
      }
      // Pufferkapazität β (auf 0 … 12 skaliert)
      if (p.bc) {
        const bcPts = pts.filter((_, i) => i % 2 === 0).map(([v]) => [v, bufferCapacityAt(tp, v)] as [number, number]);
        const mx = Math.max(...bcPts.map(([, y]) => y));
        plot.polyline(
          bcPts.map(([v, y]) => [v, (y / mx) * 12] as [number, number]),
          { color: th.series[5], width: 2.2 },
        );
        // Maximum im Pufferbereich (ohne die Ränder)
        const inner = bcPts.filter(([v]) => v > xmax * 0.05 && v < mainEq(tp) * 0.95);
        if (inner.length && halfEq(tp)) {
          const top = inner.reduce((a, b) => (b[1] > a[1] ? b : a));
          plot.text(top[0], (top[1] / mx) * 12, tr('bufferMax', { v: num(top[0], 1) }), { color: th.series[5], size: 12, weight: 'bold', baseline: 'bottom', offset: [0, -6] });
        }
      }
      // Tangentenverfahren: zwei parallele Tangenten, Mittelparallele, Schnitt mit der Kurve
      if (p.tg) {
        const t = tangentMethod(tp, 0.85, xmax);
        if (t) {
          const col = th.series[4]!;
          const span = xmax * 0.16;
          const seg = (b: number, x0: number, x1: number, dash?: number[]) => plot.segment([x0, t.m * x0 + b], [x1, t.m * x1 + b], { color: col, width: 1.8, dash });
          seg(t.ba, t.a[0] - span, t.a[0] + span);
          seg(t.bb, t.b[0] - span, t.b[0] + span);
          seg(t.bm, Math.min(t.a[0], t.v - span), Math.max(t.b[0], t.v + span), [6, 4]);
          plot.point(t.a[0], t.a[1], { color: col, radius: 4 });
          plot.point(t.b[0], t.b[1], { color: col, radius: 4 });
          plot.point(t.v, t.pH, { color: col, radius: 6, hollow: true });
          const right = t.v < xmax * 0.6;
          plot.text(t.v, t.pH, tr('tangentEP', { v: num(t.v, 2) }), { color: col, size: 12, weight: 'bold', align: right ? 'left' : 'right', offset: [right ? 12 : -12, sample().kind === 'acid' ? 16 : -16] });
        }
      }
      if (he && pk !== null && !hideKey()) {
        plot.segment([0, he.pH], [he.v, he.pH], { color: th.series[2], width: 1.2, dash: [3, 4] });
        plot.point(he.v, he.pH, { color: th.series[2], radius: 6 });
        const key = s.id === 'nh3' ? 'halfBase' : s.id === 'na2co3' ? 'halfCarb' : 'half';
        plot.text(he.v, he.pH, tr(key, { p: num(he.pH) }), { color: th.series[2], size: 12, weight: 'bold', align: 'left', offset: [9, s.kind === 'acid' ? 14 : -12] });
      }
      eqMarkers(tp, th.series[1]!, s.allEq.length > 1);
      // Schulnäherungen
      if (p.ap && !hideKey()) {
        for (const a of approximations(tp)) {
          if (a.v > xmax) continue;
          plot.point(a.v, a.pH, { color: th.series[4], radius: 5, hollow: true });
        }
      }
      // Vermutung nach dem Aufdecken
      if (p.gs) {
        const veq = mainEq(tp);
        plot.vline(p.gv, { color: th.series[4], width: 2 });
        const d = Math.abs(p.gv - veq);
        plot.text(p.gv, 1.2, `${tr('guessResult', { g: num(p.gv, 1), r: num(veq, 2), d: num(d, 1) })}${d <= Math.max(0.5, veq * 0.03) ? ` – ${ctx.t('guessGood')}` : ''}`, {
          color: th.series[4],
          size: 12,
          weight: 'bold',
          align: p.gv > xmax * 0.55 ? 'right' : 'left',
          offset: [p.gv > xmax * 0.55 ? -6 : 6, 0],
        });
      }
      plot.axes();
      plot.end();
    }

    function drawCurveCard(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const tp = params();
      const s = sample();
      const box = { x: r.x + 8, y: r.y + 10, w: r.w - 18, h: r.h - 20 };
      drawCard(g, box, th, th.series[0]);
      let y = box.y + 14;
      const x = box.x + 14;
      const maxW = box.w - 28;
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const head = (t: string) => {
        g.font = `700 13px ${th.font}`;
        g.fillStyle = th.series[0]!;
        y = wrapText(t, x, y, maxW, 17) + 2;
      };
      const line = (t: string, color = th.text, weight = 500, size = 13) => {
        g.font = `${weight} ${size}px ${th.font}`;
        g.fillStyle = color;
        y = wrapText(t, x, y, maxW, size * 1.35);
      };
      if (p.ap && !hideKey()) {
        head(ctx.t('approxTitle'));
        const list = approximations(tp);
        if (!list.length) line(ctx.t('approxNone'), th.muted);
        const names: Record<string, string> = { start: ctx.t('approxStart'), half: ctx.t('approxHalf'), eq: ctx.t('approxEq'), excess: ctx.t('approxExcess') };
        for (const a of list) {
          line(names[a.key]!, th.series[4]!, 700, 12);
          line(a.formula[ctx.lang], th.text, 500, 12);
          const diff = a.pH - a.exact;
          line(`${tr('approxExact', { e: num(a.exact) })} (Δ = ${fmt.signed(diff, 2)})`, Math.abs(diff) > 0.05 ? th.series[3]! : th.muted, 600, 12);
          y += 4;
        }
        const alpha = startDegree(tp);
        if (alpha !== null && alpha > 0.05) line(tr('approxWarn', { a: num(alpha * 100, 1) }), th.series[3]!, 600, 12);
      } else {
        head(ctx.t('cardTitle'));
        line(`${s.name[ctx.lang]} + ${titrantName(s)[ctx.lang]}`, th.muted, 600, 12);
        y += 4;
        line(`${ctx.t('cardN')}: n = ${num(tp.cs, 3)} mol/L · ${num(tp.vs, 0)} mL = ${num(sampleMmol(tp), 3)} mmol`, th.text, 500, 12);
        line(`${ctx.t('cardStart')}: ${num(phAt(tp, 0))}`, th.text, 500, 12);
        const he = halfEq(tp);
        const secret = (p.mode === 'kurve' && p.gs && !revealed) || hideKey();
        if (he && !secret) line(`${ctx.t('cardHalf')}: ${num(he.v)} mL, pH ${num(he.pH)}`, th.series[2]!, 600, 12);
        if (!secret) for (const v of eqVolumes(tp)) line(`${ctx.t('cardEq')}: ${num(v)} mL, pH ${num(phAt(tp, v))}`, th.series[1]!, 600, 12);
        y += 6;
        line(ctx.t('cardFormula'), th.muted, 500, 12);
        y += 6;
        for (const e of s.equations) line(e, th.text, 600, 12);
      }
      g.restore();
    }

    function drawLabChart(): void {
      const th = ctx.theme;
      const tp = params();
      const xmax = labMax();
      baseChart();
      const ind = indicator();
      if (ind) {
        const col = indicatorFormColor(pal(), ind.baseColor === 'colorless' ? ind.acidColor : ind.baseColor, th);
        plot.polygon(
          [
            [0, ind.range[0]],
            [xmax, ind.range[0]],
            [xmax, ind.range[1]],
            [0, ind.range[1]],
          ],
          { fill: withAlpha(col, th.dark ? 0.16 : 0.12) },
        );
        plot.text(0, ind.range[1], ind.name[ctx.lang], { color: th.muted, size: 11, align: 'left', baseline: 'bottom', offset: [6, -2] });
      }
      // Messpunkte: alle vollen mL bis v und alle besuchten Volumina
      const list = measurementVolumes(Math.min(p.v, CAPACITY), visited).map((x) => [x, measuredPH(tp, x, p.sc)] as [number, number]);
      plot.polyline(list, { color: withAlpha(th.series[0]!, 0.45), width: 1.5 });
      for (const [x, y] of list) plot.point(x, y, { color: th.series[0], radius: 3.2 });
      const cur = list[list.length - 1]!;
      plot.point(cur[0], cur[1], { color: th.series[1], radius: 6.5 });
      plot.text(cur[0], cur[1], `${num(cur[0])} mL · pH ${num(cur[1])}`, { color: th.series[1], size: 12, weight: 'bold', align: cur[0] > xmax * 0.6 ? 'right' : 'left', offset: [cur[0] > xmax * 0.6 ? -10 : 10, sample().kind === 'acid' ? 12 : -12] });
      plot.axes();
      plot.end();
      if (p.tab) drawTable(list);
      if (unknown()) drawUnknownBox();
    }

    /** Messtabelle (V, pH) oben rechts im Diagramm; bei vielen Werten die letzten. */
    function drawTable(list: [number, number][]): void {
      const g = surface.g;
      const th = ctx.theme;
      const r = plot.rect;
      const fs = r.w < 360 ? 11 : 12;
      const rowH = fs * 1.45;
      const w = fs * 9.5;
      const maxRows = Math.max(3, Math.floor((r.h * 0.62) / rowH) - 2);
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
      g.fillText(ctx.t('tabV'), x + w * 0.5, yy);
      g.fillText('pH', x + w - 10, yy);
      yy += rowH;
      g.font = `500 ${fs}px ${th.font}`;
      if (list.length > maxRows) {
        g.fillText('…', x + w * 0.5, yy);
        yy += rowH;
      }
      rows.forEach(([v, ph], i) => {
        g.fillStyle = i === rows.length - 1 ? th.series[1]! : th.text;
        g.fillText(num(v), x + w * 0.5, yy);
        g.fillText(num(ph), x + w - 10, yy);
        yy += rowH;
      });
      g.restore();
    }

    /** Rätsel „unbekannte Probe“: Auftrag und Rückmeldung oben links im Diagramm. */
    function drawUnknownBox(): void {
      const g = surface.g;
      const th = ctx.theme;
      const r = plot.rect;
      const fs = r.w < 360 ? 12 : 13;
      const x = r.x + 50;
      const maxW = Math.min(300, r.w - (p.tab ? fs * 9.5 + 80 : 70));
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const text = (): number => {
        g.font = `700 ${fs}px ${th.font}`;
        g.fillStyle = th.series[0]!;
        let y = wrapText(tr('unkTask', { n: p.un, s: sample().name[ctx.lang], v: num(p.vs, 0) }), x, r.y + 36, maxW, fs * 1.35);
        if (unkResult === 'bad') {
          g.fillStyle = th.series[3]!;
          g.font = `600 ${fs}px ${th.font}`;
          y = wrapText(ctx.t('qBad'), x, y + 2, maxW, fs * 1.35);
        } else if (unkResult) {
          const c = params().cs;
          g.font = `800 ${fs + 3}px ${th.font}`;
          g.fillStyle = unkResult.ok ? th.series[2]! : th.series[3]!;
          y = wrapText(ctx.t(unkResult.ok ? 'qOk' : unkResult.off > 0 ? 'unkHigh' : 'unkLow'), x, y + 4, maxW, (fs + 3) * 1.3);
          if (unkResult.ok) {
            g.font = `600 ${fs}px ${th.font}`;
            g.fillStyle = th.text;
            y = wrapText(tr('unkSolution', { c: num(c, 3) }), x, y, maxW, fs * 1.35);
          }
        }
        return y;
      };
      // zuerst unsichtbar messen, dann eine deckende Karte unterlegen (sonst liegt der Text auf Kurve und Raster)
      g.globalAlpha = 0;
      const end = text();
      g.globalAlpha = 1;
      drawCard(g, { x: x - 8, y: r.y + 28, w: maxW + 16, h: end - r.y - 24 }, th, th.series[0]);
      text();
      g.restore();
    }

    function drawIndicatorChart(): void {
      const th = ctx.theme;
      const tp = params();
      const xmax = axisMax(tp);
      const pts = curve(tp, xmax, 400);
      baseChart();
      const ind = indicator();
      if (ind) {
        const a = indicatorFormColor(pal(), ind.acidColor, th);
        const b = indicatorFormColor(pal(), ind.baseColor, th);
        // Band über die ganze Breite in den Farben des Umschlags
        const steps = 12;
        for (let i = 0; i < steps; i++) {
          const y0 = ind.range[0] + ((ind.range[1] - ind.range[0]) * i) / steps;
          const y1 = ind.range[0] + ((ind.range[1] - ind.range[0]) * (i + 1)) / steps;
          const f = (i + 0.5) / steps;
          plot.polygon(
            [
              [0, y0],
              [xmax, y0],
              [xmax, y1],
              [0, y1],
            ],
            { fill: withAlpha(mixColor(a, b, f), th.dark ? 0.32 : 0.3) },
          );
        }
      }
      plot.polyline(pts, { color: th.series[0], width: 3 });
      eqMarkers(tp, th.series[1]!);
      // Umschlag und Fehler
      if (ind) {
        const res = indicatorResult(tp, ind, xmax);
        if (res.vChange !== null) {
          plot.segment([res.vChange, 0], [res.vChange, ind.pKa], { color: th.series[4], width: 2 });
          plot.point(res.vChange, ind.pKa, { color: th.series[4], radius: 5 });
          // passt der Satz auf keiner Seite, reicht das Volumen (der Satz steht auch neben dem Becherglas)
          const full = tr('indChange', { v: num(res.vChange, 2) });
          surface.g.font = `bold 12px ${th.font}`;
          const room = Math.max(plot.px(res.vChange) - plot.rect.x, plot.rect.x + plot.rect.w - plot.px(res.vChange)) - 10;
          const label = surface.g.measureText(full).width <= room ? full : `${num(res.vChange, 2)}\u00a0mL`;
          const tw = surface.g.measureText(label).width;
          // links von der Linie, wenn rechts kein Platz ist – aber nie über den linken Rand hinaus
          const lx = plot.px(res.vChange);
          const fitsLeft = lx - 6 - tw >= plot.rect.x + 4;
          const fitsRight = lx + 6 + tw <= plot.rect.x + plot.rect.w - 4;
          const right = fitsLeft && (res.vChange > xmax * 0.5 || !fitsRight);
          plot.text(res.vChange, 1.4, label, { color: th.series[4], size: 12, weight: 'bold', align: right ? 'right' : 'left', offset: [right ? -6 : 6, -14] });
        }
      }
      // aktueller Punkt
      const cur = phAt(tp, p.v);
      plot.point(p.v, cur, { color: th.text, radius: 5, hollow: true });
      plot.axes();
      plot.end();
      const lr = lay(surface.width, surface.height).card;
      if (lr) drawIndicatorLadder(lr);
    }

    /** Alle Umschlagbereiche als senkrechte Balken rechts im Diagramm. */
    function drawIndicatorLadder(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const tp = params();
      const n = INDICATORS.length;
      const bw = r.w < LADDER_W ? 7 : 9;
      const gap = r.w < LADDER_W ? 3 : 4;
      const x0 = r.x + 8;
      const sel = indicator();
      const veq = mainEq(tp);
      const eqPH = phAt(tp, veq);
      g.save();
      g.font = `700 ${r.w < LADDER_W ? 10 : 11}px ${th.font}`;
      g.fillStyle = th.text;
      g.textAlign = 'left';
      g.textBaseline = 'bottom';
      const title = ctx.t('indTitle');
      if (g.measureText(title).width <= r.w - 10) g.fillText(title, x0 - 2, plot.py(14) - 4);
      else {
        const [l1, l2] = ctx.t('indTitle2').split('|');
        g.fillText(l1!, x0 - 2, plot.py(14) - 18);
        g.fillText(l2!, x0 - 2, plot.py(14) - 4);
      }
      INDICATORS.forEach((ind, i) => {
        const x = x0 + i * (bw + gap);
        const yTop = plot.py(ind.range[1]);
        const yBot = plot.py(ind.range[0]);
        const grad = g.createLinearGradient(0, yBot, 0, yTop);
        grad.addColorStop(0, indicatorFormColor(pal(), ind.acidColor, th, 1));
        grad.addColorStop(1, indicatorFormColor(pal(), ind.baseColor, th, 1));
        g.fillStyle = grad;
        roundRect(g, x, yTop, bw, yBot - yTop, 3);
        g.fill();
        const isSel = sel?.id === ind.id;
        g.lineWidth = isSel ? 2.5 : 1;
        g.strokeStyle = isSel ? th.text : withAlpha(th.text, 0.35);
        g.stroke();
        // passt? Punkt darunter
        const res = indicatorResult(tp, ind, axisMax(tp));
        const ok = res.suitable && Math.abs(res.vEq - veq) < 1e-9 && !hideKey();
        g.fillStyle = ok ? th.series[2]! : withAlpha(th.muted, 0.5);
        g.beginPath();
        g.arc(x + bw / 2, yBot + 7, ok ? 3.2 : 2.2, 0, Math.PI * 2);
        g.fill();
      });
      // Legende: grüner Punkt = passt
      g.font = `600 11px ${th.font}`;
      g.textBaseline = 'middle';
      const ly = Math.min(r.y + r.h - 10, plot.py(0) + 14);
      g.fillStyle = th.series[2]!;
      g.beginPath();
      g.arc(x0 + 3, ly, 3.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = th.text;
      g.fillText(ctx.t('indFits'), x0 + 11, ly);
      if (hideKey()) {
        g.restore();
        return;
      }
      // pH am Äquivalenzpunkt als Linie über die Leiter
      const ye = plot.py(eqPH);
      g.strokeStyle = th.series[1]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x0 - 4, ye);
      g.lineTo(x0 + n * (bw + gap) - gap + 4, ye);
      g.stroke();
      g.restore();
    }

    function drawIndicatorScene(r: Rect): void {
      const spot = drawScene(r, false, 0.36);
      // Ergebnis auf einer Karte neben dem Becherglas
      const g = surface.g;
      const th = ctx.theme;
      const tp = params();
      const ind = indicator();
      const fs = r.w < 300 ? 12 : 13;
      const x = spot.textX + 4;
      const boxW = Math.min(240, Math.max(110, r.x + r.w - x - 4));
      const maxW = boxW - 20;
      const rows: { text: string; color: string; weight: number }[] = [];
      if (!ind) rows.push({ text: ctx.t('indNone'), color: th.muted, weight: 600 });
      else {
        const res = indicatorResult(tp, ind, axisMax(tp));
        rows.push({ text: ind.name[ctx.lang], color: th.text, weight: 700 });
        if (res.vChange === null || res.errorPct === null) rows.push({ text: ctx.t('indNever'), color: th.series[3]!, weight: 500 });
        else {
          rows.push({ text: tr('indChange', { v: num(res.vChange) }), color: th.text, weight: 500 });
          if (!hideKey()) {
            rows.push({ text: tr('indError', { e: fmt.signed(res.errorPct, 1) }), color: th.text, weight: 500 });
            rows.push({ text: ctx.t(res.suitable ? 'indGood' : 'indBad'), color: res.suitable ? th.series[2]! : th.series[3]!, weight: 700 });
          }
        }
      }
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      // Zeilen umbrechen, damit die Karte genau so hoch wie der Text wird
      const lines: { text: string; color: string; weight: number }[] = [];
      for (const row of rows) {
        g.font = `${row.weight} ${fs}px ${th.font}`;
        let line = '';
        for (const word of row.text.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            lines.push({ ...row, text: line });
            line = word;
          } else line = next;
        }
        lines.push({ ...row, text: line });
      }
      const lh = fs * 1.35;
      drawCard(g, { x, y: spot.textY, w: boxW, h: lines.length * lh + 16 }, th, th.series[0]);
      lines.forEach((l, i) => {
        g.font = `${l.weight} ${fs}px ${th.font}`;
        g.fillStyle = l.color;
        g.fillText(l.text, x + 11, spot.textY + 9 + i * lh);
      });
      g.restore();
    }

    function drawCompare(): void {
      const th = ctx.theme;
      const base = params();
      let sets: { tp: TitrationParams; label: string }[];
      if (p.cmp === 'sw') {
        sets = (['hcl', 'acetic'] as SampleId[]).map((id) => ({ tp: { ...base, sample: id, water: 0 }, label: `${SAMPLES[id].name[ctx.lang]}` }));
      } else if (p.cmp === 'pks') {
        sets = (['hcl', 'formic', 'acetic'] as SampleId[]).map((id) => {
          const a = SAMPLES[id].acid;
          return { tp: { ...base, sample: id, water: 0 }, label: `${SAMPLES[id].name[ctx.lang]}${a ? ` (pKs ${num(a.pKa[0]!)})` : ''}` };
        });
      } else {
        const id = sampleId();
        sets = [1, 0.1, 0.01].map((f) => ({ tp: { ...base, sample: id, cs: base.cs * f, ct: base.ct * f, water: 0 }, label: `c = ${fmt.sig(base.cs * f, 2)} mol/L` }));
      }
      const xmax = axisMax(sets[0]!.tp);
      baseChart();
      const colors = [th.series[1]!, th.series[0]!, th.series[2]!];
      sets.forEach((s, i) => {
        plot.polyline(curve(s.tp, xmax, 400), { color: colors[i], width: 3 });
        for (const v of eqVolumes(s.tp)) if (v <= xmax) plot.point(v, phAt(s.tp, v), { color: colors[i], radius: 5 });
      });
      const veq = mainEq(sets[0]!.tp);
      plot.vline(veq, { color: th.muted, width: 1.2, dash: [4, 4] });
      if (p.cmp === 'sw' || p.cmp === 'pks') {
        const label = tr('cmpSW', { v: num(veq, 1) });
        surface.g.font = `bold 12px ${th.font}`;
        const room = plot.rect.x + plot.rect.w - plot.px(veq) - 10;
        const style = () => ({ color: th.text, size: 12, weight: 'bold' as const, align: 'left' as const, offset: [6, 0] as [number, number] });
        if (surface.g.measureText(label).width <= room) plot.text(veq, 0.6, label, style());
        else {
          // schmal: zweizeilig oben rechts neben der Linie, dort ist über den Kurven Platz
          const cut = label.indexOf(': ');
          const yAt = (py: number) => plot.toWorld(0, py)[1];
          plot.text(veq, yAt(plot.rect.y + 18), label.slice(0, cut + 1), style());
          plot.text(veq, yAt(plot.rect.y + 34), label.slice(cut + 2), style());
        }
      }
      plot.axes();
      plot.end();
      // Legende oben links
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `600 12px ${th.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      const lx = r.x + 52;
      let ly = r.y + 40;
      const w = Math.max(...sets.map((s) => g.measureText(s.label).width)) + 36;
      g.fillStyle = withAlpha(th.bg, 0.85);
      roundRect(g, lx - 8, ly - 12, w, sets.length * 19 + 6, 6);
      g.fill();
      sets.forEach((s, i) => {
        g.strokeStyle = colors[i]!;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(lx, ly);
        g.lineTo(lx + 18, ly);
        g.stroke();
        g.fillStyle = th.text;
        g.fillText(s.label, lx + 24, ly);
        ly += 19;
      });
      g.restore();
    }

    function drawPoly(card: Rect | null): void {
      const th = ctx.theme;
      const tp = params();
      const s = sample();
      const xmax = axisMax(tp);
      const pts = curve(tp, xmax, 500);
      baseChart(true);
      plot.polyline(pts, { color: th.series[0], width: 3 });
      eqMarkers(tp, th.series[1]!, true);
      // Halbäquivalenzpunkte der Stufen (pH ≈ pKs)
      const n = sampleMmol(tp);
      const pk = s.acid!.pKa;
      const stages = s.kind === 'acid' ? pk.map((k, i) => ({ v: ((i + 0.5) * n) / tp.ct, k })) : [...pk].reverse().map((k, i) => ({ v: ((i + 0.5) * n) / tp.ct, k }));
      for (const st of stages) {
        if (st.v > xmax * 0.9) continue;
        const ph = phAt(tp, st.v);
        plot.point(st.v, ph, { color: th.series[2], radius: 4 });
        plot.text(st.v, ph, `pKs ${num(st.k)}`, { color: th.series[2], size: 11, weight: 'bold', align: 'left', offset: [7, s.kind === 'acid' ? 12 : -12] });
      }
      plot.axes();
      plot.end();
      // Verteilungsdiagramm
      const names = speciesNames(s);
      const colors = [th.series[1]!, th.series[4]!, th.series[0]!, th.series[5]!];
      dist.begin();
      dist.grid();
      const N = 300;
      const rows: number[][] = [];
      for (let i = 0; i <= N; i++) rows.push(fractionsAt(tp, (xmax * i) / N));
      // Äquivalenzlinien zuerst, damit sie die Namen der Teilchen nicht durchstreichen
      for (const v of eqVolumes(tp)) if (v <= xmax) dist.vline(v, { color: th.series[1], width: 1.2, dash: [4, 4] });
      names.forEach((nm, j) => {
        const line = rows.map((f, i) => [(xmax * i) / N, f[j]! * 100] as [number, number]);
        plot_fillUnder(line, colors[j]!);
        dist.polyline(line, { color: colors[j], width: 2.5 });
        // Beschriftung am Maximum
        const top = line.reduce((a, b) => (b[1] > a[1] ? b : a));
        if (top[1] > 20) {
          const edge = top[0] > xmax * 0.9 ? 'right' : top[0] < xmax * 0.06 ? 'left' : 'center';
          dist.text(top[0], top[1], nm, { color: colors[j], size: 12, weight: 'bold', baseline: 'bottom', align: edge, offset: [edge === 'right' ? -4 : edge === 'left' ? 4 : 0, -3] });
        }
      });
      dist.axes();
      dist.end();
      const g = surface.g;
      const r = dist.rect;
      g.save();
      g.font = `700 12px ${th.font}`;
      g.fillStyle = th.text;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.textAlign = 'right';
      g.fillText(ctx.t('distTitle'), r.x + r.w - 8, r.y + 4);
      g.restore();
      if (card) drawCurveCard(card);
    }

    function plot_fillUnder(line: [number, number][], color: string): void {
      const poly: [number, number][] = [[line[0]![0], 0], ...line, [line[line.length - 1]![0], 0]];
      dist.polygon(poly, { fill: withAlpha(color, ctx.theme.dark ? 0.16 : 0.1) });
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const side = showQuizPlot();
      const wide = isWide(W, H);
      const room = sheet.draw(wide && side ? W * 0.54 : W, H, {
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
      }, side && !wide ? lay(W, H).chart.y - 14 : undefined);
      if (!room) return;
      if (side) drawQuizCurve();
    }

    function drawQuizCurve(): void {
      const th = ctx.theme;
      const tp = task.setup;
      const xmax = axisMax(tp);
      baseChart();
      plot.polyline(curve(tp, xmax, 300), { color: th.series[0], width: 2.5 });
      eqMarkers(tp, th.series[1]!);
      const he = halfEq(tp);
      if (he && (task.kind === 'halfPH' || task.kind === 'pkaHalf')) plot.point(he.v, he.pH, { color: th.series[2], radius: 5 });
      plot.axes();
      plot.end();
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `700 12px ${th.font}`;
      g.fillStyle = th.muted;
      g.textAlign = 'left';
      g.textBaseline = 'bottom';
      g.fillText(ctx.t('qCurve'), r.x + 4, r.y - 2);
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
      setupPlot();
    }

    /* -------------------------------------------------------------- */
    /* Ablauf                                                         */
    /* -------------------------------------------------------------- */

    function addVolume(dv: number): void {
      const v = Math.min(CAPACITY, Math.round((p.v + dv) * 100) / 100);
      visited.add(v);
      dropT = 0;
      if (prefersReducedMotion()) dropT = 1;
      else ctx.clock.play();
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
        if (['s', 'sp', 'cs', 'vs', 'ct', 'aq', 'mode'].some((k) => changed.has(k)) || source === 'replace') {
          visited = new Set();
          revealed = false;
        }
        if (changed.has('v') && source === 'input') visited.add(Math.round(p.v * 100) / 100);
        if (changed.has('gs')) revealed = false;
        if (['un', 'uk', 's', 'vs', 'ct'].some((k) => changed.has(k)) || source === 'replace') unkResult = null;
        if (changed.has('ua') && unkResult !== null && unkResult !== 'bad' && !unkResult.ok) unkResult = null;
        if (changed.has('ua') && unkResult === 'bad') unkResult = null;
        if (changed.has('un')) visited = new Set();
        setupPlot();
        updateAria();
        updateReadouts();
        if (p.mode === 'labor' && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'drop') return addVolume(DROP);
        if (id === 'add05') return addVolume(0.5);
        if (id === 'add2') return addVolume(2);
        if (id === 'restart') {
          visited = new Set();
          ctx.set({ v: 0 });
          return;
        }
        if (id === 'ucheck') {
          const r = checkUnknown(params().cs, p.ua);
          unkResult = r ?? 'bad';
        } else if (id === 'unext') {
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
        stir += h * 9;
        if (dropT < 1) dropT = Math.min(1, dropT + h * 3.2);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        const lo = lay(W, H);
        plot.resize();
        dist.resize();
        surface.begin();
        const mode = p.mode as Mode;
        if (mode === 'ueben') return drawQuiz(W, H);
        sheet.leave();
        if (mode === 'labor') {
          drawScene(lo.scene!, p.lens);
          drawLabChart();
        } else if (mode === 'indikator') {
          drawIndicatorScene(lo.scene!);
          drawIndicatorChart();
        } else if (mode === 'kurve') {
          drawCurveMode();
          if (lo.card) drawCurveCard(lo.card);
        } else if (mode === 'vergleich') drawCompare();
        else drawPoly(lo.card);
      },
      destroy: () => surface.destroy(),
    };
  },
});

