import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { COUNTS, countOf, cyanineSize, energyScale, EV, fits, lengthParts, NMAX, particleOf, probability, quantum, scaled } from './model';
import { PRESETS } from './presets';
import { drawEndlich, endlichMessage, endlichStates, type EndlichState } from './scene-endlich';
import { drawFarb, farbDye, farbMessage, farbTopic, type FarbState } from './scene-farb';
import { drawLicht, lichtMessage, lichtTransition, type LichtState } from './scene-licht';
import { drawOrt, ortCounts, ortMessage, type OrtState } from './scene-ort';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawTopf, levelValues, topfMessage, type TopfState } from './scene-topf';
import { drawWelle, welleLength, welleMessage, welleRow, type WelleState } from './scene-welle';
import { STRINGS } from './strings';
import { checkTask, makeTask, taskNumber, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'welle' | 'topf' | 'ort' | 'licht' | 'farb' | 'endlich' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const boxModes = is('welle', 'topf', 'licht');
/** Sekunden, bis alle Messungen erschienen sind. */
const RUN_TIME = 3.5;

/**
 * Potentialtopf: stehende Wellen, Energiestufen, Aufenthaltswahrscheinlichkeit, Übergänge,
 * Farbstoffe und Quantenpunkte, endlich tiefer Topf und Aufgaben.
 */
export default defineSimulation({
  id: 'potentialtopf',
  animated: true,
  animatedIf: is('welle', 'topf', 'ort', 'licht'),
  layout: { aspect: 1.3, aspectNarrow: 0.62, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'welle', label: L('Stehende Wellen', 'Standing waves') },
        { value: 'topf', label: L('Energiestufen', 'Energy levels') },
        { value: 'ort', label: L('Aufenthaltsort', 'Position') },
        { value: 'licht', label: L('Übergänge und Licht', 'Transitions and light') },
        { value: 'farb', label: L('Farbstoffe und Quantenpunkte', 'Dyes and quantum dots') },
        { value: 'endlich', label: L('Endlich tiefer Topf', 'Finitely deep well') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'topf',
    },
    {
      key: 'tl',
      type: 'choice',
      label: L('Teilchen', 'Particle'),
      options: [
        { value: 'e', label: L('Elektron (nm)', 'Electron (nm)') },
        { value: 'p', label: L('Proton (nm)', 'Proton (nm)') },
        { value: 'k', label: L('Proton im Atomkern (fm)', 'Proton in a nucleus (fm)') },
      ],
      default: 'e',
      visibleIf: boxModes,
    },
    { key: 'lb', type: 'number', label: L('Breite des Topfs L', 'Width of the well L'), min: 0.2, max: 3, step: 0.05, default: 1, unit: 'nm', visibleIf: (v) => (boxModes(v) && v.tl !== 'k') || is('ort', 'endlich')(v) },
    { key: 'lf', type: 'number', label: L('Breite im Atomkern L', 'Width in the nucleus L'), min: 6, max: 20, step: 1, default: 10, unit: 'fm', visibleIf: (v) => boxModes(v) && v.tl === 'k' },
    { key: 'k', type: 'number', label: L('Halbe Wellen k', 'Half waves k'), min: 0, max: 6, step: 0.05, default: 2, visibleIf: is('welle') },
    { key: 'n', type: 'number', label: L('Zustand n', 'State n'), min: 1, max: NMAX, step: 1, default: 1, visibleIf: is('topf', 'ort') },
    { key: 'bahn', type: 'boolean', label: L('Falsches Bild „Bahn“ zeigen', 'Show the wrong “path” picture'), default: false, visibleIf: is('topf') },
    { key: 'xa', type: 'number', label: L('Bereich von', 'Region from'), min: 0, max: 1, step: 0.05, default: 0.4, unit: '· L', visibleIf: is('ort') },
    { key: 'xb', type: 'number', label: L('Bereich bis', 'Region to'), min: 0, max: 1, step: 0.05, default: 0.6, unit: '· L', visibleIf: is('ort') },
    { key: 'nm', type: 'choice', label: L('Messungen', 'Measurements'), options: COUNTS.map((c) => ({ value: String(c), label: c === 0 ? L('keine', 'none') : L(String(c), String(c)) })), default: '0', visibleIf: is('ort') },
    { key: 'sn', type: 'number', label: L('Zufallsnummer', 'Random number'), min: 1, max: 99, step: 1, default: 1, help: L('Gleiche Nummer, gleiche Messwerte.', 'Same number, same measurements.'), visibleIf: is('ort') },
    { key: 'kl', type: 'boolean', label: L('Klassisches Teilchen einzeichnen', 'Draw the classical particle'), default: true, visibleIf: is('ort') },
    { key: 'na', type: 'number', label: L('Start n', 'Start n'), min: 1, max: NMAX, step: 1, default: 2, visibleIf: is('licht') },
    { key: 'nb', type: 'number', label: L('Ziel n', 'Target n'), min: 1, max: NMAX, step: 1, default: 1, visibleIf: is('licht') },
    {
      key: 'st',
      type: 'choice',
      label: L('Anwendung', 'Application'),
      options: [
        { value: 'cyanin', label: L('Cyanin-Farbstoff', 'Cyanine dye') },
        { value: 'carotin', label: L('β-Carotin', 'β-carotene') },
        { value: 'punkte', label: L('Quantenpunkte', 'Quantum dots') },
      ],
      default: 'cyanin',
      visibleIf: is('farb'),
    },
    { key: 'ne', type: 'number', label: L('π-Elektronen N', 'π electrons N'), min: 6, max: 14, step: 2, default: 8, visibleIf: (v) => is('farb')(v) && v.st === 'cyanin' },
    { key: 'qd', type: 'number', label: L('Quantenpunkt Nr.', 'Quantum dot no.'), min: 1, max: 5, step: 1, default: 2, visibleIf: (v) => is('farb')(v) && v.st === 'punkte' },
    { key: 'v0', type: 'number', label: L('Tiefe des Topfs V₀', 'Depth of the well V₀'), min: 1, max: 20, step: 0.5, default: 6, unit: 'eV', visibleIf: is('endlich') },
    { key: 'fz', type: 'number', label: L('Zustand n', 'State n'), min: 1, max: 25, step: 1, default: 1, visibleIf: is('endlich') },
    { key: 'cmp', type: 'boolean', label: L('Unendlich tiefen Topf vergleichen', 'Compare with the infinite well'), default: true, visibleIf: is('endlich') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'measure', label: L('Noch einmal messen', 'Measure again'), primary: true, visibleIf: is('ort') },
    { id: 'swap', label: L('Richtung tauschen', 'Swap direction'), visibleIf: is('licht') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('welle')(v)
      ? L('Stelle k ein: Welche Wellen passen zwischen die Wände?', 'Set k: which waves fit between the walls?')
      : is('topf')(v)
        ? L('Sag voraus, wie viele Knoten der nächste Zustand hat.', 'Predict how many nodes the next state has.')
        : is('ort')(v)
          ? L('Schätze die Fläche, dann miss und vergleiche mit dem klassischen Teilchen.', 'Estimate the area, then measure and compare with the classical particle.')
          : is('licht')(v)
            ? L('Wähle Start und Ziel. Welche Farbe erwartest du?', 'Choose start and target. Which colour do you expect?')
            : is('farb')(v)
              ? L('Längere Kette: Wird das absorbierte Licht kurzwelliger oder langwelliger?', 'Longer chain: does the absorbed light get shorter or longer in wavelength?')
              : is('endlich')(v)
                ? L('Verändere Tiefe und Breite. Wie viele Zustände bleiben gebunden?', 'Change depth and width. How many states stay bound?')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 620);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    /** Sekunden seit Beginn der Animation (0 = steht still). */
    let time = 0;
    /** Zahl der gezeigten Messungen beim Abspielen. */
    let shown = Number.POSITIVE_INFINITY;
    let runT = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const particle = () => particleOf(p.tl);
    const width = () => (particle() === 'k' ? Number(p.lf) : Number(p.lb));

    const welle = (): WelleState => ({ k: Number(p.k), width: width(), particle: particle(), hidden: veiled() });
    const topf = (): TopfState => ({ n: quantum(p.n), width: width(), particle: particle(), path: Boolean(p.bahn), hidden: veiled() });
    const ort = (): OrtState => ({ n: quantum(p.n), a: Number(p.xa), b: Number(p.xb), count: countOf(p.nm), seed: Number(p.sn), classic: Boolean(p.kl), width: Number(p.lb), shown, hidden: veiled() });
    const licht = (): LichtState => ({ from: quantum(p.na), to: quantum(p.nb), width: width(), particle: particle(), hidden: veiled() });
    const farb = (): FarbState => ({ topic: farbTopic(p.st), electrons: cyanineSize(p.ne), dot: quantum(p.qd, 5), hidden: veiled() });
    const endlich = (): EndlichState => ({ depth: Number(p.v0), width: Number(p.lb), state: Number(p.fz), compare: Boolean(p.cmp), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'welle') return welleMessage(tv, welle()).text;
      if (m === 'topf') return topfMessage(tv, topf()).text;
      if (m === 'ort') return ortMessage(tv, ort()).text;
      if (m === 'licht') return lichtMessage(tv, licht()).text;
      if (m === 'farb') return farbMessage(tv, farb()).text;
      if (m === 'endlich') return endlichMessage(tv, endlich()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }

    const length = (nm: number): string => {
      const part = lengthParts(nm);
      return `${ctx.fmt.fixed(part.value, part.digits)} ${part.unit}`;
    };

    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      if (m === 'welle') {
        const s = welle();
        if (!fits(s.k)) return null;
        const scale = energyScale(welleRow(s, 1).energy);
        return `λ = ${welleLength(ctx, s, s.k)}, E = ${f.fixed(scaled(welleRow(s, s.k).energy, scale), scale.decimals)} ${scale.unit}`;
      }
      if (m === 'topf') {
        const s = topf();
        const { scale, values } = levelValues(s);
        return `E${s.n} = ${f.fixed(values[s.n - 1]!, scale.decimals)} ${scale.unit}`;
      }
      if (m === 'ort') {
        const s = ort();
        const base = `P = ${f.fixed(probability(s.n, s.a, s.b) * 100, 1)} %`;
        if (!s.count) return base;
        const c = ortCounts(s);
        return `${base}; ${tr(c.total === 1 ? 'oMeasOne' : 'oMeas', { k: c.inside, n: c.total })}`;
      }
      if (m === 'licht') {
        const t = lichtTransition(licht());
        return t ? `ΔE = ${f.fixed(t.delta, t.scale.decimals)} ${t.scale.unit}, λ = ${length(t.lambdaNm)}` : null;
      }
      if (m === 'farb') {
        const s = farb();
        if (s.topic === 'punkte') return null;
        const d = farbDye(s);
        return `ΔE = ${f.fixed(d.delta, d.scale.decimals)} ${d.scale.unit}, λ = ${length(d.lambdaNm)}`;
      }
      if (m === 'endlich') {
        const list = endlichStates(endlich());
        return `${list.length}: ${list.map((st) => `${f.num(st.E / EV, 2)} eV`).join(', ')}`;
      }
      return null;
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      time = 0;
      runT = 0;
      shown = Number.POSITIVE_INFINITY;
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split(/-(.*)/);
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'k') ctx.set({ k: Number(a) });
      else if (kind === 'n' || kind === 'lv') ctx.set({ n: Number(a) });
      else if (kind === 'na') ctx.set({ na: Number(a) });
      else if (kind === 'nb') ctx.set({ nb: Number(a) });
      else if (kind === 'ft') ctx.set({ st: farbTopic(a) });
      else if (kind === 'ne') ctx.set({ ne: Number(a) });
      else if (kind === 'qd') ctx.set({ qd: Number(a) });
      else if (kind === 'fz') ctx.set({ fz: Number(a) });
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    let pointer = { x: 0, y: 0 };
    new TapTarget(surface, {
      hit: (px, py) => {
        pointer = { x: px, y: py };
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (pointer.x >= r.x && pointer.x <= r.x + r.w && pointer.y >= r.y && pointer.y <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${showSolution({ verdict, tries }) ? task.solution[lang] : ''}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || (source === 'input' && ['mode', 'n', 'nm', 'sn', 'na', 'nb'].some((k) => changed.has(k)))) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(taskNumber(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'measure') {
          halt();
          ctx.set({ sn: (Number(p.sn) % 99) + 1, nm: countOf(p.nm) === 0 ? '100' : String(p.nm) });
          ctx.announce(message());
        } else if (id === 'swap') {
          ctx.set({ na: quantum(p.nb), nb: quantum(p.na) });
          ctx.announce(message());
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        // Verdeckte Aufgabe: Bei den Messungen würde der Ablauf die Lösung zeigen
        if (veiled() || (m !== 'welle' && m !== 'topf' && m !== 'ort' && m !== 'licht')) {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) {
          halt();
          refresh();
          return;
        }
        const step = Math.min(dt, 0.2);
        time += step;
        if (m === 'ort') {
          const n = countOf(p.nm);
          if (!n) {
            ctx.set({ nm: '100' });
            return;
          }
          runT += step;
          shown = Math.max(1, Math.round(Math.pow(n, Math.min(1, runT / RUN_TIME))));
          if (runT >= RUN_TIME) halt();
          refresh();
          return;
        }
        ctx.requestRender();
      },
      resetTime() {
        halt();
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
          time,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'welle') drawWelle(v, r, welle());
        else if (m === 'topf') drawTopf(v, r, topf());
        else if (m === 'ort') drawOrt(v, r, ort());
        else if (m === 'licht') drawLicht(v, r, licht());
        else if (m === 'farb') drawFarb(v, r, farb());
        else if (m === 'endlich') drawEndlich(v, r, endlich());
        else drawQuiz(v, r, { n: taskNumber(p.qn), task, answer: String(p.qa), verdict, tries, score });
        // Alle Knöpfe im Bild sind auch über die Tastatur erreichbar
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
