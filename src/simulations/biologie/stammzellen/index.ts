import { defineSimulation, joinThousands, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { icon } from './draw';
import { ALL_FACTORS, ANIMALS, assign, CARDS, CUTS, factorBits, generation, GOALS, ipsRange, ipsResult, MARK_MAX, POTENCY, course, fate, startOf, stageAt, STARTS, T_MAX, toggle, VALUES, type Animal, type Cut, type Goal, type Start } from './model';
import { ANIMAL, ARGUMENTS, CUT, GOAL, POT, STAGE, START } from './names';
import { drawDevelopment, stagePicture } from './scene-entw';
import { drawEthics } from './scene-ethik';
import { drawReprogramming } from './scene-ips';
import { drawPotency } from './scene-potenz';
import { drawRegeneration } from './scene-regen';
import { drawSwitch } from './scene-schalter';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

/** Dauer der Bewegung je Ansicht in Sekunden */
const DURATION: Record<string, number> = { potenz: 2.5, schalter: 6, ips: 5 };

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  const box: Rect = { x: r.x + 8, y: r.y + 6, w: r.w - 16, h: r.h - 12 };
  if ('stage' in f) stagePicture(v, box, f.stage, 0, 0, false);
  else if ('cell' in f) icon(v, f.cell, box.x + box.w / 2, box.y + box.h / 2, Math.min(box.w, box.h) * 0.38);
  else photo(v, f.photo, box);
};

/**
 * Stammzellen und Entwicklung: frühe Entwicklung, Potenz, Genschalter, iPS-Zellen,
 * Nachwachsen und Abwägen. Zellkerntransfer: `klonen`, Operons: `genregulation`,
 * Methylierung: `epigenetik`.
 */
export default defineSimulation({
  id: 'stammzellen',
  layout: { aspect: 1.5, aspectNarrow: 0.42 },
  animated: true,
  animatedIf: (v) => String(v.mode) in DURATION,
  images: {
    frosch: 'froschlaich.webp',
    nabel: 'nabelschnurblut.webp',
    planarie: 'planarie.webp',
    axolotl: 'axolotl.webp',
    stickstoff: 'stickstoffgefaess.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'entw', label: L('Von der Eizelle zum Gewebe', 'From egg to tissue') },
        { value: 'potenz', label: L('Potenz', 'Potency') },
        { value: 'schalter', label: L('Genschalter', 'Gene switch') },
        { value: 'ips', label: L('Zurück auf Anfang', 'Back to the start') },
        { value: 'regen', label: L('Nachwachsen', 'Regrowth') },
        { value: 'ethik', label: L('Abwägen', 'Weighing up') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'entw',
    },
    { key: 't', type: 'number', label: L('Tag', 'Day'), min: 0, max: T_MAX, step: 1, default: 3, visibleIf: is('entw') },
    { key: 'm', type: 'number', label: L('Markierte Zelle (0 = keine)', 'Marked cell (0 = none)'), min: 0, max: MARK_MAX, step: 1, default: 0, visibleIf: is('entw') },
    { key: 'z', type: 'choice', label: L('Startzelle', 'Starting cell'), options: STARTS.map((s) => ({ value: s, label: START[s] })), default: 'es', visibleIf: is('potenz') },
    { key: 'ziel', type: 'choice', label: L('Ziel', 'Goal'), options: GOALS.map((s) => ({ value: s, label: GOAL[s] })), default: 'rot', visibleIf: is('potenz') },
    { key: 'sig', type: 'number', label: L('Signal (− nach B, + nach A)', 'Signal (− towards B, + towards A)'), min: -10, max: 10, step: 1, default: 10, visibleIf: is('schalter') },
    { key: 'a', type: 'boolean', label: L('Gen A an', 'Gene A on'), default: true, visibleIf: is('schalter') },
    { key: 'b', type: 'boolean', label: L('Gen B an', 'Gene B on'), default: true, visibleIf: is('schalter') },
    { key: 'f', type: 'text', label: L('Faktoren', 'Factors'), default: '0000', maxLength: 4, control: false },
    { key: 'tier', type: 'choice', label: L('Lebewesen', 'Organism'), options: ANIMALS.map((a) => ({ value: a, label: ANIMAL[a] })), default: 'planarie', visibleIf: is('regen') },
    { key: 'schnitt', type: 'choice', label: L('Schnitt', 'Cut'), options: CUTS.map((c) => ({ value: c, label: CUT[c] })), default: 'quer', visibleIf: (v) => v.mode === 'regen' && v.tier === 'planarie' },
    { key: 'tief', type: 'boolean', label: L('Tiefe Wunde', 'Deep wound'), default: false, visibleIf: (v) => v.mode === 'regen' && v.tier === 'haut' },
    { key: 'w', type: 'number', label: L('Fortschritt', 'Progress'), unit: '%', min: 0, max: 100, step: 1, default: 50, visibleIf: is('regen') },
    { key: 'k', type: 'number', label: L('Argumentkarte', 'Argument card'), min: 1, max: CARDS + 1, step: 1, default: 1, visibleIf: is('ethik') },
    { key: 'o', type: 'text', label: L('Zuordnungen', 'Assignments'), default: '------', maxLength: CARDS, control: false },
    ...VALUES.map((_, i) => ({ key: `g${i + 1}` as 'g1' | 'g2' | 'g3' | 'g4', type: 'number' as const, label: [L('Gewicht: Schutz', 'Weight: protection'), L('Gewicht: Heilen', 'Weight: healing'), L('Gewicht: Freiheit', 'Weight: freedom'), L('Gewicht: Ehrlichkeit', 'Weight: honesty')][i]!, min: 0, max: 5, step: 1, default: 3, control: false as const })),
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'step', label: L('Nächstes Stadium', 'Next stage'), primary: true, visibleIf: is('entw') },
    { id: 'again', label: L('Noch einmal', 'Again'), primary: true, visibleIf: is('potenz', 'schalter', 'ips') },
    { id: 'clear', label: L('Faktoren entfernen', 'Remove factors'), visibleIf: is('ips') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'entw'
      ? L('Ziehe die Zeit und tippe eine Zelle an, um ihre Nachkommen zu verfolgen.', 'Drag through time and tap a cell to follow its descendants.')
      : v.mode === 'potenz'
        ? L('Wähle die Startzelle und tippe ein Ziel an.', 'Choose the starting cell and tap a goal.')
        : v.mode === 'schalter'
          ? L('Gib ein Signal oder schalte ein Gen ab.', 'Give a signal or switch off a gene.')
          : v.mode === 'ips'
            ? L('Tippe die Faktoren an.', 'Tap the factors.')
            : v.mode === 'regen'
              ? L('Wähle das Lebewesen und ziehe die Zeit.', 'Choose the organism and drag through time.')
              : v.mode === 'ethik'
                ? L('Ordne jedes Argument einem Wert zu und setze deine Gewichte.', 'Assign each argument to a value and set your weights.')
                : QUIZ_HINT,
  readouts: [
    { key: 'stadium', label: L('Stadium', 'Stage'), spoiler: true },
    { key: 'zellen', label: L('Zellen', 'Cells'), spoiler: true },
    { key: 'potenz', label: L('Potenz', 'Potency'), spoiler: true },
    { key: 'schalter', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'ips', label: L('iPS je 1 Mio. Zellen', 'iPS per 1 million cells'), spoiler: true },
    { key: 'argument', label: L('Argument', 'Argument') },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'zygote', label: L('Befruchtete Eizelle', 'Fertilised egg'), values: { mode: 'entw', t: 0, m: 0 } },
    { id: 'markiert', label: L('Eine von zwei Zellen markiert', 'One of two cells marked'), values: { mode: 'entw', t: 3, m: 2 } },
    { id: 'blasto', label: L('Blastozyste', 'Blastocyst'), values: { mode: 'entw', t: 5, m: 2 } },
    { id: 'keimblaetter', label: L('Drei Keimblätter', 'Three germ layers'), values: { mode: 'entw', t: 18 } },
    { id: 'zygotebahn', label: L('Alle Wege der Zygote', 'All paths of the zygote'), values: { mode: 'potenz', z: 'zygote', ziel: 'mutterkuchen' } },
    { id: 'blutbahn', label: L('Blutstammzelle', 'Blood stem cell'), values: { mode: 'potenz', z: 'blut', ziel: 'rot' } },
    { id: 'keinweg', label: L('Kein Weg', 'No way there'), values: { mode: 'potenz', z: 'blut', ziel: 'nerv' } },
    { id: 'signala', label: L('Signal nach A', 'Signal towards A'), values: { mode: 'schalter', sig: 10, a: true, b: true } },
    { id: 'signalb', label: L('Signal nach B', 'Signal towards B'), values: { mode: 'schalter', sig: -10, a: true, b: true } },
    { id: 'labil', label: L('Ohne Signal: labil', 'No signal: unstable'), values: { mode: 'schalter', sig: 0, a: true, b: true } },
    { id: 'faktoren', label: L('Alle vier Faktoren', 'All four factors'), values: { mode: 'ips', f: ALL_FACTORS } },
    { id: 'planarie', label: L('Planarie geteilt', 'Planarian cut'), values: { mode: 'regen', tier: 'planarie', schnitt: 'drei', w: 60 } },
    { id: 'bein', label: L('Axolotl-Bein', 'Axolotl leg'), values: { mode: 'regen', tier: 'axolotl', w: 70 } },
    { id: 'narbe', label: L('Tiefe Wunde', 'Deep wound'), values: { mode: 'regen', tier: 'haut', tief: true, w: 100 } },
    { id: 'abwaegen', label: L('Argumente abwägen', 'Weigh the arguments'), values: { mode: 'ethik', k: 1 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const lang = ctx.lang === 'en' ? 'en' : 'de';
    /** Sekunden seit der letzten Änderung in einer bewegten Ansicht */
    let since = 0;
    const progress = (still: boolean) => (still ? 1 : Math.min(1, since / (DURATION[p.mode] ?? 1)));
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode in DURATION,
      tick(dt) {
        since += dt;
      },
      reset() {
        since = 0;
      },
      update(changed, source) {
        // „2.000“ oder „2 000“ als Zahl gelten lassen, nicht als 2
        if (source === 'input' && changed.has('antwort')) {
          const s = joinThousands(p.antwort, makeTask(p.nr, p.niv === 'erhoeht' ? 'erhoeht' : 'grund').answer);
          if (s !== p.antwort) ctx.set({ antwort: s });
        }
        if (['mode', 'z', 'ziel', 'sig', 'a', 'b', 'f'].some((k) => changed.has(k as never))) {
          since = 0;
        }
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (p.mode === 'entw') ctx.set({ m: p.m === Number(k) ? 0 : Number(k) });
        else if (id.startsWith('z-')) ctx.set({ z: k as Start });
        else if (id.startsWith('ziel-')) {
          ctx.set({ ziel: k as Goal });
          since = 0;
        } else if (id.startsWith('sig-')) ctx.set({ sig: Number(k) });
        else if (id === 'gen-a') ctx.set({ a: !p.a });
        else if (id === 'gen-b') ctx.set({ b: !p.b });
        else if (id.startsWith('f-')) ctx.set({ f: toggle(p.f, Number(k)) });
        else if (id.startsWith('tier-')) ctx.set({ tier: k as Animal });
        else if (id.startsWith('cut-')) ctx.set({ schnitt: k as Cut });
        else if (id.startsWith('deep-')) ctx.set({ tief: k === '1' });
        else if (id.startsWith('k-')) ctx.set({ k: Number(k) });
        else if (id.startsWith('o-')) ctx.set({ o: assign(p.o, p.k - 1, Number(k)) });
        else if (id.startsWith('g-')) {
          const [n, value] = k.split('-').map(Number) as [number, number];
          ctx.set({ [`g${n + 1}`]: value } as Partial<typeof p>);
        }
      },
      action(id) {
        if (id === 'step') {
          const now = stageAt(p.t);
          const next = now === 'einnistung' ? 15 : now === 'blaetter' ? 0 : now === 'blasto' ? 8 : p.t + 1;
          ctx.set({ t: next });
          ctx.announce(ctx.hidden ? '' : STAGE[stageAt(next)][lang]);
        } else if (id === 'again') {
          since = 0;
        } else if (id === 'clear') ctx.set({ f: '0000' });
      },
      readouts(mode) {
        const stage = stageAt(p.t);
        const gen = generation(stage);
        const end = course(startOf(p.sig), p.a, p.b).at(-1)!;
        const [lo, hi] = ipsRange(1_000_000);
        const result = fate(end);
        ctx.readout('stadium', mode === 'entw' ? STAGE[stage][lang] : null);
        ctx.readout('zellen', mode === 'entw' && gen !== null ? String(2 ** gen) : null);
        ctx.readout('potenz', mode === 'potenz' ? POT[POTENCY[p.z as Start]][lang] : null);
        ctx.readout('schalter', mode === 'schalter' ? (result === 'offen' ? (lang === 'de' ? 'unentschieden' : 'undecided') : `${lang === 'de' ? 'Zelltyp' : 'cell type'} ${result}`) : null);
        ctx.readout('ips', mode === 'ips' ? (ipsResult(factorBits(p.f)) === 'alle' ? `${ctx.fmt.num(lo, 0)}–${ctx.fmt.num(hi, 0)}` : '–') : null);
        ctx.readout('argument', mode === 'ethik' ? (p.k <= ARGUMENTS.length ? `${p.k} / ${ARGUMENTS.length}` : null) : null);
      },
      draw(v, r, mode) {
        const run = progress(v.still);
        if (mode === 'entw') drawDevelopment(v, r, { t: p.t, mark: p.m, setT: (t) => ctx.set({ t }) });
        else if (mode === 'potenz') drawPotency(v, r, { z: p.z as Start, ziel: p.ziel as Goal, roll: run });
        else if (mode === 'schalter') drawSwitch(v, r, { onA: p.a, onB: p.b, sig: p.sig, run });
        else if (mode === 'ips') drawReprogramming(v, r, { f: p.f, run });
        else if (mode === 'regen') drawRegeneration(v, r, { animal: p.tier as Animal, cut: p.schnitt as Cut, deep: p.tief, w: p.w, setW: (w) => ctx.set({ w }) });
        else drawEthics(v, r, { k: p.k, o: p.o, weights: [p.g1, p.g2, p.g3, p.g4] });
      },
    });
  },
});
