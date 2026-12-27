import { defineSimulation, prefersReducedMotion, seededRandom, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { SymbolStyle } from '../../../sim-core/info';
import { inside, type View } from './common';
import {
  bit,
  clampInt,
  clampValue,
  FORBIDDEN_STEPS,
  LATCH_STEPS,
  loadRegister,
  MAX_PULSES,
  nextBefore,
  not,
  regWidth,
  restLevel,
  SAMPLES,
  togglePattern,
  type Before,
  type Bit,
  type GateKind,
  type Release,
  type Speed,
} from './model';
import { PRESETS } from './presets';
import { clockSentence, clockTime, drawClockView, type ClockState } from './scene-clock';
import { counterSentence, drawCounterView, type CounterState } from './scene-counter';
import { drawForbiddenView, forbiddenSentence, forbiddenTime, runOf, type ForbiddenState } from './scene-forbidden';
import { drawQuiz } from './scene-quiz';
import { drawRegisterView, nextValue, registerSentence, type RegisterState } from './scene-register';
import { drawRsView, rsResult, rsSentence, rsTime, type RsState } from './scene-rs';
import { STRINGS } from './strings';
import { checkTask, makeTask, type FlipFlopTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'rs' | 'verb' | 'takt' | 'reg' | 'zahl' | 'ueben';

/** Sekunden je Zeitschritt beim Abspielen. */
export const STEP_TIMES: Record<string, number> = { rs: 0.9, verb: 0.6, takt: 0.3, zahl: 0.5 };

const timed = (v: Record<string, unknown>) => v.mode === 'rs' || v.mode === 'verb' || v.mode === 'takt' || v.mode === 'zahl';
const gateMode = (v: Record<string, unknown>) => v.mode === 'rs' || v.mode === 'verb';

/**
 * Speichern mit Flipflops: RS-Flipflop mit Rückkopplung, verbotener Zustand,
 * D-Latch und D-Flipflop mit Takt, Register und Zähler.
 */
export default defineSimulation({
  id: 'flipflop',
  animated: true,
  animatedIf: (v) => timed(v),
  layout: { aspect: 1.55, aspectNarrow: 0.6, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'rs', label: L('RS-Flipflop', 'SR flip-flop') },
        { value: 'verb', label: L('Verboten', 'Forbidden') },
        { value: 'takt', label: L('Takt', 'Clock') },
        { value: 'reg', label: L('Register', 'Register') },
        { value: 'zahl', label: L('Zähler', 'Counter') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'rs',
    },
    {
      key: 'g',
      type: 'choice',
      label: L('Gatter', 'Gates'),
      options: [
        { value: 'nor', label: L('NOR (aktiv bei 1)', 'NOR (active at 1)') },
        { value: 'nand', label: L('NAND (aktiv bei 0)', 'NAND (active at 0)') },
      ],
      default: 'nor',
      visibleIf: gateMode,
    },
    { key: 's', type: 'boolean', label: L('Eingang S bzw. S̄', 'Input S or S̄'), default: false, visibleIf: (v) => v.mode === 'rs' },
    { key: 'r', type: 'boolean', label: L('Eingang R bzw. R̄', 'Input R or R̄'), default: false, visibleIf: (v) => v.mode === 'rs' },
    {
      key: 'a',
      type: 'choice',
      label: L('Vorher gespeichert', 'Stored before'),
      options: [
        { value: '0', label: L('0', '0') },
        { value: '1', label: L('1', '1') },
        { value: 'v', label: L('Q und Q̄ gleich', 'Q and Q̄ equal') },
        { value: 'x', label: L('unbestimmt', 'undetermined') },
      ],
      default: '1',
      // In der RS-Ansicht folgt der Zustand aus den Eingängen; ein Regler würde im Aufgabenmodus die Lösung verraten
      visibleIf: (v) => v.mode === 'verb',
    },
    { key: 'v', type: 'boolean', label: L('Strom an', 'Power on'), default: true, visibleIf: (v) => v.mode === 'rs' || v.mode === 'reg' },
    {
      key: 'rel',
      type: 'choice',
      label: L('Loslassen', 'Release'),
      options: [
        { value: 'beide', label: L('gleichzeitig', 'together') },
        { value: 's', label: L('S zuerst', 'S first') },
        { value: 'r', label: L('R zuerst', 'R first') },
      ],
      default: 'beide',
      visibleIf: (v) => v.mode === 'verb',
    },
    {
      key: 'w',
      type: 'choice',
      label: L('Tempo der Gatter', 'Speed of the gates'),
      options: [
        { value: 'gleich', label: L('gleich schnell', 'equally fast') },
        { value: 'oben', label: L('oberes schneller', 'upper faster') },
        { value: 'unten', label: L('unteres schneller', 'lower faster') },
      ],
      default: 'gleich',
      visibleIf: (v) => v.mode === 'verb',
    },
    {
      key: 'ff',
      type: 'choice',
      label: L('Speicher', 'Storage element'),
      options: [
        { value: 'd', label: L('D-Latch und D-Flipflop', 'D latch and D flip-flop') },
        { value: 'rs', label: L('getaktetes RS', 'clocked SR') },
      ],
      default: 'd',
      visibleIf: (v) => v.mode === 'takt',
    },
    { key: 'd', type: 'text', label: L('Signal D bzw. S (16 Stellen)', 'Signal D or S (16 digits)'), default: '0110101101001100', maxLength: 16, visibleIf: (v) => v.mode === 'takt' },
    { key: 'rp', type: 'text', label: L('Signal R (16 Stellen)', 'Signal R (16 digits)'), default: '0000011000110000', maxLength: 16, visibleIf: (v) => v.mode === 'takt' && v.ff === 'rs' },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), min: 0, max: 40, step: 1, default: 40, visibleIf: (v) => gateMode(v) || v.mode === 'takt' },
    {
      key: 'n',
      type: 'choice',
      label: L('Breite', 'Width'),
      options: [
        { value: '4', label: L('4 Bit', '4 bit') },
        { value: '8', label: L('8 Bit', '8 bit') },
      ],
      default: '4',
      visibleIf: (v) => v.mode === 'reg',
    },
    {
      key: 'rm',
      type: 'choice',
      label: L('Betrieb', 'Operation'),
      options: [
        { value: 'laden', label: L('parallel laden', 'parallel load') },
        { value: 'schieben', label: L('schieben', 'shift') },
      ],
      default: 'laden',
      visibleIf: (v) => v.mode === 'reg',
    },
    { key: 'e', type: 'number', label: L('Dateneingänge D', 'Data inputs D'), min: 0, max: 255, step: 1, default: 11, visibleIf: (v) => v.mode === 'reg' && v.rm === 'laden' },
    { key: 'st', type: 'number', label: L('Inhalt des Registers', 'Register content'), min: 0, max: 255, step: 1, default: 5, visibleIf: (v) => v.mode === 'reg' },
    { key: 'si', type: 'boolean', label: L('Serieller Eingang', 'Serial input'), default: true, visibleIf: (v) => v.mode === 'reg' && v.rm === 'schieben' },
    {
      key: 'dr',
      type: 'choice',
      label: L('Schieberichtung', 'Shift direction'),
      options: [
        { value: 'l', label: L('nach links', 'to the left') },
        { value: 'r', label: L('nach rechts', 'to the right') },
      ],
      default: 'l',
      visibleIf: (v) => v.mode === 'reg' && v.rm === 'schieben',
    },
    { key: 'k', type: 'number', label: L('Teilerstufen', 'Divider stages'), min: 1, max: 4, step: 1, default: 4, visibleIf: (v) => v.mode === 'zahl' },
    { key: 'p', type: 'number', label: L('Taktimpulse', 'Clock pulses'), min: 0, max: MAX_PULSES, step: 1, default: 13, visibleIf: (v) => v.mode === 'zahl' },
    {
      key: 'fq',
      type: 'choice',
      label: L('Taktfrequenz', 'Clock frequency'),
      options: [
        { value: '16', label: L('16 Hz', '16 Hz') },
        { value: '1000', label: L('1000 Hz', '1000 Hz') },
        { value: '32768', label: L('32768 Hz (Uhrenquarz)', '32768 Hz (watch crystal)') },
      ],
      default: '16',
      visibleIf: (v) => v.mode === 'zahl',
    },
    {
      key: 'sy',
      type: 'choice',
      label: L('Schaltzeichen', 'Symbols'),
      options: [
        { value: 'iec', label: L('Rechtecke (IEC)', 'Rectangles (IEC)') },
        { value: 'us', label: L('amerikanisch', 'American') },
      ],
      default: 'iec',
      visibleIf: (v) => gateMode(v) || v.mode === 'ueben' || (v.mode === 'takt' && v.ff === 'rs'),
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'clk', label: L('Taktimpuls', 'Clock pulse'), primary: true, visibleIf: (v) => v.mode === 'reg' },
    { id: 'run', label: L('Abspielen', 'Play'), primary: true, visibleIf: timed },
    { id: 'step', label: L('Ein Zeitschritt', 'One time step'), visibleIf: timed },
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: timed },
    { id: 'end', label: L('Zum Ende', 'To the end'), visibleIf: timed },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'rs'
      ? L('Eingänge antippen: Die Änderung läuft Gatter für Gatter durch.', 'Tap the inputs: the change travels gate by gate.')
      : v.mode === 'verb'
        ? L('Reihenfolge des Loslassens und Tempo der Gatter wählen, dann abspielen.', 'Choose the release order and the gate speed, then play.')
        : v.mode === 'takt'
          ? L('Felder im Zeitdiagramm antippen ändert die Eingangssignale.', 'Tap cells in the timing diagram to change the input signals.')
          : v.mode === 'reg'
            ? L('Bits antippen, dann „Taktimpuls“.', 'Tap bits, then “Clock pulse”.')
            : v.mode === 'zahl'
              ? L('Takt für Takt: Jede Stufe halbiert die Frequenz.', 'Pulse by pulse: each stage halves the frequency.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'q', label: L('Ausgang', 'Output'), spoiler: true },
    { key: 'note', label: L('Was passiert', 'What happens'), spoiler: true },
    { key: 'count', label: L('Speicher', 'Storage') },
    { key: 'score', label: L('Stand', 'Status') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const style = () => (p.sy === 'us' ? 'us' : 'iec') as SymbolStyle;
    const kind = () => (p.g === 'nand' ? 'nand' : 'nor') as GateKind;

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let playing = false;
    let acc = 0;
    /** Verdeckt weitergehen wollen: Die Ansicht sagt, warum nichts passiert. */
    let blocked = false;
    let history: number[] = [];
    let powerUps = 0;

    let task: FlipFlopTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Werte vor der letzten Änderung (für den gespeicherten Zustand). */
    const snap = () => ({ g: kind(), s: bit(p.s), r: bit(p.r), a: p.a as Before, v: !!p.v });
    let last = snap();

    const rsState = (): RsState => ({ kind: kind(), s: bit(p.s), r: bit(p.r), before: p.a as Before, t: Number(p.t), power: !!p.v });
    const forbiddenState = (): ForbiddenState => ({ kind: kind(), before: p.a === '1' ? '1' : '0', release: p.rel as Release, speed: p.w as Speed, t: Number(p.t) });
    const clockState = (): ClockState => ({ type: p.ff === 'rs' ? 'rs' : 'd', d: String(p.d), r: String(p.rp), t: Number(p.t) });
    const registerState = (): RegisterState => {
      const n = regWidth(p.n);
      const value = clampValue(p.st, n);
      return { n, op: p.rm === 'schieben' ? 'schieben' : 'laden', input: clampValue(p.e, n), value, serial: bit(p.si), dir: p.dr === 'r' ? 'r' : 'l', power: !!p.v, history: history.length ? history : [value] };
    };
    const counterState = (): CounterState => ({ stages: clampInt(p.k, 1, 4, 4), pulses: clampInt(p.p, 0, MAX_PULSES, 0), freq: Number(p.fq) });

    /* ---------------- Zeit ---------------- */
    /** Letzte Zeit der aktuellen Ansicht. */
    function endTime(): number {
      const m = mode();
      if (m === 'rs') {
        const res = rsResult(rsState());
        return res.osc ? LATCH_STEPS : res.t;
      }
      if (m === 'verb') return FORBIDDEN_STEPS;
      if (m === 'takt') return SAMPLES - 1;
      if (m === 'zahl') return MAX_PULSES;
      return 0;
    }
    function now(): number {
      const m = mode();
      if (m === 'rs') return rsTime(rsResult(rsState()), Number(p.t));
      if (m === 'verb') return forbiddenTime(Number(p.t));
      if (m === 'takt') return clockTime(Number(p.t));
      return clampInt(p.p, 0, MAX_PULSES, 0);
    }
    function setTime(t: number): void {
      const v = Math.max(0, Math.min(t, endTime()));
      ctx.set(mode() === 'zahl' ? { p: v } : { t: v });
      refresh();
    }
    function stop(): void {
      playing = false;
      ctx.clock.pause();
    }
    /** Verdeckt laufen keine Schritte: anhalten und sagen, warum. */
    function lock(): boolean {
      if (!ctx.hidden) return false;
      stop();
      blocked = true;
      ctx.announce(tr('locked'));
      refresh();
      return true;
    }
    function play(): void {
      if (prefersReducedMotion()) {
        setTime(endTime());
        return;
      }
      setTime(0);
      playing = true;
      acc = 0;
      ctx.clock.play();
    }

    /* ---------------- Eingänge ändern ---------------- */
    /**
     * Folgen einer Änderung (Regler oder Antippen): Der Zustand, mit dem das
     * Flipflop bisher war, wird zum „Vorher“, danach läuft die neue Einstellung.
     */
    function react(changed: ReadonlySet<string>): void {
      const prev = last;
      const g = kind();
      if (changed.has('v')) {
        if (p.v && !prev.v) {
          // Nach dem Einschalten ist der Inhalt zufällig
          const rand = seededRandom(1009 + ++powerUps * 37);
          ctx.set({ a: 'x', st: Math.floor(rand() * 2 ** regWidth(p.n)), t: 40 });
        }
        history = [];
      } else if (changed.has('g') && g !== prev.g) {
        // Gleiche Bedeutung behalten: Pegel der Eingänge umkehren
        if (!changed.has('s') && !changed.has('r')) ctx.set({ s: !!not(prev.s), r: !!not(prev.r), t: 40 });
      } else if ((changed.has('s') || changed.has('r')) && !changed.has('a')) {
        if (p.v) {
          ctx.set({ a: nextBefore(prev.g, prev.a, prev.s, prev.r) });
          if (mode() === 'rs' && !changed.has('t')) {
            // Verdeckt nichts abspielen, gleich ans Ende
            if (ctx.hidden) ctx.set({ t: 40 });
            else play();
          }
        }
      }
      last = snap();
    }
    /** Werte aus der Zeichenfläche setzen, wie von einem Regler. */
    function input(values: Record<string, unknown>): void {
      stop();
      last = snap();
      ctx.set(values);
      react(new Set(Object.keys(values)));
    }

    function clockPulse(): void {
      const s = registerState();
      if (!s.power) return;
      // Im Aufgabenmodus erst aufdecken: Der neue Inhalt wäre die Lösung
      if (ctx.hidden) {
        ctx.announce(tr(s.op === 'laden' ? 'regAskLoad' : 'regAskShift'));
        return;
      }
      if (!history.length) history = [s.value];
      const value = s.op === 'laden' ? loadRegister(s.input, s.n) : nextValue(s);
      history = [...history, value].slice(-4);
      ctx.set({ st: value });
      ctx.announce(registerSentence(viewFor(), { ...s, value }));
    }

    function tap(id: string): void {
      if (/^t\d+$/.test(id) && lock()) return;
      blocked = false;
      const [head, arg] = [id.split('-')[0]!, id.slice(id.indexOf('-') + 1)];
      if (id === 'sw-s') input({ s: !p.s });
      else if (id === 'sw-r') input({ r: !p.r });
      else if (head === 'g') input({ g: arg });
      else if (head === 'ff') input({ ff: arg, t: 40 });
      else if (head === 'rel') input({ rel: arg, t: 0 });
      else if (head === 'w') input({ w: arg, t: 0 });
      else if (head === 'rm') input({ rm: arg });
      else if (head === 'dr') input({ dr: arg });
      else if (head === 'n') {
        history = [];
        input({ n: arg, st: clampValue(p.st, regWidth(arg)), e: clampValue(p.e, regWidth(arg)) });
      } else if (head === 'k') input({ k: Number(arg) });
      else if (head === 'fq') input({ fq: arg });
      else if (id === 'power') input({ v: !p.v });
      else if (id === 'si') input({ si: !p.si });
      else if (id === 'clk') {
        stop();
        clockPulse();
      } else if (/^row\d\d$/.test(id)) input({ s: id[3] === '1', r: id[4] === '1' });
      else if (/^store\d$/.test(id)) {
        const rest = !!restLevel(kind());
        stop();
        ctx.set({ s: rest, r: rest, a: id.endsWith('1') ? '1' : '0', v: true, t: 40 });
        last = snap();
      } else if (/^e\d$/.test(id)) input({ e: clampValue(p.e, regWidth(p.n)) ^ (1 << Number(id.slice(1))) });
      else if (/^d\d+$/.test(id)) input({ d: togglePattern(p.d, Number(id.slice(1))) });
      else if (/^r\d+$/.test(id)) input({ rp: togglePattern(p.rp, Number(id.slice(1))) });
      else if (/^t\d+$/.test(id)) {
        stop();
        // Im Zähler zählt die Achse halbe Takte
        const t = Number(id.slice(1));
        setTime(mode() === 'zahl' ? Math.floor((t + 1) / 2) : t);
        return;
      } else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        if (verdict !== 'ok') verdict = null;
      }
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) if (inside(hits[i]!.r, px, py)) return hits[i]!.id;
        return null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = verdict === 'ok';
      verdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
      if (res === 'invalid' || solved) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    function sentence(): string {
      const v = { tr, hidden: ctx.hidden, blocked };
      const m = mode();
      if (m === 'rs') return rsSentence(v, rsState());
      if (m === 'verb') return forbiddenSentence(v, forbiddenState());
      if (m === 'takt') return clockSentence(v, clockState());
      if (m === 'reg') return registerSentence(v, registerState());
      if (m === 'zahl') return counterSentence(v, counterState());
      return '';
    }
    function outputText(): string | null {
      const m = mode();
      if (m === 'rs') {
        const s = rsState();
        const res = rsResult(s);
        if (!s.power || res.unknown) return 'Q = ?';
        const x = res.trace[rsTime(res, s.t)]!;
        return `Q = ${x.q}, Q\u0304 = ${x.n}`;
      }
      if (m === 'verb') {
        const x = runOf(forbiddenState()).trace[forbiddenTime(Number(p.t))]!;
        return `Q = ${x.q}, Q\u0304 = ${x.n}`;
      }
      if (m === 'reg') return p.v ? String(registerState().value) : '—';
      if (m === 'zahl') {
        const c = counterState();
        return String(c.pulses % 2 ** c.stages);
      }
      return null;
    }
    function updateReadouts(): void {
      const m = mode();
      ctx.readout('q', outputText());
      ctx.readout('note', m === 'ueben' ? null : sentence());
      const bits = m === 'reg' ? regWidth(p.n) : m === 'zahl' ? counterState().stages : m === 'ueben' ? 0 : m === 'takt' && p.ff !== 'rs' ? 0 : 1;
      ctx.readout('count', bits ? tr('bits', { n: bits }) : null);
      ctx.readout('score', m === 'ueben' ? tr('rdTask', { k: score.right, n: score.total, s: score.streak }) : null);
    }
    function canvasLabel(): void {
      const key = { rs: 'canvasRs', verb: 'canvasForbidden', takt: 'canvasClock', reg: 'canvasRegister', zahl: 'canvasCounter', ueben: 'canvasQuiz' }[mode()];
      const text = sentence();
      surface.canvas.setAttribute('aria-label', text ? `${ctx.t(key)}: ${text}` : ctx.t(key));
    }
    function refresh(): void {
      updateReadouts();
      canvasLabel();
      ctx.requestRender();
    }
    function viewFor(): View {
      return {
        g: surface.g,
        th: ctx.theme,
        lang: ctx.lang,
        fmt: ctx.fmt,
        tr,
        hit: (id, r, label) => hits.push({ id, r, label }),
        compact: surface.width < 560,
        hidden: ctx.hidden,
        blocked,
        style: style(),
        image: (key) => ctx.images.get(key) ?? null,
      };
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source !== 'sim') blocked = false;
        if (source === 'input') {
          if (changed.has('n')) {
            const n = regWidth(p.n);
            ctx.set({ st: clampValue(p.st, n), e: clampValue(p.e, n) });
          }
          // Neue Einstellung: Ergebnis zeigen, nicht mitten im Ablauf stehen bleiben
          if (['rel', 'w', 'ff', 'a', 'mode'].some((k) => changed.has(k)) && !changed.has('t')) ctx.set({ t: 40 });
          react(changed);
          if (changed.has('t') || changed.has('p')) stop();
        }
        if (fresh || ['mode', 'g', 'rel', 'w', 'ff', 'a'].some((k) => changed.has(k) && source !== 'sim')) stop();
        if (fresh || ['mode', 'n', 'rm'].some((k) => changed.has(k)) || (source === 'input' && changed.has('st'))) history = [];
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && source === 'input' && verdict !== 'ok') verdict = null;
        // Der verbotene Zustand beginnt immer mit einem gespeicherten Wert
        if (p.mode === 'verb' && p.a !== '0' && p.a !== '1') ctx.set({ a: '0' });
        last = snap();
        refresh();
      },
      action(id) {
        if (['run', 'step', 'back', 'end'].includes(id) && lock()) return;
        blocked = false;
        if (id === 'clk') {
          clockPulse();
        } else if (id === 'run') play();
        else if (id === 'step') {
          stop();
          setTime(now() >= endTime() ? 0 : now() + 1);
          ctx.announce(sentence());
          return;
        } else if (id === 'back') {
          stop();
          setTime(now() - 1);
          ctx.announce(sentence());
          return;
        } else if (id === 'end') {
          stop();
          setTime(endTime());
          return;
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!timed(p)) {
          stop();
          return;
        }
        if (lock()) return;
        if (!playing) {
          // Abspiel-Knopf der Seite: am Ende wieder von vorn
          playing = true;
          acc = 0;
          if (now() >= endTime()) setTime(0);
          return;
        }
        acc += Math.min(dt, 0.2);
        const step = STEP_TIMES[mode()] ?? 0.6;
        if (acc < step) return;
        acc -= step;
        const t = now() + 1;
        setTime(t);
        if (mode() !== 'takt') ctx.announce(sentence());
        if (t >= endTime()) {
          stop();
          if (mode() === 'takt') ctx.announce(sentence());
        }
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
      resetTime() {
        blocked = false;
        stop();
        setTime(0);
      },
      render() {
        surface.begin();
        hits = [];
        const v = viewFor();
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'rs') drawRsView(v, r, rsState());
        else if (m === 'verb') drawForbiddenView(v, r, forbiddenState());
        else if (m === 'takt') drawClockView(v, r, clockState());
        else if (m === 'reg') drawRegisterView(v, r, registerState());
        else if (m === 'zahl') drawCounterView(v, r, counterState());
        else drawQuiz(v, r, { task, answer: String(p.qa), verdict, tries, score });
        const keys: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
