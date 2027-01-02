import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photoRow, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { addTime, DISTURBANCES, foundSpecies, GOALS, lightAtGround, PLANTS, STARTS, stageAt, T_MAX, verdict, YEARS, type Disturbance, type Goal, type Plant, type Start } from './model';
import { DIST_NAMES, GOAL_NAMES, PLANT_NAMES, STAGE_NAMES, START_NAMES } from './names';
import { drawSpecies } from './scene-arten';
import { drawCount } from './scene-kurve';
import { drawCare } from './scene-pflege';
import { drawStorm } from './scene-stoer';
import { drawTime } from './scene-zeit';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => photoRow(v, r, f.pics);

const PICS = ['gletschervorfeld', 'flechten-fels', 'kahlflaeche', 'weidenroeschen', 'vorwald-birken', 'buchenwald', 'wiese'];

/**
 * Sukzession: Zeitreise über 200 Jahre, Ansprüche der Arten, Artenzahl, Störungsmosaik,
 * Pflege einer Wiese und Aufgaben. Nahrungsbeziehungen: `nahrungsnetz`.
 */
export default defineSimulation({
  id: 'sukzession',
  layout: { aspect: 1.5, aspectNarrow: 0.54 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: Object.fromEntries(PICS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zeit', label: L('Zeitreise', 'Journey through time') },
        { value: 'arten', label: L('Wer kommt wann?', 'Who comes when?') },
        { value: 'kurve', label: L('Artenzahl', 'Species number') },
        { value: 'stoer', label: L('Störung', 'Disturbance') },
        { value: 'pflege', label: L('Pflegen oder laufen lassen', 'Manage or leave') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zeit',
    },
    { key: 'start', type: 'choice', label: L('Ausgangsfläche', 'Starting point'), options: STARTS.map((s) => ({ value: s, label: START_NAMES[s] })), default: 'fels', visibleIf: is('zeit') },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), unit: L('Jahre', 'years'), min: 0, max: T_MAX, step: 1, default: 45, visibleIf: is('zeit', 'kurve', 'stoer') },
    { key: 'art', type: 'choice', label: L('Art', 'Species'), options: PLANTS.map((p) => ({ value: p, label: PLANT_NAMES[p] })), default: 'birke', visibleIf: is('arten') },
    { key: 'licht', type: 'number', label: L('Licht', 'Light'), unit: '%', min: 0, max: 100, step: 5, default: 85, visibleIf: is('arten') },
    { key: 'boden', type: 'number', label: L('Bodenentwicklung', 'Soil development'), unit: '%', min: 0, max: 100, step: 5, default: 40, visibleIf: is('arten') },
    { key: 'p', type: 'number', label: L('Probeflächen', 'Sample plots'), min: 1, max: 6, step: 1, default: 3, visibleIf: is('kurve') },
    { key: 'm', type: 'text', label: L('Zählungen', 'counts'), default: '', maxLength: 80, control: false },
    { key: 'mod', type: 'boolean', label: L('Modellkurve zeigen', 'show model curve'), default: false, visibleIf: is('kurve') },
    { key: 'stoerung', type: 'choice', label: L('Störung', 'Disturbance'), options: DISTURBANCES.map((d) => ({ value: d, label: DIST_NAMES[d] })), default: 'sturm', visibleIf: is('stoer') },
    { key: 'h', type: 'number', label: L('Häufigkeit je Jahr', 'Frequency per year'), unit: '%', min: 0, max: 50, step: 1, default: 2, visibleIf: is('stoer') },
    { key: 'mahd', type: 'number', label: L('Schnitte je Jahr', 'Cuts per year'), min: 0, max: 3, step: 1, default: 1, visibleIf: is('pflege') },
    { key: 'ziel', type: 'choice', label: L('Ziel', 'Goal'), options: GOALS.map((g) => ({ value: g, label: GOAL_NAMES[g] })), default: 'blumen', visibleIf: is('pflege') },
    { key: 'j', type: 'number', label: L('Jahre Pflege', 'Years of care'), unit: L('Jahre', 'years'), min: 0, max: YEARS, step: 1, default: 30, visibleIf: is('pflege') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'lauf', label: L('Zeit laufen lassen / anhalten', 'Let time run / stop'), primary: true, visibleIf: is('zeit') },
    { id: 'zaehlen', label: L('Zählen und eintragen', 'Count and record'), primary: true, visibleIf: is('kurve') },
    { id: 'leer', label: L('Zählungen löschen', 'Clear counts'), visibleIf: is('kurve') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'zeit'
      ? L('Ziehe an der Zeitleiste und beobachte Boden, Pflanzen und Licht.', 'Drag along the timeline and watch soil, plants and light.')
      : v.mode === 'arten'
        ? L('Stelle Licht und Boden ein und setze eine Art auf die Fläche.', 'Set light and soil and put a species on the plot.')
        : v.mode === 'kurve'
          ? L('Wähle ein Jahr, zähle die Arten und trage sie ein. Wiederhole das.', 'Choose a year, count the species and record them. Repeat.')
          : v.mode === 'stoer'
            ? L('Ändere Art und Häufigkeit der Störung und betrachte das Mosaik.', 'Change type and frequency of the disturbance and look at the mosaic.')
            : v.mode === 'pflege'
              ? L('Wähle ein Ziel und wie oft gemäht wird. Vergleiche nach 30 Jahren.', 'Choose a goal and how often to mow. Compare after 30 years.')
              : QUIZ_HINT,
  readouts: [
    { key: 'stadium', label: L('Stadium', 'Stage'), spoiler: true },
    { key: 'licht', label: L('Licht am Boden', 'Light on ground'), spoiler: true },
    { key: 'arten', label: L('Arten gefunden', 'Species found'), spoiler: true },
    { key: 'wuchs', label: L('Ergebnis', 'Result'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'fels', label: L('Fels, Jahr 10', 'Rock, year 10'), values: { mode: 'zeit', start: 'fels', t: 10 } },
    { id: 'fels-wald', label: L('Fels, Jahr 200', 'Rock, year 200'), values: { mode: 'zeit', start: 'fels', t: 200 } },
    { id: 'kahl', label: L('Kahlfläche, Jahr 2', 'Clearing, year 2'), values: { mode: 'zeit', start: 'kahl', t: 2 } },
    { id: 'acker', label: L('Alter Acker, Jahr 20', 'Old field, year 20'), values: { mode: 'zeit', start: 'acker', t: 20 } },
    { id: 'flechte', label: L('Flechte auf Fels', 'Lichen on rock'), values: { mode: 'arten', art: 'flechte', licht: 90, boden: 0 } },
    { id: 'schatten', label: L('Birke im Schatten', 'Birch in shade'), values: { mode: 'arten', art: 'birke', licht: 20, boden: 70 } },
    { id: 'buche', label: L('Buche im Schatten', 'Beech in shade'), values: { mode: 'arten', art: 'buche', licht: 30, boden: 80 } },
    { id: 'kurve', label: L('Kurve mit fünf Zählungen', 'Curve with five counts'), values: { mode: 'kurve', t: 100, p: 4, m: '5.20.60.100.200' } },
    { id: 'selten', label: L('Seltener Sturm', 'Rare storm'), values: { mode: 'stoer', stoerung: 'sturm', h: 2, t: 50 } },
    { id: 'feuer', label: L('Häufiges Feuer', 'Frequent fire'), values: { mode: 'stoer', stoerung: 'feuer', h: 15, t: 50 } },
    { id: 'brache', label: L('Wiese ohne Mahd', 'Meadow without mowing'), values: { mode: 'pflege', mahd: 0, ziel: 'blumen', j: 30 } },
    { id: 'wiese', label: L('Wiese einmal mähen', 'Mow meadow once'), values: { mode: 'pflege', mahd: 1, ziel: 'blumen', j: 30 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    // Fortschritt der Zeitleiste (Wurzel-Teilung) und Wachstum der gewählten Art
    let running = false;
    let u = 0;
    let grown = 0;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode !== 'ueben',
      update(changed, source, info) {
        if (info.entered || changed.has('start') || (changed.has('t') && source !== 'program')) running = false;
        if (info.entered || changed.has('art') || changed.has('licht') || changed.has('boden')) grown = 0;
      },
      tick(dt) {
        grown = Math.min(1, grown + dt / 1.6);
        if (!running || p.mode !== 'zeit') return;
        u = Math.min(1, u + dt / 24);
        const t = Math.round(u * u * T_MAX);
        if (t !== p.t) ctx.set({ t });
        if (u >= 1) running = false;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('start-')) ctx.set({ start: k as Start });
        else if (id.startsWith('art-')) ctx.set({ art: k as Plant });
        else if (id.startsWith('mahd-')) ctx.set({ mahd: Number(k) });
        else if (id.startsWith('ziel-')) ctx.set({ ziel: k as Goal });
      },
      action(id) {
        if (id === 'lauf') {
          running = !running;
          if (running) u = p.t >= T_MAX ? 0 : Math.sqrt(p.t / T_MAX);
        } else if (id === 'zaehlen') ctx.set({ m: addTime(p.m, p.t) });
        else if (id === 'leer') ctx.set({ m: '' });
      },
      reset() {
        grown = 0;
      },
      readouts(mode) {
        const zeit = mode === 'zeit';
        const start = p.start as Start;
        ctx.readout('stadium', zeit ? STAGE_NAMES[stageAt(start, p.t)][ctx.lang] : null);
        ctx.readout('licht', zeit ? `${lightAtGround(start, p.t)} %` : null);
        ctx.readout('arten', mode === 'kurve' ? String(foundSpecies(p.t, p.p).length) : null);
        ctx.readout(
          'wuchs',
          mode === 'arten' ? (verdict(p.art as Plant, p.licht, p.boden) === 'ok' ? L('wächst an', 'takes hold')[ctx.lang] : L('geht ein', 'dies')[ctx.lang]) : null,
        );
      },
      draw(v, r, mode) {
        if (mode === 'zeit') drawTime(v, r, p.start as Start, p.t, (t) => ((running = false), ctx.set({ t })));
        else if (mode === 'arten') drawSpecies(v, r, p.art as Plant, p.licht, p.boden, v.still ? 1 : grown);
        else if (mode === 'kurve') drawCount(v, r, p.t, p.p, p.m, p.mod, (t) => ctx.set({ t }));
        else if (mode === 'stoer') drawStorm(v, r, p.stoerung as Disturbance, p.h, p.t);
        else drawCare(v, r, p.mahd, p.ziel as Goal, p.j, (j) => ctx.set({ j }));
      },
    });
  },
});
