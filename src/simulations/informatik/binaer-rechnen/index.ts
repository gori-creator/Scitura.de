import { defineSimulation, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { inside, num, paren, bits as bitString, type View } from './common';
import { addColumns, bitLength, clampInt, clampValue, clampWidth, flags, mask, multiply, negate, patternOf, readSigned, shiftLeft, shiftRight, subtract } from './model';
import { PRESETS } from './presets';
import { columnSentence, drawAddView, judge } from './scene-add';
import { drawOverView } from './scene-over';
import { drawQuiz } from './scene-quiz';
import { drawShiftScene, type ShiftMode } from './scene-shift';
import { drawTcView, type TcMode } from './scene-tc';
import { STRINGS } from './strings';
import { checkTask, makeTask, type BinTask } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'add' | 'over' | 'tc' | 'shift' | 'ueben';
type Values = Record<string, unknown>;

/** Sekunden je Schritt beim Abspielen. */
export const STEP_TIME = 1.1;
/** Dauer der Schiebe- und Zählbewegung in Sekunden. */
export const MOVE_TIME = 2.2;

const is = (...modes: Mode[]) => (v: Values) => modes.includes(v.mode as Mode);
const stepped = (v: Values) => v.mode === 'add' || v.mode === 'tc' || (v.mode === 'shift' && v.sv === 'mal');
const moving = (v: Values) => v.mode === 'over' || (v.mode === 'shift' && v.sv !== 'mal');
const playable = (v: Values) => moving(v) || (stepped(v) && !(v.mode === 'tc' && v.tv === 'wert'));

/**
 * Rechnen mit Binärzahlen: schriftlich addieren, Überlauf bei fester
 * Bitbreite, Zweierkomplement, Schieben und Multiplizieren.
 */
export default defineSimulation({
  id: 'binaer-rechnen',
  animated: true,
  animatedIf: (v) => playable(v),
  layout: { aspect: 1.45, aspectNarrow: 0.6, aspectPhone: 0.5 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'add', label: L('Addieren', 'Addition') },
        { value: 'over', label: L('Überlauf', 'Overflow') },
        { value: 'tc', label: L('Zweierkomplement', 'Two’s complement') },
        { value: 'shift', label: L('Schieben und Multiplizieren', 'Shifting and multiplying') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'add',
    },
    /* Addieren */
    {
      key: 'wd',
      type: 'choice',
      label: L('Breite', 'Width'),
      options: [
        { value: '4', label: L('4 Bit', '4 bit') },
        { value: '8', label: L('8 Bit', '8 bit') },
      ],
      default: '4',
      visibleIf: is('add'),
    },
    { key: 'x', type: 'number', label: L('Zahl A', 'Number A'), min: 0, max: 255, step: 1, default: 11, visibleIf: is('add') },
    { key: 'y', type: 'number', label: L('Zahl B', 'Number B'), min: 0, max: 255, step: 1, default: 6, visibleIf: is('add') },
    { key: 'st', type: 'number', label: L('Gerechnete Spalten', 'Columns done'), min: 0, max: 16, step: 1, default: 16, spoiler: true, visibleIf: is('add') },
    { key: 'tr', type: 'boolean', label: L('Selbst rechnen', 'Do it yourself'), default: false, visibleIf: is('add') },
    {
      key: 'dz',
      type: 'choice',
      label: L('Ziffer', 'Digit'),
      options: [
        { value: '', label: L('?', '?') },
        { value: '0', label: L('0', '0') },
        { value: '1', label: L('1', '1') },
        { value: '2', label: L('2', '2') },
      ],
      default: '',
      visibleIf: (v) => v.mode === 'add' && v.tr === true,
    },
    {
      key: 'cz',
      type: 'choice',
      label: L('Übertrag', 'Carry'),
      options: [
        { value: '', label: L('?', '?') },
        { value: '0', label: L('0', '0') },
        { value: '1', label: L('1', '1') },
      ],
      default: '',
      visibleIf: (v) => v.mode === 'add' && v.tr === true,
    },
    /* Bitbreite für Überlauf, Zweierkomplement, Schieben */
    { key: 'n', type: 'number', label: L('Bitbreite n', 'Bit width n'), min: 4, max: 16, step: 1, default: 8, visibleIf: (v) => v.mode === 'over' || v.mode === 'tc' || (v.mode === 'shift' && v.sv !== 'mal') },
    /* Überlauf */
    { key: 'sg', type: 'boolean', label: L('Mit Vorzeichen (Zweierkomplement)', 'Signed (two’s complement)'), default: true, visibleIf: is('over') },
    { key: 'p', type: 'number', label: L('Zahl A', 'Number A'), min: -32768, max: 65535, step: 1, default: 100, visibleIf: is('over') },
    { key: 'q', type: 'number', label: L('Zahl B', 'Number B'), min: -32768, max: 65535, step: 1, default: 50, visibleIf: is('over') },
    /* Zweierkomplement */
    {
      key: 'tv',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'neg', label: L('Gegenzahl', 'Negation') },
        { value: 'sub', label: L('Subtrahieren', 'Subtraction') },
        { value: 'wert', label: L('Bitmuster lesen', 'Reading patterns') },
      ],
      default: 'neg',
      visibleIf: is('tc'),
    },
    { key: 'v', type: 'number', label: L('Zahl x', 'Number x'), min: -32768, max: 32767, step: 1, default: 5, visibleIf: (v) => v.mode === 'tc' && v.tv === 'neg' },
    { key: 'a', type: 'number', label: L('Zahl a', 'Number a'), min: -32768, max: 32767, step: 1, default: 13, visibleIf: (v) => v.mode === 'tc' && v.tv === 'sub' },
    { key: 'b', type: 'number', label: L('Zahl b', 'Number b'), min: -32768, max: 32767, step: 1, default: 20, visibleIf: (v) => v.mode === 'tc' && v.tv === 'sub' },
    { key: 'bp', type: 'number', label: L('Bitmuster als Zahl ohne Vorzeichen', 'Bit pattern as unsigned number'), min: 0, max: 65535, step: 1, default: 133, visibleIf: (v) => v.mode === 'tc' && v.tv === 'wert' },
    { key: 'ts', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 3, step: 1, default: 3, spoiler: true, visibleIf: (v) => v.mode === 'tc' && v.tv !== 'wert' },
    /* Schieben und Multiplizieren */
    {
      key: 'sv',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'links', label: L('Links schieben', 'Shift left') },
        { value: 'rechts', label: L('Rechts schieben', 'Shift right') },
        { value: 'mal', label: L('Multiplizieren', 'Multiplication') },
      ],
      default: 'links',
      visibleIf: is('shift'),
    },
    { key: 'z', type: 'number', label: L('Bitmuster als Zahl ohne Vorzeichen', 'Bit pattern as unsigned number'), min: 0, max: 65535, step: 1, default: 13, visibleIf: (v) => v.mode === 'shift' && v.sv !== 'mal' },
    { key: 'k', type: 'number', label: L('Um k Stellen', 'By k places'), min: 0, max: 16, step: 1, default: 1, visibleIf: (v) => v.mode === 'shift' && v.sv !== 'mal' },
    { key: 'ar', type: 'boolean', label: L('Arithmetisch (Vorzeichen bleibt)', 'Arithmetic (sign is kept)'), default: true, visibleIf: (v) => v.mode === 'shift' && v.sv === 'rechts' },
    { key: 'mx', type: 'number', label: L('Faktor A', 'Factor A'), min: 0, max: 63, step: 1, default: 11, visibleIf: (v) => v.mode === 'shift' && v.sv === 'mal' },
    { key: 'my', type: 'number', label: L('Faktor B', 'Factor B'), min: 0, max: 63, step: 1, default: 5, visibleIf: (v) => v.mode === 'shift' && v.sv === 'mal' },
    { key: 'ms', type: 'number', label: L('Gerechnete Zeilen', 'Rows done'), min: 0, max: 6, step: 1, default: 6, spoiler: true, visibleIf: (v) => v.mode === 'shift' && v.sv === 'mal' },
    /* Üben */
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 24, placeholder: L('Zahl oder Bitfolge', 'number or bits'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'run', label: L('Schritt für Schritt', 'Step by step'), primary: true, visibleIf: (v) => playable(v) },
    { id: 'step', label: L('Ein Schritt', 'One step'), visibleIf: (v) => stepped(v) && playable(v) },
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: (v) => stepped(v) && playable(v) },
    { id: 'end', label: L('Zum Ende', 'To the end'), visibleIf: (v) => stepped(v) && playable(v) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) =>
    v.mode === 'add'
      ? v.tr
        ? L('Wähle für die markierte Spalte Ziffer und Übertrag. Die Spalten gehen von rechts nach links.', 'Choose digit and carry for the marked column. Columns go from right to left.')
        : L('Bits antippen ändert die Zahlen. „Schritt für Schritt“ rechnet Spalte um Spalte von rechts.', 'Tap bits to change the numbers. “Step by step” computes column by column from the right.')
      : v.mode === 'over'
        ? L('Bitbreite, Zahlen und Lesart einstellen. Ein Feld der Tafel antippen lädt ein Beispiel.', 'Set width, numbers and reading. Tapping a table field loads an example.')
        : v.mode === 'tc'
          ? L('Reiter wählen. Bei „Bitmuster lesen“ Bits antippen.', 'Choose a tab. In “Reading patterns” tap the bits.')
          : v.mode === 'shift'
            ? L('Reiter wählen. Bits antippen ändert das Muster, k ist der Schiebeweg.', 'Choose a tab. Tap bits to change the pattern, k is the distance.')
            : L('Aufgabe lesen, Antwort antippen oder eingeben, dann „Prüfen“.', 'Read the task, tap or enter the answer, then “Check”.'),
  readouts: [
    { key: 'calc', label: L('Rechnung', 'Calculation'), spoiler: true },
    { key: 'flags', label: L('Carry und Overflow', 'Carry and overflow'), spoiler: true },
    { key: 'score', label: L('Stand', 'Status') },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 524);
    const p = ctx.params;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let playing = false;
    let acc = 0;
    /** Verdeckt weitergehen wollen: Die Ansicht sagt, warum nichts passiert. */
    let blocked = false;
    let progress = 1;

    let task: BinTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const width = () => clampWidth(p.n);
    const addWidth = () => (p.wd === '8' ? 8 : 4);
    const addX = () => clampInt(p.x, 0, 2 ** addWidth() - 1);
    const addY = () => clampInt(p.y, 0, 2 ** addWidth() - 1);
    const columns = () => clampInt(p.st, 0, addWidth());
    const overP = () => clampValue(p.p, width(), p.sg);
    const overQ = () => clampValue(p.q, width(), p.sg);
    const tsMax = () => (p.tv === 'sub' ? 3 : 2);
    const rows = () => multiply(p.mx, p.my).rows.length;

    function stop(): void {
      playing = false;
      progress = 1;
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

    /* ---------------- Schritte ---------------- */
    function stepPos(): { at: number; end: number } {
      if (mode() === 'add') return { at: columns(), end: addWidth() };
      if (mode() === 'tc') return { at: clampInt(p.ts, 0, tsMax()), end: tsMax() };
      return { at: clampInt(p.ms, 0, rows()), end: rows() };
    }
    function setStep(k: number): void {
      const { end } = stepPos();
      const v = clampInt(k, 0, end);
      if (mode() === 'add') ctx.set({ st: v, dz: '', cz: '' });
      else if (mode() === 'tc') ctx.set({ ts: v });
      else ctx.set({ ms: v });
      refresh();
    }
    function stepSentence(): string {
      if (mode() === 'add') {
        const k = columns();
        return k <= 0 ? tr('addStart') : columnSentence(viewFor(), addColumns(addX(), addY(), addWidth()).columns[k - 1]!);
      }
      return tr('stepOf', { k: stepPos().at, n: stepPos().end });
    }

    /* ---------------- Selbst rechnen ---------------- */
    function choose(key: 'dz' | 'cz', value: string): void {
      ctx.set(key === 'dz' ? { dz: value as '' | '0' | '1' | '2' } : { cz: value as '' | '0' | '1' });
      advance();
      refresh();
    }
    function advance(): void {
      const n = addWidth();
      const k = columns();
      if (!p.tr || k >= n) return;
      if (lock()) return;
      const col = addColumns(addX(), addY(), n).columns[k]!;
      const res = judge(col, p.dz, p.cz);
      if (res === 'ok') {
        ctx.set({ st: k + 1, dz: '', cz: '' });
        ctx.announce(k + 1 >= n ? tr('addAllOk') : tr('addFb_prev', { i: k }));
      } else if (res !== 'open') ctx.announce(tr(`addFb_${res}`, { t: col.a + col.b + col.cin }));
    }

    /* ---------------- Tippen ---------------- */
    function flip(value: number, i: number): number {
      return value ^ (1 << i);
    }
    function tap(id: string): void {
      if (id.startsWith('sum') && lock()) return;
      blocked = false;
      if (id.startsWith('xa') || id.startsWith('yb')) {
        stop();
        const key = id.startsWith('xa') ? 'x' : 'y';
        const i = Number(id.slice(2));
        const value = flip(key === 'x' ? addX() : addY(), i);
        ctx.set(key === 'x' ? { x: value } : { y: value });
        ctx.set({ st: p.tr ? 0 : 16, dz: '', cz: '' });
      } else if (id.startsWith('sum')) {
        stop();
        setStep(Number(id.slice(3)) + 1);
      } else if (id.startsWith('dz')) choose('dz', id.slice(2));
      else if (id.startsWith('cz')) choose('cz', id.slice(2));
      else if (/^f[01]{2}$/.test(id)) {
        const ex = exampleFor(id[1] === '1', id[2] === '1');
        ctx.set({ p: ex.p, q: ex.q });
      } else if (id.startsWith('tv-')) ctx.set({ tv: id.slice(3) as TcMode });
      else if (id.startsWith('sv-')) ctx.set({ sv: id.slice(3) as ShiftMode });
      else if (id === 'ar') ctx.set({ ar: !p.ar });
      else if (id.startsWith('bp')) ctx.set({ bp: flip(mask(p.bp, width()), Number(id.slice(2))) });
      else if (id.startsWith('z')) ctx.set({ z: flip(mask(p.z, width()), Number(id.slice(1))) });
      else if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id === 'k0' || id === 'k1') ctx.set({ qa: (String(p.qa) + id.slice(1)).slice(0, 24) });
      else if (id === 'kdel') ctx.set({ qa: String(p.qa).slice(0, -1) });
      if (['opt', 'k0', 'k1', 'kdel'].some((x) => id.startsWith(x)) && verdict !== 'ok') verdict = null;
      refresh();
    }
    function exampleFor(c: boolean, o: boolean): { p: number; q: number } {
      const n = width();
      const all = 2 ** n - 1;
      const max = 2 ** (n - 1) - 1;
      const patterns = !c && !o ? [1, 2] : c && !o ? [all, all] : !c && o ? [max, 1] : [2 ** (n - 1), 2 ** (n - 1)];
      const read = (x: number) => (p.sg ? readSigned(x, n) : x);
      return { p: read(patterns[0]!), q: read(patterns[1]!) };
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
    /** Schrittweise Rechnung ist sichtbar, aber noch nicht am Ende. */
    const unfinished = () => !ctx.hidden && stepPos().at < stepPos().end;
    function updateReadouts(): void {
      const m = mode();
      ctx.readout('calc', null);
      ctx.readout('flags', null);
      ctx.readout('score', null);
      if (m === 'add') {
        const n = addWidth();
        const r = addColumns(addX(), addY(), n);
        // Noch nicht fertig gerechnet: Die Summe steht erst am Ende da
        ctx.readout('calc', `${r.a} + ${r.b} = ${unfinished() ? '?' : `${r.total} = ${bitString(r.total, r.carry ? n + 1 : n)}₂`}`);
      } else if (m === 'over') {
        const n = width();
        const f = flags(patternOf(overP(), n), patternOf(overQ(), n), n);
        const x = p.sg ? f.signed : f.unsigned;
        ctx.readout('calc', `${num(x.a)} + ${paren(x.b)} → ${num(x.stored)}${x.ok ? '' : ` (${tr('wrongShort', { e: num(x.exact) })})`}`);
        ctx.readout('flags', `Carry = ${Number(f.carry)}, Overflow = ${Number(f.overflow)}`);
      } else if (m === 'tc') {
        const n = width();
        if (p.tv === 'neg') {
          const neg = negate(p.v, n);
          ctx.readout('calc', `${num(neg.value)} → ${unfinished() ? '?' : `${num(readSigned(neg.negated, n))}: ${bitString(neg.negated, n)}₂`}`);
        } else if (p.tv === 'sub') {
          const s = subtract(p.a, p.b, n);
          ctx.readout('calc', `${num(s.a)} − ${paren(s.b)} → ${unfinished() ? '?' : `${num(s.stored)}: ${bitString(s.result, n)}₂`}`);
          ctx.readout('flags', unfinished() ? null : `Carry = ${s.add.carry}, Overflow = ${Number(s.overflow)}`);
        } else {
          const pat = mask(p.bp, n);
          ctx.readout('calc', `${bitString(pat, n)}₂ = ${pat} / ${num(readSigned(pat, n))}`);
        }
      } else if (m === 'shift') {
        if (p.sv === 'mal') {
          const r = multiply(p.mx, p.my);
          ctx.readout('calc', `${r.a} · ${r.b} = ${unfinished() ? '?' : `${r.product} = ${bitString(r.product, bitLength(r.product))}₂`}`);
        } else {
          const n = width();
          const sh = p.sv === 'links' ? shiftLeft(p.z, p.k, n) : shiftRight(p.z, p.k, n, p.ar);
          const signedRead = p.sv === 'rechts' && p.ar;
          const x = signedRead ? sh.signed : sh.unsigned;
          ctx.readout('calc', `${num(x.before)} ${p.sv === 'links' ? '≪' : '≫'} ${sh.k} = ${num(x.after)}`);
        }
      } else ctx.readout('score', tr('rdTask', { k: score.right, n: score.total, s: score.streak }));
    }
    function canvasLabel(): void {
      const m = mode();
      let label = ctx.t({ add: 'canvasAdd', over: 'canvasOver', tc: 'canvasTc', shift: 'canvasShift', ueben: 'canvasQuiz' }[m]);
      if (m === 'add' && !ctx.hidden) label += `. ${stepSentence()}`;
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
        image: (key) => ctx.images.get(key) ?? null,
      };
    }

    /** Eingaben in den gültigen Bereich der Breite bringen. */
    function fitInputs(changed: ReadonlySet<string>): void {
      if (changed.has('wd') || changed.has('x') || changed.has('y')) ctx.set({ x: addX(), y: addY() });
      const n = width();
      if (changed.has('n') || changed.has('sg')) {
        // Beim Wechsel der Lesart bleiben die Bits gleich
        if (changed.has('sg')) ctx.set({ p: p.sg ? readSigned(mask(p.p, n), n) : mask(p.p, n), q: p.sg ? readSigned(mask(p.q, n), n) : mask(p.q, n) });
        ctx.set({ p: overP(), q: overQ() });
      }
      if (changed.has('p') || changed.has('q')) ctx.set({ p: overP(), q: overQ() });
      if (changed.has('n') || changed.has('v')) ctx.set({ v: clampValue(p.v, n, true) });
      if (changed.has('n') || changed.has('a') || changed.has('b')) ctx.set({ a: clampValue(p.a, n, true), b: clampValue(p.b, n, true) });
      if (changed.has('n') || changed.has('bp')) ctx.set({ bp: clampInt(p.bp, 0, 2 ** n - 1) });
      if (changed.has('n') || changed.has('z')) ctx.set({ z: clampInt(p.z, 0, 2 ** n - 1) });
      if (changed.has('n') || changed.has('k')) ctx.set({ k: clampInt(p.k, 0, n) });
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source !== 'sim') blocked = false;
        if (source === 'input') {
          fitInputs(changed);
          if (changed.has('tr')) ctx.set({ st: p.tr ? 0 : 16, dz: '', cz: '' });
          else if (['wd', 'x', 'y'].some((k) => changed.has(k)) && !changed.has('st')) ctx.set({ st: p.tr ? 0 : 16, dz: '', cz: '' });
          else if (changed.has('dz') || changed.has('cz')) advance();
          if (['v', 'a', 'b', 'tv', 'n'].some((k) => changed.has(k)) && !changed.has('ts')) ctx.set({ ts: 3 });
          if ((changed.has('mx') || changed.has('my')) && !changed.has('ms')) ctx.set({ ms: 6 });
        }
        if (fresh || ['mode', 'wd', 'x', 'y', 'n', 'sg', 'p', 'q', 'tv', 'v', 'a', 'b', 'sv', 'z', 'k', 'ar', 'mx', 'my'].some((k) => changed.has(k))) stop();
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && source === 'input' && verdict !== 'ok') verdict = null;
        refresh();
      },
      action(id) {
        if (['run', 'step', 'back', 'end'].includes(id) && lock()) return;
        blocked = false;
        if (id === 'run') {
          acc = 0;
          playing = true;
          if (moving(p)) progress = 0;
          else setStep(0);
          ctx.clock.play();
        } else if (id === 'step') {
          stop();
          const { at, end } = stepPos();
          setStep(at >= end ? 0 : at + 1);
          ctx.announce(stepSentence());
          return;
        } else if (id === 'back') {
          stop();
          setStep(stepPos().at - 1);
          ctx.announce(stepSentence());
          return;
        } else if (id === 'end') {
          stop();
          setStep(stepPos().end);
          return;
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        if (!playable(p)) {
          stop();
          return;
        }
        if (lock()) return;
        const step = Math.min(dt, 0.2);
        if (moving(p)) {
          if (!playing) {
            playing = true;
            progress = 0;
          }
          progress = Math.min(1, progress + step / MOVE_TIME);
          ctx.requestRender();
          if (progress >= 1) stop();
          return;
        }
        if (!playing) {
          playing = true;
          acc = 0;
          if (stepPos().at >= stepPos().end) setStep(0);
          return;
        }
        acc += step;
        if (acc < STEP_TIME) return;
        acc -= STEP_TIME;
        setStep(stepPos().at + 1);
        ctx.announce(stepSentence());
        if (stepPos().at >= stepPos().end) stop();
      },
      hiddenChange() {
        blocked = false;
        refresh();
      },
      resetTime() {
        blocked = false;
        stop();
        if (playable(p)) {
          if (moving(p)) {
            progress = 0;
            ctx.requestRender();
          } else setStep(0);
        }
      },
      render() {
        surface.begin();
        hits = [];
        const v = viewFor();
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'add') drawAddView(v, r, { x: addX(), y: addY(), n: addWidth(), st: columns(), diy: p.tr, dz: p.dz, cz: p.cz });
        else if (m === 'over') drawOverView(v, r, { n: width(), signed: p.sg, p: overP(), q: overQ(), progress });
        else if (m === 'tc') drawTcView(v, r, { n: width(), mode: p.tv as TcMode, value: p.v, a: p.a, b: p.b, pattern: p.bp, ts: clampInt(p.ts, 0, tsMax()) });
        else if (m === 'shift') drawShiftScene(v, r, { n: width(), mode: p.sv as ShiftMode, z: p.z, k: p.k, arithmetic: p.ar, mx: p.mx, my: p.my, ms: p.ms, progress });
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
