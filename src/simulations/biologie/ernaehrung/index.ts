import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { colaGlass, thumbFood } from './draw';
import {
  ACTIVITIES,
  activities,
  chosen,
  DAYS,
  FOOD,
  FOODS,
  G_MAX,
  G_MIN,
  germs,
  coarse,
  isFood,
  kjOf,
  METHOD,
  METHODS,
  NUTRIENT,
  NUTRIENTS,
  PACK,
  PERSON,
  PERSONS,
  plateFull,
  PRODUCTS,
  scale,
  turnover,
  type Method,
  type Nutrient,
  type Person,
  type Product,
} from './model';
import { drawDuties } from './scene-aufgaben';
import { drawKeeping } from './scene-halt';
import { drawPack } from './scene-packung';
import { drawDay } from './scene-tag';
import { drawMeal } from './scene-teller';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  // mehrere Bilder nebeneinander, in hohen Flächen zu zweit
  const n = f.pics.length;
  const cols = n === 1 ? 1 : r.w > r.h * 1.6 ? n : 2;
  const rows = Math.ceil(n / cols);
  const w = (r.w - 16) / cols;
  const h = (r.h - 12) / rows;
  f.pics.forEach((pic, i) => {
    const x = r.x + 8 + ((i % cols) + 0.5) * w;
    const y = r.y + 6 + (Math.floor(i / cols) + 0.5) * h;
    const s = Math.min(w - 6, h - 4);
    if (pic === 'koerper') photo(v, 'koerper', { x: x - w / 2, y: y - h / 2, w, h });
    else if (pic === 'cola') colaGlass(v, x, y, s);
    else thumbFood(v, pic, x, y, s);
  });
};

const images: Record<string, string> = Object.fromEntries(FOODS.map((f) => [f, `${FOOD[f].file}.webp`]));
images.cola = 'cola.webp';
images.koerper = 'koerper.webp';

const DEFAULT_PLATE = 'vollkornbrot.linsen.tomate';
const toggle = (list: readonly string[], x: string): string[] => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

/**
 * Ernährung und Energiebedarf: Teller zusammenstellen, Packung lesen, Aufgaben der
 * Nährstoffe, Tagesumsatz erfundener Personen, Haltbarmachen, Aufgaben. Verdauung:
 * `verdauung`, Nachweise: Chemie `naehrstoffe`. Bewusst ohne Gewicht, BMI und Ziele.
 */
export default defineSimulation({
  id: 'ernaehrung',
  layout: { aspect: 1.5, aspectNarrow: 0.5 },
  animated: true,
  animatedIf: (v) => v.mode === 'halt',
  images,
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teller', label: L('Mahlzeit', 'Meal') },
        { value: 'packung', label: L('Packung lesen', 'Reading a label') },
        { value: 'aufgaben', label: L('Aufgaben der Nährstoffe', 'Jobs of the nutrients') },
        { value: 'tag', label: L('Ein Tag', 'One day') },
        { value: 'halt', label: L('Haltbar machen', 'Preserving food') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'teller',
    },
    { key: 't', type: 'text', label: L('Lebensmittel', 'Food'), default: DEFAULT_PLATE, maxLength: 120, control: false },
    { key: 'p', type: 'choice', label: L('Packung', 'Pack'), options: PRODUCTS.map((x) => ({ value: x, label: PACK[x].name })), default: 'muesli', visibleIf: is('packung') },
    { key: 'g', type: 'number', label: L('Portion (g oder mL)', 'Portion (g or mL)'), min: G_MIN, max: G_MAX, step: 5, default: 60, visibleIf: is('packung') },
    { key: 'n', type: 'choice', label: L('Nährstoff', 'Nutrient'), options: NUTRIENTS.map((x) => ({ value: x, label: NUTRIENT[x].name })), default: 'fett', visibleIf: is('aufgaben') },
    { key: 'person', type: 'choice', label: L('Modellperson', 'Model person'), options: PERSONS.map((x) => ({ value: x, label: L(PERSON[x].name, PERSON[x].name) })), default: 'mika', visibleIf: is('tag') },
    { key: 'a', type: 'text', label: L('Bewegung', 'Activity'), default: 'gehen.rad', maxLength: 30, control: false },
    { key: 'h', type: 'number', label: L('Uhrzeit', 'Time of day'), min: 0, max: 24, step: 0.5, default: 15, visibleIf: is('tag') },
    { key: 'm', type: 'choice', label: L('Verfahren', 'Method'), options: METHODS.map((x) => ({ value: x, label: METHOD[x].name })), default: 'kuehlen', visibleIf: is('halt') },
    { key: 'd', type: 'number', label: L('Tage', 'Days'), min: 0, max: DAYS, step: 0.25, default: 3, visibleIf: is('halt') },
    ...QUIZ_PARAMS,
  ],
  actions: [{ id: 'leer', label: L('Teller leeren', 'Clear the plate'), visibleIf: is('teller') }, ...QUIZ_ACTIONS],
  hint: (v) =>
    v.mode === 'teller'
      ? L('Tippe Lebensmittel an. Nochmal antippen nimmt sie wieder weg.', 'Tap food to add it. Tap again to take it away.')
      : v.mode === 'packung'
        ? L('Wähle eine Packung und ziehe die Portion.', 'Choose a pack and drag the portion.')
        : v.mode === 'aufgaben'
          ? L('Wähle einen Bestandteil der Nahrung und sieh, wo der Körper ihn braucht.', 'Choose a part of food and see where the body needs it.')
          : v.mode === 'tag'
            ? L('Ziehe die Uhrzeit und schalte Bewegung ein oder aus.', 'Drag the time and switch activities on or off.')
            : v.mode === 'halt'
              ? L('Wähle ein Verfahren und ziehe die Tage.', 'Choose a method and drag the days.')
              : QUIZ_HINT,
  readouts: [
    { key: 'energie', label: L('Energie je Portion', 'Energy per portion'), spoiler: true },
    { key: 'umsatz', label: L('Tagesumsatz (Modell)', 'Daily energy use (model)'), spoiler: true },
    { key: 'keime', label: L('Keime je g (Modell)', 'Germs per g (model)'), spoiler: true },
    { key: 'teller', label: L('Lebensmittel gewählt', 'Food chosen') },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'brot', label: L('Brot, Linsen, Tomate', 'Bread, lentils, tomato'), values: { mode: 'teller', t: DEFAULT_PLATE } },
    { id: 'bunt', label: L('Volle Mahlzeit', 'Full meal'), values: { mode: 'teller', t: 'reis.tofu.brokkoli.apfel.wasser' } },
    { id: 'burger', label: L('Burger und Pommes', 'Burger and fries'), values: { mode: 'teller', t: 'hamburger.pommes.wasser' } },
    { id: 'cola', label: L('Zucker in Cola', 'Sugar in cola'), values: { mode: 'packung', p: 'cola', g: 250 } },
    { id: 'muesli', label: L('Müsli lesen', 'Reading muesli'), values: { mode: 'packung', p: 'muesli', g: 60 } },
    { id: 'leicht', label: L('„Leichter“ Käse', '“Light” cheese'), values: { mode: 'packung', p: 'kaeseleicht', g: 30 } },
    { id: 'fett', label: L('Wozu Fett?', 'Why fat?'), values: { mode: 'aufgaben', n: 'fett' } },
    { id: 'vitamine', label: L('Wozu Vitamine?', 'Why vitamins?'), values: { mode: 'aufgaben', n: 'vitamine' } },
    { id: 'schlaf', label: L('Energie im Schlaf', 'Energy while asleep'), values: { mode: 'tag', person: 'mika', a: 'gehen.rad', h: 3 } },
    { id: 'sport', label: L('Tag mit Fußball', 'Day with football'), values: { mode: 'tag', person: 'lea', a: 'gehen.rad.fussball', h: 17.5 } },
    { id: 'kalt', label: L('Im Kühlschrank', 'In the fridge'), values: { mode: 'halt', m: 'kuehlen', d: 3 } },
    { id: 'heiss', label: L('Erhitzen und kühlen', 'Heat and cool'), values: { mode: 'halt', m: 'erhitzen', d: 3 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'halt',
      update(changed, source) {
        if (source === 'input' && changed.has('p') && !changed.has('g')) ctx.set({ g: PACK[p.p as Product].portion });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('food-') || id.startsWith('weg-')) {
          if (!isFood(k)) return;
          const list = chosen(p.t);
          if (!list.includes(k) && k !== 'wasser' && plateFull(list)) {
            ctx.announce(ctx.lang === 'en' ? 'The plate is full. Take something away first.' : 'Der Teller ist voll. Nimm zuerst etwas weg.');
            return;
          }
          ctx.set({ t: toggle(list, k).join('.') });
        } else if (id.startsWith('pack-')) ctx.set({ p: k as Product, g: PACK[k as Product].portion });
        else if (id.startsWith('stoff-')) ctx.set({ n: k as Nutrient });
        else if (id.startsWith('wer-')) ctx.set({ person: k as Person });
        else if (id.startsWith('tun-')) ctx.set({ a: ACTIVITIES.filter((x) => toggle(activities(p.a), k).includes(x)).join('.') });
        else if (id.startsWith('wie-')) ctx.set({ m: k as Method });
      },
      action(id) {
        if (id === 'leer') ctx.set({ t: '' });
      },
      readouts(mode) {
        const n = (x: number) => ctx.fmt.num(x);
        const pack = PACK[p.p as Product];
        ctx.readout('energie', mode === 'packung' ? `${n(Math.round(kjOf(scale(pack.per100, p.g))))} kJ` : null);
        const t = mode === 'tag' ? turnover(p.person as Person, activities(p.a)).total : null;
        ctx.readout('umsatz', t ? `${n(t[0])}–${n(t[1])} kcal` : null);
        ctx.readout('keime', mode === 'halt' ? n(coarse(germs(p.m as Method, p.d))) : null);
        ctx.readout('teller', mode === 'teller' ? n(chosen(p.t).length) : null);
      },
      draw(v, r, mode) {
        if (mode === 'teller') drawMeal(v, r, p.t);
        else if (mode === 'packung') drawPack(v, r, p.p as Product, p.g, (g) => ctx.set({ g }));
        else if (mode === 'aufgaben') drawDuties(v, r, p.n as Nutrient);
        else if (mode === 'tag') drawDay(v, r, p.person as Person, p.a, p.h, (h) => ctx.set({ h }));
        else drawKeeping(v, r, p.m as Method, p.d, (d) => ctx.set({ d }));
      },
    });
  },
});
