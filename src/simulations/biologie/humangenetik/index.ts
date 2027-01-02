import { defineSimulation, type Rect } from '../../../sim-core';
import { bioStage, L, QUIZ_ACTIONS, QUIZ_HINT, QUIZ_PARAMS, QUIZ_READOUT, type PanelView } from '../../../sim-core/bio';
import { drawTree } from './draw';
import { CASES, CASES_K, chromosomes, deviation, KARYOTYPE, MODES, pAffected, per1000, solve, type Chr, type Fall, type Geno, type Mode, type XFather, FAMILIES } from './model';
import { genoText, MODE_NAME } from './names';
import { drawAge, drawKaryo, drawSet } from './scene-karyo';
import { drawKids, drawX } from './scene-kinder';
import { drawHunt, drawRead } from './scene-stamm';
import { STRINGS } from './strings';
import { makeTask, type TaskFigure } from './tasks';

const is =
  (...modes: string[]) =>
  (v: Record<string, unknown>): boolean =>
    modes.includes(String(v.mode));

const drawTaskFigure = (v: PanelView, r: Rect, f: TaskFigure): void => {
  if ('fall' in f) drawSet(v, r, f.fall);
  else drawTree(v, { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 }, f.ped, { selected: f.mark, maxSize: 36 });
};

/**
 * Stammbäume beim Menschen: Stammbaum lesen, Erbgang durch Einsetzen aller Genotypen prüfen,
 * Kinder auslosen, X-Chromosom, Karyogramm, Alter und Trisomie 21, Aufgaben.
 */
export default defineSimulation({
  id: 'humangenetik',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  animated: true,
  animatedIf: (v) => v.mode === 'xchrom' || v.mode === 'karyo',
  images: { blutroehrchen: 'blutroehrchen.webp', speichelprobe: 'speichelprobe.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lesen', label: L('Stammbaum lesen', 'Read a pedigree') },
        { value: 'erbgang', label: L('Erbgang finden', 'Find the inheritance') },
        { value: 'kinder', label: L('Kinder auslosen', 'Draw children') },
        { value: 'xchrom', label: L('X-Chromosom', 'X chromosome') },
        { value: 'karyo', label: L('Chromosomenbild', 'Karyogram') },
        { value: 'alter', label: L('Alter und Trisomie 21', 'Age and trisomy 21') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lesen',
    },
    { key: 'bsp', type: 'number', label: L('Beispiel', 'Example'), min: 1, max: CASES.length, step: 1, default: 1, visibleIf: is('lesen', 'erbgang') },
    { key: 'p', type: 'number', label: L('Person', 'Person'), min: 1, max: 8, step: 1, default: 4, visibleIf: is('lesen') },
    { key: 'hyp', type: 'choice', label: L('Erbgang prüfen', 'Test inheritance'), options: MODES.map((m) => ({ value: m, label: MODE_NAME[m] })), default: 'ad', visibleIf: is('erbgang') },
    { key: 'sel', type: 'boolean', label: L('Merkmal selten', 'rare trait'), default: false, visibleIf: is('erbgang') },
    { key: 'v', type: 'choice', label: L('Vater', 'Father'), options: ['AA', 'Aa', 'aa'].map((g) => ({ value: g, label: L(g, g) })), default: 'Aa', visibleIf: is('kinder') },
    { key: 'm', type: 'choice', label: L('Mutter', 'Mother'), options: ['AA', 'Aa', 'aa'].map((g) => ({ value: g, label: L(g, g) })), default: 'Aa', visibleIf: is('kinder') },
    { key: 'n', type: 'number', label: L('Familien', 'Families'), min: 1, max: 1000, step: 1, default: 20, visibleIf: is('kinder') },
    { key: 'seed', type: 'number', label: L('Los-Nummer', 'Draw number'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('kinder') },
    {
      key: 'xv',
      type: 'choice',
      label: L('Vater', 'Father'),
      options: [
        { value: 'A', label: L('XᴬY (nicht betroffen)', 'XᴬY (not affected)') },
        { value: 'a', label: L('XᵃY (betroffen)', 'XᵃY (affected)') },
      ],
      default: 'A',
      visibleIf: is('xchrom'),
    },
    {
      key: 'xm',
      type: 'choice',
      label: L('Mutter', 'Mother'),
      options: [
        { value: 'AA', label: L('XᴬXᴬ', 'XᴬXᴬ') },
        { value: 'Aa', label: L('XᴬXᵃ (Überträgerin)', 'XᴬXᵃ (carrier)') },
        { value: 'aa', label: L('XᵃXᵃ (betroffen)', 'XᵃXᵃ (affected)') },
      ],
      default: 'Aa',
      visibleIf: is('xchrom'),
    },
    { key: 'fall', type: 'choice', label: L('Zelle', 'Cell'), options: CASES_K.map((c, i) => ({ value: c, label: L(`Zelle ${i + 1}`, `Cell ${i + 1}`) })), default: 'xx21', visibleIf: is('karyo') },
    { key: 'sort', type: 'boolean', label: L('Ordnen', 'Sort'), default: false, visibleIf: is('karyo') },
    { key: 'a', type: 'number', label: L('Alter der Mutter', 'Age of the mother'), min: 20, max: 45, step: 1, default: 35, visibleIf: is('alter') },
    ...QUIZ_PARAMS,
  ],
  actions: [
    { id: 'neu', label: L('Neu auslosen', 'Draw again'), primary: true, visibleIf: is('kinder') },
    { id: 'mehr', label: L('+ 100 Familien', '+ 100 families'), visibleIf: is('kinder') },
    ...QUIZ_ACTIONS,
  ],
  hint: (v) =>
    v.mode === 'lesen'
      ? L('Tippe eine Person an.', 'Tap a person.')
      : v.mode === 'erbgang'
        ? L('Wähle einen Erbgang und sieh, ob er zu allen Personen passt.', 'Choose a kind of inheritance and see whether it fits every person.')
        : v.mode === 'kinder'
          ? L('Vergleiche die ausgelosten Familien mit der Rechnung.', 'Compare the drawn families with the calculation.')
          : v.mode === 'xchrom'
            ? L('Stelle Vater und Mutter ein und verfolge die Chromosomen.', 'Set father and mother and follow the chromosomes.')
            : v.mode === 'karyo'
              ? L('Ordne die Chromosomen und suche die Abweichung.', 'Sort the chromosomes and find the difference.')
              : v.mode === 'alter'
                ? L('Ziehe den Punkt in der Kurve.', 'Drag the point on the curve.')
                : QUIZ_HINT,
  readouts: [
    { key: 'geno', label: L('Genotyp', 'Genotype'), spoiler: true },
    { key: 'passt', label: L('Erbgang', 'Inheritance'), spoiler: true },
    { key: 'risiko', label: L('Je Kind betroffen', 'Affected per child'), spoiler: true },
    { key: 'karyo', label: L('Karyotyp', 'Karyotype'), spoiler: true },
    { key: 'haeuf', label: L('Trisomie 21 je 1000', 'Trisomy 21 per 1000'), spoiler: true },
    QUIZ_READOUT,
  ],
  presets: [
    { id: 'muko', label: L('Mukoviszidose lesen', 'Read: cystic fibrosis'), values: { mode: 'lesen', bsp: 1, p: 4 } },
    { id: 'kurz', label: L('Seltenes dominantes Merkmal', 'A rare dominant trait'), values: { mode: 'lesen', bsp: 2, p: 2 } },
    { id: 'xtochter', label: L('Betroffene Tochter (X)', 'Affected daughter (X)'), values: { mode: 'lesen', bsp: 6, p: 4 } },
    { id: 'erb1', label: L('Nur ein Erbgang', 'Only one fits'), values: { mode: 'erbgang', bsp: 1, hyp: 'ar' } },
    { id: 'erb3', label: L('Seltenes X-Merkmal', 'Rare X-linked trait'), values: { mode: 'erbgang', bsp: 3, hyp: 'xr', sel: true } },
    { id: 'erb5', label: L('Alle vier passen', 'All four fit'), values: { mode: 'erbgang', bsp: 5, hyp: 'ad' } },
    { id: 'kind', label: L('Zwei Überträger', 'Two carriers'), values: { mode: 'kinder', v: 'Aa', m: 'Aa', n: 20, seed: 3 } },
    { id: 'viele', label: L('1000 Familien', '1000 families'), values: { mode: 'kinder', v: 'Aa', m: 'Aa', n: 1000, seed: 1 } },
    { id: 'xt', label: L('Vater betroffen, Mutter Überträgerin', 'Father affected, mother carrier'), values: { mode: 'xchrom', xv: 'a', xm: 'Aa' } },
    { id: 'xsohn', label: L('Mutter Überträgerin', 'Mother is a carrier'), values: { mode: 'xchrom', xv: 'A', xm: 'Aa' } },
    { id: 'karyo', label: L('Chromosomen ordnen', 'Sort chromosomes'), values: { mode: 'karyo', fall: 'xx21', sort: true } },
    { id: 'alter', label: L('Alter 40', 'Age 40'), values: { mode: 'alter', a: 40 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const p = ctx.params;
    let sortT = p.sort ? 1 : 0;
    let picked: Chr | null = null;
    let tried = new Set<Mode>();
    let time = 0;
    const stage = bioStage(ctx, {
      makeTask,
      drawFigure: drawTaskFigure,
      moving: (mode) => mode === 'xchrom' || mode === 'karyo',
      tick(dt) {
        time += dt;
        const goal = p.sort ? 1 : 0;
        sortT = goal > sortT ? Math.min(goal, sortT + dt * 0.9) : Math.max(goal, sortT - dt * 0.9);
      },
      reset() {
        time = 0;
      },
      update(changed, source, { fresh }) {
        if (fresh || changed.has('bsp') || changed.has('sel')) tried = new Set();
        if (fresh || changed.has('bsp') || changed.has('hyp') || changed.has('sel')) tried.add(p.hyp as Mode);
        if (fresh || changed.has('fall') || changed.has('sort')) picked = null;
        if (fresh) sortT = p.sort ? 1 : 0;
        if (source === 'input' && changed.has('bsp') && p.mode === 'lesen') {
          const size = FAMILIES[p.bsp - 1]!.ped.length;
          if (p.p > size) ctx.set({ p: size });
        }
      },
      tap(id) {
        const k = id.slice(id.indexOf('-') + 1);
        if (id.startsWith('person-')) {
          ctx.set({ p: Number(k) });
          ctx.announce(`Person ${k}`);
        } else if (id.startsWith('hyp-')) {
          tried.add(k as Mode);
          ctx.set({ hyp: k as Mode });
        } else if (id.startsWith('chr-')) {
          picked = k === 'X' || k === 'Y' ? k : Number(k);
          if (!ctx.hidden) return;
          const d = deviation(p.fall as Fall);
          const ok = d === 21 ? picked === 21 : d === 'G' && (picked === 'X' || picked === 'Y');
          ctx.announce(ok ? ctx.t('qOk') : ctx.t('qNo'));
        }
      },
      action(id) {
        if (id === 'neu') ctx.set({ seed: p.seed >= 999 ? 1 : p.seed + 1 });
        else if (id === 'mehr') ctx.set({ n: Math.min(1000, p.n + 100) });
      },
      readouts(mode) {
        let geno: string | null = null;
        if (mode === 'lesen') {
          const f = FAMILIES[p.bsp - 1]!;
          const who = f.ped.find((q) => q.id === p.p) ?? f.ped[0]!;
          geno = `${who.id}: ${genoText(solve(f.ped, f.mode)!.get(who.id)!, f.mode, who.sex)}`;
        }
        ctx.readout('geno', geno);
        ctx.readout('passt', mode === 'erbgang' ? `${MODE_NAME[p.hyp as Mode][ctx.lang === 'en' ? 'en' : 'de']}: ${solve(CASES[p.bsp - 1]!, p.hyp as Mode, { rare: p.sel }) ? (ctx.lang === 'en' ? 'fits' : 'passt') : ctx.lang === 'en' ? 'does not fit' : 'passt nicht'}` : null);
        ctx.readout('risiko', mode === 'kinder' ? `${ctx.fmt.num(pAffected(p.v as Geno, p.m as Geno) * 100, 0)} %` : null);
        ctx.readout('karyo', mode === 'karyo' ? `${KARYOTYPE[p.fall as Fall]} (${chromosomes(p.fall as Fall).length})` : null);
        ctx.readout('haeuf', mode === 'alter' ? ctx.fmt.num(per1000(p.a), per1000(p.a) < 3 ? 1 : 0) : null);
      },
      draw(v, r, mode) {
        if (mode === 'lesen') drawRead(v, r, p.bsp, p.p);
        else if (mode === 'erbgang') drawHunt(v, r, p.bsp, p.hyp as Mode, p.sel, tried);
        else if (mode === 'kinder') drawKids(v, r, p.v as Geno, p.m as Geno, p.n, p.seed);
        else if (mode === 'xchrom') drawX(v, r, p.xv as XFather, p.xm as Geno, time);
        else if (mode === 'karyo') drawKaryo(v, r, p.fall as Fall, v.still ? (p.sort ? 1 : 0) : sortT, picked, p.sort);
        else drawAge(v, r, p.a, (a) => ctx.set({ a }));
      },
    });
    return stage;
  },
});
