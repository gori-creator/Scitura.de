import { defineSimulation, Surface, TapTarget } from '../../../sim-core';
import type { KeyTarget } from '../../../sim-core';
import { STEP_SPEEDS, StepPlayer, formatBits, formatHex, toBase, withBase } from '../../../sim-core/info';
import { hitAt, type Env, type Hit } from './common';
import {
  applyOp,
  buildConversion,
  bumpNibble,
  checkAnswer,
  clampToWidth,
  makeTask,
  maxValue,
  nibbleInfos,
  opNote,
  parseInput,
  placeValues,
  shownDigits,
  shownWithBase,
  toConvBase,
  toLevel,
  toMethod,
  toWidth,
  toggleBit,
  toggleSentence,
  type BitOpKind,
  type Conversion,
  type InputProblem,
  type Task,
  type Verdict,
} from './model';
import { drawBases } from './scene-bases';
import { drawConvert } from './scene-convert';
import { drawHex, nibbleSentence } from './scene-hex';
import { drawLamps, type LampsState } from './scene-lamps';
import { drawPractice, verdictSentence } from './scene-practice';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'lampen' | 'umrechnen' | 'hex' | 'basen' | 'ueben';

/**
 * Binärzahlen und Stellenwertsysteme: Bit-Lampen, Umrechnen Schritt für
 * Schritt, Hexadezimal mit Vierergruppen, Basen 2 bis 16 vergleichen, Üben.
 */
export default defineSimulation({
  id: 'binaerzahlen',
  images: { ...IMAGES },
  layout: { aspect: 1.6, aspectNarrow: 0.8, aspectPhone: 0.56 },
  animated: true,
  animatedIf: (v) => v.mode === 'umrechnen',
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'lampen', label: L('Bit-Lampen', 'Bit lamps') },
        { value: 'umrechnen', label: L('Umrechnen Schritt für Schritt', 'Convert step by step') },
        { value: 'hex', label: L('Hexadezimal (Vierergruppen)', 'Hexadecimal (groups of four)') },
        { value: 'basen', label: L('Stellenwertsysteme vergleichen', 'Compare place-value systems') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'lampen',
    },
    {
      key: 'w',
      type: 'choice',
      label: L('Bitbreite', 'Bit width'),
      options: [
        { value: '4', label: L('4 Bit (ein Nibble)', '4 bits (one nibble)') },
        { value: '8', label: L('8 Bit (ein Byte)', '8 bits (one byte)') },
        { value: '16', label: L('16 Bit (zwei Byte)', '16 bits (two bytes)') },
      ],
      default: '8',
      visibleIf: (v) => v.mode === 'lampen' || v.mode === 'hex',
    },
    {
      key: 'n',
      type: 'number',
      spoiler: true,
      label: L('Zahl (dezimal)', 'Number (decimal)'),
      min: 0,
      max: 65535,
      step: 1,
      default: 45,
      help: L('Die Lampen folgen dem Wert. Mit 8 Bit geht es bis 255, mit 4 Bit bis 15.', 'The lamps follow the value. With 8 bits the maximum is 255, with 4 bits 15.'),
      visibleIf: (v) => v.mode === 'lampen' || v.mode === 'hex' || v.mode === 'basen',
    },
    {
      key: 'b',
      type: 'number',
      label: L('Basis b', 'Base b'),
      min: 2,
      max: 16,
      step: 1,
      default: 2,
      help: L('Anzahl der Ziffern des Systems: 2 = binär, 8 = oktal, 10 = dezimal, 16 = hexadezimal.', 'Number of digits in the system: 2 = binary, 8 = octal, 10 = decimal, 16 = hexadecimal.'),
      visibleIf: (v) => v.mode === 'basen',
    },
    {
      key: 'from',
      type: 'choice',
      label: L('Von', 'From'),
      options: [
        { value: '10', label: L('Dezimal (10)', 'Decimal (10)') },
        { value: '2', label: L('Binär (2)', 'Binary (2)') },
        { value: '16', label: L('Hexadezimal (16)', 'Hexadecimal (16)') },
      ],
      default: '10',
      visibleIf: (v) => v.mode === 'umrechnen',
    },
    {
      key: 'to',
      type: 'choice',
      label: L('Nach', 'To'),
      options: [
        { value: '2', label: L('Binär (2)', 'Binary (2)') },
        { value: '10', label: L('Dezimal (10)', 'Decimal (10)') },
        { value: '16', label: L('Hexadezimal (16)', 'Hexadecimal (16)') },
      ],
      default: '2',
      visibleIf: (v) => v.mode === 'umrechnen',
    },
    {
      key: 'v',
      type: 'text',
      label: L('Zahl im Von-System', 'Number in the From system'),
      default: '45',
      maxLength: 16,
      placeholder: L('z. B. 45', 'e.g. 45'),
      help: L('Nur die Ziffern des gewählten Systems; bis 65 535. Leerzeichen sind erlaubt.', 'Only digits of the chosen system; up to 65,535. Spaces are allowed.'),
      visibleIf: (v) => v.mode === 'umrechnen',
    },
    {
      key: 'meth',
      type: 'choice',
      label: L('Verfahren nach Dezimal', 'Method to decimal'),
      options: [
        { value: 'stellen', label: L('Stellenwertsumme', 'Sum of place values') },
        { value: 'horner', label: L('Horner-Schema', 'Horner’s method') },
      ],
      default: 'stellen',
      visibleIf: (v) => v.mode === 'umrechnen' && v.to === '10' && v.from !== '10',
    },
    {
      key: 'st',
      type: 'number',
      label: L('Schritt', 'Step'),
      min: 0,
      max: 60,
      step: 1,
      default: 0,
      visibleIf: (v) => v.mode === 'umrechnen',
    },
    {
      key: 'sp',
      type: 'number',
      label: L('Tempo beim Abspielen', 'Playback speed'),
      min: 0,
      max: 4,
      step: 1,
      default: 1,
      display: (value, lang) => {
        const speed = String(STEP_SPEEDS[Math.round(value)] ?? 1);
        return lang === 'de' ? `${speed.replace('.', ',')} Schritt/s` : `${speed} step/s`;
      },
      visibleIf: (v) => v.mode === 'umrechnen',
    },
    {
      key: 'lv',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: '1', label: L('Grundniveau', 'Basic level') },
        { value: '2', label: L('erhöhtes Niveau', 'Advanced level') },
      ],
      default: '1',
      visibleIf: (v) => v.mode === 'ueben',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 24, placeholder: L('Ziffern eingeben', 'enter digits'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'inc', label: L('+ 1', '+ 1'), visibleIf: (v) => v.mode === 'lampen' || v.mode === 'hex' },
    { id: 'dec', label: L('− 1', '− 1'), visibleIf: (v) => v.mode === 'lampen' || v.mode === 'hex' },
    { id: 'shl', label: L('Nach links schieben (· 2)', 'Shift left (· 2)'), visibleIf: (v) => v.mode === 'lampen' },
    { id: 'shr', label: L('Nach rechts schieben (: 2)', 'Shift right (: 2)'), visibleIf: (v) => v.mode === 'lampen' },
    { id: 'clr', label: L('Alle aus', 'All off'), visibleIf: (v) => v.mode === 'lampen' || v.mode === 'hex' },
    { id: 'back', label: L('Schritt zurück', 'Step back'), visibleIf: (v) => v.mode === 'umrechnen' },
    { id: 'fwd', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'umrechnen' },
    { id: 'end', label: L('Zum Ergebnis', 'To the result'), visibleIf: (v) => v.mode === 'umrechnen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'lampen'
      ? L(
          'Tippe auf die Lampen. Jede leuchtende Lampe zählt mit ihrem Stellenwert, links steht der größte, rechts die 1. Mit den Knöpfen zählst du weiter oder schiebst die Bits.',
          'Tap the lamps. Every lit lamp counts with its place value: the largest is on the left, 1 on the right. Use the buttons to count on or shift the bits.',
        )
      : v.mode === 'umrechnen'
        ? L(
            'Gib eine Zahl ein, wähle Von und Nach und gehe die Schritte vor und zurück oder spiele sie ab. Unter dem Bild steht zu jedem Schritt ein Satz.',
            'Enter a number, choose From and To and step forwards and backwards or play the steps. Below the picture there is one sentence per step.',
          )
        : v.mode === 'hex'
          ? L(
              'Vier Bits ergeben genau eine Hex-Ziffer. Tippe auf Bits oder auf die Ziffer. A bis F sind Ziffern mit den Werten 10 bis 15.',
              'Four bits make exactly one hex digit. Tap bits or the digit. A to F are digits with the values 10 to 15.',
            )
          : v.mode === 'basen'
            ? L(
                'Dieselbe Zahl in den Basen 2 bis 16. Wähle die Basis mit dem Regler oder tippe auf eine Zeile. Mehr Stellen heißen nicht, dass die Zahl größer ist.',
                'The same number in bases 2 to 16. Choose the base with the slider or tap a row. More digits do not mean a larger number.',
              )
            : L(
                'Rechne auf Papier oder im Kopf, tippe die Antwort ein und wähle „Prüfen“. Leerzeichen und Groß- oder Kleinschreibung spielen keine Rolle.',
                'Work it out on paper or in your head, type the answer and choose “Check”. Spaces and upper or lower case do not matter.',
              ),
  readouts: [
    { key: 'dec', label: L('Dezimal', 'Decimal'), spoiler: true },
    { key: 'bin', label: L('Binär', 'Binary') },
    { key: 'hexa', label: L('Hexadezimal', 'Hexadecimal'), spoiler: true },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'lamp45', label: L('45 mit acht Lampen', '45 with eight lamps'), values: { mode: 'lampen', w: '8', n: 45 } },
    { id: 'lamp255', label: L('Alle Lampen an: 255', 'All lamps on: 255'), values: { mode: 'lampen', w: '8', n: 255 } },
    { id: 'lamp128', label: L('Nur das linke Bit: 128', 'Only the left bit: 128'), values: { mode: 'lampen', w: '8', n: 128 } },
    { id: 'lamp16', label: L('16 Bit: 1 000', '16 bits: 1,000'), values: { mode: 'lampen', w: '16', n: 1000 } },
    { id: 'conv45', label: L('45 ins Dualsystem (Restverfahren)', '45 to binary (repeated division)'), values: { mode: 'umrechnen', from: '10', to: '2', v: '45', st: 0 } },
    { id: 'conv255', label: L('255 ins Hexadezimalsystem', '255 to hexadecimal'), values: { mode: 'umrechnen', from: '10', to: '16', v: '255', st: 0 } },
    { id: 'horner', label: L('101101₂ mit Horner-Schema', '101101₂ with Horner’s method'), values: { mode: 'umrechnen', from: '2', to: '10', v: '101101', meth: 'horner', st: 0 } },
    { id: 'stellen', label: L('2D₁₆ mit Stellenwertsumme', '2D₁₆ with place values'), values: { mode: 'umrechnen', from: '16', to: '10', v: '2D', meth: 'stellen', st: 0 } },
    { id: 'nibble', label: L('Binär nach Hex ohne Umweg', 'Binary to hex without a detour'), values: { mode: 'umrechnen', from: '2', to: '16', v: '10101111', st: 0 } },
    { id: 'hex2d', label: L('2D₁₆ in Vierergruppen', '2D₁₆ in groups of four'), values: { mode: 'hex', w: '8', n: 45 } },
    { id: 'hexcafe', label: L('16 Bit: CAFE₁₆', '16 bits: CAFE₁₆'), values: { mode: 'hex', w: '16', n: 51966 } },
    { id: 'ten', label: L('„10“ ist nicht immer zehn', '“10” is not always ten'), values: { mode: 'basen', n: 2, b: 2 } },
    { id: 'bases45', label: L('45 in allen Basen', '45 in all bases'), values: { mode: 'basen', n: 45, b: 16 } },
    { id: 'quiz1', label: L('Üben: Grundniveau', 'Practice: basic level'), values: { mode: 'ueben', lv: '1', qn: 1, qa: '' } },
    { id: 'quiz2', label: L('Üben: erhöhtes Niveau', 'Practice: advanced level'), values: { mode: 'ueben', lv: '2', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Binärzahlen',
      canvasLampen: 'Bit-Lampen mit Stellenwerten und der Zahl in Dezimal, Binär und Hexadezimal',
      canvasUmrechnen: 'Umrechnen zwischen Stellenwertsystemen mit Rechenweg, Code und Satz zum Schritt',
      canvasHex: 'Vierergruppen aus Bits mit Hexadezimalziffern und Merktabelle',
      canvasBasen: 'Dieselbe Zahl in den Basen 2 bis 16 mit Stellenwert-Tabelle',
      canvasUeben: 'Übungsaufgabe zu Binärzahlen und Stellenwertsystemen',
    },
    en: {
      canvas: 'Binary numbers',
      canvasLampen: 'Bit lamps with place values and the number in decimal, binary and hexadecimal',
      canvasUmrechnen: 'Converting between place-value systems with working, code and a sentence per step',
      canvasHex: 'Groups of four bits with hexadecimal digits and a lookup table',
      canvasBasen: 'The same number in bases 2 to 16 with a place-value table',
      canvasUeben: 'Practice task on binary numbers and place-value systems',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const mode = () => p.mode as Mode;
    const width = () => toWidth(p.w);
    const num = () => clampToWidth(p.n, width());

    let hits: Hit[] = [];
    /** Meldung der letzten Lampen-Aktion; gilt nur für genau diese Zahl und Breite. */
    let note: { text: ReturnType<typeof opNote>; role: 'error' | 'compare'; value: number; width: number } | null = null;

    // Umrechnen
    let conv: Conversion | null = null;
    let problem: InputProblem | null = null;
    let player: StepPlayer<Conversion['steps'][number]['state']> | null = null;
    let lastFrom = p.from;
    let announced = -1;

    // Üben
    let task: Task = makeTask(toLevel(p.lv), p.qn);
    let verdict: Verdict | null = null;
    let tries = 0;
    let history: boolean[] = [];

    /* -------------------------------------------------------------- */
    /* Umrechnen: Modell neu bauen                                    */
    /* -------------------------------------------------------------- */

    function rebuildConversion(): void {
      const from = toConvBase(p.from);
      const to = toConvBase(p.to);
      conv = buildConversion(p.v, from, to, toMethod(p.meth));
      if (conv) {
        problem = null;
        if (player) player.load(conv.steps);
        else player = new StepPlayer(conv.steps);
      } else {
        const parsed = parseInput(p.v, from);
        problem = parsed.ok ? null : parsed.problem;
        player = null;
      }
      announced = -1;
    }

    function syncPlayer(announce: boolean): void {
      if (!player) return;
      player.goto(p.st);
      if (announce && player.index !== announced && mode() === 'umrechnen' && !ctx.hidden) ctx.announce(player.describe(ctx.lang));
      announced = player.index;
    }

    function stepTo(index: number): void {
      if (!player) return;
      player.goto(index);
      ctx.set({ st: player.index });
      syncPlayer(true);
      ctx.requestRender();
    }

    /* -------------------------------------------------------------- */
    /* Anzeigewerte                                                    */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const n = num();
      if (m === 'lampen' || m === 'hex') {
        ctx.readout('dec', `${ctx.fmt.num(n, 0)}₁₀`);
        ctx.readout('bin', withBase(formatBits(n, width()), 2));
        ctx.readout('hexa', withBase(formatHex(n, width() / 4), 16));
        ctx.readout('res', null);
      } else if (m === 'basen') {
        ctx.readout('dec', `${ctx.fmt.num(p.n, 0)}₁₀`);
        ctx.readout('bin', null);
        ctx.readout('hexa', null);
        ctx.readout('res', shownWithBase(p.n, p.b));
      } else if (m === 'umrechnen') {
        ctx.readout('dec', null);
        ctx.readout('bin', null);
        ctx.readout('hexa', null);
        ctx.readout('res', conv ? shownWithBase(conv.value, conv.to) : null);
      } else {
        for (const key of ['dec', 'bin', 'hexa', 'res']) ctx.readout(key, null);
      }
    }

    /* -------------------------------------------------------------- */
    /* Eingaben: Antippen, Tastatur                                    */
    /* -------------------------------------------------------------- */

    function setNumber(next: number, say: string | null): void {
      note = null;
      ctx.set({ n: next });
      if (say) ctx.announce(say);
      ctx.requestRender();
    }

    function onTap(id: string): void {
      if (ctx.locked) return;
      const m = mode();
      const w = width();
      if (id.startsWith('bit:') && (m === 'lampen' || m === 'hex')) {
        const index = Number(id.slice(4));
        const next = toggleBit(num(), w, index);
        setNumber(next, m === 'lampen' && !ctx.hidden ? toggleSentence(next, w, index, ctx.lang) : null);
      } else if (id.startsWith('nib:') && m === 'hex') {
        const k = Number(id.slice(4));
        const next = bumpNibble(num(), w, k);
        const info = nibbleInfos(next, w)[k]!;
        setNumber(next, ctx.hidden ? null : nibbleSentence(info, ctx.lang));
      } else if (id.startsWith('base:') && m === 'basen') {
        ctx.set({ b: Number(id.slice(5)) });
      }
    }

    new TapTarget(surface, { hit: (px, py) => hitAt(hits, px, py), onTap });

    function keyTargets(): KeyTarget[] {
      const m = mode();
      if (m !== 'lampen' && m !== 'hex' && m !== 'basen') return [];
      const w = width();
      const places = placeValues(w);
      return hits.map((h) => {
        let labelText = h.id;
        if (h.id.startsWith('bit:')) {
          const i = Number(h.id.slice(4));
          const on = Math.floor(num() / places[i]!) % 2 === 1;
          labelText = tx(`Bit mit Stellenwert ${places[i]}, ${on ? 'an' : 'aus'}`, `Bit with place value ${places[i]}, ${on ? 'on' : 'off'}`);
        } else if (h.id.startsWith('nib:')) {
          const k = Number(h.id.slice(4));
          labelText = ctx.hidden ? tx(`Hex-Ziffer der Vierergruppe ${k + 1}`, `Hex digit of group ${k + 1}`) : tx(`Hex-Ziffer ${nibbleInfos(num(), w)[k]!.hex}, eins weiterzählen`, `Hex digit ${nibbleInfos(num(), w)[k]!.hex}, count one up`);
        } else if (h.id.startsWith('base:')) {
          labelText = tx(`Basis ${h.id.slice(5)} wählen`, `Choose base ${h.id.slice(5)}`);
        }
        return { id: h.id, label: labelText, rect: { x: h.x, y: h.y, w: h.w, h: h.h }, activate: () => onTap(h.id) };
      });
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
    /* -------------------------------------------------------------- */

    function runCheck(): void {
      const v = checkAnswer(task, p.qa);
      verdict = v;
      if (v.status !== 'invalid') {
        tries += 1;
        if (tries === 1) history = [...history, v.status === 'correct'].slice(-30);
      }
      ctx.announce(verdictSentence(v, ctx.lang));
    }

    function resetTask(): void {
      task = makeTask(toLevel(p.lv), p.qn);
      verdict = null;
      tries = 0;
    }

    /* -------------------------------------------------------------- */

    function bitOp(kind: BitOpKind): void {
      if (ctx.locked) return;
      const w = width();
      const before = num();
      const op = applyOp(kind, before, w);
      // Verdeckt: Die Sätze zum Schieben nennen die Zahl und würden die Lösung verraten
      const text = ctx.hidden && (kind === 'shl' || kind === 'shr') ? null : opNote(kind, before, op, w);
      note = text ? { text, role: op.problem === 'lostBit' ? 'compare' : 'error', value: op.value, width: w } : null;
      ctx.set({ n: op.value });
      if (text) ctx.announce(text[ctx.lang]);
      ctx.requestRender();
    }

    function makeEnv(): Env {
      return {
        g: surface.g,
        W: surface.width,
        H: surface.height,
        theme: ctx.theme,
        lang: ctx.lang,
        fmt: ctx.fmt,
        hidden: ctx.hidden,
        reduced: false,
        focusId: ctx.keyFocus,
        hits: [],
        image: (key) => ctx.images.get(key) ?? null,
        tx,
      };
    }

    const stopClock = ctx.clock.onChange((playing) => {
      if (playing && player && player.atEnd) stepTo(0);
    });

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const w = width();
        if (source === 'input' && changed.has('w')) {
          if (p.n > maxValue(w)) ctx.set({ n: maxValue(w) });
          note = null;
        }
        if (source === 'input' && changed.has('n') && mode() !== 'basen' && (mode() === 'lampen' || mode() === 'hex') && p.n > maxValue(w)) {
          ctx.set({ n: maxValue(w) });
        }
        if (changed.has('n') && source === 'input') note = null;

        // Umrechnen: Von gewechselt – dieselbe Zahl im neuen System schreiben
        if (source === 'input' && changed.has('from') && !changed.has('v')) {
          const old = parseInput(p.v, toConvBase(lastFrom));
          if (old.ok) ctx.set({ v: toBase(old.value, toConvBase(p.from)), st: 0 });
          else ctx.set({ st: 0 });
        } else if (source === 'input' && (changed.has('v') || changed.has('to') || changed.has('meth')) && !changed.has('st')) {
          ctx.set({ st: 0 });
        }
        lastFrom = p.from;

        if (fresh || changed.has('v') || changed.has('from') || changed.has('to') || changed.has('meth')) rebuildConversion();
        if (fresh || changed.has('st') || changed.has('v') || changed.has('from') || changed.has('to') || changed.has('meth')) syncPlayer(!fresh);

        if (fresh || changed.has('qn') || changed.has('lv')) resetTask();
        if (changed.has('qa') && verdict && verdict.status !== 'correct') verdict = null;

        const m = mode();
        const key = m === 'lampen' ? 'canvasLampen' : m === 'umrechnen' ? 'canvasUmrechnen' : m === 'hex' ? 'canvasHex' : m === 'basen' ? 'canvasBasen' : 'canvasUeben';
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      tick(dt) {
        if (mode() !== 'umrechnen' || !player) return;
        const taken = player.advance(dt, STEP_SPEEDS[Math.round(p.sp)] ?? 1);
        if (taken > 0) {
          ctx.set({ st: player.index });
          syncPlayer(true);
        }
        if (player.atEnd) ctx.clock.pause();
      },
      resetTime() {
        stepTo(0);
      },
      action(id) {
        if (id === 'inc' || id === 'dec' || id === 'shl' || id === 'shr') bitOp(id);
        else if (id === 'clr') bitOp('clear');
        else if (id === 'back' || id === 'fwd' || id === 'end') {
          ctx.clock.pause();
          if (!player) return;
          stepTo(id === 'back' ? player.index - 1 : id === 'fwd' ? player.index + 1 : player.length - 1);
          return;
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      render() {
        const env = makeEnv();
        surface.begin();
        const m = mode();
        const n = num();
        if (m === 'lampen') {
          const state: LampsState = {
            n,
            width: width(),
            note: note && note.value === n && note.width === width() ? note.text : null,
            noteRole: note?.role ?? 'error',
          };
          drawLamps(env, state);
        } else if (m === 'hex') {
          drawHex(env, { n, width: width() });
        } else if (m === 'basen') {
          drawBases(env, { n: p.n, base: p.b });
        } else if (m === 'umrechnen') {
          drawConvert(env, {
            from: toConvBase(p.from),
            to: toConvBase(p.to),
            typed: p.v,
            conv,
            problem,
            step: player ? player.step : null,
            stepNo: player ? player.index + 1 : 0,
            stepTotal: player ? player.length : 0,
          });
        } else {
          drawPractice(env, { task, qn: p.qn, answer: p.qa, verdict, tries, history });
        }
        hits = env.hits;
        ctx.setKeyTargets(keyTargets());
      },
      destroy() {
        stopClock();
        surface.destroy();
      },
    };
  },
});
