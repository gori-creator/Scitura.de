import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { L, type Base, type Lang, type View } from './common';
import { CONSTRUCTION_STEPS, type RatioId } from './model';
import { PRESETS } from './presets';
import { buildMessage, buildResult, drawBuild, type BuildKind, type BuildState } from './scene-bau';
import { drawDivision, divMessage, divResult, type DivGeometry, type DivState } from './scene-teilen';
import { drawFibonacci, fiboMessage, fiboResult, type FiboState, type FiboView } from './scene-fibo';
import { drawLeaves, leafMessage, leafResult, type Leaf, type LeafState } from './scene-blatt';
import { drawMeasure, measureMessage, measureResult, type MeasureState, type ObjectId } from './scene-messen';
import { drawNumber, MAX_STEP, numberMessage, numberResult, type NumberState, type Picture } from './scene-zahl';
import { drawPentagon, pentaMessage, pentaResult, type PentaState, type PentagonView } from './scene-fuenfeck';
import { drawQuiz } from './scene-quiz';
import { drawRectangle, rectMessage, rectResult, type RectState, type SpiralKind } from './scene-rechteck';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['teilen', 'zahl', 'bau', 'rechteck', 'fuenfeck', 'fibo', 'blatt', 'messen', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;
const is =
  (mode: Mode, extra: (v: Values) => boolean = () => true) =>
  (v: Values) =>
    v.mode === mode && extra(v);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
});

/** Beim Abspielen bewegte Größe: Schlüssel, Grenzen und Schritt. */
export function moving(v: Values): { key: 't' | 'hs' | 'st' | 'de' | 'lv' | 'nn' | 'cnt'; min: number; max: number; step: number; wait: number } | null {
  switch (v.mode as Mode) {
    case 'teilen':
      return { key: 't', min: 0.5, max: 0.84, step: 0.02, wait: 0.25 };
    case 'zahl':
      return { key: 'hs', min: 1, max: MAX_STEP, step: 1, wait: 1.4 };
    case 'bau':
      return { key: 'st', min: 1, max: CONSTRUCTION_STEPS, step: 1, wait: 1.5 };
    case 'rechteck':
      return { key: 'de', min: 0, max: 9, step: 1, wait: 0.8 };
    case 'fuenfeck':
      return v.fm === 'dreieck' || v.fm === 'stern' ? { key: 'lv', min: 1, max: 5, step: 1, wait: 1 } : null;
    case 'fibo':
      return { key: 'nn', min: v.fa === 'kette' ? 1 : 3, max: v.fa === 'kette' ? 12 : 20, step: 1, wait: 0.8 };
    case 'blatt':
      return { key: 'cnt', min: 10, max: 300, step: 10, wait: 0.2 };
    default:
      return null;
  }
}

/**
 * Der goldene Schnitt: Strecke teilen, die Zahl φ, Konstruktion, Rechteck und
 * Spirale, Fünfeck, Fibonacci, Blattstellung, Nachmessen und Übungen.
 */
export default defineSimulation({
  id: 'goldener-schnitt',
  layout: { aspect: 1.34, aspectNarrow: 0.62, aspectPhone: 0.61 },
  animated: true,
  animatedIf: (v) => moving(v) !== null,
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'teilen', label: L('Strecke teilen', 'Divide a segment') },
        { value: 'zahl', label: L('Die Zahl φ', 'The number φ') },
        { value: 'bau', label: L('Konstruktion', 'Construction') },
        { value: 'rechteck', label: L('Rechteck und Spirale', 'Rectangle and spiral') },
        { value: 'fuenfeck', label: L('Fünfeck', 'Pentagon') },
        { value: 'fibo', label: L('Fibonacci', 'Fibonacci') },
        { value: 'blatt', label: L('Blattstellung', 'Phyllotaxis') },
        { value: 'messen', label: L('Nachmessen', 'Measuring') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'teilen',
    },
    // Strecke teilen
    num('sl', L('Länge der Strecke AB', 'Length of the segment AB'), 2, 100, 1, 10, is('teilen'), 'cm'),
    num('t', L('Teilpunkt (Anteil von A aus)', 'Division point (share from A)'), 0.05, 0.95, 0.001, 0.7, is('teilen')),
    // Die Zahl φ
    num('hs', L('Schritt der Herleitung', 'Step of the derivation'), 1, MAX_STEP, 1, 1, is('zahl')),
    choice('zb', L('Flächenbild', 'Area picture'), [['quadrat', 'φ² = φ + 1', 'φ² = φ + 1'], ['rest', '1 : φ = φ − 1', '1 : φ = φ − 1']] as const, 'quadrat', is('zahl')),
    // Konstruktion
    choice('kv', L('Teilung', 'Division'), [['innen', 'innere (teilt AB)', 'inner (divides AB)'], ['aussen', 'äußere (verlängert AB)', 'outer (extends AB)']] as const, 'innen', is('bau')),
    num('st', L('Konstruktionsschritt', 'Construction step'), 1, CONSTRUCTION_STEPS, 1, 1, is('bau')),
    num('ab', L('Länge der Strecke AB', 'Length of the segment AB'), 4, 20, 1, 10, is('bau'), 'cm'),
    // Rechteck
    choice('rv', L('Rechteck', 'Rectangle'), [['gold', 'goldenes Rechteck', 'golden rectangle'], ['a4', 'DIN A4', 'A4 paper'], ['v169', '16 : 9', '16 : 9'], ['v43', '4 : 3', '4 : 3'], ['v32', '3 : 2', '3 : 2']] as const, 'gold', is('rechteck')),
    num('de', L('Abgeschnittene Quadrate', 'Squares cut off'), 0, 9, 1, 4, is('rechteck')),
    choice('sp', L('Spirale', 'Spiral'), [['keine', 'keine', 'none'], ['bogen', 'Viertelkreise', 'quarter circles'], ['log', 'logarithmisch', 'logarithmic'], ['beide', 'beide', 'both']] as const, 'bogen', is('rechteck')),
    // Fünfeck
    choice('fm', L('Was wird gezeigt?', 'What is shown?'), [['diagonale', 'Diagonale und Seite', 'diagonal and side'], ['teilung', 'Teilung der Diagonalen', 'division of diagonals'], ['dreieck', 'goldenes Dreieck', 'golden triangle'], ['stern', 'Stern im Stern', 'star in star']] as const, 'diagonale', is('fuenfeck')),
    num('se', L('Seite bzw. Basis', 'Side or base'), 1, 20, 1, 5, is('fuenfeck'), 'cm'),
    num('lv', L('Stufen', 'Levels'), 1, 5, 1, 3, is('fuenfeck', (v) => v.fm === 'dreieck' || v.fm === 'stern')),
    // Fibonacci
    choice('fa', L('Darstellung', 'Representation'), [['quotient', 'Quotienten', 'ratios'], ['kette', 'Kettenbruch', 'continued fraction']] as const, 'quotient', is('fibo')),
    num('nn', L('Anzahl der Zahlen bzw. Bruchstriche', 'Number of terms or fraction bars'), 1, 20, 1, 8, is('fibo')),
    num('a1', L('Erste Zahl', 'First number'), 1, 9, 1, 1, is('fibo', (v) => v.fa === 'quotient')),
    num('a2', L('Zweite Zahl', 'Second number'), 1, 9, 1, 1, is('fibo', (v) => v.fa === 'quotient')),
    // Blattstellung
    num('w', L('Winkel von Kern zu Kern', 'Angle from seed to seed'), 90, 180, 0.1, 137.5, is('blatt'), '°'),
    num('cnt', L('Anzahl der Kerne', 'Number of seeds'), 10, 300, 10, 200, is('blatt')),
    choice('bl', L('Form', 'Form'), [['kerne', 'Kerne einer Blüte', 'seeds of a flower head'], ['blaetter', 'Blätter von oben', 'leaves from above']] as const, 'kerne', is('blatt')),
    { key: 'ar', type: 'boolean', label: L('Eine Spiralenschar einfärben', 'Colour one set of spirals'), default: true, visibleIf: is('blatt') },
    // Nachmessen
    choice(
      'ob',
      L('Gegenstand', 'Object'),
      [
        ['karte', 'Bankkarte', 'bank card'],
        ['a4', 'DIN-A4-Blatt', 'A4 sheet'],
        ['breitbild', 'Fernseher 16 : 9', 'television 16 : 9'],
        ['monitor', 'Bildschirm 16 : 10', 'screen 16 : 10'],
        ['foto', 'Foto 3 : 2', 'photo 3 : 2'],
        ['grundriss', 'Parthenon: Grundriss', 'Parthenon: plan'],
        ['front', 'Parthenon: Front', 'Parthenon: front'],
        ['giebel', 'Parthenon: mit Giebel', 'Parthenon: with pediment'],
        ['pyramide', 'Cheops-Pyramide', 'Great Pyramid'],
        ['nautilus', 'Nautilus-Spirale', 'nautilus spiral'],
        ['eigen', 'Eigene Messung', 'own measurement'],
        ['wahl', 'Schönheitsversuch', 'beauty experiment'],
      ] as const,
      'karte',
      is('messen'),
    ),
    num('l1', L('Erste gemessene Länge', 'First measured length'), 1, 200, 0.1, 24, is('messen', (v) => v.ob === 'eigen'), 'cm'),
    num('l2', L('Zweite gemessene Länge', 'Second measured length'), 1, 200, 0.1, 15, is('messen', (v) => v.ob === 'eigen'), 'cm'),
    num('err', L('Messfehler je Länge', 'Measuring error per length'), 0, 5, 0.5, 1, is('messen', (v) => v.ob !== 'nautilus' && v.ob !== 'wahl'), '%'),
    num('rw', L('Deine Wahl (0 = noch keine)', 'Your choice (0 = none yet)'), 0, 5, 1, 0, is('messen', (v) => v.ob === 'wahl')),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => moving(v) !== null },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => moving(v) !== null },
    { id: 'gold', label: L('Zum goldenen Schnitt springen', 'Jump to the golden section'), visibleIf: is('teilen') },
    { id: 'angle', label: L('Goldenen Winkel einstellen', 'Set the golden angle'), visibleIf: is('blatt') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      teilen: L('Verschiebe den Teilpunkt. Wann ist „großer Teil : kleiner Teil“ genauso groß wie „Ganzes : großer Teil“?', 'Move the division point. When is “larger : smaller” the same as “whole : larger”?'),
      zahl: L('Gehe die sechs Schritte durch: Aus einem Verhältnis wird eine quadratische Gleichung.', 'Go through the six steps: a ratio turns into a quadratic equation.'),
      bau: L('Zeichne mit: Lot, Kreisbogen, Teilpunkt.', 'Draw along: perpendicular, arc, division point.'),
      rechteck: L('Schneide Quadrate ab. Bei welchem Rechteck bleibt immer dieselbe Form übrig?', 'Cut off squares. For which rectangle is the same shape always left?'),
      fuenfeck: L('Vergleiche Diagonale und Seite. Wo taucht φ noch auf?', 'Compare diagonal and side. Where else does φ show up?'),
      fibo: L('Jede Zahl ist die Summe der beiden davor. Beobachte die Quotienten.', 'Each number is the sum of the two before it. Watch the ratios.'),
      blatt: L('Stelle den Winkel um wenige Zehntel Grad um und beobachte das Muster.', 'Change the angle by a few tenths of a degree and watch the pattern.'),
      messen: L('Miss selbst und frage: Wie nahe an φ ist das wirklich?', 'Measure yourself and ask: how close to φ is it really?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.teilen;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasTeilen'));
    surface.autoZoom(780, 582);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);

    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let clockSteps = 0;
    let geometry: DivGeometry | null = null;
    /** Fortschritt der neuesten Konstruktionslinie beim Abspielen. */
    let grow = 1;

    const base = (): Base => ({ fmt: ctx.fmt, say, veiled: ctx.isHidden('res'), lang });
    const divS = (): DivState => ({ len: p.sl, t: p.t });
    const numS = (): NumberState => ({ step: p.hs, picture: p.zb as Picture });
    const bauS = (): BuildState => ({ kind: p.kv as BuildKind, step: p.st, len: p.ab, grow });
    const rectS = (): RectState => ({ ratio: p.rv as RatioId, depth: p.de, spiral: p.sp as SpiralKind });
    const pentaS = (): PentaState => ({ view: p.fm as PentagonView, side: p.se, level: p.lv });
    const fiboS = (): FiboState => ({ view: p.fa as FiboView, n: p.fa === 'quotient' ? Math.max(3, p.nn) : Math.min(12, p.nn), a1: p.a1, a2: p.a2 });
    const leafS = (): LeafState => ({ angle: p.w, count: p.cnt, form: p.bl as Leaf, arms: p.ar });
    const messS = (): MeasureState => ({ object: p.ob as ObjectId, l1: p.l1, l2: p.l2, error: p.err, pick: p.rw });

    function message(): string {
      const b = base();
      switch (mode()) {
        case 'teilen':
          return divMessage(b, divS()).text;
        case 'zahl':
          return numberMessage(b, numS()).text;
        case 'bau':
          return buildMessage(b, bauS()).text;
        case 'rechteck':
          return rectMessage(b, rectS()).text;
        case 'fuenfeck':
          return pentaMessage(b, pentaS()).text;
        case 'fibo':
          return fiboMessage(b, fiboS()).text;
        case 'blatt':
          return leafMessage(b, leafS()).text;
        case 'messen':
          return measureMessage(b, messS()).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'teilen':
          return divResult(b, divS());
        case 'zahl':
          return numberResult(b, numS());
        case 'bau':
          return p.st >= CONSTRUCTION_STEPS ? buildResult(b, bauS()) : null;
        case 'rechteck':
          return rectResult(b, rectS());
        case 'fuenfeck':
          return pentaResult(b, pentaS());
        case 'fibo':
          return fiboResult(b, fiboS());
        case 'blatt':
          return leafResult(b, leafS());
        case 'messen':
          return p.ob === 'wahl' && !p.rw ? null : measureResult(b, messS());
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
    function advance(): boolean {
      const m = moving(p);
      if (!m) return false;
      const value = Math.min(p[m.key] as number, m.max);
      if (value >= m.max - 1e-9) return false;
      ctx.set({ [m.key]: Math.min(m.max, value + m.step) });
      return value + m.step < m.max - 1e-9;
    }
    function rewind(): void {
      const m = moving(p);
      if (m) ctx.set({ [m.key]: m.min });
    }

    function tap(id: string): void {
      const [key, value] = id.split(':') as [string, string];
      if (key === 'rw') ctx.set({ rw: Number(value) });
      else {
        ctx.set({ qa: value });
        verdict = null;
      }
      refresh();
      if (key === 'rw') ctx.announce(message());
    }
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null;
    new TapTarget(surface, { hit: hitAt, onTap: tap });

    // Teilpunkt ziehen
    let dragging = false;
    const shareAt = (px: number): number => {
      const g = geometry!;
      return Math.max(0.05, Math.min(0.95, Math.round(((px - g.x0) / (g.x1 - g.x0)) * 1000) / 1000));
    };
    const handle: Parameters<Surface['addTarget']>[0] = {
      contains: (px, py) => mode() === 'teilen' && !ctx.locked && geometry !== null && Math.abs(py - geometry.y) < 26 && px >= geometry.x0 - 16 && px <= geometry.x1 + 16,
      pointerDown: (q) => {
        dragging = true;
        ctx.clock.pause();
        ctx.set({ t: shareAt(q.px) });
        refresh();
        return true;
      },
      pointerMove: (q) => {
        if (!dragging) return;
        ctx.set({ t: shareAt(q.px) });
        refresh();
      },
      pointerUp: () => {
        dragging = false;
        ctx.announce(message());
      },
      hover: (q) => surface.setCursor(q ? 'ew-resize' : ''),
      wheel: () => false,
    };
    surface.addTarget(handle);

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
      if (m && (p[m.key] as number) >= m.max - 1e-9) rewind();
      grow = 1;
      refresh();
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (source === 'input' && changed.has('ob') && !changed.has('rw')) ctx.set({ rw: 0 });
        if (first || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        if (source !== 'sim' || mode() !== 'bau') grow = 1;
        refresh();
      },
      tick(dt) {
        const m = moving(p);
        if (!m) return;
        const still = prefersReducedMotion();
        if (still) {
          ctx.set({ [m.key]: m.max });
          ctx.clock.pause();
          grow = 1;
          refresh();
          return;
        }
        if (mode() === 'bau' && grow < 1) {
          grow = Math.min(1, grow + dt / 0.9);
          ctx.requestRender();
        }
        clockSteps += dt;
        if (clockSteps < m.wait) return;
        clockSteps = 0;
        if (mode() === 'bau') grow = 0;
        if (!advance() && !(mode() === 'bau' && grow < 1)) ctx.clock.pause();
        refresh();
      },
      resetTime() {
        grow = 1;
        rewind();
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'gold') ctx.set({ t: 0.618 });
        else if (id === 'angle') ctx.set({ w: 137.5 });
        else if (id === 'more') {
          grow = 1;
          advance();
        } else if (id === 'restart') {
          grow = 1;
          rewind();
        }
        refresh();
        if (id !== 'check') ctx.announce(message());
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        geometry = null;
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
        if (m === 'teilen') geometry = drawDivision(v, r, divS());
        else if (m === 'zahl') drawNumber(v, r, numS());
        else if (m === 'bau') drawBuild(v, r, bauS());
        else if (m === 'rechteck') drawRectangle(v, r, rectS());
        else if (m === 'fuenfeck') drawPentagon(v, r, pentaS());
        else if (m === 'fibo') drawFibonacci(v, r, fiboS());
        else if (m === 'blatt') drawLeaves(v, r, leafS());
        else if (m === 'messen') drawMeasure(v, r, messS());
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
