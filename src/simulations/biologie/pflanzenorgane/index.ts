import { defineSimulation } from '../../../sim-core';
import { bioStage, drawSorter, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, sortNext, sortRight, T, withSortAnswer } from '../../../sim-core/bio';
import { CUTS, ORGANS, rise, STALK, suction, surface, type Cut, type Lost } from './model';
import { CUT_NAMES, DISGUISED, GROUPS, LOST_NAMES } from './names';
import { drawDye, drawHairs, drawOrgans, drawSuction, drawTaskPic, drawTissue } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['raps-ganz', 'kressekeimling-wurzelhaare', 'sellerie-gefaerbt', 'sellerie-querschnitt', 'kohlrabi', 'kaktus-kugel', 'erbsenranke', 'baumscheibe', 'karotten', 'kartoffel', 'kuechenzwiebel', 'blatt'];

/**
 * Wurzel, Spross, Blatt: Aufgaben der Organe, Wurzelhaare, Leitungsbahnen, Verdunstung,
 * abgewandelte Organe, Gewebe. Blüte und Keimung: `bluetenpflanzen`; Fotosynthese:
 * `fotosynthese-faktoren`; Wasser durch Membranen: `osmose`.
 */
export default defineSimulation({
  id: 'pflanzenorgane',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'organ', label: L('Was fehlt der Pflanze?', 'What does the plant lack?') },
        { value: 'haare', label: L('Wurzelhaare', 'Root hairs') },
        { value: 'farbe', label: L('Gefärbtes Wasser', 'Coloured water') },
        { value: 'sog', label: L('Sog in den Blättern', 'Pull in the leaves') },
        { value: 'tarn', label: L('Verkleidete Organe', 'Organs in disguise') },
        { value: 'schnitt', label: L('Gewebe im Schnitt', 'Tissues in section') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'organ',
    },
    { key: 'weg', type: 'choice', label: L('Was fehlt?', 'What is missing?'), options: ORGANS.map((o) => ({ value: o, label: LOST_NAMES[o] })), default: 'wurzel', control: false },
    { key: 't', type: 'number', label: L('Tage', 'Days'), min: 0, max: 6, step: 0.5, default: 1, control: false },
    { key: 'n', type: 'number', label: L('Wurzelhaare', 'Root hairs'), min: 0, max: 1000, step: 50, default: 300, control: false },
    { key: 'tf', type: 'number', label: L('Stunden im Farbwasser', 'Hours in coloured water'), min: 0, max: 24, step: 1, default: 8, control: false },
    { key: 'bl', type: 'boolean', label: L('mit Blättern', 'with leaves'), default: true, control: false },
    { key: 'h', type: 'number', label: L('Schnitthöhe', 'Cutting height'), unit: 'cm', min: 1, max: STALK, step: 1, default: 12, control: false },
    { key: 'spalt', type: 'number', label: L('Öffnung der Spalten', 'Opening of the stomata'), min: 0.05, max: 1, step: 0.05, default: 1, control: false },
    { key: 'a', type: 'number', label: L('Blätter', 'Leaves'), min: 0, max: 8, step: 1, default: 6, control: false },
    { key: 'f', type: 'number', label: L('Luftfeuchte', 'Humidity'), unit: '%', min: 0, max: 100, step: 10, default: 50, control: false },
    { key: 'wind', type: 'number', label: L('Wind', 'Wind'), min: 0, max: 2, step: 1, default: 0, control: false },
    { key: 'i', type: 'number', label: L('Pflanzenteil', 'Plant part'), min: 0, max: DISGUISED.length - 1, step: 1, default: 0, control: false },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'sorting'), default: '', maxLength: DISGUISED.length, control: false },
    { key: 'org', type: 'choice', label: L('Organ', 'Organ'), options: CUTS.map((c) => ({ value: c, label: CUT_NAMES[c] })), default: 'spross', control: false },
    { key: 'teil', type: 'number', label: L('Gewebe', 'Tissue'), min: -1, max: 5, step: 1, default: -1, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'tag', label: L('Ein Tag weiter', 'One day on'), primary: true, visibleIf: is('organ') },
    { id: 'stunden', label: L('Vier Stunden warten', 'Wait four hours'), primary: true, visibleIf: is('farbe') },
    { id: 'naechstes', label: L('Nächster Pflanzenteil', 'Next plant part'), primary: true, visibleIf: is('tarn') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('organ', 'farbe', 'sog', 'tarn') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'organ'
      ? L('Nimm der rechten Pflanze ein Organ und lass Tage vergehen.', 'Take an organ away from the right plant and let days pass.')
      : v.mode === 'haare'
        ? L('Lass Haare wachsen und vergleiche die Flächen.', 'Let hairs grow and compare the areas.')
        : v.mode === 'farbe'
          ? L('Ziehe die Schnittlinie an der Stange und warte ein paar Stunden.', 'Drag the cutting line along the stick and wait a few hours.')
          : v.mode === 'sog'
            ? L('Ändere Blätter, Luft und Spaltöffnungen und beobachte die Luftblase.', 'Change leaves, air and stomata and watch the air bubble.')
            : v.mode === 'tarn'
              ? L('Lies die Merkmale und ordne den Pflanzenteil zu.', 'Read the features and sort the plant part.')
              : v.mode === 'schnitt'
                ? L('Wähle ein Organ und tippe die Gewebe an.', 'Choose an organ and tap the tissues.')
                : QUIZ_HINT,
  readouts: [
    { key: 'flaeche', label: L('Oberfläche', 'Surface'), spoiler: true },
    { key: 'hoehe', label: L('Farbe steht bei', 'Dye has reached'), spoiler: true },
    { key: 'blase', label: L('Luftblase', 'Air bubble'), spoiler: true },
    { key: 'richtig', label: L('Richtig', 'Correct'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'wurzel', label: L('Ohne Wurzel', 'Without root'), values: { mode: 'organ', weg: 'wurzel', t: 4 } },
    { id: 'blattlos', label: L('Ohne Blätter', 'Without leaves'), values: { mode: 'organ', weg: 'blatt', t: 4 } },
    { id: 'haare', label: L('1000 Wurzelhaare', '1000 root hairs'), values: { mode: 'haare', n: 1000 } },
    { id: 'farbe', label: L('Nach 24 Stunden', 'After 24 hours'), values: { mode: 'farbe', tf: 24, bl: true, h: 18 } },
    { id: 'farblos', label: L('Stange ohne Blätter', 'Stick without leaves'), values: { mode: 'farbe', tf: 24, bl: false, h: 14 } },
    { id: 'wind', label: L('Windiger, trockener Tag', 'Windy, dry day'), values: { mode: 'sog', wind: 2, f: 20, spalt: 1, a: 6 } },
    { id: 'zu', label: L('Spalten geschlossen', 'Stomata closed'), values: { mode: 'sog', wind: 0, f: 50, spalt: 0.05, a: 6 } },
    { id: 'tarn', label: L('Verkleidete Organe', 'Organs in disguise'), values: { mode: 'tarn', i: 0, zu: '' } },
    { id: 'stamm', label: L('Holz im Stamm', 'Wood in the trunk'), values: { mode: 'schnitt', org: 'baum', teil: 3 } },
    { id: 'blattschnitt', label: L('Spaltöffnung im Blatt', 'Stoma in the leaf'), values: { mode: 'schnitt', org: 'blatt', teil: 4 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    const speed = () => suction(p.a, p.spalt, p.f, p.wind);
    let pos = 20;
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f),
      moving: (mode) => mode === 'sog' || (mode === 'schnitt' && p.org === 'blatt'),
      // zehnfach schneller als in Wirklichkeit
      tick(dt) {
        if (p.mode === 'sog') pos = (pos + (speed() / 60) * 10 * dt) % 100;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('weg-')) ctx.set({ weg: k as Lost });
        else if (id.startsWith('bl-')) ctx.set({ bl: k === '1' });
        else if (id.startsWith('zu-')) ctx.set({ zu: withSortAnswer(p.zu, p.i, k) });
        else if (id.startsWith('ding-')) ctx.set({ i: Number(k) - 1 });
        else if (id.startsWith('org-')) ctx.set({ org: k as Cut, teil: -1 });
        else if (id.startsWith('teil-')) ctx.set({ teil: p.teil === Number(k) ? -1 : Number(k) });
      },
      readouts(mode) {
        ctx.readout('flaeche', mode === 'haare' ? `${num(surface(p.n), 1)} mm²` : null);
        ctx.readout('hoehe', mode === 'farbe' ? `${num(Math.min(STALK, rise(p.tf, p.bl)), 1)} cm` : null);
        ctx.readout('blase', mode === 'sog' ? `${num(speed(), 1)} mm/min` : null);
        ctx.readout('richtig', mode === 'tarn' ? `${sortRight(DISGUISED, p.zu)}/${DISGUISED.length}` : null);
      },
      action(id) {
        if (id === 'tag') ctx.set({ t: Math.min(6, p.t + 1) });
        else if (id === 'stunden') ctx.set({ tf: Math.min(24, p.tf + 4) });
        else if (id === 'naechstes') ctx.set({ i: sortNext(DISGUISED, p.zu, p.i, ctx.hidden) });
        else if (id === 'zurueck') {
          pos = 20;
          ctx.set(p.mode === 'organ' ? { t: 0 } : p.mode === 'farbe' ? { tf: 0, h: 12 } : p.mode === 'sog' ? { spalt: 1, a: 6, f: 50, wind: 0 } : { zu: '', i: 0 });
        }
      },
      draw(v, r, mode) {
        const set = (x: Record<string, number | string | boolean>) => ctx.set(x);
        if (mode === 'organ') drawOrgans(v, r, p.weg as Lost, p.t, set);
        else if (mode === 'haare') drawHairs(v, r, p.n, set);
        else if (mode === 'farbe') drawDye(v, r, p.tf, p.bl, p.h, set);
        else if (mode === 'sog') drawSuction(v, r, { leaves: p.a, open: p.spalt, humidity: p.f, wind: p.wind, pos }, set);
        else if (mode === 'tarn') {
          const color: Record<string, string> = { w: v.th.series[3]!, s: v.th.series[4]!, b: v.th.series[2]! };
          const right = sortRight(DISGUISED, p.zu);
          drawSorter(v, r, DISGUISED, GROUPS.map((x) => ({ ...x, color: color[x.key]! })), p.i, p.zu, {
            all: T(v, 'Alle Pflanzenteile', 'All plant parts'),
            right: T(v, `${right} von ${DISGUISED.length} richtig`, `${right} of ${DISGUISED.length} correct`),
            ok: T(v, 'Richtig!', 'Correct!'),
            no: T(v, 'Noch nicht. Lies das Merkmal noch einmal.', 'Not yet. Read the feature again.'),
            think: T(v, 'Zugeordnet.', 'Sorted.'),
          });
        } else drawTissue(v, r, p.org as Cut, p.teil);
      },
    });
  },
});
