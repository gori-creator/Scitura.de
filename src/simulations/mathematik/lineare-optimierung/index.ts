import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { type Lang, type View } from './common';
import { type Graph } from './graph';
import { vertices, type Pt } from './model';
import { PRESETS } from './presets';
import { drawCompare, compareMessage, compareResult } from './scene-table';
import { drawHalf, halfMessage, halfResult } from './scene-half';
import { drawInt, intMessage, intResult } from './scene-int';
import { drawLine, lineMessage, lineResult, optimalPosition } from './scene-line';
import { drawMix, mixMessage, mixResult } from './scene-mix';
import { drawPoly, polyMessage, polyResult } from './scene-poly';
import { drawQuiz } from './scene-quiz';
import { drawSpecial, specialMessage, specialResult } from './scene-special';
import { drawText, storyFor, textMessage, textResult, textSteps } from './scene-text';
import { CASE_IDS, ownStory, STORIES, type CaseId, type Story, type StoryId } from './stories';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });
const MODES = ['text', 'halb', 'vieleck', 'gerade', 'ecken', 'ganz', 'sonder', 'misch', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

/** Ansichten, die eine Geschichte benutzen. */
const STORY_MODES: readonly Mode[] = ['text', 'halb', 'vieleck', 'gerade', 'ecken', 'ganz'];
const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const own = (v: Values) => STORY_MODES.includes(v.mode as Mode) && v.mode !== 'text' && v.sit === 'eigen';

const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean) => ({ key, type: 'number' as const, label, min, max, step, default: def, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean, display?: 'menu' | 'buttons') => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
  ...(display ? { display } : {}),
});

export function storyOf(v: Values): Story {
  if (v.sit === 'eigen' && v.mode !== 'text') {
    return ownStory(v as never);
  }
  return storyFor(String(v.sit));
}

/** Beim Abspielen bewegte Größe: Schlüssel, Ziel und Schritt. */
export function moving(v: Values): { key: 'st' | 'kn' | 'zl' | 'er' | 'gs'; from: number; to: number; step: number } | null {
  const story = storyOf(v);
  switch (v.mode as Mode) {
    case 'text':
      return { key: 'st', from: 0, to: textSteps(story), step: 1 };
    case 'halb':
      return { key: 'kn', from: 0, to: story.cons.length, step: 1 };
    case 'gerade': {
      const target = optimalPosition(story.goal);
      return story.goal === 'max' ? { key: 'zl', from: 0, to: target, step: 0.02 } : { key: 'zl', from: 1, to: target, step: -0.02 };
    }
    case 'ecken':
      return { key: 'er', from: 0, to: vertices(story.cons).length + 1, step: 1 };
    case 'ganz':
      return { key: 'gs', from: 0, to: 2, step: 1 };
    default:
      return null;
  }
}

/** Voreinstellungen der Geschichte für die Zielfunktion. */
const goalDefaults = (sit: StoryId): { p: number; q: number } => (sit === 'eigen' ? { p: 4, q: 5 } : { p: STORIES[sit].p, q: STORIES[sit].q });

/**
 * Lineare Optimierung: vom Text über Halbebenen und Planungsvieleck zur
 * Zielgeraden, mit ganzen Zahlen, Sonderfällen, Mischungen und Üben.
 */
export default defineSimulation({
  id: 'lineare-optimierung',
  layout: { aspect: 1.34, aspectNarrow: 0.62, aspectPhone: 0.58 },
  animated: true,
  animatedIf: (v) => ['text', 'halb', 'gerade', 'ecken', 'ganz'].includes(String(v.mode)),
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'text', label: L('Text', 'Text') },
        { value: 'halb', label: L('Halbebenen', 'Half-planes') },
        { value: 'vieleck', label: L('Vieleck', 'Polygon') },
        { value: 'gerade', label: L('Zielgerade', 'Objective line') },
        { value: 'ecken', label: L('Ecken', 'Vertices') },
        { value: 'ganz', label: L('Ganze Zahlen', 'Whole numbers') },
        { value: 'sonder', label: L('Sonderfälle', 'Special cases') },
        { value: 'misch', label: L('Mischen', 'Mixing') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'gerade',
    },
    choice(
      'sit',
      L('Geschichte', 'Story'),
      [
        ['werk', 'Werkstatt', 'Workshop'],
        ['back', 'Bäckerei', 'Bakery'],
        ['fest', 'Klassenfest', 'Class party'],
        ['futter', 'Futtermischung (billig)', 'Feed mix (cheap)'],
        ['eigen', 'Eigene Bedingungen', 'Own constraints'],
      ] as const,
      'werk',
      is(...STORY_MODES),
      'menu',
    ),
    num('p', L('z = p·x + q·y: Faktor p', 'z = p·x + q·y: coefficient p'), 0, 50, 0.5, 30, is('gerade', 'ecken', 'ganz', 'vieleck', 'halb', 'text')),
    num('q', L('Faktor q', 'Coefficient q'), 0, 50, 0.5, 20, is('gerade', 'ecken', 'ganz', 'vieleck', 'halb', 'text')),
    // eigene Bedingungen
    num('a1', L('1. Bedingung: a₁', '1st constraint: a₁'), 0, 6, 0.5, 3, own),
    num('b1', L('1. Bedingung: b₁', '1st constraint: b₁'), 0, 6, 0.5, 2, own),
    choice('r1', L('1. Bedingung: Zeichen', '1st constraint: sign'), [['le', '≤', '≤'], ['ge', '≥', '≥']] as const, 'le', own, 'buttons'),
    num('c1', L('1. Bedingung: c₁', '1st constraint: c₁'), 1, 30, 1, 18, own),
    num('a2', L('2. Bedingung: a₂', '2nd constraint: a₂'), 0, 6, 0.5, 1, own),
    num('b2', L('2. Bedingung: b₂', '2nd constraint: b₂'), 0, 6, 0.5, 3, own),
    choice('r2', L('2. Bedingung: Zeichen', '2nd constraint: sign'), [['le', '≤', '≤'], ['ge', '≥', '≥']] as const, 'le', own, 'buttons'),
    num('c2', L('2. Bedingung: c₂', '2nd constraint: c₂'), 1, 30, 1, 15, own),
    choice('goal', L('Ziel', 'Goal'), [['max', 'maximieren', 'maximise'], ['min', 'minimieren', 'minimise']] as const, 'max', own, 'buttons'),
    // je Ansicht
    num('st', L('Satz', 'Sentence'), 0, 4, 1, 4, is('text')),
    num('kn', L('Bedingungen berücksichtigt', 'Constraints used'), 0, 3, 1, 3, is('halb')),
    num('px', L('Probepunkt x', 'Test point x'), 0, 30, 0.5, 3, is('halb')),
    num('py', L('Probepunkt y', 'Test point y'), 0, 30, 0.5, 3, is('halb')),
    num('ec', L('Ecke (0 = keine)', 'Vertex (0 = none)'), 0, 8, 1, 0, is('vieleck')),
    num('zl', L('Zielgerade verschieben', 'Move the objective line'), 0, 1, 0.01, 0.4, is('gerade')),
    num('er', L('Ecke prüfen (0 = alle)', 'Check vertex (0 = all)'), 0, 9, 1, 0, is('ecken')),
    num('gs', L('Schritt', 'Step'), 0, 2, 1, 0, is('ganz')),
    choice('sf', L('Sonderfall', 'Special case'), [['leer', 'Kein Punkt', 'No point'], ['offen', 'Kein Maximum', 'No maximum'], ['offenmin', 'Offen mit Minimum', 'Open with minimum'], ['kante', 'Ganze Kante', 'Whole edge'], ['ueber', 'Überflüssig', 'Redundant']] as const, 'leer', is('sonder'), 'menu'),
    num('mx', L('Sorte A (kg)', 'Type A (kg)'), 0, 12, 0.5, 6, is('misch')),
    num('my', L('Sorte B (kg)', 'Type B (kg)'), 0, 10, 0.5, 4, is('misch')),
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => ['text', 'halb', 'gerade', 'ecken', 'ganz'].includes(String(v.mode)) },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => ['text', 'halb', 'gerade', 'ecken', 'ganz'].includes(String(v.mode)) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      text: L('Spiele ab: Jeder Satz wird zu einer Ungleichung.', 'Press play: every sentence becomes an inequality.'),
      halb: L('Füge die Bedingungen nacheinander hinzu und tippe einen Probepunkt an.', 'Add the constraints one by one and tap a test point.'),
      vieleck: L('Tippe eine Ecke an: Zwei Randgeraden schneiden sich dort.', 'Tap a vertex: two boundary lines cross there.'),
      gerade: L('Verschiebe die gestrichelte Gerade, bis sie das Gebiet gerade noch berührt.', 'Move the dashed line until it only just touches the region.'),
      ecken: L('Setze jede Ecke in z ein. Ändere p und q: Wann gewinnt eine andere Ecke?', 'Put every vertex into z. Change p and q: when does another vertex win?'),
      ganz: L('Stückzahlen müssen ganz sein. Reicht Runden?', 'Numbers of items must be whole. Is rounding enough?'),
      sonder: L('Wähle einen Sonderfall und überlege zuerst, was passiert.', 'Choose a special case and first think about what happens.'),
      misch: L('Tippe ins Bild und finde die billigste erlaubte Mischung.', 'Tap the graph and find the cheapest allowed mix.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.gerade;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Merke und Grenzen', 'Key idea and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasGerade'));
    surface.autoZoom(780, 582);
    const p = ctx.params;
    const values = p as unknown as Values;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);

    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let clock = 0;
    let area: Graph | null = null;

    const base = () => ({ fmt: ctx.fmt, say, veiled: ctx.isHidden('res'), lang });
    const textS = () => ({ story: storyOf(values), step: p.st });
    const halfS = () => ({ story: storyOf(values), count: p.kn, probe: [p.px, p.py] as Pt });
    const polyS = () => ({ story: storyOf(values), corner: p.ec });
    const lineS = () => ({ story: storyOf(values), p: p.p, q: p.q, zl: p.zl });
    const tableS = () => ({ story: storyOf(values), p: p.p, q: p.q, row: p.er });
    const intS = () => ({ story: storyOf(values), p: p.p, q: p.q, step: p.gs });
    const specialS = () => ({ id: (CASE_IDS.includes(p.sf as CaseId) ? p.sf : 'leer') as CaseId });
    const mixS = () => ({ mix: [p.mx, p.my] as Pt });

    function message(): string {
      const b = base();
      switch (mode()) {
        case 'text':
          return textMessage(b, textS()).text;
        case 'halb':
          return halfMessage(b, halfS()).text;
        case 'vieleck':
          return polyMessage(b, polyS()).text;
        case 'gerade':
          return lineMessage(b, lineS()).text;
        case 'ecken':
          return compareMessage(b, tableS()).text;
        case 'ganz':
          return intMessage(b, intS()).text;
        case 'sonder':
          return specialMessage(b, specialS()).text;
        case 'misch':
          return mixMessage(b, mixS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'text':
          return textResult(b, textS());
        case 'halb':
          return halfResult(b, halfS());
        case 'vieleck':
          return polyResult(b, polyS());
        case 'gerade':
          return lineResult(b, lineS());
        case 'ecken':
          return compareResult(b, tableS());
        case 'ganz':
          return intResult(b, intS());
        case 'sonder':
          return specialResult(b, specialS());
        case 'misch':
          return mixResult(b, mixS());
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

    /** Die bewegte Größe um einen Schritt weiterschieben; false am Ende. */
    function advance(fast = 1): boolean {
      const m = moving(values);
      if (!m) return false;
      const value = values[m.key] as number;
      const done = m.step > 0 ? value >= m.to - 1e-9 : value <= m.to + 1e-9;
      if (done) return false;
      let next = value + m.step * fast;
      next = m.step > 0 ? Math.min(m.to, next) : Math.max(m.to, next);
      next = Math.round(next * 100) / 100;
      ctx.set({ [m.key]: next });
      return Math.abs(next - m.to) > 1e-9;
    }
    function rewind(): void {
      const m = moving(values);
      if (m) ctx.set({ [m.key]: m.from });
    }

    function tap(id: string): void {
      const [key, value] = id.split(':') as [string, string];
      if (key === 'ec') ctx.set({ ec: Number(value) });
      else if (key === 'qa') {
        ctx.set({ qa: value });
        verdict = null;
      }
      refresh();
      if (key === 'ec') ctx.announce(message());
    }
    const hitAt = (px: number, py: number): string | null => {
      const h = hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
      if (h) return h.id;
      const m = mode();
      if ((m === 'halb' || m === 'misch') && area) {
        const [x, y] = area.back(px, py);
        if (x >= -0.3 && y >= -0.3 && x <= area.xmax && y <= area.ymax) return `pt:${Math.max(0, Math.round(x * 2) / 2)}:${Math.max(0, Math.round(y * 2) / 2)}`;
      }
      return null;
    };
    new TapTarget(surface, {
      hit: hitAt,
      onTap: (id) => {
        if (!id.startsWith('pt:')) return tap(id);
        const [, x, y] = id.split(':').map(Number) as [number, number, number];
        if (mode() === 'misch') ctx.set({ mx: x, my: y });
        else ctx.set({ px: x, py: y });
        refresh();
        ctx.announce(message());
      },
    });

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
      clock = 0;
      const m = moving(values);
      if (!m) return;
      const v = values[m.key] as number;
      if (m.step > 0 ? v >= m.to - 1e-9 : v <= m.to + 1e-9) rewind();
      refresh();
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        // Zielfunktion zur Geschichte nur bei Bedienung einstellen (geteilte Links behalten ihre Werte)
        if (source === 'input' && changed.has('sit') && !changed.has('p') && !changed.has('q')) ctx.set(goalDefaults(p.sit as StoryId));
        // „Ganze Zahlen“ ist beim Beispiel Werkstatt witzlos: dann das Klassenfest zeigen
        if (source === 'input' && changed.has('mode') && p.mode === 'ganz' && p.sit === 'werk') ctx.set({ sit: 'fest', ...goalDefaults('fest'), gs: 0 });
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
        const m = moving(values);
        if (!m) return;
        const still = prefersReducedMotion();
        clock += dt;
        const wait = m.key === 'zl' ? 0.07 : 1.1;
        if (clock < wait && !still) return;
        clock = 0;
        if (still) {
          ctx.set({ [m.key]: m.to });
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
        } else if (id === 'more') advance(moving(values)?.key === 'zl' ? 5 : 1);
        else if (id === 'restart') rewind();
        refresh();
        if (id !== 'check') ctx.announce(message());
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        area = null;
        const narrow = surface.width < 560;
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: narrow,
          veiled: ctx.isHidden('res'),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'text') drawText(v, r, textS());
        else if (m === 'halb') area = drawHalf(v, r, halfS()).graph;
        else if (m === 'vieleck') drawPoly(v, r, polyS());
        else if (m === 'gerade') drawLine(v, r, lineS());
        else if (m === 'ecken') drawCompare(v, r, tableS());
        else if (m === 'ganz') drawInt(v, r, intS());
        else if (m === 'sonder') drawSpecial(v, r, specialS());
        else if (m === 'misch') area = drawMix(v, r, mixS()).graph;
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

