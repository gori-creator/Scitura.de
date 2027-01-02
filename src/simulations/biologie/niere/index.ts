import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { cooling, ENDS, HOURS, left, PRIMARY, SUBS, tipOk, urea, urine, withTip } from './model';
import { drawBalance, drawDialysis, drawFilter, drawNephron, drawSkin, drawTaskPic } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['nierenmodell', 'urinprobe', 'wasserglas', 'dialysegeraet', 'haut-schweiss', 'erythrozyt-rund', 'zuckerwuerfel', 'salz'];
const num = <K extends string>(key: K, de: string, en: string, min: number, max: number, step: number, def: number) => ({ key, type: 'number' as const, label: L(de, en), min, max, step, default: def, control: false });

/**
 * Niere und Haut: Filterwand, Nierenkanälchen, Wasserbilanz, Dialyse, Hautschnitt.
 * Blutzucker selbst: `blutzucker`; Bestandteile des Bluts: `blut`; Wasser und Salz an Membranen: `osmose`.
 */
export default defineSimulation({
  id: 'niere',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'filter', label: L('Filtern', 'Filtering') },
        { value: 'nephron', label: L('Zurückholen', 'Taking back') },
        { value: 'bilanz', label: L('Trinken und Schwitzen', 'Drinking and sweating') },
        { value: 'dialyse', label: L('Dialyse', 'Dialysis') },
        { value: 'haut', label: L('Haut', 'Skin') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'filter',
    },
    num('teil', 'Teil der Niere', 'Part of the kidney', -1, 4, 1, -1),
    num('s', 'Stoff', 'Substance', -1, 5, 1, 0),
    { key: 'tipp', type: 'text', label: L('Tipps', 'Guesses'), default: '------', maxLength: 6, control: false },
    num('ort', 'Weg im Kanälchen', 'Way in the tubule', 0, 100, 1, 0),
    num('g', 'Blutzucker', 'Blood sugar', 80, 350, 10, 100),
    num('tr', 'Trinken', 'Drinking', 0.5, 4, 0.25, 1.5),
    num('sw', 'Schwitzen', 'Sweating', 0, 2, 0.25, 0),
    num('t', 'Zeit', 'Time', 0, HOURS, 0.1, 0),
    { key: 'frisch', type: 'boolean', label: L('Frische Spülflüssigkeit', 'Fresh fluid'), default: true, control: false },
    { key: 'an', type: 'boolean', label: L('Dialyse läuft', 'Dialysis running'), default: false, control: false },
    num('haut', 'Teil der Haut', 'Part of the skin', -1, 6, 1, -1),
    num('ta', 'Lufttemperatur', 'Air temperature', 5, 40, 1, 22),
    num('luft', 'Luftfeuchte', 'Humidity', 20, 100, 5, 40),
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'abschnitt', label: L('Nächster Abschnitt', 'Next section'), primary: true, visibleIf: is('nephron') },
    { id: 'lauf', label: L('Dialyse starten', 'Start dialysis'), primary: true, visibleIf: is('dialyse') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('filter', 'nephron', 'bilanz', 'dialyse', 'haut') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'filter'
      ? L('Wähle einen Stoff und tippe, ob er durchpasst. Die Nummern erklären die Niere.', 'Choose a substance and guess whether it fits through. The numbers explain the kidney.')
      : v.mode === 'nephron'
        ? L('Zieh den blauen Tropfen durch das Kanälchen. Erhöhe dann den Blutzucker.', 'Drag the blue drop through the tubule. Then raise the blood sugar.')
        : v.mode === 'bilanz'
          ? L('Ändere Trinken und Schwitzen und beobachte den Harn.', 'Change drinking and sweating and watch the urine.')
          : v.mode === 'dialyse'
            ? L('Starte die Dialyse oder zieh am Punkt. Vergleiche mit und ohne frische Flüssigkeit.', 'Start the dialysis or drag the point. Compare with and without fresh fluid.')
            : v.mode === 'haut'
              ? L('Tippe die Nummern an. Mach es dann heiß, kalt oder feucht.', 'Tap the numbers. Then make it hot, cold or humid.')
              : QUIZ_HINT,
  readouts: [
    { key: 'tipps', label: L('Richtige Tipps', 'Correct guesses'), spoiler: true },
    { key: 'wasser', label: L('Wasser im Kanälchen', 'Water in the tubule'), spoiler: true },
    { key: 'harn', label: L('Harn am Tag', 'Urine per day'), spoiler: true },
    { key: 'harnstoff', label: L('Harnstoff im Blut', 'Urea in the blood'), spoiler: true },
    { key: 'kuehlung', label: L('Kühlung', 'Cooling'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Filterwand', 'Filter wall'), values: { mode: 'filter', teil: -1, s: 0, tipp: '------' } },
    { id: 'harn', label: L('Fertiger Harn', 'Finished urine'), values: { mode: 'nephron', ort: 100, g: 100 } },
    { id: 'zucker', label: L('Zucker im Harn', 'Sugar in the urine'), values: { mode: 'nephron', ort: 100, g: 300 } },
    { id: 'durst', label: L('Heißer Tag, wenig getrunken', 'Hot day, little to drink'), values: { mode: 'bilanz', tr: 1.5, sw: 1 } },
    { id: 'viel', label: L('Viel getrunken', 'Much to drink'), values: { mode: 'bilanz', tr: 3.5, sw: 0 } },
    { id: 'dial', label: L('Dialyse nach 4 h', 'Dialysis after 4 h'), values: { mode: 'dialyse', t: 4, frisch: true } },
    { id: 'stau', label: L('Ohne Wechsel', 'Not replaced'), values: { mode: 'dialyse', t: 4, frisch: false } },
    { id: 'kalt', label: L('Kälte', 'Cold'), values: { mode: 'haut', ta: 8, luft: 60, haut: -1 } },
    { id: 'heiss', label: L('Heiß und trocken', 'Hot and dry'), values: { mode: 'haut', ta: 38, luft: 30, haut: -1 } },
    { id: 'schwuel', label: L('Heiß und feucht', 'Hot and humid'), values: { mode: 'haut', ta: 38, luft: 95, haut: -1 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    /** genaue Zeit der laufenden Dialyse; der Parameter hat nur eine Nachkommastelle */
    let clock = 0;
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f),
      moving: (mode) => mode !== 'bilanz',
      tick(dt) {
        if (p.mode !== 'dialyse' || !p.an) return;
        clock = Math.max(clock, p.t) + dt * 0.7;
        const t = Math.min(HOURS, Math.round(clock * 10) / 10);
        if (t !== p.t) ctx.set({ t });
        if (t >= HOURS) ctx.set({ an: false });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        const i = Number(k);
        if (id.startsWith('teil-')) ctx.set({ teil: p.teil === i ? -1 : i });
        else if (id.startsWith('stoff-')) ctx.set({ s: i, teil: -1 });
        else if (id.startsWith('tipp-') && p.s >= 0) ctx.set({ tipp: withTip(p.tipp, p.s, k === 'j' ? 'j' : 'n'), teil: -1 });
        else if (id.startsWith('frisch-')) {
          clock = 0;
          ctx.set({ frisch: i === 1 });
        } else if (id.startsWith('haut-')) ctx.set({ haut: p.haut === i ? -1 : i });
      },
      readouts(mode) {
        ctx.readout('tipps', mode === 'filter' ? `${SUBS.filter((_, i) => tipOk(p.tipp, i) === true).length}/${SUBS.length}` : null);
        ctx.readout('wasser', mode === 'nephron' ? `${ctx.fmt.num(PRIMARY * left('wasser', p.ort), 1)} L` : null);
        ctx.readout('harn', mode === 'bilanz' ? `${ctx.fmt.num(urine(p.tr, p.sw), 2)} L` : null);
        ctx.readout('harnstoff', mode === 'dialyse' ? `${ctx.fmt.num(100 * urea(p.t, p.frisch), 0)} %` : null);
        ctx.readout('kuehlung', mode === 'haut' ? `${ctx.fmt.num(Math.round(cooling(p.ta, p.luft) / 10) * 10, 0)} W` : null);
      },
      action(id) {
        if (id === 'abschnitt') ctx.set({ ort: p.ort >= 100 ? 0 : (ENDS.find((e) => e > p.ort) ?? 100) });
        else if (id === 'lauf') {
          clock = 0;
          // ohne Animation (ruhige Darstellung) gleich zum Ende
          if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) ctx.set({ t: HOURS, an: false });
          else ctx.set({ t: p.t >= HOURS ? 0 : p.t, an: true });
        } else if (id === 'zurueck') {
          clock = 0;
          ctx.set(p.mode === 'filter' ? { teil: -1, s: 0, tipp: '------' } : p.mode === 'nephron' ? { ort: 0, g: 100 } : p.mode === 'bilanz' ? { tr: 1.5, sw: 0 } : p.mode === 'dialyse' ? { t: 0, an: false, frisch: true } : { haut: -1, ta: 22, luft: 40 });
        }
      },
      draw(v, r, mode) {
        const put = (x: Record<string, number | string | boolean>) => ctx.set(x);
        if (mode === 'filter') drawFilter(v, r, p.teil, p.s, p.tipp);
        else if (mode === 'nephron') drawNephron(v, r, p.ort, p.g, put);
        else if (mode === 'bilanz') drawBalance(v, r, p.tr, p.sw, put);
        else if (mode === 'dialyse') drawDialysis(v, r, p.t, p.frisch, put);
        else drawSkin(v, r, p.haut, p.ta, p.luft, put);
      },
    });
  },
});
