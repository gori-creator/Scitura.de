import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { carbon, cells, cleanGuess, DAYS, GROW_DAYS, JARS, oxygen, PROBES, root, score, setGuess, shoot, SIGNS, THINGS, VERDICT, type Jar, type Probe, type Thing } from './model';
import { JAR, PROBE, THING, VERDICT_TEXT } from './names';
import { drawCheck, drawThing, PHOTO } from './scene-pruefen';
import { drawGrowth, drawLight } from './scene-reiz';
import { drawBreath, drawSeeds } from './scene-versuche';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  if (f.thing) drawThing(v, f.thing, { x: r.x + 14, y: r.y + r.h * 0.14, w: r.w - 28, h: r.h * 0.72 });
  const list = f.things;
  if (!list) return;
  const cols = r.w > r.h * 1.5 ? 4 : 2;
  const w = (r.w - 12) / cols;
  const h = (r.h - 12) / (4 / cols);
  list.forEach((t, i) => drawThing(v, t, { x: r.x + 6 + (i % cols) * w + w * 0.08, y: r.y + 6 + Math.floor(i / cols) * h + h * 0.1, w: w * 0.84, h: h * 0.8 }));
};

/**
 * Kennzeichen des Lebendigen: zehn Dinge prüfen, Keimungsversuch, Atemversuch, Reaktion auf Licht,
 * Wachsen von Kristall und Pflanze, Aufgaben. Zellen selbst: `zelle-mikroskop`.
 */
export default defineSimulation({
  id: 'kennzeichen-lebendiges',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => v.mode === 'atmung' && v.probe === 'kerze',
  images: Object.fromEntries([...Object.values(PHOTO), 'kerze-aus'].map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'pruefen', label: L('Lebt das?', 'Is it alive?') },
        { value: 'samen', label: L('Ruhende Samen', 'Resting seeds') },
        { value: 'atmung', label: L('Atemversuch', 'Respiration test') },
        { value: 'licht', label: L('Reaktion auf Licht', 'Reacting to light') },
        { value: 'wachsen', label: L('Wachsen', 'Growing') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'pruefen',
    },
    { key: 'ding', type: 'choice', label: L('Was prüfst du?', 'What are you checking?'), options: THINGS.map((t) => ({ value: t, label: THING[t] })), default: 'kerze', visibleIf: is('pruefen') },
    { key: 'g', type: 'text', label: L('Entscheidungen', 'decisions'), default: '', maxLength: SIGNS.length, control: false },
    { key: 'k', type: 'number', label: L('Kennzeichen', 'sign'), min: 0, max: SIGNS.length - 1, step: 1, default: 0, visibleIf: () => false },
    { key: 'glas', type: 'choice', label: L('Glas', 'Glass'), options: JARS.map((j) => ({ value: j, label: JAR[j] })), default: 'feucht', visibleIf: is('samen') },
    { key: 'd', type: 'number', label: L('Tag', 'Day'), min: 0, max: DAYS, step: 1, default: 8, visibleIf: is('samen') },
    { key: 'probe', type: 'choice', label: L('Im Glas', 'In the jar'), options: PROBES.map((p) => ({ value: p, label: PROBE[p] })), default: 'keimend', visibleIf: is('atmung') },
    { key: 't', type: 'number', label: L('Zeit (Schritte)', 'Time (steps)'), min: 0, max: 24, step: 1, default: 12, visibleIf: is('atmung') },
    { key: 'lampe', type: 'number', label: L('Lampe links oder rechts', 'Lamp left or right'), min: -1, max: 1, step: 0.1, default: 0.8, visibleIf: is('licht') },
    { key: 'h', type: 'number', label: L('Stunden', 'Hours'), min: 0, max: 12, step: 1, default: 6, visibleIf: is('licht') },
    { key: 'wt', type: 'number', label: L('Tag', 'Day'), min: 0, max: GROW_DAYS, step: 1, default: 4, visibleIf: is('wachsen') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'zeigen', label: L('Alle Kennzeichen zeigen', 'Show all signs'), primary: true, visibleIf: is('pruefen') },
    { id: 'leeren', label: L('Neu entscheiden', 'Decide again'), visibleIf: is('pruefen') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'pruefen'
      ? L('Wähle etwas aus und entscheide bei jedem Kennzeichen: ja oder nein?', 'Choose something and decide for each sign: yes or no?')
      : v.mode === 'samen'
        ? L('Tippe ein Glas an und ziehe die Zeit.', 'Tap a glass and drag the time.')
        : v.mode === 'atmung'
          ? L('Wähle, was im Glas liegt, und ziehe den Punkt im Diagramm.', 'Choose what is in the jar and drag the point in the chart.')
          : v.mode === 'licht'
            ? L('Ziehe die Lampe zur Seite und lass Zeit vergehen.', 'Drag the lamp to the side and let time pass.')
            : v.mode === 'wachsen'
              ? L('Ziehe die Zeit und vergleiche die beiden Lupen.', 'Drag the time and compare the two lenses.')
              : QUIZ_HINT,
  readouts: [
    { key: 'richtig', label: L('Richtig entschieden', 'Decided correctly'), spoiler: true },
    { key: 'urteil', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'laenge', label: L('Wurzel / Spross', 'Root / shoot'), spoiler: true },
    { key: 'gase', label: L('Sauerstoff / CO₂', 'Oxygen / CO₂'), spoiler: true },
    { key: 'zellen', label: L('Zellen in der Lupe', 'Cells in the lens'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'kerze', label: L('Lebt die Kerze?', 'Is the candle alive?'), values: { mode: 'pruefen', ding: 'kerze', g: '', k: 0 } },
    { id: 'samen', label: L('Lebt der Leinsamen?', 'Is the linseed alive?'), values: { mode: 'pruefen', ding: 'samen', g: '', k: 0 } },
    { id: 'virus', label: L('Grenzfall Virus', 'Borderline: virus'), values: { mode: 'pruefen', ding: 'virus', g: 'zzzzzz', k: 3 } },
    { id: 'keimen', label: L('Die Bohne keimt', 'The bean germinates'), values: { mode: 'samen', glas: 'feucht', d: 10 } },
    { id: 'gekocht', label: L('Gekochte Bohne', 'Boiled bean'), values: { mode: 'samen', glas: 'gekocht', d: 10 } },
    { id: 'atmen', label: L('Keimlinge atmen', 'Seedlings respire'), values: { mode: 'atmung', probe: 'keimend', t: 24 } },
    { id: 'flamme', label: L('Kerze im Glas', 'Candle in a jar'), values: { mode: 'atmung', probe: 'kerze', t: 12 } },
    { id: 'licht', label: L('Licht von rechts', 'Light from the right'), values: { mode: 'licht', lampe: 1, h: 12 } },
    { id: 'wachsen', label: L('Kristall und Pflanze', 'Crystal and plant'), values: { mode: 'wachsen', wt: 6 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'atmung' && p.probe === 'kerze',
      update(changed, source) {
        // anderes Ding: Entscheidungen beginnen von vorn
        if (source === 'input' && changed.has('ding') && !changed.has('g')) ctx.set({ g: '', k: 0 });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('ding-')) ctx.set({ ding: k as Thing, g: '', k: 0 });
        else if (id.startsWith('wahl-')) ctx.set({ g: setGuess(p.g, Number(k[0]), k[1]!), k: Number(k[0]) });
        else if (id.startsWith('zeile-')) ctx.set({ k: Number(k) });
        else if (id.startsWith('glas-')) ctx.set({ glas: k as Jar });
        else if (id.startsWith('probe-')) ctx.set({ probe: k as Probe });
      },
      action(id) {
        if (id === 'zeigen') ctx.set({ g: [...cleanGuess(p.g)].map((c) => (c === '-' ? 'z' : c)).join('') });
        else if (id === 'leeren') ctx.set({ g: '', k: 0 });
      },
      readouts(mode) {
        const n = (x: number, d = 1) => ctx.fmt.num(x, d);
        const g = cleanGuess(p.g);
        const own = [...g].filter((c) => c === 'j' || c === 'n').length;
        const t = p.ding as Thing;
        ctx.readout('richtig', mode === 'pruefen' && own ? `${score(t, g)} / ${own}` : null);
        ctx.readout('urteil', mode === 'pruefen' && !g.includes('-') ? VERDICT_TEXT[VERDICT[t]][ctx.lang] : null);
        ctx.readout('laenge', mode === 'samen' ? `${n(root(p.glas as Jar, p.d))} cm / ${n(shoot(p.glas as Jar, p.d))} cm` : null);
        ctx.readout('gase', mode === 'atmung' ? `${n(oxygen(p.probe as Probe, p.t))} % / ${n(carbon(p.probe as Probe, p.t))} %` : null);
        ctx.readout('zellen', mode === 'wachsen' ? n(cells(p.wt), 0) : null);
      },
      draw(v, r, mode) {
        if (mode === 'pruefen') drawCheck(v, r, p.ding as Thing, p.g, p.k);
        else if (mode === 'samen') drawSeeds(v, r, p.glas as Jar, p.d, (d) => ctx.set({ d }));
        else if (mode === 'atmung') drawBreath(v, r, p.probe as Probe, p.t, (t) => ctx.set({ t }));
        else if (mode === 'licht') drawLight(v, r, p.lampe, p.h, (o) => ctx.set(o));
        else drawGrowth(v, r, p.wt, (wt) => ctx.set({ wt }));
      },
    });
  },
});
