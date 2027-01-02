import { defineSimulation } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT } from '../../../sim-core/bio';
import { cellsAt, count, DAYS, nextWeight, ROUNDS, side, STEPS, tipOk, withTip } from './model';
import { drawIvf, drawPlants, drawSame, drawScales, drawSheep, drawTaskPic } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['erdbeer-auslaeufer', 'gewebekultur', 'kartoffel', 'kartoffel-keime', 'schaf-schwarzkopf', 'schaf-weiss', 'zellkerntransfer'];
const num = <K extends string>(key: K, de: string, en: string, min: number, max: number, def: number) => ({ key, type: 'number' as const, label: L(de, en), min, max, step: 1, default: def, control: false });
const flag = <K extends string>(key: K, de: string, en: string) => ({ key, type: 'boolean' as const, label: L(de, en), default: false, control: false });

/**
 * Klonen: Vermehrung ohne Befruchtung bei Pflanzen, Klonschaf, Vergleich von Klonen,
 * Zwillingen und Geschwistern, künstliche Befruchtung, Abwägen ohne Vorgabe.
 * Veränderte Gene stehen in `gentechnik-nutzen`, Zyklus und Schwangerschaft in `zyklus`.
 */
export default defineSimulation({
  id: 'klonen',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'pflanze', label: L('Pflanzen', 'Plants') },
        { value: 'schaf', label: L('Klonschaf', 'Cloned sheep') },
        { value: 'gleich', label: L('Gleich oder nicht?', 'Same or not?') },
        { value: 'ivf', label: L('Künstliche Befruchtung', 'In vitro fertilisation') },
        { value: 'waage', label: L('Abwägen', 'Weighing up') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'pflanze',
    },
    num('art', 'Art der Vermehrung', 'Kind of propagation', 0, 2, 0),
    num('g', 'Runden', 'Rounds', 0, ROUNDS, 2),
    flag('samen', 'Aus Samen', 'From seeds'),
    flag('kr', 'Krankheit', 'Disease'),
    num('s', 'Schritt beim Klonschaf', 'Step with the cloned sheep', 0, STEPS, 0),
    num('kern', 'Rasse: Kern', 'Breed: nucleus', 0, 1, 0),
    num('ei', 'Rasse: Eizelle', 'Breed: egg', 0, 1, 1),
    num('mutter', 'Rasse: Leihmutter', 'Breed: surrogate', 0, 1, 1),
    { key: 'tipp', type: 'text', label: L('Tipp', 'Guess'), default: '', maxLength: 1, control: false },
    num('paar', 'Paar', 'Pair', 0, 2, 0),
    { key: 'gl', type: 'text', label: L('Gleich oder verschieden', 'Same or different'), default: '---', maxLength: 3, control: false },
    num('b', 'Schritt der Befruchtung', 'Step of fertilisation', 0, 4, 0),
    flag('nadel', 'Mit der Nadel', 'With the needle'),
    num('wahl', 'Gewählte Eizelle', 'Chosen egg', -1, 2, -1),
    num('tag', 'Tag', 'Day', 1, DAYS, 1),
    num('fall', 'Fall', 'Case', 0, 3, 0),
    { key: 'k', type: 'text', label: L('Gewichte', 'Weights'), default: '000000', maxLength: 6, control: false },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'schritt', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('schaf', 'ivf') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('pflanze', 'schaf', 'gleich', 'ivf', 'waage') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'pflanze'
      ? L('Erhöhe die Runden. Lass dann eine Krankheit kommen und vergleiche mit Samen.', 'Increase the rounds. Then let a disease arrive and compare with seeds.')
      : v.mode === 'schaf'
        ? L('Tippe die Schafe an, gib einen Tipp ab und geh Schritt für Schritt weiter.', 'Tap the sheep, make a guess and go on step by step.')
        : v.mode === 'gleich'
          ? L('Vergleiche beide Tiere und entscheide in jeder Zeile.', 'Compare both animals and decide in each row.')
          : v.mode === 'ivf'
            ? L('Geh Schritt für Schritt weiter. Im dritten Schritt suchst du die befruchtete Eizelle.', 'Go on step by step. In the third step you look for the fertilised egg.')
            : v.mode === 'waage'
              ? L('Tippe ein Argument mehrmals an, um ihm mehr Gewicht zu geben.', 'Tap an argument several times to give it more weight.')
              : QUIZ_HINT,
  readouts: [
    { key: 'zahl', label: L('Nachkommen', 'Offspring'), spoiler: true },
    { key: 'schritt', label: L('Schritt', 'Step') },
    { key: 'richtig', label: L('Richtige Zeilen', 'Correct rows'), spoiler: true },
    { key: 'zellen', label: L('Zellen des Embryos', 'Cells of the embryo'), spoiler: true },
    { key: 'waage', label: L('Gewichte dafür : dagegen', 'Weights for : against') },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Ausläufer', 'Runners'), values: { mode: 'pflanze', art: 0, g: 2, samen: false, kr: false } },
    { id: 'krank', label: L('Krankheit im Klonbeet', 'Disease among clones'), values: { mode: 'pflanze', art: 1, g: 2, samen: false, kr: true } },
    { id: 'misch', label: L('Krankheit im gemischten Beet', 'Disease in a mixed bed'), values: { mode: 'pflanze', art: 1, g: 2, samen: true, kr: true } },
    { id: 'dolly', label: L('Wie bei Dolly', 'As with Dolly'), values: { mode: 'schaf', s: 0, kern: 0, ei: 1, mutter: 1, tipp: '' } },
    { id: 'zwilling', label: L('Zwillinge', 'Twins'), values: { mode: 'gleich', paar: 1, gl: '---' } },
    { id: 'vorkern', label: L('Befruchtet oder nicht?', 'Fertilised or not?'), values: { mode: 'ivf', b: 2, wahl: -1 } },
    { id: 'blase', label: L('Keimblase', 'Blastocyst'), values: { mode: 'ivf', b: 3, tag: 5 } },
    { id: 'art', label: L('Seltene Art klonen?', 'Clone a rare species?'), values: { mode: 'waage', fall: 2, k: '000000' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f),
      moving: (mode) => mode === 'ivf' && p.b === 1,
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        const i = Number.parseInt(k, 10);
        if (id === 'krank') ctx.set({ kr: !p.kr });
        else if (id.startsWith('art-')) ctx.set({ art: i });
        else if (id.startsWith('samen-')) ctx.set({ samen: i === 1 });
        // andere Tiere: Ablauf und Tipp beginnen von vorn
        else if (id.startsWith('tier-')) ctx.set({ s: 0, tipp: '', ...(i === 0 ? { kern: 1 - p.kern } : i === 1 ? { ei: 1 - p.ei } : { mutter: 1 - p.mutter }) });
        else if (id.startsWith('schritt-')) ctx.set({ s: i });
        else if (id.startsWith('phase-')) ctx.set({ b: i, wahl: -1 });
        else if (id.startsWith('tipp-')) ctx.set({ tipp: k });
        else if (id.startsWith('paar-')) ctx.set({ paar: i, gl: '---' });
        else if (id.startsWith('gl-')) ctx.set({ gl: withTip(p.gl, i, k.slice(-1)) });
        else if (id.startsWith('weg-')) ctx.set({ nadel: i === 1 });
        else if (id.startsWith('ei-')) ctx.set({ wahl: i });
        else if (id.startsWith('fall-')) ctx.set({ fall: i, k: '000000' });
        else if (id.startsWith('gew-')) ctx.set({ k: nextWeight(p.k, i) });
      },
      readouts(mode) {
        ctx.readout('zahl', mode === 'pflanze' ? ctx.fmt.num(count(p.art, p.g), 0) : null);
        ctx.readout('schritt', mode === 'schaf' ? `${p.s + 1}/${STEPS + 1}` : mode === 'ivf' ? `${p.b + 1}/5` : null);
        ctx.readout('richtig', mode === 'gleich' ? `${[0, 1, 2].filter((i) => tipOk(p.gl, p.paar, i) === true).length}/3` : null);
        ctx.readout('zellen', mode === 'ivf' && p.b === 3 ? ctx.fmt.num(cellsAt(p.tag), 0) : null);
        ctx.readout('waage', mode === 'waage' ? `${side(p.k, false)} : ${side(p.k, true)}` : null);
      },
      action(id) {
        if (id === 'schritt') ctx.set(p.mode === 'schaf' ? { s: p.s >= STEPS ? 0 : p.s + 1 } : { b: p.b >= 4 ? 0 : p.b + 1, wahl: -1 });
        else if (id === 'zurueck')
          ctx.set(
            p.mode === 'pflanze'
              ? { g: 0, samen: false, kr: false }
              : p.mode === 'schaf'
                ? { s: 0, tipp: '', kern: 0, ei: 1, mutter: 1 }
                : p.mode === 'gleich'
                  ? { gl: '---' }
                  : p.mode === 'ivf'
                    ? { b: 0, nadel: false, wahl: -1, tag: 1 }
                    : { k: '000000' },
          );
      },
      draw(v, r, mode) {
        const put = (x: Record<string, number | string | boolean>) => ctx.set(x);
        if (mode === 'pflanze') drawPlants(v, r, p.art, p.g, p.samen, p.kr, put);
        else if (mode === 'schaf') drawSheep(v, r, p.s, [p.kern, p.ei, p.mutter], p.tipp);
        else if (mode === 'gleich') drawSame(v, r, p.paar, p.gl);
        else if (mode === 'ivf') drawIvf(v, r, p.b, p.nadel, p.wahl, p.tag, put);
        else drawScales(v, r, p.fall, p.k);
      },
    });
  },
});
