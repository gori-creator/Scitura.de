import { defineSimulation, prefersReducedMotion, Surface, type Rect } from '../../../sim-core';
import { complementDna, type BioView, type DnaBase } from '../../../sim-core/bio';
import { drawHelixView } from './scene-helix';
import type { Part } from './helix3d';
import { drawKopieView } from './scene-kopie';
import { drawMeselsonView, modelName } from './scene-meselson';
import { drawPairView, type PairState } from './scene-paare';
import { drawQuiz } from './scene-quiz';
import { drawSizeView, duration, STAGES } from './scene-groesse';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';
import {
  bands,
  baseShares,
  bondCount,
  cleanPartner,
  cleanSeq,
  ECOLI,
  fits,
  HUMAN,
  lengthM,
  replicationSeconds,
  type CopyModel,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'helix' | 'paare' | 'kopie' | 'meselson' | 'groesse' | 'ueben';

/** Dauer eines Durchlaufs der Verdopplung (s) */
const RUN_SECONDS = 36;
/** Drehung der Helix beim Abspielen (rad/s) */
const SPIN = 0.45;

/**
 * DNA: Aufbau und Verdopplung. Drehbare Doppelhelix, Basenpaarung, laufende
 * Replikationsgabel, Meselson-Stahl-Versuch, Größen und Aufgaben. Die
 * Replikation ist stark verkürzt und vereinfacht dargestellt.
 */
export default defineSimulation({
  id: 'dna-replikation',
  images: { strawberry: 'erdbeer-dna.webp', centrifuge: 'zentrifuge.webp' },
  animated: true,
  animatedIf: (v) => v.mode === 'helix' || v.mode === 'kopie',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'helix', label: L('Doppelhelix', 'Double helix') },
        { value: 'paare', label: L('Basen paaren', 'Pair the bases') },
        { value: 'kopie', label: L('Verdopplung', 'Replication') },
        { value: 'meselson', label: L('Meselson und Stahl', 'Meselson and Stahl') },
        { value: 'groesse', label: L('Größen', 'Sizes') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'helix',
    },
    { key: 'dreh', type: 'number', label: L('Drehen', 'Rotate'), min: 0, max: 360, step: 1, default: 30, unit: '°', visibleIf: (v) => v.mode === 'helix' },
    { key: 'w', type: 'number', label: L('Windung (0 = Leiter)', 'Twist (0 = ladder)'), min: 0, max: 100, step: 1, default: 100, unit: '%', visibleIf: (v) => v.mode === 'helix' },
    {
      key: 'nt',
      type: 'choice',
      label: L('Baustein hervorheben', 'Highlight a part'),
      options: [
        { value: 'aus', label: L('alle', 'all') },
        { value: 'phosphat', label: L('Phosphat', 'phosphate') },
        { value: 'zucker', label: L('Zucker', 'sugar') },
        { value: 'base', label: L('Base', 'base') },
      ],
      default: 'aus',
      visibleIf: (v) => v.mode === 'helix',
    },
    { key: 'seq', type: 'text', label: L('Strang (A, T, G, C)', 'Strand (A, T, G, C)'), default: 'ATGCCGATT', maxLength: 12, visibleIf: (v) => v.mode === 'paare' },
    { key: 'pt', type: 'text', label: L('Partner', 'Partner'), default: '', maxLength: 12, control: false, visibleIf: (v) => v.mode === 'paare' },
    { key: 't', type: 'number', label: L('Fortschritt', 'Progress'), min: 0, max: 100, step: 1, default: 40, unit: '%', visibleIf: (v) => v.mode === 'kopie' },
    { key: 'tief', type: 'boolean', label: L('Vertieft: Enzyme und Primer', 'Advanced: enzymes and primers'), default: false, visibleIf: (v) => v.mode === 'kopie' },
    { key: 'g', type: 'number', label: L('Generation in ¹⁴N', 'Generation in ¹⁴N'), min: 0, max: 4, step: 1, default: 1, visibleIf: (v) => v.mode === 'meselson' },
    {
      key: 'mo',
      type: 'choice',
      label: L('Modell', 'Model'),
      options: [
        { value: 'semi', label: L('semikonservativ', 'semiconservative') },
        { value: 'kons', label: L('konservativ', 'conservative') },
        { value: 'disp', label: L('dispersiv', 'dispersive') },
      ],
      default: 'semi',
      visibleIf: (v) => v.mode === 'meselson',
    },
    { key: 'st', type: 'number', label: L('Packungsstufe', 'Packing stage'), min: 1, max: 5, step: 1, default: 1, visibleIf: (v) => v.mode === 'groesse' },
    {
      key: 'org',
      type: 'choice',
      label: L('Lebewesen', 'Organism'),
      options: [
        { value: 'mensch', label: L('Mensch', 'Human') },
        { value: 'ecoli', label: L('E. coli', 'E. coli') },
      ],
      default: 'mensch',
      visibleIf: (v) => v.mode === 'groesse',
    },
    {
      key: 'nu',
      type: 'choice',
      label: L('Startstellen', 'Origins'),
      options: [
        { value: '1', label: L('1', '1') },
        { value: '46', label: L('46 (eine je Chromosom)', '46 (one per chromosome)') },
        { value: '1000', label: L('1000', '1000') },
        { value: '30000', label: L('30 000', '30,000') },
      ],
      default: '30000',
      visibleIf: (v) => v.mode === 'groesse' && v.org === 'mensch',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'helix'
      ? L('Ziehe die Helix zur Seite, um sie zu drehen. Stelle die Windung auf 0: Was bleibt gleich?', 'Drag the helix sideways to rotate it. Set the twist to 0: what stays the same?')
      : v.mode === 'paare'
        ? L('Tippe eine Base an oder ziehe sie auf einen Platz. Nur das richtige Paar passt.', 'Tap a base or drag it onto a position. Only the right pair fits.')
        : v.mode === 'kopie'
          ? L('Spiele die Verdopplung ab oder ziehe den Fortschritt. Vertieft zeigt Enzyme und Primer.', 'Play the replication or drag the progress. Advanced shows enzymes and primers.')
          : v.mode === 'meselson'
            ? L('Gehe Generation für Generation vor. Welches Modell passt zu allen Messungen?', 'Go generation by generation. Which model fits all measurements?')
            : v.mode === 'groesse'
              ? L('Tippe die Stufen 1 bis 5 an und vergleiche die Dicke.', 'Tap stages 1 to 5 and compare the thickness.')
              : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'clear', label: L('Partner leeren', 'Clear partner'), visibleIf: (v) => v.mode === 'paare' },
    { id: 'solve', label: L('Auflösen', 'Solve'), visibleIf: (v) => v.mode === 'paare' },
    { id: 'run', label: L('Gabel laufen lassen', 'Run the fork'), primary: true, visibleIf: (v) => v.mode === 'kopie' },
    { id: 'step', label: L('Schritt weiter', 'Step forward'), visibleIf: (v) => v.mode === 'kopie' },
    { id: 'gnext', label: L('Noch einmal verdoppeln', 'Copy once more'), primary: true, visibleIf: (v) => v.mode === 'meselson' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'helix', label: L('Doppelhelix', 'Double helix'), values: { mode: 'helix', w: 100, dreh: 30, nt: 'aus' } },
    { id: 'leiter', label: L('Entwunden: die Leiter', 'Untwisted: the ladder'), values: { mode: 'helix', w: 0, dreh: 0 } },
    { id: 'nukleotid', label: L('Ein Nukleotid: das Phosphat', 'One nucleotide: the phosphate'), values: { mode: 'helix', nt: 'phosphat', w: 30, dreh: 0 } },
    { id: 'paaren', label: L('Partnerstrang legen', 'Build the partner strand'), values: { mode: 'paare', seq: 'ATGCCGATT', pt: '' } },
    { id: 'gc', label: L('Viele G–C-Paare', 'Many G–C pairs'), values: { mode: 'paare', seq: 'GGCCGCGAT', pt: '' } },
    { id: 'gpaart', label: L('Fertig gepaart', 'Fully paired'), values: { mode: 'paare', seq: 'ATGCCGATT', pt: 'TACGGCTAA' } },
    { id: 'kstart', label: L('Verdopplung von Anfang an', 'Replication from the start'), values: { mode: 'kopie', t: 0 } },
    { id: 'kgabel', label: L('Die Gabel in der Mitte', 'The fork halfway'), values: { mode: 'kopie', t: 40 } },
    { id: 'kenzyme', label: L('Vertieft: Leit- und Folgestrang', 'Advanced: leading and lagging strand'), values: { mode: 'kopie', t: 44, tief: true } },
    { id: 'kligase', label: L('Vertieft: Primer ersetzen und verbinden', 'Advanced: replace primers and join'), values: { mode: 'kopie', t: 70, tief: true } },
    { id: 'kzwei', label: L('Zwei Tochtermoleküle', 'Two daughter molecules'), values: { mode: 'kopie', t: 100 } },
    { id: 'm1', label: L('Meselson-Stahl: 1. Generation', 'Meselson–Stahl: generation 1'), values: { mode: 'meselson', g: 1, mo: 'semi' } },
    { id: 'm2', label: L('Meselson-Stahl: 2. Generation', 'Meselson–Stahl: generation 2'), values: { mode: 'meselson', g: 2, mo: 'disp' } },
    { id: 'mkons', label: L('Meselson-Stahl: konservativ prüfen', 'Meselson–Stahl: test conservative'), values: { mode: 'meselson', g: 1, mo: 'kons' } },
    { id: 'perlen', label: L('Größen: Perlenkette', 'Sizes: beads on a string'), values: { mode: 'groesse', st: 2, org: 'mensch', nu: '30000' } },
    { id: 'chromosom', label: L('Größen: Chromosom', 'Sizes: chromosome'), values: { mode: 'groesse', st: 5 } },
    { id: 'ecoli', label: L('Dauer bei E. coli', 'Copying time in E. coli'), values: { mode: 'groesse', st: 1, org: 'ecoli' } },
    { id: 'quiz', label: L('Üben: Aufgaben', 'Practice: tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasH'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    let time = 0;
    let spin = 0;
    /** stufenloser Fortschritt der Verdopplung */
    let progress = p.t;
    let dragArea: Rect | null = null;
    let dragging: { x: number; start: number } | null = null;
    let slot = -1;
    let pairDrag: PairState['drag'] = null;
    let pairStart: { x: number; y: number } | null = null;
    let slots: Rect[] = [];
    let wrong: PairState['wrong'] = null;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const still = () => prefersReducedMotion();
    const hide = () => ctx.isHidden('key');
    const seq = () => cleanSeq(p.seq);
    const partner = () => cleanPartner(seq(), p.pt);

    /** eine Base auf einen Platz legen */
    const place = (base: DnaBase, at = -1) => {
      const s = seq();
      const have = partner();
      let i = at >= 0 ? at : slot >= 0 && have[slot] === '-' ? slot : have.indexOf('-');
      if (i < 0 || have[i] !== '-') return;
      const a = s[i] as DnaBase;
      if (!fits(a, base)) {
        wrong = { slot: i, base, age: 0 };
        ctx.announce(tr('wrong', { a, b: base }));
        // die Meldung verschwindet auch ohne Animation beim nächsten richtigen Paar
        ctx.requestRender();
        return;
      }
      wrong = null;
      slot = -1;
      ctx.announce(tr('paired', { a, b: base }));
      ctx.set({ pt: have.slice(0, i) + base + have.slice(i + 1) });
    };

    const activate = (id: string) => {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('nt_')) {
        const part = id.slice(3) as Part;
        ctx.set({ nt: p.nt === part ? 'aus' : part });
      } else if (id.startsWith('slot')) {
        slot = Number(id.slice(4));
        ctx.requestRender();
      } else if (id.startsWith('base_')) place(id.slice(5) as DnaBase);
      else if (id.startsWith('gen')) ctx.set({ g: Number(id.slice(3)) });
      else if (id.startsWith('mo_')) ctx.set({ mo: id.slice(3) as CopyModel });
      else if (id.startsWith('st')) ctx.set({ st: Number(id.slice(2)) + 1 });
    };

    const find = (x: number, y: number) => {
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i]!;
        if (x >= h.r.x && x <= h.r.x + h.r.w && y >= h.r.y && y <= h.r.y + h.r.h) return h.id;
      }
      return null;
    };
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const logical = (q: { px: number; py: number }) => ({ x: q.px / scale, y: q.py / scale });

    surfaceEl.addTarget({
      contains: (px, py) => find(px / scale, py / scale) !== null || (!!dragArea && inside(dragArea, px / scale, py / scale)),
      pointerDown(q) {
        const { x, y } = logical(q);
        const id = find(x, y);
        if (id?.startsWith('base_') && !ctx.locked) {
          pairDrag = { base: id.slice(5) as DnaBase, x, y };
          pairStart = { x, y };
          ctx.requestRender();
          return true;
        }
        if (id) {
          activate(id);
          ctx.requestRender();
          return true;
        }
        if (dragArea && !ctx.locked) {
          dragging = { x, start: p.dreh };
          ctx.clock.pause();
          return true;
        }
        return false;
      },
      pointerMove(q) {
        const { x, y } = logical(q);
        if (pairDrag) {
          pairDrag = { base: pairDrag.base, x, y };
          ctx.requestRender();
        } else if (dragging) {
          const deg = dragging.start + (x - dragging.x) * 0.8;
          ctx.set({ dreh: Math.round(((deg % 360) + 360) % 360) });
        }
      },
      pointerUp(q) {
        const { x, y } = logical(q);
        if (pairDrag) {
          const base = pairDrag.base;
          pairDrag = null;
          const moved = pairStart ? Math.hypot(x - pairStart.x, y - pairStart.y) : 0;
          if (moved < 8) place(base);
          else {
            const i = slots.findIndex((r) => inside({ x: r.x, y: r.y, w: r.w, h: r.h + 30 }, x, y));
            if (i >= 0) place(base, i);
          }
          ctx.requestRender();
        }
        dragging = null;
      },
      hover: (q) => {
        if (!q) return surfaceEl.setCursor('');
        const { x, y } = logical(q);
        surfaceEl.setCursor(find(x, y) ? 'pointer' : dragArea && inside(dragArea, x, y) ? 'grab' : '');
      },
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

    const percent = (x: number) => fmt.num(x, x % 1 ? 1 : 0);

    const updateReadouts = () => {
      const mode = p.mode as Mode;
      let key: string | null = null;
      if (mode === 'helix') {
        ctx.readout('info', tr('rdHelix', { w: fmt.num(p.w, 0), d: fmt.num(p.dreh, 0) }));
        key = ctx.t('rdHelixKey');
      } else if (mode === 'paare') {
        const s = seq();
        const have = partner();
        ctx.readout('info', tr('rdPair', { s, n: baseShares(s, have).pairs, m: s.length }));
        const sh = baseShares(s);
        key = tr('rdPairKey', { p: complementDna(s), a: fmt.num(sh.A * 100, 0), g: fmt.num(sh.G * 100, 0), h: bondCount(s) });
      } else if (mode === 'kopie') {
        ctx.readout('info', tr('rdKopie', { t: fmt.num(p.t, 0) }));
        key = ctx.t(p.t <= 0 ? 'rdKopieStart' : p.t >= 100 ? 'rdKopieDone' : 'rdKopieRun');
      } else if (mode === 'meselson') {
        ctx.readout('info', tr('rdMes', { g: p.g, m: modelName(ctx.lang, p.mo as CopyModel) }));
        const list = bands('semi', p.g).map((b) => `${ctx.t(b.heavy === 1 ? 'heavy' : b.heavy === 0 ? 'light' : 'middle')} ${percent(b.share * 100)} %`);
        key = tr('rdMesKey', { b: list.join(', ') });
      } else if (mode === 'groesse') {
        const human = p.org === 'mensch';
        const org = human ? HUMAN : ECOLI;
        const m = lengthM(org.bp);
        ctx.readout('info', tr('rdSize', { s: p.st, n: STAGES[p.st - 1]!.name[ctx.lang === 'de' ? 0 : 1] }));
        key = tr('rdSizeKey', {
          l: human ? `${fmt.num(m, 1)} m` : `${fmt.num(m * 1000, 1)} mm`,
          t: duration(ctx.lang, (x, d) => fmt.num(x, d), replicationSeconds(org.bp, human ? Number(p.nu) : 1, org.speed)),
        });
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.total, s: score.streak }));
      }
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { helix: 'canvasH', paare: 'canvasP', kopie: 'canvasK', meselson: 'canvasM', groesse: 'canvasG', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasH';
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
        if (fresh || changed.has('seq') || changed.has('mode')) {
          slot = -1;
          wrong = null;
          pairDrag = null;
        }
        if (source !== 'sim' && (fresh || changed.has('t'))) progress = p.t;
        if (source !== 'sim' && changed.has('dreh')) spin = 0;
        // die Helix dreht sich von selbst, die Gabel läuft erst auf Wunsch
        if (fresh || changed.has('mode')) {
          if (p.mode === 'helix' && !still()) ctx.clock.play();
          else ctx.clock.pause();
        }
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'clear') {
          wrong = null;
          ctx.set({ pt: '' });
        } else if (id === 'solve') {
          wrong = null;
          ctx.set({ pt: complementDna(seq()) });
        } else if (id === 'run') {
          if (still()) ctx.set({ t: p.t >= 100 ? 0 : Math.min(100, p.t + 12) });
          else {
            if (progress >= 100) {
              progress = 0;
              ctx.set({ t: 0 });
            }
            ctx.clock.play();
          }
        } else if (id === 'step') {
          ctx.clock.pause();
          progress = p.t >= 100 ? 0 : Math.min(100, p.t + 8);
          ctx.set({ t: progress });
        } else if (id === 'gnext') ctx.set({ g: p.g >= 4 ? 0 : p.g + 1 });
        else if (id === 'check') runCheck();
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
        if (p.mode === 'helix') spin += h * SPIN;
        else if (p.mode === 'kopie') {
          if (progress >= 100) progress = 0;
          progress = Math.min(100, progress + (h * 100) / RUN_SECONDS);
          const t = progress >= 100 ? 100 : Math.floor(progress);
          if (t !== p.t) ctx.set({ t });
          if (progress >= 100) ctx.clock.pause();
        }
        if (wrong) wrong.age += h;
      },
      resetTime() {
        time = 0;
        spin = 0;
        if (p.mode === 'kopie') {
          progress = 0;
          ctx.set({ t: 0 });
        }
      },
      render() {
        const g = surfaceEl.begin();
        const k = Math.max(1, Math.min(1.5, Math.min(surfaceEl.width / 900, surfaceEl.height / 580)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surfaceEl.width / k, h: surfaceEl.height / k };
        hits = [];
        dragArea = null;
        slots = [];
        const v: BioView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
        };
        const mode = p.mode as Mode;
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'helix') {
          const rot = (p.dreh * Math.PI) / 180 + spin;
          dragArea = drawHelixView(v, r, { rot, windung: p.w / 100, part: p.nt as Part, hide: hide() }).drag;
        } else if (mode === 'paare') {
          slots = drawPairView(v, r, { seq: seq(), partner: partner(), slot, drag: pairDrag, wrong, hide: hide() }).slots;
        } else if (mode === 'kopie') {
          drawKopieView(v, r, { t: Math.abs(progress - p.t) < 1.01 ? progress : p.t, deep: p.tief, hide: hide() });
        } else if (mode === 'meselson') {
          drawMeselsonView(v, r, { g: p.g, model: p.mo as CopyModel, hide: hide() });
        } else if (mode === 'groesse') {
          drawSizeView(v, r, { stage: p.st - 1, org: p.org as 'mensch' | 'ecoli', origins: Number(p.nu), hide: hide() });
        } else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries: qTries, score });
        }
        g.restore();
        const targets = hits.filter((h) => h.label);
        const sig = targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => activate(h.id) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
