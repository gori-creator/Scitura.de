import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { picture } from './leaves';
import { BEINGS, build, CRITERIA, effort, KEY, has, KINDS_OF, shared, sharedRank, THINGS, walk, type Criterion, type Kind, type SetId } from './model';
import { CRIT, NAMES, RANK_NAMES, SETS } from './names';
import { drawBuild, drawKey, drawLeaves } from './scene-key';
import { drawOrder, drawRanks } from './scene-order';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

function drawTaskFigure(v: PanelView, r: Rect, f: TaskFigure): void {
  const n = f.ids.length;
  const tall = r.h > r.w * 1.2;
  f.ids.forEach((id, i) => picture(v, tall ? { x: r.x + 8, y: r.y + (i * r.h) / n + 8, w: r.w - 16, h: r.h / n - 16 } : { x: r.x + (i * r.w) / n + 8, y: r.y + 8, w: r.w / n - 16, h: r.h - 16 }, id));
}
const PHOTOS = [...new Set<string>([...THINGS.tiere, ...BEINGS, ...KINDS_OF])];

/**
 * Bestimmen und Ordnen: Bestimmungsschlüssel benutzen und selbst bauen, Blätter untersuchen,
 * nach Merkmalen oder Verwandtschaft ordnen, Rangstufen vom Reich bis zur Art, Aufgaben.
 * Stammbäume: `verwandtschaft`; Artenzahl und Schutz: `biodiversitaet`.
 */
export default defineSimulation({
  id: 'bestimmen',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  images: Object.fromEntries(PHOTOS.map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'schluessel', label: L('Schlüssel benutzen', 'Using a key') },
        { value: 'bauen', label: L('Schlüssel bauen', 'Building a key') },
        { value: 'blaetter', label: L('Blätter untersuchen', 'Examining leaves') },
        { value: 'ordnen', label: L('Wonach ordnen?', 'Sort by what?') },
        { value: 'stufen', label: L('Vom Reich zur Art', 'From kingdom to species') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'schluessel',
    },
    { key: 'satz', type: 'choice', label: L('Was bestimmen?', 'What to identify?'), options: [{ value: 'tiere', label: SETS.tiere }, { value: 'blaetter', label: SETS.blaetter }], default: 'tiere', visibleIf: is('schluessel', 'bauen') },
    { key: 'fund', type: 'number', label: L('Fund Nummer', 'Find number'), min: 1, max: 8, step: 1, default: 3, visibleIf: is('schluessel') },
    { key: 'weg', type: 'text', label: L('Antworten', 'answers'), default: '', maxLength: 8, control: false },
    { key: 'bau', type: 'text', label: L('gewählte Fragen', 'questions chosen'), default: '', maxLength: 10, control: false },
    { key: 'blatt', type: 'choice', label: L('Blatt', 'Leaf'), options: THINGS.blaetter.map((t) => ({ value: t, label: NAMES[t] })), default: 'linde', visibleIf: (v) => v.mode === 'blaetter' },
    { key: 'nach', type: 'choice', label: L('Ordnen nach', 'Sort by'), options: CRITERIA.map((c) => ({ value: c, label: CRIT[c].name })), default: 'ort', visibleIf: is('ordnen') },
    { key: 'a', type: 'choice', label: L('Links', 'Left'), options: KINDS_OF.map((k) => ({ value: k, label: NAMES[k] })), default: 'katze', visibleIf: is('stufen') },
    { key: 'b', type: 'choice', label: L('Rechts', 'Right'), options: KINDS_OF.map((k) => ({ value: k, label: NAMES[k] })), default: 'hund', visibleIf: is('stufen') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'fund', label: L('Nächster Fund', 'Next find'), primary: true, visibleIf: is('schluessel') },
    { id: 'undo', label: L('Letzte Frage entfernen', 'Remove last question'), visibleIf: is('bauen') },
    { id: 'clear', label: L('Neu bauen', 'Build again'), visibleIf: is('bauen') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'schluessel'
      ? L('Schau das Bild genau an und beantworte die Frage.', 'Look closely at the picture and answer the question.')
      : v.mode === 'bauen'
        ? L('Tippe eine Frage an, die die markierte Gruppe teilt.', 'Tap a question that splits the marked group.')
        : v.mode === 'blaetter'
          ? L('Tippe ein Blatt an.', 'Tap a leaf.')
          : v.mode === 'ordnen'
            ? L('Tippe an, wonach geordnet werden soll.', 'Tap what to sort by.')
            : v.mode === 'stufen'
              ? L('Tippe ein Lebewesen für die rechte Seite an.', 'Tap a living thing for the right side.')
              : v.mode === 'ueben'
                ? QUIZ_HINT
                : null,
  readouts: [
    { key: 'fragen', label: L('Beantwortete Fragen', 'Questions answered') },
    { key: 'schnitt', label: L('Fragen im Schnitt', 'Questions on average'), spoiler: true },
    { key: 'stufe', label: L('Unterste gemeinsame Stufe', 'Lowest shared level'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'tier', label: L('Kleines Tier bestimmen', 'Identify a small animal'), values: { mode: 'schluessel', satz: 'tiere', fund: 3, weg: '' } },
    { id: 'baum', label: L('Baum am Blatt bestimmen', 'Identify a tree by its leaf'), values: { mode: 'schluessel', satz: 'blaetter', fund: 4, weg: '' } },
    { id: 'irrtum', label: L('Falsch abgebogen', 'Wrong turn'), values: { mode: 'schluessel', satz: 'tiere', fund: 6, weg: 'jnn' } },
    { id: 'neu', label: L('Eigener Schlüssel für Tiere', 'Your own key for animals'), values: { mode: 'bauen', satz: 'tiere', bau: '' } },
    { id: 'halb', label: L('Angefangener Blätter-Schlüssel', 'Leaf key already started'), values: { mode: 'bauen', satz: 'blaetter', bau: 'gf' } },
    { id: 'lang', label: L('Umständlicher Schlüssel', 'Clumsy key'), values: { mode: 'bauen', satz: 'tiere', bau: 'hadscfb' } },
    { id: 'eiche', label: L('Blatt der Eiche', 'Oak leaf'), values: { mode: 'blaetter', blatt: 'eiche' } },
    { id: 'kiefer', label: L('Nadeln der Kiefer', 'Pine needles'), values: { mode: 'blaetter', blatt: 'kiefer' } },
    { id: 'wasser', label: L('Nach Lebensraum', 'By habitat'), values: { mode: 'ordnen', nach: 'ort' } },
    { id: 'verwandt', label: L('Nach Verwandtschaft', 'By relationship'), values: { mode: 'ordnen', nach: 'verwandt' } },
    { id: 'drosseln', label: L('Amsel und Singdrossel', 'Blackbird and song thrush'), values: { mode: 'stufen', a: 'amsel', b: 'singdrossel' } },
    { id: 'delfin', label: L('Delfin und Forelle', 'Dolphin and trout'), values: { mode: 'stufen', a: 'delfin', b: 'forelle' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const set = () => p.satz as SetId;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('antwort-')) {
          const w = walk(set(), p.weg + k);
          ctx.set({ weg: w.path.map((s) => (s.yes ? 'j' : 'n')).join('') });
          const thing = THINGS[set()][p.fund - 1]!;
          if (w.end && !ctx.hidden) ctx.announce(ctx.t(w.path.every((s) => has(set(), thing, KEY[set()][s.n - 1]!.q) === s.yes) ? 'sayRight' : 'sayWrong'));
        } else if (id === 'zurueck-1') ctx.set({ weg: walk(set(), p.weg).path.slice(0, -1).map((s) => (s.yes ? 'j' : 'n')).join('') });
        else if (id.startsWith('frage-')) ctx.set({ bau: build(set(), p.bau).used + k });
        else if (id.startsWith('blatt-')) ctx.set({ blatt: k as (typeof THINGS.blaetter)[number] });
        else if (id.startsWith('nach-')) ctx.set({ nach: k as Criterion });
        else if (id.startsWith('art-')) ctx.set({ b: k as Kind });
      },
      update(changed, source) {
        // anderer Satz oder Fund: von vorn beginnen
        if (source !== 'input') return;
        if (changed.has('satz')) ctx.set({ weg: '', bau: '' });
        else if (changed.has('fund')) ctx.set({ weg: '' });
      },
      readouts(mode) {
        ctx.readout('fragen', mode === 'schluessel' ? String(walk(set(), p.weg).path.length) : null);
        const t = mode === 'bauen' ? build(set(), p.bau) : null;
        ctx.readout('schnitt', t ? (t.open ? '–' : ctx.fmt.num(effort(t.root).mean, 2)) : null);
        const lang = ctx.lang === 'en' ? 'en' : 'de';
        const s = sharedRank(p.a as Kind, p.b as Kind);
        ctx.readout('stufe', mode === 'stufen' ? (shared(p.a as Kind, p.b as Kind) && s ? RANK_NAMES[s][lang] : '–') : null);
      },
      action(id) {
        if (id === 'fund') ctx.set({ fund: (p.fund % 8) + 1, weg: '' });
        else if (id === 'undo') ctx.set({ bau: build(set(), p.bau).used.slice(0, -1) });
        else if (id === 'clear') ctx.set({ bau: '' });
      },
      draw(v, r, mode) {
        if (mode === 'schluessel') drawKey(v, r, set(), p.fund, p.weg);
        else if (mode === 'bauen') drawBuild(v, r, set(), p.bau);
        else if (mode === 'blaetter') drawLeaves(v, r, p.blatt as string);
        else if (mode === 'ordnen') drawOrder(v, r, p.nach as Criterion);
        else drawRanks(v, r, p.a as Kind, p.b as Kind);
      },
    });
  },
});
