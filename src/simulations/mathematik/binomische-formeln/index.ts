import { defineSimulation, drawCard, ease, Plot, roundRect, seededRandom, shade, softShadow, Surface, TapTarget, Tween, withAlpha, type Rect } from '../../../sim-core';
import { stageCard, textCard, wrapText, type Line, type Part } from './cards';
import { completeSquare, expand, mentalProduct, mentalSquare, piecesFirst, termQuiz, type Formula, type TermQuiz } from './model';

const L = (de: string, en: string) => ({ de, en });
type Pt = [number, number];

/**
 * Binomische Formeln am Quadrat: Das Quadrat wird in Teilflächen zerlegt
 * (Animation). Bei der dritten Formel wird ein Streifen gedreht und angelegt,
 * sodass aus a² − b² ein Rechteck (a + b)(a − b) entsteht.
 */
export default defineSimulation({
  id: 'binomische-formeln',
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'area', label: L('Flächenmodell', 'Area model') },
        { value: 'mental', label: L('Kopfrechnen mit Formeln', 'Mental arithmetic') },
        { value: 'complete', label: L('Quadratische Ergänzung', 'Completing the square') },
        { value: 'quiz', label: L('Üben: Welcher Term passt?', 'Practice: which term fits?') },
      ],
      default: 'area',
    },
    {
      key: 'mk',
      type: 'choice',
      label: L('Rechnung', 'Calculation'),
      options: [
        { value: 'sq', label: L('Quadratzahl, z. B. 49²', 'Square, e.g. 49²') },
        { value: 'prod', label: L('Produkt, z. B. 52 · 48', 'Product, e.g. 52 · 48') },
      ],
      default: 'sq',
      visibleIf: (v) => v.mode === 'mental',
    },
    { key: 'n', type: 'number', label: L('Zahl n', 'Number n'), min: 11, max: 99, step: 1, default: 49, visibleIf: (v) => v.mode === 'mental' && v.mk === 'sq' },
    { key: 'r', type: 'number', label: L('Zehnerzahl in der Mitte', 'Round number in the middle'), min: 10, max: 90, step: 10, default: 50, visibleIf: (v) => v.mode === 'mental' && v.mk === 'prod' },
    { key: 'dd', type: 'number', label: L('Abstand d', 'Distance d'), min: 1, max: 9, step: 1, default: 2, visibleIf: (v) => v.mode === 'mental' && v.mk === 'prod' },
    { key: 'pc', type: 'number', label: L('Koeffizient p in x² + px + q', 'Coefficient p in x² + px + q'), min: -8, max: 8, step: 1, default: 6, visibleIf: (v) => v.mode === 'complete' },
    { key: 'qc', type: 'number', label: L('Konstante q', 'Constant q'), min: -10, max: 10, step: 1, default: 5, visibleIf: (v) => v.mode === 'complete' },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'quiz' },
    {
      key: 'formula',
      type: 'choice',
      label: L('Formel', 'Formula'),
      options: [
        { value: '1', label: L('(a + b)²', '(a + b)²') },
        { value: '2', label: L('(a − b)²', '(a − b)²') },
        { value: '3', label: L('(a + b)(a − b)', '(a + b)(a − b)') },
      ],
      default: '1',
      visibleIf: (v) => v.mode === 'area',
    },
    { key: 'a', type: 'number', label: L('Seitenlänge a', 'Side length a'), min: 1, max: 10, step: 0.5, default: 5, visibleIf: (v) => v.mode === 'area' },
    { key: 'b', type: 'number', label: L('Seitenlänge b', 'Side length b'), min: 0.5, max: 6, step: 0.5, default: 2, visibleIf: (v) => v.mode === 'area' },
    { key: 'numbers', type: 'boolean', group: 'view', label: L('Zahlenwerte einsetzen', 'Show numerical values'), default: true },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Kästchen (Einheitsquadrate)', 'Unit squares'), default: true, visibleIf: (v) => v.mode === 'area' },
  ],
  hint: (v) => {
    if (v.mode === 'mental') return L('Tipp: Stell eine Zahl nahe an einer Zehnerzahl ein – die Skizze zeigt, welche Teilflächen du im Kopf rechnest.', 'Tip: Choose a number close to a round number – the sketch shows which parts you work out in your head.');
    if (v.mode === 'complete') return L('Tipp: Drück „Ergänzen“ – ein Streifen wandert nach oben, und das fehlende Eckquadrat macht das große Quadrat voll.', 'Tip: Press “Complete” – one strip moves to the top, and the missing corner square completes the large square.');
    if (v.mode === 'quiz') return L('Tipp: Tippe auf die richtige Antwort – mit der Tastatur: Pfeiltasten und Eingabe.', 'Tip: Tap the correct answer – with the keyboard: arrow keys and Enter.');
    return null;
  },
  resultsParam: 'numbers',
  actions: [
    { id: 'toggle', label: L('Zerlegen', 'Split apart'), primary: true, visibleIf: (v) => v.mode === 'area' },
    { id: 'fill', label: L('Ergänzen', 'Complete'), primary: true, visibleIf: (v) => v.mode === 'complete' },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: (v) => v.mode === 'quiz' },
  ],
  readouts: [
    { key: 'formula', label: L('Formel', 'Formula') },
    { key: 'numbers', label: L('Mit Zahlen', 'With numbers'), spoiler: true },
    { key: 'hint', label: L('Hinweis', 'Note') },
    { key: 'calc', label: L('Rechnung', 'Calculation'), spoiler: true },
    { key: 'task', label: L('Aufgabe', 'Task') },
    { key: 'fb', label: L('Rückmeldung', 'Feedback') },
  ],
  presets: [
    { id: 'first', label: L('1. Formel', '1st formula'), values: {} },
    { id: 'second', label: L('2. Formel', '2nd formula'), values: { formula: '2', a: 6, b: 2 } },
    { id: 'third', label: L('3. Formel', '3rd formula'), values: { formula: '3', a: 6, b: 2 } },
    { id: 'big', label: L('a = 8, b = 3', 'a = 8, b = 3'), values: { a: 8, b: 3 } },
    { id: 'mental', label: L('Kopfrechnen: 49²', 'Mental: 49²'), values: { mode: 'mental', mk: 'sq', n: 49 } },
    { id: 'prod', label: L('Kopfrechnen: 52 · 48', 'Mental: 52 · 48'), values: { mode: 'mental', mk: 'prod', r: 50, dd: 2 } },
    { id: 'complete', label: L('x² + 6x + 5 ergänzen', 'Complete x² + 6x + 5'), values: { mode: 'complete', pc: 6, qc: 5 } },
    { id: 'quiz', label: L('Üben: Welcher Term passt?', 'Practice: which term fits?'), values: { mode: 'quiz', q: 1 } },
  ],
  strings: {
    de: {
      canvas: 'Flächenmodell der binomischen Formeln: Quadrate und Rechtecke mit den Seitenlängen a und b, die zerlegt oder umgelegt werden',
      tFormula: 'Formel',
      tNumbers: 'Rechnung mit Zahlen',
      tNote: 'Merke',
      tWay: 'Rechenweg',
      tWorth: 'Wann lohnt sich das?',
      worthSq: 'Wenn n nah an einer Zehnerzahl liegt: Dann rechnest du r², 2 · r · d und d² leicht im Kopf.',
      worthProd: 'Wenn beide Zahlen gleich weit von einer Zehnerzahl entfernt sind: Dann bleibt nur r² − d².',
      tParabola: 'Als Parabel',
      split: 'Zerlegen',
      join: 'Zusammensetzen',
      rotate: 'Streifen umlegen',
      back: 'Zurücklegen',
      needAB: 'Das Flächenmodell braucht a > b.',
      stillValid: 'Die Formel gilt trotzdem.',
      needABHint: 'Das Flächenmodell funktioniert hier nur für a > b. Die Formel selbst gilt für alle Zahlen – das zeigt die Rechnung mit Zahlen.',
      hint1: 'Das große Quadrat hat die Seitenlänge a + b. Es besteht aus a², b² und zwei Rechtecken a · b.',
      hint2: 'Von a² werden zwei Streifen a · b abgezogen. Das kleine Quadrat b² wird dabei doppelt abgezogen und muss einmal wieder dazu.',
      hint3: 'Nimm von a² das Quadrat b² weg. Der übrige Streifen lässt sich so umlegen, dass ein Rechteck mit den Seiten a + b und a − b entsteht.',
      removed: 'wird entfernt',
      twice: 'doppelt abgezogen',
      sketch: 'Skizze, nicht maßstäblich',
      negP: 'Bild mit |p|; bei p < 0 steht in der Klammer ein Minus.',
      mSqPlus: '{n}² = ({r} + {d})² = {r}² + 2 · {r} · {d} + {d}² = {r2} + {rd} + {d2} = {res}',
      mSqMinus: '{n}² = ({r} − {d})² = {r}² − 2 · {r} · {d} + {d}² = {r2} − {rd} + {d2} = {res}',
      mSqZero: '{n}² = {res} – {n} ist schon eine Zehnerzahl.',
      mProd: '{x} · {y} = ({r} + {d})({r} − {d}) = {r}² − {d}² = {r2} − {d2} = {res}',
      fill: 'Ergänzen',
      unfill: 'Zurück',
      addCorner: '+ ({h})² ergänzen',
      cStep1: 'x² {sp} {pa}x {sq} {qa}',
      cStep2: '= x² {sp} {pa}x + {h2} − {h2} {sq} {qa}',
      cStep3: '= (x {sp} {h})² {sy}',
      cVertex: 'Scheitelpunkt S({sx} | {syv})',
      cHint: 'Die Hälfte von p, also {h}, quadrieren, addieren und gleich wieder abziehen.',
      qExpand: 'Aufgabe {q}: Multipliziere aus.',
      qFactor: 'Aufgabe {q}: Schreibe als Produkt.',
      tapMsg: 'Tippe auf die richtige Antwort.',
      ok: 'Richtig!',
      no: 'Leider nicht. Die richtige Antwort ist grün markiert.',
      middle: 'Hier fehlt das gemischte Glied 2 · a · b.',
      double: 'Das gemischte Glied muss verdoppelt werden: 2 · a · b.',
      square: 'Der Faktor vor x bzw. die Zahl muss mit quadriert werden.',
      sign: 'Achte auf das Vorzeichen: Bei (a − b)² steht am Ende + b², bei (a + b)(a − b) steht − b².',
      formula: 'Das ist eine andere binomische Formel.',
      score: '{r} von {n} richtig',
      option: 'Antwort {k}: {t}',
    },
    en: {
      canvas: 'Area model of the binomial formulas: squares and rectangles with side lengths a and b that are split apart or rearranged',
      tFormula: 'Formula',
      tNumbers: 'With numbers',
      tNote: 'Remember',
      tWay: 'Working',
      tWorth: 'When is it worth it?',
      worthSq: 'When n is close to a round number: then r², 2 · r · d and d² are easy to work out in your head.',
      worthProd: 'When both numbers are the same distance from a round number: then only r² − d² is left.',
      tParabola: 'As a parabola',
      split: 'Split apart',
      join: 'Put together',
      rotate: 'Move the strip',
      back: 'Move back',
      needAB: 'The area model needs a > b.',
      stillValid: 'The formula still holds.',
      needABHint: 'The area model only works for a > b here. The formula itself holds for all numbers – see the calculation with numbers.',
      hint1: 'The large square has side length a + b. It consists of a², b² and two rectangles a · b.',
      hint2: 'Two strips a · b are removed from a². The small square b² is removed twice, so it has to be added back once.',
      hint3: 'Remove the square b² from a². The remaining strip can be moved so that a rectangle with sides a + b and a − b is formed.',
      removed: 'is removed',
      twice: 'removed twice',
      sketch: 'Sketch, not to scale',
      negP: 'Picture uses |p|; for p < 0 the bracket contains a minus.',
      mSqPlus: '{n}² = ({r} + {d})² = {r}² + 2 · {r} · {d} + {d}² = {r2} + {rd} + {d2} = {res}',
      mSqMinus: '{n}² = ({r} − {d})² = {r}² − 2 · {r} · {d} + {d}² = {r2} − {rd} + {d2} = {res}',
      mSqZero: '{n}² = {res} – {n} is already a multiple of ten.',
      mProd: '{x} · {y} = ({r} + {d})({r} − {d}) = {r}² − {d}² = {r2} − {d2} = {res}',
      fill: 'Complete',
      unfill: 'Back',
      addCorner: '+ ({h})² added',
      cStep1: 'x² {sp} {pa}x {sq} {qa}',
      cStep2: '= x² {sp} {pa}x + {h2} − {h2} {sq} {qa}',
      cStep3: '= (x {sp} {h})² {sy}',
      cVertex: 'Vertex S({sx}, {syv})',
      cHint: 'Square half of p, that is {h}, add it and subtract it again straight away.',
      qExpand: 'Task {q}: Multiply out.',
      qFactor: 'Task {q}: Write as a product.',
      tapMsg: 'Tap the correct answer.',
      ok: 'Correct!',
      no: 'Not quite. The correct answer is marked in green.',
      middle: 'The middle term 2 · a · b is missing here.',
      double: 'The middle term has to be doubled: 2 · a · b.',
      square: 'The factor in front of x or the number has to be squared too.',
      sign: 'Watch the sign: (a − b)² ends with + b², (a + b)(a − b) ends with − b².',
      formula: 'That is a different binomial formula.',
      score: '{r} of {n} correct',
      option: 'Answer {k}: {t}',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const isWide = (w: number, h: number) => w >= 600 || w > h * 1.3;
    /** Karte der Zeichnung: links (breit) bzw. oben (schmal). */
    function stageRect(w: number, h: number): Rect {
      if (isWide(w, h)) return { x: 8, y: 8, w: Math.round(w * 0.58) - 12, h: h - 16 };
      const share = p.mode === 'area' ? 0.72 : p.mode === 'mental' ? 0.56 : 0.63;
      return { x: 6, y: 6, w: w - 12, h: Math.round(h * share) - 8 };
    }
    const plot = new Plot(surface, {
      x: [-1, 9],
      y: [-1, 9],
      pan: false,
      zoom: false,
      region: (w, h) => {
        const r = stageRect(w, h);
        return { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 };
      },
    });
    const fmt = ctx.fmt;
    const tween = new Tween(1100, ease.inOutCubic);
    let split = false;
    let startP = 0;
    let targetP = 0;
    let rangeKey = '';

    const color = () => ({
      a2: ctx.theme.series[0]!,
      ab: ctx.theme.series[3]!,
      b2: ctx.theme.series[1]!,
      rest: ctx.theme.series[2]!,
      lshape: ctx.theme.series[4]!,
    });

    /** Fortschritt 0 (zusammen) … 1 (zerlegt). */
    const progress = () => startP + (targetP - startP) * tween.value;

    function updateActionLabel(): void {
      const key = p.formula === '3' ? (split ? 'back' : 'rotate') : split ? 'join' : 'split';
      ctx.setAction('toggle', { label: ctx.t(key) });
    }

    /** Bereich so wählen, dass die Figur (w × h) samt Bemaßung (Ränder in Pixeln) in die Karte passt. */
    function frame(w: number, h: number, left: number, right: number, bottom: number, top: number): void {
      const st = stageRect(surface.width, surface.height);
      const scale = Math.max(1, Math.min((st.w - 8 - left - right) / w, (st.h - 8 - bottom - top) / h));
      plot.setRange([-left / scale, w + right / scale], [-bottom / scale, h + top / scale]);
    }

    function fitRange(): void {
      const key = `${p.mode}:${p.mk}:${p.pc}:${p.formula}:${p.a}:${p.b}:${surface.width}x${surface.height}`;
      if (key === rangeKey) return;
      rangeKey = key;
      if (p.mode === 'mental') frame(7.7, 7.7, 48, 16, 42, 28);
      else if (p.mode === 'complete') {
        const h = Math.min(4, Math.abs(p.pc) / 2);
        // Ergänzung: vor dem Umlegen liegen beide Streifen rechts (x + 2h breit), danach oben (x + h hoch)
        // bei p < 0 steht oben ein Hinweis (am Handy zweizeilig): mehr Rand
        frame(5 + 2 * h, 5 + h, 46, 16, 42, p.pc < 0 ? 68 : 40);
      } else {
        const s = p.formula === '2' ? p.a : p.a + p.b;
        const extra = p.formula === '3' ? 0 : 0.1 * s + 0.4;
        frame(s + extra, s + extra, p.formula === '3' ? 72 : 48, 16, 44, 14);
      }
    }

    function rect(x: number, y: number, w: number, h: number, c: string, alpha = 0.26, dash?: number[]): void {
      const pts: Pt[] = [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ];
      // Dunkel mit aufgehelltem Ton füllen: zarte Töne wirken auf Dunkelblau sonst schlammig braun
      plot.polygon(pts, { fill: ctx.theme.dark ? shade(c, 0.35) : c, alpha: ctx.theme.dark ? alpha * 1.3 : alpha });
      plot.polygon(pts, { stroke: c, width: 2.5, dash });
    }

    function unitGrid(x: number, y: number, w: number, h: number): void {
      if (!p.grid) return;
      const g = surface.g;
      g.save();
      g.beginPath();
      g.rect(plot.px(x), plot.py(y + h), w * plot.scale.x, h * plot.scale.y);
      g.clip();
      g.strokeStyle = withAlpha(ctx.theme.text, 0.12);
      g.lineWidth = 1;
      g.beginPath();
      for (let gx = Math.ceil(x); gx <= x + w; gx++) {
        g.moveTo(Math.round(plot.px(gx)) + 0.5, plot.py(y));
        g.lineTo(Math.round(plot.px(gx)) + 0.5, plot.py(y + h));
      }
      for (let gy = Math.ceil(y); gy <= y + h; gy++) {
        g.moveTo(plot.px(x), Math.round(plot.py(gy)) + 0.5);
        g.lineTo(plot.px(x + w), Math.round(plot.py(gy)) + 0.5);
      }
      g.stroke();
      g.restore();
    }

    /** Beschriftung einer Teilfläche (wu × hu): zwei Zeilen, eine Zeile oder gedreht – je nach Platz. */
    function areaLabel(x: number, y: number, term: string, value: number | null, c: string, wu: number, hu: number): void {
      const g = surface.g;
      const pw = wu * plot.scale.x - 6;
      const ph = hu * plot.scale.y - 4;
      const cx = plot.px(x);
      const cy = plot.py(y);
      const max = Math.round(Math.max(13, Math.min(22, plot.scale.x * 0.55)));
      const v = value !== null && p.numbers && !ctx.isHidden(p.mode === 'area' ? 'numbers' : 'calc') ? fmt.num(value) : null;
      const mathFont = (size: number) => `italic 600 ${size}px ${ctx.theme.mathFont}`;
      const numFont = (size: number) => `600 ${Math.max(12, size - 3)}px ${ctx.theme.font}`;
      const width = (text: string, font: string) => {
        g.font = font;
        return g.measureText(text).width;
      };
      const draw = (text: string, font: string, dy: number) => {
        g.font = font;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        g.lineWidth = 3.5;
        g.strokeStyle = withAlpha(ctx.theme.bg, 0.85);
        g.strokeText(text, 0, dy);
        g.fillStyle = c;
        g.fillText(text, 0, dy);
      };
      g.save();
      g.translate(cx, cy);
      let done = false;
      if (v !== null) {
        for (let size = max; size >= 13 && !done; size--) {
          if (width(term, mathFont(size)) <= pw && width(`= ${v}`, numFont(size)) <= pw && size * 2.3 <= ph) {
            draw(term, mathFont(size), -size * 0.52);
            draw(`= ${v}`, numFont(size), size * 0.62);
            done = true;
          }
        }
      }
      // eine Zeile (mit Wert), sonst nur der Term; erst waagerecht, dann gedreht
      const texts = v !== null ? [`${term} = ${v}`, term, term.replace(/ · /g, '')] : [term, term.replace(/ · /g, '')];
      for (const text of texts) {
        if (done) break;
        for (const turn of [false, true]) {
          const [along, across] = turn ? [ph, pw] : [pw, ph];
          for (let size = Math.min(max, 18); size >= 12 && !done; size--) {
            if (width(text, mathFont(size)) <= along && size <= across + 3) {
              if (turn) g.rotate(-Math.PI / 2);
              draw(text, mathFont(size), 0);
              done = true;
            }
          }
          if (done) break;
        }
      }
      g.restore();
    }

    /** Bemaßung entlang einer waagerechten oder senkrechten Kante. */
    function dimension(x1: number, y1: number, x2: number, y2: number, label: string, side: 'below' | 'left' | 'above' | 'right'): void {
      const off = 18;
      const [px1, py1] = plot.toPx(x1, y1);
      const [px2, py2] = plot.toPx(x2, y2);
      const dx = side === 'left' ? -off : side === 'right' ? off : 0;
      const dy = side === 'below' ? off : side === 'above' ? -off : 0;
      const g = surface.g;
      g.strokeStyle = ctx.theme.muted;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(px1 + dx, py1 + dy);
      g.lineTo(px2 + dx, py2 + dy);
      const t = 5;
      if (dy !== 0) {
        g.moveTo(px1 + dx, py1 + dy - t);
        g.lineTo(px1 + dx, py1 + dy + t);
        g.moveTo(px2 + dx, py2 + dy - t);
        g.lineTo(px2 + dx, py2 + dy + t);
      } else {
        g.moveTo(px1 + dx - t, py1 + dy);
        g.lineTo(px1 + dx + t, py1 + dy);
        g.moveTo(px2 + dx - t, py2 + dy);
        g.lineTo(px2 + dx + t, py2 + dy);
      }
      g.stroke();
      g.font = `italic 16px ${ctx.theme.mathFont}`;
      // Lange Beschriftungen (a − b) rücken so weit weg, dass sie die Maßlinie nicht berühren
      const shift = dx === 0 ? 0 : Math.sign(dx) * Math.max(off * 0.9, g.measureText(label).width / 2 + 9);
      const mx = (px1 + px2) / 2 + dx + shift;
      const my = (py1 + py2) / 2 + dy * 1.6;
      plot.textPx(mx, my, label, { math: true, size: 16, color: ctx.theme.text, align: 'center', baseline: 'middle' });
    }

    function drawFirst(t: number): void {
      const { a, b } = p;
      const c = color();
      const gap = (0.08 * (a + b) + 0.35) * t;
      const offsets: Record<number, Pt> = { 0: [0, 0], 1: [gap, 0], 2: [0, gap], 3: [gap, gap] };
      piecesFirst(a, b).forEach((piece, i) => {
        const [ox, oy] = offsets[i]!;
        const x = piece.x + ox;
        const y = piece.y + oy;
        unitGrid(x, y, piece.w, piece.h);
        rect(x, y, piece.w, piece.h, c[piece.key === 'rest' ? 'rest' : piece.key]);
        const term = piece.key === 'a2' ? 'a²' : piece.key === 'b2' ? 'b²' : 'a · b';
        areaLabel(x + piece.w / 2, y + piece.h / 2, term, piece.w * piece.h, c[piece.key === 'rest' ? 'rest' : piece.key], piece.w, piece.h);
      });
      dimension(0, 0, a, 0, 'a', 'below');
      dimension(a + gap, 0, a + b + gap, 0, 'b', 'below');
      dimension(0, 0, 0, a, 'a', 'left');
      dimension(0, a + gap, 0, a + b + gap, 'b', 'left');
    }

    function drawSecond(t: number): void {
      const { a, b } = p;
      const c = color();
      const r = a - b;
      const gap = (0.1 * a + 0.4) * t;
      // ganzes Quadrat a² als Umriss
      plot.polygon(
        [
          [0, 0],
          [a, 0],
          [a, a],
          [0, a],
        ],
        { stroke: c.a2, width: 2, dash: [6, 5] },
      );
      unitGrid(0, 0, r, r);
      rect(0, 0, r, r, c.rest, 0.3);
      areaLabel(r / 2, r / 2, '(a − b)²', r * r, c.rest, r, r);
      // zwei Streifen a·b (rechts und oben), die sich in b² überlappen
      rect(r + gap, 0, b, a, c.ab, 0.2);
      rect(0, r + gap, a, b, c.ab, 0.2);
      rect(r + gap, r, b, b, c.b2, 0.35);
      rect(r, r + gap, b, b, c.b2, 0.35);
      if (t > 0.5) {
        areaLabel(r + gap + b / 2, r / 2, 'a · b', a * b, c.ab, b, r);
        areaLabel(r / 2, r + gap + b / 2, 'a · b', a * b, c.ab, r, b);
      }
      plot.text(r + gap / 2 + b / 2, r + gap / 2 + b / 2, 'b²', { math: true, size: 16, color: c.b2, align: 'center', baseline: 'middle', weight: 'bold' });
      if (t > 0.5) {
        plot.text(r + gap / 2 + b / 2, r + gap / 2 + b / 2, ctx.t('twice'), { size: 12, color: c.b2, align: 'center', baseline: 'top', offset: [0, 12], weight: '600' });
      }
      dimension(0, 0, r, 0, 'a − b', 'below');
      dimension(r + gap, 0, a + gap, 0, 'b', 'below');
      dimension(0, 0, 0, a, 'a', 'left');
    }

    function drawThird(t: number): void {
      const { a, b } = p;
      const c = color();
      const r = a - b;
      // fehlendes Quadrat b² (oben rechts) als gestrichelter Umriss
      const removedAlpha = 1 - t;
      if (removedAlpha > 0.02) {
        plot.polygon(
          [
            [r, r],
            [a, r],
            [a, a],
            [r, a],
          ],
          { fill: c.b2, alpha: 0.12 * removedAlpha, stroke: withAlpha(c.b2, removedAlpha), width: 2, dash: [5, 5] },
        );
        const removedStyle = { size: 12, color: withAlpha(c.b2, removedAlpha), align: 'center', baseline: 'middle' } as const;
        plot.text(r + b / 2, r + b / 2, 'b²', { ...removedStyle, weight: '600', offset: [0, -8] });
        if (b * plot.scale.x > 70) plot.text(r + b / 2, r + b / 2, ctx.t('removed'), { ...removedStyle, offset: [0, 9] });
      }
      // unterer Teil a × (a − b) bleibt liegen
      unitGrid(0, 0, a, r);
      rect(0, 0, a, r, c.lshape, 0.26);
      // oberer Streifen (a − b) × b wird gedreht und rechts angelegt
      const angle = (-Math.PI / 2) * t;
      const c0: Pt = [r / 2, r + b / 2];
      const c1: Pt = [a + b / 2, r / 2];
      const cx = c0[0] + (c1[0] - c0[0]) * t;
      const cy = c0[1] + (c1[1] - c0[1]) * t;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const corners: Pt[] = (
        [
          [-r / 2, -b / 2],
          [r / 2, -b / 2],
          [r / 2, b / 2],
          [-r / 2, b / 2],
        ] as Pt[]
      ).map(([x, y]) => [cx + x * cos - y * sin, cy + x * sin + y * cos]);
      plot.polygon(corners, { fill: c.lshape, alpha: 0.4 });
      plot.polygon(corners, { stroke: c.lshape, width: 2.5 });
      if (t < 0.05) {
        areaLabel(a / 2, r / 2, 'a · (a − b)', a * r, c.lshape, a, r);
        areaLabel(r / 2, r + b / 2, 'b · (a − b)', b * r, c.lshape, r, b);
        dimension(0, 0, a, 0, 'a', 'below');
        dimension(0, 0, 0, a, 'a', 'left');
      } else if (t > 0.95) {
        areaLabel((a + b) / 2, r / 2, '(a + b)(a − b)', (a + b) * r, c.lshape, a + b, r);
        dimension(0, 0, a + b, 0, 'a + b', 'below');
        dimension(0, 0, 0, r, 'a − b', 'left');
      }
    }

    /* ───────────── neue Ansichten: Hilfen ───────────── */

    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    /** Spalte der Textkarten: rechts bzw. unten. */
    function cardArea(): Rect {
      const { width: w, height: h } = surface;
      const st = stageRect(w, h);
      if (isWide(w, h)) {
        const x = st.x + st.w + 10;
        return { x, y: st.y, w: w - x - 8, h: st.h };
      }
      const y = st.y + st.h + 6;
      return { x: st.x, y, w: st.w, h: h - y - 4 };
    }
    /** Karten untereinander; liefert den Rest der Spalte. */
    function stack(area: Rect, title: string, lines: Line[], accent?: string): Rect {
      const used = textCard(surface.g, area, ctx.theme, title, lines, accent) + 10;
      return { x: area.x, y: area.y + used, w: area.w, h: area.h - used };
    }

    const signed = (v: number) => (v < 0 ? `− ${fmt.num(-v)}` : `+ ${fmt.num(v)}`);

    /* ───────────── Kopfrechnen ───────────── */

    function mentalLines(): string[] {
      if (p.mk === 'prod') {
        const m = mentalProduct(p.r, p.dd);
        return [tr('mProd', { x: m.x, y: m.y, r: p.r, d: p.dd, r2: m.r2, d2: m.d2, res: m.result })];
      }
      const m = mentalSquare(p.n);
      if (m.d === 0) return [tr('mSqZero', { n: p.n, res: m.result })];
      const d = Math.abs(m.d);
      return [tr(m.d > 0 ? 'mSqPlus' : 'mSqMinus', { n: p.n, r: m.r, d, r2: m.r2, rd: Math.abs(m.twoRD), d2: m.d2, res: m.result })];
    }

    function drawMental(): void {
      const c = color();
      const S = 6; // Seite des großen Quadrats in der Skizze
      const w = 1.7; // Breite der Streifen in der Skizze
      if (p.mk === 'prod') {
        const m = mentalProduct(p.r, p.dd);
        // r² mit herausgeschnittenem Eckquadrat d², Streifen umgelegt wie bei der 3. Formel
        rect(0, 0, S, S - w, c.lshape, 0.26);
        rect(0, S - w, S - w, w, c.lshape, 0.26);
        plot.polygon([[S - w, S - w], [S, S - w], [S, S], [S - w, S]], { fill: c.b2, alpha: 0.12, stroke: c.b2, width: 2, dash: [5, 5] });
        areaLabel(S / 2, (S - w) / 2, `${p.r}² − ${p.dd}²`, m.result, c.lshape, S, S - w);
        plot.text(S - w / 2, S - w / 2, `${p.dd}²`, { math: true, size: 16, color: c.b2, align: 'center', baseline: 'middle', weight: 'bold' });
        dimension(0, 0, S, 0, `${p.r}`, 'below');
        dimension(0, 0, 0, S, `${p.r}`, 'left');
      } else {
        const m = mentalSquare(p.n);
        const d = Math.abs(m.d);
        if (m.d >= 0) {
          const ww = m.d === 0 ? 0 : w;
          rect(0, 0, S, S, c.a2, 0.26);
          areaLabel(S / 2, S / 2, `${m.r}²`, m.r2, c.a2, S, S);
          if (ww > 0) {
            rect(S, 0, ww, S, c.ab, 0.26);
            rect(0, S, S, ww, c.ab, 0.26);
            rect(S, S, ww, ww, c.b2, 0.3);
            areaLabel(S + ww / 2, S / 2, `${m.r} · ${d}`, null, c.ab, ww, S);
            areaLabel(S / 2, S + ww / 2, `${m.r} · ${d}`, null, c.ab, S, ww);
            plot.text(S + ww / 2, S + ww / 2, `${d}²`, { size: 13, weight: '600', color: c.b2, align: 'center', baseline: 'middle' });
            dimension(S, 0, S + ww, 0, `${d}`, 'below');
          }
          dimension(0, 0, S, 0, `${m.r}`, 'below');
          dimension(0, 0, 0, S, `${m.r}`, 'left');
        } else {
          // (r − d)²: von r² zwei Streifen r·d weg, d² wieder dazu
          const r0 = S - w;
          plot.polygon([[0, 0], [S, 0], [S, S], [0, S]], { stroke: c.a2, width: 2, dash: [6, 5] });
          rect(0, 0, r0, r0, c.rest, 0.3);
          areaLabel(r0 / 2, r0 / 2, `${p.n}²`, p.n * p.n, c.rest, r0, r0);
          rect(r0, 0, w, S, c.ab, 0.18);
          rect(0, r0, S, w, c.ab, 0.18);
          rect(r0, r0, w, w, c.b2, 0.35);
          areaLabel(r0 + w / 2, r0 / 2, `${m.r} · ${d}`, null, c.ab, w, r0);
          areaLabel(r0 / 2, r0 + w / 2, `${m.r} · ${d}`, null, c.ab, r0, w);
          plot.text(r0 + w / 2, r0 + w / 2, `${d}²`, { size: 13, weight: '600', color: c.b2, align: 'center', baseline: 'middle' });
          dimension(0, 0, r0, 0, `${p.n}`, 'below');
          dimension(r0, 0, S, 0, `${d}`, 'below');
          dimension(0, 0, 0, S, `${m.r}`, 'left');
        }
      }
      plot.textPx(plot.rect.x + plot.rect.w - 10, plot.rect.y + 14, ctx.t('sketch'), { size: 12, color: ctx.theme.muted, align: 'right', baseline: 'top' });
    }

    /* ───────────── Quadratische Ergänzung ───────────── */

    const fillTween = new Tween(1400, ease.inOutCubic);
    let filled = false;
    let fillFrom = 0;
    const fillProgress = () => fillFrom + ((filled ? 1 : 0) - fillFrom) * fillTween.value;

    function completeLines(): { text: string; color?: string; bold?: boolean }[] {
      const cs = completeSquare(p.pc, p.qc);
      const sp = p.pc < 0 ? '−' : '+';
      const pa = fmt.num(Math.abs(p.pc));
      const qa = fmt.num(Math.abs(p.qc));
      const sq = p.qc < 0 ? '−' : '+';
      const h = fmt.num(Math.abs(cs.h));
      const h2 = fmt.num(cs.h2);
      const syText = cs.sy === 0 ? '' : signed(cs.sy);
      const lines: { text: string; color?: string; bold?: boolean }[] = [];
      const step1 = tr('cStep1', { sp, pa, sq, qa }).replace(/ [+−] 0$/, '');
      lines.push({ text: step1, bold: true });
      if (p.pc === 0) {
        lines.push({ text: `= x² ${p.qc === 0 ? '' : signed(p.qc)}`.trim() });
      } else {
        lines.push({ text: tr('cStep2', { sp, pa, h2, sq, qa }).replace(/ [+−] 0$/, ''), color: color().b2 });
        lines.push({ text: tr('cStep3', { sp, h, sy: syText }).trim(), bold: true, color: color().a2 });
        lines.push({ text: tr('cHint', { h }), color: ctx.theme.muted });
      }
      lines.push({ text: tr('cVertex', { sx: fmt.num(cs.sx), syv: fmt.num(cs.sy) }), bold: true });
      return lines;
    }

    function drawComplete(): void {
      const c = color();
      const X = 5;
      const h = Math.min(4, Math.abs(p.pc) / 2);
      const t = fillProgress();
      rect(0, 0, X, X, c.a2, 0.26);
      plot.text(X / 2, X / 2, 'x²', { math: true, size: 26, color: c.a2, align: 'center', baseline: 'middle', weight: 'bold' });
      dimension(0, 0, X, 0, 'x', 'below');
      dimension(0, 0, 0, X, 'x', 'left');
      if (h > 0) {
        // Streifen 1 bleibt rechts liegen
        rect(X, 0, h, X, c.ab, 0.26);
        plot.text(X + h / 2, X / 2, `${fmt.num(h)}x`, { size: 14, weight: '600', color: c.ab, align: 'center', baseline: 'middle' });
        // Streifen 2 wandert von rechts nach oben (Drehung um 90°)
        const angle = (Math.PI / 2) * t;
        const c0: Pt = [X + 1.5 * h, X / 2];
        const c1: Pt = [X / 2, X + h / 2];
        const cx = c0[0] + (c1[0] - c0[0]) * t;
        const cy = c0[1] + (c1[1] - c0[1]) * t;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const corners: Pt[] = (
          [
            [-h / 2, -X / 2],
            [h / 2, -X / 2],
            [h / 2, X / 2],
            [-h / 2, X / 2],
          ] as Pt[]
        ).map(([x, y]) => [cx + x * cos - y * sin, cy + x * sin + y * cos]);
        plot.polygon(corners, { fill: ctx.theme.bg, alpha: 0.6 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) });
        plot.polygon(corners, { fill: ctx.theme.dark ? shade(c.ab, 0.35) : c.ab, alpha: 0.34 });
        plot.polygon(corners, { stroke: c.ab, width: 2.5 });
        plot.text(cx, cy, `${fmt.num(h)}x`, { size: 14, weight: '600', color: c.ab, align: 'center', baseline: 'middle' });
        // fehlendes Eckquadrat
        if (t > 0.55) {
          const a = Math.min(1, (t - 0.55) / 0.45);
          plot.polygon([[X, X], [X + h, X], [X + h, X + h], [X, X + h]], { fill: c.b2, alpha: 0.35 * a, stroke: withAlpha(c.b2, a), width: 2.5, dash: t < 0.999 ? [5, 4] : undefined });
          const label = tr('addCorner', { h: fmt.num(h) });
          surface.g.font = `600 13px ${ctx.theme.font}`;
          const room = plot.rect.x + plot.rect.w - plot.px(X + h) - 8;
          if (surface.g.measureText(label).width <= room) plot.text(X + h, X + h / 2, label, { size: 13, weight: '600', color: withAlpha(c.b2, a), align: 'left', baseline: 'middle', offset: [8, 0] });
          else plot.text(X + h / 2, X + h / 2, `(${fmt.num(h)})²`, { size: 13, weight: '600', color: withAlpha(c.b2, a), align: 'center', baseline: 'middle' });
        }
        if (t > 0.98) {
          dimension(0, X + h, X + h, X + h, `x + ${fmt.num(h)}`, 'above');
        } else {
          dimension(X, 0, X + h, 0, fmt.num(h), 'below');
        }
      }
      if (p.pc < 0) {
        const g = surface.g;
        const rows = wrapText(g, ctx.t('negP'), plot.rect.w - 20, `12px ${ctx.theme.font}`);
        rows.forEach((row, i) => plot.textPx(plot.rect.x + 10, plot.rect.y + 8 + i * 16, row, { size: 12, color: ctx.theme.muted, align: 'left', baseline: 'top' }));
      }
    }

    /* ───────────── Textkarten ───────────── */

    function areaCards(): void {
      const { a, b, formula } = p;
      const c = color();
      const wideNow = isWide(surface.width, surface.height);
      const area = cardArea();
      const math = ctx.theme.mathFont;
      const size = wideNow ? 22 : 17;
      const A: Part = { t: 'a²', c: c.a2 };
      const AB: Part = { t: '2ab', c: c.ab };
      const B: Part = { t: 'b²', c: c.b2 };
      const head = formula === '1' ? '(a + b)²' : formula === '2' ? '(a − b)²' : '(a + b)(a − b)';
      const rest: Part[] =
        formula === '1' ? [A, { t: ' + ' }, AB, { t: ' + ' }, B] : formula === '2' ? [A, { t: ' − ' }, AB, { t: ' + ' }, B] : [A, { t: ' − ' }, B];
      const formulaLines: Line[] = wideNow
        ? [{ parts: [{ t: head }], size, math }, { parts: [{ t: '= ' }, ...rest], size, math }]
        : [{ parts: [{ t: `${head} = ` }, ...rest], size, math }];

      // Zahlenrechnung nur, wenn die Zahlenwerte sichtbar sein dürfen
      const numbers = p.numbers && !ctx.isHidden('numbers');
      const e = expand(formula as Formula, a, b);
      const n = (x: number) => fmt.num(x);
      const left = formula === '1' ? `(${n(a)} + ${n(b)})²` : formula === '2' ? `(${n(a)} − ${n(b)})²` : `(${n(a)} + ${n(b)})(${n(a)} − ${n(b)})`;
      const a2: Part = { t: `${n(a)}²`, c: c.a2 };
      const b2: Part = { t: `${n(b)}²`, c: c.b2 };
      const mid: Part = { t: `2 · ${n(a)} · ${n(b)}`, c: c.ab };
      const inserted: Part[] = formula === '1' ? [a2, { t: ' + ' }, mid, { t: ' + ' }, b2] : formula === '2' ? [a2, { t: ' − ' }, mid, { t: ' + ' }, b2] : [a2, { t: ' − ' }, b2];
      const va: Part = { t: n(e.terms[0]!), c: c.a2 };
      const values: Part[] =
        formula === '3'
          ? [va, { t: ' − ' }, { t: n(-e.terms[1]!), c: c.b2 }]
          : [va, { t: formula === '2' ? ' − ' : ' + ' }, { t: n(Math.abs(e.terms[1]!)), c: c.ab }, { t: ' + ' }, { t: n(e.terms[2]!), c: c.b2 }];

      if (!wideNow) {
        const lines = [...formulaLines];
        if (numbers) lines.push({ parts: [{ t: `${left} = ` }, ...values, { t: ` = ${n(e.left)}` }], size: 14, bold: true });
        textCard(surface.g, area, ctx.theme, '', lines, c.a2, true);
        return;
      }
      // flaches Fenster (Tablet): kürzere Karten, damit der Merksatz noch passt
      const low = surface.height < 450;
      let next = stack(area, ctx.t('tFormula'), low ? [{ parts: [{ t: `${head} = ` }, ...rest], size: 18, math }] : formulaLines, c.a2);
      if (numbers && low) {
        next = stack(next, ctx.t('tNumbers'), [
          { parts: [{ t: `${left} = ` }, ...inserted], size: 14 },
          { parts: [{ t: '= ' }, ...values, { t: ` = ${n(e.left)}` }], size: 14, bold: true },
        ]);
      } else if (numbers) {
        next = stack(next, ctx.t('tNumbers'), [
          { parts: [{ t: left }], size: 16 },
          { parts: [{ t: '= ' }, ...inserted], size: 16 },
          { parts: [{ t: '= ' }, ...values], size: 16 },
          { parts: [{ t: `= ${n(e.left)}` }], size: 18, bold: true },
        ]);
      }
      const modelOk = formula === '1' || a > b;
      textCard(surface.g, next, ctx.theme, ctx.t('tNote'), [{ text: ctx.t(modelOk ? `hint${formula}` : 'needABHint'), size: low ? 13 : 14 }], c.ab, false, true);
    }

    function mentalCards(): void {
      const wideNow = isWide(surface.width, surface.height);
      const all = mentalLines()[0]!.split(' = ');
      // Rechnung verdeckt (Schalter aus oder Aufgaben-Link): nur die Aufgabe zeigen
      const steps = ctx.isHidden('calc') ? [all[0]!, '?'] : all;
      const lines: Line[] = steps.map((text, i) => ({
        parts: [{ t: (i === 0 ? text : `= ${text}`).replace(/-(?=\d)/g, '−') }],
        size: wideNow ? (i === steps.length - 1 ? 22 : 18) : 14,
        bold: i === 0 || i === steps.length - 1,
        color: i === steps.length - 1 ? ctx.theme.series[2]! : undefined,
      }));
      if (!wideNow) {
        textCard(surface.g, cardArea(), ctx.theme, '', lines, color().a2, true);
        return;
      }
      const next = stack(cardArea(), ctx.t('tWay'), lines, color().a2);
      stack(next, ctx.t('tWorth'), [{ text: ctx.t(p.mk === 'prod' ? 'worthProd' : 'worthSq'), size: 14 }], color().ab);
    }

    function completeCards(): void {
      const wideNow = isWide(surface.width, surface.height);
      const full = completeLines();
      const lines: Line[] = (ctx.isHidden('calc') ? [full[0]!, { text: '= ?' }] : full)
        .filter((l) => wideNow || l.color !== ctx.theme.muted)
        .map((l) => {
          const hint = l.color === ctx.theme.muted;
          const size = hint ? 14 : wideNow ? 17 : 14;
          return hint ? { text: l.text, color: l.color, size } : { parts: [{ t: l.text.replace(/-(?=\d)/g, '−') }], color: l.color, bold: l.bold, size };
        });
      if (!wideNow) {
        textCard(surface.g, cardArea(), ctx.theme, '', lines, color().a2, true);
        return;
      }
      const next = stack(cardArea(), ctx.t('tWay'), lines, color().a2);
      if (next.h > 110) parabolaCard({ ...next, h: Math.min(next.h, 260) });
    }

    /** Kleine Parabel y = x² + px + q mit Scheitelpunkt. */
    function parabolaCard(r: Rect): void {
      const g = surface.g;
      const c = color();
      const cs = completeSquare(p.pc, p.qc);
      drawCard(g, r, ctx.theme);
      g.font = `600 12px ${ctx.theme.font}`;
      g.fillStyle = ctx.theme.muted;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(ctx.t('tParabola'), r.x + 14, r.y + 20);
      const box: Rect = { x: r.x + 12, y: r.y + 34, w: r.w - 24, h: r.h - 44 };
      const yMin = Math.min(cs.sy, 0) - 3;
      const yMax = Math.max(cs.sy + 9, 4);
      const k = Math.sqrt(yMax - cs.sy);
      const xMin = Math.min(cs.sx - k, -1);
      const xMax = Math.max(cs.sx + k, 1);
      const X = (x: number) => box.x + ((x - xMin) / (xMax - xMin)) * box.w;
      const Y = (y: number) => box.y + box.h - ((y - yMin) / (yMax - yMin)) * box.h;
      g.save();
      g.beginPath();
      g.rect(box.x, box.y, box.w, box.h);
      g.clip();
      g.strokeStyle = ctx.theme.muted;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(box.x, Math.round(Y(0)) + 0.5);
      g.lineTo(box.x + box.w, Math.round(Y(0)) + 0.5);
      g.moveTo(Math.round(X(0)) + 0.5, box.y);
      g.lineTo(Math.round(X(0)) + 0.5, box.y + box.h);
      g.stroke();
      g.strokeStyle = c.a2;
      g.lineWidth = 2.5;
      g.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = xMin + ((xMax - xMin) * i) / 80;
        const y = x * x + p.pc * x + p.qc;
        if (i === 0) g.moveTo(X(x), Y(y));
        else g.lineTo(X(x), Y(y));
      }
      g.stroke();
      g.restore();
      g.font = `12px ${ctx.theme.font}`;
      g.fillStyle = ctx.theme.muted;
      g.textAlign = 'right';
      g.fillText('x', box.x + box.w, Y(0) - 9);
      g.textAlign = 'left';
      g.fillText('y', X(0) + 6, box.y + 7);
      if (ctx.isHidden('calc')) return;
      const vx = X(cs.sx);
      const vy = Y(cs.sy);
      g.beginPath();
      g.arc(vx, vy, 4.5, 0, Math.PI * 2);
      g.fillStyle = c.b2;
      g.fill();
      const label = `S(${fmt.num(cs.sx)} ${ctx.lang === 'en' ? ',' : '|'} ${fmt.num(cs.sy)})`.replace(' ,', ',');
      g.font = `600 13px ${ctx.theme.font}`;
      const tw = g.measureText(label).width;
      const tx = vx + 10 + tw <= box.x + box.w ? vx + 10 : vx - 10 - tw;
      g.lineJoin = 'round';
      g.lineWidth = 4;
      g.strokeStyle = ctx.theme.dark ? '#141b26' : '#ffffff';
      g.strokeText(label, tx, vy + 11);
      g.fillStyle = c.b2;
      g.textAlign = 'left';
      g.fillText(label, tx, vy + 11);
    }

    /* ───────────── Üben: Welcher Term passt? ───────────── */

    let quiz: TermQuiz = termQuiz(1, seededRandom(1));
    let chosen: number | null = null;
    let tries = 0;
    let right = 0;
    const history: boolean[] = [];
    let hover: number | null = null;
    const pop = new Tween(450, ease.outBack);
    let keysOn = false;
    const newQuiz = () => {
      quiz = termQuiz(p.q, seededRandom(p.q * 3301 + 11));
      chosen = null;
    };
    /** Höhe der Fragekarte und Kacheln darunter bis zur unteren Kante. */
    function quizLayout(): { head: Rect; fb: string[]; rects: Rect[] } {
      const { width: w, height: h } = surface;
      const small = w < 520;
      const fbFont = `600 ${small ? 13 : 15}px ${ctx.theme.font}`;
      const fb = wrapText(surface.g, quizFeedback().text, w - 48, fbFont).slice(0, 3);
      const headH = (small ? 78 : 112) + fb.length * 18;
      const head: Rect = { x: 8, y: 8, w: w - 16, h: headH };
      const cols = w >= 320 ? 2 : 1;
      const rows = 4 / cols;
      const gap = small ? 8 : 12;
      const top = head.y + head.h + gap;
      const bw = (head.w - gap * (cols - 1)) / cols;
      const bh = Math.min(170, (h - top - 8 - gap * (rows - 1)) / rows);
      const rects = [0, 1, 2, 3].map((i) => ({ x: head.x + (i % cols) * (bw + gap), y: top + Math.floor(i / cols) * (bh + gap), w: bw, h: bh }));
      return { head, fb, rects };
    }
    function choose(i: number): void {
      if (ctx.locked || chosen !== null || p.mode !== 'quiz') return;
      chosen = i;
      tries += 1;
      history.push(quiz.options[i]!.ok);
      const ok = quiz.options[i]!.ok;
      if (ok) right += 1;
      pop.play();
      updateQuizReadouts();
      ctx.announce(ok ? ctx.t('ok') : `${ctx.t('no')} ${ctx.t(quiz.options[i]!.mistake ?? 'formula')}`);
      ctx.requestRender();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        if (p.mode !== 'quiz') return null;
        const i = quizLayout().rects.findIndex((r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
        return i < 0 ? null : String(i);
      },
      onTap: (id) => choose(Number(id)),
      onHover: (id) => {
        hover = id === null ? null : Number(id);
        surface.setCursor(id === null || chosen !== null ? '' : 'pointer');
        ctx.requestRender();
      },
    });
    function quizHead(): string {
      return tr(quiz.kind === 'expand' ? 'qExpand' : 'qFactor', { q: p.q });
    }
    function quizFeedback(): { text: string; ok: boolean | null } {
      if (chosen === null) return { text: ctx.t('tapMsg'), ok: null };
      const o = quiz.options[chosen]!;
      return o.ok ? { text: ctx.t('ok'), ok: true } : { text: `${ctx.t('no')} ${ctx.t(o.mistake ?? 'formula')}`, ok: false };
    }
    function updateQuizReadouts(): void {
      if (p.mode !== 'quiz') {
        ctx.readout('task', null);
        ctx.readout('fb', null);
        return;
      }
      ctx.readout('task', `${quizHead()} ${quiz.question}`);
      const fb = quizFeedback();
      ctx.readout('fb', tries > 0 ? `${fb.text} (${tr('score', { r: right, n: tries })})` : fb.text);
    }
    /** Punktereihe: die letzten Antworten (voll) und die offene Aufgabe (Ring). */
    function scoreDots(x: number, y: number): void {
      const g = surface.g;
      const shown = history.slice(chosen === null ? -7 : -8);
      const count = shown.length + (chosen === null ? 1 : 0);
      for (let i = 0; i < count; i++) {
        g.beginPath();
        g.arc(x - (count - 1 - i) * 14, y, 4.5, 0, Math.PI * 2);
        if (i < shown.length) {
          g.fillStyle = ctx.theme.series[shown[i] ? 2 : 1]!;
          g.fill();
        } else {
          g.strokeStyle = ctx.theme.muted;
          g.lineWidth = 1.5;
          g.stroke();
        }
      }
    }
    function renderQuiz(): void {
      const g = surface.begin();
      const { width: w } = surface;
      const small = w < 520;
      const ok = ctx.theme.series[2]!;
      const bad = ctx.theme.series[1]!;
      const { head, fb: fbLines, rects } = quizLayout();
      drawCard(g, head, ctx.theme, ctx.theme.series[0]!);
      // Kopf: Aufgabe, Punktereihe, Term, Rückmeldung
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillStyle = ctx.theme.muted;
      g.font = `600 ${small ? 13 : 15}px ${ctx.theme.font}`;
      g.fillText(quizHead(), head.x + 16, head.y + 20);
      scoreDots(head.x + head.w - 18, head.y + 20);
      g.textAlign = 'center';
      g.fillStyle = ctx.theme.text;
      let qs = small ? 28 : 42;
      do g.font = `italic 600 ${qs}px ${ctx.theme.mathFont}`;
      while (g.measureText(quiz.question).width > head.w - 24 && (qs -= 2) > 16);
      g.fillText(quiz.question, w / 2, head.y + (small ? 50 : 66));
      const fb = quizFeedback();
      g.font = `${fb.ok === null ? 'normal' : '600'} ${small ? 13 : 15}px ${ctx.theme.font}`;
      g.fillStyle = fb.ok === null ? ctx.theme.muted : fb.ok ? ok : bad;
      fbLines.forEach((l, i) => g.fillText(l, w / 2, head.y + (small ? 76 : 104) + i * 18));
      const pk = pop.running ? pop.value : 1;
      quiz.options.forEach((o, i) => {
        const r = rects[i]!;
        const isChosen = chosen === i;
        const reveal = chosen !== null && o.ok;
        const focus = ctx.keyFocus === String(i) || hover === i;
        const grow = isChosen ? 1 + 0.02 * (1 - Math.abs(1 - pk)) : 1;
        const rr: Rect = { x: r.x - (r.w * (grow - 1)) / 2, y: r.y - (r.h * (grow - 1)) / 2, w: r.w * grow, h: r.h * grow };
        g.save();
        softShadow(g, ctx.theme.dark, focus ? 14 : 8, 2);
        roundRect(g, rr.x, rr.y, rr.w, rr.h, 12);
        g.fillStyle = reveal ? withAlpha(ok, 0.16) : isChosen && !o.ok ? withAlpha(bad, 0.14) : ctx.theme.bg;
        g.fill();
        g.restore();
        roundRect(g, rr.x, rr.y, rr.w, rr.h, 12);
        g.strokeStyle = reveal ? ok : isChosen ? bad : focus ? ctx.theme.series[0]! : ctx.theme.grid;
        g.lineWidth = reveal || isChosen || focus ? 2.5 : 1;
        g.stroke();
        g.fillStyle = ctx.theme.muted;
        g.font = `600 13px ${ctx.theme.font}`;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        g.fillText('ABCD'[i]!, rr.x + 10, rr.y + 8);
        if (reveal || isChosen) {
          g.textAlign = 'right';
          g.fillStyle = reveal ? ok : bad;
          g.font = `600 16px ${ctx.theme.font}`;
          g.fillText(reveal ? '✓' : '✗', rr.x + rr.w - 10, rr.y + 8);
        }
        g.fillStyle = ctx.theme.text;
        let os = small ? 21 : 30;
        do g.font = `italic ${os}px ${ctx.theme.mathFont}`;
        while (g.measureText(o.text).width > rr.w - 14 && (os -= 1) > 12);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(o.text, rr.x + rr.w / 2, rr.y + rr.h / 2);
      });
      keysOn = true;
      ctx.setKeyTargets(quiz.options.map((o, i) => ({ id: String(i), label: tr('option', { k: 'ABCD'[i]!, t: o.text }), rect: rects[i], disabled: chosen !== null, activate: () => choose(i) })));
      if (pop.running) ctx.requestRender();
    }

    return {
      update(changed, source) {
        if (changed.has('q') || source === 'init' || source === 'replace') newQuiz();
        if (changed.has('mode') || changed.has('pc')) {
          filled = false;
          fillFrom = 0;
          fillTween.finish();
          ctx.setAction('fill', { label: ctx.t('fill') });
          rangeKey = '';
        }
        if (p.mode !== 'quiz' && keysOn) {
          keysOn = false;
          ctx.setKeyTargets([]);
        }
        for (const k of ['formula', 'numbers', 'hint', 'calc', 'task', 'fb']) ctx.readout(k, null);
        if (p.mode === 'quiz') {
          updateQuizReadouts();
          return;
        }
        if (p.mode === 'mental') {
          ctx.readout('calc', mentalLines().join(' '));
          return;
        }
        if (p.mode === 'complete') {
          ctx.readout('calc', completeLines().map((l) => l.text).join(' '));
          return;
        }
        if (changed.has('formula')) {
          split = false;
          startP = 0;
          targetP = 0;
          tween.finish();
        }
        updateActionLabel();
        fitRange();
        const e = expand(p.formula as Formula, p.a, p.b);
        const s = (k: number, text: string) => `<span style="color:var(--series-${k});font-weight:700">${text}</span>`;
        const sq = '<sup>2</sup>';
        const v = (x: string) => `<var>${x}</var>`;
        const formulas: Record<Formula, string> = {
          '1': `(${v('a')} + ${v('b')})${sq} = ${s(1, `${v('a')}${sq}`)} + ${s(4, `2${v('a')}${v('b')}`)} + ${s(2, `${v('b')}${sq}`)}`,
          '2': `(${v('a')} − ${v('b')})${sq} = ${s(1, `${v('a')}${sq}`)} − ${s(4, `2${v('a')}${v('b')}`)} + ${s(2, `${v('b')}${sq}`)}`,
          '3': `(${v('a')} + ${v('b')})(${v('a')} − ${v('b')}) = ${s(1, `${v('a')}${sq}`)} − ${s(2, `${v('b')}${sq}`)}`,
        };
        ctx.readout('formula', { html: formulas[p.formula as Formula] });
        const n = (x: number) => fmt.num(x);
        const nums: Record<Formula, string> = {
          '1': `(${n(p.a)} + ${n(p.b)})² = ${n(e.left)} = ${n(e.terms[0]!)} + ${n(e.terms[1]!)} + ${n(e.terms[2]!)}`,
          '2': `(${n(p.a)} − ${n(p.b)})² = ${n(e.left)} = ${n(e.terms[0]!)} − ${n(-e.terms[1]!)} + ${n(e.terms[2]!)}`,
          '3': `(${n(p.a)} + ${n(p.b)})(${n(p.a)} − ${n(p.b)}) = ${n(e.left)} = ${n(e.terms[0]!)} − ${n(-e.terms[1]!)}`,
        };
        // Die Formeln gelten für alle Zahlen; nur das Flächenmodell braucht a > b.
        const modelOk = p.formula === '1' || p.a > p.b;
        ctx.readout('numbers', nums[p.formula as Formula]);
        ctx.readout('hint', ctx.t(modelOk ? `hint${p.formula}` : 'needABHint'));
      },

      action(id) {
        if (ctx.locked) return;
        if (id === 'newq') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1 });
          return;
        }
        if (id === 'fill') {
          fillFrom = fillProgress();
          filled = !filled;
          fillTween.play(Math.max(200, 1400 * Math.abs((filled ? 1 : 0) - fillFrom)));
          ctx.setAction('fill', { label: ctx.t(filled ? 'unfill' : 'fill') });
          ctx.requestRender();
          return;
        }
        if (id !== 'toggle') return;
        // Auch mitten in der Animation an der aktuellen Stelle weitermachen
        startP = progress();
        split = !split;
        targetP = split ? 1 : 0;
        tween.play(Math.max(150, 1100 * Math.abs(targetP - startP)));
        updateActionLabel();
      },

      render() {
        if (p.mode === 'quiz') return renderQuiz();
        plot.resize();
        fitRange();
        const g = surface.begin();
        const stage = stageRect(surface.width, surface.height);
        // plot.begin() füllt seinen Bereich mit der Hintergrundfarbe: Karte davor (Rand und Schatten) und darin
        stageCard(g, stage, ctx.theme);
        plot.begin();
        stageCard(g, stage, ctx.theme);
        if (p.mode === 'mental') drawMental();
        else if (p.mode === 'complete') drawComplete();
        else if (p.formula !== '1' && p.a <= p.b) {
          // zweizeilig und mit angepasster Größe, damit nichts abgeschnitten wird (Handy)
          const size = Math.max(12, Math.min(17, plot.rect.w / 19));
          const mx = plot.rect.x + plot.rect.w / 2;
          const my = plot.rect.y + plot.rect.h / 2;
          const style = { size, color: ctx.theme.muted, align: 'center', baseline: 'middle' } as const;
          plot.textPx(mx, my - size * 0.75, ctx.t('needAB'), style);
          plot.textPx(mx, my + size * 0.75, ctx.t('stillValid'), style);
        } else if (p.formula === '1') drawFirst(progress());
        else if (p.formula === '2') drawSecond(progress());
        else drawThird(progress());
        plot.end();
        if (p.mode === 'mental') mentalCards();
        else if (p.mode === 'complete') completeCards();
        else areaCards();
        if (tween.running || fillTween.running) ctx.requestRender();
      },

      destroy: () => surface.destroy(),
    };
  },
});
