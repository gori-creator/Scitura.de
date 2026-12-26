import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { type Lang, type Tv, type View } from './common';
import { thomsonPeriod, timeConstant } from './model';
import { PRESETS } from './presets';
import { COIL_WINDOW, coilMessage, coilSummary, drawCoil, type CoilState } from './scene-coil';
import { caseChips, dampMessage, dampSummary, drawDamp, R_MAX, type DampState } from './scene-damp';
import { drawFeedback, feedbackMessage, FEEDBACK_SPAN, feedbackSummary, type FeedbackState } from './scene-feedback';
import { drawLc, lcMessage, lcSummary, CHARTS, WINDOW, type Chart, type LcState } from './scene-lc';
import { drawPendel, pendelMessage, pendelSummary } from './scene-pendel';
import { drawQuiz, showSolution, type Verdict } from './scene-quiz';
import { drawRadio, radioMessage, radioSummary, type RadioState } from './scene-radio';
import { STRINGS } from './strings';
import { checkTask, makeTask, type LcTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'lc' | 'daempf' | 'pendel' | 'spule' | 'radio' | 'rueck' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);

/** Zeigt Abspielen eine Bewegung? Beim Üben nicht. */
export const moves = (v: Values): boolean => v.mode !== 'ueben';

/**
 * Elektromagnetischer Schwingkreis und Selbstinduktion: Ladung, Strom und Energie,
 * Dämpfung, Vergleich mit dem Federpendel, Ein- und Ausschalten einer Spule,
 * Anregung und Resonanz am Radio, Rückkopplung und Aufgaben.
 */
export default defineSimulation({
  id: 'schwingkreis',
  animated: true,
  animatedIf: moves,
  layout: { aspect: 1.25, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lc', label: L('Schwingkreis', 'LC circuit') },
        { value: 'daempf', label: L('Dämpfung', 'Damping') },
        { value: 'pendel', label: L('Vergleich mit dem Federpendel', 'Compared with a spring pendulum') },
        { value: 'spule', label: L('Selbstinduktion: Ein- und Ausschalten', 'Self-induction: switching on and off') },
        { value: 'radio', label: L('Radio abstimmen (Resonanz)', 'Tuning a radio (resonance)') },
        { value: 'rueck', label: L('Rückkopplung: ungedämpfte Schwingung', 'Feedback: undamped oscillation') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'lc',
      display: 'menu',
    },
    {
      key: 'bild',
      type: 'choice',
      label: L('Diagramm', 'Graph'),
      options: [
        { value: 'zeit', label: L('U und I über der Zeit', 'U and I against time') },
        { value: 'energie', label: L('Energie über der Zeit', 'Energy against time') },
        { value: 'thomson', label: L('Periodendauer über C', 'Period against C') },
      ],
      default: 'zeit',
      visibleIf: is('lc'),
    },
    { key: 'C', type: 'number', label: L('Kapazität C', 'Capacitance C'), min: 10, max: 200, step: 5, default: 40, unit: 'µF', visibleIf: is('lc', 'daempf', 'pendel') },
    { key: 'Lh', type: 'number', label: L('Induktivität L', 'Inductance L'), min: 100, max: 1000, step: 10, default: 500, unit: 'H', visibleIf: is('lc', 'daempf', 'pendel', 'spule') },
    { key: 'R', type: 'number', label: L('Widerstand R (Dämpfung)', 'Resistance R (damping)'), min: 0, max: R_MAX, step: 10, default: 0, unit: 'Ω', visibleIf: is('lc', 'daempf', 'pendel', 'rueck') },
    { key: 'U0', type: 'number', label: L('Spannung U₀', 'Voltage U₀'), min: 2, max: 12, step: 1, default: 10, unit: 'V', visibleIf: is('lc', 'pendel', 'spule') },
    { key: 'tp', type: 'number', label: L('Zeitpunkt t in Perioden', 'Instant t in periods'), min: 0, max: WINDOW, step: 0.005, default: 0.125, visibleIf: is('lc', 'daempf', 'pendel'), help: L('Zeit seit dem Loslassen, gemessen in Perioden ohne Dämpfung.', 'Time since release, measured in undamped periods.') },
    {
      key: 'sw',
      type: 'choice',
      label: L('Vorgang', 'Process'),
      options: [
        { value: 'ein', label: L('Einschalten', 'Switching on') },
        { value: 'aus', label: L('Ausschalten', 'Switching off') },
      ],
      default: 'ein',
      visibleIf: is('spule'),
    },
    { key: 'Rz', type: 'number', label: L('Widerstand je Zweig R', 'Resistance per branch R'), min: 20, max: 500, step: 10, default: 100, unit: 'Ω', visibleIf: is('spule') },
    { key: 'tz', type: 'number', label: L('Zeit seit dem Schalten in L/R', 'Time since switching in L/R'), min: 0, max: COIL_WINDOW, step: 0.1, default: 1, visibleIf: is('spule') },
    {
      key: 'tempo',
      type: 'choice',
      label: L('Zeitlupe', 'Slow motion'),
      options: [
        { value: '0.25', label: L('¼', '¼') },
        { value: '0.5', label: L('½', '½') },
        { value: '1', label: L('1', '1') },
      ],
      default: '0.5',
      visibleIf: is('lc', 'daempf', 'pendel', 'spule'),
    },
    { key: 'dc', type: 'number', label: L('Drehkondensator C', 'Variable capacitor C'), min: 50, max: 400, step: 1, default: 160, unit: 'pF', visibleIf: is('radio') },
    { key: 'rr', type: 'number', label: L('Verlustwiderstand R (Trennschärfe)', 'Loss resistance R (selectivity)'), min: 5, max: 200, step: 5, default: 20, unit: 'Ω', visibleIf: is('radio') },
    { key: 'rk', type: 'boolean', label: L('Rückkopplung (Verstärker) einschalten', 'switch on feedback (amplifier)'), default: false, visibleIf: is('rueck') },
    { key: 'ps', type: 'number', label: L('gezeigte Zeit in Perioden', 'time shown in periods'), min: 0, max: FEEDBACK_SPAN, step: 0.25, default: FEEDBACK_SPAN, visibleIf: is('rueck') },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'start', label: L('Laden und loslassen', 'Charge and release'), primary: true, visibleIf: is('lc', 'daempf', 'pendel') },
    { id: 'toggle', label: L('Schalter umlegen', 'Flip the switch'), primary: true, visibleIf: is('spule') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('lc')(v)
      ? L('Sage voraus: Wie groß ist der Strom, wenn der Kondensator gerade leer ist?', 'Predict: how large is the current when the capacitor is just empty?')
      : is('daempf')(v)
        ? L('Erhöhe R. Wird das Entladen dabei immer schneller?', 'Increase R. Does the discharge always get faster?')
        : is('pendel')(v)
          ? L('Ordne zu: Welche Größe beim Pendel entspricht dem Strom?', 'Match: which pendulum quantity corresponds to the current?')
          : is('spule')(v)
            ? L('Tipp: „Schalter umlegen“ und auf die beiden Lampen achten.', 'Tip: “Flip the switch” and watch the two lamps.')
            : is('radio')(v)
              ? L('Drehe am Kondensator, bis ein Sender laut wird. Vergrößere dann den Widerstand.', 'Turn the capacitor until a station is loud. Then increase the resistance.')
              : is('rueck')(v)
                ? L('Schalte den Verstärker zu und drücke „Abspielen“.', 'Switch on the amplifier and press play.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv: Tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit seit dem Abspielen: Sekunden bzw. (Rückkopplung) Perioden. */
    let run = 0;
    let clockTime = 0;
    let task: LcTask = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const veiled = () => ctx.isHidden('res');
    const farad = () => Number(p.C) * 1e-6;
    const period = () => thomsonPeriod(Number(p.Lh), farad());
    const tau = () => timeConstant(Number(p.Lh), Number(p.Rz));
    /** Zeit der laufenden Ansicht, begrenzt auf das Zeitfenster. */
    const lcTime = () => Math.max(0, Math.min(WINDOW * period(), Number(p.tp) * period() + run));
    const coilTime = () => Math.max(0, Math.min(COIL_WINDOW * tau(), Number(p.tz) * tau() + run));
    const fbTime = () => Math.max(0, Math.min(FEEDBACK_SPAN, Number(p.ps) + run));

    const lcState = (): LcState => ({ l: Number(p.Lh), c: farad(), r: Number(p.R), u0: Number(p.U0), t: lcTime(), chart: (CHARTS as readonly string[]).includes(String(p.bild)) ? (p.bild as Chart) : 'zeit', hidden: veiled() });
    const dampState = (): DampState => ({ l: Number(p.Lh), c: farad(), r: Number(p.R), t: lcTime(), hidden: veiled() });
    const coilState = (): CoilState => ({ l: Number(p.Lh), r: Number(p.Rz), u0: Number(p.U0), on: p.sw !== 'aus', t: coilTime(), hidden: veiled() });
    const radioState = (): RadioState => ({ c: Number(p.dc) * 1e-12, r: Number(p.rr), t: clockTime, dpr: surface.dpr, hidden: veiled() });
    const fbState = (): FeedbackState => ({ l: Number(p.Lh), c: farad(), r: Number(p.R), on: Boolean(p.rk), x: fbTime(), hidden: veiled() });

    function message(): string {
      switch (mode()) {
        case 'lc':
          return lcMessage(tv, lcState()).text;
        case 'daempf':
          return dampMessage(tv, dampState()).text;
        case 'pendel':
          return pendelMessage(tv, lcState()).text;
        case 'spule':
          return coilMessage(tv, coilState()).text;
        case 'radio':
          return radioMessage(tv, radioState()).text;
        case 'rueck':
          return feedbackMessage(tv, fbState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function result(): string | null {
      switch (mode()) {
        case 'lc':
          return lcSummary(tv, lcState());
        case 'daempf':
          return dampSummary(tv, dampState());
        case 'pendel':
          return pendelSummary(tv, lcState());
        case 'spule':
          return coilSummary(tv, coilState());
        case 'radio':
          return radioSummary(tv, radioState());
        case 'rueck':
          return feedbackSummary(tv, fbState());
        default:
          return null;
      }
    }
    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }
    function halt(): void {
      ctx.clock.pause();
      run = 0;
    }
    /** Ablauf zeigen; bei reduzierter Bewegung gleich das Ende. */
    function play(end: number): void {
      if (prefersReducedMotion()) run = end;
      else ctx.clock.play();
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'bild') ctx.set({ bild: a as Chart });
      else if (kind === 'sw') ctx.set({ sw: a as 'ein' | 'aus' });
      else if (kind === 'rk') ctx.set({ rk: a === '1' });
      else if (kind === 'fall') {
        const hit = caseChips(Number(p.Lh), farad()).find((c) => c.id === a);
        if (hit) ctx.set({ R: hit.r });
      }
      refresh();
      if (mode() !== 'ueben') ctx.announce(message());
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res === null ? 'invalid' : res ? 'ok' : 'wrong';
      if (res === null || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res) {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res ? 'qOk' : 'qNo')} ${solution}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (fresh || ['mode', 'tp', 'tz', 'ps', 'sw', 'C', 'Lh', 'R', 'Rz', 'rk'].some((k) => changed.has(k as never))) halt();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'start') {
          ctx.set({ tp: 0 });
          run = 0;
          play(WINDOW * period());
        } else if (id === 'toggle') {
          ctx.set({ sw: p.sw === 'aus' ? 'ein' : 'aus', tz: 0 });
          run = 0;
          play(COIL_WINDOW * tau());
        }
        refresh();
      },
      tick(dt) {
        if (!moves(p as unknown as Values)) {
          ctx.clock.pause();
          return;
        }
        const step = Math.min(dt, 0.1);
        const tempo = Number(p.tempo) || 0.5;
        const m = mode();
        if (m === 'radio') clockTime += step;
        else {
          // Ablauf am Ende: von vorn beginnen
          const [now, end, speed, base] =
            m === 'spule'
              ? [coilTime(), COIL_WINDOW * tau(), tempo * Math.max(2, tau()), Number(p.tz) * tau()]
              : m === 'rueck'
                ? [fbTime(), FEEDBACK_SPAN, 1.2, Number(p.ps)]
                : [lcTime(), WINDOW * period(), tempo, Number(p.tp) * period()];
          if (now >= end - 1e-9) run = -base;
          else run += step * speed;
          if (prefersReducedMotion()) run = end - base;
          if (base + run >= end) {
            run = end - base;
            ctx.clock.pause();
          }
        }
        refresh();
      },
      resetTime() {
        halt();
        clockTime = 0;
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
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'lc') drawLc(v, r, lcState());
        else if (m === 'daempf') drawDamp(v, r, dampState());
        else if (m === 'pendel') drawPendel(v, r, lcState());
        else if (m === 'spule') drawCoil(v, r, coilState());
        else if (m === 'radio') drawRadio(v, r, radioState());
        else if (m === 'rueck') drawFeedback(v, r, fbState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score, veiled: ctx.taskMode });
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
