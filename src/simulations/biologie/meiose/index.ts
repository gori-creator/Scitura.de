import { defineSimulation, prefersReducedMotion, seededRandom, Surface, TapTarget, type Rect } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import { advance, code, combinations, counts, MAX_PAIRS, mitosisCounts, phaseAt, recombine, SEGMENTS, split, type Fault, type Kind } from './model';
import { drawFlowView } from './scene-ablauf';
import { drawCoView } from './scene-co';
import { drawFaultView } from './scene-fehler';
import { drawMixView } from './scene-mix';
import { drawQuiz } from './scene-quiz';
import { drawCompareView } from './scene-vergleich';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';
import { PHASE_NAME } from './texts';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ablauf' | 'mix' | 'co' | 'vergleich' | 'fehler' | 'ueben';
const isMode = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));
const hasTime = (m: unknown) => isMode(m, 'ablauf', 'vergleich');

/**
 * Meiose (Klasse 9–12): eine Modellzelle (2n = 4) stufenlos durch beide
 * Reifeteilungen bis zu Spermienzellen oder Eizelle, Verteilung der Homologen,
 * Crossing-over mit zwei Genen, Vergleich mit der Mitose, Fehlverteilung und
 * Aufgaben.
 */
export default defineSimulation({
  id: 'meiose',
  images: { lily: 'lilienbluete.webp' },
  animated: true,
  animatedIf: (v) => hasTime(v.mode),
  layout: { aspect: 1.65, aspectNarrow: 0.5, aspectPhone: 0.48 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ablauf', label: L('Ablauf', 'Sequence') },
        { value: 'mix', label: L('Neu gemischt', 'Shuffled') },
        { value: 'co', label: L('Crossing-over', 'Crossing over') },
        { value: 'vergleich', label: L('Vergleich mit der Mitose', 'Compared with mitosis') },
        { value: 'fehler', label: L('Fehlverteilung', 'Nondisjunction') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ablauf',
    },
    { key: 't', type: 'number', label: L('Ablauf', 'Progress'), min: 0, max: 100, step: 0.5, default: 2, unit: '%', visibleIf: (v) => hasTime(v.mode) },
    { key: 'co', type: 'boolean', label: L('Crossing-over', 'Crossing over'), default: true, visibleIf: (v) => hasTime(v.mode) },
    {
      key: 'g',
      type: 'choice',
      label: L('Keimzellen', 'Gametes'),
      options: [
        { value: 'sp', label: L('Spermienzellen', 'sperm cells') },
        { value: 'ei', label: L('Eizelle', 'egg cell') },
      ],
      default: 'sp',
      visibleIf: (v) => v.mode === 'ablauf',
    },
    { key: 'bs', type: 'boolean', label: L('Beschriftung', 'Labels'), default: true, visibleIf: (v) => v.mode === 'ablauf' },
    { key: 'n', type: 'number', label: L('Chromosomenpaare', 'Chromosome pairs'), min: 1, max: MAX_PAIRS, step: 1, default: 2, visibleIf: (v) => v.mode === 'mix' },
    { key: 'o', type: 'number', label: L('Anordnung', 'Arrangement'), min: 0, max: 15, step: 1, default: 0, visibleIf: (v) => v.mode === 'mix' },
    { key: 'ort', type: 'number', label: L('Bruchstelle', 'Break point'), min: 5, max: 95, step: 1, default: 62, unit: '%', help: L('Lage auf dem Chromosom: 0 % ist das obere, 100 % das untere Ende', 'Position on the chromosome: 0% is the upper end, 100% the lower end'), visibleIf: (v) => v.mode === 'co' },
    {
      key: 'wo',
      type: 'choice',
      label: L('Fehler in', 'Error in'),
      options: [
        { value: 'm1', label: L('Meiose I (Paar)', 'meiosis I (pair)') },
        { value: 'm2', label: L('Meiose II (Chromatiden)', 'meiosis II (chromatids)') },
      ],
      default: 'm1',
      visibleIf: (v) => v.mode === 'fehler',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'ablauf'
      ? L('Spiele die Meiose ab, ziehe den Regler „Ablauf“ oder tippe auf eine Phase.', 'Play meiosis, drag the “Progress” slider or tap a phase.')
      : v.mode === 'mix'
        ? L('Tippe ein Paar an, um es umzudrehen, oder würfle. Sammle alle verschiedenen Keimzellen.', 'Tap a pair to flip it, or roll the dice. Collect all different gametes.')
        : v.mode === 'co'
          ? L('Verschiebe die Bruchstelle: Wann entstehen neue Kombinationen wie Ab?', 'Move the break point: when do new combinations such as Ab arise?')
          : v.mode === 'vergleich'
            ? L('Spiele beide Abläufe ab und vergleiche die Zähler.', 'Play both sequences and compare the counts.')
            : v.mode === 'fehler'
              ? L('Wähle, wo der Fehler passiert, und zähle die kurzen Chromosomen.', 'Choose where the error happens and count the short chromosomes.')
              : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'back', label: L('Schritt zurück', 'Step back'), visibleIf: (v) => hasTime(v.mode) },
    { id: 'next', label: L('Schritt weiter', 'Next step'), primary: true, visibleIf: (v) => hasTime(v.mode) },
    { id: 'roll', label: L('Würfeln', 'Roll the dice'), primary: true, visibleIf: (v) => v.mode === 'mix' },
    { id: 'clear', label: L('Sammlung leeren', 'Clear the collection'), visibleIf: (v) => v.mode === 'mix' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Vor der Meiose', 'Before meiosis'), values: { mode: 'ablauf', t: 2 } },
    { id: 'pro1', label: L('Prophase I: Paarung und Crossing-over', 'Prophase I: pairing and crossing over'), values: { mode: 'ablauf', t: 22 } },
    { id: 'meta1', label: L('Metaphase I: Paare in der Mitte', 'Metaphase I: pairs in the middle'), values: { mode: 'ablauf', t: 33 } },
    { id: 'ana1', label: L('Anaphase I: Homologe trennen sich', 'Anaphase I: homologues separate'), values: { mode: 'ablauf', t: 43 } },
    { id: 'ana2', label: L('Anaphase II: Chromatiden trennen sich', 'Anaphase II: chromatids separate'), values: { mode: 'ablauf', t: 78 } },
    { id: 'spermien', label: L('Vier Spermienzellen', 'Four sperm cells'), values: { mode: 'ablauf', t: 100 } },
    { id: 'eizelle', label: L('Eizelle und Polkörperchen', 'Egg cell and polar bodies'), values: { mode: 'ablauf', t: 100, g: 'ei' } },
    { id: 'mix', label: L('Neu gemischt: 2 Paare', 'Shuffled: 2 pairs'), values: { mode: 'mix', n: 2, o: 0 } },
    { id: 'mix4', label: L('Neu gemischt: 4 Paare', 'Shuffled: 4 pairs'), values: { mode: 'mix', n: 4, o: 5 } },
    { id: 'coneu', label: L('Crossing-over zwischen den Genen', 'Crossing over between the genes'), values: { mode: 'co', ort: 62 } },
    { id: 'coalt', label: L('Bruchstelle außerhalb der Gene', 'Break point outside the genes'), values: { mode: 'co', ort: 92 } },
    { id: 'vergleich', label: L('Mitose und Meiose am Ende', 'Mitosis and meiosis at the end'), values: { mode: 'vergleich', t: 100 } },
    { id: 'fehler1', label: L('Fehler in Meiose I', 'Error in meiosis I'), values: { mode: 'fehler', wo: 'm1' } },
    { id: 'fehler2', label: L('Fehler in Meiose II', 'Error in meiosis II'), values: { mode: 'fehler', wo: 'm2' } },
    { id: 'quiz', label: L('Üben: Phasen ordnen', 'Practice: order the phases'), values: { mode: 'ueben', qn: 3, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasA'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    let time = 0;
    /** Zeitpunkt beim Abspielen, feiner als der Schritt des Reglers */
    let playT: number | null = null;
    /** gesammelte Keimzellen in „Neu gemischt“ */
    const found = new Set<number>();
    let rolls = 0;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const pairs = () => Math.round(p.n);
    const arrangement = () => Math.round(p.o) & (combinations(pairs()) - 1);
    const collect = () => {
      for (const cell of split(pairs(), arrangement())) found.add(code(cell));
    };

    const activate = (id: string) => {
      if (id.startsWith('t:')) {
        ctx.clock.pause();
        ctx.set({ t: Number(id.slice(2)) });
      } else if (id.startsWith('flip:')) {
        ctx.set({ o: arrangement() ^ (1 << Number(id.slice(5))) });
      } else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('pic')) {
        const k = id.slice(3);
        const cur = p.qa.replace(/\D/g, '');
        ctx.set({ qa: cur.includes(k) ? cur.replace(k, '') : (cur + k).slice(0, 5) });
      }
    };

    new TapTarget(surface, {
      hit: (px, py) => {
        const x = px / scale;
        const y = py / scale;
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]!;
          if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
        }
        return null;
      },
      onTap: activate,
    });

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      let info: string;
      let key: string | null = null;
      if (mode === 'ablauf') {
        const c = counts(p.t);
        info = ctx.isHidden('key') ? '?' : PHASE_NAME[phaseAt(p.t)][ctx.lang];
        key = tr('rdCounts', { z: c.cells, c: c.chromosomes, t: c.chromatids });
      } else if (mode === 'vergleich') {
        const a = mitosisCounts(p.t);
        const b = counts(p.t);
        info = ctx.isHidden('key') ? '?' : tr('rdCompare', { a: a.cells, b: b.cells });
        key = tr('rdCompareKey', { a: a.chromosomes, b: b.chromosomes });
      } else if (mode === 'mix') {
        info = tr('rdMix', { f: found.size });
        key = tr('rdMixKey', { t: combinations(pairs()) });
      } else if (mode === 'co') {
        info = tr('rdCo', { p: fmt.num(p.ort, 0) });
        key = tr('rdCoKey', { n: recombine(p.ort / 100).filter((c) => c.isNew).length });
      } else if (mode === 'fehler') {
        const one = (p.wo as Fault) === 'm1';
        info = tr(one ? 'rdFault1' : 'rdFault2');
        key = tr(one ? 'rdFaultKey1' : 'rdFaultKey2');
      } else info = tr('qScore', { k: score.right, n: score.total, s: score.streak });
      ctx.readout('info', info);
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { ablauf: 'canvasA', mix: 'canvasM', co: 'canvasC', vergleich: 'canvasV', fehler: 'canvasF', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasA';
      surface.canvas.setAttribute('aria-label', ctx.t(k));
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (source !== 'sim') {
          if (changed.has('t') || changed.has('mode')) {
            playT = null;
            ctx.clock.pause();
          }
        }
        if (fresh || changed.has('n')) found.clear();
        if (fresh || changed.has('n') || changed.has('o') || changed.has('mode')) {
          if (p.mode === 'mix') {
            const before = found.size;
            collect();
            if (!fresh && changed.has('o')) {
              ctx.announce(found.size === before ? ctx.t('mixOld') : found.size === combinations(pairs()) ? ctx.t('mixAll') : tr('mixNew', { f: found.size }));
            }
          }
        }
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'back' || id === 'next') {
          ctx.clock.pause();
          const stops = SEGMENTS.map((s) => s.at);
          const at = id === 'next' ? stops.find((s) => s > p.t + 0.4) : [...stops].reverse().find((s) => s < p.t - 0.4);
          playT = null;
          ctx.set({ t: at ?? (id === 'next' ? 100 : 0) });
          return;
        }
        if (id === 'roll') {
          const rand = seededRandom(97 + 31 * ++rolls);
          rand();
          const o = Math.floor(rand() * combinations(pairs()));
          if (o === arrangement()) ctx.announce(ctx.t('mixOld'));
          else ctx.set({ o });
        } else if (id === 'clear') {
          found.clear();
          collect();
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        time += h;
        if (!hasTime(p.mode)) return;
        // am Ende beginnt „Abspielen“ wieder von vorn
        if (playT === null) playT = p.t >= 100 ? 0 : p.t;
        playT = advance(playT, h);
        ctx.set({ t: Math.round(playT * 2) / 2 });
        if (playT >= 100) {
          playT = null;
          ctx.clock.pause();
        }
      },
      resetTime() {
        time = 0;
        playT = null;
        if (hasTime(p.mode)) ctx.set({ t: 0 });
      },
      render() {
        const g = surface.begin();
        const k = Math.max(1, Math.min(1.5, Math.min(surface.width / 900, surface.height / 545)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
        hits = [];
        const v: BioView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: prefersReducedMotion(),
        };
        const mode = p.mode as Mode;
        const hidden = ctx.isHidden('key');
        const kind = p.g as Kind;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'ablauf') drawFlowView(v, r, { t: p.t, kind, co: p.co, hidden, labels: p.bs });
        else if (mode === 'vergleich') drawCompareView(v, r, { t: p.t, co: p.co, hidden });
        else if (mode === 'mix') drawMixView(v, r, { n: pairs(), o: arrangement(), found, hidden });
        else if (mode === 'co') drawCoView(v, r, { ort: p.ort, hidden });
        else if (mode === 'fehler') drawFaultView(v, r, { where: p.wo as Fault, hidden });
        else drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => activate(h.id) })));
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
