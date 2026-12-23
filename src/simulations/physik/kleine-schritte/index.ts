import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { L, type Lang, type View } from './common';
import { appTable, APPS, BODIES, BODY_IDS, DIGITS, ERR_STEPS, ERR_T, fallVelocity, METHOD_NAMES, METHODS, rangeOf, round, stepCount, THROWS, type AppId, type BodyId, type Method, type MotionId, type ThrowId } from './model';
import { PRESETS } from './presets';
import { drawError, errorMessage, errorRows, errorText, exactAtT, type ErrorState } from './scene-error';
import { BODY_NAMES, drawFall, fallMessage, fallValues, type FallState } from './scene-fall';
import { drawMethods, energyRatio, methodsMessage, ratioText, run, type MethodsState } from './scene-methods';
import { clampStep, drawProgram, programMessage, traceOf, type ProgramState } from './scene-program';
import { drawQuiz } from './scene-quiz';
import { drawSteps, stepsMessage, stepsState, type StepsState } from './scene-steps';
import { best, drawThrow, throwMessage, throwValues, type ThrowState } from './scene-throw';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['idee', 'fall', 'fehler', 'verfahren', 'wurf', 'programm', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, mode: Mode, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf: is(mode) });
const bool = <K extends string>(key: K, label: { de: string; en: string }, mode: Mode) => ({ key, type: 'boolean' as const, label, default: false, visibleIf: is(mode) });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, mode: Mode) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf: is(mode),
});
/** Zahl als Auswahlwert mit Dezimalkomma. */
const secs = <V extends string>(values: readonly V[], unit: string): [V, string, string][] => values.map((x) => [x, `${x.replace('.', ',')} ${unit}`, `${x} ${unit}`]);

/**
 * Methode der kleinen Schritte: von Hand rechnen, Fall mit Luftwiderstand,
 * Schrittweite und Fehler, Verfahren im Vergleich, schiefer Wurf, Tabelle und
 * Programm sowie Übungsaufgaben.
 */
export default defineSimulation({
  id: 'kleine-schritte',
  layout: { aspect: 1.42, aspectNarrow: 0.55, aspectPhone: 0.47 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'idee', label: L('Die Idee', 'The idea') },
        { value: 'fall', label: L('Fall mit Luft', 'Fall with air') },
        { value: 'fehler', label: L('Schrittweite', 'Step size') },
        { value: 'verfahren', label: L('Verfahren', 'Methods') },
        { value: 'wurf', label: L('Wurf', 'Throw') },
        { value: 'programm', label: L('Programm', 'Program') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'idee',
    },
    // Die Idee
    choice('im', L('Bewegung', 'Motion'), [['fall', 'Fall mit Luftwiderstand', 'Fall with air drag'], ['feder', 'Feder', 'Spring'], ['bremsen', 'Vollbremsung', 'Emergency braking']] as const, 'fall', 'idee'),
    choice('idt', L('Zeitschritt Δt', 'Time step Δt'), secs(['2', '1', '0.5', '0.2', '0.1'] as const, 's'), '1', 'idee'),
    num('ik', L('Ausgeführte Schritte', 'Steps done'), 0, 100, 1, 0, 'idee'),
    // Fall
    choice('fb', L('Körper', 'Body'), BODY_IDS.map((id) => [id, ...BODY_NAMES[id]] as const), 'springer', 'fall'),
    num('ft', L('Zeitpunkt', 'Time'), 0, 100, 1, 30, 'fall', '%'),
    bool('fz', L('Vergleich: doppelte Masse, gleiche Form', 'Compare: twice the mass, same shape'), 'fall'),
    bool('fv', L('Ohne Luft (Vakuum)', 'No air (vacuum)'), 'fall'),
    // Schrittweite
    choice('em', L('Verfahren', 'Method'), [['euler', 'Euler', 'Euler'], ['heun', 'Heun', 'Heun'], ['rk4', 'Runge-Kutta 4', 'Runge-Kutta 4']] as const, 'euler', 'fehler'),
    choice('edt', L('Zeitschritt Δt', 'Time step Δt'), secs(ERR_STEPS.map(String), 's'), '1', 'fehler'),
    bool('er', L('Rechner mit nur 4 gültigen Ziffern', 'Calculator with only 4 significant digits'), 'fehler'),
    // Verfahren
    choice('vm', L('Zeigen', 'Show'), [['alle', 'alle', 'all'], ['euler', 'Euler', 'Euler'], ['cromer', 'Euler-Cromer', 'Euler-Cromer'], ['heun', 'Heun', 'Heun'], ['rk4', 'Runge-Kutta 4', 'Runge-Kutta 4']] as const, 'alle', 'verfahren'),
    choice('vdt', L('Zeitschritt Δt', 'Time step Δt'), secs(['0.05', '0.1', '0.2', '0.4', '0.8'] as const, 's'), '0.2', 'verfahren'),
    num('vn', L('Perioden', 'Periods'), 1, 10, 1, 3, 'verfahren'),
    // Wurf
    choice('wo', L('Wurfgegenstand', 'Projectile'), [['ball', 'Fußball', 'Football'], ['golf', 'Golfball', 'Golf ball'], ['kugel', 'Stoßkugel', 'Shot'], ['tt', 'Tischtennisball', 'Table tennis ball']] as const, 'ball', 'wurf'),
    num('wv', L('Abwurfgeschwindigkeit v₀', 'Launch speed v₀'), 5, 70, 0.5, 25, 'wurf', 'm/s'),
    num('wa', L('Abwurfwinkel α', 'Launch angle α'), 5, 85, 0.5, 45, 'wurf', '°'),
    num('wh', L('Abwurfhöhe h', 'Launch height h'), 0, 5, 0.5, 0, 'wurf', 'm'),
    choice('wdt', L('Zeitschritt der Punkte (Euler)', 'Step of the dots (Euler)'), secs(['0.5', '0.2', '0.1'] as const, 's'), '0.2', 'wurf'),
    // Programm
    choice('pa', L('Anwendung', 'Application'), [['fall', 'Fall mit Luft', 'Fall with air'], ['kuehl', 'Tee kühlt ab', 'Tea cooling'], ['kond', 'Kondensator', 'Capacitor']] as const, 'fall', 'programm'),
    choice('pd', L('Zeitschritt', 'Time step'), [['1', 'klein', 'small'], ['2', 'mittel', 'medium'], ['3', 'groß', 'large']] as const, '2', 'programm'),
    num('pz', L('Ausgeführte Zeilen', 'Lines executed'), 0, 300, 1, 0, 'programm'),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, 'ueben'),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('idee') },
    { id: 'all', label: L('Alle Schritte', 'All steps'), visibleIf: is('idee') },
    { id: 'line', label: L('Nächste Zeile', 'Next line'), primary: true, visibleIf: is('programm') },
    { id: 'loop', label: L('Ganzer Durchlauf', 'Whole loop pass'), visibleIf: is('programm') },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: is('idee', 'programm') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      idee: L('„Nächster Schritt“ rechnet eine Zeile: Kraft, Beschleunigung, neue Geschwindigkeit, neuer Ort.', '“Next step” computes one row: force, acceleration, new velocity, new position.'),
      fall: L('Schiebe den Zeitpunkt: Ab wann sind die beiden Kraftpfeile gleich lang?', 'Move the time slider: when are the two force arrows equally long?'),
      fehler: L('Halbiere Δt und beobachte den Fehler. Schalte auch den Rechner mit 4 Ziffern ein.', 'Halve Δt and watch the error. Also switch on the 4-digit calculator.'),
      verfahren: L('Vergrößere Δt: Welches Verfahren läuft zuerst davon?', 'Increase Δt: which method runs away first?'),
      wurf: L('Suche den besten Winkel und vergleiche mit 45°.', 'Find the best angle and compare with 45°.'),
      programm: L('Verfolge das Programm Zeile für Zeile: Es rechnet wie die Tabelle.', 'Follow the program line by line: it computes like the table.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.idee;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: {
    de: {
      canvasIdee: 'Diagramm und Wertetabelle: Die Methode der kleinen Schritte rechnet eine Bewegung Zeile für Zeile',
      canvasFall: 'Geschwindigkeit beim Fall mit Luftwiderstand, Körper mit Kraftpfeilen für Gewichtskraft und Luftwiderstand',
      canvasFehler: 'Näherung gegen genaue Kurve und Fehler in Abhängigkeit vom Zeitschritt',
      canvasVerfahren: 'Federschwingung mit vier Rechenverfahren: Ort und Energie über der Zeit',
      canvasWurf: 'Wurfbahn mit und ohne Luftwiderstand und Wurfweite über dem Abwurfwinkel',
      canvasProgramm: 'Python-Programm mit hervorgehobener Zeile, Variablen und Wertetabelle mit Formeln',
      canvasUeben: 'Übungsaufgabe zur Methode der kleinen Schritte',
      iIdee: 'Modell: Die Beschleunigung gilt für die Dauer Δt als konstant. Gerundet wird auf zwei Stellen, damit du jede Zeile nachrechnen kannst.',
      iFall: 'Modell: Widerstandskraft F = ½·ρ·c_w·A·v² mit ρ = 1,2 kg/m³, g = 9,81 m/s². c_w und A sind Richtwerte; in Wirklichkeit hängen sie von Haltung und Geschwindigkeit ab.',
      iFehler: 'Vergleich mit der genauen Lösung v(t) = v_G·tanh(g·t/v_G). Der Rechner mit 4 Ziffern rundet jede Zwischengröße.',
      iVerfahren: 'Die echte Feder ohne Reibung behält ihre Energie. Steigt E/E₀ über 1, erfindet das Verfahren Energie.',
      iWurf: 'Modell: nur Schwerkraft und Luftwiderstand. Auftrieb durch Drall (Golf, Fußball-Effet) und Wind fehlen.',
      iProgramm: 'Die Tabelle rechnet dieselbe Zeile wie das Programm. Beide runden, der Computer liefert also eine Näherung.',
    },
    en: {
      canvasIdee: 'Graph and table: the method of small steps computes a motion row by row',
      canvasFall: 'Velocity of a fall with air drag, body with force arrows for weight and drag',
      canvasFehler: 'Approximation against the exact curve and error as a function of the time step',
      canvasVerfahren: 'Spring oscillation with four numerical methods: position and energy over time',
      canvasWurf: 'Trajectory with and without air drag and range against launch angle',
      canvasProgramm: 'Python program with highlighted line, variables and value table with formulas',
      canvasUeben: 'Practice task on the method of small steps',
      iIdee: 'Model: the acceleration is treated as constant during Δt. Values are rounded to two decimals so you can check each row.',
      iFall: 'Model: drag force F = ½·ρ·c_d·A·v² with ρ = 1.2 kg/m³, g = 9.81 m/s². c_d and A are guide values; really they depend on posture and speed.',
      iFehler: 'Compared with the exact solution v(t) = v_T·tanh(g·t/v_T). The 4-digit calculator rounds every intermediate value.',
      iVerfahren: 'A real spring without friction keeps its energy. If E/E₀ rises above 1, the method invents energy.',
      iWurf: 'Model: gravity and air drag only. Lift from spin (golf, football curve) and wind are left out.',
      iProgramm: 'The table computes the same row as the program. Both round, so the computer gives an approximation.',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasIdee'));
    surface.autoZoom(780, 550);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const veiled = () => ctx.isHidden('res');

    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    /** Fortschritt der Bewegung (1 = fertiges Bild) und Takt für Einzelschritte. */
    let anim = 1;
    let clockSteps = 0;

    const base = () => ({ fmt: ctx.fmt, say, veiled: veiled() });
    const steps = (): StepsState => stepsState(p.im as MotionId, Number(p.idt), Number(p.ik));
    const fallS = (): FallState => ({ body: p.fb as BodyId, heavy: p.fz, vacuum: p.fv, t: round(((anim < 1 && ctx.clock.playing ? anim : p.ft / 100) || 0) * BODIES[p.fb as BodyId].T, 2) });
    const errorS = (): ErrorState => ({ method: p.em as Method, dt: Number(p.edt), rounded: p.er });
    const methodsS = (): MethodsState => ({ focus: p.vm as MethodsState['focus'], dt: Number(p.vdt), periods: p.vn });
    const throwS = (): ThrowState => ({ obj: p.wo as ThrowId, v0: p.wv, angle: p.wa, h: p.wh, dt: Number(p.wdt) });
    const programS = (): ProgramState => ({ app: p.pa as AppId, dt: APPS[p.pa as AppId].dts[Number(p.pd) - 1]!, step: p.pz });

    function message(): string {
      const b = base();
      switch (mode()) {
        case 'idee':
          return stepsMessage(b, steps()).text;
        case 'fall':
          return fallMessage(b, fallS()).text;
        case 'fehler':
          return errorMessage(b, errorS()).text;
        case 'verfahren':
          return methodsMessage(b, methodsS()).text;
        case 'wurf':
          return throwMessage(b, throwS()).text;
        case 'programm':
          return programMessage(b, programS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const f = ctx.fmt;
      switch (mode()) {
        case 'idee': {
          const s = steps();
          const w = s.rows[s.n]!;
          return `t = ${f.num(w.t, 2)} s: v = ${f.num(w.v, 2)} m/s, x = ${f.num(w.x, 2)} m`;
        }
        case 'fall': {
          const s = fallS();
          const a = fallValues(s);
          return say(`v = ${f.num(a.v, 2)} m/s, F_G = ${f.num(a.FG, 1)} ${a.unit}, F_L = ${f.num(a.FL, 1)} ${a.unit}` + (s.vacuum ? '' : `, v_G = ${f.num(a.vG, 1)} m/s`), `v = ${f.num(a.v, 2)} m/s, F_G = ${f.num(a.FG, 1)} ${a.unit}, F_L = ${f.num(a.FL, 1)} ${a.unit}` + (s.vacuum ? '' : `, v_T = ${f.num(a.vG, 1)} m/s`));
        }
        case 'fehler': {
          const s = errorS();
          const rows = errorRows(s);
          const i = ERR_STEPS.indexOf(s.dt);
          const val = fallVelocity(s.method, ERR_STEPS[rows.includes(i) ? i : 0]!, ERR_T, s.rounded ? DIGITS : 0);
          return say(`${METHOD_NAMES[s.method]}, Δt = ${f.num(s.dt, 3)} s: v = ${f.fixed(val, 3)} m/s, genau ${f.fixed(exactAtT(), 3)} m/s, Fehler ${errorText(base(), val, exactAtT())} m/s`, `${METHOD_NAMES[s.method]}, Δt = ${f.num(s.dt, 3)} s: v = ${f.fixed(val, 3)} m/s, exact ${f.fixed(exactAtT(), 3)} m/s, error ${errorText(base(), val, exactAtT())} m/s`);
        }
        case 'verfahren': {
          const s = methodsS();
          return say('E/E₀ am Ende: ', 'E/E₀ at end: ') + METHODS.map((m) => `${METHOD_NAMES[m]} ${ratioText(base(), energyRatio(run(m, s.dt, s.periods)))}`).join('; ');
        }
        case 'wurf': {
          const s = throwS();
          const t = throwValues(s);
          const b = best(s.obj, s.v0, s.h);
          return say(`Weite mit Luft ${f.num(rangeOf(t.air), 1)} m, ohne ${f.num(rangeOf(t.vac), 1)} m, bester Winkel ${f.num(b.angle, 1)}°`, `Range with air ${f.num(rangeOf(t.air), 1)} m, without ${f.num(rangeOf(t.vac), 1)} m, best angle ${f.num(b.angle, 1)}°`);
        }
        case 'programm': {
          const s = programS();
          const rows = appTable(s.app, s.dt, stepCount(APPS[s.app].T, s.dt));
          const at = traceOf(s.app, s.dt)[clampStep(s)]!;
          const w = rows[at.rows]!;
          return say(`Zeile ${at.rows + 2} der Tabelle: t = ${f.num(w.t, 2)}, Wert ${f.num(w.y, 2)}`, `Table row ${at.rows + 2}: t = ${f.num(w.t, 2)}, value ${f.num(w.y, 2)}`);
        }
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      ctx.readout('idea', veiled() || m === 'ueben' ? null : ctx.t(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }

    /* ---------------- Schritte ---------------- */
    const maxSteps = () => steps().max;
    const lastLine = () => traceOf(programS().app, programS().dt).length - 1;
    function loopEnd(): number {
      const s = programS();
      const tr = traceOf(s.app, s.dt);
      let i = clampStep(s) + 1;
      // bis zur nächsten print-Zeile (ein ganzer Durchlauf)
      while (i < tr.length - 1 && !(tr[i]!.rows > tr[i - 1]!.rows)) i++;
      return Math.min(i, tr.length - 1);
    }

    /* ---------------- Üben ---------------- */
    function tap(id: string): void {
      ctx.set({ qa: id.slice(3) });
      verdict = null;
      refresh();
    }
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null;
    new TapTarget(surface, { hit: hitAt, onTap: tap });
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || done) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(res === 'ok' ? say('Richtig!', 'Correct!') : say('Noch nicht richtig.', 'Not yet right.'));
    }

    ctx.clock.onChange((playing) => {
      if (!playing) return;
      clockSteps = 0;
      const m = mode();
      if (m === 'idee' && p.ik >= maxSteps()) ctx.set({ ik: 0 });
      else if (m === 'programm' && p.pz >= lastLine()) ctx.set({ pz: 0 });
      else if (m !== 'idee' && m !== 'programm') anim = 0;
      refresh();
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input') {
          if (changed.has('im') || changed.has('idt')) ctx.set({ ik: 0 });
          if ((changed.has('pa') || changed.has('pd')) && !changed.has('pz')) ctx.set({ pz: 0 });
          if (changed.has('wo')) ctx.set({ wv: THROWS[p.wo as ThrowId].v0, wh: THROWS[p.wo as ThrowId].h });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        // Werte aus Links auf den gültigen Bereich der Ansicht begrenzen
        if (first && p.ik > maxSteps()) ctx.set({ ik: maxSteps() });
        if (first && p.pz > lastLine()) ctx.set({ pz: lastLine() });
        if (first || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (changed.has('mode') || source === 'replace') anim = 1;
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m === 'ueben') return;
        const still = prefersReducedMotion();
        if (m === 'idee' || m === 'programm') {
          clockSteps += dt;
          const every = m === 'idee' ? Math.max(0.12, Math.min(0.9, 8 / maxSteps())) : 0.3;
          if (clockSteps < every && !still) return;
          clockSteps = 0;
          if (m === 'idee') ctx.set({ ik: still ? maxSteps() : Math.min(maxSteps(), p.ik + 1) });
          else ctx.set({ pz: still ? lastLine() : Math.min(lastLine(), p.pz + 1) });
          if (m === 'idee' ? p.ik >= maxSteps() : p.pz >= lastLine()) ctx.clock.pause();
        } else {
          anim = still ? 1 : Math.min(1, anim + dt / 5);
          if (anim >= 1) {
            if (m === 'fall') ctx.set({ ft: 100 });
            ctx.clock.pause();
          }
        }
        refresh();
      },
      resetTime() {
        anim = 1;
        if (mode() === 'idee') ctx.set({ ik: 0 });
        if (mode() === 'programm') ctx.set({ pz: 0 });
        if (mode() === 'fall') ctx.set({ ft: 0 });
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'step') ctx.set({ ik: Math.min(maxSteps(), p.ik + 1) });
        else if (id === 'all') ctx.set({ ik: maxSteps() });
        else if (id === 'line') ctx.set({ pz: Math.min(lastLine(), p.pz + 1) });
        else if (id === 'loop') ctx.set({ pz: loopEnd() });
        else if (id === 'restart') ctx.set(mode() === 'idee' ? { ik: 0 } : { pz: 0 });
        refresh();
        if (id !== 'check') ctx.announce(message());
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const narrow = surface.width < 560;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: narrow,
          veiled: veiled(),
          progress: anim,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'idee') drawSteps(v, r, steps());
        else if (m === 'fall') drawFall(v, r, fallS());
        else if (m === 'fehler') drawError(v, r, errorS());
        else if (m === 'verfahren') drawMethods(v, r, methodsS());
        else if (m === 'wurf') drawThrow(v, r, throwS());
        else if (m === 'programm') drawProgram(v, r, programS());
        else drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
        const keys: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.r, activate: () => tap(h.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${Math.round(k.rect!.x)},${Math.round(k.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
