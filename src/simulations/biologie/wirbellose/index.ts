import { defineSimulation } from '../../../sim-core';
import { bioStage, drawSorter, L, photoRow, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, sortNext, sortRight, T, withSortAnswer, type PanelView } from '../../../sim-core/bio';
import { ANIMALS, countLeft, GROUP_OF, GROUPS, INSIDE, leaves, LEGGED, legCount, LICE, MINUTES, mixed, ORGANS, run, TRIALS, WEEKS, WORMS_MAX, type Inside, type Legged, type Organ, type Trial } from './model';
import { ANIMAL_NAMES, CLUES, GROUP_NAMES, ORGAN_NAMES, TRIAL_NAMES } from './names';
import { drawCrawl, drawInner, drawJar, drawLegs, drawTrial } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const MOVING = ['beine', 'innen', 'kriechen', 'assel'];
const PHOTOS = [...ANIMALS, 'honigbiene', 'wurmglas'];
const ITEMS = ANIMALS.map((a) => ({ pic: a, name: ANIMAL_NAMES[a], clue: CLUES[a], group: GROUP_OF[a] }));
/** Körperring, der im Bild „Kriechen“ vergrößert wird (Nummer 12, ab 0 gezählt) */
const RING_NO = 11;

/**
 * Wirbellose Tiere: Gruppen, Beine der Gliederfüßer, Organe von vier Tieren, Kriechen des
 * Regenwurms, Wurmglas, Wahlversuch mit Kellerasseln, Aufgaben.
 * Insekten: `insekten`; Bestimmungsschlüssel: `bestimmen`; Nahrungsketten: `nahrungsnetz`.
 */
export default defineSimulation({
  id: 'wirbellose',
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
        { value: 'gruppen', label: L('Welche Gruppe?', 'Which group?') },
        { value: 'beine', label: L('Beine zählen', 'Counting legs') },
        { value: 'innen', label: L('Blick ins Innere', 'A look inside') },
        { value: 'kriechen', label: L('Wie der Regenwurm kriecht', 'How the earthworm creeps') },
        { value: 'glas', label: L('Das Regenwurmglas', 'The earthworm jar') },
        { value: 'assel', label: L('Versuch mit Asseln', 'Woodlouse experiment') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'gruppen',
    },
    { key: 'tier', type: 'number', label: L('Tier', 'Animal'), min: 1, max: ANIMALS.length, step: 1, default: 1, visibleIf: is('gruppen') },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'assignment'), default: '', maxLength: ANIMALS.length, control: false },
    { key: 'gang', type: 'choice', label: L('Gliederfüßer', 'Arthropod'), options: LEGGED.map((k) => ({ value: k, label: ANIMAL_NAMES[k] })), default: 'kreuzspinne', visibleIf: is('beine') },
    { key: 'wer', type: 'choice', label: L('Tier', 'Animal'), options: INSIDE.map((k) => ({ value: k, label: ANIMAL_NAMES[k] })), default: 'regenwurm', visibleIf: is('innen') },
    { key: 'organ', type: 'choice', label: L('Organe', 'Organs'), options: ORGANS.map((k) => ({ value: k, label: ORGAN_NAMES[k] })), default: 'atmung', visibleIf: is('innen') },
    { key: 'lauf', type: 'boolean', label: L('Wurm kriecht', 'Worm is creeping'), default: true, visibleIf: is('kriechen') },
    { key: 'halt', type: 'boolean', label: L('Borsten finden Halt', 'Bristles find a hold'), default: true, visibleIf: is('kriechen') },
    { key: 'welle', type: 'number', label: L('Wellen von Hand', 'Waves by hand'), min: 0, max: 4, step: 0.05, default: 0.2, visibleIf: (v) => v.mode === 'kriechen' && v.lauf === false },
    { key: 'wurm', type: 'number', label: L('Regenwürmer im Glas', 'Earthworms in the jar'), min: 0, max: WORMS_MAX, step: 1, default: 5, visibleIf: is('glas') },
    { key: 'woche', type: 'number', label: L('Wochen', 'Weeks'), min: 0, max: WEEKS, step: 1, default: 6, visibleIf: is('glas') },
    { key: 'versuch', type: 'choice', label: L('Die zwei Seiten', 'The two sides'), options: TRIALS.map((k) => ({ value: k, label: TRIAL_NAMES[k] })), default: 'feucht', visibleIf: is('assel') },
    { key: 'min', type: 'number', label: L('Minute', 'Minute'), min: 0, max: MINUTES, step: 1, default: 0, visibleIf: is('assel') },
    { key: 'lauf2', type: 'number', label: L('Durchgang Nr.', 'Run no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: is('assel') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'weiter', label: L('Nächstes Tier', 'Next animal'), primary: true, visibleIf: is('gruppen') },
    { id: 'neu', label: L('Von vorn', 'Start again'), visibleIf: is('gruppen') },
    { id: 'zeit', label: L('Zwei Wochen weiter', 'Two weeks on'), primary: true, visibleIf: is('glas') },
    { id: 'start', label: L('Versuch ablaufen lassen', 'Run the experiment'), primary: true, visibleIf: is('assel') },
    { id: 'nochmal', label: L('Neuer Durchgang', 'New run'), visibleIf: is('assel') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'gruppen'
      ? L('Lies die Merkmale und tippe die passende Gruppe an.', 'Read the features and tap the right group.')
      : v.mode === 'beine'
        ? L('Wechsle das Tier und vergleiche Beine und Fühler.', 'Switch the animal and compare legs and antennae.')
        : v.mode === 'innen'
          ? L('Wähle ein Organ und wechsle dann das Tier.', 'Choose an organ, then switch the animal.')
          : v.mode === 'kriechen'
            ? L('Halte den Wurm an und schiebe die Wellen von Hand.', 'Stop the worm and move the waves by hand.')
            : v.mode === 'glas'
              ? L('Ziehe im Diagramm durch die Wochen und ändere die Zahl der Würmer.', 'Drag through the weeks in the diagram and change the number of worms.')
              : v.mode === 'assel'
                ? L('Lass den Versuch laufen. Wiederhole ihn und vergleiche mit zwei gleichen Seiten.', 'Run the experiment. Repeat it and compare with two identical sides.')
                : QUIZ_HINT,
  readouts: [
    { key: 'richtig', label: L('Richtig zugeordnet', 'Assigned correctly'), spoiler: true },
    { key: 'beine', label: L('Laufbeine', 'Walking legs'), spoiler: true },
    { key: 'misch', label: L('Erde durchmischt', 'Soil mixed'), spoiler: true },
    { key: 'laub', label: L('Laub übrig', 'Leaves left'), spoiler: true },
    { key: 'links', label: L('Asseln links', 'Woodlice on the left'), spoiler: true },
    { key: 'rechts', label: L('Asseln rechts', 'Woodlice on the right'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Zwölf Tiere ordnen', 'Sorting twelve animals'), values: { mode: 'gruppen', tier: 1 } },
    { id: 'assel', label: L('Ein Krebs an Land', 'A crustacean on land'), values: { mode: 'gruppen', tier: 9 } },
    { id: 'tausend', label: L('Hundert Füße?', 'A hundred feet?'), values: { mode: 'beine', gang: 'hundertfuesser' } },
    { id: 'haut', label: L('Atmen mit der Haut', 'Breathing with the skin'), values: { mode: 'innen', wer: 'regenwurm', organ: 'atmung' } },
    { id: 'lunge', label: L('Lunge im Schneckenhaus', 'A lung in the snail shell'), values: { mode: 'innen', wer: 'weinbergschnecke', organ: 'atmung' } },
    { id: 'welle', label: L('Wellen von Hand', 'Waves by hand'), values: { mode: 'kriechen', lauf: false, welle: 0.2, halt: true } },
    { id: 'rutsch', label: L('Regenwurm auf Glas', 'Earthworm on glass'), values: { mode: 'kriechen', lauf: true, halt: false } },
    { id: 'glas', label: L('Zehn Würmer, zwölf Wochen', 'Ten worms, twelve weeks'), values: { mode: 'glas', wurm: 10, woche: 12 } },
    { id: 'feucht', label: L('Feucht oder trocken?', 'Damp or dry?'), values: { mode: 'assel', versuch: 'feucht', min: 15, lauf2: 1 } },
    { id: 'kontrolle', label: L('Kontrollversuch', 'Control experiment'), values: { mode: 'assel', versuch: 'gleich', min: 15, lauf2: 1 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    let shown = p.min;
    const pct = (x: number) => `${ctx.fmt.num(Math.round(100 * x))} %`;
    const groups = (v: PanelView) => GROUPS.map((k, i) => ({ key: k, name: GROUP_NAMES[k], color: v.th.series[i % v.th.series.length]! }));
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => photoRow(v, r, f.pics),
      moving: (mode) => MOVING.includes(mode),
      tick(dt) {
        const d = p.min - shown;
        shown = Math.abs(d) < 0.01 ? p.min : shown + Math.sign(d) * Math.min(Math.abs(d), dt * (Math.abs(d) > 2 ? 3 : 1.2));
      },
      update(changed, _source, { fresh, entered }) {
        if (fresh || entered || changed.has('versuch') || changed.has('lauf2')) shown = p.min;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('zu-')) {
          const i = p.tier - 1;
          ctx.set({ zu: withSortAnswer(p.zu, i, k) });
          if (!ctx.hidden) ctx.announce(ctx.t(k === ITEMS[i]!.group ? 'sayRight' : 'sayWrong'));
        } else if (id.startsWith('ding-')) ctx.set({ tier: Number(k) });
        else if (id.startsWith('gang-')) ctx.set({ gang: k as Legged });
        else if (id.startsWith('wer-')) ctx.set({ wer: k as Inside });
        else if (id.startsWith('organ-')) ctx.set({ organ: k as Organ });
        else if (id.startsWith('versuch-')) ctx.set({ versuch: k as Trial, min: 0 });
      },
      readouts(mode) {
        const left = mode === 'assel' ? countLeft(run(p.versuch as Trial, p.lauf2)[p.min]!) : 0;
        ctx.readout('richtig', mode === 'gruppen' ? ctx.t('ofTwelve').replace('#', String(sortRight(ITEMS, p.zu))) : null);
        ctx.readout('beine', mode === 'beine' ? String(legCount(p.gang as Legged)) : null);
        ctx.readout('misch', mode === 'glas' ? pct(mixed(p.wurm, p.woche)) : null);
        ctx.readout('laub', mode === 'glas' ? pct(leaves(p.wurm, p.woche)) : null);
        ctx.readout('links', mode === 'assel' ? String(left) : null);
        ctx.readout('rechts', mode === 'assel' ? String(LICE - left) : null);
      },
      action(id) {
        if (id === 'weiter') ctx.set({ tier: sortNext(ITEMS, p.zu, p.tier - 1, ctx.hidden) + 1 });
        else if (id === 'neu') ctx.set({ zu: '', tier: 1 });
        else if (id === 'zeit') ctx.set({ woche: p.woche >= WEEKS ? 0 : Math.min(WEEKS, p.woche + 2) });
        else if (id === 'start') {
          if (p.min >= MINUTES) shown = 0;
          ctx.set({ min: MINUTES });
        } else if (id === 'nochmal') {
          ctx.set({ lauf2: (p.lauf2 % 99) + 1, min: 0 });
          shown = 0;
        }
      },
      draw(v, r, mode) {
        if (mode === 'gruppen')
          drawSorter(v, r, ITEMS, groups(v), p.tier - 1, p.zu, {
            all: T(v, 'Alle zwölf Tiere', 'All twelve animals'),
            right: T(v, `${sortRight(ITEMS, p.zu)} von 12 richtig`, `${sortRight(ITEMS, p.zu)} of 12 correct`),
            ok: T(v, 'Stimmt.', 'Correct.'),
            no: T(v, 'Noch nicht. Lies die Merkmale noch einmal.', 'Not yet. Read the features again.'),
            think: T(v, 'Welches Merkmal ist entscheidend?', 'Which feature is decisive?'),
          });
        else if (mode === 'beine') drawLegs(v, r, p.gang as Legged);
        else if (mode === 'innen') drawInner(v, r, p.wer as Inside, p.organ as Organ);
        else if (mode === 'kriechen') drawCrawl(v, r, p.welle + (p.lauf && !v.still ? v.time * 0.3 : 0), p.halt, RING_NO);
        else if (mode === 'glas') drawJar(v, r, p.wurm, p.woche, (woche) => ctx.set({ woche }));
        else drawTrial(v, r, p.versuch as Trial, p.lauf2, v.still ? p.min : Math.round(shown), v.still ? p.min : shown, (min) => { shown = min; ctx.set({ min }); });
      },
    });
  },
});
