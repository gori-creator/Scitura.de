import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { adults, capacity, cover, encode, FACTORS, fishery, fullDay, grow, SPECIES, YEARS, type Factor } from './model';
import { FACTOR_NAMES } from './names';
import { drawDuckweed, drawFactors, drawFishing, drawOffspring, drawRates, drawReindeer, drawTaskPic } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['wasserlinsen', 'kabeljau', 'rentier', 'pantoffeltierchen', 'kaninchen', 'feldmaus', 'elefant'];

/**
 * Populationen wachsen: Verdopplung, Geburten und Todesfälle, Dichte, Nachkommen und Pflege,
 * Fischen, Rentiere auf einer Insel, Aufgaben. Räuber und Beute: `raeuber-beute`;
 * die Funktionen selbst: Mathematik `wachstumsmodelle`.
 */
export default defineSimulation({
  id: 'populationswachstum',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teich', label: L('Der Teich wird grün', 'The pond turns green') },
        { value: 'raten', label: L('Geburten und Todesfälle', 'Births and deaths') },
        { value: 'faktor', label: L('Was trifft wen?', 'What hits whom?') },
        { value: 'strat', label: L('Viele oder wenige Junge', 'Many or few young') },
        { value: 'fang', label: L('Fischen', 'Fishing') },
        { value: 'insel', label: L('Rentiere auf der Insel', 'Reindeer on the island') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'teich',
    },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), min: 0, max: 40, step: 0.5, default: 0, control: false },
    { key: 'd', type: 'number', label: L('Verdopplungszeit in Tagen', 'Doubling time in days'), min: 1, max: 4, step: 1, default: 2, visibleIf: is('teich') },
    { key: 'tipp', type: 'number', label: L('Tipp: halb voll am Tag', 'Guess: half full on day'), min: 0, max: 40, step: 1, default: 10, visibleIf: is('teich') },
    { key: 'n', type: 'number', label: L('Kaninchen', 'Rabbits'), min: 1, max: 1000, step: 1, default: 100, visibleIf: is('raten') },
    { key: 'b0', type: 'number', label: L('Geburten bei viel Platz', 'Births with plenty of space'), min: 0.3, max: 0.9, step: 0.05, default: 0.6, control: false },
    { key: 'd0', type: 'number', label: L('Todesfälle bei viel Platz', 'Deaths with plenty of space'), min: 0, max: 0.4, step: 0.05, default: 0.1, control: false },
    { key: 'fk', type: 'choice', label: L('Faktor', 'Factor'), options: FACTORS.map((f) => ({ value: f, label: FACTOR_NAMES[f] })), default: 'kaelte', control: false },
    { key: 'los', type: 'boolean', label: L('Faktor wirkt', 'factor acts'), default: false, control: false },
    { key: 'sag', type: 'text', label: L('Zuordnung', 'sorting'), default: '', maxLength: 5, control: false },
    { key: 'j', type: 'number', label: L('Zahl der Jungen', 'Number of young'), min: 1, max: 60, step: 1, default: 30, visibleIf: is('strat') },
    { key: 'pfl', type: 'number', label: L('Pflege', 'Care'), min: 0, max: 10, step: 1, default: 2, visibleIf: is('strat') },
    { key: 'q', type: 'number', label: L('Fang im Jahr', 'Catch per year'), unit: 't', min: 0, max: 175, step: 5, default: 50, visibleIf: is('fang') },
    { key: 'log', type: 'text', label: L('bisherige Fänge', 'catches so far'), default: '', maxLength: YEARS, control: false },
    { key: 'blick', type: 'choice', label: L('Diagramm', 'Chart'), options: [{ value: 'verlauf', label: L('Verlauf', 'Over time') }, { value: 'zuwachs', label: L('Zuwachs', 'Growth') }], default: 'verlauf', control: false },
    { key: 'jahr', type: 'number', label: L('Jahr', 'Year'), min: 1944, max: 1966, step: 1, default: 1944, control: false },
    { key: 'tr', type: 'number', label: L('Tipp für 1966', 'Guess for 1966'), min: 0, max: 12000, step: 100, default: 9000, control: false },
    { key: 'auf', type: 'boolean', label: L('aufgedeckt', 'revealed'), default: false, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'tag', label: L('Ein paar Tage weiter', 'A few days on'), primary: true, visibleIf: is('teich') },
    { id: 'jahr1', label: L('Ein Jahr weiter', 'One year on'), primary: true, visibleIf: is('raten') },
    { id: 'jahr10', label: L('Zehn Jahre weiter', 'Ten years on'), visibleIf: is('raten') },
    { id: 'fisch1', label: L('Ein Jahr fischen', 'Fish for one year'), primary: true, visibleIf: is('fang') },
    { id: 'fisch5', label: L('Fünf Jahre fischen', 'Fish for five years'), visibleIf: is('fang') },
    { id: 'auf', label: L('1966 aufdecken', 'Reveal 1966'), primary: true, visibleIf: is('insel') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('teich', 'raten', 'faktor', 'fang', 'insel') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'teich'
      ? L('Ziehe die Fahne auf deinen Tipp. Lass dann die Tage laufen.', 'Drag the flag to your guess. Then let the days pass.')
      : v.mode === 'raten'
        ? L('Ziehe den Punkt unter den Geraden oder lass Jahre vergehen.', 'Drag the dot below the lines or let years pass.')
        : v.mode === 'faktor'
          ? L('Wähle einen Faktor und vergleiche den Anteil der Verluste.', 'Choose a factor and compare the share of losses.')
          : v.mode === 'strat'
            ? L('Ändere Zahl und Pflege der Jungen. Wie viele werden erwachsen?', 'Change number and care of the young. How many reach adulthood?')
            : v.mode === 'fang'
              ? L('Lege den Fang fest und fische Jahr für Jahr.', 'Set the catch and fish year by year.')
              : v.mode === 'insel'
                ? L('Schiebe das Jahr bis 1963, gib einen Tipp ab und decke auf.', 'Move the year to 1963, make a guess and reveal.')
                : QUIZ_HINT,
  readouts: [
    { key: 'flaeche', label: L('Bedeckt', 'Covered'), spoiler: true },
    { key: 'kap', label: L('Kapazität', 'Capacity'), spoiler: true },
    { key: 'erw', label: L('werden erwachsen', 'reach adulthood'), spoiler: true },
    { key: 'summe', label: L('Gefangen', 'Caught') },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'teich', label: L('Teich am Tag 16', 'Pond on day 16'), values: { mode: 'teich', d: 2, t: 16, tipp: 10 } },
    { id: 'voll', label: L('Teich ganz voll', 'Pond completely full'), values: { mode: 'teich', d: 2, t: 20, tipp: 18 } },
    { id: 'wenig', label: L('Wenige Kaninchen', 'Few rabbits'), values: { mode: 'raten', n: 50, b0: 0.6, d0: 0.1 } },
    { id: 'viel', label: L('Zu viele Kaninchen', 'Too many rabbits'), values: { mode: 'raten', n: 900, b0: 0.6, d0: 0.1 } },
    { id: 'seuche', label: L('Seuche', 'Epidemic'), values: { mode: 'faktor', fk: 'seuche', los: true, sag: '' } },
    { id: 'maus', label: L('Feldmaus', 'Common vole'), values: { mode: 'strat', j: SPECIES.maus.young, pfl: SPECIES.maus.care } },
    { id: 'elefant', label: L('Elefant', 'Elephant'), values: { mode: 'strat', j: SPECIES.elefant.young, pfl: SPECIES.elefant.care } },
    { id: 'zuviel', label: L('Zu viel gefischt', 'Overfished'), values: { mode: 'fang', q: 150, log: 'u'.repeat(10), blick: 'verlauf' } },
    { id: 'halb', label: L('Zuwachs und Fang', 'Growth and catch'), values: { mode: 'fang', q: 100, log: '', blick: 'zuwachs' } },
    { id: 'insel', label: L('Rentiere bis 1963', 'Reindeer up to 1963'), values: { mode: 'insel', jahr: 1963, tr: 9000, auf: false } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f.pics),
      moving: (mode) => mode === 'teich' || mode === 'fang' || mode === 'insel' || (mode === 'faktor' && p.los),
      update(changed, source) {
        if (source !== 'input') return;
        if (changed.has('d')) ctx.set({ t: 0, tipp: Math.min(p.tipp, fullDay(p.d)) });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('fk-')) ctx.set({ fk: k as Factor, los: true });
        else if (id.startsWith('zu-')) {
          const i = FACTORS.indexOf(p.fk as Factor);
          const a = FACTORS.map((_, j) => p.sag[j] ?? '-');
          a[i] = k;
          ctx.set({ sag: a.join('').replace(/-+$/, '') });
        } else if (id.startsWith('art-')) {
          const s = SPECIES[k as keyof typeof SPECIES];
          ctx.set({ j: s.young, pfl: s.care });
        } else if (id.startsWith('blick-')) ctx.set({ blick: k === 'zuwachs' ? 'zuwachs' : 'verlauf' });
      },
      readouts(mode) {
        const c = cover(Math.min(p.t, fullDay(p.d)), p.d) * 100;
        ctx.readout('flaeche', mode === 'teich' ? `${num(c, c < 10 ? 1 : 0)} %` : null);
        ctx.readout('kap', mode === 'raten' ? num(capacity(p.b0, p.d0)) : null);
        ctx.readout('erw', mode === 'strat' ? num(adults(p.j, p.pfl), 1) : null);
        ctx.readout('summe', mode === 'fang' ? `${num(fishery(p.log).caught.reduce((a, b) => a + b, 0))} t` : null);
      },
      action(id) {
        if (id === 'tag') ctx.set({ t: Math.min(fullDay(p.d), p.t + p.d) });
        else if (id === 'jahr1') ctx.set({ n: Math.max(1, Math.round(grow(p.n, p.b0, p.d0, 1))) });
        else if (id === 'jahr10') ctx.set({ n: Math.max(1, Math.round(grow(p.n, p.b0, p.d0, 10))) });
        else if (id === 'fisch1' || id === 'fisch5') {
          let log = p.log;
          for (let i = 0; i < (id === 'fisch5' ? 5 : 1); i++) if (log.length < YEARS && fishery(log).stock.at(-1)! > 0) log += encode(p.q);
          ctx.set({ log });
        } else if (id === 'auf') ctx.set({ auf: true, jahr: 1966 });
        else if (id === 'zurueck') ctx.set(p.mode === 'teich' ? { t: 0 } : p.mode === 'raten' ? { n: 100, b0: 0.6, d0: 0.1 } : p.mode === 'faktor' ? { los: false, sag: '' } : p.mode === 'fang' ? { log: '' } : { jahr: 1944, auf: false });
      },
      draw(v, r, mode) {
        const set = (x: Record<string, number | string | boolean>) => ctx.set(x);
        if (mode === 'teich') drawDuckweed(v, r, p.t, p.d, p.tipp, set);
        else if (mode === 'raten') drawRates(v, r, p.n, p.b0, p.d0, set);
        else if (mode === 'faktor') drawFactors(v, r, p.fk as Factor, p.los, p.sag);
        else if (mode === 'strat') drawOffspring(v, r, p.pfl, p.j, set);
        else if (mode === 'fang') drawFishing(v, r, p.q, p.log, p.blick, set);
        else drawReindeer(v, r, p.jahr, p.tr, p.auf, set);
      },
    });
  },
});
