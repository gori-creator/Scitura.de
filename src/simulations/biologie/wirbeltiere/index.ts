import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { ANIMALS, answer, bodyTemp, BROOD, CLASS_OF, CLASSES, nextEmpty, nextOpen, T_MAX, WEEKS, withAnswer, type Cls } from './model';
import { CLASS_NAMES } from './names';
import { drawBreath, drawClasses, drawFrog, drawSkin, drawTemp, drawYoung } from './scene';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  const n = f.pics.length;
  const cols = n === 1 ? 1 : r.w > r.h * 1.6 ? n : 2;
  const rows = Math.ceil(n / cols);
  const w = (r.w - 16) / cols;
  const h = (r.h - 16) / rows;
  f.pics.forEach((p, i) => photo(v, p, { x: r.x + 8 + (i % cols) * w + 5, y: r.y + 8 + Math.floor(i / cols) * h + 4, w: w - 10, h: h - 8 }));
};

/**
 * Die fünf Wirbeltierklassen: zuordnen, Haut, Atmung, Körpertemperatur, Nachwuchs,
 * Entwicklung des Frosches, Aufgaben. Schlüssel und Systematik: `bestimmen`; Stammbäume: `verwandtschaft`.
 */
export default defineSimulation({
  id: 'wirbeltiere',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => v.mode === 'atmung' || v.mode === 'frosch',
  images: Object.fromEntries([...ANIMALS, 'igeljunge', 'feuersalamander', 'ringelnatter'].map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'klassen', label: L('Wer gehört wohin?', 'Who belongs where?') },
        { value: 'haut', label: L('Haut unter der Lupe', 'Skin under the magnifier') },
        { value: 'atmung', label: L('Atmung', 'Breathing') },
        { value: 'waerme', label: L('Körpertemperatur', 'Body temperature') },
        { value: 'junge', label: L('Eier und Junge', 'Eggs and young') },
        { value: 'frosch', label: L('Vom Laich zum Frosch', 'From spawn to frog') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'klassen',
    },
    { key: 'tier', type: 'number', label: L('Tier', 'Animal'), min: 1, max: ANIMALS.length, step: 1, default: 1, visibleIf: is('klassen') },
    { key: 'zu', type: 'text', label: L('Zuordnung', 'assignment'), default: '', maxLength: ANIMALS.length, control: false },
    { key: 'klasse', type: 'choice', label: L('Klasse', 'Class'), options: CLASSES.map((c) => ({ value: c, label: CLASS_NAMES[c] })), default: 'f', visibleIf: is('haut', 'atmung', 'waerme', 'junge') },
    { key: 't', type: 'number', label: L('Außentemperatur', 'Outside temperature'), unit: '°C', min: 0, max: T_MAX, step: 1, default: 20, visibleIf: is('waerme') },
    { key: 'w', type: 'number', label: L('Alter in Wochen', 'Age in weeks'), min: 0, max: WEEKS, step: 0.5, default: 1, visibleIf: is('frosch') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'weiter', label: L('Nächstes Tier', 'Next animal'), primary: true, visibleIf: is('klassen') },
    { id: 'neu', label: L('Von vorn', 'Start again'), visibleIf: is('klassen') },
    { id: 'woche', label: L('Eine Woche weiter', 'One week on'), primary: true, visibleIf: is('frosch') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'klassen'
      ? L('Lies den Steckbrief und tippe die passende Klasse an.', 'Read the profile and tap the right class.')
      : v.mode === 'waerme'
        ? L('Ziehe im Diagramm die Außentemperatur.', 'Drag the outside temperature in the diagram.')
        : v.mode === 'frosch'
          ? L('Ziehe im Diagramm durch die Wochen.', 'Drag through the weeks in the diagram.')
          : v.mode === 'ueben'
            ? QUIZ_HINT
            : L('Tippe die fünf Klassen nacheinander an und vergleiche.', 'Tap the five classes one after the other and compare.'),
  readouts: [
    { key: 'richtig', label: L('Richtig zugeordnet', 'Assigned correctly'), spoiler: true },
    { key: 'koerper', label: L('Körpertemperatur', 'Body temperature'), spoiler: true },
    { key: 'zahl', label: L('Eier oder Junge', 'Eggs or young'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'start', label: L('Zwölf Tiere ordnen', 'Sort twelve animals'), values: { mode: 'klassen', tier: 1 } },
    { id: 'falle', label: L('Delfin: Fisch oder nicht?', 'Dolphin: a fish or not?'), values: { mode: 'klassen', tier: 9 } },
    { id: 'feucht', label: L('Feuchte Haut', 'Moist skin'), values: { mode: 'haut', klasse: 'a' } },
    { id: 'trocken', label: L('Hornschuppen', 'Horny scales'), values: { mode: 'haut', klasse: 'r' } },
    { id: 'kiemen', label: L('Kiemen', 'Gills'), values: { mode: 'atmung', klasse: 'f' } },
    { id: 'luftsaecke', label: L('Luftsäcke der Vögel', 'Air sacs of birds'), values: { mode: 'atmung', klasse: 'v' } },
    { id: 'kalt', label: L('Eidechse bei 5 °C', 'Lizard at 5 °C'), values: { mode: 'waerme', klasse: 'r', t: 5 } },
    { id: 'warm', label: L('Säugetier bei 5 °C', 'Mammal at 5 °C'), values: { mode: 'waerme', klasse: 's', t: 5 } },
    { id: 'laich', label: L('Sehr viele Eier', 'Very many eggs'), values: { mode: 'junge', klasse: 'a' } },
    { id: 'nest', label: L('Wenige Eier, viel Pflege', 'Few eggs, much care'), values: { mode: 'junge', klasse: 'v' } },
    { id: 'kaulquappe', label: L('Die Hinterbeine kommen', 'The hind legs appear'), values: { mode: 'frosch', w: 8 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'atmung' || mode === 'frosch',
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('zu-')) {
          const i = p.tier - 1;
          ctx.set({ zu: withAnswer(p.zu, i, k as Cls) });
          if (!ctx.hidden) ctx.announce(ctx.t(answer(p.zu, i) === CLASS_OF[ANIMALS[i]!] ? 'sayRight' : 'sayWrong'));
        } else if (id.startsWith('tier-')) ctx.set({ tier: Number(k) });
        else if (id.startsWith('klasse-')) ctx.set({ klasse: k as Cls });
      },
      readouts(mode) {
        const c = p.klasse as Cls;
        ctx.readout('richtig', mode === 'klassen' ? ctx.t('ofTwelve').replace('#', String(ANIMALS.filter((a, i) => answer(p.zu, i) === CLASS_OF[a]).length)) : null);
        ctx.readout('koerper', mode === 'waerme' ? `${ctx.fmt.num(bodyTemp(c, p.t), 0)} °C` : null);
        ctx.readout('zahl', mode === 'junge' ? ctx.fmt.num(BROOD[c].n, 0) : null);
      },
      action(id) {
        if (id === 'weiter') {
          const i = p.tier - 1;
          const j = ctx.hidden ? nextEmpty(p.zu, i) : nextOpen(p.zu, i);
          ctx.set({ tier: (j === i ? (i + 1) % ANIMALS.length : j) + 1 });
        } else if (id === 'neu') ctx.set({ zu: '', tier: 1 });
        else if (id === 'woche') ctx.set({ w: p.w >= WEEKS ? 0 : Math.min(WEEKS, p.w + 1) });
      },
      draw(v, r, mode) {
        const c = p.klasse as Cls;
        if (mode === 'klassen') drawClasses(v, r, p.tier - 1, p.zu);
        else if (mode === 'haut') drawSkin(v, r, c);
        else if (mode === 'atmung') drawBreath(v, r, c);
        else if (mode === 'waerme') drawTemp(v, r, c, p.t, (t) => ctx.set({ t }));
        else if (mode === 'junge') drawYoung(v, r, c);
        else drawFrog(v, r, p.w, (w) => ctx.set({ w }));
      },
    });
  },
});
