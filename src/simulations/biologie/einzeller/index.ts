import { defineSimulation } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, sortAnswer, withSortAnswer } from '../../../sim-core/bio';
import { beatTime, COLONIES, DAYS, DROP, EDGE_MAX, EXAMPLES, KEY, PHASES, present, ratio, rightSteps, SWIMMERS, tapLevel, type Colony, type Day, type Example, type Phase } from './model';
import { COLONY_NAMES, DAY_NAMES, EXAMPLE_NAMES } from './names';
import { drawAmoeba, drawColony, drawCube, drawDrop, drawLevels, drawPart, drawSize, drawSlipper } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['pantoffeltierchen', 'amoebe', 'euglena', 'kieselalgen', 'volvox', 'heuaufguss', 'koerper', 'eiskunstlaeuferin', 'blatt', 'sonnenblume'];
const START: Record<Phase, number> = { reiz: 6, fliessen: 40, umschliessen: 64, verdauen: 90 };
const clampTo = (x: number, hi: number): number => Math.round(Math.min(hi, Math.max(0, x)) / 10) * 10;

/**
 * Vom Einzeller zum Vielzeller: Heuaufguss mikroskopieren, Pantoffeltierchen, Amöbe,
 * Zellverbände, Oberfläche und Volumen, Ebenen vom Lebewesen bis zur Zelle, Aufgaben.
 * Scharfstellen und Vergrößern: `zelle-mikroskop`; Wasserhaushalt: `osmose`.
 */
export default defineSimulation({
  id: 'einzeller',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => !['gross', 'stufen', 'ueben'].includes(String(v.mode)),
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'tropfen', label: L('Ein Tropfen Heuaufguss', 'A drop of hay infusion') },
        { value: 'pant', label: L('Pantoffeltierchen', 'Paramecium') },
        { value: 'amoebe', label: L('Amöbe frisst', 'Amoeba eating') },
        { value: 'kolonie', label: L('Allein überleben?', 'Surviving alone?') },
        { value: 'gross', label: L('Warum viele Zellen?', 'Why many cells?') },
        { value: 'stufen', label: L('Von der Zelle zum Lebewesen', 'From cell to organism') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'tropfen',
    },
    { key: 'tag', type: 'choice', label: L('Alter des Heuaufgusses', 'Age of the hay infusion'), options: DAYS.map((d) => ({ value: d, label: DAY_NAMES[d] })), default: '21', visibleIf: is('tropfen') },
    { key: 'x', type: 'number', label: L('Ort waagerecht', 'Horizontal position'), unit: 'µm', min: 0, max: DROP.w, step: 10, default: 1400, visibleIf: is('tropfen') },
    { key: 'y', type: 'number', label: L('Ort senkrecht', 'Vertical position'), unit: 'µm', min: 0, max: DROP.h, step: 10, default: 1080, visibleIf: is('tropfen') },
    { key: 'fund', type: 'text', label: L('Bestimmte Lebewesen', 'identified living things'), default: '', maxLength: SWIMMERS.length, control: false },
    { key: 'salz', type: 'number', label: L('Salz außen', 'Salt outside'), unit: '%', min: 0, max: 100, step: 5, default: 0, visibleIf: is('pant') },
    { key: 'hind', type: 'boolean', label: L('Stein im Weg', 'Stone in the way'), default: true, visibleIf: is('pant') },
    { key: 't', type: 'number', label: L('Ablauf', 'Progress'), unit: '%', min: 0, max: 100, step: 1, default: 0, visibleIf: is('amoebe') },
    { key: 'fx', type: 'number', label: L('Futter waagerecht', 'food horizontal'), min: 55, max: 90, step: 1, default: 74, control: false },
    { key: 'fy', type: 'number', label: L('Futter senkrecht', 'food vertical'), min: 18, max: 84, step: 1, default: 40, control: false },
    { key: 'art', type: 'choice', label: L('Grünalge', 'Green alga'), options: COLONIES.map((k) => ({ value: k, label: COLONY_NAMES[k] })), default: 'volvox', visibleIf: is('kolonie') },
    { key: 'los', type: 'boolean', label: L('Eine Zelle herauslösen', 'Take one cell out'), default: false, visibleIf: is('kolonie') },
    { key: 'k', type: 'number', label: L('Kantenlänge (Kästchen)', 'Edge length (units)'), min: 1, max: EDGE_MAX, step: 1, default: 6, visibleIf: is('gross') },
    { key: 'teil', type: 'boolean', label: L('In kleine Zellen teilen', 'Divide into small cells'), default: false, visibleIf: is('gross') },
    { key: 'bsp', type: 'choice', label: L('Beispiel', 'Example'), options: EXAMPLES.map((k) => ({ value: k, label: EXAMPLE_NAMES[k] })), default: 'mensch', visibleIf: is('stufen') },
    { key: 'o', type: 'text', label: L('Reihenfolge', 'order'), default: '', maxLength: 5, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'suche', label: L('Nächstes Lebewesen', 'Next living thing'), primary: true, visibleIf: is('tropfen') },
    { id: 'ablauf', label: L('Ablaufen lassen', 'Let it run'), primary: true, visibleIf: is('amoebe') },
    { id: 'zurueck', label: L('Noch einmal', 'Once more'), visibleIf: is('tropfen', 'amoebe', 'stufen') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'tropfen'
      ? L('Ziehe im Sehfeld oder auf der Übersicht, dann tippe auf eine Karte.', 'Drag in the field of view or on the overview, then tap a card.')
      : v.mode === 'pant'
        ? L('Lege den Stein in den Weg und ziehe im Diagramm am Salzgehalt.', 'Put the stone in the way and drag the salt content in the chart.')
        : v.mode === 'amoebe'
          ? L('Tippe, wo das Futter liegen soll, dann „Ablaufen lassen“.', 'Tap where the food should be, then “Let it run”.')
          : v.mode === 'kolonie'
            ? L('Wähle eine Alge und löse eine Zelle heraus.', 'Choose an alga and take one cell out.')
            : v.mode === 'gross'
              ? L('Ziehe den Punkt im Diagramm und teile den Würfel.', 'Drag the point in the chart and divide the cube.')
              : v.mode === 'stufen'
                ? L('Tippe die Bilder von klein nach groß an.', 'Tap the pictures from small to large.')
                : QUIZ_HINT,
  readouts: [
    { key: 'funde', label: L('Bestimmt', 'Identified'), spoiler: true },
    { key: 'takt', label: L('Zeit zwischen zwei Entleerungen', 'Time between two emptyings'), spoiler: true },
    { key: 'ov', label: L('Oberfläche je Volumen', 'Surface per volume'), spoiler: true },
    { key: 'stand', label: L('Richtig geordnet', 'In the right order'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'jung', label: L('Heuaufguss nach 2 Tagen', 'Hay infusion after 2 days'), values: { mode: 'tropfen', tag: '2', x: 1500, y: 1000, fund: '' } },
    { id: 'alt', label: L('Heuaufguss nach 3 Wochen', 'Hay infusion after 3 weeks'), values: { mode: 'tropfen', tag: '21', x: 2300, y: 620, fund: '' } },
    { id: 'salz', label: L('Pantoffeltierchen im Salzwasser', 'Paramecium in salt water'), values: { mode: 'pant', salz: 70, hind: false } },
    { id: 'frisst', label: L('Amöbe umschließt Futter', 'Amoeba surrounds food'), values: { mode: 'amoebe', t: 62, fx: 74, fy: 40 } },
    { id: 'gonium', label: L('Zelle aus Gonium', 'Cell from Gonium'), values: { mode: 'kolonie', art: 'gonium', los: true } },
    { id: 'volvox', label: L('Zelle aus Volvox', 'Cell from Volvox'), values: { mode: 'kolonie', art: 'volvox', los: true } },
    { id: 'riese', label: L('Riesenzelle', 'Giant cell'), values: { mode: 'gross', k: 10, teil: false } },
    { id: 'viele', label: L('1000 kleine Zellen', '1000 small cells'), values: { mode: 'gross', k: 10, teil: true } },
    { id: 'pflanze', label: L('Ebenen der Sonnenblume', 'Levels of the sunflower'), values: { mode: 'stufen', bsp: 'pflanze', o: '' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const num = (x: number, d = 0) => ctx.fmt.num(x, d);
    /** Lebewesen in der Mitte des zuletzt gezeichneten Sehfelds */
    let target: number | null = null;
    let last: { x: number; y: number } | null = null;
    let beat = 0.6;
    let running = false;
    let progress = 0;
    const here = () => SWIMMERS.map((s, i) => ({ s, i })).filter((q) => present(q.s, Number(p.tag)));
    return bioStage(ctx, {
      makeTask,
      drawFigure(v, r, f) {
        if (f.part) {
          const s = Math.min(r.w - 20, r.h - 20, 260);
          drawPart(v, f.part[0], f.part[1], { x: r.x + (r.w - s) / 2, y: r.y + (r.h - s) / 2, w: s, h: s });
        } else if (f.cube) drawCube(v, r, f.cube[0], f.cube[1]);
        else if (f.pic) {
          const h = Math.min(r.h - 16, (r.w - 24) * 0.8);
          photo(v, f.pic, { x: r.x + 12, y: r.y + (r.h - h) / 2, w: r.w - 24, h });
        }
      },
      moving: (mode) => mode !== 'gross' && mode !== 'stufen',
      tick(dt) {
        const every = beatTime(p.salz);
        if (every !== null) beat += dt / every;
        if (!running || p.mode !== 'amoebe') return;
        progress = Math.min(100, progress + dt * 11);
        if (Math.round(progress) !== p.t) ctx.set({ t: Math.round(progress) });
        if (progress >= 100) running = false;
      },
      update(changed, source, { entered }) {
        if (entered || (changed.has('t') && source === 'input' && !running)) progress = p.t;
        if (entered || p.mode !== 'amoebe') running = false;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('art-') && target !== null) ctx.set({ fund: withSortAnswer(p.fund, target, k) });
        else if (id.startsWith('schritt-')) {
          running = false;
          progress = START[k as Phase] ?? START[PHASES[0]];
          ctx.set({ t: progress });
        } else if (id.startsWith('alge-')) ctx.set({ art: k as Colony });
        else if (id.startsWith('bsp-')) ctx.set({ bsp: k as Example, o: '' });
        else if (id.startsWith('st-')) ctx.set({ o: tapLevel(p.o, k) });
      },
      readouts(mode) {
        const all = here();
        ctx.readout('funde', mode === 'tropfen' ? `${all.filter((q) => sortAnswer(p.fund, q.i) === KEY[q.s.kind]).length} / ${all.length}` : null);
        const every = beatTime(p.salz);
        ctx.readout('takt', mode === 'pant' ? (every === null ? '–' : `${num(every, 1)} s`) : null);
        ctx.readout('ov', mode === 'gross' ? num(ratio(p.k, p.teil), 2) : null);
        ctx.readout('stand', mode === 'stufen' ? `${rightSteps(p.o)} / 5` : null);
      },
      action(id) {
        if (id === 'suche') {
          const all = here();
          if (!all.length) return;
          const from = target ?? -1;
          const open = all.filter((q) => sortAnswer(p.fund, q.i) === null && q.i !== target);
          const next = (open.length ? open : all).find((q) => q.i > from) ?? (open.length ? open : all)[0]!;
          ctx.set({ x: next.s.x, y: next.s.y });
        } else if (id === 'ablauf') {
          if (p.t >= 100) ctx.set({ t: 0 });
          progress = p.t >= 100 ? 0 : p.t;
          running = true;
        } else if (id === 'zurueck') {
          running = false;
          progress = 0;
          if (p.mode === 'tropfen') ctx.set({ fund: '' });
          else if (p.mode === 'amoebe') ctx.set({ t: 0 });
          else ctx.set({ o: '' });
        }
      },
      draw(v, r, mode) {
        if (mode === 'tropfen')
          drawDrop(v, r, p.x, p.y, Number(p.tag as Day), p.fund, {
            target: (i) => (target = i),
            pan(x, y, end) {
              if (end) last = null;
              else {
                if (last) ctx.set({ x: clampTo(p.x - (x - last.x), DROP.w), y: clampTo(p.y - (y - last.y), DROP.h) });
                last = { x, y };
              }
            },
            jump: (x, y) => ctx.set({ x: clampTo(x, DROP.w), y: clampTo(y, DROP.h) }),
          });
        else if (mode === 'pant') drawSlipper(v, r, p.salz, p.hind, v.still ? 0.6 : beat, (salz) => ctx.set({ salz: Math.round(salz / 5) * 5 }));
        else if (mode === 'amoebe')
          drawAmoeba(v, r, p.t, p.fx, p.fy, (fx, fy) => {
            running = false;
            progress = 0;
            ctx.set({ fx, fy, t: 0 });
          });
        else if (mode === 'kolonie') drawColony(v, r, p.art as Colony, p.los);
        else if (mode === 'gross') drawSize(v, r, p.k, p.teil, (k) => ctx.set({ k }));
        else drawLevels(v, r, p.bsp as Example, p.o);
      },
    });
  },
});
