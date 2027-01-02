import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, frame, label, fit, type PanelView } from '../../../sim-core/bio';
import {
  aminoYield,
  AGE,
  CARDS,
  EVENTS,
  FEATURES,
  GASES,
  LAST_STEP,
  LIKE,
  membranes,
  parseAnswers,
  parseGuesses,
  parseOrder,
  parseSamples,
  PLACES,
  position,
  SHOWN,
  writeAnswers,
  writeGuesses,
  writeSamples,
  type Card,
  type EventId,
  type Feature,
  type Gas,
  type Organelle,
  type Place,
} from './model';
import { ANCESTOR, CARD, EVENT, FEATURE, GAS, ORG, PLACE } from './names';
import { drawEndo, drawEvidence, type Drag } from './scene-endo';
import { drawMiller } from './scene-miller';
import { drawSteps } from './scene-schritte';
import { drawTime, realText, type Scale } from './scene-zeit';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const PICS = ['blitz', 'vulkankegel', 'schwarzer-raucher', 'meteorit', 'stromatolithen', 'cyanobakterien', 'gesteinsschichten'];

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  photo(v, f.pic, { x: r.x + 14, y: r.y + r.h * 0.12, w: r.w - 28, h: r.h * 0.76 });
};

/**
 * Entstehung des Lebens: Miller-Urey-Versuch, denkbare Schritte zur Zelle, Endosymbiose mit
 * Belegen, Zeitachse der Erde, Aufgaben. Zellbau: `zelle-mikroskop`, Stammbäume: `verwandtschaft`.
 */
export default defineSimulation({
  id: 'entstehung-leben',
  layout: { aspect: 1.5, aspectNarrow: 0.52, aspectPhone: 0.48 },
  animated: true,
  animatedIf: (v) => v.mode === 'miller' || v.mode === 'endo',
  images: Object.fromEntries(PICS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'miller', label: L('Der Versuch', 'The experiment') },
        { value: 'schritte', label: L('Schritte zur Zelle', 'Steps to the cell') },
        { value: 'endo', label: L('Endosymbiose', 'Endosymbiosis') },
        { value: 'beleg', label: L('Belege prüfen', 'Testing evidence') },
        { value: 'zeit', label: L('Ein Tag Erdgeschichte', 'Earth in one day') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'miller',
    },
    { key: 'gas', type: 'choice', label: L('Gasgemisch', 'Gas mixture'), options: GASES.map((g) => ({ value: g, label: GAS[g] })), default: 'ur', visibleIf: is('miller') },
    { key: 'funke', type: 'boolean', label: L('Funken', 'sparks'), default: true, visibleIf: is('miller') },
    { key: 'heiz', type: 'boolean', label: L('Heizung', 'heating'), default: true, visibleIf: is('miller') },
    { key: 't', type: 'number', label: L('Versuchsdauer in Tagen', 'Duration in days'), min: 0, max: 7, step: 0.5, default: 3, visibleIf: is('miller') },
    { key: 'pr', type: 'text', label: L('Protokoll', 'record'), default: '', maxLength: 40, control: false },
    { key: 'ort', type: 'choice', label: L('Ort', 'Place'), options: PLACES.map((p) => ({ value: p, label: PLACE[p] })), default: 'tiefsee', visibleIf: is('schritte') },
    { key: 'k', type: 'number', label: L('Karte', 'Card'), min: 1, max: 4, step: 1, default: 3, visibleIf: is('schritte') },
    { key: 'r', type: 'text', label: L('Reihenfolge', 'order'), default: '', maxLength: 4, control: false },
    { key: 'org', type: 'choice', label: L('Organell', 'Organelle'), options: (['mito', 'plastid'] as const).map((o) => ({ value: o, label: ORG[o] })), default: 'mito', visibleIf: is('endo', 'beleg') },
    { key: 's', type: 'number', label: L('Schritt', 'Step'), min: 0, max: LAST_STEP, step: 1, default: 0, display: (x) => String(x + 1), visibleIf: is('endo') },
    { key: 'm', type: 'choice', label: L('Merkmal', 'Feature'), options: FEATURES.map((f) => ({ value: f, label: FEATURE[f] })), default: 'dna', visibleIf: is('beleg') },
    { key: 'u', type: 'text', label: L('Urteile', 'judgements'), default: '', maxLength: 48, control: false },
    { key: 'e', type: 'choice', label: L('Ereignis', 'Event'), options: EVENTS.map((e) => ({ value: e, label: EVENT[e] })), default: 'strom', visibleIf: is('zeit') },
    { key: 'mass', type: 'choice', label: L('Darstellung', 'Scale'), options: [{ value: 'tag', label: L('24-Stunden-Tag', '24-hour day') }, { value: 'stab', label: L('Meterstab', 'metre stick') }], default: 'tag', visibleIf: is('zeit') },
    { key: 'sch', type: 'text', label: L('Tipps', 'guesses'), default: '', maxLength: 40, control: false },
    { key: 'auf', type: 'boolean', label: L('Auflösen', 'Reveal'), default: false, visibleIf: is('zeit'), spoiler: true },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'probe', label: L('Probe ziehen', 'Take a sample'), primary: true, visibleIf: is('miller') },
    { id: 'tag', label: L('Einen Tag weiter', 'One day on'), visibleIf: is('miller') },
    { id: 'leeren', label: L('Protokoll leeren', 'Clear record'), visibleIf: is('miller') },
    { id: 'legen', label: L('Neu legen', 'Lay again'), visibleIf: is('schritte') },
    { id: 'weiter', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('endo') },
    { id: 'loesen', label: L('Auflösen / verbergen', 'Reveal / hide'), primary: true, visibleIf: is('zeit') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'miller'
      ? L('Schalte Funken oder Heizung aus, ziehe Proben und vergleiche.', 'Switch off sparks or heating, take samples and compare.')
      : v.mode === 'schritte'
        ? L('Wähle einen Ort und tippe die Karten in einer denkbaren Reihenfolge an.', 'Choose a place and tap the cards in a conceivable order.')
        : v.mode === 'endo'
          ? L('Ziehe das Bakterium in die Zelle oder tippe die Schritte an.', 'Drag the bacterium into the cell or tap the steps.')
          : v.mode === 'beleg'
            ? L('Wähle ein Merkmal und entscheide: Wem gleicht das Organell?', 'Choose a feature and decide: which does the organelle resemble?')
            : v.mode === 'zeit'
              ? L('Schätze zuerst die Stelle im Bild, dann „Auflösen“.', 'First guess the position in the picture, then “Reveal”.')
              : QUIZ_HINT,
  readouts: [
    { key: 'ausb', label: L('Ausbeute', 'Yield'), spoiler: true },
    { key: 'marke', label: L('Gewählte Karte', 'Chosen card'), spoiler: true },
    { key: 'memb', label: L('Hüllen ums Bakterium', 'Envelopes around the bacterium'), spoiler: true },
    { key: 'urteil', label: L('Urteile richtig', 'Correct judgements'), spoiler: true },
    { key: 'zeitpunkt', label: L('Zeitpunkt', 'Point in time'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'miller', label: L('Millers Versuch', 'Miller’s experiment'), values: { mode: 'miller', t: 7 } },
    { id: 'ohne', label: L('Gegenprobe ohne Funken', 'Control without sparks'), values: { mode: 'miller', funke: false, t: 7, pr: 'u11-14.u01-14' } },
    { id: 'co2', label: L('CO₂ und Stickstoff', 'CO₂ and nitrogen'), values: { mode: 'miller', gas: 'neutral', t: 7, pr: 'u11-14.n11-14' } },
    { id: 'teich', label: L('Warmer Teich', 'Warm pond'), values: { mode: 'schritte', ort: 'teich', k: 2 } },
    { id: 'blase', label: L('Bläschen in der Tiefsee', 'Vesicle in the deep sea'), values: { mode: 'schritte', ort: 'tiefsee', k: 3, r: '1234' } },
    { id: 'meteorit', label: L('Meteorit', 'Meteorite'), values: { mode: 'schritte', ort: 'meteorit', k: 1 } },
    { id: 'aufnahme', label: L('Aufnahme eines Bakteriums', 'Uptake of a bacterium'), values: { mode: 'endo', s: 1 } },
    { id: 'plastid', label: L('Plastid heute', 'Plastid today'), values: { mode: 'endo', org: 'plastid', s: 4 } },
    { id: 'belege', label: L('Ribosomen vergleichen', 'Compare ribosomes'), values: { mode: 'beleg', m: 'rib' } },
    { id: 'uhr', label: L('Erdgeschichte als Tag', 'Earth history as a day'), values: { mode: 'zeit', auf: true, e: 'o2' } },
    { id: 'stab', label: L('Meterstab', 'Metre stick'), values: { mode: 'zeit', mass: 'stab', auf: true, e: 'mensch' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    let drag: Drag | null = null;
    const guess = (s: number): void => {
      const all = parseGuesses(p.sch);
      all[p.e as EventId] = s;
      ctx.set({ sch: writeGuesses(all) });
    };
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'miller' || mode === 'endo',
      update(changed) {
        if (changed.has('s') || changed.has('org') || changed.has('mode')) drag = null;
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('gas-')) ctx.set({ gas: k as Gas });
        else if (id === 'funke') ctx.set({ funke: !p.funke });
        else if (id === 'heiz') ctx.set({ heiz: !p.heiz });
        else if (id.startsWith('ort-')) ctx.set({ ort: k as Place });
        else if (id.startsWith('karte-')) {
          const order = parseOrder(p.r);
          const c = Number(k) as Card;
          ctx.set({ k: c, r: (order.includes(c) ? order : [...order, c]).join('') });
        } else if (id.startsWith('org-')) ctx.set({ org: k as Organelle, s: 0 });
        else if (id.startsWith('s-')) ctx.set({ s: Number(k) });
        else if (id.startsWith('m-')) ctx.set({ m: k as Feature });
        else if (id.startsWith('a-')) {
          const all = parseAnswers(p.u);
          all[p.m as Feature] = k as 'b' | 'z';
          ctx.set({ u: writeAnswers(all) });
        } else if (id.startsWith('mass-')) ctx.set({ mass: k as Scale });
        else if (id.startsWith('e-')) ctx.set({ e: k as EventId });
        else if (id === 'frueher' || id === 'spaeter') {
          const now = parseGuesses(p.sch)[p.e as EventId] ?? 0.5;
          guess(Math.max(0, Math.min(1, now + (id === 'frueher' ? -0.02 : 0.02))));
        }
      },
      action(id) {
        if (id === 'probe') ctx.set({ pr: writeSamples([...parseSamples(p.pr), { gas: p.gas as Gas, spark: p.funke, heat: p.heiz, t: p.t }]) });
        else if (id === 'tag') ctx.set({ t: p.t >= 7 ? 0 : Math.min(7, p.t + 1) });
        else if (id === 'leeren') ctx.set({ pr: '' });
        else if (id === 'legen') ctx.set({ r: '' });
        else if (id === 'weiter') ctx.set({ s: p.s >= LAST_STEP ? 0 : p.s + 1 });
        else if (id === 'loesen') ctx.set({ auf: !p.auf });
        if (id === 'probe') {
          const y = aminoYield(p.gas as Gas, p.funke, p.heiz, p.t);
          ctx.announce(ctx.lang === 'en' ? `Sample taken: ${ctx.hidden ? '?' : ctx.fmt.num(y * 100, 0)} %` : `Probe gezogen: ${ctx.hidden ? '?' : ctx.fmt.num(y * 100, 0)} %`);
        }
      },
      readouts(mode) {
        const en = ctx.lang === 'en';
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        ctx.readout('ausb', mode === 'miller' ? `${n(aminoYield(p.gas as Gas, p.funke, p.heiz, p.t) * 100)} %` : null);
        const c = p.k as Card;
        ctx.readout('marke', mode === 'schritte' && CARDS.includes(c) ? `${CARD[c][ctx.lang]}: ${SHOWN[c] ? (en ? 'shown in the lab' : 'im Labor gezeigt') : en ? 'open' : 'offen'}` : null);
        ctx.readout('memb', mode === 'endo' && p.s !== 1 ? `${membranes(p.s)} (${ANCESTOR[p.org as Organelle][ctx.lang]})` : null);
        const a = parseAnswers(p.u);
        const done = FEATURES.filter((f) => a[f]);
        ctx.readout('urteil', mode === 'beleg' ? `${done.filter((f) => a[f] === LIKE[f]).length} / ${done.length}` : null);
        ctx.readout('zeitpunkt', mode === 'zeit' && p.auf ? `${EVENT[p.e as EventId][ctx.lang]}: ${realText(viewLike(ctx), p.e as EventId, p.mass as Scale)} (${n(position(AGE[p.e as EventId]) * 100, 1)} %)` : null);
      },
      draw(v, r, mode) {
        // Dauerhinweis unter jeder Ansicht: Gesichertes und Offenes nicht vermischen
        const f = frame(r);
        const foot = 22;
        const area: Rect = { x: r.x, y: r.y, w: r.w, h: r.h - foot };
        if (mode === 'miller') drawMiller(v, area, { gas: p.gas as Gas, spark: p.funke, heat: p.heiz, t: p.t, samples: p.pr });
        else if (mode === 'schritte') drawSteps(v, area, p.ort as Place, p.k as Card, p.r);
        else if (mode === 'endo')
          drawEndo(
            v,
            area,
            p.s,
            p.org as Organelle,
            drag,
            (d) => {
              if (d) drag = d;
              else drag = null;
            },
            (inside) => {
              drag = null;
              if (inside) ctx.set({ s: 1 });
            },
          );
        else if (mode === 'beleg') drawEvidence(v, area, p.m as Feature, p.org as Organelle, p.u);
        else drawTime(v, area, p.e as EventId, p.mass as Scale, p.sch, p.auf, guess);
        const text = v.lang === 'de' ? 'Wie die erste Zelle entstand, ist noch ungeklärt.' : 'How the first cell arose is still unknown.';
        label(v, text, r.x + r.w / 2, r.y + r.h - foot / 2 - f.pad / 4, { size: fit(v, text, 12.5, r.w - 16, 650), weight: 650, align: 'center', color: v.th.muted });
      },
    });
  },
});

/** kleiner Ersatz für die Zeichenumgebung, um Zeittexte auch für die Ergebnisleiste zu bilden */
function viewLike(ctx: { lang: string; fmt: PanelView['fmt'] }): PanelView {
  return { lang: ctx.lang === 'en' ? 'en' : 'de', fmt: ctx.fmt } as PanelView;
}
