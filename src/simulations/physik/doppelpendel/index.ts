import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { Lang, View } from './common';
import { energy, FlipMap, growthFit, differences, H, horizon, linearSolution, MAP_T, Orbit, simpleOrbit, startState, T_END, type Growth, type Method, type Pendulum, type Point } from './model';
import { PRESETS } from './presets';
import { drawEmpfind, empfindMessage, empfindRows, shownLambda, type EmpfindState } from './scene-empfind';
import { drawEnergie, energieMessage, ENERGY_S, type EnergieState } from './scene-energie';
import { drawKarte, karteMessage, type KarteState } from './scene-karte';
import { drawKlein, kleinMessage, SHOW_S, type KleinState } from './scene-klein';
import { drawLog, logMessage, logNumbers, R_MAX, R_MIN, type LogState } from './scene-log';
import { drawPendel, pendelMessage, type PendelState } from './scene-pendel';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawVorher, EXPONENTS, vorherMessage, type VorherState } from './scene-vorher';
import { STRINGS } from './strings';
import { checkTask, makeTask, taskNumber, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'pendel' | 'klein' | 'empfind' | 'vorher' | 'energie' | 'karte' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const timed = is('pendel', 'klein', 'empfind', 'energie');
/** Ansichten, in denen Start, Längen und Massen eine Rolle spielen. */
const physical = (v: Values) => !is('ueben')(v) && !(is('karte')(v) && v.kt === 'log');
/** Startwinkel gibt es nicht bei den kleinen Schwingungen (dort zählt die Amplitude). */
const angled = (v: Values) => physical(v) && !is('klein')(v);


/**
 * Doppelpendel und deterministisches Chaos: Bewegung, kleine Schwingungen, Empfindlichkeit,
 * Vorhersagbarkeit, Energie, Ordnung und Chaos (Karte und logistische Abbildung), Aufgaben.
 */
export default defineSimulation({
  id: 'doppelpendel',
  animated: true,
  animatedIf: timed,
  layout: { aspect: 1.3, aspectNarrow: 0.62, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'pendel', label: L('Doppelpendel', 'Double pendulum') },
        { value: 'klein', label: L('Kleine Schwingungen', 'Small oscillations') },
        { value: 'empfind', label: L('Empfindlichkeit', 'Sensitivity') },
        { value: 'vorher', label: L('Vorhersage', 'Forecast') },
        { value: 'energie', label: L('Energie', 'Energy') },
        { value: 'karte', label: L('Ordnung und Chaos', 'Order and chaos') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'pendel',
    },
    { key: 'kt', type: 'choice', label: L('Beispiel', 'Example'), options: [{ value: 'flip', label: L('Karte der Startwinkel', 'Map of start angles') }, { value: 'log', label: L('Logistische Abbildung', 'Logistic map') }], default: 'flip', visibleIf: is('karte') },
    { key: 'a1', type: 'number', label: L('Startwinkel oben θ₁', 'Start angle upper θ₁'), min: -180, max: 180, step: 1, default: 120, unit: '°', visibleIf: angled },
    { key: 'a2', type: 'number', label: L('Startwinkel unten θ₂', 'Start angle lower θ₂'), min: -180, max: 180, step: 1, default: 120, unit: '°', visibleIf: angled },
    { key: 'l1', type: 'number', label: L('Länge oben l₁', 'Upper length l₁'), min: 0.3, max: 2, step: 0.1, default: 1, unit: 'm', visibleIf: physical },
    { key: 'l2', type: 'number', label: L('Länge unten l₂', 'Lower length l₂'), min: 0.3, max: 2, step: 0.1, default: 1, unit: 'm', visibleIf: physical },
    { key: 'm1', type: 'number', label: L('Masse oben m₁', 'Upper mass m₁'), min: 0.1, max: 3, step: 0.1, default: 1, unit: 'kg', visibleIf: physical },
    { key: 'm2', type: 'number', label: L('Masse unten m₂', 'Lower mass m₂'), min: 0.1, max: 3, step: 0.1, default: 1, unit: 'kg', visibleIf: physical },
    { key: 't', type: 'number', label: L('Zeit t', 'Time t'), min: 0, max: T_END, step: 0.01, default: 8, unit: 's', visibleIf: timed },
    { key: 'spur', type: 'boolean', label: L('Spur der unteren Masse', 'Trace of the lower mass'), default: true, visibleIf: is('pendel') },
    { key: 'einfach', type: 'boolean', label: L('Einfaches Pendel vergleichen', 'Compare with a simple pendulum'), default: false, visibleIf: is('pendel') },
    { key: 'amp', type: 'number', label: L('Amplitude', 'Amplitude'), min: 1, max: 15, step: 1, default: 2, unit: '°', visibleIf: is('klein') },
    {
      key: 'mo',
      type: 'choice',
      label: L('Anregung', 'Excitation'),
      options: [
        { value: 'gleich', label: L('gleichsinnig', 'in phase') },
        { value: 'gegen', label: L('gegensinnig', 'opposite') },
        { value: 'mix', label: L('überlagert', 'superposed') },
      ],
      default: 'gleich',
      visibleIf: is('klein'),
    },
    { key: 'nl', type: 'boolean', label: L('Volle Rechnung dazu zeigen', 'Show the full calculation too'), default: false, visibleIf: is('klein') },
    {
      key: 'dk',
      type: 'choice',
      label: L('Startunterschied δ', 'Start difference δ'),
      options: [
        { value: 'gleich', label: L('keiner (gleich)', 'none (same)') },
        ...['1', '2', '3', '4', '5', '6', '7', '8'].map((k) => ({ value: k, label: L(`10 hoch −${k} Grad`, `10 to the −${k} degrees`) })),
      ],
      default: '3',
      display: 'menu',
      visibleIf: is('empfind', 'vorher'),
    },
    { key: 'np', type: 'choice', label: L('Zahl der Pendel', 'Number of pendulums'), options: [{ value: '2', label: L('2', '2') }, { value: '8', label: L('8', '8') }, { value: '24', label: L('24', '24') }], default: '2', visibleIf: is('empfind') },
    { key: 'tol', type: 'number', label: L('Erlaubter Fehler', 'Allowed error'), min: 1, max: 90, step: 1, default: 10, unit: '°', visibleIf: is('vorher') },
    { key: 'vgl', type: 'choice', label: L('Was unterscheidet sich?', 'What differs?'), options: [{ value: 'start', label: L('der Start', 'the start') }, { value: 'rechnung', label: L('die Schrittweite', 'the step size') }], default: 'start', visibleIf: is('vorher') },
    { key: 'gam', type: 'number', label: L('Reibung γ', 'Friction γ'), min: 0, max: 0.5, step: 0.01, default: 0, unit: '1/s', visibleIf: is('energie') },
    { key: 'vf', type: 'choice', label: L('Rechenverfahren', 'Numerical method'), options: [{ value: 'fein', label: L('Runge-Kutta, 0,002 s', 'Runge–Kutta, 0.002 s') }, { value: 'grob', label: L('Runge-Kutta, 0,05 s', 'Runge–Kutta, 0.05 s') }, { value: 'euler', label: L('Euler, 0,002 s', 'Euler, 0.002 s') }], default: 'fein', visibleIf: is('energie') },
    { key: 'r', type: 'number', label: L('Parameter r', 'Parameter r'), min: R_MIN, max: R_MAX, step: 0.001, default: 3.7, visibleIf: (v) => is('karte')(v) && v.kt === 'log' },
    { key: 'x0', type: 'number', label: L('Startwert x₀', 'Start value x₀'), min: 0.01, max: 0.99, step: 0.01, default: 0.3, visibleIf: (v) => is('karte')(v) && v.kt === 'log' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'show', label: L('Im Pendel ansehen', 'View in the pendulum'), primary: true, visibleIf: (v) => is('karte')(v) && v.kt === 'flip' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('pendel')(v)
      ? L('Sag voraus, ob die untere Stange überschlägt. Dann starte oder schiebe die Zeit.', 'Predict whether the lower rod will flip. Then press play or move the time.')
      : is('klein')(v)
        ? L('Wie ändern sich die Frequenzen, wenn die Stangen länger werden?', 'How do the frequencies change when the rods get longer?')
        : is('empfind')(v)
          ? L('Schätze, wann der Unterschied sichtbar wird. Wähle dann einen kleineren Startunterschied.', 'Guess when the difference becomes visible. Then choose a smaller start difference.')
          : is('vorher')(v)
            ? L('Zehnmal genauer gemessen: Wie viel länger hält die Vorhersage?', 'Measured ten times more precisely: how much longer does the forecast hold?')
            : is('energie')(v)
              ? L('Stelle Reibung ein oder wähle ein schlechtes Rechenverfahren.', 'Add friction or choose a poor numerical method.')
              : is('karte')(v)
                ? v.kt === 'log'
                  ? L('Tippe ins Diagramm, um r zu wählen.', 'Tap the diagram to pick r.')
                  : L('Tippe einen Startpunkt in der Karte an.', 'Tap a start point on the map.')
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
    const score = { right: 0, total: 0, streak: 0 };
    /** Laufende Zeit beim Abspielen (feiner als der Regler). */
    let playT = Number(p.t);

    const veiled = () => ctx.isHidden('res');
    const pendulum = (): Pendulum => ({ m1: Number(p.m1), m2: Number(p.m2), l1: Number(p.l1), l2: Number(p.l2) });
    const P = () => `${p.l1}|${p.l2}|${p.m1}|${p.m2}`;
    const A = () => `${P()}|${p.a1}|${p.a2}`;

    const cache = new Map<string, unknown>();
    function memo<T>(key: string, make: () => T): T {
      let v = cache.get(key) as T | undefined;
      if (v === undefined) {
        v = make();
        if (cache.size > 80) cache.delete(cache.keys().next().value!);
        cache.set(key, v);
      }
      return v;
    }
    /** Bahn ab den eingestellten Winkeln, oberer Winkel um `shift` Grad verschoben. */
    const orbit = (shift = 0, o: { h?: number; gamma?: number; method?: Method } = {}): Orbit =>
      memo(`o|${A()}|${shift}|${o.h ?? H}|${o.gamma ?? 0}|${o.method ?? 'rk4'}`, () => new Orbit(pendulum(), startState(Number(p.a1) + shift, Number(p.a2)), o));

    const delta = (): number => (p.dk === 'gleich' ? 0 : 10 ** -Number(p.dk));
    const diffOf = (d: number): Point[] => memo(`d|${A()}|${d}`, () => differences(orbit(), orbit(d)));
    const fitOf = (d: number): Growth => memo(`f|${A()}|${d}`, () => growthFit(diffOf(d)));

    const pendel = (): PendelState => ({
      orbit: orbit(),
      pendulum: pendulum(),
      t: Number(p.t),
      trail: Boolean(p.spur),
      simple: p.einfach ? memo(`s|${p.l1}|${p.l2}|${p.a1}`, () => simpleOrbit(Number(p.l1) + Number(p.l2), Number(p.a1))) : null,
      maxStart: Math.max(Math.abs(Number(p.a1)), Math.abs(Number(p.a2))),
      hidden: veiled(),
    });

    const klein = (): KleinState => {
      const choice = p.mo as KleinState['choice'];
      const sol = linearSolution(pendulum(), Number(p.amp), choice);
      const [a, b] = sol.angle(0);
      const full = memo(`k|${P()}|${p.amp}|${choice}`, () => new Orbit(pendulum(), startState(a, b)));
      return { pendulum: pendulum(), amp: Number(p.amp), choice, t: Number(p.t), orbit: full, nonlinear: Boolean(p.nl), hidden: veiled() };
    };

    const empfind = (): EmpfindState => {
      const d = delta();
      const n = Number(p.np);
      const fan = Array.from({ length: n }, (_, k) => orbit(k * d));
      return { pendulum: pendulum(), delta: d, fan, diff: diffOf(d), fit: fitOf(d), t: Number(p.t), hidden: veiled() };
    };

    const vorher = (): VorherState => {
      const d = delta();
      const tol = Number(p.tol);
      const compare = p.vgl === 'rechnung' ? 'rechnung' : 'start';
      const horizons = EXPONENTS.map((k) => memo(`h|${A()}|${k}|${tol}`, () => ({ v: horizon(orbit(), orbit(10 ** -k), tol) })).v);
      const diff = compare === 'rechnung' ? memo(`r|${A()}`, () => differences(orbit(), orbit(0, { h: H / 2 }))) : diffOf(d);
      const own = compare === 'rechnung' ? memo(`hr|${A()}|${tol}`, () => ({ v: horizon(orbit(), orbit(0, { h: H / 2 }), tol) })).v : d === 0 ? null : memo(`h|${A()}|${-Math.log10(d)}|${tol}`, () => ({ v: horizon(orbit(), orbit(d), tol) })).v;
      // λ aus dem kleinsten üblichen Startunterschied, damit die Faustformel auf Messwerten beruht
      const lambda = shownLambda(fitOf(1e-5));
      return { compare, tol, delta: d, horizons, diff, own, lambda, hidden: veiled() };
    };

    const energyState = (): EnergieState => {
      const method = p.vf as EnergieState['method'];
      const o = orbit(0, { gamma: Number(p.gam), h: method === 'grob' ? 0.05 : H, method: method === 'euler' ? 'euler' : 'rk4' });
      return { orbit: o, pendulum: pendulum(), t: Number(p.t), gamma: Number(p.gam), method, hidden: veiled() };
    };

    const flipMap = (): FlipMap => memo(`m|${P()}`, () => new FlipMap(pendulum()));
    const karte = (): KarteState => {
      const a1 = Number(p.a1);
      const a2 = Number(p.a2);
      const map = flipMap();
      return { map, pendulum: pendulum(), a1, a2, own: memo(`ft|${A()}`, () => ({ v: firstFlip(orbit()) })).v, hidden: veiled() };
    };
    /** Erster Überschlag auf derselben Bahn, die auch die Pendelansicht zeigt. */
    const firstFlip = (o: Orbit): number | null => {
      for (let t = o.dt; t <= MAP_T; t += o.dt) {
        const f = o.flipsUntil(t);
        if (f.lower + f.upper > 0) return t;
      }
      return null;
    };

    const logState = (): LogState => ({ r: Number(p.r), x0: Number(p.x0), hidden: veiled() });

    function message(): string {
      const m = mode();
      if (m === 'pendel') return pendelMessage(tv, pendel()).text;
      if (m === 'klein') return kleinMessage(tv, klein()).text;
      if (m === 'empfind') return empfindMessage(tv, empfind()).text;
      if (m === 'vorher') return vorherMessage(tv, vorher()).text;
      if (m === 'energie') return energieMessage(tv, energyState()).text;
      if (m === 'karte') return p.kt === 'log' ? logMessage(tv, logState()).text : karteMessage(tv, karte()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }

    function result(): string | null {
      const m = mode();
      const f = ctx.fmt;
      if (m === 'pendel') return `E = ${f.fixed(energy(orbit().at(Number(p.t)), pendulum()), 2)} J`;
      if (m === 'klein') {
        const { modes } = linearSolution(pendulum(), Number(p.amp), 'gleich');
        return `f₁ = ${f.fixed(modes[0].f, 3)} Hz, f₂ = ${f.fixed(modes[1].f, 3)} Hz`;
      }
      if (m === 'empfind') {
        const rows = empfindRows(tv, empfind());
        return `λ: ${rows[1]![1]}, ${rows[2]![0]}: ${rows[2]![1]}`;
      }
      if (m === 'vorher') {
        const s = vorher();
        return s.own === null ? tr('vNever') : `${tr('vOwn')}: ${f.fixed(s.own, 1)} s`;
      }
      if (m === 'energie') {
        const s = energyState();
        return `E = ${f.fixed(energy(s.orbit.at(s.t), s.pendulum), 2)} J`;
      }
      if (m === 'karte') {
        if (p.kt === 'log') return `λ = ${f.fixed(logNumbers(Number(p.r), Number(p.x0)).lambda, 3)}`;
        const s = karte();
        return s.own === null ? tr('mNone') : `${f.fixed(s.own, 1)} s`;
      }
      return null;
    }

    function refresh(): void {
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${mode()}`));
      ctx.readout('info', message());
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /* ---------------- Antippen ---------------- */
    let pointer = { x: 0, y: 0 };
    function tap(id: string): void {
      const [kind = '', a = ''] = id.split(/[-:](.*)/);
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'mo') ctx.set({ mo: a as 'mix' });
      else if (kind === 'dk') ctx.set({ dk: a });
      else if (kind === 'vg') ctx.set({ vgl: a as 'start' });
      else if (kind === 'kt') ctx.set({ kt: a as 'flip' });
      else if (kind === 'time') {
        const [x0 = 0, w = 1, max = 60] = a.split(':').map(Number);
        ctx.set({ t: Math.round(Math.max(0, Math.min(1, (pointer.x - x0) / w)) * max * 10) / 10 });
      } else if (kind === 'map') {
        const [x0 = 0, y0 = 0, size = 1] = a.split(':').map(Number);
        const clamp = (v: number) => Math.max(-180, Math.min(180, Math.round(v)));
        ctx.set({ a1: clamp(((pointer.x - x0) / size) * 360 - 180), a2: clamp(180 - ((pointer.y - y0) / size) * 360) });
      } else if (kind === 'rmap') {
        const [x0 = 0, w = 1] = a.split(':').map(Number);
        ctx.set({ r: Math.round((R_MIN + Math.max(0, Math.min(1, (pointer.x - x0) / w)) * (R_MAX - R_MIN)) * 1000) / 1000 });
      }
      if (mode() !== 'ueben') ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        pointer = { x: px, y: py };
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
        if (changed.has('t') && (source !== 'sim' || Math.abs(playT - Number(p.t)) > 0.2)) playT = Number(p.t);
        if (fresh || (source === 'input' && changed.has('mode'))) ctx.clock.pause();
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
        } else if (id === 'show') {
          ctx.set({ mode: 'pendel', t: 0 });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (!timed(p)) {
          ctx.clock.pause();
          return;
        }
        if (prefersReducedMotion()) {
          ctx.clock.pause();
          return;
        }
        const max = m === 'klein' ? SHOW_S : m === 'energie' ? ENERGY_S : T_END;
        if (playT >= max) playT = 0;
        playT = Math.min(max, playT + Math.min(dt, 0.1));
        ctx.set({ t: Math.round(playT * 100) / 100 });
        if (playT >= max) ctx.clock.pause();
      },
      resetTime() {
        playT = 0;
        ctx.set({ t: 0 });
        refresh();
      },
      hiddenChange: refresh,
      render() {
        // Die Karte wird stückweise berechnet (höchstens etwa 60 ms je Bild)
        if (mode() === 'karte' && p.kt === 'flip') {
          const map = flipMap();
          if (!map.done) {
            const stop = performance.now() + 45;
            map.work(() => performance.now() < stop);
            ctx.readout('info', message());
            ctx.requestRender();
          }
        }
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
        if (m === 'pendel') drawPendel(v, r, pendel());
        else if (m === 'klein') drawKlein(v, r, klein());
        else if (m === 'empfind') drawEmpfind(v, r, empfind());
        else if (m === 'vorher') drawVorher(v, r, vorher());
        else if (m === 'energie') drawEnergie(v, r, energyState());
        else if (m === 'karte') {
          if (p.kt === 'log') drawLog(v, r, logState());
          else drawKarte(v, r, karte(), P());
        } else drawQuiz(v, r, { n: taskNumber(p.qn), task, answer: String(p.qa), verdict, tries, score });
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
