import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill, formatBits, type SymbolStyle } from '../../../sim-core/info';
import { carrySym, carryWord, inside, sumSym, type View } from './common';
import {
  bit,
  clampOperand,
  clampTime,
  depthOf,
  fullAdd,
  gateCount,
  halfAdd,
  netlist,
  operands,
  orAdd,
  ripple,
  settleTime,
  simulate,
  snapshot,
  widthOf,
  type AdderSpec,
  type FirstStage,
  type Operands,
  type Timeline,
} from './model';
import { PRESETS } from './presets';
import { drawAdderView } from './scene-adder';
import { drawFullView, fullEquation } from './scene-full';
import { drawHalfView, halfEquation } from './scene-half';
import { drawQuiz } from './scene-quiz';
import { drawTimeView } from './scene-time';
import { STRINGS } from './strings';
import { checkTask, makeTask, type AdderTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'halb' | 'voll' | 'werk' | 'zeit' | 'ueben';

/** Sekunden je Zeiteinheit beim Abspielen. */
export const STEP_TIME = 0.9;

const chained = (v: Record<string, unknown>) => v.mode === 'werk' || v.mode === 'zeit';

/**
 * Halb- und Volladdierer: vom Halbaddierer über den Volladdierer zum
 * Ripple-Carry-Addierwerk mit sichtbarer Laufzeit des Übertrags.
 */
export default defineSimulation({
  id: 'addierer',
  animated: true,
  animatedIf: (v) => chained(v),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'halb', label: L('Halbaddierer', 'Half adder') },
        { value: 'voll', label: L('Volladdierer', 'Full adder') },
        { value: 'werk', label: L('Addierwerk', 'Adder') },
        { value: 'zeit', label: L('Laufzeit', 'Delay') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'halb',
    },
    { key: 'a', type: 'boolean', label: L('Schalter A', 'Switch A'), default: true, visibleIf: (v) => v.mode === 'halb' || v.mode === 'voll' },
    { key: 'b', type: 'boolean', label: L('Schalter B', 'Switch B'), default: true, visibleIf: (v) => v.mode === 'halb' || v.mode === 'voll' },
    {
      key: 'n',
      type: 'choice',
      label: L('Breite', 'Width'),
      options: [
        { value: '4', label: L('4 Bit', '4 bit') },
        { value: '8', label: L('8 Bit', '8 bit') },
      ],
      default: '4',
      visibleIf: chained,
    },
    { key: 'x', type: 'number', label: L('Zahl A', 'Number A'), min: 0, max: 255, step: 1, default: 5, visibleIf: chained },
    { key: 'y', type: 'number', label: L('Zahl B', 'Number B'), min: 0, max: 255, step: 1, default: 3, visibleIf: chained },
    {
      key: 'h0',
      type: 'choice',
      label: L('Stelle 0', 'Position 0'),
      options: [
        { value: 'voll', label: L('Volladdierer', 'full adder') },
        { value: 'halb', label: L('Halbaddierer', 'half adder') },
      ],
      default: 'voll',
      help: L('Stelle 0 hat keinen Übertrag von rechts. Ein Halbaddierer genügt; ein Volladdierer mit Übertrag 0 liefert dasselbe.', 'Position 0 has no carry from the right. A half adder is enough; a full adder with carry 0 gives the same.'),
      visibleIf: chained,
    },
    { key: 'c', type: 'boolean', label: L('Übertrag am Eingang', 'Carry at the input'), default: false, visibleIf: (v) => v.mode === 'voll' || (chained(v) && v.h0 === 'voll') },
    {
      key: 'sg',
      type: 'choice',
      label: L('Summe mit', 'Sum with'),
      options: [
        { value: 'xor', label: L('XOR', 'XOR') },
        { value: 'or', label: L('ODER (Versuch)', 'OR (attempt)') },
      ],
      default: 'xor',
      visibleIf: (v) => v.mode === 'halb',
    },
    {
      key: 'fv',
      type: 'choice',
      label: L('Darstellung', 'Picture'),
      options: [
        { value: 'gatter', label: L('Gatter', 'gates') },
        { value: 'baustein', label: L('Bausteine', 'blocks') },
      ],
      default: 'gatter',
      visibleIf: (v) => v.mode === 'voll',
    },
    { key: 't', type: 'number', label: L('Zeit (Gatterlaufzeiten)', 'Time (gate delays)'), min: 0, max: 40, step: 1, default: 40, visibleIf: chained },
    {
      key: 'sy',
      type: 'choice',
      label: L('Schaltzeichen', 'Symbols'),
      options: [
        { value: 'iec', label: L('Rechtecke (IEC)', 'Rectangles (IEC)') },
        { value: 'us', label: L('amerikanisch', 'American') },
      ],
      default: 'iec',
      visibleIf: (v) => v.mode === 'halb' || v.mode === 'voll' || v.mode === 'ueben',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 6, placeholder: L('Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'run', label: L('Übertrag laufen lassen', 'Let the carry ripple'), primary: true, visibleIf: chained },
    { id: 'step', label: L('Ein Zeitschritt', 'One time step'), visibleIf: chained },
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: chained },
    { id: 'end', label: L('Zum Ende', 'To the end'), visibleIf: chained },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'halb'
      ? L('Schalter A und B antippen. Die Lampen zeigen Übertrag und Summe.', 'Tap switches A and B. The lamps show carry and sum.')
      : v.mode === 'voll'
        ? L('Drei Schalter antippen. Zeile der Tafel antippen stellt sie auf einmal.', 'Tap the three switches. Tapping a table row sets all at once.')
        : v.mode === 'ueben'
          ? L('Aufgabe lesen, Antwort antippen oder Zahl eingeben, dann „Prüfen“.', 'Read the task, tap an answer or enter the number, then “Check”.')
          : L('Bits antippen ändert die Zahlen. „Übertrag laufen lassen“ zeigt Schritt für Schritt, wann welche Stelle stimmt.', 'Tap bits to change the numbers. “Let the carry ripple” shows step by step when each position is correct.'),
  readouts: [
    { key: 'calc', label: L('Rechnung', 'Calculation'), spoiler: true },
    { key: 'time', label: L('Laufzeit', 'Delay'), spoiler: true },
    { key: 'gates', label: L('Gatter', 'Gates') },
    { key: 'score', label: L('Stand', 'Status') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const style = () => (p.sy === 'us' ? 'us' : 'iec') as SymbolStyle;
    const spec = (): AdderSpec => ({ n: widthOf(p.n), first: (p.h0 === 'halb' ? 'halb' : 'voll') as FirstStage });
    const ops = (): Operands => operands(spec(), p.x, p.y, p.c);

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let cache: { key: string; tl: Timeline } | null = null;
    let playing = false;
    let acc = 0;
    /** Verdeckt weitergehen wollen: Die Ansicht sagt, warum nichts passiert. */
    let blocked = false;

    let task: AdderTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    function timeline(): Timeline {
      const s = spec();
      const o = ops();
      const key = `${s.n}${s.first}|${o.x}|${o.y}|${o.cin}`;
      if (cache?.key !== key) cache = { key, tl: simulate(netlist(s), o) };
      return cache.tl;
    }
    /** Zeit im gültigen Bereich (der Startwert steht für „am Ende“). */
    const now = () => clampTime(timeline(), p.t);
    function setTime(t: number): void {
      ctx.set({ t: Math.max(0, t) });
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

    /* ---------------- Tippen ---------------- */
    function toggleBit(key: 'x' | 'y', i: number): void {
      const v = clampOperand(p[key], spec().n) ^ (1 << i);
      stop();
      ctx.set(key === 'x' ? { x: v, t: 40 } : { y: v, t: 40 });
    }
    function setRow(k: number): void {
      if (mode() === 'halb') ctx.set({ a: k >= 2, b: k % 2 === 1 });
      else ctx.set({ a: k >= 4, b: (k >> 1) % 2 === 1, c: k % 2 === 1 });
    }
    function tap(id: string): void {
      if (/^t\d+$/.test(id) && lock()) return;
      blocked = false;
      if (id === 'sw0') ctx.set({ a: !p.a });
      else if (id === 'sw1') ctx.set({ b: !p.b });
      else if (id === 'sw2') ctx.set({ c: !p.c });
      else if (id === 'cin') {
        stop();
        ctx.set({ c: !p.c, t: 40 });
      } else if (id === 'sg-xor' || id === 'sg-or') ctx.set({ sg: id === 'sg-or' ? 'or' : 'xor' });
      else if (id === 'fv-gatter' || id === 'fv-baustein') ctx.set({ fv: id === 'fv-baustein' ? 'baustein' : 'gatter' });
      else if (id.startsWith('row')) setRow(Number(id.slice(3)));
      else if (id.startsWith('xa')) toggleBit('x', Number(id.slice(2)));
      else if (id.startsWith('yb')) toggleBit('y', Number(id.slice(2)));
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id.startsWith('t')) {
        stop();
        ctx.set({ t: Number(id.slice(1)) });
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
    function stepSentence(): string {
      const tl = timeline();
      const t = now();
      const snap = snapshot(tl, t);
      const ripples = snap.carries.flatMap((c, i) => (c ? [carrySym(ctx.lang, i)] : []));
      const done = snap.done ? tr('shownDone', { b: formatBits(snap.sum, spec().n), v: snap.sum + (snap.carries[spec().n]! << spec().n) }) : tr('shownNow', { b: formatBits(snap.sum, spec().n), v: snap.sum });
      return `${tr('timeOf', { t, end: tl.end })}. ${ripples.length ? `${ripples.join(', ')} = 1. ` : ''}${done}`;
    }
    function updateReadouts(): void {
      const m = mode();
      const a = bit(p.a);
      const b = bit(p.b);
      const c = bit(p.c);
      if (m === 'halb') {
        const res = p.sg === 'or' ? orAdd(a, b) : halfAdd(a, b);
        ctx.readout('calc', `${halfEquation(a, b, p.sg === 'or')} (${carryWord(ctx.lang)} = ${res.c}, ${sumSym(ctx.lang)} = ${res.s})`);
        ctx.readout('time', null);
        ctx.readout('gates', '2');
        ctx.readout('score', null);
      } else if (m === 'voll') {
        const res = fullAdd(a, b, c);
        ctx.readout('calc', `${fullEquation(a, b, c)} (${carrySym(ctx.lang, 'out')} = ${res.c}, ${sumSym(ctx.lang)} = ${res.s})`);
        ctx.readout('time', null);
        ctx.readout('gates', '5');
        ctx.readout('score', null);
      } else if (m === 'ueben') {
        ctx.readout('calc', null);
        ctx.readout('time', null);
        ctx.readout('gates', null);
        ctx.readout('score', tr('rdTask', { k: score.right, n: score.total, s: score.streak }));
      } else {
        const s = spec();
        const o = ops();
        const res = ripple(s, o);
        const tl = timeline();
        const bits = formatBits(res.total, res.overflow ? s.n + 1 : s.n);
        ctx.readout('calc', `${o.x} + ${o.y}${o.cin ? ' + 1' : ''} = ${res.total} = ${bits}₂${res.overflow ? ` (${tr('overShort')}, ${carrySym(ctx.lang, s.n)} = 1)` : ''}`);
        ctx.readout('time', `${settleTime(tl)} / ${depthOf(s).max}`);
        ctx.readout('gates', String(gateCount(s)));
        ctx.readout('score', null);
      }
    }
    function canvasLabel(): void {
      const k = { halb: 'canvasHalf', voll: 'canvasFull', werk: 'canvasAdder', zeit: 'canvasTime', ueben: 'canvasQuiz' }[mode()];
      let label = ctx.t(k);
      // Text zum Bild für Bildschirmleser
      if (!ctx.hidden) {
        if (mode() === 'halb') label += `: ${halfEquation(bit(p.a), bit(p.b), p.sg === 'or')}`;
        else if (mode() === 'voll') label += `: ${fullEquation(bit(p.a), bit(p.b), bit(p.c))}`;
        else if (mode() === 'werk' || mode() === 'zeit') label += `. ${stepSentence()}`;
      }
      surface.canvas.setAttribute('aria-label', label);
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
          // Schmalere Breite: zu große Zahlen begrenzen
          if (changed.has('n')) ctx.set({ x: clampOperand(p.x, spec().n), y: clampOperand(p.y, spec().n) });
          // Neue Rechnung: Ergebnis zeigen, nicht mitten im Ablauf stehen bleiben
          if (['n', 'x', 'y', 'c', 'h0'].some((k) => changed.has(k)) && !changed.has('t')) ctx.set({ t: 40 });
        }
        if (fresh || ['mode', 'n', 'x', 'y', 'c', 'h0'].some((k) => changed.has(k))) stop();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (['run', 'step', 'back', 'end'].includes(id) && lock()) return;
        blocked = false;
        if (id === 'run') {
          playing = true;
          acc = 0;
          ctx.set({ t: 0 });
          ctx.clock.play();
        } else if (id === 'step') {
          stop();
          setTime(now() >= timeline().end ? 0 : now() + 1);
          ctx.announce(stepSentence());
          return;
        } else if (id === 'back') {
          stop();
          setTime(now() - 1);
          ctx.announce(stepSentence());
          return;
        } else if (id === 'end') {
          stop();
          setTime(timeline().end);
          return;
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!chained(p)) {
          stop();
          return;
        }
        if (lock()) return;
        if (!playing) {
          // Abspiel-Knopf der Seite: am Ende wieder von vorn
          playing = true;
          acc = 0;
          if (now() >= timeline().end) setTime(0);
          return;
        }
        acc += Math.min(dt, 0.2);
        if (acc < STEP_TIME) return;
        acc -= STEP_TIME;
        const t = now() + 1;
        setTime(t);
        ctx.announce(stepSentence());
        if (t >= timeline().end) stop();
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
        if (m === 'halb') drawHalfView(v, r, { a: bit(p.a), b: bit(p.b), useOr: p.sg === 'or' });
        else if (m === 'voll') drawFullView(v, r, { a: bit(p.a), b: bit(p.b), cin: bit(p.c), blocks: p.fv === 'baustein' });
        else if (m === 'werk') drawAdderView(v, r, { tl: timeline(), op: ops(), t: now() });
        else if (m === 'zeit') drawTimeView(v, r, { tl: timeline(), t: now() });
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

