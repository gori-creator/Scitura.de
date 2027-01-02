import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { UNITS, L, type Lang, type View } from './common';
import { plain } from '../../../sim-core/math-board';
import { RULER_STEPS, WINDOWS, type CoastId, type WindowId } from './model';
import { PRESETS } from './presets';
import { coastMessage, coastResult, COAST_NAMES, drawCoast, type CoastState } from './scene-coast';
import { drawFeigen, feigenMessage, feigenResult, type FeigenState } from './scene-feigen';
import { drawField, fieldMessage, fieldResult, type FieldState } from './scene-field';
import { drawFract, fractMessage, fractResult, FRACT_NAMES, type FractId, type FractState } from './scene-fract';
import { drawLog, logMessage, logResult, type LogState } from './scene-log';
import { drawLv, lvMessage, lvResult, type LvState } from './scene-lv';
import { drawMandel, mandelMessage, mandelResult, MANDEL_VIEWS, type MandelState, type MandelView } from './scene-mandel';
import { drawQuiz } from './scene-quiz';
import { drawSens, sensMessage, sensResult, type SensState } from './scene-sens';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['raeuber', 'feld', 'logistisch', 'feigenbaum', 'empfindlich', 'fraktal', 'kueste', 'mandel', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (mode: Mode, extra: (v: Values) => boolean = () => true) =>
  (v: Values) =>
    v.mode === mode && extra(v);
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
const lvAny = (v: Values) => v.mode === 'raeuber' || v.mode === 'feld';


/** Zeitlich bewegte Größe je Ansicht: Schlüssel, Grenzen, Schrittweite, Takt in Sekunden. */
function moving(v: Values): { key: 'tm' | 'ln' | 'en' | 'fn' | 'lk' | 'mn' | 'ru' | 'np'; min: number; max: number; step: number; every: number } | null {
  switch (v.mode as Mode) {
    case 'raeuber':
      return { key: 'tm', min: 0, max: 40, step: 0.2, every: 0.05 };
    case 'logistisch':
      return { key: 'ln', min: 0, max: 60, step: 1, every: 0.45 };
    case 'empfindlich':
      return { key: 'en', min: 1, max: 80, step: 1, every: 0.2 };
    case 'fraktal':
      return v.fk === 'spiel' ? null : { key: 'fn', min: 0, max: v.fk === 'koch' ? 6 : 7, step: 1, every: 0.9 };
    case 'kueste':
      return { key: 'lk', min: 0, max: RULER_STEPS, step: 1, every: 1 };
    case 'mandel':
      return { key: 'mn', min: 1, max: 60, step: 1, every: 0.35 };
    case 'feigenbaum': {
      const w = WINDOWS[v.fw as WindowId];
      return { key: 'ru', min: w.r[0], max: w.r[1], step: (w.r[1] - w.r[0]) / 120, every: 0.12 };
    }
    default:
      return null;
  }
}

/**
 * Dynamische Systeme, Chaos und Fraktale: Räuber und Beute, Richtungsfeld,
 * logistische Folge, Feigenbaum-Diagramm, Empfindlichkeit, Fraktale,
 * Küstenlänge, Mandelbrot-Menge und Übungen.
 */
export default defineSimulation({
  id: 'dynamische-systeme',
  layout: { aspect: 1.42, aspectNarrow: 0.52, aspectPhone: 0.44 },
  animated: true,
  animatedIf: (v) => moving(v) !== null,
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'raeuber', label: L('Räuber und Beute', 'Predator and prey') },
        { value: 'feld', label: L('Richtungsfeld und Gleichgewicht', 'Direction field and equilibrium') },
        { value: 'logistisch', label: L('Logistische Folge', 'Logistic sequence') },
        { value: 'feigenbaum', label: L('Feigenbaum-Diagramm', 'Feigenbaum diagram') },
        { value: 'empfindlich', label: L('Empfindlichkeit', 'Sensitivity') },
        { value: 'fraktal', label: L('Fraktale', 'Fractals') },
        { value: 'kueste', label: L('Küstenlänge', 'Coastline length') },
        { value: 'mandel', label: L('Mandelbrot-Menge', 'Mandelbrot set') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'raeuber',
    },
    // Räuber und Beute, Richtungsfeld
    num('a', L('Vermehrung der Beute a', 'Growth of the prey a'), 0.2, 2, 0.05, 1, lvAny),
    num('c', L('Sterben der Räuber c', 'Death of the predators c'), 0.2, 2, 0.05, 1.5, lvAny),
    num('x0', L('Beute am Anfang', 'Prey at the start'), 5, 60, 1, 30, lvAny),
    num('y0', L('Räuber am Anfang', 'Predators at the start'), 1, 30, 1, 5, lvAny),
    num('tm', L('Zeitpunkt t', 'Time t'), 0, 40, 0.1, 4, is('raeuber')),
    bool('mw', L('Mittelwerte zeigen', 'Show means'), false, is('raeuber')),
    bool('gr', L('Beutewachstum begrenzen', 'Limit prey growth'), false, is('feld')),
    num('gk', L('Fassungsvermögen K', 'Carrying capacity K'), 20, 200, 5, 60, is('feld', (v) => v.gr === true)),
    bool('nk', L('Nullklinen zeigen', 'Show nullclines'), true, is('feld')),
    // Logistische Folge
    num('r', L('Wachstumsfaktor r', 'Growth factor r'), 0, 4, 0.001, 3.2, is('logistisch')),
    num('xs', L('Startwert x₀', 'Starting value x₀'), 0.01, 0.99, 0.01, 0.2, is('logistisch')),
    num('ln', L('Schritte n', 'Steps n'), 0, 60, 1, 20, is('logistisch')),
    // Feigenbaum
    choice('fw', L('Ausschnitt', 'Window'), [['ganz', 'Ganzes Diagramm (2,5 bis 4)', 'Whole diagram (2.5 to 4)'], ['kaskade', 'Verdopplungen (3,4 bis 3,6)', 'Doublings (3.4 to 3.6)'], ['fein', 'Noch feiner (3,54 bis 3,575)', 'Finer still (3.54 to 3.575)'], ['drei', 'Fenster der Periode 3', 'Period-3 window'], ['kopie', 'Kleine Kopie im Fenster', 'Small copy in the window']] as const, 'ganz', is('feigenbaum')),
    num('ru', L('Wachstumsfaktor r', 'Growth factor r'), 2.5, 4, 0.0001, 3.2, is('feigenbaum')),
    // Empfindlichkeit
    num('er', L('Wachstumsfaktor r', 'Growth factor r'), 2.5, 4, 0.001, 3.9, is('empfindlich')),
    num('ex', L('Startwert x₀ (Folge A)', 'Starting value x₀ (sequence A)'), 0.05, 0.95, 0.01, 0.2, is('empfindlich')),
    choice('ed', L('Unterschied der Startwerte', 'Difference of the starting values'), [['2', '0,01', '0.01'], ['4', '0,0001', '0.0001'], ['6', '0,000001', '0.000001'], ['8', '0,00000001', '0.00000001']] as const, '6', is('empfindlich')),
    num('en', L('Schritte n', 'Steps n'), 1, 80, 1, 40, is('empfindlich')),
    // Fraktale
    choice('fk', L('Fraktal', 'Fractal'), (Object.keys(FRACT_NAMES) as FractId[]).map((id) => [id, ...FRACT_NAMES[id]] as const), 'koch', is('fraktal')),
    num('fn', L('Stufe n', 'Stage n'), 0, 7, 1, 3, is('fraktal', (v) => v.fk !== 'spiel')),
    choice('np', L('Punkte', 'Points'), [['100', '100', '100'], ['1000', '1000', '1000'], ['10000', '10 000', '10,000'], ['30000', '30 000', '30,000']] as const, '1000', is('fraktal', (v) => v.fk === 'spiel')),
    bool('hk', L('Eine verkleinerte Kopie hervorheben', 'Highlight one reduced copy'), false, is('fraktal')),
    // Küste
    choice('ck', L('Linie', 'Line'), (Object.keys(COAST_NAMES) as CoastId[]).map((id) => [id, ...COAST_NAMES[id]] as const), 'kueste', is('kueste')),
    num('lk', L('Lineal halbieren (Koch: dritteln)', 'Halve the ruler (Koch: third)'), 0, RULER_STEPS, 1, 2, is('kueste')),
    // Mandelbrot
    choice('mz', L('Ausschnitt', 'Window'), [['ganz', 'Ganze Menge', 'Whole set'], ['tal', 'Seepferdchental', 'Seahorse valley'], ['antenne', 'Kleine Kopie auf der Antenne', 'Small copy on the antenna']] as const, 'ganz', is('mandel')),
    num('cr', L('Realteil von c', 'Real part of c'), -2.2, 0.8, 0.0001, -1, is('mandel')),
    num('ci', L('Imaginärteil von c', 'Imaginary part of c'), -1.3, 1.3, 0.0001, 0, is('mandel')),
    num('mn', L('Schritte der Folge', 'Steps of the sequence'), 1, 60, 1, 12, is('mandel')),
    // Üben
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
      raeuber: L('Spiele die Zeit ab: Wann gibt es die meisten Räuber – bevor oder nachdem die Beute am häufigsten ist?', 'Play the time: when are there most predators – before or after the prey peaks?'),
      feld: L('Tippe in das Feld, um woanders zu starten. Schalte danach das begrenzte Beutewachstum ein.', 'Tap the field to start somewhere else. Then switch on limited prey growth.'),
      logistisch: L('Erhöhe r langsam von 2,5 bis 4 und beobachte das Spinnweb.', 'Increase r slowly from 2.5 to 4 and watch the cobweb.'),
      feigenbaum: L('Tippe ins Diagramm, um r zu setzen. Vergrößere dann den Ausschnitt: Was wiederholt sich?', 'Tap the diagram to set r. Then zoom in: what repeats?'),
      empfindlich: L('Verkleinere den Unterschied der Startwerte. Um wie viele Schritte hält die Übereinstimmung länger?', 'Make the difference of the starting values smaller. How many steps longer do they agree?'),
      fraktal: L('Gehe die Stufen durch: Welche Größe wächst, welche schrumpft?', 'Go through the stages: which quantity grows, which shrinks?'),
      kueste: L('Verkürze das Lineal Schritt für Schritt und vergleiche die drei Linien.', 'Shorten the ruler step by step and compare the three lines.'),
      mandel: L('Tippe auf Punkte innerhalb und außerhalb der Menge und verfolge die Folge.', 'Tap points inside and outside the set and follow the sequence.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.raeuber;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasRaeuber'));
    surface.autoZoom(780, 550);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const veiled = () => ctx.isHidden('res');

    let hits: { id: string; r: Rect; label: string }[] = [];
    let picks: { r: Rect; set: (px: number, py: number) => Record<string, unknown> }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let clockSteps = 0;

    const base = () => ({ fmt: ctx.fmt, say, veiled: veiled(), lang });
    const lvS = (): LvState => ({ a: p.a, c: p.c, x0: p.x0, y0: p.y0, t: p.tm, mean: p.mw });
    const fieldS = (): FieldState => ({ a: p.a, c: p.c, x0: p.x0, y0: p.y0, limited: p.gr, K: p.gk, null: p.nk });
    const logS = (): LogState => ({ r: p.r, x0: p.xs, n: p.ln });
    const feigenS = (): FeigenState => ({ win: p.fw as WindowId, r: p.ru });
    const sensS = (): SensState => ({ r: p.er, x0: p.ex, k: Number(p.ed), n: p.en });
    const fractS = (): FractState => ({ id: p.fk as FractId, n: Math.min(p.fn, p.fk === 'koch' ? 6 : 7), copy: p.hk, points: Number(p.np) });
    const coastS = (): CoastState => ({ id: p.ck as CoastId, k: p.lk });
    const mandelS = (): MandelState => ({ view: p.mz as MandelView, cr: p.cr, ci: p.ci, n: p.mn });

    function rawMessage(): string {
      const b = base();
      switch (mode()) {
        case 'raeuber':
          return lvMessage(b, lvS()).text;
        case 'feld':
          return fieldMessage(b, fieldS()).text;
        case 'logistisch':
          return logMessage(b, logS()).text;
        case 'feigenbaum':
          return feigenMessage(b, feigenS()).text;
        case 'empfindlich':
          return sensMessage(b, sensS()).text;
        case 'fraktal':
          return fractMessage(b, fractS()).text;
        case 'kueste':
          return coastMessage(b, coastS()).text;
        case 'mandel':
          return mandelMessage(b, mandelS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }
    const message = (): string => plain(rawMessage(), lang);

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'raeuber':
          return lvResult(b, lvS());
        case 'feld':
          return fieldResult(b, fieldS());
        case 'logistisch':
          return logResult(b, logS());
        case 'feigenbaum':
          return feigenResult(b, feigenS());
        case 'empfindlich':
          return sensResult(b, sensS());
        case 'fraktal':
          return fractResult(b, fractS());
        case 'kueste':
          return coastResult(b, coastS());
        case 'mandel':
          return mandelResult(b, mandelS());
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      ctx.readout('idea', m === 'ueben' ? null : ctx.t(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }

    const position = (key: string): number => Number(p[key as 'tm']);
    function moveTo(key: string, value: number): void {
      ctx.set({ [key]: value });
    }
    /** Um einen Schritt weiter; false am Ende. */
    function advance(): boolean {
      const m = moving(p);
      if (!m) return false;
      const at = position(m.key);
      if (at >= m.max - m.step / 2) return false;
      moveTo(m.key, Math.min(m.max, Math.round((at + m.step) * 10000) / 10000));
      return at + m.step < m.max - m.step / 2;
    }
    function rewind(): void {
      const m = moving(p);
      if (m) moveTo(m.key, m.min);
    }

    function tap(id: string): void {
      if (id.startsWith('pick:')) {
        const [, i, px, py] = id.split(':').map(Number);
        const pk = picks[i!];
        if (pk) ctx.set(pk.set(px!, py!));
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
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (source === 'input' && changed.has('fw')) {
          const w = WINDOWS[p.fw as WindowId];
          if (p.ru < w.r[0] || p.ru > w.r[1]) ctx.set({ ru: Math.round(((w.r[0] + w.r[1]) / 2) * 10000) / 10000 });
        }
        if (source === 'input' && changed.has('mz')) {
          const m = MANDEL_VIEWS[p.mz as MandelView];
          if (Math.abs(p.cr - m.re) > m.w / 2 || Math.abs(p.ci - m.im) > m.w / 3) ctx.set({ cr: m.re, ci: m.im });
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
          moveTo(m.key, m.max);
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
        const narrow = surface.width < 560;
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
          veiled: veiled(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'raeuber') drawLv(v, r, lvS());
        else if (m === 'feld') drawField(v, r, fieldS());
        else if (m === 'logistisch') drawLog(v, r, logS());
        else if (m === 'feigenbaum') drawFeigen(v, r, feigenS());
        else if (m === 'empfindlich') drawSens(v, r, sensS());
        else if (m === 'fraktal') drawFract(v, r, fractS());
        else if (m === 'kueste') drawCoast(v, r, coastS());
        else if (m === 'mandel') drawMandel(v, r, mandelS());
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
