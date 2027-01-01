import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, cover, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { bodyTemp, cooled, HEDGEHOG, heatLoss, LAYERS, massAfter, MONTHS, PENGUINS, savedWater, WINTER, type Layer, type WinterAnimal } from './model';
import { ANIMAL, LAYER } from './names';
import { drawDesert, drawLayer, drawPenguins, drawSize } from './scene-warm';
import { drawSleep, drawWinter } from './scene-winter';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  const p = f.pics[0]!;
  if (p === 'wueste') cover(v, p, { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 }, 11);
  else photo(v, p, { x: r.x + 13, y: r.y + 12, w: r.w - 26, h: r.h - 24 });
};

/**
 * Angepasst an Kälte, Wüste und Wasser: Überwintern, Winterschlaf, Körpergröße, Pinguine,
 * Wärmedämmung, Wasser sparen, Aufgaben. Wirbeltierklassen: `wirbeltiere`; Selektion: `selektion`.
 */
export default defineSimulation({
  id: 'angepasstheit',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => v.mode === 'igel' || v.mode === 'daemmung' || v.mode === 'wueste',
  images: Object.fromEntries(['igel', 'zauneidechse', 'reh', 'storch', 'walnuss', 'pinguin', 'galapagospinguin', 'humboldtpinguin', 'magellanpinguin', 'koenigspinguin', 'igel-schlafend', 'eichhoernchen', 'dromedar', 'delfin', 'winterlandschaft', 'wueste'].map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'winter', label: L('Durch den Winter', 'Through the winter') },
        { value: 'igel', label: L('Winterschlaf', 'Hibernation') },
        { value: 'groesse', label: L('Groß oder klein?', 'Large or small?') },
        { value: 'pinguine', label: L('Pinguine', 'Penguins') },
        { value: 'daemmung', label: L('Fell und Fett', 'Fur and fat') },
        { value: 'wueste', label: L('Wasser sparen', 'Saving water') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'winter',
    },
    { key: 'tier', type: 'choice', label: L('Tier', 'Animal'), options: WINTER.map((a) => ({ value: a, label: ANIMAL[a] })), default: 'igel', visibleIf: is('winter') },
    { key: 'm', type: 'number', label: L('Monate seit 1. September', 'Months since 1 September'), min: 0, max: MONTHS, step: 0.1, default: 4.3, visibleIf: is('winter') },
    { key: 'schlaf', type: 'boolean', label: L('im Winterschlaf', 'hibernating'), default: false, visibleIf: is('igel') },
    { key: 'g', type: 'number', label: L('Masse im Herbst', 'Mass in autumn'), unit: 'g', min: 600, max: 1400, step: 50, default: 1000, visibleIf: is('igel') },
    { key: 'a', type: 'number', label: L('Kante des großen Würfels', 'Edge of the large cube'), unit: 'cm', min: 3, max: 12, step: 1, default: 8, visibleIf: is('groesse') },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), unit: 'min', min: 0, max: 120, step: 1, default: 30, visibleIf: is('groesse') },
    { key: 'art', type: 'number', label: L('Art', 'Species'), min: 1, max: PENGUINS.length, step: 1, default: 5, visibleIf: is('pinguine') },
    { key: 'schicht', type: 'choice', label: L('Schicht', 'Layer'), options: LAYERS.map((l) => ({ value: l, label: LAYER[l] })), default: 'fell', visibleIf: is('daemmung') },
    { key: 'd', type: 'number', label: L('Dicke', 'Thickness'), unit: 'cm', min: 0.5, max: 10, step: 0.5, default: 4, visibleIf: is('daemmung') },
    { key: 'ta', type: 'number', label: L('Außentemperatur', 'Outside temperature'), unit: '°C', min: -40, max: 30, step: 1, default: -10, visibleIf: is('daemmung') },
    { key: 'dt', type: 'number', label: L('Erwärmung am Tag', 'Warming during the day'), unit: '°C', min: 0, max: 7, step: 0.5, default: 6, visibleIf: is('wueste') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'monat', label: L('Einen Monat weiter', 'One month on'), primary: true, visibleIf: is('winter') },
    { id: 'wechseln', label: L('Einschlafen oder aufwachen', 'Fall asleep or wake up'), primary: true, visibleIf: is('igel') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'winter'
      ? L('Wähle ein Tier und ziehe im Diagramm durch den Winter.', 'Choose an animal and drag through the winter in the diagram.')
      : v.mode === 'igel'
        ? L('Wechsle zwischen wach und Winterschlaf und vergleiche.', 'Switch between awake and hibernation and compare.')
        : v.mode === 'groesse'
          ? L('Ziehe im Diagramm durch die Zeit.', 'Drag through time in the diagram.')
          : v.mode === 'pinguine'
            ? L('Tippe die Arten an und vergleiche.', 'Tap the species and compare.')
            : v.mode === 'daemmung'
              ? L('Wähle eine Schicht und ziehe im Diagramm ihre Dicke.', 'Choose a layer and drag its thickness in the diagram.')
              : v.mode === 'wueste'
                ? L('Ziehe die Temperaturkurve nach oben oder unten.', 'Drag the temperature curve up or down.')
                : QUIZ_HINT,
  readouts: [
    { key: 'koerper', label: L('Körpertemperatur', 'Body temperature'), spoiler: true },
    { key: 'puls', label: L('Herzschläge je Minute', 'Heartbeats per minute'), spoiler: true },
    { key: 'fruehling', label: L('Masse im Frühling', 'Mass in spring'), spoiler: true },
    { key: 'gross', label: L('Großer Würfel', 'Large cube'), spoiler: true },
    { key: 'verlust', label: L('Wärmeverlust je m²', 'Heat loss per m²'), spoiler: true },
    { key: 'wasser', label: L('Gespartes Wasser', 'Water saved'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Igel im Januar', 'Hedgehog in January'), values: { mode: 'winter', tier: 'igel', m: 4.3 } },
    { id: 'kobel', label: L('Eichhörnchen im Kobel', 'Squirrel in its drey'), values: { mode: 'winter', tier: 'eichhoernchen', m: 4.3 } },
    { id: 'starre', label: L('Eidechse in Kältestarre', 'Lizard in cold torpor'), values: { mode: 'winter', tier: 'zauneidechse', m: 4.3 } },
    { id: 'wach', label: L('Igel wach', 'Hedgehog awake'), values: { mode: 'igel', schlaf: false, g: 1000 } },
    { id: 'schlaf', label: L('Igel im Winterschlaf', 'Hedgehog in hibernation'), values: { mode: 'igel', schlaf: true, g: 1000 } },
    { id: 'wuerfel', label: L('Großer Würfel, kleiner Würfel', 'Large cube, small cube'), values: { mode: 'groesse', a: 8, t: 30 } },
    { id: 'kaiser', label: L('Kaiserpinguin', 'Emperor penguin'), values: { mode: 'pinguine', art: 5 } },
    { id: 'fell', label: L('Winterfell bei −10 °C', 'Winter coat at −10 °C'), values: { mode: 'daemmung', schicht: 'fell', d: 4, ta: -10 } },
    { id: 'fett', label: L('Fettschicht im kalten Meer', 'Layer of fat in the cold sea'), values: { mode: 'daemmung', schicht: 'fett', d: 6, ta: 4 } },
    { id: 'nass', label: L('Nasses Fell', 'Wet fur'), values: { mode: 'daemmung', schicht: 'nass', d: 4, ta: 4 } },
    { id: 'dromedar', label: L('Dromedar in der Wüste', 'Dromedary in the desert'), values: { mode: 'wueste', dt: 6 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'igel' || mode === 'daemmung' || mode === 'wueste',
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('tier-')) ctx.set({ tier: k as WinterAnimal });
        else if (id.startsWith('schlaf-')) ctx.set({ schlaf: k === '1' });
        else if (id.startsWith('art-')) ctx.set({ art: Number(k) + 1 });
        else if (id.startsWith('schicht-')) ctx.set({ schicht: k as Layer });
      },
      readouts(mode) {
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        const h = HEDGEHOG[p.schlaf ? 'schlaf' : 'wach'];
        ctx.readout('koerper', mode === 'winter' ? `${n(bodyTemp(p.tier as WinterAnimal, p.m), 1)} °C` : null);
        ctx.readout('puls', mode === 'igel' ? n(h.puls) : null);
        ctx.readout('fruehling', mode === 'igel' ? `${n(massAfter(p.g))} g` : null);
        ctx.readout('gross', mode === 'groesse' ? `${n(cooled(p.a, p.t), 1)} °C` : null);
        ctx.readout('verlust', mode === 'daemmung' ? `${n(heatLoss(p.schicht as Layer, p.d, p.ta))} W` : null);
        ctx.readout('wasser', mode === 'wueste' ? `${n(savedWater(p.dt), 1)} l` : null);
      },
      action(id) {
        if (id === 'monat') ctx.set({ m: p.m >= MONTHS ? 0 : Math.min(MONTHS, p.m + 1) });
        else if (id === 'wechseln') ctx.set({ schlaf: !p.schlaf });
      },
      draw(v, r, mode) {
        if (mode === 'winter') drawWinter(v, r, p.tier as WinterAnimal, p.m, (m) => ctx.set({ m }));
        else if (mode === 'igel') drawSleep(v, r, p.schlaf, p.g);
        else if (mode === 'groesse') drawSize(v, r, p.a, p.t, (t) => ctx.set({ t }));
        else if (mode === 'pinguine') drawPenguins(v, r, p.art - 1);
        else if (mode === 'daemmung') drawLayer(v, r, p.schicht as Layer, p.d, p.ta, (d) => ctx.set({ d }));
        else drawDesert(v, r, p.dt, (dt) => ctx.set({ dt }));
      },
    });
  },
});
