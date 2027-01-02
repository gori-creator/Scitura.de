import { defineSimulation, Plot, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { UNITS, L, type Lang, type View } from './common';
import { plain } from '../../../sim-core/math-board';
import { clamp, DEG, normDeg, round, type ElimKind, type PathKind, type PathSpec, type PolarKind, type RollKind, type RollSpec, type Run, type TanKind } from './model';
import type { Plane } from './plane';
import { PRESETS } from './presets';
import { curveMessage, curveResult, drawCurveView, type CurveState } from './scene-curves';
import { drawElimView, elimMessage, elimResult, LAST_STEP, type ElimState } from './scene-elim';
import { drawMotionView, motionMessage, motionResult, type MotionState } from './scene-motion';
import { drawPolarView, polarMessage, polarResult, type PolarMode, type PolarState } from './scene-polar';
import { drawQuiz } from './scene-quiz';
import { drawRollView, rollMessage, rollResult, type RollState } from './scene-roll';
import { drawTangentView, tangentMessage, tangentResult, type TangentState } from './scene-tangent';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['punkt', 'elim', 'roll', 'polar', 'kurven', 'tangente', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;
const is =
  (mode: Mode, extra: (v: Values) => boolean = () => true) =>
  (v: Values) =>
    v.mode === mode && extra(v);
const oneOf =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
});
const flag = <K extends string>(key: K, label: { de: string; en: string }, def: boolean, visibleIf: (v: Values) => boolean) => ({ key, type: 'boolean' as const, label, default: def, visibleIf });

/** Größe, die beim Abspielen wächst. */
function moving(v: Values): { key: 'sp' | 'pw'; min: number; max: number; step: number; perSecond: number } | null {
  switch (v.mode as Mode) {
    case 'punkt':
    case 'elim':
    case 'roll':
    case 'kurven':
    case 'tangente':
      return { key: 'sp', min: 0, max: 100, step: 1, perSecond: v.mode === 'kurven' || v.mode === 'roll' ? 9 : 14 };
    case 'polar':
      return v.pm === 'p2k' ? { key: 'pw', min: 0, max: 360, step: 5, perSecond: 45 } : null;
    default:
      return null;
  }
}

/**
 * Kurven in Parameterdarstellung und Polarkoordinaten: Punkt und Zeit,
 * Parameter eliminieren, Rollkurven, Polarkoordinaten, Kurven r(φ), Tangente
 * und Tempo sowie Übungsaufgaben.
 */
export default defineSimulation({
  id: 'parameterkurven',
  layout: { aspect: 1.42, aspectNarrow: 0.5, aspectPhone: 0.42 },
  animated: true,
  animatedIf: (v) => moving(v) !== null,
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'punkt', label: L('Punkt und Zeit', 'Point and time') },
        { value: 'elim', label: L('Parameter eliminieren', 'Eliminating') },
        { value: 'roll', label: L('Rollkurven', 'Rolling curves') },
        { value: 'polar', label: L('Polarkoordinaten', 'Polar coordinates') },
        { value: 'kurven', label: L('Kurven r(φ)', 'Curves r(φ)') },
        { value: 'tangente', label: L('Tangente und Tempo', 'Tangent and speed') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'punkt',
    },
    choice('pa', L('Bahn', 'Path'), [['gerade', 'Gerade', 'line'], ['parabel', 'Parabel', 'parabola'], ['kreis', 'Kreis', 'circle'], ['ellipse', 'Ellipse', 'ellipse'], ['lissajous', 'Lissajous-Figur', 'Lissajous figure']] as const, 'ellipse', is('punkt')),
    choice('ru', L('Durchlauf', 'Traversal'), [['normal', 'gleichmäßig in u', 'uniform in u'], ['doppelt', 'doppelt so schnell', 'twice as fast'], ['rueck', 'rückwärts', 'backwards'], ['beschl', 'beschleunigt', 'accelerating']] as const, 'normal', is('punkt')),
    num('ma', L('a (Radius bzw. Halbachse in x)', 'a (radius or semi-axis in x)'), 1, 5, 0.5, 4, is('punkt', (v) => v.pa === 'kreis' || v.pa === 'ellipse')),
    num('mb', L('b (Halbachse in y)', 'b (semi-axis in y)'), 1, 5, 0.5, 2, is('punkt', (v) => v.pa === 'ellipse')),
    num('fm', L('Frequenz in x-Richtung', 'Frequency in x'), 1, 5, 1, 3, is('punkt', (v) => v.pa === 'lissajous')),
    num('fn', L('Frequenz in y-Richtung', 'Frequency in y'), 1, 5, 1, 2, is('punkt', (v) => v.pa === 'lissajous')),
    num('fp', L('Phasenverschiebung', 'Phase shift'), 0, 180, 15, 90, is('punkt', (v) => v.pa === 'lissajous'), '°'),
    flag('vg', L('Zum Vergleich: gleichmäßiger Durchlauf', 'Compare: uniform traversal'), false, is('punkt', (v) => v.ru !== 'normal')),
    flag('hk', L('Hilfskreise zeigen', 'Show auxiliary circles'), false, is('punkt', (v) => v.pa === 'ellipse' || v.pa === 'kreis')),
    choice('el', L('Beispiel', 'Example'), [['wurf', 'Schräger Wurf', 'Projectile'], ['parabel', 'Parabelstück', 'Piece of a parabola'], ['strahl', 'x = t²', 'x = t²'], ['halb', 'Halber Kreis', 'Half circle']] as const, 'wurf', is('elim')),
    num('st', L('Schritt', 'Step'), 0, LAST_STEP, 1, 0, is('elim')),
    num('v0', L('Abwurfgeschwindigkeit v₀', 'Launch speed v₀'), 1, 25, 0.5, 12, is('elim', (v) => v.el === 'wurf'), 'm/s'),
    num('al', L('Abwurfwinkel α', 'Launch angle α'), 0, 90, 1, 40, is('elim', (v) => v.el === 'wurf'), '°'),
    num('h', L('Abwurfhöhe h', 'Launch height h'), 0, 15, 0.5, 1.5, is('elim', (v) => v.el === 'wurf'), 'm'),
    flag('cw', L('30°, 45° und 60° vergleichen', 'Compare 30°, 45° and 60°'), false, is('elim', (v) => v.el === 'wurf')),
    choice('rk', L('Rollkurve', 'Roulette'), [['zyk', 'Zykloide', 'Cycloid'], ['epi', 'Epizykloide', 'Epicycloid'], ['hypo', 'Hypozykloide', 'Hypocycloid']] as const, 'zyk', is('roll')),
    num('rr', L('Radius des Rads r', 'Radius of the wheel r'), 0.5, 2, 0.25, 1, is('roll')),
    num('rn', L('Verhältnis R : r', 'Ratio R : r'), 1, 6, 1, 3, is('roll', (v) => v.rk !== 'zyk')),
    num('rd', L('Punkt im Abstand d : r', 'Point at distance d : r'), 0.25, 2, 0.25, 1, is('roll')),
    choice('pm', L('Richtung', 'Direction'), [['k2p', 'x, y → r, φ', 'x, y → r, φ'], ['p2k', 'r, φ → x, y', 'r, φ → x, y'], ['bereich', 'Winkelbereich', 'Angular region']] as const, 'k2p', is('polar')),
    num('px', L('Punkt: x', 'Point: x'), -5, 5, 0.5, -3, is('polar', (v) => v.pm === 'k2p')),
    num('py', L('Punkt: y', 'Point: y'), -5, 5, 0.5, 2, is('polar', (v) => v.pm === 'k2p')),
    flag('nv', L('Nur arctan(y/x) verwenden (typischer Fehler)', 'Use arctan(y/x) only (typical mistake)'), false, is('polar', (v) => v.pm === 'k2p')),
    num('pr', L('r', 'r'), -5, 5, 0.5, 4, is('polar', (v) => v.pm === 'p2k')),
    num('pw', L('φ', 'φ'), 0, 360, 5, 60, is('polar', (v) => v.pm === 'p2k'), '°'),
    num('r1', L('r von', 'r from'), 0, 5, 0.5, 2, is('polar', (v) => v.pm === 'bereich')),
    num('r2', L('r bis', 'r to'), 0.5, 5, 0.5, 4, is('polar', (v) => v.pm === 'bereich')),
    num('p1', L('φ von', 'φ from'), 0, 360, 15, 30, is('polar', (v) => v.pm === 'bereich'), '°'),
    num('p2', L('φ bis', 'φ to'), 0, 360, 15, 150, is('polar', (v) => v.pm === 'bereich'), '°'),
    choice('pk', L('Kurve', 'Curve'), [['kreis', 'Kreis r = a', 'Circle r = a'], ['kreisaus', 'Kreis r = a·cos φ', 'Circle r = a·cos φ'], ['spirale', 'Archimedische Spirale', 'Archimedean spiral'], ['log', 'Logarithmische Spirale', 'Logarithmic spiral'], ['rose', 'Rosette', 'Rose'], ['kardioide', 'Kardioide', 'Cardioid'], ['lemniskate', 'Lemniskate', 'Lemniscate']] as const, 'rose', is('kurven')),
    num('ka', L('a', 'a'), 1, 4, 0.5, 3, is('kurven')),
    num('kk', L('k (Blätter)', 'k (petals)'), 1, 7, 1, 3, is('kurven', (v) => v.pk === 'rose')),
    flag('wd', L('Windungsabstände markieren', 'Mark the spacing of turns'), false, is('kurven', (v) => v.pk === 'spirale' || v.pk === 'log')),
    choice('tk', L('Kurve', 'Curve'), [['kreis', 'Kreis', 'circle'], ['ellipse', 'Ellipse', 'ellipse'], ['zykloide', 'Zykloide', 'cycloid'], ['parabel', 'Parabel', 'parabola'], ['neil', '(t² | t³)', '(t² | t³)']] as const, 'ellipse', is('tangente')),
    num('ta', L('a', 'a'), 1, 3, 0.5, 2, is('tangente', (v) => v.tk === 'kreis' || v.tk === 'ellipse' || v.tk === 'zykloide')),
    num('tb', L('b', 'b'), 1, 3, 0.5, 1.5, is('tangente', (v) => v.tk === 'ellipse')),
    flag('sk', L('Sekante zeigen', 'Show secant'), false, is('tangente')),
    num('dt', L('Abstand Δt', 'Step Δt'), 0.01, 1.5, 0.01, 0.8, is('tangente', (v) => v.sk === true)),
    num('sp', L('Parameter (Anteil des Durchlaufs)', 'Parameter (share of the traversal)'), 0, 100, 1, 40, oneOf('punkt', 'elim', 'roll', 'kurven', 'tangente'), '%'),
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Weiter', 'Next step'), primary: true, visibleIf: is('elim') },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: is('elim') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      punkt: L('Spiele den Durchlauf ab und wechsle „Durchlauf“: Bleibt die Bahn gleich? Liegen die Markierungen anders?', 'Play the traversal and change “Traversal”: does the path stay the same? Do the marks change?'),
      elim: L('Gehe Schritt für Schritt: Welche Punkte der Gleichung werden wirklich durchlaufen?', 'Go step by step: which points of the equation are really traced?'),
      roll: L('Verändere das Verhältnis R : r und den Abstand des Punkts. Wann entstehen Spitzen, wann Schleifen?', 'Change the ratio R : r and the distance of the point. When do cusps appear, when loops?'),
      polar: L('Ziehe den Punkt in alle vier Quadranten und vergleiche mit arctan(y/x).', 'Drag the point into all four quadrants and compare with arctan(y/x).'),
      kurven: L('Lass φ wachsen: Wo ist r negativ, wo gibt es keinen Punkt?', 'Let φ grow: where is r negative, where is there no point?'),
      tangente: L('Schiebe den Parameter an die Spitze und schalte die Sekante ein.', 'Move the parameter to the cusp and switch on the secant.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.punkt;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasPunkt'));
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
    let acc = 0;

    const plane: Plane = { rect: { x: 0, y: 0, w: 1, h: 1 }, plot: null as unknown as Plot };
    plane.plot = new Plot(surface, { x: [-10, 10], y: [-8, 8], pan: false, zoom: false, controls: false, region: () => plane.rect });

    const half = (v: number, lo: number, hi: number) => clamp(Math.round(v * 2) / 2, lo, hi);
    const free = () => !ctx.locked && mode() === 'polar';
    plane.plot.addHandle({ get: () => [p.px, p.py], set: (x, y) => ctx.set({ px: half(x, -5, 5), py: half(y, -5, 5) }), enabled: () => free() && p.pm === 'k2p', color: () => ctx.theme.series[1]! });
    plane.plot.addHandle({
      get: () => [p.pr * Math.cos(p.pw * DEG), p.pr * Math.sin(p.pw * DEG)],
      set: (x, y) => ctx.set({ pr: half(Math.hypot(x, y), 0, 5), pw: round(normDeg(Math.atan2(y, x) / DEG) / 5, 0) * 5 }),
      enabled: () => free() && p.pm === 'p2k',
      color: () => ctx.theme.series[1]!,
    });

    const textView = () => ({ fmt: ctx.fmt, say, veiled: veiled(), lang }) as unknown as View;
    const pathSpec = (): PathSpec => ({ kind: p.pa as PathKind, a: p.ma, b: p.mb, m: p.fm, n: p.fn, ph: p.fp });
    const motionS = (): MotionState => ({ path: pathSpec(), run: p.ru as Run, s: p.sp, vg: p.vg, hk: p.hk });
    const elimS = (): ElimState => ({ el: p.el as ElimKind, st: p.st, v0: p.v0, al: p.al, h: p.h, s: p.sp, cw: p.cw });
    const rollSpec = (): RollSpec => ({ kind: p.rk as RollKind, r: p.rr, n: p.rn, d: p.rd * p.rr });
    const rollS = (): RollState => ({ spec: rollSpec(), s: p.sp });
    const polarS = (): PolarState => ({ pm: p.pm as PolarMode, x: p.px, y: p.py, r: p.pr, phi: p.pw, nv: p.nv, r1: p.r1, r2: p.r2, p1: p.p1, p2: p.p2 });
    const curveS = (): CurveState => ({ pk: p.pk as PolarKind, a: p.ka, k: p.kk, s: p.sp, wd: p.wd });
    const tangentS = (): TangentState => ({ tk: p.tk as TanKind, a: p.ta, b: p.tb, s: p.sp, sk: p.sk, dt: p.dt });

    function rawMessage(): string {
      const v = textView();
      switch (mode()) {
        case 'punkt':
          return motionMessage(v, motionS()).text;
        case 'elim':
          return elimMessage(v, elimS()).text;
        case 'roll':
          return rollMessage(v, rollS()).text;
        case 'polar':
          return polarMessage(v, polarS()).text;
        case 'kurven':
          return curveMessage(v, curveS()).text;
        case 'tangente':
          return tangentMessage(v, tangentS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const v = textView();
      switch (mode()) {
        case 'punkt':
          return motionResult(v, motionS());
        case 'elim':
          return elimResult(v, elimS());
        case 'roll':
          return rollResult(v, rollS());
        case 'polar':
          return polarResult(v, polarS());
        case 'kurven':
          return curveResult(v, curveS());
        case 'tangente':
          return tangentResult(v, tangentS());
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', plain(rawMessage(), lang));
      ctx.readout('idea', ctx.t(`i${cap(m)}`));
      const res = result();
      ctx.readout('res', res === null ? null : plain(res, lang));
      ctx.requestRender();
    }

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
      acc = 0;
      const m = moving(p);
      if (m && (p[m.key] as number) >= m.max) ctx.set({ [m.key]: m.min });
      refresh();
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (first || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      tick(dt) {
        const m = moving(p);
        if (!m) return;
        if (prefersReducedMotion()) {
          ctx.set({ [m.key]: m.max });
          ctx.clock.pause();
          refresh();
          return;
        }
        acc += dt * m.perSecond;
        if (acc < m.step) return;
        const steps = Math.floor(acc / m.step);
        acc -= steps * m.step;
        const next = Math.min(m.max, (p[m.key] as number) + steps * m.step);
        ctx.set({ [m.key]: next });
        if (next >= m.max) ctx.clock.pause();
        refresh();
      },
      resetTime() {
        const m = moving(p);
        if (m) ctx.set({ [m.key]: m.min });
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'more') ctx.set({ st: p.st >= LAST_STEP ? 0 : p.st + 1 });
        else if (id === 'restart') ctx.set({ st: 0, sp: 0 });
        refresh();
        if (id !== 'check') ctx.announce(plain(rawMessage(), lang));
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        plane.rect = { x: -9, y: -9, w: 1, h: 1 };
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          units: UNITS,
          veiled: veiled(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'punkt') drawMotionView(v, r, motionS(), plane);
        else if (m === 'elim') drawElimView(v, r, elimS(), plane);
        else if (m === 'roll') drawRollView(v, r, rollS(), plane);
        else if (m === 'polar') drawPolarView(v, r, polarS(), plane);
        else if (m === 'kurven') drawCurveView(v, r, curveS(), plane);
        else if (m === 'tangente') drawTangentView(v, r, tangentS(), plane);
        else {
          drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
          plane.plot.resize();
        }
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
