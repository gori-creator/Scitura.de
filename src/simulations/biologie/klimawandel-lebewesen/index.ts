import { defineSimulation } from '../../../sim-core';
import { bioStage, L, photoRow, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { areaLeft, CHICKS, fed, generations, heatWeeks, LEVELS, lowerEdge, PEAKS, SHIFT_MAX, WEEKS, year, type LevelKey } from './model';
import { date, LEVEL_NAMES } from './names';
import { drawBeetles, drawBloom, drawMountain, drawReef, drawSpecies, drawTiming } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const MOVING = ['zeit', 'riff'];
const PHOTOS = ['trauerschnaeper', 'raupe', 'apfelbluete', 'alpenschneehuhn', 'korallen-gesund', 'korallen-gebleicht', 'borkenkaefer', 'fichten-tot', 'honigbiene'];

/**
 * Lebewesen im Klimawandel: Futter zur rechten Zeit, Apfelblüte und Frost, Lebensraum am Berg,
 * Korallenbleiche, Borkenkäfer, Arten mit schrumpfendem Gebiet, Aufgaben.
 * Ursachen der Erwärmung: Physik `treibhauseffekt`; Naturschutz: `biodiversitaet`.
 */
export default defineSimulation({
  id: 'klimawandel-lebewesen',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => MOVING.includes(String(v.mode)),
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zeit', label: L('Futter zur rechten Zeit', 'Food at the right time') },
        { value: 'bluete', label: L('Apfelblüte und Frost', 'Apple blossom and frost') },
        { value: 'berg', label: L('Immer höher am Berg', 'Ever higher up the mountain') },
        { value: 'riff', label: L('Korallenbleiche', 'Coral bleaching') },
        { value: 'kaefer', label: L('Borkenkäfer', 'Bark beetles') },
        { value: 'arten', label: L('Wie viele Arten trifft es?', 'How many species are affected?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zeit',
    },
    { key: 'raupen', type: 'number', label: L('Raupen früher als 1985 (Tage)', 'Caterpillars earlier than 1985 (days)'), min: 0, max: SHIFT_MAX, step: 1, default: 16, visibleIf: is('zeit') },
    { key: 'vogel', type: 'number', label: L('Küken früher als 1985 (Tage)', 'Chicks earlier than 1985 (days)'), min: 0, max: SHIFT_MAX, step: 1, default: 0, visibleIf: is('zeit') },
    { key: 'plus', type: 'number', label: L('Erwärmung', 'Warming'), unit: '°C', min: 0, max: 4, step: 0.5, default: 1.5, visibleIf: is('bluete', 'kaefer') },
    { key: 'jahr', type: 'number', label: L('Wetterjahr Nr.', 'Weather year no.'), min: 1, max: 100, step: 1, default: 1, visibleIf: is('bluete') },
    { key: 'sommer', type: 'number', label: L('Erwärmung der Sommer', 'Warming of summers'), unit: '°C', min: 0, max: 5, step: 0.1, default: 2, visibleIf: is('berg') },
    { key: 'gipfel', type: 'choice', label: L('Gipfelhöhe', 'Height of the summit'), options: PEAKS.map((k) => ({ value: String(k), label: L(`${k} m`, `${k} m`) })), default: '3000', visibleIf: is('berg') },
    { key: 'hitze', type: 'number', label: L('Wasser zu warm um', 'Water too warm by'), unit: '°C', min: 0, max: 3, step: 0.1, default: 1.5, visibleIf: is('riff') },
    { key: 'wochen', type: 'number', label: L('Dauer (Wochen)', 'Duration (weeks)'), min: 0, max: WEEKS, step: 1, default: 3, visibleIf: is('riff') },
    { key: 'kuehl', type: 'boolean', label: L('Danach kühlt das Wasser ab', 'Then the water cools'), default: false, visibleIf: is('riff') },
    { key: 'trocken', type: 'boolean', label: L('Sommer ist trocken', 'Summer is dry'), default: true, visibleIf: is('kaefer') },
    { key: 'mix', type: 'boolean', label: L('Mischwald statt Fichtenwald', 'Mixed forest instead of spruce forest'), default: false, visibleIf: is('kaefer') },
    { key: 'stufe', type: 'choice', label: L('Erwärmung', 'Warming'), options: LEVELS.map((k) => ({ value: k, label: LEVEL_NAMES[k] })), default: '1.5', visibleIf: is('arten') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'naechstes', label: L('Nächstes Wetterjahr', 'Next weather year'), primary: true, visibleIf: is('bluete') },
    { id: 'woche', label: L('Eine Woche weiter', 'One week on'), primary: true, visibleIf: is('riff') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'zeit'
      ? L('Ziehe die beiden Kurven im Diagramm.', 'Drag the two curves in the chart.')
      : v.mode === 'bluete'
        ? L('Ändere die Erwärmung und probiere mehrere Wetterjahre.', 'Change the warming and try several weather years.')
        : v.mode === 'berg'
          ? L('Ziehe die Grenze am Berg nach oben und wechsle den Gipfel.', 'Drag the limit up the mountain and switch the summit.')
          : v.mode === 'riff'
            ? L('Ziehe im Diagramm durch die Wochen und ändere die Hitze.', 'Drag through the weeks in the chart and change the heat.')
            : v.mode === 'kaefer'
              ? L('Ändere Wärme und Trockenheit und zähle die Generationen.', 'Change warmth and drought and count the generations.')
              : v.mode === 'arten'
                ? L('Vergleiche die drei Erwärmungen.', 'Compare the three levels of warming.')
                : QUIZ_HINT,
  readouts: [
    { key: 'satt', label: L('Küken satt', 'Chicks fed'), spoiler: true },
    { key: 'blueht', label: L('Blüte ab', 'In bloom from'), spoiler: true },
    { key: 'grenze', label: L('Kühl genug ab', 'Cool enough above'), spoiler: true },
    { key: 'flaeche', label: L('Fläche', 'Area'), spoiler: true },
    { key: 'grad', label: L('Gradwochen', 'Degree weeks'), spoiler: true },
    { key: 'gen', label: L('Generationen', 'Generations'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'frueher', label: L('1985: Alles passt', '1985: everything fits'), values: { mode: 'zeit', raupen: 0, vogel: 0 } },
    { id: 'studie', label: L('Messung in den Niederlanden', 'Measured in the Netherlands'), values: { mode: 'zeit', raupen: 16, vogel: 10 } },
    { id: 'spaet', label: L('Vögel bleiben beim alten Termin', 'Birds keep the old date'), values: { mode: 'zeit', raupen: 16, vogel: 0 } },
    { id: 'bluete', label: L('Blüte mit 1,5 °C mehr', 'Bloom with 1.5 °C more'), values: { mode: 'bluete', plus: 1.5, jahr: 1 } },
    { id: 'niedrig', label: L('Niedriger Berg', 'Low mountain'), values: { mode: 'berg', gipfel: '2500', sommer: 3 } },
    { id: 'hoch', label: L('Hoher Berg', 'High mountain'), values: { mode: 'berg', gipfel: '3500', sommer: 3 } },
    { id: 'bleiche', label: L('Riff bleicht', 'Reef bleaches'), values: { mode: 'riff', hitze: 1, wochen: 5, kuehl: false } },
    { id: 'tod', label: L('Lange Hitzewelle', 'Long heatwave'), values: { mode: 'riff', hitze: 2, wochen: 8, kuehl: false } },
    { id: 'duerre', label: L('Heißer, trockener Sommer', 'Hot, dry summer'), values: { mode: 'kaefer', plus: 3, trocken: true, mix: false } },
    { id: 'mischwald', label: L('Mischwald im heißen Sommer', 'Mixed forest in a hot summer'), values: { mode: 'kaefer', plus: 3, trocken: true, mix: true } },
    { id: 'nass', label: L('Warm, aber feucht', 'Warm but moist'), values: { mode: 'kaefer', plus: 3, trocken: false, mix: false } },
    { id: 'zwei', label: L('1,5 oder 3,2 °C?', '1.5 or 3.2 °C?'), values: { mode: 'arten', stufe: '3.2' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => photoRow(v, r, f.pics),
      moving: (mode) => MOVING.includes(mode),
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('gipfel-')) ctx.set({ gipfel: k as '3000' });
        else if (id.startsWith('stufe-')) ctx.set({ stufe: k as LevelKey });
      },
      readouts(mode) {
        ctx.readout('satt', mode === 'zeit' ? `${fed(p.raupen, p.vogel)} / ${CHICKS}` : null);
        ctx.readout('blueht', mode === 'bluete' ? date(year(p.jahr, p.plus).bloom, ctx.lang === 'en' ? 'en' : 'de') : null);
        ctx.readout('grenze', mode === 'berg' ? `${num(Math.round(lowerEdge(p.sommer) / 10) * 10)} m` : null);
        ctx.readout('flaeche', mode === 'berg' ? `${num(Math.round(100 * areaLeft(Number(p.gipfel), p.sommer)))} %` : null);
        ctx.readout('grad', mode === 'riff' ? num(heatWeeks(p.hitze, p.wochen), 1) : null);
        ctx.readout('gen', mode === 'kaefer' ? num(generations(p.plus)) : null);
      },
      action(id) {
        if (id === 'naechstes') ctx.set({ jahr: (p.jahr % 100) + 1 });
        else if (id === 'woche') ctx.set({ wochen: p.wochen >= WEEKS ? 0 : p.wochen + 1 });
      },
      draw(v, r, mode) {
        if (mode === 'zeit') drawTiming(v, r, p.raupen, p.vogel, (k, x) => ctx.set(k === 'food' ? { raupen: x } : { vogel: x }));
        else if (mode === 'bluete') drawBloom(v, r, p.plus, p.jahr);
        else if (mode === 'berg') drawMountain(v, r, p.sommer, Number(p.gipfel), (sommer) => ctx.set({ sommer }));
        else if (mode === 'riff') drawReef(v, r, p.hitze, p.wochen, p.kuehl, (wochen) => ctx.set({ wochen }));
        else if (mode === 'kaefer') drawBeetles(v, r, p.plus, p.trocken, p.mix);
        else drawSpecies(v, r, p.stufe as LevelKey);
      },
    });
  },
});
