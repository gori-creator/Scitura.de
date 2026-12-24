import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { num, q, type Lang, type Tv, type View } from './common';
import { BODY_IDS, FLUID_IDS, VEHICLES, type BodyId, type FluidId } from './model';
import { PRESETS } from './presets';
import { bernoulliMessage, bernoulliValues, drawBernoulli, heightsCm, type BernoulliState } from './scene-bernoulli';
import { dragMessage, DRAG_TOPICS, drawDrag, fallValues, rideValues, shapeForces, type DragState, type DragTopic } from './scene-drag';
import { drawOutflow, outflowMessage, outflowValues, type OutflowState } from './scene-outflow';
import { drawPipeScene, pipeMessage, pipeValues, type PipeState } from './scene-pipe';
import { drawQuiz, showSolution } from './scene-quiz';
import { drawReynolds, reynoldsMessage, reynoldsValues, type ReynoldsState } from './scene-reynolds';
import { drawWing, wingMessage, wingValues, WING_TOPICS, type WingState, type WingTopic } from './scene-wing';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

export type Mode = 'engstelle' | 'bernoulli' | 'ausfluss' | 'fluegel' | 'widerstand' | 'laminar' | 'ueben';
type Values = Record<string, unknown>;
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const wt = (...t: DragTopic[]) => (v: Values) => is('widerstand')(v) && t.includes(v.wt as DragTopic);

/** Bewegt „Abspielen“ etwas? */
export const moves = (v: Values): boolean => v.mode !== 'ueben' && !(v.mode === 'fluegel' && v.fs !== 'stromlinien');

const range = <const K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) =>
  ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });

const flag = <const K extends string>(key: K, label: { de: string; en: string }, def: boolean, visibleIf: (v: Values) => boolean) =>
  ({ key, type: 'boolean' as const, label, default: def, visibleIf });

const opt = <const T extends string>(values: readonly T[], label: (k: T) => { de: string; en: string }) => values.map((value) => ({ value, label: label(value) }));
const str = (key: keyof typeof STRINGS.de) => L(STRINGS.de[key], STRINGS.en[key]);

/**
 * Strömung: Kontinuität und Bernoulli im Rohr, Ausfluss, Tragflügel, Luftwiderstand,
 * laminare und turbulente Strömung, Aufgaben.
 */
export default defineSimulation({
  id: 'stroemung',
  animated: true,
  animatedIf: moves,
  layout: { aspect: 1.2, aspectNarrow: 0.56, aspectPhone: 0.45 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'engstelle', label: L('Engstelle', 'Narrow pipe') },
        { value: 'bernoulli', label: L('Bernoulli', 'Bernoulli') },
        { value: 'ausfluss', label: L('Ausfluss', 'Outflow') },
        { value: 'fluegel', label: L('Tragflügel', 'Wing') },
        { value: 'widerstand', label: L('Luftwiderstand', 'Air drag') },
        { value: 'laminar', label: L('Laminar und turbulent', 'Laminar and turbulent') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'engstelle',
    },
    // Engstelle
    { key: 'lv', type: 'choice', label: L('Darstellung', 'Detail'), options: [{ value: 'einfach', label: L('ohne Formeln', 'without formulas') }, { value: 'genau', label: L('mit Formeln und Zahlen', 'with formulas and numbers') }], default: 'einfach', display: 'buttons', visibleIf: is('engstelle') },
    range('v1', L('Geschwindigkeit vor der Engstelle', 'Speed before the narrow part'), 0.1, 3, 0.05, 0.5, is('engstelle'), 'm/s'),
    range('d', L('Durchmesser des Rohrs', 'Pipe diameter'), 1, 10, 0.5, 2, is('engstelle'), 'cm'),
    range('eng', L('Fläche der Engstelle', 'Area of the narrow part'), 10, 100, 5, 25, is('engstelle'), '%'),
    // Bernoulli
    range('bv', L('Geschwindigkeit vor der Engstelle', 'Speed before the narrow part'), 0.1, 2.5, 0.05, 0.5, is('bernoulli'), 'm/s'),
    range('be', L('Fläche der Engstelle', 'Area of the narrow part'), 10, 100, 5, 30, is('bernoulli'), '%'),
    range('bd', L('Durchmesser des Rohrs', 'Pipe diameter'), 1, 5, 0.5, 2, is('bernoulli'), 'cm'),
    range('h1', L('Wassersäule davor', 'Water column before'), 10, 150, 5, 80, is('bernoulli'), 'cm'),
    flag('rb', L('Mit Reibung', 'With friction'), false, is('bernoulli')),
    flag('vm', L('Vermutung „Stau erhöht den Druck“ zeigen', 'Show the guess “piling up raises pressure”'), false, is('bernoulli')),
    { key: 'bs', type: 'choice', label: L('Am Handy zeigen', 'Show on phones'), options: [{ value: 'hoehen', label: L('Steigrohre', 'Standpipes') }, { value: 'energie', label: L('Höhen addieren', 'Add the heads') }], default: 'hoehen', visibleIf: is('bernoulli') },
    // Ausfluss
    range('tp', L('Wasserstand über dem Boden', 'Water level above floor'), 0.4, 2, 0.05, 1, is('ausfluss'), 'm'),
    range('ly', L('Höhe des Lochs (Anteil des Wasserstands)', 'Hole height (share of water level)'), 5, 95, 5, 30, is('ausfluss'), '%'),
    range('dl', L('Durchmesser des Lochs', 'Hole diameter'), 5, 30, 1, 10, is('ausfluss'), 'mm'),
    flag('st', L('Echter Strahl (mit Verlusten)', 'Real jet (with losses)'), false, is('ausfluss')),
    flag('h3', L('Drei Löcher zum Vergleich', 'Three holes to compare'), false, is('ausfluss')),
    flag('nf', L('Wasser nachfüllen', 'Keep refilling'), true, is('ausfluss')),
    // Tragflügel
    { key: 'fs', type: 'choice', label: L('Darstellung', 'Picture'), options: opt(WING_TOPICS, (k) => str(`fs_${k}`)), default: 'stromlinien', visibleIf: is('fluegel') },
    range('v', L('Fluggeschwindigkeit', 'Airspeed'), 0, 100, 1, 40, is('fluegel'), 'm/s'),
    range('al', L('Anstellwinkel', 'Angle of attack'), -5, 24, 1, 6, is('fluegel'), '°'),
    range('fa', L('Flügelfläche', 'Wing area'), 10, 120, 1, 16, is('fluegel'), 'm²'),
    range('sk', L('Streckung (Spannweite² / Fläche)', 'Aspect ratio (span² / area)'), 4, 25, 1, 8, is('fluegel')),
    flag('sym', L('Symmetrisches Profil (ohne Wölbung)', 'Symmetric profile (no camber)'), false, is('fluegel')),
    range('fm', L('Masse des Flugzeugs', 'Mass of the plane'), 200, 6000, 100, 1100, is('fluegel'), 'kg'),
    // Luftwiderstand
    { key: 'wt', type: 'choice', label: L('Thema', 'Topic'), options: opt(DRAG_TOPICS, (k) => str(`wt_${k}`)), default: 'fahrt', visibleIf: is('widerstand') },
    { key: 'kp', type: 'choice', label: L('Fahrzeug', 'Vehicle'), options: opt(VEHICLES as readonly BodyId[], (k) => str(`body_${k}`)), default: 'aufrecht', visibleIf: wt('fahrt') },
    range('kv', L('Geschwindigkeit', 'Speed'), 0, 200, 5, 20, wt('fahrt', 'form'), 'km/h'),
    range('wg', L('Gegenwind (negativ: Rückenwind)', 'Headwind (negative: tailwind)'), -30, 30, 5, 0, wt('fahrt'), 'km/h'),
    { key: 'gp', type: 'choice', label: L('Diagramm', 'Graph'), options: [{ value: 'kraft', label: L('Kraft', 'Force') }, { value: 'leistung', label: L('Leistung', 'Power') }], default: 'kraft', visibleIf: wt('fahrt') },
    flag('dv', L('Vergleich: doppelte Geschwindigkeit', 'Compare: twice the speed'), false, wt('fahrt')),
    range('mf', L('Masse mit Ausrüstung', 'Mass with gear'), 1, 150, 1, 90, wt('fall'), 'kg'),
    range('sa', L('Fläche des Schirms', 'Area of the chute'), 1, 80, 1, 40, wt('fall'), 'm²'),
    range('fz', L('Stirnfläche', 'Frontal area'), 0.05, 2, 0.05, 0.5, wt('form'), 'm²'),
    // Laminar und turbulent
    { key: 'fl', type: 'choice', label: L('Stoff', 'Fluid'), options: opt(FLUID_IDS, (k) => str(`fl_${k}`)), default: 'wasser', visibleIf: is('laminar') },
    range('rv', L('Mittlere Geschwindigkeit', 'Mean speed'), 0.01, 3, 0.01, 0.1, is('laminar'), 'm/s'),
    range('rd', L('Durchmesser des Rohrs', 'Pipe diameter'), 1, 100, 1, 10, is('laminar'), 'mm'),
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    is('engstelle')(v)
      ? L('Mach die Mitte enger und drücke „Abspielen“: Wo sind die Teilchen schnell?', 'Narrow the middle and press “Play”: where are the particles fast?')
      : is('bernoulli')(v)
        ? L('Sage zuerst voraus, welche Säule am niedrigsten ist.', 'First predict which column is the lowest.')
        : is('ausfluss')(v)
          ? L('Verschiebe das Loch: Wo ist der Strahl am schnellsten, wo fliegt er am weitesten?', 'Move the hole: where is the jet fastest, where does it travel farthest?')
          : is('fluegel')(v)
            ? L('Drücke „Abspielen“: Die Teilchen oben und unten starten gleichzeitig. Wer ist zuerst hinten?', 'Press “Play”: particles above and below start together. Who gets to the back first?')
            : is('widerstand')(v)
              ? L('Verdopple die Geschwindigkeit: Was macht die Kraft, was die Leistung?', 'Double the speed: what happens to force and power?')
              : is('laminar')(v)
                ? L('Erhöhe das Tempo oder ändere den Stoff und beobachte den Farbfaden.', 'Raise the speed or change the fluid and watch the dye thread.')
                : L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 640);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv: Tv = { tr, lang, fmt: ctx.fmt };

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Sekunden, die seit „Abspielen“ vergangen sind. */
    let time = 0;
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const hidden = () => ctx.isHidden('res');

    const pipeState = (): PipeState => ({ v1: Number(p.v1), d: Number(p.d) / 100, ratio: Number(p.eng) / 100, simple: p.lv === 'einfach', time, hidden: hidden() });
    const bernoulliState = (): BernoulliState => ({
      v1: Number(p.bv),
      ratio: Number(p.be) / 100,
      d: Number(p.bd) / 100,
      h1: Number(p.h1),
      friction: Boolean(p.rb),
      wrong: Boolean(p.vm),
      show: p.bs === 'energie' ? 'energie' : 'hoehen',
      time,
      hidden: hidden(),
    });
    const outflowState = (): OutflowState => ({
      top: Number(p.tp),
      hole: Number(p.ly),
      dl: Number(p.dl),
      real: Boolean(p.st),
      three: Boolean(p.h3),
      refill: Boolean(p.nf),
      time,
      hidden: hidden(),
    });
    const wingState = (): WingState => ({
      topic: p.fs as WingTopic,
      v: Number(p.v),
      alpha: Number(p.al),
      s: Number(p.fa),
      aspect: Number(p.sk),
      symmetric: Boolean(p.sym),
      mass: Number(p.fm),
      time,
      hidden: hidden(),
    });
    const dragState = (): DragState => ({
      topic: p.wt as DragTopic,
      body: p.kp as BodyId,
      kmh: Number(p.kv),
      wind: Number(p.wg),
      graph: p.gp === 'leistung' ? 'leistung' : 'kraft',
      double: Boolean(p.dv),
      mass: Number(p.mf),
      chute: Number(p.sa),
      face: Number(p.fz),
      time,
      hidden: hidden(),
    });
    const reynoldsState = (): ReynoldsState => ({ fluid: p.fl as FluidId, v: Number(p.rv), d: Number(p.rd), time, hidden: hidden() });

    function message(): string {
      switch (mode()) {
        case 'engstelle':
          return pipeMessage(tv, pipeState()).text;
        case 'bernoulli':
          return bernoulliMessage(tv, bernoulliState()).text;
        case 'ausfluss':
          return outflowMessage(tv, outflowState()).text;
        case 'fluegel':
          return wingMessage(tv, wingState()).text;
        case 'widerstand':
          return dragMessage(tv, dragState()).text;
        case 'laminar':
          return reynoldsMessage(tv, reynoldsState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    function result(): string | null {
      switch (mode()) {
        case 'engstelle': {
          const w = pipeValues(pipeState());
          return `v₂ = ${q(tv, w.v2, 'm/s')}, Q = ${q(tv, w.litres, 'L/s')}`;
        }
        case 'bernoulli': {
          const s = bernoulliState();
          const [a, b, c] = heightsCm(s);
          const w = bernoulliValues(s);
          return `h₁ = ${num(tv, a)} cm, h₂ = ${b < 0 ? tr('underShort') : `${num(tv, b)} cm`}, h₃ = ${num(tv, c)} cm, v₂ = ${q(tv, w.v2, 'm/s')}`;
        }
        case 'ausfluss': {
          const w = outflowValues(outflowState());
          return `v = ${q(tv, w.v, 'm/s')}, w = ${q(tv, w.w, 'm')}`;
        }
        case 'fluegel': {
          const w = wingValues(wingState());
          return `c_A = ${num(tv, w.cA)}, F_A = ${q(tv, w.F / 1000, 'kN')}`;
        }
        case 'widerstand': {
          const s = dragState();
          if (s.topic === 'fall') return `v = ${q(tv, fallValues(s).v, 'm/s')}`;
          if (s.topic === 'form') return shapeForces(s).map((f) => q(tv, f, 'N')).join(' · ');
          const w = rideValues(s);
          return `F_W = ${q(tv, w.drag, 'N')}, P = ${q(tv, w.power, 'W')}`;
        }
        case 'laminar': {
          const w = reynoldsValues(reynoldsState());
          return `Re = ${num(tv, w.re)}, ${tr(`kind_${w.kind}`)}`;
        }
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

    function tap(id: string): void {
      const [kind = '', a = ''] = id.split('-');
      if (kind === 'opt') ctx.set({ qa: a });
      else if (ctx.locked) return;
      else if (kind === 'bs') ctx.set({ bs: a as 'hoehen' });
      else if (kind === 'fs') ctx.set({ fs: a as 'druck' });
      else if (kind === 'wt') ctx.set({ wt: a as 'fahrt' });
      else if (kind === 'fl') ctx.set({ fl: a as 'wasser' });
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
      const solution = showSolution({ verdict, tries, veiled: ctx.taskMode }) ? task.solution[lang] : '';
      ctx.announce(`${tr(res === 'ok' ? 'qOk' : 'qNo')} ${solution}`.trim());
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        // Der Ausfluss beginnt nach einer Änderung von vorn (voller Behälter)
        if (fresh || changed.has('tp') || changed.has('ly') || changed.has('dl') || changed.has('nf') || changed.has('mode')) {
          time = 0;
          ctx.clock.pause();
        }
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
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!moves(p as unknown as Values)) {
          ctx.clock.pause();
          return;
        }
        time += Math.min(dt, 0.2) * (prefersReducedMotion() ? 0.3 : 1);
        refresh();
      },
      resetTime() {
        time = 0;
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
        if (m === 'engstelle') drawPipeScene(v, r, pipeState());
        else if (m === 'bernoulli') drawBernoulli(v, r, bernoulliState());
        else if (m === 'ausfluss') drawOutflow(v, r, outflowState());
        else if (m === 'fluegel') drawWing(v, r, wingState());
        else if (m === 'widerstand') drawDrag(v, r, dragState());
        else if (m === 'laminar') drawReynolds(v, r, reynoldsState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict, tries, score, veiled: ctx.taskMode });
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
