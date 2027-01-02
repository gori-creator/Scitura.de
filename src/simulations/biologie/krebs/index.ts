import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { tissue } from './draw';
import { AGE_MAX, cycleState, geneState, share, STAGE_MAX, T_MAX, THERAPIES, type Therapy } from './model';
import { CONTROL, STAGES, THERAPY } from './names';
import { drawAlter } from './scene-alter';
import { drawGene } from './scene-gene';
import { drawSchritte } from './scene-schritte';
import { drawTherapie } from './scene-therapie';
import { drawZyklus } from './scene-zyklus';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  const h = Math.min(r.h - 8, r.w * 0.85, 300);
  const w = Math.min(r.w - 8, h * 1.5);
  tissue(v, { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h }, f.n, 5, false);
};

/** Wichtige Zeitpunkte im Zellzyklus-Modell */
const STOPS = [0, 6, 11, 14, 17, 24, 30];

/**
 * Krebs: Kontrollpunkte, Gas und Bremse, Schritte im Gewebe, Zufall und Alter, Therapien, Aufgaben.
 * Ablauf der Mitose: `mitose`; Mutationsarten: `mutation`; Abwehr: `immunsystem`.
 */
export default defineSimulation({
  id: 'krebs',
  layout: { aspect: 1.55, aspectNarrow: 0.48 },
  images: Object.fromEntries(['aschenbecher', 'sonnencreme', 'bestrahlungsgeraet'].map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zyklus', label: L('Kontrollpunkte', 'Checkpoints') },
        { value: 'gene', label: L('Gas und Bremse', 'Accelerator and brake') },
        { value: 'schritte', label: L('Schritte', 'Steps') },
        { value: 'alter', label: L('Zufall und Alter', 'Chance and age') },
        { value: 'therapie', label: L('Therapien', 'Treatments') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zyklus',
    },
    { key: 't', type: 'number', label: L('Zeit im Zyklus (Modell)', 'Time in the cycle (model)'), unit: 'h', min: 0, max: T_MAX, step: 1, default: 11, visibleIf: is('zyklus') },
    { key: 'schaden', type: 'boolean', label: L('DNA-Schaden', 'DNA damage'), default: true, visibleIf: is('zyklus') },
    { key: 'p53', type: 'boolean', label: L('p53 intakt', 'p53 intact'), default: true, visibleIf: is('zyklus') },
    { key: 'schwer', type: 'boolean', label: L('Schaden nicht reparierbar', 'Damage cannot be repaired'), default: false, visibleIf: (v) => v.mode === 'zyklus' && v.schaden === true },
    { key: 'onk', type: 'number', label: L('Proto-Onkogen: veränderte Allele', 'Proto-oncogene: altered alleles'), min: 0, max: 2, step: 1, default: 0, visibleIf: is('gene') },
    { key: 'sup', type: 'number', label: L('Tumorsuppressorgen: ausgefallene Allele', 'Tumour suppressor gene: lost alleles'), min: 0, max: 2, step: 1, default: 0, visibleIf: is('gene') },
    { key: 'n', type: 'number', label: L('Zahl der Veränderungen', 'Number of changes'), min: 0, max: STAGE_MAX, step: 1, default: 2, visibleIf: is('schritte') },
    { key: 'w', type: 'number', label: L('Wachstum mit der Zeit (Modell)', 'Growth over time (model)'), min: 0, max: 10, step: 1, default: 5, visibleIf: is('schritte') },
    { key: 'k', type: 'number', label: L('Nötige Veränderungen', 'Changes needed'), min: 1, max: 6, step: 1, default: 5, visibleIf: is('alter') },
    { key: 'rate', type: 'number', label: L('Fehlerrate (1 = ohne zusätzliche Belastung)', 'Error rate (1 = without extra load)'), unit: '×', min: 1, max: 3, step: 0.5, default: 1, visibleIf: is('alter') },
    { key: 'a', type: 'number', label: L('Alter (Jahre)', 'Age (years)'), min: 0, max: AGE_MAX, step: 1, default: 50, visibleIf: is('alter') },
    { key: 'art', type: 'choice', label: L('Behandlung', 'Treatment'), options: THERAPIES.map((x) => ({ value: x, label: THERAPY[x].name })), default: 'op', visibleIf: is('therapie') },
    ...QUIZ_PARAMS,
  ],
  actions: [{ id: 'weiter', label: L('Nächster Zeitpunkt', 'Next point in time'), primary: true, visibleIf: is('zyklus') }, ...QUIZ_ACTIONS],
  hint: (v) =>
    v.mode === 'zyklus'
      ? L('Ziehe am Ring durch die Zeit. Schalte Schaden und p53 um.', 'Drag round the ring through time. Switch damage and p53.')
      : v.mode === 'gene'
        ? L('Tippe ein Chromosomenpaar an und verändere ein oder zwei Allele.', 'Tap a pair of chromosomes and change one or two alleles.')
        : v.mode === 'schritte'
          ? L('Wähle die Zahl der Veränderungen und beobachte das Gewebe.', 'Choose the number of changes and watch the tissue.')
          : v.mode === 'alter'
            ? L('Ziehe das Alter im Diagramm und ändere die Zahl der nötigen Schritte.', 'Drag the age in the chart and change the number of steps needed.')
            : v.mode === 'therapie'
              ? L('Wähle eine Behandlung und vergleiche, wo sie ansetzt.', 'Choose a treatment and compare where it acts.')
              : QUIZ_HINT,
  readouts: [
    { key: 'zustand', label: L('Zustand der Zelle', 'State of the cell'), spoiler: true },
    { key: 'kontrolle', label: L('Kontrolle', 'Control'), spoiler: true },
    { key: 'stufe', label: L('Stufe im Gewebe', 'Stage in the tissue'), spoiler: true },
    { key: 'anteil', label: L('Anteil im Modell', 'Share in the model'), spoiler: true },
    { key: 'ort', label: L('Wirkt', 'Acts'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'stopp', label: L('p53 hält an', 'p53 stops the cell'), values: { mode: 'zyklus', t: 14, schaden: true, p53: true, schwer: false } },
    { id: 'tod', label: L('Zelltod', 'Cell death'), values: { mode: 'zyklus', t: 20, schaden: true, p53: true, schwer: true } },
    { id: 'ohne-p53', label: L('Ohne p53', 'Without p53'), values: { mode: 'zyklus', t: 27, schaden: true, p53: false } },
    { id: 'gas', label: L('Gas klemmt', 'Stuck accelerator'), values: { mode: 'gene', onk: 1, sup: 0 } },
    { id: 'bremse', label: L('Ein Allel reicht zum Bremsen', 'One allele still brakes'), values: { mode: 'gene', onk: 0, sup: 1 } },
    { id: 'beides', label: L('Gas und keine Bremse', 'Accelerator without brake'), values: { mode: 'gene', onk: 1, sup: 2 } },
    { id: 'wucherung', label: L('Wucherung', 'Overgrowth'), values: { mode: 'schritte', n: 2, w: 8 } },
    { id: 'durchbruch', label: L('Durchbruch', 'Breakthrough'), values: { mode: 'schritte', n: 3, w: 5 } },
    { id: 'metastase', label: L('Absiedlung', 'Spread'), values: { mode: 'schritte', n: 5, w: 8 } },
    { id: 'alter', label: L('Fünf Schritte', 'Five steps'), values: { mode: 'alter', k: 5, rate: 1, a: 50 } },
    { id: 'belastung', label: L('Mit Belastung', 'With extra load'), values: { mode: 'alter', k: 5, rate: 2, a: 50 } },
    { id: 'strahlen', label: L('Bestrahlung', 'Radiotherapy'), values: { mode: 'therapie', art: 'strahlen' } },
    { id: 'chemo', label: L('Chemotherapie', 'Chemotherapy'), values: { mode: 'therapie', art: 'chemo' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: () => false,
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id === 'schaden') ctx.set({ schaden: !p.schaden });
        else if (id === 'p53') ctx.set({ p53: !p.p53 });
        else if (id === 'severe') ctx.set({ schwer: !p.schwer });
        else if (id.startsWith('onk-')) ctx.set({ onk: Number(k) });
        else if (id.startsWith('sup-')) ctx.set({ sup: Number(k) });
        else if (id.startsWith('n-')) ctx.set({ n: Number(k) });
        else if (id.startsWith('art-')) ctx.set({ art: k as Therapy });
      },
      action(id) {
        if (id === 'weiter') ctx.set({ t: STOPS.find((x) => x > p.t) ?? 0 });
      },
      readouts(mode) {
        const c = cycleState(p.t, p.schaden, p.p53, p.schwer);
        const states = { lauf: L('läuft', 'running'), halt: L('angehalten', 'stopped'), tod: L('Zelltod', 'cell death'), geteilt: L('geteilt', 'divided') };
        ctx.readout('zustand', mode === 'zyklus' ? states[c.status][ctx.lang] : null);
        ctx.readout('kontrolle', mode === 'gene' ? CONTROL[geneState(p.onk, p.sup).control].title[ctx.lang] : null);
        ctx.readout('stufe', mode === 'schritte' ? STAGES[p.n]!.short[ctx.lang] : null);
        ctx.readout('anteil', mode === 'alter' ? `${ctx.fmt.num(share(p.k, p.a, p.rate) * 100, 1)} %` : null);
        ctx.readout('ort', mode === 'therapie' ? THERAPY[p.art as Therapy].where[ctx.lang] : null);
      },
      draw(v, r, mode) {
        if (mode === 'zyklus') drawZyklus(v, r, { t: p.t, damage: p.schaden, p53: p.p53, severe: p.schwer }, (t) => ctx.set({ t }));
        else if (mode === 'gene') drawGene(v, r, p.onk, p.sup);
        else if (mode === 'schritte') drawSchritte(v, r, p.n, p.w);
        else if (mode === 'alter') drawAlter(v, r, p.k, p.rate, p.a, (a) => ctx.set({ a }));
        else drawTherapie(v, r, p.art as Therapy);
      },
    });
  },
});
