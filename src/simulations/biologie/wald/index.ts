import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, sortAnswer, withSortAnswer } from '../../../sim-core/bio';
import { groundLight, LEAVES, N, remaining, spread, spruces, startOf, YEARS, type Layer, type Leaf, type Tree } from './model';
import { DWELLERS, LEAF_NAMES, MONTHS, TREE_NAMES } from './names';
import { drawLayers, drawLight, drawLitter, drawPartner, drawStand, drawTaskPic, type Drag } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['borkenkaefer', 'buchenblaetter', 'buntspecht', 'buschwindroeschen', 'eichelhaeher', 'fichten-tot', 'fichtenforst', 'moospolster', 'steinpilz', 'totholz', 'wald-fruehling', 'wald-sommer', 'buchenwald', 'reh', 'fuchs', 'waldkauz', 'pilze', 'eichhoernchen', 'farn', 'regenwurm', 'kellerassel'];
const STEPS = 60;
const fits = (i: number, k: string | null): boolean => !!k && (DWELLERS[i]!.at as readonly string[]).includes(k);
const right = (state: string): number => DWELLERS.filter((_, i) => fits(i, sortAnswer(state, i))).length;

/**
 * Der Wald im Jahr: Stockwerke, Licht am Boden, Abbau von Laub, Baum und Pilz,
 * Forst oder Mischwald, Aufgaben.
 * Wer frisst wen: `nahrungsnetz`; Käfer und Temperatur: `klimawandel-lebewesen`.
 */
export default defineSimulation({
  id: 'wald',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'stock', label: L('Stockwerke', 'Layers') },
        { value: 'licht', label: L('Licht am Boden', 'Light on the ground') },
        { value: 'laub', label: L('Laub wird Erde', 'Leaves become soil') },
        { value: 'pilz', label: L('Baum und Pilz', 'Tree and fungus') },
        { value: 'forst', label: L('Forst oder Mischwald', 'Plantation or mixed forest') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'stock',
    },
    { key: 'i', type: 'number', label: L('Lebewesen', 'living thing'), min: 0, max: DWELLERS.length - 1, step: 1, default: 0, control: false },
    { key: 'o', type: 'text', label: L('Zuordnung', 'sorting'), default: '', maxLength: DWELLERS.length, control: false },
    { key: 'art', type: 'choice', label: L('Wald', 'Forest'), options: (['buche', 'fichte'] as const).map((k) => ({ value: k, label: TREE_NAMES[k] })), default: 'buche', visibleIf: is('licht') },
    { key: 'mon', type: 'number', label: L('Monat', 'Month'), min: 1, max: 12, step: 1, default: 4, visibleIf: is('licht') },
    { key: 'laub', type: 'choice', label: L('Laub', 'Leaves'), options: LEAVES.map((k) => ({ value: k, label: LEAF_NAMES[k] })), default: 'buche', visibleIf: is('laub') },
    { key: 'jahr', type: 'number', label: L('Zeit', 'Time'), min: 0, max: YEARS, step: 0.25, default: 1, control: false },
    { key: 'pa', type: 'boolean', label: L('Pilz verbunden', 'Fungus connected'), default: true, visibleIf: is('pilz') },
    { key: 'trocken', type: 'boolean', label: L('Boden trocken', 'Dry soil'), default: false, visibleIf: is('pilz') },
    { key: 'p', type: 'number', label: L('Anteil Fichten', 'Share of spruce'), unit: '%', min: 10, max: 100, step: 10, default: 60, visibleIf: is('forst') },
    { key: 'saat', type: 'number', label: L('Pflanzung', 'planting'), min: 1, max: 99, step: 1, default: 1, control: false },
    { key: 'start', type: 'number', label: L('erster Baum', 'first tree'), min: -1, max: N * N - 1, step: 1, default: -1, control: false },
    { key: 't', type: 'number', label: L('Schritt', 'step'), min: 0, max: STEPS, step: 1, default: 0, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'naechstes', label: L('Nächstes Lebewesen', 'Next living thing'), primary: true, visibleIf: is('stock') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('stock') },
    { id: 'kaefer', label: L('Käfer aussetzen', 'Release beetles'), primary: true, visibleIf: is('forst') },
    { id: 'pflanzen', label: L('Neu pflanzen', 'Plant again'), visibleIf: is('forst') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'stock'
      ? L('Ziehe das Bild in ein Stockwerk oder tippe das Stockwerk an.', 'Drag the picture into a layer or tap the layer.')
      : v.mode === 'licht'
        ? L('Ziehe den Punkt durch das Jahr und vergleiche beide Wälder.', 'Drag the dot through the year and compare both forests.')
        : v.mode === 'laub'
          ? L('Ziehe den Punkt durch die Jahre und vergleiche die Netze.', 'Drag the dot through the years and compare the nets.')
          : v.mode === 'pilz'
            ? L('Trenne die Verbindung und mache den Boden trocken.', 'Cut the connection and make the soil dry.')
            : v.mode === 'forst'
              ? L('Wähle den Anteil der Fichten und setze dann die Käfer aus.', 'Choose the share of spruce, then release the beetles.')
              : QUIZ_HINT,
  readouts: [
    { key: 'richtig', label: L('Richtig zugeordnet', 'Sorted correctly'), spoiler: true },
    { key: 'monat', label: L('Monat', 'Month') },
    { key: 'hell', label: L('Licht am Boden', 'Light on the ground'), spoiler: true },
    { key: 'rest', label: L('Laub im groben Netz', 'Leaves in the coarse net'), spoiler: true },
    { key: 'krank', label: L('Befallene Fichten', 'Infested spruces'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'stock', label: L('Stockwerke füllen', 'Fill the layers'), values: { mode: 'stock', i: 0, o: '' } },
    { id: 'april', label: L('April: alles blüht', 'April: everything flowers'), values: { mode: 'licht', art: 'buche', mon: 4 } },
    { id: 'juli', label: L('Juli: dunkler Boden', 'July: dark ground'), values: { mode: 'licht', art: 'buche', mon: 7 } },
    { id: 'fichte', label: L('Fichtenforst im April', 'Spruce plantation in April'), values: { mode: 'licht', art: 'fichte', mon: 4 } },
    { id: 'esche', label: L('Eschenlaub nach 1 Jahr', 'Ash leaves after 1 year'), values: { mode: 'laub', laub: 'esche', jahr: 1 } },
    { id: 'nadeln', label: L('Nadeln nach 3 Jahren', 'Needles after 3 years'), values: { mode: 'laub', laub: 'fichte', jahr: 3 } },
    { id: 'partner', label: L('Partner im Boden', 'Partners in the soil'), values: { mode: 'pilz', pa: true, trocken: false } },
    { id: 'duerre', label: L('Trocken und ohne Pilz', 'Dry and without fungus'), values: { mode: 'pilz', pa: false, trocken: true } },
    { id: 'rein', label: L('Nur Fichten', 'Spruce only'), values: { mode: 'forst', p: 100, saat: 1, start: 44, t: 0 } },
    { id: 'misch', label: L('Mischwald', 'Mixed forest'), values: { mode: 'forst', p: 40, saat: 1, start: -1, t: STEPS } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    const drag: Drag = { at: null };
    /** Käfer breiten sich aus */
    let runs = false;
    let clock = 0;
    const stop = (): void => {
      runs = false;
      clock = 0;
    };
    const reach = () => {
      const trees = spruces(p.p, p.saat);
      return spread(trees, startOf(trees, p.start, p.saat));
    };
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f),
      moving: (mode) => mode === 'pilz' || mode === 'forst' || mode === 'ueben',
      tick(dt) {
        if (!runs || p.mode !== 'forst') return;
        clock += dt * 2.5;
        if (clock < 1) return;
        clock -= 1;
        ctx.set({ t: Math.min(STEPS, p.t + 1) });
        if (p.t >= STEPS || !reach().some((d) => d >= p.t)) runs = false;
      },
      update(changed, source) {
        if (source === 'input' && changed.has('p') && p.t > 0) {
          stop();
          ctx.set({ t: 0 });
        }
        if (changed.has('mode')) stop();
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('zu-')) ctx.set({ o: withSortAnswer(p.o, p.i, k) });
        else if (id.startsWith('wer-')) ctx.set({ i: Number(k) - 1 });
        else if (id.startsWith('art-')) ctx.set({ art: k as Tree });
        else if (id.startsWith('laub-')) ctx.set({ laub: k as Leaf });
        else if (id === 'pa') ctx.set({ pa: !p.pa });
        else if (id === 'trocken') ctx.set({ trocken: !p.trocken });
        else if (id.startsWith('baum-')) {
          stop();
          ctx.set({ start: Number(k), t: 0 });
        }
      },
      readouts(mode) {
        ctx.readout('richtig', mode === 'stock' ? `${right(p.o)} / ${DWELLERS.length}` : null);
        ctx.readout('monat', mode === 'licht' ? MONTHS[p.mon - 1]![ctx.lang] : null);
        ctx.readout('hell', mode === 'licht' ? `${num(groundLight(p.art as Tree, p.mon) * 100, 1)} %` : null);
        ctx.readout('rest', mode === 'laub' ? `${num(remaining(p.laub as Leaf, 'grob', p.jahr) * 10, 1)} g` : null);
        ctx.readout('krank', mode === 'forst' ? `${p.t > 0 ? reach().filter((d) => d >= 0 && d < p.t).length : 0} / ${p.p}` : null);
      },
      action(id) {
        if (id === 'naechstes') {
          for (let k = 1; k <= DWELLERS.length; k++) {
            const j = (p.i + k) % DWELLERS.length;
            const now = sortAnswer(p.o, j);
            if (ctx.hidden ? now === null : !fits(j, now)) return ctx.set({ i: j });
          }
          ctx.set({ i: (p.i + 1) % DWELLERS.length });
        } else if (id === 'zurueck') ctx.set({ o: '', i: 0 });
        else if (id === 'kaefer') {
          clock = 0;
          ctx.set({ t: 1 });
          runs = true;
        } else if (id === 'pflanzen') {
          stop();
          ctx.set({ saat: (p.saat % 99) + 1, start: -1, t: 0 });
        }
      },
      draw(v, r, mode) {
        if (mode === 'stock') drawLayers(v, r, p.i, p.o, right(p.o), drag, (k: Layer) => ctx.set({ o: withSortAnswer(p.o, p.i, k) }), () => ctx.requestRender());
        else if (mode === 'licht') drawLight(v, r, p.mon, p.art as Tree, (x) => ctx.set(x));
        else if (mode === 'laub') drawLitter(v, r, p.laub as Leaf, p.jahr, (x) => ctx.set(x));
        else if (mode === 'pilz') drawPartner(v, r, p.pa, p.trocken);
        else
          drawStand(v, r, p.p, p.saat, p.start, p.t, (x) => {
            // neuer Anteil, neuer Wald: auch am Regler im Bild von vorn
            if (x.p === undefined || x.p === p.p) return;
            stop();
            ctx.set({ p: x.p, t: 0 });
          });
      },
    });
  },
});
