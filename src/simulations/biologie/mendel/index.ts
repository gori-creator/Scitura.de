import { defineSimulation, prefersReducedMotion, Surface, type Rect } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import { diCross, drawOffspring, PEDIGREES, pedigreeAnswer, reduceRatio, square, testOffspring, unknownGeno, type DiGeno, type Geno, type Trait } from './model';
import { drawCross, phenoName, type CrossKind } from './scene-kreuzung';
import { CLASS_NAMES, drawDi } from './scene-di';
import { drawQuiz } from './scene-quiz';
import { drawTest } from './scene-rueck';
import { answerName, drawTree } from './scene-stamm';
import { drawRandom } from './scene-zufall';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });
const opts = <V extends string>(...values: V[]) => values.map((value) => ({ value, label: L(value, value) }));

type Mode = 'mono' | 'zufall' | 'inter' | 'rueck' | 'di' | 'stamm' | 'ueben';
const inModes = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));

/**
 * Mendelsche Regeln (Klasse 9–12): Kreuzungsschema mit Erbsen, Zufall gegen
 * Erwartung, intermediär und Blutgruppen, Rückkreuzung, zwei Merkmale mit
 * Kopplung, Stammbaum und 16 Aufgabenarten.
 */
export default defineSimulation({
  id: 'mendel',
  images: { yellowRound: 'erbse-gelb-rund.webp', yellowWrinkled: 'erbse-gelb-kantig.webp', greenRound: 'erbse-gruen-rund.webp', greenWrinkled: 'erbse-gruen-kantig.webp', peaPurple: 'erbsenbluete-lila.webp', peaWhite: 'erbsenbluete-weiss.webp', wonderRed: 'wunderblume-rot.webp', wonderPink: 'wunderblume-rosa.webp', wonderWhite: 'wunderblume-weiss.webp', garden: 'klostergarten.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  layout: { aspect: 1.55, aspectNarrow: 0.5, aspectPhone: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mono', label: L('Ein Merkmal', 'One trait') },
        { value: 'zufall', label: L('Zufall', 'Chance') },
        { value: 'inter', label: L('Intermediär und Blutgruppen', 'Incomplete dominance and blood groups') },
        { value: 'rueck', label: L('Rückkreuzung', 'Test cross') },
        { value: 'di', label: L('Zwei Merkmale', 'Two traits') },
        { value: 'stamm', label: L('Stammbaum', 'Pedigree') },
        { value: 'ueben', label: L('Üben: 16 Aufgaben', 'Practice: 16 tasks') },
      ],
      default: 'mono',
    },
    {
      key: 'm',
      type: 'choice',
      label: L('Merkmal der Erbse', 'Pea trait'),
      options: [
        { value: 'bluete', label: L('Blütenfarbe (lila/weiß)', 'flower colour (purple/white)') },
        { value: 'farbe', label: L('Samenfarbe (gelb/grün)', 'seed colour (yellow/green)') },
        { value: 'form', label: L('Samenform (rund/kantig)', 'seed shape (round/wrinkled)') },
      ],
      default: 'bluete',
      visibleIf: (v) => inModes(v.mode, 'mono', 'zufall', 'rueck'),
    },
    { key: 'ea', type: 'choice', label: L('Genotyp Pollen-Pflanze', 'Genotype pollen plant'), options: opts('AA', 'Aa', 'aa'), default: 'Aa', visibleIf: (v) => inModes(v.mode, 'mono', 'zufall') },
    { key: 'eb', type: 'choice', label: L('Genotyp Eizellen-Pflanze', 'Genotype egg-cell plant'), options: opts('AA', 'Aa', 'aa'), default: 'Aa', visibleIf: (v) => inModes(v.mode, 'mono', 'zufall') },
    { key: 'z', type: 'text', label: L('Keimzellen im Schema', 'Gametes in the square'), default: '0000', maxLength: 4, control: false },
    // Zufall
    { key: 'n', type: 'number', label: L('Anzahl Nachkommen', 'Number of offspring'), min: 4, max: 2000, step: 4, default: 100, visibleIf: (v) => v.mode === 'zufall' },
    { key: 'sd', type: 'number', label: L('Ziehung Nr.', 'Draw no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'zufall' },
    // Intermediär
    {
      key: 'iv',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'blume', label: L('Wunderblume (intermediär)', 'four o’clock flower (incomplete)') },
        { value: 'blut', label: L('Blutgruppen AB0', 'AB0 blood groups') },
      ],
      default: 'blume',
      visibleIf: (v) => v.mode === 'inter',
    },
    { key: 'ia', type: 'choice', label: L('Genotyp Pollen-Pflanze', 'Genotype pollen plant'), options: opts('RR', 'RW', 'WW'), default: 'RW', visibleIf: (v) => v.mode === 'inter' && v.iv !== 'blut' },
    { key: 'ib', type: 'choice', label: L('Genotyp Eizellen-Pflanze', 'Genotype egg-cell plant'), options: opts('RR', 'RW', 'WW'), default: 'RW', visibleIf: (v) => v.mode === 'inter' && v.iv !== 'blut' },
    { key: 'ba', type: 'choice', label: L('Genotyp Elternteil 1', 'Genotype parent 1'), options: opts('AA', 'A0', 'BB', 'B0', 'AB', '00'), default: 'A0', visibleIf: (v) => v.mode === 'inter' && v.iv === 'blut' },
    { key: 'bb', type: 'choice', label: L('Genotyp Elternteil 2', 'Genotype parent 2'), options: opts('AA', 'A0', 'BB', 'B0', 'AB', '00'), default: 'B0', visibleIf: (v) => v.mode === 'inter' && v.iv === 'blut' },
    // Rückkreuzung
    { key: 'g', type: 'number', label: L('Unbekannte Pflanze Nr.', 'Unknown plant no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'rueck' },
    { key: 'nk', type: 'number', label: L('Anzahl Nachkommen', 'Number of offspring'), min: 0, max: 40, step: 1, default: 0, visibleIf: (v) => v.mode === 'rueck' },
    { key: 'an', type: 'text', label: L('Antwort', 'Answer'), default: '', maxLength: 2, control: false },
    // Zwei Merkmale
    { key: 'da', type: 'choice', label: L('Genotyp Elternteil 1', 'Genotype parent 1'), options: opts('AaBb', 'aabb', 'AABB', 'AAbb', 'aaBB'), default: 'AaBb', visibleIf: (v) => v.mode === 'di' },
    { key: 'db', type: 'choice', label: L('Genotyp Elternteil 2', 'Genotype parent 2'), options: opts('AaBb', 'aabb', 'AABB', 'AAbb', 'aaBB'), default: 'AaBb', visibleIf: (v) => v.mode === 'di' },
    { key: 'kp', type: 'boolean', label: L('Gene gekoppelt (ohne Crossing-over)', 'Genes linked (no crossing over)'), default: false, visibleIf: (v) => v.mode === 'di' },
    {
      key: 'hl',
      type: 'choice',
      label: L('Hervorheben', 'Highlight'),
      options: [
        { value: 'alle', label: L('alle', 'all') },
        { value: '0', label: L('gelb, rund', 'yellow, round') },
        { value: '1', label: L('gelb, kantig', 'yellow, wrinkled') },
        { value: '2', label: L('grün, rund', 'green, round') },
        { value: '3', label: L('grün, kantig', 'green, wrinkled') },
      ],
      default: 'alle',
      visibleIf: (v) => v.mode === 'di',
    },
    // Stammbaum
    { key: 's', type: 'number', label: L('Familie', 'Family'), min: 1, max: PEDIGREES.length, step: 1, default: 1, visibleIf: (v) => v.mode === 'stamm' },
    { key: 'st', type: 'text', label: L('Antwort', 'Answer'), default: '', maxLength: 5, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mono'
      ? L('Tippe auf die Keimzellen oder ziehe sie in das Schema. Tippen auf eine Elternpflanze ändert ihren Genotyp.', 'Tap the gametes or drag them into the square. Tapping a parent plant changes its genotype.')
      : v.mode === 'zufall'
        ? L('Vergleiche 4, 40 und 2000 Nachkommen. „Neu ziehen“ zeigt, wie stark das Ergebnis schwankt.', 'Compare 4, 40 and 2000 offspring. “Draw again” shows how much the result varies.')
        : v.mode === 'inter'
          ? L('Fülle das Schema: Wie sieht ein mischerbiger Nachkomme aus?', 'Fill the square: what does a heterozygous offspring look like?')
          : v.mode === 'rueck'
            ? L('Ziehe Nachkommen und entscheide: Ist die unbekannte Pflanze AA oder Aa?', 'Draw offspring and decide: is the unknown plant AA or Aa?')
            : v.mode === 'di'
              ? L('Tippe rechts auf eine Gruppe, um ihre Felder hervorzuheben. Schalte die Kopplung ein.', 'Tap a group on the right to highlight its boxes. Switch linkage on.')
              : v.mode === 'stamm'
                ? L('Suche Eltern, die gleich aussehen, mit einem anderen Kind.', 'Look for parents who look alike with a child who differs.')
                : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'fill', label: L('Schema füllen', 'Fill the square'), primary: true, visibleIf: (v) => v.mode === 'mono' || v.mode === 'inter' },
    { id: 'empty', label: L('Schema leeren', 'Empty the square'), visibleIf: (v) => v.mode === 'mono' || v.mode === 'inter' },
    { id: 'redraw', label: L('Neu ziehen', 'Draw again'), primary: true, visibleIf: (v) => v.mode === 'zufall' },
    { id: 'one', label: L('1 Nachkomme', '1 offspring'), primary: true, visibleIf: (v) => v.mode === 'rueck' },
    { id: 'ten', label: L('10 Nachkommen', '10 offspring'), visibleIf: (v) => v.mode === 'rueck' },
    { id: 'newplant', label: L('Neue Pflanze', 'New plant'), visibleIf: (v) => v.mode === 'rueck' },
    { id: 'nextfam', label: L('Nächste Familie', 'Next family'), primary: true, visibleIf: (v) => v.mode === 'stamm' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'uniform', label: L('AA × aa: alle gleich', 'AA × aa: all alike'), values: { mode: 'mono', m: 'bluete', ea: 'AA', eb: 'aa', z: '1111' } },
    { id: 'spalt', label: L('Aa × Aa: 3 : 1', 'Aa × Aa: 3 : 1'), values: { mode: 'mono', m: 'bluete', ea: 'Aa', eb: 'Aa', z: '1111' } },
    { id: 'selbst', label: L('Selbst füllen: Samenform', 'Fill it yourself: seed shape'), values: { mode: 'mono', m: 'form', ea: 'Aa', eb: 'Aa', z: '0000' } },
    { id: 'eins', label: L('Aa × aa: 1 : 1', 'Aa × aa: 1 : 1'), values: { mode: 'mono', m: 'farbe', ea: 'Aa', eb: 'aa', z: '1111' } },
    { id: 'vier', label: L('Nur 4 Nachkommen', 'Only 4 offspring'), values: { mode: 'zufall', m: 'form', ea: 'Aa', eb: 'Aa', n: 4, sd: 1 } },
    { id: 'viele', label: L('2000 Nachkommen', '2000 offspring'), values: { mode: 'zufall', m: 'farbe', ea: 'Aa', eb: 'Aa', n: 2000, sd: 1 } },
    { id: 'blume', label: L('Wunderblume: rot × weiß', 'Four o’clock: red × white'), values: { mode: 'inter', iv: 'blume', ia: 'RR', ib: 'WW', z: '1111' } },
    { id: 'blume2', label: L('Wunderblume: rosa × rosa', 'Four o’clock: pink × pink'), values: { mode: 'inter', iv: 'blume', ia: 'RW', ib: 'RW', z: '1111' } },
    { id: 'blut', label: L('Blutgruppen: A0 × B0', 'Blood groups: A0 × B0'), values: { mode: 'inter', iv: 'blut', ba: 'A0', bb: 'B0', z: '1111' } },
    { id: 'test', label: L('Rückkreuzung: unbekannte Pflanze', 'Test cross: unknown plant'), values: { mode: 'rueck', m: 'bluete', g: 2, nk: 0, an: '' } },
    { id: 'testviele', label: L('Rückkreuzung mit 20 Nachkommen', 'Test cross with 20 offspring'), values: { mode: 'rueck', m: 'form', g: 1, nk: 20, an: '' } },
    { id: 'di', label: L('AaBb × AaBb: 9 : 3 : 3 : 1', 'AaBb × AaBb: 9 : 3 : 3 : 1'), values: { mode: 'di', da: 'AaBb', db: 'AaBb', kp: false, hl: 'alle' } },
    { id: 'ditest', label: L('AaBb × aabb: 1 : 1 : 1 : 1', 'AaBb × aabb: 1 : 1 : 1 : 1'), values: { mode: 'di', da: 'AaBb', db: 'aabb', kp: false, hl: 'alle' } },
    { id: 'koppel', label: L('Gekoppelte Gene: 3 : 1', 'Linked genes: 3 : 1'), values: { mode: 'di', da: 'AaBb', db: 'AaBb', kp: true, hl: 'alle' } },
    { id: 'stamm', label: L('Stammbaum: Familie 1', 'Pedigree: family 1'), values: { mode: 'stamm', s: 1, st: '' } },
    { id: 'stamm3', label: L('Stammbaum: Familie 3', 'Pedigree: family 3'), values: { mode: 'stamm', s: 3, st: '' } },
    { id: 'quiz', label: L('Üben: 16 Aufgaben', 'Practice: 16 tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasMono'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    let time = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    /** Zeitpunkt, seit dem ein Feld gefüllt ist (für das Wachsen) */
    const grownAt = new Map<string, number>();
    let randomStart = 0;
    let kidsStart = 0;
    let kidsFrom = 0;
    let drag: { slot: number; x: number; y: number; sx: number; sy: number; moved: boolean } | null = null;

    const still = () => prefersReducedMotion();
    const crossKind = (): CrossKind => (p.mode === 'inter' ? (p.iv === 'blut' ? 'blut' : 'blume') : (p.m as Trait));
    const parents = (): [string, string] => (p.mode === 'inter' ? (p.iv === 'blut' ? [p.ba, p.bb] : [p.ia, p.ib]) : [p.ea, p.eb]);
    const filled = (): number => [0, 1, 2, 3].reduce((m, i) => m | (p.z[i] === '1' ? 1 << i : 0), 0);
    const setSlot = (slot: number, on: boolean) => {
      const z = [0, 1, 2, 3].map((i) => (i === slot ? (on ? '1' : '0') : p.z[i] === '1' ? '1' : '0')).join('');
      ctx.set({ z });
    };

    const hitAt = (px: number, py: number): string | null => {
      const x = px / scale;
      const y = py / scale;
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i]!;
        if (h.id === 'square') continue;
        if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
      }
      return null;
    };

    const cycle = <X,>(list: readonly X[], cur: X): X => list[(list.indexOf(cur) + 1) % list.length]!;
    const tapParent = (i: number) => {
      if (p.mode === 'inter') {
        if (p.iv === 'blut') {
          const all = ['AA', 'A0', 'BB', 'B0', 'AB', '00'] as const;
          ctx.set(i === 0 ? { ba: cycle(all, p.ba) } : { bb: cycle(all, p.bb) });
        } else {
          const all = ['RR', 'RW', 'WW'] as const;
          ctx.set(i === 0 ? { ia: cycle(all, p.ia) } : { ib: cycle(all, p.ib) });
        }
      } else {
        const all = ['AA', 'Aa', 'aa'] as const;
        ctx.set(i === 0 ? { ea: cycle(all, p.ea) } : { eb: cycle(all, p.eb) });
      }
    };
    const tapDi = (i: number) => {
      const all = ['AaBb', 'aabb', 'AABB', 'AAbb', 'aaBB'] as const;
      ctx.set(i === 0 ? { da: cycle(all, p.da) } : { db: cycle(all, p.db) });
    };

    const activate = (id: string) => {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('gam')) setSlot(Number(id.slice(3)), true);
      else if (id.startsWith('head')) setSlot(Number(id.slice(4)), false);
      else if (id === 'p0' || id === 'p1') tapParent(Number(id.slice(1)));
      else if (id === 'd0' || id === 'd1') tapDi(Number(id.slice(1)));
      else if (id.startsWith('hl')) ctx.set({ hl: p.hl === id.slice(2) ? 'alle' : (id.slice(2) as '0') });
      else if (id.startsWith('ans')) {
        ctx.set({ an: id.slice(3) });
        if (p.nk > 0) ctx.announce(id.slice(3) === unknownGeno(p.g) ? ctx.t('qOk') : ctx.t('qNo'));
      } else if (id.startsWith('st')) {
        ctx.set({ st: id.slice(2) });
        ctx.announce(id.slice(2) === pedigreeAnswer(PEDIGREES[p.s - 1]!) ? ctx.t('qOk') : ctx.t('qNo'));
      }
      ctx.requestRender();
    };

    surfaceEl.addTarget({
      contains: (px, py) => hitAt(px, py) !== null,
      pointerDown(pt) {
        const id = hitAt(pt.px, pt.py);
        if (id === null) return false;
        if (id.startsWith('gam') && !((filled() >> Number(id.slice(3))) & 1)) {
          drag = { slot: Number(id.slice(3)), x: pt.px / scale, y: pt.py / scale, sx: pt.px, sy: pt.py, moved: false };
        } else activate(id);
        ctx.requestRender();
        return true;
      },
      pointerMove(pt) {
        if (!drag) return;
        drag.x = pt.px / scale;
        drag.y = pt.py / scale;
        if (Math.hypot(pt.px - drag.sx, pt.py - drag.sy) > 6) drag.moved = true;
        ctx.requestRender();
      },
      pointerUp(pt) {
        if (!drag) return;
        const d = drag;
        drag = null;
        const sq = hits.find((h) => h.id === 'square')?.r;
        const x = pt.px / scale;
        const y = pt.py / scale;
        if (!d.moved || (sq && x >= sq.x && x <= sq.x + sq.w && y >= sq.y && y <= sq.y + sq.h)) setSlot(d.slot, true);
        ctx.requestRender();
      },
      hover: (pt) => surfaceEl.setCursor(pt && hitAt(pt.px, pt.py) ? 'pointer' : ''),
      wheel: () => false,
    });

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    /** richtig beantwortet, oder im Aufgabenmodus die Lösung aufgedeckt */
    const solved = (right: boolean): boolean => right || (ctx.taskMode && !ctx.isHidden('key'));
    const testKids = (): string[] => testOffspring(p.g, p.nk);

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      let info = '';
      let key: string | null = null;
      if (mode === 'mono' || mode === 'inter') {
        const [a, b] = parents();
        const n = filled();
        const cells = [0, 1, 2, 3].filter((i) => (n >> (i % 2)) & 1 && (n >> (2 + Math.floor(i / 2))) & 1).length;
        info = `${tr('rdCross', { a, b })}: ${tr('rdCells', { n: cells })}`;
        const counts = new Map<string, number>();
        for (const c of square(a, b).flat()) {
          const name = phenoName(ctx.lang, crossKind(), c);
          counts.set(name, (counts.get(name) ?? 0) + 1);
        }
        key = [...counts].map(([name, k]) => `${k} ${ctx.lang === 'de' ? 'von' : 'of'} 4 ${name}`).join(', ');
      } else if (mode === 'zufall') {
        const kids = drawOffspring(p.ea, p.eb, p.n, p.sd);
        const dom = kids.filter((g) => g.includes('A')).length;
        info = tr('rdRandom', { n: fmt.num(p.n, 0), a: p.ea, b: p.eb });
        key = `${fmt.num(dom, 0)} : ${fmt.num(p.n - dom, 0)}${p.n - dom > 0 ? ` = ${fmt.num(dom / (p.n - dom), 2)} : 1` : ''}`;
      } else if (mode === 'rueck') {
        info = tr('rdTest', { p: p.g, n: p.nk });
        key = solved(p.nk > 0 && p.an === unknownGeno(p.g)) ? tr('rdAnsTest', { a: unknownGeno(p.g) }) : ctx.t('rdWait');
      } else if (mode === 'di') {
        const c = diCross(p.da, p.db, p.kp);
        info = tr('rdDi', { a: p.da, b: p.db, k: p.kp ? L('gekoppelt', 'linked')[ctx.lang] : L('unabhängig', 'independent')[ctx.lang] });
        key = `${reduceRatio(c.counts).filter((x) => x > 0).join(' : ')} (${c.counts.map((x, i) => (x ? CLASS_NAMES[i]![ctx.lang] : '')).filter(Boolean).join(' · ')})`;
      } else if (mode === 'stamm') {
        const truth = pedigreeAnswer(PEDIGREES[p.s - 1]!);
        info = tr('rdTree', { n: p.s });
        key = solved(p.st === truth) ? tr('rdAnsTree', { a: answerName(ctx.lang, truth) }) : ctx.t('rdWait');
      } else {
        info = tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
      ctx.readout('info', info);
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { mono: 'canvasMono', zufall: 'canvasRandom', inter: 'canvasInter', rueck: 'canvasTest', di: 'canvasDi', stamm: 'canvasTree', ueben: 'canvasQuiz' }[p.mode as Mode] ?? 'canvasMono';
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (source === 'input') {
          // eine neue Familie oder Pflanze beginnt ohne Antwort
          if (changed.has('s') && p.st) ctx.set({ st: '' });
          if (changed.has('g') && (p.an || p.nk)) ctx.set({ an: '', nk: 0 });
        }
        if (fresh || ['n', 'sd', 'ea', 'eb', 'mode'].some((k) => changed.has(k))) randomStart = time;
        if (fresh) kidsFrom = p.nk;
        if (changed.has('nk') && !fresh) {
          kidsStart = time;
        }
        if (fresh || changed.has('mode')) {
          // vorhandene Felder sind schon ausgewachsen
          for (let i = 0; i < 4; i++) grownAt.set(`${i}`, time - 10);
          drag = null;
        }
        if (p.mode !== 'ueben' && !still()) ctx.clock.play();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'fill') {
          for (let i = 0; i < 4; i++) grownAt.delete(`${i}`);
          ctx.set({ z: '1111' });
        } else if (id === 'empty') ctx.set({ z: '0000' });
        else if (id === 'redraw') ctx.set({ sd: p.sd >= 999 ? 1 : p.sd + 1 });
        else if (id === 'one' || id === 'ten') {
          if (p.nk < 40) {
            kidsFrom = p.nk;
            ctx.set({ nk: Math.min(40, p.nk + (id === 'one' ? 1 : 10)) });
          }
        } else if (id === 'newplant') {
          kidsFrom = 0;
          ctx.set({ g: p.g >= 99 ? 1 : p.g + 1, nk: 0, an: '' });
        } else if (id === 'nextfam') ctx.set({ s: p.s >= PEDIGREES.length ? 1 : p.s + 1, st: '' });
        else if (id === 'check') runCheck();
        else if (id === 'qnext') ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        time += Math.min(dt, 0.05);
      },
      resetTime() {
        time = 0;
        randomStart = 0;
        kidsStart = 0;
        grownAt.clear();
      },
      hiddenChange() {
        updateReadouts();
      },
      render() {
        const g = surfaceEl.begin();
        const k = Math.max(1, Math.min(1.5, Math.min(surfaceEl.width / 900, surfaceEl.height / 560)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surfaceEl.width / k, h: surfaceEl.height / k };
        hits = [];
        const isStill = still() || !ctx.clock.playing;
        const v: BioView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: isStill,
        };
        const mode = p.mode as Mode;
        const hidden = ctx.hidden;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'mono' || mode === 'inter') {
          const [a, b] = parents();
          const n = filled();
          drawCross(v, r, {
            kind: crossKind(),
            p1: a,
            p2: b,
            filled: n,
            drag: drag && drag.moved ? drag : null,
            hidden,
            grow: (col, row) => {
              // Feld wächst, sobald beide Keimzellen liegen
              const key = `${col + 2 * row}`;
              if (!grownAt.has(key)) grownAt.set(key, time);
              return isStill ? 1 : Math.min(1, (time - grownAt.get(key)!) / 0.7);
            },
          });
          for (let i = 0; i < 4; i++) if (!((n >> (i % 2)) & 1 && (n >> (2 + Math.floor(i / 2))) & 1)) grownAt.delete(`${i}`);
        } else if (mode === 'zufall') {
          const kids = drawOffspring(p.ea as Geno, p.eb as Geno, p.n, p.sd);
          const shown = isStill ? p.n : Math.min(p.n, Math.ceil((time - randomStart) * Math.max(p.n / 2.5, 5)));
          drawRandom(v, r, { trait: p.m as Trait, p1: p.ea as Geno, p2: p.eb as Geno, n: p.n, kids, shown, hidden });
        } else if (mode === 'rueck') {
          const kids = testKids();
          const shown = isStill ? p.nk : Math.min(p.nk, Math.min(p.nk, kidsFrom) + Math.ceil((time - kidsStart) * 9));
          const truth = unknownGeno(p.g);
          drawTest(v, r, { trait: p.m as Trait, plant: p.g, kids, shown, answer: p.an, truth, reveal: solved(p.nk > 0 && p.an === truth) });
        } else if (mode === 'di') {
          drawDi(v, r, { p1: p.da as DiGeno, p2: p.db as DiGeno, linked: p.kp, hl: p.hl === 'alle' ? -1 : Number(p.hl), hidden });
        } else if (mode === 'stamm') {
          const truth = pedigreeAnswer(PEDIGREES[p.s - 1]!);
          drawTree(v, r, { nr: p.s, answer: p.st, reveal: solved(p.st === truth) });
        } else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${h.label}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => activate(h.id) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
