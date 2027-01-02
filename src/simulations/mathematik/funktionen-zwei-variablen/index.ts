import { defineSimulation, prefersReducedMotion, Surface, TapTarget, View3D, type KeyTarget, type Rect, type Vec3 } from '../../../sim-core';
import { UNITS, L, type Lang, type Message, type View } from './common';
import { plain } from '../../../sim-core/math-board';
import { CONSTRAINTS, CONSTRAINT_IDS, constraintOf, FN_IDS, fnOf, FUNCTIONS, R } from './model';
import { PRESETS } from './presets';
import { appMessage, appResult, drawApps, type AppState } from './scene-apps';
import { cutMessage, cutResult, drawGradient, drawSchnitt, drawTangential, gradMessage, gradResult, planeMessage, planeResult, type CutState, type GradState, type PlaneState } from './scene-diff';
import { consMessage, consResult, drawExtrema, drawNeben, extMessage, extResult, type ConsState, type ExtState } from './scene-extrema';
import { drawQuiz } from './scene-quiz';
import { drawFlaeche, drawHoehen, levelMessage, surfaceMessage, surfaceResult, type LevelState, type SurfState } from './scene-surface';
import type { Base, Stage } from './scene';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['flaeche', 'hoehen', 'schnitt', 'gradient', 'tangential', 'extrema', 'neben', 'anwendung', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const SURFACE_MODES: readonly Mode[] = ['flaeche', 'hoehen', 'schnitt', 'gradient', 'tangential'];
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const app = (ap: AppState['ap']) => (v: Values) => v.mode === 'anwendung' && v.ap === ap;
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean) => ({ key, type: 'number' as const, label, min, max, step, default: def, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
});
const bool = <K extends string>(key: K, label: { de: string; en: string }, def: boolean, visibleIf: (v: Values) => boolean) => ({ key, type: 'boolean' as const, label, default: def, visibleIf });

/** Zeitlich bewegte Größe je Ansicht: Schlüssel, Grenzen, Schrittweite, Takt in Sekunden. */
function moving(v: Values): { key: 'lk' | 'y0' | 'wi' | 'nt' | 'wk'; min: number; max: number; step: number; every: number } | null {
  switch (v.mode as Mode) {
    case 'hoehen':
      return { key: 'lk', min: 0, max: 100, step: 2, every: 0.15 };
    case 'schnitt':
      return { key: 'y0', min: -R, max: R, step: 0.1, every: 0.15 };
    case 'gradient':
      return { key: 'wi', min: 0, max: 360, step: 5, every: 0.1 };
    case 'neben':
      return { key: 'nt', min: 0, max: 1, step: 0.005, every: 0.04 };
    case 'anwendung':
      return v.ap === 'karte' ? { key: 'wk', min: 0, max: 100, step: 1, every: 0.1 } : null;
    default:
      return null;
  }
}

/**
 * Funktionen mit zwei Veränderlichen: Fläche, Höhenlinien, Schnitte und
 * partielle Ableitungen, Gradient, Tangentialebene, Extrema, Nebenbedingung,
 * Anwendungen und Übungen.
 */
export default defineSimulation({
  id: 'funktionen-zwei-variablen',
  layout: { aspect: 1.42, aspectNarrow: 0.66, aspectPhone: 0.6 },
  animated: true,
  animatedIf: (v) => moving(v) !== null,
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'flaeche', label: L('Fläche im Raum', 'Surface in space') },
        { value: 'hoehen', label: L('Höhenlinien', 'Contour lines') },
        { value: 'schnitt', label: L('Schnitte und partielle Ableitungen', 'Sections and partial derivatives') },
        { value: 'gradient', label: L('Gradient und Richtung', 'Gradient and direction') },
        { value: 'tangential', label: L('Tangentialebene', 'Tangent plane') },
        { value: 'extrema', label: L('Hoch-, Tief-, Sattelpunkt', 'Maximum, minimum, saddle') },
        { value: 'neben', label: L('Extremum mit Nebenbedingung', 'Extrema with a constraint') },
        { value: 'anwendung', label: L('Anwendungen', 'Applications') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'flaeche',
    },
    {
      key: 'fn',
      type: 'choice',
      label: L('Funktion', 'Function'),
      options: FN_IDS.map((id) => ({ value: id, label: L(FUNCTIONS[id].name.de, FUNCTIONS[id].name.en) })),
      default: 'sattel',
      display: 'menu',
      visibleIf: is(...SURFACE_MODES, 'extrema'),
    },
    num('x0', L('Punkt P: x', 'Point P: x'), -R, R, 0.1, 1, is(...SURFACE_MODES)),
    num('y0', L('Punkt P: y', 'Point P: y'), -R, R, 0.1, 0.5, is(...SURFACE_MODES)),
    choice('st', L('Höhenabstand Δz', 'Height step Δz'), [['0.25', '0,25', '0.25'], ['0.5', '0,5', '0.5'], ['1', '1', '1']] as const, '0.5', is('hoehen')),
    num('lk', L('Höhe des Schnitts (%)', 'Height of the cut (%)'), 0, 100, 2, 50, is('hoehen')),
    choice('cut', L('Schnitt', 'Section'), [['beide', 'beide', 'both'], ['x', 'y fest', 'y fixed'], ['y', 'x fest', 'x fixed'], ['keine', 'keiner', 'none']] as const, 'beide', is('schnitt')),
    bool('tan', L('Tangenten zeigen', 'Show tangents'), true, is('schnitt')),
    num('wi', L('Laufrichtung (Grad)', 'Walking direction (degrees)'), 0, 360, 5, 0, is('gradient')),
    num('dx', L('Schritt dx', 'Step dx'), -1, 1, 0.1, 0.8, is('tangential')),
    num('dy', L('Schritt dy', 'Step dy'), -1, 1, 0.1, 0.4, is('tangential')),
    num('ek', L('Punkt Nr.', 'Point no.'), 1, 4, 1, 1, is('extrema')),
    bool('rd', L('Größten und kleinsten Wert zeigen', 'Show largest and smallest value'), false, is('extrema')),
    choice('nf', L('Aufgabe', 'Problem'), CONSTRAINT_IDS.map((id) => [id, CONSTRAINTS[id].name.de, CONSTRAINTS[id].name.en] as const), 'produkt', is('neben')),
    num('nc', L('Wert c der Nebenbedingung', 'Value c of the constraint'), 0.5, 2, 0.5, 2, is('neben')),
    num('nt', L('Lage auf der Nebenbedingung', 'Position on the constraint'), 0, 1, 0.005, 0.2, is('neben')),
    choice('ap', L('Anwendung', 'Application'), [['karte', 'Wanderkarte', 'Hiking map'], ['zylinder', 'Zylindervolumen', 'Cylinder volume'], ['rechteck', 'Rechteck mit festem Umfang', 'Rectangle with fixed perimeter'], ['ausgleich', 'Ausgleichsgerade', 'Line of best fit']] as const, 'karte', is('anwendung')),
    num('wk', L('Strecke auf dem Weg (%)', 'Distance along the path (%)'), 0, 100, 1, 40, app('karte')),
    num('zr', L('Radius r in cm', 'Radius r in cm'), 1, 6, 0.1, 3, app('zylinder')),
    num('zh', L('Höhe h in cm', 'Height h in cm'), 1, 12, 0.5, 8, app('zylinder')),
    num('ru', L('Umfang U in cm', 'Perimeter U in cm'), 8, 24, 2, 20, app('rechteck')),
    num('ra', L('Seite a in cm', 'Side a in cm'), 0.5, 11.5, 0.5, 3, app('rechteck')),
    num('am', L('Steigung m', 'Gradient m'), 0, 2, 0.05, 0.5, app('ausgleich')),
    num('ab', L('Achsenabschnitt b', 'Intercept b'), -1, 2, 0.05, 1.5, app('ausgleich')),
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => moving(v) !== null },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => moving(v) !== null },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      flaeche: L('Drehe das Bild durch Ziehen. Ziehe den Punkt P oder nutze die Regler.', 'Drag to rotate the picture. Drag the point P or use the sliders.'),
      hoehen: L('Spiele ab: Die Ebene steigt, ihr Schnitt mit der Fläche ist eine Höhenlinie. Tippe in die Karte, um P zu setzen.', 'Play: the plane rises and its cut with the surface is a contour line. Tap the map to set P.'),
      schnitt: L('Eine Variable bleibt fest. Beobachte die Tangenten, während du y veränderst.', 'One variable stays fixed. Watch the tangents while you change y.'),
      gradient: L('Drehe die Laufrichtung. In welcher Richtung ist die Steigung am größten, wann ist sie 0?', 'Turn the walking direction. In which direction is the slope largest, when is it 0?'),
      tangential: L('Mache den Schritt (dx | dy) kleiner und vergleiche f und L in der Tabelle.', 'Make the step (dx | dy) smaller and compare f and L in the table.'),
      extrema: L('Tippe auf die Punkte in der Karte. Was zeigen die vier Schnitte?', 'Tap the points on the map. What do the four sections show?'),
      neben: L('Bewege den Punkt auf der Nebenbedingung. Wann berührt die Höhenlinie den Weg nur?', 'Move the point along the constraint. When does the contour line only touch the path?'),
      anwendung: L('Wähle eine Anwendung. Welche Größe hängt hier von welchen zwei Größen ab?', 'Choose an application. Which quantity depends on which two quantities here?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.flaeche;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasFlaeche'));
    surface.autoZoom(780, 550);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const base = (): Base => ({ fmt: ctx.fmt, say, veiled: ctx.isHidden('res'), lang });

    const OFF: Rect = { x: -40, y: -40, w: 1, h: 1 };
    let region: Rect = OFF;
    let used3d = false;
    const view3 = new View3D(surface, { azimuth: -55, elevation: 27, radius: 3.4, zoom: true, region: () => region });
    const stage: Stage = {
      view3: (r) => {
        region = r;
        used3d = true;
        view3.setControlsVisible(true);
        return view3;
      },
    };
    const clamp = (x: number) => Math.max(-R, Math.min(R, Math.round(x * 10) / 10));
    view3.addHandle({
      get: () => [p.x0, p.y0, fnOf(p.fn).f(p.x0, p.y0) * fnOf(p.fn).zs] as Vec3,
      set: (q) => ctx.set({ x0: clamp(q[0]), y0: clamp(q[1]) }),
      enabled: () => !ctx.locked && used3d && (mode() === 'flaeche' || mode() === 'schnitt' || mode() === 'tangential'),
      color: () => ctx.theme.series[1]!,
    });

    let hits: { id: string; r: Rect; label: string }[] = [];
    let picks: { r: Rect; set: (px: number, py: number) => Record<string, unknown> }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let clockSteps = 0;

    const surfS = (): SurfState => ({ fn: p.fn, x0: p.x0, y0: p.y0 });
    const levelS = (): LevelState => ({ ...surfS(), step: Number(p.st), lk: p.lk });
    const cutS = (): CutState => ({ ...surfS(), cut: p.cut as CutState['cut'], tan: p.tan });
    const gradS = (): GradState => ({ ...surfS(), wi: p.wi });
    const planeS = (): PlaneState => ({ ...surfS(), dx: p.dx, dy: p.dy });
    const extS = (): ExtState => ({ fn: p.fn, ek: p.ek, rd: p.rd });
    const consS = (): ConsState => ({ nf: p.nf, nc: p.nc, nt: p.nt });
    const appS = (): AppState => ({ ap: p.ap as AppState['ap'], wk: p.wk, zr: p.zr, zh: p.zh, ru: p.ru, ra: p.ra, am: p.am, ab: p.ab });

    function status(): Message {
      const b = base();
      switch (mode()) {
        case 'flaeche':
          return surfaceMessage(b, surfS());
        case 'hoehen':
          return levelMessage(b, levelS());
        case 'schnitt':
          return cutMessage(b, cutS());
        case 'gradient':
          return gradMessage(b, gradS());
        case 'tangential':
          return planeMessage(b, planeS());
        case 'extrema':
          return extMessage(b, extS());
        case 'neben':
          return consMessage(b, consS());
        case 'anwendung':
          return appMessage(b, appS());
        default:
          return { text: say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`), tone: 'info' };
      }
    }
    const message = (): string => plain(status().text, lang);

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'flaeche':
        case 'hoehen':
          return surfaceResult(b, surfS());
        case 'schnitt':
          return cutResult(b, cutS());
        case 'gradient':
          return gradResult(b, gradS());
        case 'tangential':
          return planeResult(b, planeS());
        case 'extrema':
          return extResult(b, extS());
        case 'neben':
          return consResult(b, consS());
        case 'anwendung':
          return appResult(b, appS());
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
      ctx.readout('res', result());
      ctx.requestRender();
    }

    const position = (key: string): number => Number(p[key as 'lk']);
    /** Um einen Schritt weiter; false am Ende. */
    function advance(): boolean {
      const m = moving(p);
      if (!m) return false;
      const at = position(m.key);
      if (at >= m.max - m.step / 2) return false;
      const next = Math.min(m.max, Math.round((at + m.step) * 1000) / 1000);
      ctx.set({ [m.key]: next });
      return next < m.max - m.step / 2;
    }
    function rewind(): void {
      const m = moving(p);
      if (m) ctx.set({ [m.key]: m.min });
    }

    function tap(id: string): void {
      if (id.startsWith('pick:')) {
        const [, i, px, py] = id.split(':').map(Number);
        const pk = picks[i!];
        if (pk && !ctx.locked) ctx.set(pk.set(px!, py!));
      } else if (id.startsWith('crit')) {
        ctx.set({ ek: Number(id.slice(4)) });
      } else {
        ctx.set({ qa: id.slice(3) });
        verdict = null;
      }
      refresh();
    }
    const inside = (r: Rect, px: number, py: number) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    function hitAt(px: number, py: number): string | null {
      const h = hits.find(({ r }) => inside(r, px, py));
      if (h) return h.id;
      const i = picks.findIndex(({ r }) => inside(r, px, py));
      return i < 0 ? null : `pick:${i}:${px}:${py}`;
    }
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
      if (m && position(m.key) >= m.max - m.step / 2) rewind();
      refresh();
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input') {
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
          if (changed.has('fn') && !changed.has('ek')) ctx.set({ ek: 1 });
          if (changed.has('nf') && !changed.has('nc')) ctx.set({ nc: constraintOf(p.nf).cDefault });
        }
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
        const still = prefersReducedMotion();
        clockSteps += dt;
        if (clockSteps < m.every && !still) return;
        clockSteps = 0;
        if (still) {
          ctx.set({ [m.key]: m.max });
          ctx.clock.pause();
        } else if (!advance()) ctx.clock.pause();
        refresh();
      },
      resetTime() {
        rewind();
        refresh();
      },
      resetView: () => view3.resetView(),
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'more') advance();
        else if (id === 'restart') rewind();
        refresh();
        if (id !== 'check') ctx.announce(message());
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        picks = [];
        used3d = false;
        region = OFF;
        const narrow = surface.width < 560 || surface.width < surface.height * 0.8;
        const b = base();
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          pick: (r, set) => picks.push({ r, set }),
          compact: narrow,
          units: UNITS,
          veiled: b.veiled,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'flaeche') drawFlaeche(v, stage, r, surfS(), b);
        else if (m === 'hoehen') drawHoehen(v, stage, r, levelS(), b);
        else if (m === 'schnitt') drawSchnitt(v, stage, r, cutS(), b);
        else if (m === 'gradient') drawGradient(v, r, gradS(), b);
        else if (m === 'tangential') drawTangential(v, stage, r, planeS(), b);
        else if (m === 'extrema') drawExtrema(v, stage, r, extS(), b);
        else if (m === 'neben') drawNeben(v, stage, r, consS(), b);
        else if (m === 'anwendung') drawApps(v, r, appS(), b);
        else drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
        if (!used3d) {
          view3.resize();
          view3.setControlsVisible(false);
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
