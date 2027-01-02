import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { bend, BONES, broken, combo, findOk, found, nextSpot, pull, SAME, shock, tested, travel, withFind, withName, withTest } from './model';
import { drawAnimals, drawInside, drawLift, drawNames, drawSpring, drawTaskPic } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['skelettmodell', 'roentgenbild-hand', 'knochen-laengsschnitt', 'wirbelsaeule', 'rucksack', 'katzenskelett', 'vogelskelett'];
const num = <K extends string>(key: K, de: string, en: string, min: number, max: number, step: number, def: number) => ({ key, type: 'number' as const, label: L(de, en), min, max, step, default: def, control: false });
const yes = <K extends string>(key: K, de: string, en: string) => ({ key, type: 'boolean' as const, label: L(de, en), default: false, control: false });
const text = <K extends string>(key: K, de: string, en: string, def: string) => ({ key, type: 'text' as const, label: L(de, en), default: def, maxLength: def.length, control: false as const });
const EMPTY = { names: '-'.repeat(BONES), finds: '-'.repeat(2 * SAME), tests: '0000' };

/**
 * Skelett und Haltung: Knochen benennen, Stoffe im Knochen, federnde Wirbelsäule, Heben, Tierskelette.
 * Gelenke und Gegenspieler: `bewegung`; Hohlknochen der Vögel: `vogelflug`.
 */
export default defineSimulation({
  id: 'skelett',
  layout: { aspect: 1.55, aspectNarrow: 0.53 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'namen', label: L('Knochen finden', 'Find the bones') },
        { value: 'stoff', label: L('Im Knochen', 'Inside bone') },
        { value: 'feder', label: L('Federn', 'Cushioning') },
        { value: 'heben', label: L('Heben und Tragen', 'Lifting and carrying') },
        { value: 'tier', label: L('Tierskelette', 'Animal skeletons') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'namen',
    },
    num('ort', 'Nummer', 'Number', 0, BONES - 1, 1, 0),
    num('hand', 'Teil der Hand', 'Part of the hand', -1, 2, 1, -1),
    text('n', 'Namen', 'Names', EMPTY.names),
    num('art', 'Behandlung', 'Treatment', 0, 2, 1, 0),
    num('g', 'Gewicht', 'Weight', 0, 500, 50, 0),
    num('innen', 'Teil im Knochen', 'Part inside the bone', -1, 2, 1, -1),
    yes('krumm', 'Geschwungen', 'Curved'),
    yes('dick', 'Dicke Bandscheiben', 'Thick discs'),
    text('probe', 'Getestete Modelle', 'Tested models', EMPTY.tests),
    num('ab', 'Abstand', 'Distance', 30, 60, 5, 50),
    num('kg', 'Rucksack', 'Backpack', 5, 20, 1, 10),
    num('t', 'Tier', 'Animal', 0, 1, 1, 0),
    num('k', 'Knochen', 'Bone', 0, SAME - 1, 1, 4),
    text('fund', 'Gefundene Knochen', 'Bones found', EMPTY.finds),
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'weiter', label: L('Nächste Nummer', 'Next number'), primary: true, visibleIf: is('namen') },
    { id: 'fall', label: L('Fallen lassen', 'Drop'), primary: true, visibleIf: is('feder') },
    { id: 'naechster', label: L('Nächster Knochen', 'Next bone'), primary: true, visibleIf: is('tier') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('namen', 'stoff', 'feder', 'heben', 'tier') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'namen'
      ? L('Tippe eine Nummer am Skelett an, dann den passenden Namen. A, B und C erklären die Hand.', 'Tap a number on the skeleton, then the matching name. A, B and C explain the hand.')
      : v.mode === 'stoff'
        ? L('Wähle die Behandlung und hänge Gewichte an. A, B und C zeigen das Innere.', 'Choose the treatment and add weights. A, B and C show the inside.')
        : v.mode === 'feder'
          ? L('Baue vier Modelle und lass jedes fallen. Welcher Stoß ist am kleinsten?', 'Build four models and drop each one. Which shock is smallest?')
          : v.mode === 'heben'
            ? L('Ändere Abstand und Gewicht. Ziehe auch am Punkt im Diagramm.', 'Change distance and weight. You can also drag the point in the chart.')
            : v.mode === 'tier'
              ? L('Suche den markierten Knochen am Tier und tippe die Nummer an.', 'Find the marked bone in the animal and tap its number.')
              : QUIZ_HINT,
  readouts: [
    { key: 'richtig', label: L('Richtig', 'Correct'), spoiler: true },
    { key: 'neigung', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'stoss', label: L('Stoß am Kopf', 'Shock at the head'), spoiler: true },
    { key: 'zug', label: L('Zug wie Gewicht von', 'Pull like the weight of'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Skelett', 'Skeleton'), values: { mode: 'namen', ort: 0, hand: -1, n: EMPTY.names } },
    { id: 'hand', label: L('Die Hand', 'The hand'), values: { mode: 'namen', hand: 2 } },
    { id: 'essig', label: L('Knochen aus Essig', 'Bone from vinegar'), values: { mode: 'stoff', art: 1, g: 300, innen: -1 } },
    { id: 'glut', label: L('Ausgeglühter Knochen', 'Burnt bone'), values: { mode: 'stoff', art: 2, g: 150, innen: -1 } },
    { id: 'starr', label: L('Gerade Säule', 'Straight column'), values: { mode: 'feder', krumm: false, dick: false, probe: EMPTY.tests } },
    { id: 'alle', label: L('Alle vier Modelle', 'All four models'), values: { mode: 'feder', krumm: true, dick: true, probe: '1111' } },
    { id: 'fern', label: L('Rucksack weit weg', 'Backpack far away'), values: { mode: 'heben', ab: 60, kg: 10 } },
    { id: 'nah', label: L('Rucksack nah am Körper', 'Backpack close to the body'), values: { mode: 'heben', ab: 30, kg: 10 } },
    { id: 'katze', label: L('Knie der Katze', 'Knee of the cat'), values: { mode: 'tier', t: 0, k: 4, fund: EMPTY.finds } },
    { id: 'vogel', label: L('Knie des Vogels', 'Knee of the bird'), values: { mode: 'tier', t: 1, k: 4, fund: EMPTY.finds } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    /** Sekunden seit dem Loslassen des Modells */
    let tau: number | null = null;
    const note = () => ctx.set({ probe: withTest(p.probe, combo(p.krumm, p.dick)) });
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f),
      moving: (mode) => mode === 'feder',
      tick(dt) {
        if (tau === null) return;
        const before = tau;
        tau += dt;
        if (before < 0.9 && tau >= 0.9) note();
        if (tau > 1.9) tau = null;
      },
      update(changed) {
        if (changed.has('mode') || changed.has('krumm') || changed.has('dick')) tau = null;
      },
      tap(id) {
        const i = Number(id.slice(id.indexOf('-') + 1));
        if (id.startsWith('ort-')) ctx.set({ ort: i, hand: -1 });
        else if (id.startsWith('hand-')) ctx.set({ hand: p.hand === i ? -1 : i });
        else if (id.startsWith('name-')) ctx.set({ n: withName(p.n, p.ort, i), hand: -1 });
        else if (id.startsWith('art-')) ctx.set({ art: i, innen: -1 });
        else if (id.startsWith('innen-')) ctx.set({ innen: p.innen === i ? -1 : i });
        else if (id.startsWith('form-')) ctx.set({ krumm: i === 1 });
        else if (id.startsWith('scheibe-')) ctx.set({ dick: i === 1 });
        else if (id.startsWith('tier-')) ctx.set({ t: i });
        else if (id.startsWith('knochen-')) ctx.set({ k: i });
        else if (id.startsWith('fund-')) ctx.set({ fund: withFind(p.fund, p.t, p.k, i) });
      },
      readouts(mode) {
        const same = Array.from({ length: SAME }, (_, i) => findOk(p.fund, p.t, i) === true).filter(Boolean).length;
        ctx.readout('richtig', mode === 'namen' ? `${found(p.n)}/${BONES}` : mode === 'tier' ? `${same}/${SAME}` : null);
        const b = bend(p.art, p.g);
        ctx.readout('neigung', mode !== 'stoff' ? null : broken(p.art, p.g) ? (ctx.lang === 'de' ? 'gebrochen' : 'broken') : b > 10 ? (ctx.lang === 'de' ? 'biegt sich' : 'bends') : ctx.lang === 'de' ? 'hält' : 'holds');
        ctx.readout('stoss', mode === 'feder' && tested(p.probe, combo(p.krumm, p.dick)) ? (ctx.lang === 'de' ? `${ctx.fmt.num(shock(travel(p.krumm, p.dick)), 1)}-fach` : `${ctx.fmt.num(shock(travel(p.krumm, p.dick)), 1)} times`) : null);
        ctx.readout('zug', mode === 'heben' ? `${ctx.fmt.num(pull(p.kg, p.ab), 0)} kg` : null);
      },
      action(id) {
        if (id === 'weiter') ctx.set({ ort: nextSpot(p.n, p.ort, ctx.hidden), hand: -1 });
        else if (id === 'naechster') {
          const k = (p.k + 1) % SAME;
          ctx.set(k === 0 ? { k, t: 1 - p.t } : { k });
        } else if (id === 'fall') {
          // ohne Animation (ruhige Darstellung) gleich das Ergebnis
          if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) note();
          else tau = 0;
        } else if (id === 'zurueck') {
          tau = null;
          ctx.set(p.mode === 'namen' ? { ort: 0, hand: -1, n: EMPTY.names } : p.mode === 'stoff' ? { art: 0, g: 0, innen: -1 } : p.mode === 'feder' ? { krumm: false, dick: false, probe: EMPTY.tests } : p.mode === 'heben' ? { ab: 50, kg: 10 } : { t: 0, k: 0, fund: EMPTY.finds });
        }
      },
      draw(v, r, mode) {
        const put = (x: Record<string, number | string | boolean>) => ctx.set(x);
        if (mode === 'namen') drawNames(v, r, p.ort, p.n, p.hand);
        else if (mode === 'stoff') drawInside(v, r, p.art, p.g, p.innen, put);
        else if (mode === 'feder') drawSpring(v, r, p.krumm, p.dick, p.probe, tau);
        else if (mode === 'heben') drawLift(v, r, p.ab, p.kg, put);
        else drawAnimals(v, r, p.t, p.k, p.fund);
      },
    });
  },
});
