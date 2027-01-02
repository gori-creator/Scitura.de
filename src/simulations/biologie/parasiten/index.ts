import { defineSimulation } from '../../../sim-core';
import { bioStage, drawSorter, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, sortAnswer, sortNext, sortRight, T, withSortAnswer } from '../../../sim-core/bio';
import { brushes, closed, GENERATIONS, HOSTS, likeness, rejects, sitAt, STAGES } from './model';
import { drawCuckoo, drawCycle, drawMistletoe, drawTaskPic, drawTick, groupsOf, PAIRS } from './scene';
import { STRINGS } from './strings';
import { makeTask } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));
const PHOTOS = ['bandwurm', 'zecke', 'mistel', 'kuckucksnest', 'floh', 'kopflaus', 'rind', 'person-vorne', 'waldmaus', 'amsel', 'hund', 'reh', 'honigbiene', 'wurzelknoellchen', 'steinpilz', 'ameise', 'luchs', 'marienkaefer', 'waldkauz', 'hecht'];
const num = <K extends string>(key: K, de: string, en: string, min: number, max: number, step: number, def: number) => ({ key, type: 'number' as const, label: L(de, en), min, max, step, default: def, control: false as const });
const text = <K extends string>(key: K, de: string, en: string, maxLength: number) => ({ key, type: 'text' as const, label: L(de, en), default: '', maxLength, control: false as const });

/**
 * Parasiten und ihre Wirte: Bandwurm, Zecke, Mistel, Kuckuck, Beziehungen ordnen.
 * Räuber und Beute im Zahlenverlauf: `raeuber-beute`; Knöllchen: `stickstoffkreislauf`; Baum und Pilz: `wald`.
 */
export default defineSimulation({
  id: 'parasiten',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  animated: true,
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'band', label: L('Bandwurm', 'Tapeworm') },
        { value: 'zecke', label: L('Zecke', 'Tick') },
        { value: 'mistel', label: L('Mistel', 'Mistletoe') },
        { value: 'kuckuck', label: L('Kuckuck', 'Cuckoo') },
        { value: 'bezieh', label: L('Wem nützt es?', 'Who benefits?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'band',
    },
    num('s', 'Station', 'Station', 0, 3, 1, 0),
    num('stopp', 'Sperre', 'Block', 0, 4, 1, 0),
    num('stufe', 'Lebensstufe', 'Life stage', 0, 3, 1, 1),
    num('hoehe', 'Höhe am Halm', 'Height on the blade', 1, 120, 1, 15),
    num('tier', 'Tier', 'Animal', 0, 3, 1, 0),
    num('art', 'Pflanze', 'Plant', 0, 1, 1, 0),
    num('licht', 'Licht', 'Light', 0, 100, 5, 70),
    num('wirt', 'Wirtsvogel', 'Host bird', 0, 1, 1, 0),
    num('aehn', 'Ähnlichkeit am Anfang', 'Likeness at the start', 0, 100, 5, 20),
    num('gen', 'Generation', 'Generation', 0, GENERATIONS, 1, 0),
    num('ding', 'Paar', 'Pair', 1, PAIRS.length, 1, 1),
    text('zu', 'Zuordnung', 'Assignment', PAIRS.length),
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'station', label: L('Nächste Station', 'Next station'), primary: true, visibleIf: is('band') },
    { id: 'stufe', label: L('Nächste Stufe', 'Next stage'), primary: true, visibleIf: is('zecke') },
    { id: 'zehn', label: L('Zehn Generationen weiter', 'Ten generations on'), primary: true, visibleIf: is('kuckuck') },
    { id: 'paar', label: L('Nächstes Paar', 'Next pair'), primary: true, visibleIf: is('bezieh') },
    { id: 'zurueck', label: L('Von vorn', 'Start again'), visibleIf: is('band', 'zecke', 'mistel', 'kuckuck', 'bezieh') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'band'
      ? L('Folge dem Kreis von Station zu Station. Sperre dann eine Stelle.', 'Follow the cycle from station to station. Then block one point.')
      : v.mode === 'zecke'
        ? L('Zieh die Zecke am Halm hoch und runter. Wechsle dann die Lebensstufe.', 'Drag the tick up and down the blade. Then change the life stage.')
        : v.mode === 'mistel'
          ? L('Ändere das Licht und vergleiche beide Pflanzen.', 'Change the light and compare both plants.')
          : v.mode === 'kuckuck'
            ? L('Zieh am Punkt im Diagramm und schau ins Nest. Wechsle dann den Wirt.', 'Drag the point in the diagram and look into the nest. Then change the host.')
            : v.mode === 'bezieh'
              ? L('Wer hat einen Nutzen, wer einen Schaden? Wähle die Beziehung.', 'Who benefits, who is harmed? Choose the relationship.')
              : QUIZ_HINT,
  readouts: [
    { key: 'kreis', label: L('Kreislauf', 'Cycle'), spoiler: true },
    { key: 'tiere', label: L('Tiere, die sie abstreifen', 'Animals that brush against it'), spoiler: true },
    { key: 'entfernt', label: L('Entfernte Kuckuckseier', 'Removed cuckoo eggs'), spoiler: true },
    { key: 'richtig', label: L('Richtig zugeordnet', 'Correctly sorted'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Kreislauf', 'Life cycle'), values: { mode: 'band', s: 0, stopp: 0 } },
    { id: 'rind', label: L('Finnen im Rind', 'Bladder worms in cattle'), values: { mode: 'band', s: 2, stopp: 0 } },
    { id: 'klo', label: L('Toilette statt Weide', 'Toilet, not pasture'), values: { mode: 'band', s: 1, stopp: 1 } },
    { id: 'larve', label: L('Larve am Boden', 'Larva near the ground'), values: { mode: 'zecke', stufe: 1, hoehe: 5, tier: 0 } },
    { id: 'hoch', label: L('Zecke ganz oben', 'Tick at the top'), values: { mode: 'zecke', stufe: 3, hoehe: 110, tier: 3 } },
    { id: 'mistel', label: L('Mistel im Licht', 'Mistletoe in the light'), values: { mode: 'mistel', art: 0, licht: 90 } },
    { id: 'blass', label: L('Ohne Blattgrün', 'Without chlorophyll'), values: { mode: 'mistel', art: 1, licht: 90 } },
    { id: 'kuckuck', label: L('Nach 20 Generationen', 'After 20 generations'), values: { mode: 'kuckuck', wirt: 0, aehn: 20, gen: 20 } },
    { id: 'braunelle', label: L('Wirt ohne Abwehr', 'Host without defence'), values: { mode: 'kuckuck', wirt: 1, aehn: 20, gen: 20 } },
    { id: 'bezieh', label: L('Beziehungen ordnen', 'Sorting relationships'), values: { mode: 'bezieh', ding: 1, zu: '' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: (v, r, f) => drawTaskPic(v, r, f),
      moving: (mode) => mode === 'band' || mode === 'mistel',
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        const i = Number(k);
        if (id.startsWith('band-')) ctx.set({ s: i });
        else if (id.startsWith('stopp-')) ctx.set({ stopp: p.stopp === i ? 0 : i });
        else if (id.startsWith('stufe-')) ctx.set({ stufe: i });
        else if (id.startsWith('tier-')) ctx.set({ tier: i });
        else if (id.startsWith('art-')) ctx.set({ art: i });
        else if (id.startsWith('wirt-')) ctx.set({ wirt: i });
        else if (id.startsWith('ding-')) ctx.set({ ding: i });
        else if (id.startsWith('zu-')) ctx.set({ zu: withSortAnswer(p.zu, p.ding - 1, k) });
      },
      readouts(mode) {
        ctx.readout('kreis', mode === 'band' ? (closed(p.stopp) ? L('läuft', 'goes on') : L('unterbrochen', 'interrupted'))[ctx.lang] : null);
        ctx.readout('tiere', mode === 'zecke' ? (p.stufe === 0 ? '–' : `${HOSTS.filter((_, i) => brushes(i, sitAt(p.stufe, p.hoehe))).length}/${HOSTS.length}`) : null);
        ctx.readout('entfernt', mode === 'kuckuck' ? `${ctx.fmt.num(100 * rejects(p.wirt, likeness(p.wirt, p.aehn / 100)[p.gen]!), 0)} %` : null);
        ctx.readout('richtig', mode === 'bezieh' ? `${sortRight(PAIRS, p.zu)}/${PAIRS.length}` : null);
      },
      action(id) {
        if (id === 'station') ctx.set({ s: (p.s + 1) % 4 });
        else if (id === 'stufe') ctx.set({ stufe: (p.stufe + 1) % STAGES.length });
        else if (id === 'zehn') ctx.set({ gen: p.gen >= GENERATIONS ? 0 : Math.min(GENERATIONS, p.gen + 10) });
        else if (id === 'paar') ctx.set({ ding: sortNext(PAIRS, p.zu, p.ding - 1, ctx.hidden) + 1 });
        else if (id === 'zurueck') ctx.set(p.mode === 'band' ? { s: 0, stopp: 0 } : p.mode === 'zecke' ? { stufe: 1, hoehe: 15, tier: 0 } : p.mode === 'mistel' ? { art: 0, licht: 70 } : p.mode === 'kuckuck' ? { wirt: 0, aehn: 20, gen: 0 } : { ding: 1, zu: '' });
      },
      draw(v, r, mode) {
        const put = (x: Record<string, number | string | boolean>) => ctx.set(x);
        if (mode === 'band') drawCycle(v, r, p.s, p.stopp);
        else if (mode === 'zecke') drawTick(v, r, p.stufe, p.hoehe, p.tier, put);
        else if (mode === 'mistel') drawMistletoe(v, r, p.art, p.licht, put);
        else if (mode === 'kuckuck') drawCuckoo(v, r, p.aehn, p.wirt, p.gen, put);
        else {
          const done = PAIRS.filter((_, i) => sortAnswer(p.zu, i)).length;
          const good = sortRight(PAIRS, p.zu);
          const k = sortAnswer(p.zu, p.ding - 1);
          const why = k === null ? '' : { p: T(v, 'einer nutzt, der andere leidet', 'one benefits, the other is harmed'), s: T(v, 'beide haben einen Nutzen', 'both benefit'), r: T(v, 'einer wird getötet', 'one is killed') }[PAIRS[p.ding - 1]!.group] ?? '';
          drawSorter(v, r, PAIRS, groupsOf(v), p.ding - 1, p.zu, {
            all: T(v, `${done} von ${PAIRS.length} zugeordnet`, `${done} of ${PAIRS.length} sorted`),
            right: T(v, `${good} von ${PAIRS.length} richtig`, `${good} of ${PAIRS.length} correct`),
            ok: T(v, `Richtig: ${why}.`, `Correct: ${why}.`),
            no: T(v, 'Noch nicht. Wem nützt es, wem schadet es?', 'Not yet. Who benefits, who is harmed?'),
            think: T(v, 'Begründe deine Wahl.', 'Give reasons for your choice.'),
          });
        }
      },
    });
  },
});
