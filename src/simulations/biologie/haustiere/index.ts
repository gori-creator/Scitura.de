import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, photo, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { drawDog, meadow, clip, tag } from './draw';
import { bestPair, cleanPairs, EGGS, GOALS, hash, HOUSING, lineage, LITTER, MAX_GEN, mean, MILK, milk, PETS, RULES, status, T_MAX, WILD, type Goal, type Housing, type Pet } from './model';
import { GOAL, HOUSE, PET, WILD_NAME } from './names';
import { drawHens, drawYield } from './scene-nutzen';
import { drawBreeding, drawPairs, drawSince } from './scene-zucht';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  if (f.pic) photo(v, f.pic, { x: r.x + 14, y: r.y + r.h * 0.16, w: r.w - 28, h: r.h * 0.7 });
  const legs = f.legs;
  if (!legs) return;
  const cols = r.w > r.h * 1.5 ? 4 : 2;
  const rows = 4 / cols;
  const w = (r.w - 12) / cols;
  const h = (r.h - 12) / rows;
  legs.forEach((leg, i) => {
    const z: Rect = { x: r.x + 6 + (i % cols) * w + 2, y: r.y + 6 + Math.floor(i / cols) * h + 2, w: w - 4, h: h - 4 };
    clip(v, z, () => meadow(v, z, 0.5));
    drawDog(v, { leg: leg / 100, size: 1, coat: i % 3 }, z.x + z.w / 2, z.y + z.h - 26, Math.min(z.h * 0.58, z.w * 0.62));
    tag(v, `${i + 1}: ${leg} %`, z.x + z.w / 2, z.y + z.h - 13, 13);
  });
};

/**
 * Haustiere und Züchtung: Auslese über Generationen, Wildtier und Haustier, Alter der Haustiere,
 * Eier und Milch, Haltung von Hennen, Aufgaben. Natürliche Auslese: `selektion`.
 */
export default defineSimulation({
  id: 'haustiere',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  animated: true,
  animatedIf: (v) => v.mode === 'huehner',
  images: Object.fromEntries(['hund-dunkel', 'hund-hell', 'dackel', ...PETS, ...PETS.map((p) => WILD[p])].map((k) => [k, `${k}.webp`])),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'zucht', label: L('Hunde züchten', 'Breeding dogs') },
        { value: 'paare', label: L('Wildtier und Haustier', 'Wild and domestic') },
        { value: 'seit', label: L('Seit wann?', 'Since when?') },
        { value: 'leistung', label: L('Eier und Milch', 'Eggs and milk') },
        { value: 'huehner', label: L('Hennen halten', 'Keeping hens') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'zucht',
    },
    { key: 'ziel', type: 'choice', label: L('Zuchtziel', 'Breeding goal'), options: GOALS.map((g) => ({ value: g, label: GOAL[g] })), default: 'kurz', visibleIf: is('zucht') },
    { key: 'p', type: 'text', label: L('Eltern', 'parents'), default: '', maxLength: MAX_GEN * 2, control: false },
    { key: 'w', type: 'text', label: L('Auswahl', 'selection'), default: '', maxLength: 2, control: false },
    { key: 'tier', type: 'choice', label: L('Haustier', 'Domestic animal'), options: PETS.map((p) => ({ value: p, label: PET[p] })), default: 'hund', visibleIf: is('paare') },
    { key: 'g', type: 'text', label: L('Vermutung', 'guess'), default: '', maxLength: 12, control: false },
    { key: 'j', type: 'number', label: L('Jahre vor heute', 'Years ago'), min: 0, max: T_MAX, step: 500, default: 9000, visibleIf: is('seit') },
    { key: 'wer', type: 'choice', label: L('Nutztier', 'Farm animal'), options: [{ value: 'huhn', label: L('Huhn', 'Hen') }, { value: 'rind', label: L('Kuh', 'Cow') }], default: 'huhn', visibleIf: is('leistung') },
    { key: 'tg', type: 'number', label: L('Tag im Jahr', 'Day of the year'), min: 1, max: 365, step: 1, default: 365, visibleIf: (v) => v.mode === 'leistung' && v.wer === 'huhn' },
    { key: 'jr', type: 'number', label: L('Jahr', 'Year'), min: MILK.from, max: MILK.to, step: 1, default: 2023, visibleIf: (v) => v.mode === 'leistung' && v.wer === 'rind' },
    { key: 'hf', type: 'choice', label: L('Haltung', 'Housing'), options: HOUSING.map((h) => ({ value: h, label: HOUSE[h] })), default: 'frei', visibleIf: is('huehner') },
    { key: 'n', type: 'number', label: L('Zahl der Hennen', 'Number of hens'), min: 100, max: 3000, step: 100, default: 1000, visibleIf: is('huehner') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'auto', label: L('Passende Eltern wählen', 'Choose suitable parents'), primary: true, visibleIf: is('zucht') },
    { id: 'zufall', label: L('Zufällige Eltern', 'Random parents'), visibleIf: is('zucht') },
    { id: 'neu', label: L('Von vorn', 'Start again'), visibleIf: is('zucht') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'zucht'
      ? L('Tippe zwei Hunde als Eltern an, dann „weiterzüchten“.', 'Tap two dogs as parents, then “breed on”.')
      : v.mode === 'paare'
        ? L('Wähle ein Haustier und vergleiche es mit seinem wilden Vorfahren.', 'Choose a domestic animal and compare it with its wild ancestor.')
        : v.mode === 'seit'
          ? L('Ziehe die Linie durch die Zeit.', 'Drag the line through time.')
          : v.mode === 'leistung'
            ? L('Ziehe den Tag oder das Jahr und wechsle zwischen Huhn und Kuh.', 'Drag the day or the year and switch between hen and cow.')
            : v.mode === 'huehner'
              ? L('Wähle eine Haltung und ändere die Zahl der Hennen.', 'Choose a housing type and change the number of hens.')
              : QUIZ_HINT,
  readouts: [
    { key: 'gen', label: L('Generation', 'Generation') },
    { key: 'mittel', label: L('Mittelwert', 'Mean'), spoiler: true },
    { key: 'vorfahr', label: L('Vorfahr', 'Ancestor'), spoiler: true },
    { key: 'zahl', label: L('Haustiere zu dieser Zeit', 'Domestic animals at this time'), spoiler: true },
    { key: 'menge', label: L('Menge im Jahr', 'Amount per year'), spoiler: true },
    { key: 'stall', label: L('Stallfläche', 'Barn area'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'kurz', label: L('Kurze Beine züchten', 'Breed short legs'), values: { mode: 'zucht', ziel: 'kurz', p: '', w: '' } },
    { id: 'gross', label: L('Große Hunde züchten', 'Breed large dogs'), values: { mode: 'zucht', ziel: 'gross', p: '', w: '' } },
    { id: 'wolf', label: L('Wolf und Hund', 'Wolf and dog'), values: { mode: 'paare', tier: 'hund' } },
    { id: 'schwein', label: L('Wildschwein und Hausschwein', 'Wild boar and pig'), values: { mode: 'paare', tier: 'schwein' } },
    { id: 'eiszeit', label: L('Vor 15 000 Jahren', '15,000 years ago'), values: { mode: 'seit', j: 15000 } },
    { id: 'eier', label: L('Eier im Jahr', 'Eggs in a year'), values: { mode: 'leistung', wer: 'huhn', tg: 365 } },
    { id: 'milch', label: L('Milch um 1950', 'Milk around 1950'), values: { mode: 'leistung', wer: 'rind', jr: 1950 } },
    { id: 'bio', label: L('Bio-Haltung', 'Organic housing'), values: { mode: 'huehner', hf: 'bio' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    const sel = (): string => [...new Set(p.w)].filter((c) => Number(c) >= 1 && Number(c) <= LITTER).join('');
    const breed = (pair: string): void => {
      const old = cleanPairs(p.p);
      if (old.length < MAX_GEN * 2 && pair.length === 2) ctx.set({ p: old + pair, w: '' });
    };
    const now = () => lineage(p.p).at(-1)!;
    return bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'huehner',
      update(changed, source) {
        // neues Ziel: wieder bei den Ausgangstieren beginnen
        if (source === 'input' && changed.has('ziel') && !changed.has('p')) ctx.set({ p: '', w: '' });
        if (source === 'input' && changed.has('tier') && !changed.has('g')) ctx.set({ g: '' });
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('hund-')) {
          const s = sel();
          ctx.set({ w: s.includes(k) ? s.replace(k, '') : (s + k).slice(-2) });
        } else if (id.startsWith('weiter-')) breed(sel());
        else if (id.startsWith('neu-')) ctx.set({ p: '', w: '' });
        else if (id.startsWith('ziel-')) ctx.set({ ziel: k as Goal, p: '', w: '' });
        else if (id.startsWith('tier-')) ctx.set({ tier: k as Pet, g: '' });
        else if (id.startsWith('ahn-')) ctx.set({ g: k });
        else if (id.startsWith('wer-')) ctx.set({ wer: k as 'huhn' | 'rind' });
        else if (id.startsWith('hf-')) ctx.set({ hf: k as Housing });
      },
      action(id) {
        if (id === 'auto') {
          const best = bestPair(p.ziel as Goal, now());
          // erst zeigen, dann weiterzüchten
          if ([...sel()].sort().join('') === [...best].sort().join('')) breed(best);
          else ctx.set({ w: best });
        } else if (id === 'zufall') {
          const a = 1 + Math.floor(hash(`x${p.p}`) * LITTER);
          breed(`${a}${((a + Math.floor(hash(`y${p.p}`) * (LITTER - 1))) % LITTER) + 1}`);
        } else if (id === 'neu') ctx.set({ p: '', w: '' });
      },
      readouts(mode) {
        const n = (x: number, d = 0) => ctx.fmt.num(x, d);
        ctx.readout('gen', mode === 'zucht' ? `${cleanPairs(p.p).length / 2}` : null);
        ctx.readout('mittel', mode === 'zucht' ? `${n(mean(p.ziel as Goal, now()) * 100)} %` : null);
        ctx.readout('vorfahr', mode === 'paare' ? WILD_NAME[p.tier as Pet][ctx.lang] : null);
        ctx.readout('zahl', mode === 'seit' ? `${PETS.filter((x) => status(x, p.j) === 'ja').length}` : null);
        ctx.readout('menge', mode !== 'leistung' ? null : p.wer === 'huhn' ? `${EGGS.wild} / ${EGGS.henne}` : `${n(Math.round(milk(p.jr) / 10) * 10)} kg`);
        ctx.readout('stall', mode === 'huehner' ? `${n(Math.ceil(p.n / RULES[p.hf as Housing].perM2))} m²` : null);
      },
      draw(v, r, mode) {
        if (mode === 'zucht') drawBreeding(v, r, p.ziel as Goal, p.p, sel());
        else if (mode === 'paare') drawPairs(v, r, p.tier as Pet, p.g);
        else if (mode === 'seit') drawSince(v, r, p.j, (j) => ctx.set({ j }));
        else if (mode === 'leistung') drawYield(v, r, p.wer, p.tg, p.jr, (o) => ctx.set(o));
        else drawHens(v, r, p.hf as Housing, p.n, (x) => ctx.set({ n: x }));
      },
    });
  },
});
