import { defineSimulation, Plot, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { UNITS, eqs, L, type Lang, type View } from './common';
import { plain } from '../../../sim-core/math-board';
import { DIRECTIONS, halves, type Circle, type Pt } from './model';
import type { Plane } from './plane';
import { PRESETS } from './presets';
import { appMessage, appResult, drawApp, type AppId, type AppState } from './scene-app';
import { circleMessage, circleResult, drawCircleView, pointOf, type CircleState, type Mistake } from './scene-circle';
import { drawFormView, formMessage, formResult, LAST_STEP, type FormState } from './scene-form';
import { drawLineView, lineMessage, lineResult, type LineState } from './scene-line';
import { drawQuiz } from './scene-quiz';
import { drawTangentView, tangentMessage, tangentResult, type TangentState } from './scene-tangent';
import { drawTwoView, twoMessage, twoResult, type TwoState } from './scene-two';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['kreis', 'form', 'gerade', 'tangente', 'zwei', 'anwendung', 'ueben'] as const;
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
const app = (id: AppId, extra: (v: Values) => boolean = () => true) => is('anwendung', (v) => v.ac === id && extra(v));
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
});

/** Größe, die beim Abspielen wächst: Parameterschlüssel, Grenzen und Schritt. */
function moving(v: Values): { key: 'ph' | 'fs' | 'gn' | 'gk' | 'ti' | 'px' | 'c' | 'os' | 'bx'; min: number; max: number; step: number } | null {
  switch (v.mode as Mode) {
    case 'kreis':
      return { key: 'ph', min: 1, max: DIRECTIONS.length, step: 1 };
    case 'form':
      return { key: 'fs', min: 0, max: LAST_STEP, step: 1 };
    case 'gerade':
      return v.gt === 'senkrecht' ? { key: 'gk', min: -8, max: 8, step: 0.5 } : { key: 'gn', min: -10, max: 10, step: 0.5 };
    case 'tangente':
      return v.tm === 'punkt' ? { key: 'ti', min: 0, max: DIRECTIONS.length - 1, step: 1 } : { key: 'px', min: -10, max: 10, step: 0.5 };
    case 'zwei':
      return { key: 'c', min: -8, max: 8, step: 0.5 };
    case 'anwendung': {
      const a = v.ac as AppId;
      if (a === 'ortung') return { key: 'os', min: 1, max: 3, step: 1 };
      return a === 'mast' ? { key: 'px', min: -8, max: 8, step: 0.5 } : { key: 'bx', min: -8, max: 8, step: 0.5 };
    }
    default:
      return null;
  }
}

/**
 * Kreise in der Ebene: Kreisgleichung aus dem Pythagoras, allgemeine Form,
 * Gerade und Kreis, Tangenten, zwei Kreise, Anwendungen und Übungsaufgaben.
 */
export default defineSimulation({
  id: 'kreisgleichung',
  layout: { aspect: 1.42, aspectNarrow: 0.52, aspectPhone: 0.44 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kreis', label: L('Kreisgleichung', 'Circle equation') },
        { value: 'form', label: L('Allgemeine Form', 'General form') },
        { value: 'gerade', label: L('Gerade und Kreis', 'Line and circle') },
        { value: 'tangente', label: L('Tangenten', 'Tangents') },
        { value: 'zwei', label: L('Zwei Kreise', 'Two circles') },
        { value: 'anwendung', label: L('Anwendungen', 'Applications') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'kreis',
    },
    choice('tm', L('Tangente', 'Tangent'), [['punkt', 'im Berührpunkt', 'at a point'], ['aussen', 'von außen', 'from outside']] as const, 'punkt', is('tangente')),
    choice('gt', L('Art der Geraden', 'Kind of line'), [['steigung', 'y = mx + n', 'y = mx + n'], ['senkrecht', 'x = k (senkrecht)', 'x = k (vertical)']] as const, 'steigung', is('gerade')),
    choice('ac', L('Anwendung', 'Application'), [['mast', 'Handymast', 'Mobile mast'], ['ortung', 'Ortung', 'Locating'], ['bruecke', 'Brückenbogen', 'Bridge arch']] as const, 'mast', is('anwendung')),
    num('a', L('Mittelpunkt: a (x-Koordinate)', 'Centre: a (x coordinate)'), -6, 6, 0.5, 1, oneOf('kreis', 'gerade', 'tangente', 'zwei')),
    num('b', L('Mittelpunkt: b (y-Koordinate)', 'Centre: b (y coordinate)'), -4, 4, 0.5, -1, oneOf('kreis', 'gerade', 'tangente', 'zwei')),
    num('r', L('Radius r', 'Radius r'), 0.5, 8, 0.5, 4, oneOf('kreis', 'gerade', 'tangente', 'zwei')),
    num('px', L('Punkt P: x', 'Point P: x'), -10, 10, 0.5, 5, (v) => (v.mode === 'kreis' && !(Number(v.ph) > 0)) || (v.mode === 'tangente' && v.tm === 'aussen') || (v.mode === 'anwendung' && v.ac !== 'bruecke')),
    num('py', L('Punkt P: y', 'Point P: y'), -8, 8, 0.5, 2, (v) => (v.mode === 'kreis' && !(Number(v.ph) > 0)) || (v.mode === 'tangente' && v.tm === 'aussen') || (v.mode === 'anwendung' && v.ac !== 'bruecke')),
    num('ph', L('P auf dem Kreis (0 = frei)', 'P on the circle (0 = free)'), 0, DIRECTIONS.length, 1, 0, is('kreis')),
    choice('fz', L('Typischer Fehler', 'Typical mistake'), [['keiner', 'keiner', 'none'], ['vorz', 'Vorzeichen', 'signs'], ['radius', 'r statt r²', 'r instead of r²']] as const, 'keiner', is('kreis')),
    { key: 'hk', type: 'boolean', label: L('Halbkreise zeigen', 'Show semicircles'), default: false, visibleIf: is('kreis') },
    num('gd', L('D (Faktor von x)', 'D (coefficient of x)'), -12, 12, 1, -4, is('form')),
    num('ge', L('E (Faktor von y)', 'E (coefficient of y)'), -12, 12, 1, 6, is('form')),
    num('gf', L('F (Zahl)', 'F (constant)'), -40, 60, 1, -3, is('form')),
    num('fs', L('Schritt', 'Step'), 0, LAST_STEP, 1, 0, is('form')),
    num('gm', L('Steigung m', 'Slope m'), -4, 4, 0.25, 1, is('gerade', (v) => v.gt !== 'senkrecht')),
    num('gn', L('y-Achsenabschnitt n', 'y intercept n'), -10, 10, 0.5, 1, is('gerade', (v) => v.gt !== 'senkrecht')),
    num('gk', L('Stelle k', 'Position k'), -10, 10, 0.5, 3, is('gerade', (v) => v.gt === 'senkrecht')),
    num('ti', L('Richtung des Berührpunkts', 'Direction of the point of contact'), 0, DIRECTIONS.length - 1, 1, 2, is('tangente', (v) => v.tm === 'punkt')),
    num('c', L('2. Kreis: Mittelpunkt x', '2nd circle: centre x'), -8, 8, 0.5, 5, is('zwei')),
    num('e', L('2. Kreis: Mittelpunkt y', '2nd circle: centre y'), -6, 6, 0.5, 1, is('zwei')),
    num('s', L('2. Kreis: Radius', '2nd circle: radius'), 0.5, 8, 0.5, 3, is('zwei')),
    num('mr', L('Reichweite Mast 1', 'Range of mast 1'), 1, 8, 0.5, 4, app('mast'), 'km'),
    { key: 'mz', type: 'boolean', label: L('Zweiter Mast', 'Second mast'), default: true, visibleIf: app('mast') },
    num('fe', L('Messfehler an Station 3', 'Error at station 3'), 0, 2, 0.1, 0, app('ortung'), 'km'),
    num('os', L('Schritt', 'Step'), 1, 3, 1, 3, app('ortung')),
    num('bs', L('Spannweite s', 'Span s'), 6, 30, 1, 12, app('bruecke'), 'm'),
    num('bh', L('Pfeilhöhe h', 'Rise h'), 1, 15, 0.5, 4, app('bruecke'), 'm'),
    num('bx', L('Fahrzeugmitte x', 'Vehicle centre x'), -12, 12, 0.5, 0, app('bruecke'), 'm'),
    num('bw', L('Fahrzeugbreite', 'Vehicle width'), 1, 6, 0.5, 4, app('bruecke'), 'm'),
    num('bv', L('Fahrzeughöhe', 'Vehicle height'), 1, 8, 0.5, 3, app('bruecke'), 'm'),
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Weiter', 'Next step'), primary: true, visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      kreis: L('Ziehe M oder P. Setzt man P in die linke Seite ein, zeigt der Vergleich mit r², wo P liegt.', 'Drag M or P. Substituting P into the left side and comparing with r² shows where P lies.'),
      form: L('Ändere D, E und F. Wann steht rechts eine positive Zahl, null oder eine negative Zahl?', 'Change D, E and F. When is the right side positive, zero or negative?'),
      gerade: L('Schiebe die Gerade, bis sie nur noch berührt. Was passiert mit d und mit der Diskriminante?', 'Move the line until it only touches. What happens to d and the discriminant?'),
      tangente: L('Vergleiche „im Berührpunkt“ und „von außen“. Ziehe P näher an den Kreis.', 'Compare “at a point” and “from outside”. Drag P closer to the circle.'),
      zwei: L('Ziehe den zweiten Mittelpunkt und beobachte, wann aus zwei Schnittpunkten eine Berührung wird.', 'Drag the second centre and watch when two intersection points turn into touching.'),
      anwendung: L('Ziehe den Standort oder ändere die Werte: Überall steckt eine Kreisgleichung.', 'Drag the location or change the values: a circle equation is behind it all.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.kreis;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasKreis'));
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
    let clockSteps = 0;

    const plane: Plane = { rect: { x: 0, y: 0, w: 1, h: 1 }, plot: null as unknown as Plot };
    plane.plot = new Plot(surface, { x: [-10, 10], y: [-8, 8], pan: false, zoom: false, controls: false, region: () => plane.rect });

    const half = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v * 2) / 2));
    const free = () => !ctx.locked && mode() !== 'ueben';
    const hasCentre = () => free() && ['kreis', 'gerade', 'tangente', 'zwei'].includes(mode());
    const hasPoint = () => free() && ((mode() === 'kreis' && p.ph === 0 && !p.hk) || (mode() === 'tangente' && p.tm === 'aussen') || (mode() === 'anwendung' && p.ac !== 'bruecke'));
    plane.plot.addHandle({ get: () => [p.a, p.b], set: (x, y) => ctx.set({ a: half(x, -6, 6), b: half(y, -4, 4) }), enabled: hasCentre, color: () => ctx.theme.series[0]! });
    plane.plot.addHandle({ get: () => [p.px, p.py], set: (x, y) => ctx.set({ px: half(x, -10, 10), py: half(y, -8, 8) }), enabled: hasPoint, color: () => ctx.theme.series[1]! });
    plane.plot.addHandle({ get: () => [p.c, p.e], set: (x, y) => ctx.set({ c: half(x, -8, 8), e: half(y, -6, 6) }), enabled: () => free() && mode() === 'zwei', color: () => ctx.theme.series[1]! });
    plane.plot.addHandle({ get: () => [0, p.gn], set: (_x, y) => ctx.set({ gn: half(y, -10, 10) }), axis: 'y', enabled: () => free() && mode() === 'gerade' && p.gt !== 'senkrecht', color: () => ctx.theme.series[1]! });

    const base = () => ({ fmt: ctx.fmt, say, veiled: veiled(), lang });
    const textView = () => base() as unknown as View;
    const circle = (): Circle => ({ a: p.a, b: p.b, r: p.r });
    const circleS = (): CircleState => ({ c: circle(), p: [p.px, p.py] as Pt, ph: p.ph, fz: p.fz as Mistake, hk: p.hk });
    const formS = (): FormState => ({ D: p.gd, E: p.ge, F: p.gf, step: p.fs });
    const lineS = (): LineState => ({ c: circle(), line: p.gt === 'senkrecht' ? { vertical: true, k: p.gk } : { vertical: false, m: p.gm, n: p.gn } });
    const tangentS = (): TangentState => ({ c: circle(), mode: p.tm as 'punkt' | 'aussen', ti: p.ti, p: [p.px, p.py] });
    const twoS = (): TwoState => ({ k1: circle(), k2: { a: p.c, b: p.e, r: p.s } });
    const appS = (): AppState => {
      const a = p.ac as AppId;
      if (a === 'mast') return { app: 'mast', r: p.mr, two: p.mz, p: [p.px, p.py] };
      if (a === 'ortung') return { app: 'ortung', p: [p.px, p.py], err: p.fe, step: p.os };
      return { app: 'bruecke', s: p.bs, h: p.bh, x: p.bx, w: p.bw, hv: p.bv };
    };

    function rawMessage(): string {
      const v = textView();
      switch (mode()) {
        case 'kreis':
          return circleMessage(v, circleS()).text;
        case 'form':
          return formMessage(v, formS()).text;
        case 'gerade':
          return lineMessage(v, lineS()).text;
        case 'tangente':
          return tangentMessage(v, tangentS()).text;
        case 'zwei':
          return twoMessage(v, twoS()).text;
        case 'anwendung':
          return appMessage(v, appS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }
    const message = () => plain(rawMessage(), lang);

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const v = textView();
      switch (mode()) {
        case 'kreis': {
          const s = circleS();
          if (s.hk) {
            const h = halves(s.c, pointOf(s)[0]);
            const q = h && eqs(h[0]);
            return h ? say(`Bei x = ${ctx.fmt.num(pointOf(s)[0], 2)}: y ${q} ${ctx.fmt.num(h[0], 2)} und ${ctx.fmt.num(h[1], 2)}`, `at x = ${ctx.fmt.num(pointOf(s)[0], 2)}: y ${q} ${ctx.fmt.num(h[0], 2)} and ${ctx.fmt.num(h[1], 2)}`) : say('kein Kreispunkt an dieser Stelle', 'no point of the circle here');
          }
          return circleResult(v, s);
        }
        case 'form':
          return formResult(v, formS());
        case 'gerade':
          return lineResult(v, lineS());
        case 'tangente':
          return `$${tangentResult(v, tangentS())}$`;
        case 'zwei':
          return twoResult(v, twoS());
        case 'anwendung':
          return appResult(v, appS());
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      ctx.readout('idea', ctx.t(`i${cap(m)}`));
      const res = result();
      ctx.readout('res', res === null ? null : plain(res, lang));
      ctx.requestRender();
    }

    /** Die bewegte Größe um einen Schritt weiterschieben; false am Ende. */
    function advance(): boolean {
      const m = moving(p);
      if (!m) return false;
      const value = p[m.key] as number;
      if (value >= m.max) return false;
      const next = Math.min(m.max, Math.max(m.min, value + m.step));
      ctx.set({ [m.key]: next });
      return next < m.max;
    }
    function rewind(): void {
      const m = moving(p);
      // „P auf dem Kreis“ beginnt wieder beim freien Punkt
      if (m) ctx.set({ [m.key]: m.key === 'ph' ? 0 : m.min });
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
      clockSteps = 0;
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
        if (mode() === 'ueben') return;
        const still = prefersReducedMotion();
        clockSteps += dt;
        const wait = mode() === 'form' || (mode() === 'anwendung' && p.ac === 'ortung') ? 1.4 : 0.55;
        if (clockSteps < wait && !still) return;
        clockSteps = 0;
        if (still) {
          const m = moving(p);
          if (m) ctx.set({ [m.key]: m.max });
          ctx.clock.pause();
        } else if (!advance()) ctx.clock.pause();
        refresh();
      },
      resetTime() {
        rewind();
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'more') {
          const m = moving(p);
          if (m && (p[m.key] as number) >= m.max) ctx.set({ [m.key]: m.min });
          else advance();
        } else if (id === 'restart') rewind();
        refresh();
        if (id !== 'check') ctx.announce(message());
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        plane.rect = { x: -9, y: -9, w: 1, h: 1 };
        const narrow = surface.width < 560;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: narrow,
          units: UNITS,
          veiled: veiled(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'kreis') drawCircleView(v, r, circleS(), plane);
        else if (m === 'form') drawFormView(v, r, formS(), plane);
        else if (m === 'gerade') drawLineView(v, r, lineS(), plane);
        else if (m === 'tangente') drawTangentView(v, r, tangentS(), plane);
        else if (m === 'zwei') drawTwoView(v, r, twoS(), plane);
        else if (m === 'anwendung') drawApp(v, r, appS(), plane);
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
