import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { AIR, choices, CROPS, day, nitrate, rotation, SOURCES, total, TRIP, trip, WEEKS, year } from './model';
import { drawFields, drawPots, drawSoilLife, drawTaskPic, drawTrip, drawWorld } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['algenbluete', 'auto', 'blitzeinschlag', 'duengersack', 'guellewagen', 'klee', 'komposthaufen', 'kuh', 'maispflanze', 'meer', 'weizenaehren', 'wurzelknoellchen'];

/**
 * Stickstoffkreislauf: Reise eines Atoms, Bodenbakterien, Knöllchen im Topfversuch,
 * Bilanz eines Felds, weltweite Zufuhr. Minimumgesetz und Ionenaustausch: Chemie `boden`;
 * Ammoniak herstellen: Chemie `nachhaltigkeit`; Zersetzer: `nahrungsnetz`.
 */
export default defineSimulation({
  id: 'stickstoffkreislauf',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reise', label: L('Reise eines Stickstoffatoms', 'Journey of a nitrogen atom') },
        { value: 'bakt', label: L('Bodenbakterien', 'Soil bacteria') },
        { value: 'klee', label: L('Klee und Gras', 'Clover and grass') },
        { value: 'acker', label: L('Acker über Jahre', 'Field over years') },
        { value: 'welt', label: L('Die ganze Erde', 'The whole Earth') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reise',
    },
    { key: 'spur', type: 'text', label: L('Spur', 'Trail'), default: '', maxLength: TRIP, control: false },
    { key: 'luft', type: 'number', label: L('Sauerstoff im Boden', 'Oxygen in the soil'), unit: '%', min: 0, max: AIR, step: 1, default: 18, control: false },
    { key: 'nh', type: 'number', label: L('Ammonium', 'Ammonium'), min: 0, max: 100, step: 0.1, default: 60, control: false },
    { key: 'no', type: 'number', label: L('Nitrat', 'Nitrate'), min: 0, max: 100, step: 0.1, default: 20, control: false },
    { key: 'gas', type: 'number', label: L('Gas', 'Gas'), min: 0, max: 200, step: 0.1, default: 0, control: false },
    { key: 't', type: 'number', label: L('Wochen', 'Weeks'), min: 0, max: WEEKS, step: 1, default: 0, control: false },
    { key: 'topf', type: 'number', label: L('Topf', 'Pot'), min: 0, max: 7, step: 1, default: 1, control: false },
    { key: 'tipp', type: 'text', label: L('Vorhersage', 'Prediction'), default: '', maxLength: 8, control: false },
    { key: 'f', type: 'text', label: L('Fruchtfolge', 'Crop rotation'), default: 'wwmw', maxLength: 4, control: false },
    { key: 'd', type: 'number', label: L('Dünger', 'Fertiliser'), unit: 'kg', min: 0, max: 250, step: 10, default: 180, control: false },
    { key: 'zw', type: 'boolean', label: L('Zwischenfrucht', 'Cover crop'), default: false, control: false },
    { key: 'regen', type: 'number', label: L('Sickerwasser', 'Seepage'), unit: 'mm', min: 100, max: 400, step: 50, default: 250, control: false },
    { key: 'an', type: 'text', label: L('Quellen', 'Sources'), default: '', maxLength: 5, control: false },
    { key: 'proz', type: 'number', label: L('Tipp', 'Guess'), unit: '%', min: 0, max: 100, step: 5, default: 20, control: false },
    { key: 'auf', type: 'boolean', label: L('aufgedeckt', 'revealed'), default: false, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'wuerfel', label: L('Weg würfeln', 'Random way'), primary: true, visibleIf: is('reise') },
    { id: 'tag', label: L('Ein Tag weiter', 'One day on'), primary: true, visibleIf: is('bakt') },
    { id: 'woche', label: L('Eine Woche weiter', 'One week on'), visibleIf: is('bakt') },
    { id: 'wachsen', label: L('Zwei Wochen wachsen lassen', 'Grow for two weeks'), primary: true, visibleIf: is('klee') },
    { id: 'auf', label: L('Aufdecken', 'Reveal'), primary: true, visibleIf: is('welt') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('reise', 'bakt', 'klee', 'acker', 'welt') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'reise'
      ? L('Wähle, was mit dem Atom als Nächstes geschieht.', 'Choose what happens to the atom next.')
      : v.mode === 'bakt'
        ? L('Ändere den Sauerstoff und lass Tage vergehen.', 'Change the oxygen and let days pass.')
        : v.mode === 'klee'
          ? L('Tippe die Töpfe an, die klein bleiben, dann lass sie wachsen.', 'Tap the pots that will stay small, then let them grow.')
          : v.mode === 'acker'
            ? L('Tippe ein Feld an, um die Frucht zu wechseln. Ziel: gute Ernte, unter 50 mg Nitrat.', 'Tap a field to change the crop. Goal: good harvest, below 50 mg of nitrate.')
            : v.mode === 'welt'
              ? L('Gib einen Tipp ab, decke auf und schalte Quellen ab.', 'Make a guess, reveal and switch sources off.')
              : QUIZ_HINT,
  readouts: [
    { key: 'wege', label: L('Schritte', 'Steps') },
    { key: 'verlust', label: L('als Gas verloren', 'lost as gas'), spoiler: true },
    { key: 'nitrat', label: L('Nitrat im Sickerwasser', 'Nitrate in the seepage'), spoiler: true },
    { key: 'summe', label: L('Gebunden im Jahr', 'Fixed per year'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'klein', label: L('Kleiner Kreislauf', 'Small cycle'), values: { mode: 'reise', spur: 'aceikc' } },
    { id: 'see', label: L('Bis in den See', 'Into the lake'), values: { mode: 'reise', spur: 'acgm' } },
    { id: 'locker', label: L('Lockerer Boden', 'Loose soil'), values: { mode: 'bakt', luft: 20, nh: 60, no: 20, gas: 0 } },
    { id: 'nass', label: L('Überschwemmter Boden', 'Flooded soil'), values: { mode: 'bakt', luft: 0, nh: 20, no: 60, gas: 0 } },
    { id: 'toepfe', label: L('Acht Töpfe', 'Eight pots'), values: { mode: 'klee', t: 0, topf: 1, tipp: '' } },
    { id: 'reif', label: L('Nach acht Wochen', 'After eight weeks'), values: { mode: 'klee', t: 8, topf: 1, tipp: '' } },
    { id: 'viel', label: L('Viel Dünger', 'Much fertiliser'), values: { mode: 'acker', f: 'wmwm', d: 230, zw: false, regen: 250 } },
    { id: 'wechsel', label: L('Mit Klee und Zwischenfrucht', 'With clover and cover crop'), values: { mode: 'acker', f: 'kwkm', d: 180, zw: true, regen: 250 } },
    { id: 'welt', label: L('Natur und Mensch', 'Nature and humans'), values: { mode: 'welt', an: '', proz: 20, auf: false } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    const round = (x: number) => Math.round(x * 10) / 10;
    const go = (id: string): void => {
      const text = trip(p.spur).map((w) => w.id).join('');
      if (text.length < TRIP) ctx.set({ spur: text + id });
    };
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f),
      moving: (mode) => mode === 'bakt',
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('weg-')) go(k);
        else if (id.startsWith('topf-')) {
          const has = p.tipp.includes(k);
          // vor dem Wachsen ist das Antippen zugleich die Vorhersage
          ctx.set(p.t === 0 ? { topf: Number(k), tipp: has ? p.tipp.replace(k, '') : [...p.tipp, k].sort().join('') } : { topf: Number(k) });
        } else if (id.startsWith('feld-')) {
          const f = rotation(p.f);
          const i = Number(k);
          f[i] = CROPS[(CROPS.indexOf(f[i]!) + 1) % CROPS.length]!;
          ctx.set({ f: f.join('') });
        } else if (id.startsWith('zw-')) ctx.set({ zw: !p.zw });
        else if (id.startsWith('quelle-')) {
          const i = Number(k);
          ctx.set({ an: SOURCES.map((_, j) => ((p.an[j] !== '0') !== (j === i) ? '1' : '0')).join('') });
        }
      },
      readouts(mode) {
        ctx.readout('wege', mode === 'reise' ? `${trip(p.spur).length}/${TRIP}` : null);
        ctx.readout('verlust', mode === 'bakt' ? `${num(p.gas, 0)} kg` : null);
        ctx.readout('nitrat', mode === 'acker' ? `${num(nitrate(rotation(p.f).reduce((s, c) => s + year(c, p.d, p.zw).leach, 0) / 4, p.regen), 0)} mg/L` : null);
        ctx.readout('summe', mode === 'welt' && p.auf ? `${num(total(p.an))} Mio. t` : null);
      },
      action(id) {
        if (id === 'wuerfel') {
          const now = trip(p.spur);
          const list = choices(now.at(-1)?.to ?? 'luft');
          if (now.length < TRIP) go(list[Math.floor(Math.random() * list.length)]!.id);
        } else if (id === 'tag' || id === 'woche') {
          let s = { nh: p.nh, no: p.no, gas: p.gas };
          for (let i = 0; i < (id === 'woche' ? 7 : 1); i++) s = day(s, p.luft);
          ctx.set({ nh: round(s.nh), no: round(s.no), gas: round(s.gas) });
        } else if (id === 'wachsen') ctx.set({ t: Math.min(WEEKS, p.t + 2) });
        else if (id === 'auf') ctx.set({ auf: true });
        else if (id === 'zurueck') ctx.set(p.mode === 'reise' ? { spur: '' } : p.mode === 'bakt' ? { nh: 60, no: 20, gas: 0 } : p.mode === 'klee' ? { t: 0, tipp: '' } : p.mode === 'acker' ? { f: 'wwmw', d: 180, zw: false, regen: 250 } : { an: '', auf: false });
      },
      draw(v, r, mode) {
        const set = (x: Record<string, number | string | boolean>) => ctx.set(x);
        if (mode === 'reise') drawTrip(v, r, p.spur);
        else if (mode === 'bakt') drawSoilLife(v, r, p.luft, { nh: p.nh, no: p.no, gas: p.gas }, set);
        else if (mode === 'klee') drawPots(v, r, p.t, p.topf, p.tipp, set);
        else if (mode === 'acker') drawFields(v, r, p.f, p.d, p.zw, p.regen, set);
        else drawWorld(v, r, p.an, p.proz, p.auf, (x) => set({ proz: Number(x.tipp) }));
      },
    });
  },
});
