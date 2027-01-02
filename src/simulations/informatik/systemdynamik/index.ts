import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { SETS, type InKind, type OutKind } from './data';
import { CAP, EULER_IDS, GROWTHS, IN_KINDS, MAX_MIN, MAX_ROUND, OUT_KINDS, STEPS, SYSTEMS, VARIANTS, type EulerId, type Growth, type OutMode, type SystemId, type Variant } from './model';
import { PRESETS } from './presets';
import { buildMessage, buildState, drawBuild } from './scene-build';
import { drawGrowth, growthMessage, growthState, hasLimit } from './scene-growth';
import { drawLoop, loopMessage, loopState, showValue } from './scene-loop';
import { drawQuiz } from './scene-quiz';
import { drawStep, showStep, stepMessage, stepState } from './scene-step';
import { drawTankView, tankMessage, tankState } from './scene-tank';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['bestand', 'rueck', 'schritt', 'wachstum', 'bauen', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, def: number, mode: Mode, step = 1) => ({
  key,
  type: 'number' as const,
  label,
  min,
  max,
  step,
  default: def,
  visibleIf: is(mode),
});
const DE = STRINGS.de as Record<string, string>;
const EN = STRINGS.en as Record<string, string>;
const choices = (list: readonly string[], prefix: string) => list.map((value) => ({ value, label: L(DE[prefix + value]!, EN[prefix + value]!) }));

/** Systemdynamik: Bestände und Flüsse fortschreiben, Rückkopplung, Zeitschritt, Wachstumsarten und eigene Modelle. */
export default defineSimulation({
  id: 'systemdynamik',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bestand', label: L('Bestand und Fluss', 'Stock and flow') },
        { value: 'rueck', label: L('Rückkopplung', 'Feedback') },
        { value: 'schritt', label: L('Zeitschritt', 'Time step') },
        { value: 'wachstum', label: L('Wachstum', 'Growth') },
        { value: 'bauen', label: L('Modell bauen', 'Build a model') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bestand',
    },
    // Bestand und Fluss
    num('b0', L('Bestand am Anfang (Liter)', 'Stock at the start (litres)'), 0, CAP, 20, 'bestand', 10),
    num('zu', L('Zufluss (l/min)', 'Inflow (l/min)'), 0, 20, 8, 'bestand'),
    { key: 'af', type: 'choice', label: L('Abfluss', 'Outflow'), options: choices(['fest', 'anteil'], 'of_'), default: 'fest', visibleIf: is('bestand') },
    num('ab', L('Abfluss (l/min oder %)', 'Outflow (l/min or %)'), 0, 20, 3, 'bestand'),
    num('n', L('Minute', 'Minute'), 0, MAX_MIN, 0, 'bestand'),
    // Rückkopplung
    { key: 'sy', type: 'choice', label: L('System', 'System'), options: choices(SYSTEMS, 'sy_'), default: 'kaninchen', visibleIf: is('rueck') },
    num('rt', L('Anteil je Schritt (%)', 'Share per step (%)'), 5, 50, 20, 'rueck', 5),
    num('rn', L('Schritt', 'Step'), 0, MAX_ROUND, 0, 'rueck'),
    // Zeitschritt
    { key: 'es', type: 'choice', label: L('Vorgang', 'Process'), options: choices(EULER_IDS, 'es_'), default: 'tee', visibleIf: is('schritt') },
    { key: 'dt', type: 'choice', label: L('Zeitschritt Δt', 'Time step Δt'), options: STEPS.map((d) => ({ value: d, label: L(`${d.replace('.', ',')} min`, `${d} min`) })), default: '5', visibleIf: is('schritt') },
    // Wachstum
    { key: 'wm', type: 'choice', label: L('Wachstum', 'Growth'), options: choices(GROWTHS, 'wm_'), default: 'expo', visibleIf: is('wachstum') },
    num('w0', L('Bestand am Anfang', 'Stock at the start'), 0, 200, 50, 'wachstum', 10),
    num('wr', L('Rate (% oder Stück je Jahr)', 'Rate (% or pieces per year)'), 5, 50, 10, 'wachstum'),
    { key: 'wk', type: 'number', label: L('Grenze', 'Limit'), min: 200, max: 1000, step: 50, default: 600, visibleIf: (v: Values) => v.mode === 'wachstum' && hasLimit(v.wm as Growth) },
    { key: 'wv', type: 'choice', label: L('Zum Vergleich', 'For comparison'), options: choices(VARIANTS, 'wv_'), default: 'aus', visibleIf: is('wachstum') },
    // Modell bauen
    { key: 'bd', type: 'choice', label: L('Messwerte', 'Measured data'), options: SETS.map((d) => ({ value: d.id, label: d.name })), default: 'wanne', visibleIf: is('bauen') },
    { key: 'bz', type: 'choice', label: L('Zufluss', 'Inflow'), options: choices(IN_KINDS, 'k_'), default: 'kein', visibleIf: is('bauen') },
    { key: 'bo', type: 'choice', label: L('Abfluss', 'Outflow'), options: choices(OUT_KINDS, 'k_'), default: 'kein', visibleIf: is('bauen') },
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, 'ueben'),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('bestand', 'rueck') },
    { id: 'five', label: L('5 Schritte', '5 steps'), visibleIf: is('bestand', 'rueck') },
    { id: 'all', label: L('Bis zum Ende', 'To the end'), visibleIf: is('bestand', 'rueck') },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('bestand', 'rueck') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      bestand: L('Stelle Zufluss und Abfluss ein. Geh Minute für Minute weiter.', 'Set inflow and outflow. Go on minute by minute.'),
      rueck: L('Wähle ein System und geh Schritt für Schritt weiter.', 'Choose a system and go on step by step.'),
      schritt: L('Wähle verschiedene Zeitschritte und vergleiche den Fehler.', 'Choose different time steps and compare the error.'),
      wachstum: L('Wähle eine Art von Wachstum. Verdopple einen Wert zum Vergleich.', 'Choose a kind of growth. Double one value for comparison.'),
      bauen: L('Wähle Zufluss und Abfluss, bis die Kurve durch die Messwerte läuft.', 'Choose inflow and outflow until the curve runs through the data.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.bestand;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Idee', 'Idea') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = (): Mode => MODES.find((m) => m === p.mode) ?? 'bestand';
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    /** „Nächster Schritt“ im verdeckten Zustand versucht. */
    let held = false;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const tank = () => ({ ...tankState(Number(p.b0), Number(p.zu), p.af as OutMode, Number(p.ab), Number(p.n), veiled()), held });
    const loop = () => ({ ...loopState(p.sy as SystemId, Number(p.rt), Number(p.rn), veiled()), held });
    const step = () => stepState(p.es as EulerId, Number(p.dt), veiled());
    const growth = () => growthState(p.wm as Growth, Number(p.w0), Number(p.wr), Number(p.wk), p.wv as Variant, veiled());
    const build = () => buildState(p.bd, p.bz as InKind, p.bo as OutKind, veiled());

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'bestand':
          return tankMessage(tv, tank()).text;
        case 'rueck':
          return loopMessage(tv, loop()).text;
        case 'schritt':
          return stepMessage(tv, step()).text;
        case 'wachstum':
          return growthMessage(tv, growth()).text;
        case 'bauen':
          return buildMessage(tv, build()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      held = false;
      const n = Number(id.replace(/^\D+/, ''));
      switch (mode()) {
        case 'bestand': {
          const d = id.endsWith('+') ? 1 : -1;
          const clamp = (x: number) => Math.min(20, Math.max(0, x));
          if (id[0] === 'z') ctx.set({ zu: clamp(Number(p.zu) + d) });
          else if (id[0] === 'a') ctx.set({ ab: clamp(Number(p.ab) + d) });
          else ctx.set({ af: n ? 'anteil' : 'fest' });
          break;
        }
        case 'rueck':
          ctx.set({ sy: SYSTEMS[n]!, rn: 0 });
          break;
        case 'schritt':
          if (id[0] === 'e') ctx.set({ es: EULER_IDS[n]! });
          else ctx.set({ dt: STEPS[n]! });
          break;
        case 'wachstum':
          ctx.set({ wm: GROWTHS[n]! });
          break;
        case 'bauen':
          if (id[0] === 'b') ctx.set({ bd: SETS[n]!.id, bz: 'kein', bo: 'kein' });
          else if (id[0] === 'i') ctx.set({ bz: IN_KINDS[n]! });
          else ctx.set({ bo: OUT_KINDS[n]! });
          break;
        default:
          // Nach der richtigen Antwort bleibt die Auswahl stehen
          if (qVerdict !== 'ok') ctx.set({ qa: String(n) });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    new TapTarget(surface, { hit: (px, py) => hits.find((h) => inside(h.r, px, py))?.id ?? null, onTap: tap });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || done) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const n = (x: number) => ctx.fmt.num(x, 1);
      switch (mode()) {
        case 'bestand': {
          const s = tank();
          return tr('resBestand', { n: s.n, b: n(s.level) });
        }
        case 'rueck': {
          const s = loop();
          return tr(s.n === 1 ? 'resRueck1' : 'resRueck', { n: s.n, b: showValue(tv, s, s.list[s.n]!) });
        }
        case 'schritt': {
          const s = step();
          return tr('resSchritt', { a: showStep(tv, s.id, s.at), r: showStep(tv, s.id, s.real) });
        }
        case 'wachstum': {
          const s = growth();
          const b = ctx.fmt.num(s.list.at(-1)!, 0);
          return s.other ? tr('resWachstumB', { b, w: tr(`wv_${s.variant}`), c: ctx.fmt.num(s.other.at(-1)!, 0) }) : tr('resWachstum', { b });
        }
        case 'bauen':
          return tr('resBauen', { p: n(build().off) });
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, src) {
        const first = src === 'init' || src === 'replace';
        held = false;
        if (src === 'input') {
          if (changed.has('sy') && !changed.has('rn')) ctx.set({ rn: 0 });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else {
          const key = mode() === 'bestand' ? 'n' : 'rn';
          const max = key === 'n' ? MAX_MIN : MAX_ROUND;
          const now = Number(p[key]);
          // Verdeckt nicht weiter: Jeder Schritt ändert, was beim Aufdecken steht
          held = id !== 'restart' && veiled();
          if (!held) ctx.set({ [key]: id === 'restart' ? 0 : id === 'all' ? max : Math.min(max, now + (id === 'five' ? 5 : 1)) });
          ctx.announce(message());
        }
        refresh();
      },
      hiddenChange() {
        held = false;
        refresh();
      },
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
          still: prefersReducedMotion(),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'bestand') drawTankView(v, r, tank());
        else if (m === 'rueck') drawLoop(v, r, loop());
        else if (m === 'schritt') drawStep(v, r, step());
        else if (m === 'wachstum') drawGrowth(v, r, growth());
        else if (m === 'bauen') drawBuild(v, r, build());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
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
