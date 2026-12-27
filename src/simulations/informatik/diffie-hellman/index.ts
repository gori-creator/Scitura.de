import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { View } from './common';
import { ATTACK_SIZES, attack, exchange, middle, normalize, order, PAINTS, paintOf, PRIMES, readPrime, secret, type AttackSize, type PaintId } from './model';
import { PRESETS } from './presets';
import { attackLength, attackMessage, drawAttack, type AttackState } from './scene-attack';
import { calcMessage, CALC_STEPS, drawCalc, SIDES, type CalcState, type Side } from './scene-calc';
import { clockMessage, drawClock, type ClockState, clockLength } from './scene-clock';
import { drawMitm, mitmMessage, MITM_STEPS, type MitmState } from './scene-mitm';
import { drawPaint, paintMessage, PAINT_STEPS, type PaintState } from './scene-paint';
import { drawQuiz } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type DhTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'farben' | 'rechnen' | 'kreis' | 'angriff' | 'mitm' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen: Abläufe brauchen Lesezeit, Sprünge nicht. */
const SPEED: Record<Exclude<Mode, 'ueben'>, number> = { farben: 3.5, rechnen: 3.5, kreis: 0.9, angriff: 0.8, mitm: 4 };
const hasSteps = (v: Values) => v.mode !== 'ueben';
const paintOptions = PAINTS.map((x) => ({ value: x.id, label: L(x.name.de, x.name.en) }));

/**
 * Schlüsseltausch nach Diffie-Hellman: Farbmischbild, Rechnung modulo p, Uhr
 * mit den Potenzen von g, Angriff durch Ausprobieren, Mann in der Mitte und
 * Aufgaben. Lernmodell mit kleinen Zahlen.
 */
export default defineSimulation({
  id: 'diffie-hellman',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.54 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'farben', label: L('Farben mischen', 'Mixing paint') },
        { value: 'rechnen', label: L('Rechnung modulo', 'Calculation modulo') },
        { value: 'kreis', label: L('Uhr: Potenzen von g', 'Clock: powers of g') },
        { value: 'angriff', label: L('Angriff durch Ausprobieren', 'Attack by trying') },
        { value: 'mitm', label: L('Mann in der Mitte', 'Man in the middle') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'farben',
    },
    { key: 'fc', type: 'choice', label: L('Gemeinsame Farbe', 'Common colour'), options: paintOptions, default: 'orange', visibleIf: (v) => v.mode === 'farben' },
    { key: 'fa', type: 'choice', label: L('Alices Geheimfarbe', 'Alice’s secret colour'), options: paintOptions, default: 'pink', visibleIf: (v) => v.mode === 'farben' },
    { key: 'fb', type: 'choice', label: L('Bobs Geheimfarbe', 'Bob’s secret colour'), options: paintOptions, default: 'blau', visibleIf: (v) => v.mode === 'farben' },
    {
      key: 'p',
      type: 'choice',
      label: L('Primzahl p', 'Prime p'),
      options: PRIMES.map((p) => ({ value: String(p), label: L(String(p), String(p)) })),
      default: '23',
      visibleIf: (v) => v.mode === 'rechnen' || v.mode === 'kreis' || v.mode === 'mitm' || (v.mode === 'angriff' && v.ap === 'eigen'),
    },
    {
      key: 'g',
      type: 'number',
      label: L('Grundzahl g', 'Base g'),
      min: 2,
      max: 96,
      step: 1,
      default: 5,
      help: L('g muss größer als 1 und kleiner als p sein.', 'g has to be greater than 1 and less than p.'),
      visibleIf: (v) => v.mode === 'rechnen' || v.mode === 'kreis' || v.mode === 'mitm' || (v.mode === 'angriff' && v.ap === 'eigen'),
    },
    { key: 'a', type: 'number', label: L('Alices Geheimzahl a', 'Alice’s secret a'), min: 1, max: 95, step: 1, default: 6, spoiler: true, visibleIf: (v) => v.mode === 'rechnen' || v.mode === 'mitm' || (v.mode === 'angriff' && v.ap === 'eigen') },
    { key: 'b', type: 'number', label: L('Bobs Geheimzahl b', 'Bob’s secret b'), min: 1, max: 95, step: 1, default: 15, visibleIf: (v) => v.mode === 'rechnen' || v.mode === 'mitm' || (v.mode === 'angriff' && v.ap === 'eigen') },
    {
      key: 'ap',
      type: 'choice',
      label: L('Größe für Eve', 'Size for Eve'),
      options: [{ value: 'eigen', label: L('eigene Zahlen', 'own numbers') }, ...ATTACK_SIZES.map((s) => ({ value: s, label: L(`p = ${s}`, `p = ${s}`) }))],
      default: 'eigen',
      visibleIf: (v) => v.mode === 'angriff',
    },
    {
      key: 'ck',
      type: 'choice',
      label: L('Echtheit prüfen?', 'Check authenticity?'),
      options: [
        { value: 'ohne', label: L('nein', 'no') },
        { value: 'mit', label: L('ja, am Telefon vergleichen', 'yes, compare by phone') },
      ],
      default: 'ohne',
      visibleIf: (v) => v.mode === 'mitm',
    },
    { key: 'c', type: 'number', label: L('Mallorys Zahl c', 'Mallory’s number c'), min: 1, max: 95, step: 1, default: 13, visibleIf: (v) => v.mode === 'mitm' },
    { key: 'd', type: 'number', label: L('Mallorys Zahl d', 'Mallory’s number d'), min: 1, max: 95, step: 1, default: 3, visibleIf: (v) => v.mode === 'mitm' },
    { key: 'pn', type: 'text', label: L('Nebenrechnung', 'Side calculation'), default: 'A', maxLength: 2, control: false },
    { key: 'y', type: 'text', label: L('Angetippte Zahl', 'Tapped number'), default: '0', maxLength: 3, control: false },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 3, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'farben'
      ? L('Mit „Nächster Schritt“ mischen. Farben unten wählen: Das Ergebnis passt immer zusammen.', 'Mix with “Next step”. Pick the colours below: the result always matches.')
      : v.mode === 'rechnen'
        ? L('Zahlen ändern und Schritt für Schritt rechnen. Nebenrechnung antippen.', 'Change the numbers and calculate step by step. Tap the side calculation.')
        : v.mode === 'kreis'
          ? L('g ändern und zählen, wie viele Zahlen erreicht werden. Zahl antippen: Bei welchem x kommt sie?', 'Change g and count how many numbers are reached. Tap a number: at which x does it appear?')
          : v.mode === 'angriff'
            ? L('Schrittweise probieren. Zeile der Primzahl antippen und die Versuche vergleichen.', 'Try step by step. Tap the row of a prime and compare the number of tries.')
            : v.mode === 'mitm'
              ? L('Erst ohne Prüfung ansehen, dann die Zahlen am Telefon vergleichen lassen.', 'Watch it without checking first, then let them compare the numbers by phone.')
              : L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 500);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang: ctx.lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;

    let task: DhTask = makeTask(1);
    let qVerdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const setup = () => normalize({ p: p.p, g: p.g, a: p.a, b: p.b });
    const size = (): AttackSize => (ATTACK_SIZES as readonly string[]).includes(String(p.ap)) ? (p.ap as AttackSize) : 'eigen';
    const side = (): Side => SIDES.find((x) => x === p.pn) ?? 'A';
    const length = (): number => {
      const m = mode();
      if (m === 'farben') return PAINT_STEPS;
      if (m === 'rechnen') return CALC_STEPS;
      if (m === 'mitm') return MITM_STEPS;
      if (m === 'kreis') return clockLength(setup().p, setup().g, veiled());
      if (m === 'angriff') return attackLength(attack(size(), setup()), veiled());
      return 1;
    };
    /** Aktueller Schritt, auf die Länge der Ansicht begrenzt. */
    const step = (): number => {
      const k = /^\d{1,3}$/.test(String(p.st)) ? Number(p.st) : 1;
      return Math.max(1, Math.min(length(), k));
    };

    const paintState = (): PaintState => ({ step: step(), common: paintOf(p.fc, 'orange').id as PaintId, alice: paintOf(p.fa, 'pink').id as PaintId, bob: paintOf(p.fb, 'blau').id as PaintId, hidden: veiled() });
    const calcState = (): CalcState => ({ ...setup(), step: step(), side: side(), hidden: veiled() });
    const clockState = (): ClockState => {
      const s = setup();
      const y = /^\d{1,3}$/.test(String(p.y)) && Number(p.y) < s.p ? Number(p.y) : 0;
      return { p: s.p, g: s.g, step: step(), pick: y, hidden: veiled() };
    };
    const attackState = (): AttackState => ({ size: size(), own: setup(), step: step(), hidden: veiled() });
    const mitmState = (): MitmState => {
      const s = setup();
      return { m: middle(s, secret(p.c, s.p), secret(p.d, s.p)), step: step(), check: p.ck === 'mit', hidden: veiled() };
    };

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      const m = mode();
      if (m === 'farben') return paintMessage(tv, paintState()).text;
      if (m === 'rechnen') return calcMessage(tv, calcState()).text;
      if (m === 'kreis') return clockMessage(tv, clockState()).text;
      if (m === 'angriff') return attackMessage(tv, attackState()).text;
      if (m === 'mitm') return mitmMessage(tv, mitmState()).text;
      return tr('qScore', { k: score.right, n: score.total, s: score.streak });
    }

    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (next !== step() || Number(p.st) !== next) ctx.set({ st: String(next) });
      if (p.y !== '0') ctx.set({ y: '0' });
      ctx.announce(`${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const tail = id.slice(id.indexOf('-') + 1);
      if (id.startsWith('side-')) ctx.set({ pn: tail });
      else if (id.startsWith('rest-')) ctx.set({ y: p.y === tail ? '0' : tail });
      else if (id.startsWith('size-')) ctx.set({ ap: tail as AttackSize, st: '1' });
      else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        refresh();
        return;
      }
      ctx.announce(message());
      refresh();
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

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid') ctx.announce(tr('qInvalid'));
      if (res === 'invalid' || solved) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    function result(): string | null {
      const m = mode();
      if (veiled()) return '?';
      if (m === 'farben') return step() >= 5 ? '1 G + 1 A + 1 B' : null;
      if (m === 'rechnen') {
        const e = exchange(setup());
        return step() >= 5 ? `K = ${e.KA}` : null;
      }
      if (m === 'kreis') {
        const s = setup();
        return step() >= order(s.g, s.p) ? tr('orderIs', { g: s.g, p: s.p, o: order(s.g, s.p) }) : null;
      }
      if (m === 'angriff') {
        const a = attack(size(), setup());
        return step() >= attackLength(a) ? `x = ${a.x}, K = ${a.K}` : null;
      }
      if (m === 'mitm') {
        const s = mitmState();
        return step() >= 5 ? `${tr('kWith', { p: 'Alice', k: s.m.alice })}, ${tr('kWith', { p: 'Bob', k: s.m.bob })}` : null;
      }
      return null;
    }
    function updateReadouts(): void {
      ctx.readout('info', message());
      ctx.readout('res', mode() === 'ueben' ? null : result());
    }
    function refresh(): void {
      const keys: Record<Mode, string> = { farben: 'canvasPaint', rechnen: 'canvasCalc', kreis: 'canvasClock', angriff: 'canvasAttack', mitm: 'canvasMitm', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(keys[mode()]));
      updateReadouts();
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        if (source === 'input') {
          // Andere Ansicht oder andere Zahlen: Der Ablauf beginnt von vorn
          if (any('mode', 'p', 'g', 'a', 'b', 'ap', 'ck', 'c', 'd', 'fc', 'fa', 'fb')) ctx.set({ st: '1', y: '0' });
          if (any('p', 'g', 'a', 'b', 'c', 'd')) {
            const prime = readPrime(p.p);
            const fit: Record<string, number> = {};
            if (Number(p.g) > prime - 1) fit.g = prime - 1;
            for (const k of ['a', 'b', 'c', 'd'] as const) if (Number(p[k]) > prime - 2) fit[k] = prime - 2;
            if (Object.keys(fit).length) ctx.set(fit);
          }
        }
        if (fresh || any('mode', 'p', 'g', 'a', 'b', 'ap', 'ck', 'c', 'd')) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m === 'ueben') {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= SPEED[m]) {
          if (step() >= length()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(step() + 1);
          }
        }
        refresh();
      },
      resetTime() {
        clockT = null;
        if (hasSteps(p)) goTo(1);
        refresh();
      },
      hiddenChange(hidden) {
        // Aufgedeckt: das Ende zeigen, sonst fehlt das Ergebnis noch
        if (!hidden && hasSteps(p)) ctx.set({ st: String(length()) });
        refresh();
      },
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'farben') drawPaint(v, r, paintState());
        else if (m === 'rechnen') drawCalc(v, r, calcState());
        else if (m === 'kreis') drawClock(v, r, clockState());
        else if (m === 'angriff') drawAttack(v, r, attackState());
        else if (m === 'mitm') drawMitm(v, r, mitmState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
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
