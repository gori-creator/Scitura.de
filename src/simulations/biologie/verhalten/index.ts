import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { answer, bell, CASES, cleanTrials, climb, drops, H_MAX, H_MIN, imprint, MAX_TRIALS, nextOpen, ORIGIN, PECKS, REWARDS, SPOT_KEY, SPOTS, tested, times, TRIALS, withAnswer, type Origin, type Reward, type Spot } from './model';
import { REWARD_NAMES, SPOT_NAMES } from './names';
import { drawDummy, drawImprint, drawOrigin, type Target } from './scene-angeboren';
import { drawBell, drawCosts, drawReward } from './scene-lernen';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const PHOTOS = ['amsel', 'ball', 'blaumeise', 'honigbiene', 'hund', 'katze', 'kohlmeise', 'rabenkraehe', 'schnecke', 'spinne', 'ente-weibchen', 'walnuss', 'eichhoernchen', 'entenkueken', 'moewenkueken'];
const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  photo(v, f.pic, { x: r.x + 12, y: r.y + 12, w: r.w - 24, h: r.h - 24 });
};

/**
 * Verhalten bei Tieren: angeboren und erlernt, Attrappenversuch, Prägung, klassische
 * Konditionierung, Lernen am Erfolg, Kosten und Nutzen, Aufgaben.
 * Selektion selbst: `selektion`; Nervenzellen: `aktionspotenzial`, `synapse`.
 */
export default defineSimulation({
  id: 'verhalten',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => v.mode !== 'sortieren' && v.mode !== 'ueben',
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'sortieren', label: L('Angeboren oder erlernt?', 'Innate or learned?') },
        { value: 'attrappe', label: L('Möwenküken und Attrappe', 'Gull chick and dummy') },
        { value: 'praegung', label: L('Prägung', 'Imprinting') },
        { value: 'glocke', label: L('Glocke und Futter', 'Bell and food') },
        { value: 'erfolg', label: L('Lernen am Erfolg', 'Learning by success') },
        { value: 'nutzen', label: L('Kosten und Nutzen', 'Costs and benefits') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'sortieren',
    },
    { key: 'fall', type: 'number', label: L('Beispiel', 'Example'), min: 1, max: CASES.length, step: 1, default: 1, visibleIf: is('sortieren') },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'assignment'), default: '', maxLength: 8, control: false },
    { key: 'fleck', type: 'choice', label: L('Fleck am Schnabel', 'Spot on the bill'), options: SPOTS.map((s) => ({ value: s, label: SPOT_NAMES[s] })), default: 'rot', visibleIf: is('attrappe') },
    { key: 'probe', type: 'text', label: L('getestete Flecken', 'spots tested'), default: 'r', maxLength: 6, control: false },
    { key: 'alter', type: 'number', label: L('Alter beim ersten Kontakt', 'Age at first contact'), unit: 'h', min: 1, max: 36, step: 1, default: 14, visibleIf: is('praegung') },
    { key: 'ziel', type: 'choice', label: L('Was bewegt sich?', 'What is moving?'), options: [{ value: 'ente', label: L('Ente', 'duck') }, { value: 'ball', label: L('Ball', 'ball') }], default: 'ente', visibleIf: is('praegung') },
    { key: 'folge', type: 'text', label: L('Durchgänge', 'trials'), default: '', maxLength: MAX_TRIALS, control: false },
    { key: 'lohn', type: 'choice', label: L('Belohnung', 'Reward'), options: REWARDS.map((s) => ({ value: s, label: REWARD_NAMES[s] })), default: 'immer', visibleIf: is('erfolg') },
    { key: 'leer', type: 'boolean', label: L('Ab Versuch 11 kein Futter mehr', 'No more food from trial 11'), default: false, visibleIf: is('erfolg') },
    { key: 'n', type: 'number', label: L('Versuch', 'Trial'), min: 1, max: TRIALS, step: 1, default: 1, visibleIf: is('erfolg') },
    { key: 'h', type: 'number', label: L('Abwurfhöhe', 'Drop height'), unit: 'm', min: H_MIN, max: H_MAX, step: 0.5, default: 2, visibleIf: is('nutzen') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'weiter', label: L('Nächstes Beispiel', 'Next example'), primary: true, visibleIf: is('sortieren') },
    { id: 'fuenf', label: L('Fünfmal Glocke + Futter', 'Bell + food five times'), primary: true, visibleIf: is('glocke') },
    { id: 'aus', label: L('Fünfmal nur Glocke', 'Bell only five times'), visibleIf: is('glocke') },
    { id: 'neu', label: L('Von vorn', 'Start again'), visibleIf: is('glocke', 'sortieren') },
    { id: 'versuch', label: L('Nächster Versuch', 'Next trial'), primary: true, visibleIf: is('erfolg') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'sortieren'
      ? L('Ordne das Verhalten zu. Tippe rechts ein anderes Beispiel an.', 'Assign the behaviour. Tap another example on the right.')
      : v.mode === 'attrappe'
        ? L('Tippe einen Fleck an und vergleiche das Picken.', 'Tap a spot and compare the pecking.')
        : v.mode === 'praegung'
          ? L('Ziehe im Diagramm das Alter beim ersten Kontakt.', 'Drag the age at first contact in the diagram.')
          : v.mode === 'glocke'
            ? L('Tippe „Glocke + Futter“ mehrmals an, dann „nur Glocke“.', 'Tap “bell + food” several times, then “bell only”.')
            : v.mode === 'erfolg'
              ? L('Ziehe im Diagramm durch die Versuche.', 'Drag through the trials in the diagram.')
              : v.mode === 'nutzen'
                ? L('Ziehe die Krähe nach oben oder unten.', 'Drag the crow up or down.')
                : v.mode === 'ueben'
                  ? QUIZ_HINT
                  : null,
  readouts: [
    { key: 'picken', label: L('Schnabelhiebe in 30 s', 'Pecks in 30 s'), spoiler: true },
    { key: 'folgen', label: L('Küken, die folgen', 'Ducklings that follow'), spoiler: true },
    { key: 'staerke', label: L('Reaktion auf die Glocke', 'Response to the bell'), spoiler: true },
    { key: 'zeit', label: L('Zeit bis zum Öffnen', 'Time until it opens'), spoiler: true },
    { key: 'wuerfe', label: L('Würfe im Mittel', 'Mean number of drops'), spoiler: true },
    { key: 'weg', label: L('Aufstieg gesamt', 'Total climb'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'netz', label: L('Das erste Spinnennetz', 'The first spider’s web'), values: { mode: 'sortieren', fall: 1 } },
    { id: 'alle', label: L('Alle Flecken im Vergleich', 'All spots compared'), values: { mode: 'attrappe', fleck: 'schwarz', probe: 'ogwbrs' } },
    { id: 'ball', label: L('Auf einen Ball geprägt', 'Imprinted on a ball'), values: { mode: 'praegung', alter: 15, ziel: 'ball' } },
    { id: 'spaet', label: L('Zu spät', 'Too late'), values: { mode: 'praegung', alter: 30, ziel: 'ente' } },
    { id: 'lernen', label: L('Glocke kündigt Futter an', 'The bell announces food'), values: { mode: 'glocke', folge: 'kkkkkkkk' } },
    { id: 'loeschen', label: L('Verlernen', 'Unlearning'), values: { mode: 'glocke', folge: 'kkkkkkkkgggggggg' } },
    { id: 'kurve', label: L('Lernkurve mit Futter', 'Learning curve with food'), values: { mode: 'erfolg', lohn: 'immer', n: 20, leer: false } },
    { id: 'leer', label: L('Die Kiste bleibt leer', 'The box stays empty'), values: { mode: 'erfolg', lohn: 'immer', n: 20, leer: true } },
    { id: 'tief', label: L('Zu niedrig', 'Too low'), values: { mode: 'nutzen', h: 2 } },
    { id: 'gut', label: L('Günstige Höhe', 'Favourable height'), values: { mode: 'nutzen', h: 5 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    /** Sekunden seit dem letzten Durchgang mit der Glocke */
    let since = 99;
    const ring = (s: string): void => {
      since = 0;
      ctx.set({ folge: cleanTrials(p.folge + s) });
    };
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode !== 'sortieren',
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('zu-')) {
          const i = p.fall - 1;
          ctx.set({ zu: withAnswer(p.zu, i, k as Origin) });
          if (!ctx.hidden) ctx.announce(ctx.t(answer(p.zu, i) === ORIGIN[CASES[i]!] ? 'sayRight' : 'sayWrong'));
        } else if (id.startsWith('fall-')) ctx.set({ fall: Number(k) });
        else if (id.startsWith('fleck-')) ctx.set({ fleck: k as Spot, probe: tested(p.probe + SPOT_KEY[k as Spot]).map((s) => SPOT_KEY[s]).join('') });
        else if (id.startsWith('reiz-')) ring(k);
      },
      update(changed, source) {
        if (source === 'input' && changed.has('fleck')) ctx.set({ probe: tested(p.probe + SPOT_KEY[p.fleck as Spot]).map((s) => SPOT_KEY[s]).join('') });
      },
      readouts(mode) {
        const n = (x: number, k = 0) => ctx.fmt.num(x, k);
        ctx.readout('picken', mode === 'attrappe' ? String(PECKS[p.fleck as Spot]) : null);
        ctx.readout('folgen', mode === 'praegung' ? `${n(imprint(p.alter) * 100)} %` : null);
        ctx.readout('staerke', mode === 'glocke' ? `${n(bell(p.folge).at(-1)! * 100)} %` : null);
        ctx.readout('zeit', mode === 'erfolg' ? `${n(times(p.lohn as Reward, p.leer)[p.n - 1]!)} s` : null);
        ctx.readout('wuerfe', mode === 'nutzen' ? n(drops(p.h), 1) : null);
        ctx.readout('weg', mode === 'nutzen' ? `${n(climb(p.h), 1)} m` : null);
      },
      action(id) {
        if (id === 'weiter') ctx.set({ fall: nextOpen(p.zu, p.fall - 1) === p.fall - 1 ? (p.fall % CASES.length) + 1 : nextOpen(p.zu, p.fall - 1) + 1 });
        else if (id === 'fuenf') ring('kkkkk');
        else if (id === 'aus') ring('ggggg');
        else if (id === 'neu') {
          since = 99;
          ctx.set(p.mode === 'glocke' ? { folge: '' } : { zu: '', fall: 1 });
        } else if (id === 'versuch') ctx.set({ n: (p.n % TRIALS) + 1 });
      },
      tick(dt) {
        since += dt;
      },
      reset() {
        since = 99;
      },
      draw(v, r, mode) {
        if (mode === 'sortieren') drawOrigin(v, r, p.fall - 1, p.zu);
        else if (mode === 'attrappe') drawDummy(v, r, p.fleck as Spot, p.probe + SPOT_KEY[p.fleck as Spot]);
        else if (mode === 'praegung') drawImprint(v, r, p.alter, p.ziel as Target, (x) => ctx.set({ alter: x }));
        else if (mode === 'glocke') drawBell(v, r, p.folge, since);
        else if (mode === 'erfolg') drawReward(v, r, p.lohn as Reward, p.leer, p.n, (x) => ctx.set({ n: x }));
        else drawCosts(v, r, p.h, (x) => ctx.set({ h: x }));
      },
    });
  },
});
