import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import { advance, cellsAfter, counts, hoursAt, mitosisCells, mitosisDuration, mitosisShare, phaseAt, rootField, ROOT_CYCLE_HOURS, ROOT_PHASES, type RootPhase } from './model';
import { drawCountView, drawPhaseView, STEPS } from './scene-phasen';
import { drawQuiz } from './scene-quiz';
import { drawGrowthView } from './scene-wachstum';
import { drawRootView } from './scene-wurzel';
import { drawCycleView } from './scene-zyklus';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';
import { PHASE_NAME, SHORT } from './texts';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'phasen' | 'zaehlen' | 'zyklus' | 'wurzel' | 'wachstum' | 'ueben';
const isMode = (m: unknown, ...ms: Mode[]) => (ms as string[]).includes(String(m));
const hasTime = (m: unknown) => isMode(m, 'phasen', 'zaehlen', 'zyklus');

/**
 * Mitose und Zellzyklus (Klasse 9–12): eine Modellzelle (2n = 4) stufenlos
 * durch die Phasen, Zählen von Chromosomen und Chromatiden mit DNA-Kurve,
 * Uhr des Zellzyklus, Zwiebelwurzel zum Auszählen, Wachstum und Aufgaben.
 */
export default defineSimulation({
  id: 'mitose',
  images: { roots: 'zwiebel-wurzeln-glas.webp', slide: 'zwiebelwurzel-praeparat.webp' },
  animated: true,
  animatedIf: (v) => hasTime(v.mode),
  layout: { aspect: 1.65, aspectNarrow: 0.5, aspectPhone: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'phasen', label: L('Phasen der Mitose', 'Phases of mitosis') },
        { value: 'zaehlen', label: L('Zählen', 'Counting') },
        { value: 'zyklus', label: L('Zellzyklus', 'Cell cycle') },
        { value: 'wurzel', label: L('Wurzelspitze', 'Root tip') },
        { value: 'wachstum', label: L('Wachstum', 'Growth') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'phasen',
    },
    { key: 't', type: 'number', label: L('Ablauf', 'Progress'), min: 0, max: 100, step: 0.5, default: 6, unit: '%', visibleIf: (v) => hasTime(v.mode) },
    {
      key: 'zt',
      type: 'choice',
      label: L('Zelltyp', 'Cell type'),
      options: [
        { value: 'tier', label: L('Tierzelle', 'animal cell') },
        { value: 'pflanze', label: L('Pflanzenzelle', 'plant cell') },
      ],
      default: 'tier',
      visibleIf: (v) => hasTime(v.mode),
    },
    { key: 'bs', type: 'boolean', label: L('Beschriftung', 'Labels'), default: true, visibleIf: (v) => isMode(v.mode, 'phasen', 'zaehlen') },
    { key: 'mn', type: 'boolean', label: L('Zahlen für den Menschen (2n = 46)', 'Numbers for humans (2n = 46)'), default: false, visibleIf: (v) => v.mode === 'zaehlen' },
    { key: 'kf', type: 'boolean', label: L('Kontrolle fällt aus', 'Checks fail'), default: false, visibleIf: (v) => v.mode === 'zyklus' },
    { key: 'z', type: 'number', label: L('Ausgewählte Zelle', 'Selected cell'), min: 0, max: 48, step: 1, default: 0, visibleIf: (v) => v.mode === 'wurzel' },
    { key: 'n', type: 'number', label: L('Gezählte Zellen', 'Cells counted'), min: 50, max: 500, step: 25, default: 200, visibleIf: (v) => v.mode === 'wurzel' },
    { key: 'g', type: 'number', label: L('Teilungsrunden', 'Rounds of division'), min: 0, max: 10, step: 1, default: 3, visibleIf: (v) => v.mode === 'wachstum' },
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'phasen'
      ? L('Spiele die Teilung ab, ziehe den Regler „Ablauf“ oder tippe auf eine Phase.', 'Play the division, drag the “Progress” slider or tap a phase.')
      : v.mode === 'zaehlen'
        ? L('Beobachte: In welcher Phase ändert sich die DNA-Menge, wann die Zahl der Chromosomen?', 'Watch: in which phase does the amount of DNA change, and when the number of chromosomes?')
        : v.mode === 'zyklus'
          ? L('Wie lange dauert die Mitose im Vergleich zur Interphase? Schalte dann die Kontrolle aus.', 'How long is mitosis compared with interphase? Then switch off the checks.')
          : v.mode === 'wurzel'
            ? L('Tippe eine Zelle an und ordne sie einer Phase zu.', 'Tap a cell and assign it to a phase.')
            : v.mode === 'wachstum'
              ? L('Erhöhe die Zahl der Teilungsrunden: Wie viele Zellen sind es nach 10 Runden?', 'Increase the rounds of division: how many cells are there after 10 rounds?')
              : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'back', label: L('Schritt zurück', 'Step back'), visibleIf: (v) => isMode(v.mode, 'phasen', 'zaehlen') },
    { id: 'next', label: L('Schritt weiter', 'Next step'), primary: true, visibleIf: (v) => isMode(v.mode, 'phasen', 'zaehlen') },
    { id: 'clear', label: L('Zuordnungen löschen', 'Clear assignments'), visibleIf: (v) => v.mode === 'wurzel' },
    { id: 'divide', label: L('Nächste Teilung', 'Next division'), primary: true, visibleIf: (v) => v.mode === 'wachstum' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Interphase: der Zellkern', 'Interphase: the nucleus'), values: { mode: 'phasen', t: 6 } },
    { id: 'pro', label: L('Prophase: Chromosomen werden sichtbar', 'Prophase: chromosomes appear'), values: { mode: 'phasen', t: 42 } },
    { id: 'meta', label: L('Metaphase: alle in einer Ebene', 'Metaphase: all in one plane'), values: { mode: 'phasen', t: 55 } },
    { id: 'ana', label: L('Anaphase: Chromatiden trennen sich', 'Anaphase: chromatids separate'), values: { mode: 'phasen', t: 66 } },
    { id: 'telo', label: L('Telophase der Tierzelle', 'Telophase of the animal cell'), values: { mode: 'phasen', t: 82 } },
    { id: 'pflanze', label: L('Pflanzenzelle: Zellplatte', 'Plant cell: cell plate'), values: { mode: 'phasen', t: 82, zt: 'pflanze' } },
    { id: 'sphase', label: L('Zählen: DNA wird verdoppelt', 'Counting: DNA is copied'), values: { mode: 'zaehlen', t: 18 } },
    { id: 'mensch', label: L('Zählen beim Menschen (Anaphase)', 'Counting in humans (anaphase)'), values: { mode: 'zaehlen', t: 68, mn: true } },
    { id: 'uhr', label: L('Uhr: S-Phase', 'Clock: S phase'), values: { mode: 'zyklus', t: 18 } },
    { id: 'tumor', label: L('Wenn die Kontrolle ausfällt', 'When the checks fail'), values: { mode: 'zyklus', t: 29, kf: true } },
    { id: 'wurzel', label: L('Zwiebelwurzel: 200 Zellen', 'Onion root: 200 cells'), values: { mode: 'wurzel', n: 200, z: 0 } },
    { id: 'zehn', label: L('10 Teilungsrunden', '10 rounds of division'), values: { mode: 'wachstum', g: 10 } },
    { id: 'quiz', label: L('Üben: Phasen ordnen', 'Practice: order the phases'), values: { mode: 'ueben', qn: 2, qa: '' } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasP'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    let time = 0;
    /** Zeitpunkt beim Abspielen, feiner als der Schritt des Reglers */
    let playT: number | null = null;
    const answers = new Map<number, RootPhase>();
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const activate = (id: string) => {
      if (id.startsWith('t:')) {
        ctx.clock.pause();
        ctx.set({ t: Number(id.slice(2)) });
      } else if (id.startsWith('z:')) ctx.set({ z: Number(id.slice(2)) });
      else if (id.startsWith('ph:')) {
        const i = p.z - 1;
        const phase = ROOT_PHASES.find((q) => q === id.slice(3));
        if (i < 0 || !phase) return;
        answers.set(i, phase);
        const ok = rootField()[i] === phase;
        ctx.announce(tr(ok ? 'rootOk' : 'rootNo', { z: p.z, p: SHORT[phase][ctx.lang] }));
        ctx.requestRender();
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
      if (mode === 'phasen' || mode === 'zaehlen') {
        const c = counts(p.t, mode === 'zaehlen' && p.mn ? 46 : 4);
        info = ctx.isHidden('key') ? '?' : PHASE_NAME[phaseAt(p.t)][ctx.lang];
        key = tr('rdCounts', { c: c.chromosomes, t: c.chromatids });
      } else if (mode === 'zyklus') {
        info = ctx.isHidden('key') ? '?' : PHASE_NAME[phaseAt(p.t)][ctx.lang];
        key = tr('rdCycle', { h: fmt.num(hoursAt(p.t) % 24, 1), p: PHASE_NAME[phaseAt(p.t)][ctx.lang] });
      } else if (mode === 'wurzel') {
        const m = mitosisCells(p.n);
        info = tr('rdRoot', { m, n: p.n });
        const share = mitosisShare(m, p.n) * 100;
        key = tr('rdRootKey', { a: fmt.num(share, share % 1 ? 1 : 0), d: fmt.num(mitosisDuration(m, p.n, ROOT_CYCLE_HOURS), 1) });
      } else if (mode === 'wachstum') {
        info = tr('rdGrow', { g: p.g });
        key = tr('rdCells', { n: cellsAfter(p.g) });
      } else info = tr('qScore', { k: score.right, n: score.total, s: score.streak });
      ctx.readout('info', info);
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { phasen: 'canvasP', zaehlen: 'canvasZ', zyklus: 'canvasC', wurzel: 'canvasW', wachstum: 'canvasG', ueben: 'canvasQ' }[p.mode as Mode] ?? 'canvasP';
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
        if (source === 'replace') answers.clear();
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'back' || id === 'next') {
          ctx.clock.pause();
          const at = id === 'next' ? STEPS.find((s) => s > p.t + 0.4) : [...STEPS].reverse().find((s) => s < p.t - 0.4);
          playT = null;
          ctx.set({ t: at ?? (id === 'next' ? 100 : 0) });
          return;
        }
        if (id === 'clear') answers.clear();
        else if (id === 'divide') {
          ctx.set({ g: p.g >= 10 ? 0 : p.g + 1 });
          return;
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
        const plant = p.zt === 'pflanze';
        const hidden = ctx.isHidden('key');
        const phase = { t: p.t, plant, hidden, labels: p.bs, human: p.mn };
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (mode === 'phasen') drawPhaseView(v, r, phase);
        else if (mode === 'zaehlen') drawCountView(v, r, phase);
        else if (mode === 'zyklus') drawCycleView(v, r, { t: p.t, plant, hidden, missing: p.kf });
        else if (mode === 'wurzel') drawRootView(v, r, { sel: p.z, n: p.n, hidden, answers });
        else if (mode === 'wachstum') drawGrowthView(v, r, { g: p.g, hidden });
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
