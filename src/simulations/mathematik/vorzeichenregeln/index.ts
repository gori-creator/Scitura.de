import { defineSimulation, drawArrowHead, drawCard, ease, offscreenCanvas, prefersReducedMotion, roundRect, softShadow, Surface, text, textOn, withAlpha } from '../../../sim-core';
import {
  balanceAfter,
  bracketText,
  checkDrill,
  expandBracket,
  jumps,
  makeDrill,
  makeExpr,
  partialProducts,
  patternRows,
  product,
  quotient,
  sign,
  sumText,
  tempAfter,
  type Drill,
  type Expr,
} from './model';

const L = (de: string, en: string) => ({ de, en });

const NOTE_KEY = { start: 'pStart', dot: 'pDot', signs: 'pSigns', sum: 'pSum' } as const;

type Mode = 'strahl' | 'muster' | 'schulden' | 'teilen' | 'tafel' | 'viele' | 'alltag' | 'punkt' | 'klammer' | 'ueben';

/**
 * Vorzeichenregeln beim Multiplizieren und Dividieren: Sprünge am
 * Zahlenstrahl mit Gegenzahl, Permanenzprinzip (Muster fortsetzen),
 * Schuldenmodell, Division als Umkehrung, Einmaleins-Tafel mit Vorzeichen,
 * viele Faktoren und Potenzen, Temperatur im Tagesverlauf und Kopfrechnen.
 */
export default defineSimulation({
  id: 'vorzeichenregeln',
  images: { thermo: 'thermometer.webp' },
  animated: true,
  layout: { aspect: 1.6, aspectNarrow: 0.8 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'strahl', label: L('Zahlenstrahl', 'Number line') },
        { value: 'muster', label: L('Muster fortsetzen', 'Continue the pattern') },
        { value: 'schulden', label: L('Schuldenmodell', 'Debt model') },
        { value: 'teilen', label: L('Dividieren', 'Dividing') },
        { value: 'tafel', label: L('Einmaleins-Tafel mit Vorzeichen', 'Times table with signs') },
        { value: 'viele', label: L('Viele Faktoren und Potenzen', 'Many factors and powers') },
        { value: 'alltag', label: L('Alltag: Temperatur im Tagesverlauf', 'Everyday: temperature over the day') },
        { value: 'punkt', label: L('Punkt vor Strich mit Vorzeichen', 'Order of operations with signs') },
        { value: 'klammer', label: L('Klammern auflösen', 'Removing brackets') },
        { value: 'ueben', label: L('Üben: Kopfrechnen', 'Practice: mental arithmetic') },
      ],
      default: 'strahl',
      display: 'menu',
    },
    {
      key: 'a',
      type: 'number',
      label: L('erster Faktor a', 'first factor a'),
      min: -6,
      max: 6,
      step: 1,
      default: -3,
      visibleIf: (v) => v.mode === 'strahl' || v.mode === 'muster' || v.mode === 'tafel',
    },
    {
      key: 'b',
      type: 'number',
      label: L('zweiter Faktor b', 'second factor b'),
      min: -6,
      max: 6,
      step: 1,
      default: -4,
      visibleIf: (v) => v.mode === 'strahl' || v.mode === 'muster' || v.mode === 'tafel',
    },
    { key: 'nf', type: 'number', label: L('Anzahl der Faktoren', 'Number of factors'), min: 2, max: 8, step: 1, default: 5, visibleIf: (v) => v.mode === 'viele' },
    { key: 'nn', type: 'number', label: L('davon negativ', 'of which negative'), min: 0, max: 8, step: 1, default: 3, visibleIf: (v) => v.mode === 'viele' },
    { key: 'fv', type: 'number', label: L('Betrag jedes Faktors', 'Size of each factor'), min: 1, max: 3, step: 1, default: 2, visibleIf: (v) => v.mode === 'viele' },
    { key: 'ts', type: 'number', label: L('Temperatur jetzt', 'Temperature now'), min: -10, max: 20, step: 1, default: 2, unit: '°C', visibleIf: (v) => v.mode === 'alltag' },
    { key: 'rt', type: 'number', label: L('Änderung pro Stunde', 'Change per hour'), min: -5, max: 5, step: 1, default: -3, unit: '°C', visibleIf: (v) => v.mode === 'alltag' },
    { key: 'hh', type: 'number', label: L('Stunden (− = vorher)', 'Hours (− = earlier)'), min: -6, max: 6, step: 1, default: -4, unit: 'h', visibleIf: (v) => v.mode === 'alltag' },
    { key: 'ex', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 99, step: 1, default: 1, visibleIf: (v) => v.mode === 'punkt' },
    { key: 'kf', type: 'number', label: L('Faktor vor der Klammer', 'Factor in front of the bracket'), min: -4, max: 4, step: 1, default: -1, visibleIf: (v) => v.mode === 'klammer' },
    { key: 'k1', type: 'number', label: L('erster Summand', 'first term'), min: -9, max: 9, step: 1, default: 3, visibleIf: (v) => v.mode === 'klammer' },
    { key: 'k2', type: 'number', label: L('zweiter Summand', 'second term'), min: -9, max: 9, step: 1, default: -5, visibleIf: (v) => v.mode === 'klammer' },
    { key: 'k3', type: 'number', label: L('dritter Summand', 'third term'), min: -9, max: 9, step: 1, default: 1, visibleIf: (v) => v.mode === 'klammer' },
    { key: 'dq', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'da', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 8, placeholder: L('eine Zahl oder + / −', 'a number or + / −'), visibleIf: (v) => v.mode === 'ueben' },
    { key: 'st', type: 'number', label: L('Kontostand vorher', 'Balance before'), min: -40, max: 40, step: 5, default: -20, unit: '€', visibleIf: (v) => v.mode === 'schulden' },
    { key: 'k', type: 'number', label: L('Karten: dazu (+) oder weg (−)', 'Cards: added (+) or removed (−)'), min: -6, max: 6, step: 1, default: -3, visibleIf: (v) => v.mode === 'schulden' },
    {
      key: 'w',
      type: 'number',
      label: L('Wert einer Karte (− = Schuldschein)', 'Value of one card (− = IOU)'),
      min: -6,
      max: 6,
      step: 1,
      default: -5,
      unit: '€',
      visibleIf: (v) => v.mode === 'schulden',
    },
    { key: 'dd', type: 'number', label: L('Dividend', 'Dividend'), min: -36, max: 36, step: 1, default: -12, visibleIf: (v) => v.mode === 'teilen' },
    { key: 'dv', type: 'number', label: L('Divisor', 'Divisor'), min: -6, max: 6, step: 1, default: 3, visibleIf: (v) => v.mode === 'teilen' },
  ],
  hint: (v) =>
    v.mode === 'punkt'
      ? L(
          'Erst Mal und Geteilt, dann Plus und Minus. Rechen- und Vorzeichen fasst man zusammen: + (−3) wird − 3, − (−3) wird + 3.',
          'Multiply and divide first, then add and subtract. Combine operation and sign: + (−3) becomes − 3, − (−3) becomes + 3.',
        )
      : v.mode === 'klammer'
        ? L(
            'Jeder Summand in der Klammer wird mit dem Faktor multipliziert. Steht ein Minus davor, klappt jedes Vorzeichen um.',
            'Every term in the bracket is multiplied by the factor. With a minus in front, every sign flips.',
          )
        : v.mode === 'muster'
          ? L(
              'Geht der erste Faktor um 1 nach unten, ändert sich das Ergebnis immer um denselben Betrag. Setze das Muster über die Null hinaus fort.',
              'When the first factor goes down by 1, the result always changes by the same amount. Continue the pattern past zero.',
            )
          : v.mode === 'tafel'
            ? L(
                'Die Tafel zerfällt in vier Viertel: Oben rechts und unten links ist alles negativ, sonst positiv.',
                'The table splits into four quarters: top right and bottom left are negative, the rest positive.',
              )
            : v.mode === 'viele'
              ? L(
                  'Zähle die Minuszeichen: Bei einer geraden Anzahl ist das Produkt positiv, bei einer ungeraden negativ.',
                  'Count the minus signs: with an even number the product is positive, with an odd number negative.',
                )
              : v.mode === 'alltag'
                ? L(
                    'Fällt die Temperatur um 3 °C pro Stunde, war sie vor 4 Stunden höher: (−3) · (−4) = +12.',
                    'If the temperature falls by 3 °C per hour, it was higher 4 hours ago: (−3) · (−4) = +12.',
                  )
                : v.mode === 'ueben'
                  ? L('Rechne im Kopf. Bei „Vorzeichen?“ genügt + oder −.', 'Work it out in your head. For “sign?” just enter + or −.')
                  : v.mode === 'schulden'
                    ? L('Schuldscheine wegnehmen macht das Konto besser – minus mal minus ergibt plus.', 'Taking away IOUs makes the account better – minus times minus gives plus.')
                    : v.mode === 'teilen'
                      ? L('Dividieren ist die Umkehrung des Multiplizierens. Deshalb gelten dieselben Vorzeichenregeln.', 'Dividing undoes multiplying, so the same sign rules apply.')
                      : L(
                          'Ein negativer erster Faktor bedeutet: erst springen, dann an der Null spiegeln (Gegenzahl).',
                          'A negative first factor means: jump first, then reflect at zero (opposite number).',
                        ),
  actions: [
    { id: 'pnext', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'punkt' },
    { id: 'pback', label: L('Von vorn', 'Start again'), visibleIf: (v) => v.mode === 'punkt' },
    { id: 'pnew', label: L('Neue Aufgabe', 'New task'), visibleIf: (v) => v.mode === 'punkt' },
    { id: 'dcheck', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'dnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'term', label: L('Aufgabe', 'Task') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
    { key: 'rule', label: L('Regel', 'Rule') },
  ],
  presets: [
    { id: 'mm', label: L('(−3) · (−4)', '(−3) · (−4)'), values: { mode: 'strahl', a: -3, b: -4 } },
    { id: 'pm', label: L('3 · (−4)', '3 · (−4)'), values: { mode: 'strahl', a: 3, b: -4 } },
    { id: 'muster', label: L('Muster mit −2', 'Pattern with −2'), values: { mode: 'muster', a: -2, b: -2 } },
    { id: 'streichen', label: L('Schulden streichen', 'Cancel debts'), values: { mode: 'schulden', st: -20, k: -3, w: -5 } },
    { id: 'div', label: L('−12 : (−3)', '−12 : (−3)'), values: { mode: 'teilen', dd: -12, dv: -3 } },
    { id: 'divpm', label: L('20 : (−4)', '20 : (−4)'), values: { mode: 'teilen', dd: 20, dv: -4 } },
    { id: 'tafel', label: L('Tafel: (−3) · (−4)', 'Table: (−3) · (−4)'), values: { mode: 'tafel', a: -3, b: -4 } },
    { id: 'tafel2', label: L('Tafel: 5 · (−6)', 'Table: 5 · (−6)'), values: { mode: 'tafel', a: 5, b: -6 } },
    { id: 'even', label: L('Vier negative Faktoren', 'Four negative factors'), values: { mode: 'viele', nf: 4, nn: 4, fv: 2 } },
    { id: 'odd', label: L('(−2)⁵: ungerade Hochzahl', '(−2)⁵: odd exponent'), values: { mode: 'viele', nf: 5, nn: 5, fv: 2 } },
    { id: 'mixed', label: L('Gemischt: 3 von 6 negativ', 'Mixed: 3 of 6 negative'), values: { mode: 'viele', nf: 6, nn: 3, fv: 1 } },
    { id: 'night', label: L('Kälteeinbruch: vor 4 Stunden?', 'Cold snap: 4 hours ago?'), values: { mode: 'alltag', ts: 2, rt: -3, hh: -4 } },
    { id: 'warm', label: L('Erwärmung: in 5 Stunden', 'Warming: in 5 hours'), values: { mode: 'alltag', ts: -6, rt: 2, hh: 5 } },
    { id: 'punkt1', label: L('Punkt vor Strich: Aufgabe 1', 'Order of operations: task 1'), values: { mode: 'punkt', ex: 1 } },
    { id: 'punkt7', label: L('Punkt vor Strich: Aufgabe 7', 'Order of operations: task 7'), values: { mode: 'punkt', ex: 7 } },
    { id: 'minusKlammer', label: L('−(3 − 5 + 1)', '−(3 − 5 + 1)'), values: { mode: 'klammer', kf: -1, k1: 3, k2: -5, k3: 1 } },
    { id: 'malKlammer', label: L('−3 · (2 + 4 − 6)', '−3 · (2 + 4 − 6)'), values: { mode: 'klammer', kf: -3, k1: 2, k2: 4, k3: -6 } },
    { id: 'plusKlammer', label: L('+(−4 + 7 − 2): nichts ändert sich', '+(−4 + 7 − 2): nothing changes'), values: { mode: 'klammer', kf: 1, k1: -4, k2: 7, k3: -2 } },
    { id: 'drill', label: L('Üben: Kopfrechnen', 'Practice: mental arithmetic'), values: { mode: 'ueben', dq: 1, da: '' } },
  ],
  strings: {
    de: {
      canvasP: 'Ein Rechenausdruck mit positiven und negativen Zahlen wird Schritt für Schritt nach Punkt vor Strich ausgerechnet',
      canvasK: 'Karten mit den Summanden einer Klammer; beim Auflösen wird jede Karte mit dem Faktor multipliziert und klappt bei negativem Faktor ihr Vorzeichen um',
      pStart: 'Die Aufgabe',
      pDot: 'Punkt vor Strich: Mal und Geteilt zuerst',
      pSigns: 'Rechen- und Vorzeichen zusammenfassen',
      pSum: 'Von links nach rechts addieren',
      pStep: 'Schritt {i} von {n}',
      kBefore: 'Klammer',
      kAfter: 'aufgelöst',
      kRule: 'Jede Zahl in der Klammer wird mit {k} multipliziert.',
      kFlip: 'Minus vor der Klammer: alle Vorzeichen in der Klammer drehen sich um.',
      kKeep: 'Plus vor der Klammer: die Klammer fällt einfach weg.',
      kCheck: 'Probe: {k} · ({s}) = {r}',
      dHint_order: 'Punkt vor Strich: erst Mal und Geteilt, dann Plus und Minus.',
      dHint_bracket: 'Jede Zahl in der Klammer mit dem Faktor multiplizieren.',
      canvas: 'Zahlenstrahl mit Sprüngen für die Rechnung, darunter eine Erklärung und eine Tabelle der Vorzeichenregeln',
      ruleSame: 'gleiche Vorzeichen → Ergebnis positiv',
      ruleDiff: 'verschiedene Vorzeichen → Ergebnis negativ',
      ruleZero: 'Ist ein Faktor 0, ist das Ergebnis 0.',
      ruleZeroDiv: '0 geteilt durch eine Zahl ist 0.',
      divZero: 'nicht erlaubt – durch 0 kann man nicht teilen',
      jumpsLine: '{n} Sprünge der Länge {b}',
      noJump: '0 Sprünge: Ergebnis 0',
      mirror: 'Gegenzahl',
      negFirst: 'a ist negativ → Gegenzahl nehmen',
      posFirst: 'a ist positiv → so bleibt es',
      step: '{d} je Zeile',
      table: 'Vorzeichen',
      first: '1. Zahl',
      second: '2. Zahl',
      before: 'vorher',
      after: 'nachher',
      add: '{n} Karten dazu',
      remove: '{n} Karten weg',
      noCards: 'keine Karte',
      better: 'Das Konto wird um {d} € besser.',
      worse: 'Das Konto wird um {d} € schlechter.',
      same: 'Der Kontostand bleibt gleich.',
      ask: 'Gesucht: Welche Zahl ergibt mal {b} genau {a}?',
      check: 'Probe: {c} · {b} = {a}',
      divNo: 'Keine Zahl ergibt mal 0 genau {a}.',
      divNoZ: 'Mal 0 ergibt jede Zahl 0 – das Ergebnis wäre nicht eindeutig.',
      euro: '{v} €',
      vTitle: '{n} Faktoren, davon {k} negativ',
      vEven: '{k} Minuszeichen – eine gerade Anzahl: Das Produkt ist positiv.',
      vOdd: '{k} Minuszeichen – eine ungerade Anzahl: Das Produkt ist negativ.',
      vPow: 'Gleiche Faktoren: {f} = {p}',
      vStep: 'Zwischenergebnis',
      vFlip: 'Vorzeichen kippt',
      aNow: 'jetzt',
      aThen: '{h} h',
      aText: '{r} °C pro Stunde · {h} h = {d} °C',
      aRes: 'Temperatur dann: {t} °C',
      aPast: 'vorher',
      aFuture: 'nachher',
      tTitle: 'Einmaleins von −6 bis 6',
      dTitle: 'Kopfrechnen',
      dHow: 'Gib das Ergebnis ein und drücke „Prüfen“.',
      dSign: 'Vorzeichen des Produkts? (+ oder −)',
      dOk: 'Richtig!',
      dNo: 'Noch nicht.',
      dSol: 'Lösung: {a}',
      dScore: '{k} von {n} richtig · Serie {s}',
      dHint_mul: 'Erst die Beträge malnehmen, dann das Vorzeichen: gleich → +, verschieden → −.',
      dHint_div: 'Wie beim Malnehmen: gleiche Vorzeichen → +, verschiedene → −.',
      dHint_three: 'Zähle die negativen Faktoren.',
      dHint_pow: 'Gerade Hochzahl → +, ungerade Hochzahl → −.',
      dHint_mix: 'Punkt vor Strich: erst malnehmen, dann addieren.',
      dHint_sign: 'Gerade Anzahl Minuszeichen → +, ungerade → −.',
    },
    en: {
      canvas: 'Number line with jumps for the calculation, below it an explanation and a table of the sign rules',
      ruleSame: 'same signs → result positive',
      ruleDiff: 'different signs → result negative',
      ruleZero: 'If one factor is 0, the result is 0.',
      ruleZeroDiv: '0 divided by a number is 0.',
      divZero: 'not allowed – you cannot divide by 0',
      jumpsLine: '{n} jumps of length {b}',
      noJump: '0 jumps: result 0',
      mirror: 'opposite',
      negFirst: 'a is negative → take the opposite',
      posFirst: 'a is positive → it stays as it is',
      step: '{d} per row',
      table: 'Signs',
      first: '1st number',
      second: '2nd number',
      before: 'before',
      after: 'after',
      add: '{n} cards added',
      remove: '{n} cards removed',
      noCards: 'no card',
      better: 'The account gets better by €{d}.',
      worse: 'The account gets worse by €{d}.',
      same: 'The balance stays the same.',
      ask: 'Wanted: which number times {b} gives exactly {a}?',
      check: 'Check: {c} · {b} = {a}',
      divNo: 'No number times 0 gives exactly {a}.',
      divNoZ: 'Every number times 0 gives 0 – the result would not be unique.',
      euro: '€{v}',
      vTitle: '{n} factors, {k} of them negative',
      vEven: '{k} minus signs – an even number: the product is positive.',
      vOdd: '{k} minus signs – an odd number: the product is negative.',
      vPow: 'Equal factors: {f} = {p}',
      vStep: 'running result',
      vFlip: 'sign flips',
      aNow: 'now',
      aThen: '{h} h',
      aText: '{r} °C per hour · {h} h = {d} °C',
      aRes: 'temperature then: {t} °C',
      aPast: 'earlier',
      aFuture: 'later',
      tTitle: 'Times table from −6 to 6',
      dTitle: 'Mental arithmetic',
      dHow: 'Enter the result and press “Check”.',
      dSign: 'Sign of the product? (+ or −)',
      dOk: 'Correct!',
      dNo: 'Not yet.',
      dSol: 'Solution: {a}',
      dScore: '{k} of {n} correct · streak {s}',
      dHint_mul: 'Multiply the sizes first, then the sign: same → +, different → −.',
      dHint_div: 'As with multiplying: same signs → +, different → −.',
      dHint_three: 'Count the negative factors.',
      dHint_pow: 'Even exponent → +, odd exponent → −.',
      dHint_mix: 'Multiplication before addition.',
      dHint_sign: 'Even number of minus signs → +, odd → −.',
      dHint_order: 'Multiplication and division first, then addition and subtraction.',
      dHint_bracket: 'Multiply every term in the bracket by the factor.',
      canvasP: 'An expression with positive and negative numbers is worked out step by step using the order of operations',
      canvasK: 'Cards with the terms of a bracket; when the bracket is removed each card is multiplied by the factor and flips its sign if the factor is negative',
      pStart: 'The task',
      pDot: 'Multiply and divide first',
      pSigns: 'Combine operation signs and number signs',
      pSum: 'Add from left to right',
      pStep: 'Step {i} of {n}',
      kBefore: 'bracket',
      kAfter: 'removed',
      kRule: 'Every number in the bracket is multiplied by {k}.',
      kFlip: 'Minus in front of the bracket: every sign inside flips.',
      kKeep: 'Plus in front of the bracket: the bracket simply disappears.',
      kCheck: 'Check: {k} · ({s}) = {r}',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const mode = () => p.mode as Mode;
    /** Zahl, negative Zahlen in Klammern (für Rechenausdrücke). */
    const n = (x: number, d = 0) => fmt.num(x === 0 ? 0 : x, d);
    const par = (x: number, d = 0) => (x < 0 ? `(${n(x, d)})` : n(x, d));
    const qDec = (q: number) => (fmt.isExact(q, 0) ? 0 : 2);
    const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
    /** Teilfortschritt: wie weit ist die Animation im Abschnitt [a, b] (0…1)? */
    const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a), 0, 1);

    /** Die beiden Zahlen, deren Vorzeichen die Regel bestimmen. */
    function operands(): [number, number] {
      if (mode() === 'schulden') return [p.k, p.w];
      if (mode() === 'teilen') return [p.dd, p.dv];
      return [p.a, p.b];
    }

    /* ---------- Animation ----------
       Eine Animation pro Ansicht, Fortschritt ta von 0 bis 1. Sie startet beim
       Wechsel der Ansicht, bei einem Beispiel und mit dem Knopf „Abspielen“
       unten in der Leiste. Bei reduzierter Bewegung steht sofort das Endbild. */
    let ta = 1;
    let playing = false;
    const DURATION: Record<Mode, number> = {
      strahl: 4.2,
      muster: 4.5,
      schulden: 3.6,
      teilen: 4.2,
      tafel: 3.2,
      viele: 4.2,
      alltag: 3,
      punkt: 4.5,
      klammer: 2.6,
      ueben: 0.6,
    };
    function startAnim(): void {
      if (prefersReducedMotion()) {
        ta = 1;
        playing = false;
        return;
      }
      ta = 0;
      playing = true;
      if (!ctx.clock.playing) ctx.clock.play();
    }
    function stopAnim(): void {
      ta = 1;
      playing = false;
    }
    // „Abspielen“ in der Leiste: Animation von vorn
    const offClock = ctx.clock.onChange((on) => {
      if (on && !playing) {
        startAnim();
        ctx.requestRender();
      }
    });

    /* Zustand: Kopfrechnen */
    let drill: Drill = makeDrill(1);
    let drRes: boolean | null = null;
    let drTries = 0;
    let drScore = { right: 0, all: 0, streak: 0 };
    let drBad = false;

    /* Punkt vor Strich und Klammern */
    let expr: Expr = makeExpr(1);
    let pStep = 0;
    const kTerms = () => [p.k1, p.k2, p.k3];

    function factors(): number[] {
      const nn = Math.min(p.nn, p.nf);
      return Array.from({ length: p.nf }, (_, i) => (i < nn ? -p.fv : p.fv));
    }

    function updateReadouts(): void {
      if (mode() === 'punkt') {
        ctx.readout('term', expr.steps[0]!);
        ctx.readout('res', `= ${expr.steps[expr.steps.length - 1]}`);
        ctx.readout('rule', ctx.t(NOTE_KEY[expr.notes[pStep]!]));
        return;
      }
      if (mode() === 'klammer') {
        const t = kTerms();
        ctx.readout('term', bracketText(p.kf, t));
        ctx.readout('res', `= ${sumText(expandBracket(p.kf, t))} = ${n(p.kf * (t[0]! + t[1]! + t[2]!))}`);
        ctx.readout('rule', ctx.t(p.kf === -1 ? 'kFlip' : p.kf === 1 ? 'kKeep' : 'kRule').replace('{k}', par(p.kf)));
        return;
      }
      if (mode() === 'tafel') {
        ctx.readout('term', `${par(p.a)} · ${par(p.b)}`);
        ctx.readout('res', `= ${n(p.a * p.b)}`);
        const s0 = sign(p.a) * sign(p.b);
        ctx.readout('rule', s0 === 0 ? ctx.t('ruleZero') : ctx.t(s0 > 0 ? 'ruleSame' : 'ruleDiff'));
        return;
      }
      if (mode() === 'viele') {
        const f = factors();
        ctx.readout('term', f.map((x, i) => (i ? par(x) : n(x))).join(' · '));
        ctx.readout('res', `= ${n(product(f))}`);
        const k = f.filter((x) => x < 0).length;
        ctx.readout('rule', tr(k % 2 === 0 ? 'vEven' : 'vOdd', { k }));
        return;
      }
      if (mode() === 'alltag') {
        ctx.readout('term', tr('aText', { r: par(p.rt), h: par(p.hh), d: n(p.rt * p.hh) }));
        ctx.readout('res', tr('aRes', { t: n(tempAfter(p.ts, p.rt, p.hh)) }));
        const s0 = sign(p.rt) * sign(p.hh);
        ctx.readout('rule', s0 === 0 ? ctx.t('ruleZero') : ctx.t(s0 > 0 ? 'ruleSame' : 'ruleDiff'));
        return;
      }
      if (mode() === 'ueben') {
        ctx.readout('term', drill.task);
        ctx.readout('res', drRes ? (drill.kind === 'sign' ? (drill.answer > 0 ? '+' : '−') : n(drill.answer)) : '–');
        ctx.readout('rule', tr('dScore', { k: drScore.right, n: drScore.all, s: drScore.streak }));
        return;
      }
      const [x, y] = operands();
      let term = '';
      let res = '';
      if (mode() === 'teilen') {
        term = `${n(x)} : ${par(y)}`;
        const q = quotient(x, y);
        res = q === null ? ctx.t('divZero') : `${fmt.rel(q, 2)} ${n(q, qDec(q))}`;
      } else if (mode() === 'schulden') {
        term = `${n(p.st)} + ${par(p.k)} · ${par(p.w)}`;
        res = `= ${tr('euro', { v: n(balanceAfter(p.st, p.k, p.w)) })}`;
      } else {
        term = `${par(x)} · ${par(y)}`;
        res = `= ${n(x * y)}`;
      }
      const s = sign(x) * sign(y);
      const rule = y === 0 && mode() === 'teilen' ? ctx.t('divZero') : s === 0 ? ctx.t(mode() === 'teilen' ? 'ruleZeroDiv' : 'ruleZero') : ctx.t(s > 0 ? 'ruleSame' : 'ruleDiff');
      ctx.readout('term', term);
      ctx.readout('res', term ? res : '');
      ctx.readout('rule', rule);
    }

    /* ---------------- Gemeinsame Gestaltung ---------------- */

    /** Grundschriftgröße: wächst mit der Zeichenfläche, damit nichts winzig wirkt. */
    const baseSize = (W: number, H: number) => clamp(Math.min(W / 46, H / 26), 12, 21);
    const font = (w: number, s: number) => `${w} ${Math.round(s)}px ${ctx.theme.font}`;
    /** Farbe nach Vorzeichen: positiv blau, negativ rot, null grau. */
    const colOf = (v: number) => (v > 0 ? ctx.theme.series[0]! : v < 0 ? ctx.theme.series[1]! : ctx.theme.muted);

    /** Text, der bei Platzmangel kleiner wird statt über den Rand zu laufen. */
    function fitText(g: CanvasRenderingContext2D, t: string, x: number, y: number, maxW: number, weight: number, size: number, color: string, align: CanvasTextAlign = 'left'): void {
      g.font = font(weight, size);
      const w = g.measureText(t).width;
      const s = w > maxW ? Math.max(10, (size * maxW) / w) : size;
      text(g, t, x, y, { font: font(weight, s), color, align });
    }

    /** Wie fitText, bricht aber auf mehrere Zeilen um, wenn der Satz auch in 11 px nicht passt (schmale Bühne). */
    function fitWrap(g: CanvasRenderingContext2D, t: string, x: number, y: number, maxW: number, weight: number, size: number, color: string): number {
      g.font = font(weight, size);
      const w = g.measureText(t).width;
      if (w <= maxW || (size * maxW) / w >= 11) {
        fitText(g, t, x, y, maxW, weight, size, color, 'center');
        return 0;
      }
      const fs = Math.max(11, Math.min(size, 13));
      g.font = font(weight, fs);
      const lines: string[] = [];
      let line = '';
      for (const word of t.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (line && g.measureText(next).width > maxW) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      if (line) lines.push(line);
      // erste Zeile an der Stelle der einzeiligen Fassung, weitere darunter
      lines.forEach((l, i) => text(g, l, x, y + i * fs * 1.3, { font: font(weight, fs), color }));
      return (lines.length - 1) * fs * 1.3;
    }

    /** Kärtchen mit Zahl (Faktoren, Summanden). */
    function numberCard(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, label: string, col: string, opts: { alpha?: number; strong?: boolean } = {}): void {
      const th = ctx.theme;
      const a = opts.alpha ?? 1;
      g.save();
      g.globalAlpha = a;
      softShadow(g, th.dark, 10, 3);
      roundRect(g, x, y, w, h, Math.min(14, h * 0.22));
      g.fillStyle = th.dark ? '#18202c' : '#ffffff';
      g.fill();
      g.restore();
      g.save();
      g.globalAlpha = a;
      roundRect(g, x, y, w, h, Math.min(14, h * 0.22));
      g.fillStyle = withAlpha(col, opts.strong ? 0.2 : 0.1);
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = opts.strong ? 2.5 : 1.6;
      g.stroke();
      g.restore();
      g.save();
      g.globalAlpha = a;
      fitText(g, label, x + w / 2, y + h / 2 + 1, w - 10, 800, Math.min(h * 0.46, w * 0.42), col, 'center');
      g.restore();
    }

    /** Punkt mit weißem Rand (Position auf dem Zahlenstrahl). */
    function dot(g: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = ctx.theme.bg;
      g.lineWidth = 2.5;
      g.stroke();
    }

    /* ---------------- Zahlenstrahl-Ansichten ---------------- */

    function niceRange(vals: number[]): number {
      const m = Math.max(6, ...vals.map((v) => Math.abs(v))) + 1;
      if (m <= 10) return Math.ceil(m / 2) * 2;
      if (m <= 20) return Math.ceil(m / 4) * 4;
      return Math.ceil(m / 10) * 10;
    }

    interface Jump {
      from: number;
      to: number;
    }
    interface Scene {
      jumps: Jump[];
      mirror: Jump | null;
      result: number | null;
      start: number;
      extra: number[];
      label: string;
      col: string;
    }

    function scene(): Scene {
      const th = ctx.theme;
      if (mode() === 'schulden') {
        const step = p.k < 0 ? -p.w : p.w;
        const js = Array.from({ length: Math.abs(p.k) }, (_, i) => ({ from: p.st + i * step, to: p.st + (i + 1) * step }));
        const d = p.k * p.w;
        return { jumps: js, mirror: null, result: balanceAfter(p.st, p.k, p.w), start: p.st, extra: [p.st], label: (step > 0 ? '+' : '') + n(step), col: d >= 0 ? th.series[2]! : th.series[1]! };
      }
      if (mode() === 'muster') {
        const rows = patternRows(p.b, Math.max(3, p.a), Math.min(-3, p.a));
        return { jumps: [], mirror: null, result: p.a * p.b || 0, start: 0, extra: rows.map((r) => r.value), label: '', col: th.series[0]! };
      }
      let a = p.a;
      let b = p.b;
      if (mode() === 'teilen') {
        const q = quotient(p.dd, p.dv);
        if (q === null) return { jumps: [], mirror: null, result: null, start: 0, extra: [p.dd], label: '', col: th.series[0]! };
        a = p.dv;
        b = q;
      }
      const js = jumps(a, b);
      const end = Math.abs(a) * b;
      const mirror = a < 0 && end !== 0 ? { from: end, to: -end } : null;
      return { jumps: js, mirror, result: a * b === 0 ? 0 : a * b, start: 0, extra: [end], label: par(b, mode() === 'teilen' ? qDec(b) : 0), col: th.series[0]! };
    }

    const sceneHasMirror = () => (mode() === 'strahl' && p.a < 0 && p.b !== 0) || (mode() === 'teilen' && p.dv < 0 && p.dd !== 0);

    /** Zahlenstrahl mit Sprüngen und beweglichem Punkt. */
    function drawNumberLine(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
      const th = ctx.theme;
      const sc = scene();
      const R = niceRange([...sc.extra, sc.result ?? 0, sc.start, ...sc.jumps.map((j) => j.to)]);
      const x0 = r.x + S;
      const x1 = r.x + r.w - S * 1.4;
      const lineY = r.y + r.h * (sceneHasMirror() ? 0.52 : 0.62);
      const px = (v: number) => x0 + ((v + R) / (2 * R)) * (x1 - x0);
      const unit = (x1 - x0) / (2 * R);

      // Strahl mit Pfeil
      g.strokeStyle = th.axis;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x0 - S * 0.5, lineY);
      g.lineTo(x1 + S * 0.6, lineY);
      g.stroke();
      drawArrowHead(g, x1 + S * 1.0, lineY, 0, S * 0.75, th.axis);
      // Positive und negative Hälfte zart einfärben
      g.fillStyle = withAlpha(th.series[1]!, th.dark ? 0.1 : 0.06);
      g.fillRect(x0, lineY - S * 0.35, px(0) - x0, S * 0.7);
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.1 : 0.06);
      g.fillRect(px(0), lineY - S * 0.35, x1 - px(0), S * 0.7);
      g.font = font(500, S * 0.8);
      const labW = g.measureText(n(-R)).width + S * 0.6;
      const steps = [1, 2, 4, 5, 10, 20];
      const labStep = steps.find((s) => s * unit >= labW) ?? 20;
      for (let v = -R; v <= R; v++) {
        const big = v % labStep === 0;
        if (!big && unit < 6) continue;
        g.strokeStyle = big ? th.axis : withAlpha(th.axis, 0.4);
        g.lineWidth = v === 0 ? 2.5 : big ? 1.5 : 1;
        const tl = v === 0 ? S * 0.6 : big ? S * 0.4 : S * 0.22;
        g.beginPath();
        g.moveTo(px(v), lineY - tl);
        g.lineTo(px(v), lineY + tl);
        g.stroke();
        if (big) text(g, n(v), px(v), lineY + S * 1.25, { font: font(v === 0 ? 800 : 500, S * 0.8), color: v === 0 ? th.text : th.muted });
      }

      // Muster: die Ergebnisse der Tabelle erscheinen nacheinander
      if (mode() === 'muster') {
        const rows = patternRows(p.b, Math.max(3, p.a), Math.min(-3, p.a));
        const shown = u >= 1 ? rows.length : Math.max(1, Math.floor(u * rows.length) + 1);
        rows.forEach((row, i) => {
          if (i >= shown) return;
          const cur = i === shown - 1;
          dot(g, px(row.value), lineY, cur ? S * 0.5 : S * 0.32, withAlpha(colOf(row.a), cur ? 1 : 0.45));
          if (i > 0 && p.b !== 0 && i < shown) {
            // kleiner Pfeil: von Zeile zu Zeile um −b weiter
            const a0 = px(rows[i - 1]!.value);
            const b0 = px(row.value);
            const h = Math.min(r.h * 0.22, 6 + Math.abs(b0 - a0) * 0.3);
            g.strokeStyle = withAlpha(th.series[2]!, 0.8);
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(a0, lineY - 4);
            g.quadraticCurveTo((a0 + b0) / 2, lineY - 4 - 2 * h, b0, lineY - 4);
            g.stroke();
          }
        });
        const last = rows[shown - 1]!;
        const lx = clamp(px(last.value), r.x + S * 5, r.x + r.w - S * 5);
        text(g, `${par(last.a)} · ${par(p.b)} = ${n(last.value)}`, lx, r.y + S * 0.4, { font: font(800, S * 1.1), color: colOf(last.value) });
        return;
      }

      // Start- und Endmarke im Schuldenmodell
      if (mode() === 'schulden') {
        dot(g, px(sc.start), lineY, S * 0.38, th.muted);
        text(g, ctx.t('before'), px(sc.start), lineY + S * 2.4, { font: font(600, S * 0.75), color: th.muted });
      }

      // Sprünge: erscheinen nacheinander, ein Punkt hüpft mit
      const nj = sc.jumps.length;
      const jumpEnd = sc.mirror ? 0.68 : 1;
      const uj = seg(u, 0, jumpEnd);
      const maxH = r.h * 0.5;
      let mover = null as [number, number] | null;
      const faded = sc.mirror !== null && u > jumpEnd;
      for (let i = 0; i < nj; i++) {
        const j = sc.jumps[i]!;
        const local = clamp(uj * nj - i, 0, 1);
        if (local <= 0) continue;
        const a = px(j.from);
        const b = px(j.to);
        const h = Math.min(maxH, S * 0.6 + Math.abs(b - a) * 0.42);
        const col = faded ? withAlpha(sc.col, 0.35) : sc.col;
        g.strokeStyle = col;
        g.lineWidth = Math.max(2, S * 0.14);
        g.beginPath();
        // Bogen nur bis zum aktuellen Fortschritt zeichnen
        const N = 24;
        for (let k = 0; k <= N * local; k++) {
          const t = k / N;
          const x = a + (b - a) * t;
          const y = lineY - 3 - 4 * h * t * (1 - t);
          if (k === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        if (local >= 1) {
          drawArrowHead(g, b, lineY - 3, Math.atan2(4 * h, b - a), S * 0.6, col);
        } else mover = [a + (b - a) * local, lineY - 3 - 4 * h * local * (1 - local)];
        if (i === 0 && sc.label) text(g, sc.label, (a + b) / 2, lineY - h - S * 0.9, { font: font(800, S * 0.95), color: col });
      }
      if (!mover && nj > 0 && u <= jumpEnd) mover = [px(sc.jumps[Math.min(nj - 1, Math.floor(uj * nj))]!.to), lineY];

      // Spiegeln an der Null (Gegenzahl)
      if (sc.mirror && u > jumpEnd) {
        const um = ease.inOutCubic(seg(u, jumpEnd, 0.95));
        const a = px(sc.mirror.from);
        const b = px(sc.mirror.to);
        const h = Math.min(r.h * 0.14, S * 0.8 + Math.abs(b - a) * 0.08);
        const yb = lineY + S * 2.1;
        // senkrechte Hilfsstriche von den Punkten zum Bogen
        g.strokeStyle = withAlpha(th.series[1]!, 0.45);
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(a, lineY + S * 1.9);
        g.lineTo(a, yb);
        g.moveTo(b, lineY + S * 1.9);
        g.lineTo(b, yb);
        g.stroke();
        g.strokeStyle = th.series[1]!;
        g.lineWidth = Math.max(2, S * 0.13);
        g.setLineDash([S * 0.45, S * 0.3]);
        g.beginPath();
        const N = 30;
        for (let k = 0; k <= N * um; k++) {
          const t = k / N;
          const x = a + (b - a) * t;
          const y = yb + 4 * h * t * (1 - t);
          if (k === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        g.setLineDash([]);
        if (um >= 1) {
          const ang = Math.atan2(-4 * h, b - a);
          drawArrowHead(g, b, yb, ang, S * 0.6, th.series[1]!);
          text(g, ctx.t('mirror'), (a + b) / 2, yb + h + S * 0.95, { font: font(700, S * 0.8), color: th.series[1]! });
        } else mover = [a + (b - a) * um, yb + 4 * h * um * (1 - um)];
        dot(g, px(sc.mirror.from), lineY, S * 0.32, withAlpha(sc.col, 0.5));
      }

      // Ergebnis
      if (sc.result !== null && u >= 1) {
        const col = colOf(mode() === 'schulden' ? sc.result - sc.start : sc.result);
        dot(g, px(sc.result), lineY, S * 0.5, col);
        const lab = mode() === 'schulden' ? tr('euro', { v: n(sc.result) }) : n(sc.result);
        g.save();
        roundRect(g, px(sc.result) - S * 1.6, lineY - S * 2.75, S * 3.2, S * 1.5, S * 0.4);
        g.fillStyle = col;
        g.fill();
        g.restore();
        fitText(g, lab, px(sc.result), lineY - S * 2, S * 3, 800, S * 0.95, textOn(col, th), 'center');
        if (mode() === 'schulden') text(g, ctx.t('after'), px(sc.result), lineY + S * 2.4, { font: font(700, S * 0.75), color: th.text });
      } else if (mover) dot(g, mover[0], mover[1], S * 0.42, sc.col);
    }

    /** Erklärung zur Rechnung in einer Karte, Zeilen erscheinen mit der Animation. */
    function drawExplain(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
      const th = ctx.theme;
      drawCard(g, r, th, th.series[0]);
      const lines: { t: string; c: string; b?: boolean; at: number }[] = [];
      if (mode() === 'strahl') {
        const a = p.a;
        const b = p.b;
        const neg = a < 0;
        lines.push({ t: a === 0 ? ctx.t('noJump') : tr('jumpsLine', { n: Math.abs(a), b: par(b) }), c: th.text, at: 0 });
        if (a !== 0) lines.push({ t: `${Math.abs(a)} · ${par(b)} = ${n(Math.abs(a) * b)}`, c: colOf(Math.abs(a) * b), b: true, at: neg ? 0.6 : 0.9 });
        if (a !== 0) lines.push({ t: ctx.t(neg ? 'negFirst' : 'posFirst'), c: th.muted, at: neg ? 0.7 : 0.95 });
        if (neg) lines.push({ t: `${par(a)} · ${par(b)} = ${n(a * b)}`, c: colOf(a * b), b: true, at: 0.97 });
      } else if (mode() === 'teilen') {
        const q = quotient(p.dd, p.dv);
        lines.push({ t: `${n(p.dd)} : ${par(p.dv)} = ?`, c: th.text, b: true, at: 0 });
        if (p.dv === 0) {
          lines.push({ t: ctx.t('divZero'), c: th.series[1]!, at: 0 });
          lines.push({ t: p.dd === 0 ? ctx.t('divNoZ') : tr('divNo', { a: n(p.dd) }), c: th.muted, at: 0 });
        } else if (q !== null) {
          const d = qDec(q);
          lines.push({ t: tr('ask', { b: par(p.dv), a: n(p.dd) }), c: th.muted, at: 0 });
          lines.push({ t: tr('check', { c: par(q, d), b: par(p.dv), a: n(p.dd) }), c: th.text, at: 0.7 });
          lines.push({ t: `${n(p.dd)} : ${par(p.dv)} ${fmt.rel(q, 2)} ${n(q, d)}`, c: colOf(q), b: true, at: 0.97 });
        }
      }
      const pad = S * 1.1;
      const lh = Math.min(S * 2.1, (r.h - pad * 2) / Math.max(lines.length, 1));
      const y0 = r.y + (r.h - lh * lines.length) / 2 + lh / 2;
      lines.forEach((l, i) => {
        if (u < l.at) return;
        fitText(g, l.t, r.x + pad, y0 + lh * i, r.w - pad * 2, l.b ? 800 : 500, l.b ? S * 1.25 : S, l.c);
      });
    }

    /** Zahlenmuster: Zeilen erscheinen nacheinander, die Änderung steht daneben. */
    function drawPattern(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
      const th = ctx.theme;
      drawCard(g, r, th, th.series[0]);
      const rows = patternRows(p.b, Math.max(3, p.a), Math.min(-3, p.a));
      const shown = u >= 1 ? rows.length : Math.max(1, Math.floor(u * rows.length) + 1);
      const pad = S * 0.6;
      const rh = Math.min(S * 1.9, (r.h - pad * 2) / rows.length);
      const size = Math.min(S * 1.05, rh * 0.62);
      const y0 = r.y + (r.h - rh * rows.length) / 2;
      const xEq = r.x + r.w * 0.5;
      rows.forEach((row, i) => {
        if (i >= shown) return;
        const y = y0 + rh * (i + 0.5);
        const sel = row.a === p.a && u >= 1;
        const cur = i === shown - 1 && u < 1;
        if (sel || cur) {
          g.fillStyle = withAlpha(colOf(row.a), 0.14);
          roundRect(g, r.x + pad, y - rh / 2 + 1, r.w - pad * 2, rh - 2, 6);
          g.fill();
        }
        const col = row.a < 0 ? th.series[1]! : th.text;
        text(g, `${par(row.a)} · ${par(p.b)}`, xEq - size * 0.4, y, { font: font(sel ? 800 : 600, size), color: col, align: 'right' });
        text(g, `= ${n(row.value)}`, xEq, y, { font: font(sel ? 800 : 600, size), color: colOf(row.value) === th.muted ? th.muted : col, align: 'left' });
        if (i > 0 && p.b !== 0) {
          const xs = r.x + r.w - pad - S * 0.4;
          text(g, (p.b < 0 ? '+' : '−') + n(Math.abs(p.b)), xs, y - rh / 2, { font: font(700, size * 0.85), color: th.series[2]!, align: 'right' });
        }
        if (row.a === 0 && i < rows.length - 1) {
          g.strokeStyle = withAlpha(th.text, 0.25);
          g.lineWidth = 1;
          g.setLineDash([4, 4]);
          g.beginPath();
          g.moveTo(r.x + pad, y + rh / 2);
          g.lineTo(r.x + r.w - pad, y + rh / 2);
          g.stroke();
          g.setLineDash([]);
        }
      });
    }

    /** Schuldscheine bzw. Guthabenkarten, die dazukommen oder weggenommen werden. */
    function drawCards(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
      const th = ctx.theme;
      drawCard(g, r, th, th.series[3]);
      const k = p.k;
      const w = p.w;
      const pad = S * 1.1;
      const head = k === 0 ? ctx.t('noCards') : tr(k > 0 ? 'add' : 'remove', { n: Math.abs(k) });
      fitText(g, head, r.x + pad, r.y + pad + S * 0.5, r.w - pad * 2, 800, S * 1.05, k < 0 ? th.series[3]! : th.series[2]!);
      const m = Math.abs(k);
      const cw = Math.min(S * 4.4, (r.w - pad * 2 - (m - 1) * S * 0.5) / Math.max(1, m));
      const ch = Math.min(cw * 0.66, r.h * 0.32);
      const cy = r.y + pad + S * 1.5;
      const colCard = colOf(w);
      for (let i = 0; i < m; i++) {
        const x = r.x + pad + i * (cw + S * 0.5);
        const local = clamp(u * m - i, 0, 1);
        if (k > 0) {
          // neue Karte gleitet hinein
          if (local <= 0) continue;
          numberCard(g, x, cy - (1 - ease.outCubic(local)) * S * 2, cw, ch, tr('euro', { v: (w > 0 ? '+' : '') + n(w) }), colCard, { alpha: local });
        } else {
          // Karte wird durchgestrichen und blasser
          numberCard(g, x, cy, cw, ch, tr('euro', { v: (w > 0 ? '+' : '') + n(w) }), colCard, { alpha: 1 - 0.5 * local });
          if (local > 0) {
            g.strokeStyle = th.series[3]!;
            g.lineWidth = Math.max(2.5, S * 0.18);
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(x + S * 0.4, cy + ch - S * 0.4);
            g.lineTo(x + S * 0.4 + (cw - S * 0.8) * local, cy + ch - S * 0.4 - (ch - S * 0.8) * local);
            g.stroke();
            g.lineCap = 'butt';
          }
        }
      }
      if (u < 1) return;
      const d = k * w;
      const msg = d === 0 ? ctx.t('same') : tr(d > 0 ? 'better' : 'worse', { d: n(Math.abs(d)) });
      const y2 = cy + ch + S * 1.7;
      fitText(g, `${par(k)} · ${par(w)} = ${n(d)}`, r.x + pad, y2, r.w - pad * 2, 800, S * 1.25, colOf(d));
      fitText(g, msg, r.x + pad, y2 + S * 1.7, r.w - pad * 2, 500, S, th.muted);
    }

    /** Vorzeichentabelle: Zeile = erste Zahl, Spalte = zweite Zahl. */
    function drawSignTable(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, show: boolean): void {
      const th = ctx.theme;
      drawCard(g, r, th);
      const [x, y] = operands();
      const op = mode() === 'teilen' ? ':' : '·';
      const valid = !(mode() === 'teilen' && y === 0) && x !== 0 && y !== 0;
      const sx = sign(x);
      const sy = sign(y);
      const pad = S * 0.8;
      text(g, ctx.t('table'), r.x + r.w / 2, r.y + pad + S * 0.4, { font: font(700, S * 0.9), color: th.muted });
      const top = r.y + pad + S * 1.3;
      const cs = Math.min((r.w - pad * 2) / 3, (r.y + r.h - pad - top) / 3);
      const gx = r.x + (r.w - 3 * cs) / 2;
      const gy = top + (r.y + r.h - pad - top - 3 * cs) / 2;
      const cells = [
        ['', '+', '−'],
        ['+', '+', '−'],
        ['−', '−', '+'],
      ];
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const cx = gx + j * cs;
          const cy = gy + i * cs;
          if (i === 0 && j === 0) {
            text(g, op, cx + cs / 2, cy + cs / 2, { font: font(800, cs * 0.5), color: th.muted });
            continue;
          }
          const head = i === 0 || j === 0;
          const val = cells[i]![j]!;
          const pos = val === '+';
          const col = pos ? th.series[0]! : th.series[1]!;
          const hit = show && valid && i > 0 && j > 0 && (i === 1 ? 1 : -1) === sx && (j === 1 ? 1 : -1) === sy;
          const hitRow = show && i > 0 && j === 0 && x !== 0 && (i === 1 ? 1 : -1) === sx;
          const hitCol = show && j > 0 && i === 0 && y !== 0 && (j === 1 ? 1 : -1) === sy;
          roundRect(g, cx + 3, cy + 3, cs - 6, cs - 6, Math.min(10, cs * 0.2));
          g.fillStyle = hit ? col : head ? withAlpha(th.text, hitRow || hitCol ? 0.16 : 0.05) : withAlpha(col, 0.1);
          g.fill();
          text(g, val, cx + cs / 2, cy + cs / 2 + 1, { font: font(800, cs * 0.46), color: hit ? textOn(col, th) : head ? th.text : col });
        }
      }
    }

    function drawLineViews(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
      const S = baseSize(W, H);
      const narrow = W < 560;
      const m = S * 0.9;
      const lineR = { x: m, y: m, w: W - 2 * m, h: H * (narrow ? 0.34 : 0.44) };
      drawNumberLine(g, lineR, S, u);
      const top = lineR.y + lineR.h + S * (mode() === 'schulden' || mode() === 'muster' ? 0.6 : 1.4);
      const bottom = H - m;
      if (narrow) {
        const tableH = Math.min(S * 9, (bottom - top) * 0.42);
        const main = { x: m, y: top, w: W - 2 * m, h: bottom - top - tableH - S * 0.8 };
        drawMain(g, main, S, u);
        drawSignTable(g, { x: m + (W - 2 * m) * 0.2, y: bottom - tableH, w: (W - 2 * m) * 0.6, h: tableH }, S, u >= 1);
      } else {
        const tw = Math.min(S * 12, (W - 2 * m) * 0.3);
        drawMain(g, { x: m, y: top, w: W - 2 * m - tw - S, h: bottom - top }, S, u);
        drawSignTable(g, { x: W - m - tw, y: top, w: tw, h: bottom - top }, S, u >= 1);
      }
    }

    function drawMain(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, S: number, u: number): void {
      if (mode() === 'muster') drawPattern(g, r, S, u);
      else if (mode() === 'schulden') drawCards(g, r, S, u);
      else drawExplain(g, r, S, u);
    }

    /* ---------- Einmaleins-Tafel ---------- */
    function drawTafel(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
      const th = ctx.theme;
      const S = baseSize(W, H);
      const narrow = W < 560;
      const N = 6;
      const cells = 2 * N + 2;
      const m = S * 0.8;
      // Tafel links (bzw. oben), Erklärung rechts (bzw. unten)
      const sideW = narrow ? 0 : Math.min(S * 15, W * 0.34);
      const areaW = W - 2 * m - (narrow ? 0 : sideW + S);
      const areaH = narrow ? H * 0.68 : H - 2 * m - S * 1.6;
      const cs = Math.min(areaW / cells, areaH / cells);
      const gx = m + (areaW - cells * cs) / 2;
      const gy = m + S * 1.6 + (areaH - cells * cs) / 2;
      text(g, ctx.t('tTitle'), gx + (cells * cs) / 2, m + S * 0.6, { font: font(800, S * 1.05), color: th.text });
      const fsz = clamp(cs * 0.42, 9, S * 1.05);
      // Viertel erscheinen nacheinander: + · +, − · −, + · −, − · +
      const quarterAt = (a: number, b: number) => (a > 0 && b > 0 ? 0 : a < 0 && b < 0 ? 0.22 : a > 0 && b < 0 ? 0.44 : 0.66);
      for (let i = 0; i < cells; i++) {
        for (let j = 0; j < cells; j++) {
          const a = N - (i - 1);
          const b = j - 1 - N;
          const x = gx + j * cs;
          const y = gy + i * cs;
          if (i === 0 && j === 0) {
            text(g, '·', x + cs / 2, y + cs / 2, { font: font(800, fsz * 1.4), color: th.muted });
            continue;
          }
          if (i === 0 || j === 0) {
            const v = i === 0 ? b : a;
            const sel = (i === 0 && b === p.b) || (j === 0 && a === p.a);
            roundRect(g, x + 1, y + 1, cs - 2, cs - 2, Math.min(6, cs * 0.2));
            g.fillStyle = sel ? withAlpha(th.text, 0.2) : withAlpha(th.text, 0.06);
            g.fill();
            text(g, n(v), x + cs / 2, y + cs / 2 + 1, { font: font(800, fsz), color: colOf(v) === th.muted ? th.text : colOf(v) });
            continue;
          }
          const v = a * b;
          const appear = v === 0 ? 1 : seg(u, quarterAt(a, b), quarterAt(a, b) + 0.2);
          const sel = a === p.a && b === p.b;
          const line = a === p.a || b === p.b;
          const col = colOf(v);
          roundRect(g, x + 1, y + 1, cs - 2, cs - 2, Math.min(5, cs * 0.18));
          g.fillStyle = v === 0 ? withAlpha(th.text, 0.04) : withAlpha(col, (sel && u >= 1 ? 1 : line ? 0.24 : 0.11) * appear);
          g.fill();
          if (appear > 0.05 && (cs > 21 || sel)) {
            g.save();
            g.globalAlpha = appear;
            text(g, n(v), x + cs / 2, y + cs / 2 + 1, { font: font(sel ? 800 : 600, fsz), color: sel && u >= 1 ? textOn(col, th) : v === 0 ? th.muted : col });
            g.restore();
          }
        }
      }
      // Erklärung der vier Viertel
      const box = narrow ? { x: m, y: gy + cells * cs + S, w: W - 2 * m, h: H - (gy + cells * cs + S) - m } : { x: W - m - sideW, y: gy, w: sideW, h: cells * cs };
      if (box.h < S * 4) return;
      drawCard(g, box, th, th.series[0]);
      const pad = S;
      const rules: [string, number, number][] = [
        ['+ · + = +', 1, 0],
        ['− · − = +', 1, 0.22],
        ['+ · − = −', -1, 0.44],
        ['− · + = −', -1, 0.66],
      ];
      const eq = `${par(p.a)} · ${par(p.b)} = ${n(p.a * p.b)}`;
      if (narrow) {
        const cw = (box.w - pad * 2) / 2;
        rules.forEach(([t, s0, at], i) => {
          if (u < at) return;
          text(g, t, box.x + pad + cw * (i % 2) + cw / 2, box.y + pad + S * 0.6 + Math.floor(i / 2) * S * 1.6, { font: font(800, S), color: colOf(s0) });
        });
        if (u >= 1) fitText(g, eq, box.x + box.w / 2, box.y + box.h - pad - S * 0.4, box.w - pad * 2, 800, S * 1.3, colOf(p.a * p.b), 'center');
        return;
      }
      const lh = Math.min(S * 2.2, (box.h - pad * 2) / 7);
      rules.forEach(([t, s0, at], i) => {
        if (u < at) return;
        text(g, t, box.x + pad, box.y + pad + lh * (i + 0.5), { font: font(800, S * 1.15), color: colOf(s0), align: 'left' });
      });
      if (u >= 1) {
        const y = box.y + pad + lh * 5.2;
        g.strokeStyle = withAlpha(th.text, 0.12);
        g.beginPath();
        g.moveTo(box.x + pad, y - lh * 0.6);
        g.lineTo(box.x + box.w - pad, y - lh * 0.6);
        g.stroke();
        fitText(g, eq, box.x + pad, y, box.w - pad * 2, 800, S * 1.35, colOf(p.a * p.b));
        const s0 = sign(p.a) * sign(p.b);
        fitText(g, s0 === 0 ? ctx.t('ruleZero') : ctx.t(s0 > 0 ? 'ruleSame' : 'ruleDiff'), box.x + pad, y + lh, box.w - pad * 2, 500, S * 0.85, th.muted);
      }
    }

    /* ---------- Viele Faktoren ---------- */
    function drawViele(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
      const th = ctx.theme;
      const S = baseSize(W, H);
      const f = factors();
      const parts = partialProducts(f);
      const k = f.filter((x) => x < 0).length;
      const m = S;
      text(g, tr('vTitle', { n: f.length, k }), W / 2, m + S * 0.5, { font: font(800, S * 1.05), color: th.text });
      const gap = S * 1.4;
      const cw = Math.min(S * 6, H * 0.2, (W - 2 * m - (f.length - 1) * gap) / f.length);
      const ch = cw * 0.78;
      const total = f.length * cw + (f.length - 1) * gap;
      const x0 = (W - total) / 2;
      const y0 = H * 0.16;
      const shown = u >= 1 ? f.length : Math.floor(u * f.length * 1.0001);
      // Faktoren
      f.forEach((x, i) => {
        const cx = x0 + i * (cw + gap);
        numberCard(g, cx, y0, cw, ch, n(x), colOf(x), { strong: i < shown && x < 0 });
        if (i > 0) text(g, '·', cx - gap / 2, y0 + ch / 2, { font: font(800, S * 1.3), color: th.muted });
      });
      // Zwischenergebnisse und Vorzeichen-Schalter darunter
      const yP = y0 + ch + S * 2.2;
      text(g, ctx.t('vStep'), x0, yP - S * 1.2, { font: font(600, S * 0.75), color: th.muted, align: 'left' });
      f.forEach((x, i) => {
        if (i >= shown) return;
        const cx = x0 + i * (cw + gap) + cw / 2;
        const v = parts[i]!;
        const col = colOf(v);
        const pw = Math.min(cw, S * 4.2);
        roundRect(g, cx - pw / 2, yP, pw, S * 1.8, S * 0.9);
        g.fillStyle = withAlpha(col, 0.14);
        g.fill();
        fitText(g, n(v), cx, yP + S * 0.92, pw - 6, 800, S * 1.05, col, 'center');
        if (x < 0 && i > 0) {
          // Passt der Hinweis nicht unter ein Kärtchen, stehen benachbarte Hinweise versetzt in zwei Reihen
          const flip = `⇅ ${ctx.t('vFlip')}`;
          g.font = font(600, Math.max(11, S * 0.72));
          const wide = g.measureText(flip).width > cw + gap * 0.9;
          const stagger = wide && i % 2 === 0 ? S * 1.15 : 0;
          fitText(g, flip, cx, yP + S * 2.6 + stagger, wide ? 2 * (cw + gap) - 8 : cw + gap * 0.6, 600, S * 0.72, th.series[1]!, 'center');
        }
      });
      // Ergebnis groß, wenn alle Faktoren verrechnet sind
      if (u < 1) return;
      const res = product(f);
      const yR = Math.min(H * 0.74, yP + S * 6.5);
      text(g, `= ${n(res)}`, W / 2, yR, { font: font(800, S * 2.3), color: colOf(res) });
      const extra = fitWrap(g, tr(k % 2 === 0 ? 'vEven' : 'vOdd', { k }), W / 2, yR + S * 2.1, W - 2 * m, 600, S, th.text);
      if (k === f.length || k === 0) {
        const b = f[0]!;
        const sup = String(f.length).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
        fitText(g, tr('vPow', { f: `${par(b)}${sup}`, p: n(res) }), W / 2, yR + S * 3.6 + extra, W - 2 * m, 500, S * 0.9, th.muted, 'center');
      }
    }

    /* ---------- Alltag: Temperatur ---------- */
    let thermoDark: { img: HTMLImageElement; shade: string; canvas: HTMLCanvasElement } | undefined;

    /**
     * Außenthermometer als Foto (256 × 768, unbeschnitten). Hauptstriche bei
     * Bildzeile 147,5 … 610 im Abstand 38,54; ein Hauptstrich ist ein Gitterschritt
     * der Grafik (5 bzw. 10 °C), der unterste die untere Grenze. Die Säule entsteht
     * aus dem Foto selbst: über Zeile 296 (Säulenende im Foto) wird eine Zeile Flüssigkeit
     * (Zeile 450) gestreckt, darunter eine Zeile leeres Glas (Zeile 250); Röhre x = 118 … 138.
     */
    function drawThermoPhoto(g: CanvasRenderingContext2D, photo: HTMLImageElement, cx: number, maxW: number, top: number, bottom: number, T: number, lo: number, tStep: number, lab: string, S: number): void {
      const th = ctx.theme;
      let src: CanvasImageSource = photo;
      if (th.dark) {
        const shade = withAlpha(th.bg, 0.45);
        if (thermoDark?.img !== photo || thermoDark.shade !== shade) {
          const { canvas, g: tg } = offscreenCanvas(256, 768, 1);
          tg.drawImage(photo, 0, 0, 256, 768);
          tg.globalCompositeOperation = 'source-atop';
          tg.fillStyle = shade;
          tg.fillRect(0, 0, 256, 768);
          thermoDark = { img: photo, shade, canvas };
        }
        src = thermoDark.canvas;
      }
      const k = Math.min(maxW / 256, (bottom - top) / 768);
      const x = cx - 128 * k;
      const y = bottom - 768 * k;
      g.drawImage(src, x, y, 256 * k, 768 * k);
      const row = (t: number) => 610 - ((t - lo) / tStep) * 38.54;
      const level = clamp(row(T), 100, 626);
      if (level > 296) g.drawImage(src, 118, 250, 20, 1, x + 118 * k, y + 296 * k, 20 * k, (level - 296) * k);
      else g.drawImage(src, 118, 450, 20, 1, x + 118 * k, y + level * k, 20 * k, (296 - level) * k);
      // 0 °C am passenden Strich, links neben dem Schild
      const r0 = row(0);
      if (r0 >= 140 && r0 <= 616) text(g, `${n(0)} °C`, x + 34 * k, y + r0 * k, { font: font(700, S * 0.7), color: th.series[0]!, align: 'right' });
      text(g, lab, cx, y - S * 0.6, { font: font(800, S), color: th.text });
    }

    function drawAlltag(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
      const th = ctx.theme;
      const S = baseSize(W, H);
      const narrow = W < 560;
      const m = S;
      const thermoW = narrow ? 0 : S * 5;
      const x0 = m + S * 2.6;
      const x1 = W - m - thermoW - (narrow ? 0 : S * 1.5);
      const yTop = m + S * 2.6;
      const yAx = H - m - S * 3;
      const tAt = (h: number) => tempAfter(p.ts, p.rt, h);
      const vals = [-6, 6].map(tAt).concat([p.ts, 0]);
      const lo = Math.floor((Math.min(...vals) - 2) / 5) * 5;
      const hi = Math.ceil((Math.max(...vals) + 2) / 5) * 5;
      const px = (h: number) => x0 + ((h + 6) / 12) * (x1 - x0);
      const py = (t: number) => yAx - ((t - lo) / (hi - lo)) * (yAx - yTop);
      fitText(g, tr('aText', { r: par(p.rt), h: par(p.hh), d: n(p.rt * p.hh) }), W / 2, m + S * 0.5, W - 2 * m, 800, S * 1.05, th.text, 'center');
      // Raster und Temperaturachse
      const tStep = hi - lo > 30 ? 10 : 5;
      for (let t = lo; t <= hi; t += tStep) {
        g.strokeStyle = t === 0 ? withAlpha(th.series[0]!, 0.6) : th.gridMinor;
        g.lineWidth = t === 0 ? 1.6 : 1;
        if (t === 0) g.setLineDash([6, 4]);
        g.beginPath();
        g.moveTo(x0, py(t));
        g.lineTo(x1, py(t));
        g.stroke();
        g.setLineDash([]);
        text(g, `${n(t)} °C`, x0 - S * 0.5, py(t), { font: font(t === 0 ? 700 : 500, S * 0.75), color: t === 0 ? th.series[0]! : th.muted, align: 'right' });
      }
      // Zeitachse
      g.strokeStyle = th.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x0, yAx);
      g.lineTo(x1, yAx);
      g.stroke();
      for (let h = -6; h <= 6; h++) {
        g.beginPath();
        g.moveTo(px(h), yAx - 4);
        g.lineTo(px(h), yAx + 4);
        g.stroke();
        if (!narrow || h % 2 === 0) text(g, h === 0 ? ctx.t('aNow') : `${n(h)} h`, px(h), yAx + S, { font: font(h === 0 ? 800 : 500, S * 0.72), color: h === 0 ? th.text : th.muted });
      }
      text(g, `← ${ctx.t('aPast')}`, px(-3), yAx + S * 2.2, { font: font(600, S * 0.75), color: th.muted });
      text(g, `${ctx.t('aFuture')} →`, px(3), yAx + S * 2.2, { font: font(600, S * 0.75), color: th.muted });
      // Temperaturverlauf als zarte Gerade
      g.strokeStyle = withAlpha(th.text, 0.22);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(px(-6), py(tAt(-6)));
      g.lineTo(px(6), py(tAt(6)));
      g.stroke();
      // Weg vom Jetzt zum Ziel mit Hilfslinien
      const uu = ease.inOutCubic(u);
      const h = p.hh * uu;
      const T = tAt(h);
      const col = colOf(p.rt * p.hh);
      g.strokeStyle = col;
      g.lineWidth = Math.max(3, S * 0.22);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(px(0), py(p.ts));
      g.lineTo(px(h), py(T));
      g.stroke();
      g.lineCap = 'butt';
      g.strokeStyle = withAlpha(col, 0.5);
      g.lineWidth = 1.2;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(px(h), py(T));
      g.lineTo(px(h), yAx);
      g.moveTo(px(0), py(p.ts));
      g.lineTo(px(0), yAx);
      g.stroke();
      g.setLineDash([]);
      dot(g, px(0), py(p.ts), S * 0.35, th.text);
      dot(g, px(h), py(T), S * 0.55, T >= 0 ? th.series[3]! : th.series[0]!);
      const lab = `${n(T, fmt.isExact(T, 0) ? 0 : 1)} °C`;
      const above = py(T) - S * 1.5 > yTop - S;
      text(g, lab, px(h), above ? py(T) - S * 1.4 : py(T) + S * 1.4, { font: font(800, S * 1.1), color: th.text });
      if (narrow) return;
      // Thermometer rechts
      const tx = W - m - thermoW / 2;
      const photo = ctx.images.get('thermo');
      if (photo) {
        drawThermoPhoto(g, photo, tx, thermoW + S * 1.2, yTop - S * 0.2, yAx + S * 1.6, T, lo, tStep, lab, S);
        return;
      }
      const tubeW = S * 1.1;
      const tTop = yTop;
      const tBot = yAx - S * 0.6;
      roundRect(g, tx - tubeW / 2, tTop, tubeW, tBot - tTop, tubeW / 2);
      g.fillStyle = withAlpha(th.text, 0.06);
      g.fill();
      g.strokeStyle = withAlpha(th.text, 0.35);
      g.lineWidth = 1.5;
      g.stroke();
      const fillCol = T >= 0 ? th.series[3]! : th.series[0]!;
      const ty = clamp(py(T), tTop + tubeW / 2, tBot);
      roundRect(g, tx - tubeW / 2 + 3, ty, tubeW - 6, tBot - ty + S * 0.4, (tubeW - 6) / 2);
      g.fillStyle = fillCol;
      g.fill();
      g.beginPath();
      g.arc(tx, tBot + S * 0.6, S * 1.05, 0, Math.PI * 2);
      g.fillStyle = fillCol;
      g.fill();
      g.strokeStyle = withAlpha(th.text, 0.35);
      g.stroke();
      text(g, lab, tx, tTop - S * 0.9, { font: font(800, S), color: th.text });
    }

    /* ---------- Kopfrechnen ---------- */
    function drawDrill(g: CanvasRenderingContext2D, W: number, H: number): void {
      const th = ctx.theme;
      const S = baseSize(W, H);
      const m = S;
      text(g, ctx.t('dTitle'), W / 2, m + S * 0.5, { font: font(800, S * 1.05), color: th.series[0]! });
      if (drill.kind === 'sign') fitText(g, ctx.t('dSign'), W / 2, m + S * 2.2, W - 2 * m, 600, S, th.muted, 'center');
      const ans = drRes ? (drill.kind === 'sign' ? (drill.answer > 0 ? '+' : '−') : n(drill.answer)) : p.da.trim() || '?';
      const card = { x: W * 0.1, y: H * 0.2, w: W * 0.8, h: H * 0.34 };
      drawCard(g, card, th, drRes === null ? th.series[0] : drRes ? th.series[2] : th.series[1]);
      fitText(g, `${drill.task} = ${ans}`, W / 2, card.y + card.h / 2, card.w - S * 2, 800, Math.min(S * 3, card.h * 0.4), drRes === null ? th.text : drRes ? th.series[2]! : th.series[1]!, 'center');
      const y1 = card.y + card.h + S * 2;
      if (drBad) fitText(g, ctx.t('dHow'), W / 2, y1, W - 2 * m, 700, S, th.series[3]!, 'center');
      else if (drRes !== null) {
        text(g, ctx.t(drRes ? 'dOk' : 'dNo'), W / 2, y1, { font: font(800, S * 1.5), color: drRes ? th.series[2]! : th.series[1]! });
        fitText(g, ctx.t(`dHint_${drill.kind}`), W / 2, y1 + S * 2, W - 2 * m, 500, S, th.muted, 'center');
        if (!drRes && drTries >= 2) text(g, tr('dSol', { a: drill.kind === 'sign' ? (drill.answer > 0 ? '+' : '−') : n(drill.answer) }), W / 2, y1 + S * 3.6, { font: font(800, S * 1.1), color: th.text });
      } else fitText(g, ctx.t('dHow'), W / 2, y1, W - 2 * m, 500, S, th.muted, 'center');
      const done = Math.min(10, drScore.all);
      const dr = S * 0.45;
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(W / 2 + (i - 4.5) * dr * 3, H - m - dr, dr, 0, Math.PI * 2);
        g.fillStyle = i < done ? (i < drScore.right ? th.series[2]! : th.series[1]!) : withAlpha(th.muted, 0.25);
        g.fill();
      }
    }

    /* ---------- Punkt vor Strich ---------- */
    function drawPunkt(g: CanvasRenderingContext2D, W: number, H: number): void {
      const th = ctx.theme;
      const S = baseSize(W, H);
      const narrow = W < 560;
      const m = S * 1.2;
      const steps = expr.steps.length;
      const fs = S * (narrow ? 1.2 : 1.55);
      const lh = narrow ? fs * 2.6 : fs * 2.2;
      const blockH = lh * steps;
      let y = Math.max(m + fs, (H - S * 3 - blockH) / 2 + lh / 2);
      const card = { x: m * 0.6, y: y - lh / 2 - S * 0.4, w: W - m * 1.2, h: blockH + S * 0.8 };
      drawCard(g, card, th, th.series[0]);
      const noteX = narrow ? 0 : W * 0.58;
      for (let i = 0; i < steps; i++) {
        const visible = i <= pStep;
        const cur = i === pStep;
        const last = i === steps - 1;
        const s0 = (i === 0 ? '' : '= ') + expr.steps[i]!;
        if (!visible) fitText(g, '= …', m + S * 0.4, narrow ? y - fs * 0.35 : y, W - m * 2, 600, fs, withAlpha(th.text, 0.18));
        if (visible) {
          if (cur) {
            g.fillStyle = withAlpha(last ? th.series[2]! : th.series[0]!, 0.1);
            roundRect(g, card.x + S * 0.4, y - lh / 2 + S * 0.25, card.w - S * 0.8, lh - S * 0.5, S * 0.5);
            g.fill();
          }
          fitText(g, s0, m + S * 0.4, narrow ? y - fs * 0.35 : y, (narrow ? W : noteX) - m * 2, cur ? 800 : 600, fs, cur ? (last ? th.series[2]! : th.series[0]!) : withAlpha(th.text, 0.55));
          const note = ctx.t(NOTE_KEY[expr.notes[i]!]);
          if (!narrow) fitText(g, note, noteX, y, W - noteX - m, 500, S * 0.85, cur ? th.text : th.muted);
          else fitText(g, note, m + S * 0.4, y + fs * 0.75, W - m * 2, 500, S * 0.75, th.muted);
        }
        y += lh;
      }
      text(g, tr('pStep', { i: pStep + 1, n: steps }), m, H - m, { font: font(700, S * 0.85), color: th.muted, align: 'left' });
      for (let i = 0; i < steps; i++) {
        g.beginPath();
        g.arc(W - m - (steps - 1 - i) * S * 1.4, H - m, S * 0.38, 0, Math.PI * 2);
        g.fillStyle = i <= pStep ? th.series[0]! : withAlpha(th.muted, 0.25);
        g.fill();
      }
    }

    /* ---------- Klammern auflösen ---------- */
    function drawKlammer(g: CanvasRenderingContext2D, W: number, H: number, u: number): void {
      const th = ctx.theme;
      const S = baseSize(W, H);
      const narrow = W < 560;
      const t = kTerms();
      const out = expandBracket(p.kf, t);
      const gap = S * (narrow ? 0.7 : 1.2);
      const labelW = narrow ? 0 : S * 6;
      const cw = Math.min(S * 7.5, H * 0.3, (W - S * 2 - labelW - 2 * gap) / 3);
      const ch = cw * 0.66;
      const total = 3 * cw + 2 * gap;
      const x0 = (W - total) / 2 + labelW / 2;
      const y1 = H * 0.3;
      const y2 = H * 0.62;
      fitText(g, bracketText(p.kf, t), W / 2, S * 1.6, W - S * 2, 800, S * 1.6, th.text, 'center');
      if (!narrow) {
        text(g, ctx.t('kBefore'), x0 - S, y1, { font: font(700, S * 0.85), color: th.muted, align: 'right' });
        text(g, ctx.t('kAfter'), x0 - S, y2, { font: font(700, S * 0.85), color: th.muted, align: 'right' });
      }
      const card = (x: number, y: number, v: number, scaleX: number) => {
        g.save();
        g.translate(x + cw / 2, y);
        g.scale(Math.max(0.02, Math.abs(scaleX)), 1);
        numberCard(g, -cw / 2, -ch / 2, cw, ch, Math.abs(scaleX) > 0.25 ? (v > 0 ? '+' : '') + n(v) : '', colOf(v));
        g.restore();
      };
      t.forEach((v, i) => card(x0 + i * (cw + gap), y1, v, 1));
      // Karten wandern nach unten und klappen bei negativem Faktor um
      out.forEach((v, i) => {
        const x = x0 + i * (cw + gap);
        const y = y1 + (y2 - y1) * ease.inOutCubic(Math.min(1, u * 1.6));
        const flipU = seg(u, 0.5, 1);
        const flips = p.kf < 0;
        const sx = flips ? Math.cos(flipU * Math.PI) : 1;
        const shown = flips ? (u < 0.75 ? t[i]! : v) : u < 0.5 ? t[i]! : v;
        card(x, y, shown, sx);
        if (u >= 1 && p.kf !== 1 && p.kf !== -1) text(g, `${par(p.kf)} · ${par(t[i]!)}`, x + cw / 2, y + ch / 2 + S, { font: font(500, S * 0.8), color: th.muted });
      });
      if (u >= 1) {
        const fs2 = S * 1.35;
        const yR = y2 + ch / 2 + S * 3.2;
        fitText(g, `= ${sumText(out)} = ${n(out[0]! + out[1]! + out[2]!)}`, W / 2, yR, W - S * 2, 800, fs2, colOf(out[0]! + out[1]! + out[2]!), 'center');
        fitText(g, tr('kCheck', { k: par(p.kf), s: n(t[0]! + t[1]! + t[2]!), r: n(p.kf * (t[0]! + t[1]! + t[2]!)) }), W / 2, yR + fs2 * 1.5, W - S * 2, 500, S * 0.9, th.muted, 'center');
      }
    }

    function render(): void {
      const g = surface.begin();
      const W = surface.width;
      const H = surface.height;
      const u = playing ? ta : 1;
      if (mode() === 'punkt') drawPunkt(g, W, H);
      else if (mode() === 'klammer') drawKlammer(g, W, H, u);
      else if (mode() === 'tafel') drawTafel(g, W, H, u);
      else if (mode() === 'viele') drawViele(g, W, H, u);
      else if (mode() === 'alltag') drawAlltag(g, W, H, u);
      else if (mode() === 'ueben') drawDrill(g, W, H);
      else drawLineViews(g, W, H, u);
    }

    function checkDr(): void {
      const r = checkDrill(drill, p.da);
      if (r === null) {
        drBad = true;
        return;
      }
      drBad = false;
      drRes = r;
      drTries++;
      if (drTries === 1) drScore = { right: drScore.right + (r ? 1 : 0), all: drScore.all + 1, streak: r ? drScore.streak + 1 : 0 };
    }

    return {
      update(changed, source) {
        if (source === 'init' || source === 'replace' || changed.has('dq')) {
          drill = makeDrill(p.dq);
          drRes = null;
          drTries = 0;
          drBad = false;
        }
        if (changed.has('da')) {
          if (drRes === false) drRes = null;
          drBad = false;
        }
        if (source === 'init' || source === 'replace' || changed.has('ex')) {
          expr = makeExpr(p.ex);
          pStep = 0;
        }
        surface.canvas.setAttribute('aria-label', ctx.t(mode() === 'punkt' ? 'canvasP' : mode() === 'klammer' ? 'canvasK' : 'canvas'));
        // Neue Ansicht oder Beispiel: Animation läuft einmal ab. Beim Ziehen an Reglern steht das Endbild.
        if (source !== 'init' && (changed.has('mode') || source === 'replace') && mode() !== 'ueben') startAnim();
        else if (source !== 'init' && changed.size > 0 && !changed.has('da') && !changed.has('dq')) stopAnim();
        if (mode() === 'punkt' && changed.has('ex')) pStep = 0;
        updateReadouts();
      },
      action(id) {
        if (id === 'pnext') pStep = Math.min(expr.steps.length - 1, pStep + 1);
        else if (id === 'pback') pStep = 0;
        else if (id === 'pnew') {
          ctx.set({ ex: p.ex >= 99 ? 1 : p.ex + 1 });
          return;
        } else if (id === 'dcheck') checkDr();
        else if (id === 'dnext') {
          ctx.set({ dq: p.dq >= 999 ? 1 : p.dq + 1, da: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (!playing) {
          ctx.clock.pause();
          return;
        }
        ta = Math.min(1, ta + dt / DURATION[mode()]);
        // Punkt vor Strich: die Schritte laufen mit der Animation durch
        if (mode() === 'punkt') {
          const s = Math.min(expr.steps.length - 1, Math.floor(ta * expr.steps.length));
          if (s !== pStep) {
            pStep = s;
            updateReadouts();
          }
        }
        if (ta >= 1) {
          playing = false;
          if (mode() === 'punkt') pStep = expr.steps.length - 1;
          ctx.clock.pause();
        }
      },
      render,
      destroy: () => {
        offClock();
        surface.destroy();
      },
    };
  },
});
