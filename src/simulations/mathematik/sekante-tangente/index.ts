import { clamp, defineSimulation, ease, offscreenCanvas, Plot, roundRect, scaledSprite, seededRandom, softShadow, Surface, tintedSprite, Tween, withAlpha } from '../../../sim-core';
import { drawHeader, type HeaderKey, type HeaderLine } from './kopfzeile';
import { drawSide, type SideBlock } from './side';
import { differenceQuotient, FUNCTIONS, fitTask, isDifferentiable, isExactAt, slopeAngleError, tangentGap, type FitTask, type FunctionId } from './model';

const L = (de: string, en: string) => ({ de, en });
const H_MIN = 0.001;
const RANGES: Record<FunctionId, { x: [number, number]; y: [number, number]; x0: [number, number] }> = {
  x2: { x: [-3.5, 3.5], y: [-1.5, 9], x0: [-3, 3] },
  cubic: { x: [-4, 4], y: [-3.2, 3.2], x0: [-3.5, 3.5] },
  sin: { x: [-1, 7.3], y: [-1.8, 1.8], x0: [-0.8, 7] },
  exp: { x: [-3, 2.6], y: [-0.8, 7.5], x0: [-2.8, 2] },
  abs: { x: [-3.5, 3.5], y: [-1.5, 4.5], x0: [-3, 3] },
  car: { x: [-0.6, 8.6], y: [-0.8, 8.8], x0: [0, 7] },
};

/** Aufteilung der Bühne: Lupe rechts bzw. unten, Straße oben. */
const wideStage = (w: number, h: number) => w >= 640 || w > h * 1.3;

/**
 * Von der Sekante zur Tangente: Der Differenzenquotient
 * (f(x₀ + h) − f(x₀)) / h ist die Steigung der Sekante durch P und Q. Für
 * h → 0 wird aus der Sekante die Tangente in P.
 */
export default defineSimulation({
  id: 'sekante-tangente',
  images: { car: 'auto.webp' },
  dragHint: true,
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'secant', label: L('Sekante wird Tangente', 'Secant becomes tangent') },
        { value: 'zoom', label: L('Lupe: Graph wird gerade', 'Magnifier: the graph gets straight') },
        { value: 'speed', label: L('Geschwindigkeit eines Autos', 'Speed of a car') },
        { value: 'fit', label: L('Spiel: Tangente anlegen', 'Game: place the tangent') },
      ],
      default: 'secant',
    },
    { key: 'zl', type: 'number', label: L('Vergrößerung der Lupe', 'Magnification'), min: 0, max: 6, step: 1, default: 2, display: (v: number) => `${2 ** v}×`, visibleIf: (v) => v.mode === 'zoom' },
    { key: 'q', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'fit' },
    { key: 'mu', type: 'number', label: L('Deine Steigung', 'Your slope'), min: -8, max: 8, step: 0.05, default: 0, visibleIf: (v) => v.mode === 'fit' },
    {
      key: 'fn',
      type: 'choice',
      label: L('Funktion', 'Function'),
      options: [
        { value: 'x2', label: L('f(x) = x²', 'f(x) = x²') },
        { value: 'cubic', label: L('f(x) = 0,25x³ − x', 'f(x) = 0.25x³ − x') },
        { value: 'sin', label: L('f(x) = sin x', 'f(x) = sin x') },
        { value: 'exp', label: L('f(x) = eˣ', 'f(x) = eˣ') },
        { value: 'abs', label: L('f(x) = |x| (Knick)', 'f(x) = |x| (kink)') },
      ],
      default: 'x2',
      visibleIf: (v) => v.mode === 'secant' || v.mode === 'zoom',
    },
    { key: 'x0', type: 'number', label: L('Stelle x₀ (beim Auto: Zeitpunkt t₀ in s)', 'Point x₀ (for the car: time t₀ in s)'), min: -3.5, max: 7, step: 0.01, default: 1, visibleIf: (v) => v.mode !== 'fit' },
    { key: 'h', type: 'number', label: L('Abstand h', 'Distance h'), min: -3, max: 3, step: 0.001, default: 1.5, visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { key: 'triangle', type: 'boolean', group: 'view', label: L('Steigungsdreieck', 'Slope triangle'), default: true, visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { key: 'tangent', type: 'boolean', group: 'view', label: L('Tangente einzeichnen', 'Show tangent'), default: false, visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { key: 'trace', type: 'boolean', group: 'view', label: L('Ableitungsgraph f′ entstehen lassen', 'Trace the derivative f′'), default: false, visibleIf: (v) => v.mode === 'secant' },
    { key: 'grid', type: 'boolean', group: 'view', label: L('Gitternetz', 'Grid'), default: true },
  ],
  hint: (v) => {
    if (v.mode === 'zoom') return L('Tipp: Zoom in die Lupe hinein – irgendwann sieht der Graph aus wie eine Gerade: die Tangente.', 'Tip: Zoom into the magnifier – at some point the graph looks like a straight line: the tangent.');
    if (v.mode === 'speed') return L('Tipp: Zieh P oder Q. Die Sekante zeigt die Durchschnittsgeschwindigkeit, die Tangente die Anzeige des Tachos.', 'Tip: Drag P or Q. The secant shows the average speed, the tangent the speedometer reading.');
    if (v.mode === 'fit') return L('Tipp: Dreh die Gerade am Griff, bis sie den Graphen in P nur berührt, und tippe auf „Prüfen“.', 'Tip: Turn the line by its handle until it just touches the graph at P, then tap “Check”.');
    return L('Tipp: Zieh die Punkte P und Q – wird h klein, wird die Sekante zur Tangente.', 'Tip: Drag points P and Q – as h gets small, the secant becomes the tangent.');
  },
  actions: [
    { id: 'limit', label: L('h → 0', 'h → 0'), primary: true, visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { id: 'back', label: L('h zurücksetzen', 'Reset h'), visibleIf: (v) => v.mode === 'secant' || v.mode === 'speed' },
    { id: 'zoomin', label: L('Hineinzoomen', 'Zoom in'), primary: true, visibleIf: (v) => v.mode === 'zoom' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'fit' },
    { id: 'newq', label: L('Neue Aufgabe', 'New task'), visibleIf: (v) => v.mode === 'fit' },
  ],
  readouts: [
    { key: 'dq', label: L('Differenzenquotient (Sekantensteigung)', 'Difference quotient (secant slope)') },
    { key: 'table', label: L('Annäherung für kleiner werdendes h', 'Approximation as h gets smaller') },
    { key: 'tangent', label: L('Tangentensteigung f′(x₀)', 'Tangent slope f′(x₀)'), spoiler: true },
    { key: 'speed', label: L('Geschwindigkeit', 'Speed') },
    { key: 'gap', label: L('Lupe', 'Magnifier') },
    { key: 'fit', label: L('Spiel', 'Game') },
  ],
  presets: [
    { id: 'start', label: L('Parabel', 'Parabola'), values: {} },
    { id: 'negative', label: L('h negativ', 'Negative h'), values: { h: -1.5 } },
    { id: 'cubic', label: L('Kubische Funktion', 'Cubic function'), values: { fn: 'cubic', x0: -1, h: 2 } },
    { id: 'sine', label: L('Sinus mit Ableitungsgraph', 'Sine with derivative'), values: { fn: 'sin', x0: 0.5, h: 1, trace: true } },
    { id: 'exp', label: L('e-Funktion', 'Exponential function'), values: { fn: 'exp', x0: 0, h: 1.2, tangent: true } },
    { id: 'kink', label: L('Knick bei |x|', 'Kink of |x|'), values: { fn: 'abs', x0: 0, h: 1 } },
    { id: 'zoom', label: L('Lupe an der Parabel', 'Magnifier on the parabola'), values: { mode: 'zoom', fn: 'x2', x0: 1, zl: 2 } },
    { id: 'speed', label: L('Auto: Durchschnitt und Tacho', 'Car: average and speedometer'), values: { mode: 'speed', x0: 2, h: 2, tangent: true } },
    { id: 'fit', label: L('Spiel: Tangente anlegen', 'Game: place the tangent'), values: { mode: 'fit', q: 1, mu: 0 } },
  ],
  strings: {
    de: {
      canvas:
        'Graph einer Funktion mit dem Punkt P an der Stelle x₀ und dem Punkt Q an der Stelle x₀ + h. Die Sekante durch P und Q ist durchgezogen, die Tangente in P gestrichelt. Das Steigungsdreieck zeigt h und Δy; auf Wunsch entsteht der Graph der Ableitung f′.',
      secant: 'Sekante',
      tangent: 'Tangente',
      zero: 'h = 0: Der Differenzenquotient ist nicht definiert (Division durch 0) – gezeichnet ist die Tangente.',
      zeroKink: 'h = 0: Der Differenzenquotient ist nicht definiert (Division durch 0). Hier gibt es auch keine Tangente: Der Graph hat einen Knick.',
      noTangent: 'keine (Knick)',
      kink: 'existiert nicht: Knick. Für h > 0 ist der Differenzenquotient 1, für h < 0 ist er −1.',
      derivative: 'Ableitung',
      avg: 'Durchschnittsgeschwindigkeit von {a} s bis {b} s: Δs / Δt = {ds} m / {dt} s {rel} {v} m/s',
      inst: 'Tacho bei t₀ = {t} s: v = s′(t₀) = {v} m/s',
      tacho: 'Tacho',
      yourLine: 'deine Gerade',
      avgShort: 'Durchschnitt',
      road: 'Weg in m',
      lens: 'Lupe {k}×',
      gapText: 'In der Lupe ist das Fenster {w} breit. Größter Abstand zwischen Graph und Tangente: {g}',
      gapKink: 'An einem Knick wird der Graph nie gerade – zwei Halbgeraden bleiben sichtbar.',
      fitTask: 'Aufgabe {q}: Lege die Tangente an f(x) = {f} im Punkt P an. Dreh die Gerade am Griff und tippe dann auf „Prüfen“.',
      fitGreat: 'Sehr gut! Deine Steigung {u}, exakt f′({x}) {rel} {m}.',
      fitGood: 'Gut – fast. Deine Steigung {u}, exakt f′({x}) {rel} {m}.',
      fitNo: 'Noch nicht: Deine Gerade schneidet den Graphen. Deine Steigung {u}, exakt f′({x}) {rel} {m}.',
      fitWait: 'Dreh die Gerade, bis sie den Graphen in P nur berührt.',
      sideDq: 'Differenzenquotient',
      zeroShort: 'h = 0: nicht definiert (Division durch 0)',
      sideFit: 'Tangente anlegen',
      yourSlope: 'Deine Gerade',
      noteLimit: 'Merke: Geht h gegen 0, nähert sich m der Tangentensteigung f′(x₀).',
      noteKink: 'Am Knick liefern h > 0 und h < 0 verschiedene Grenzwerte.',
      noteFit: 'Die Tangente hat in P dieselbe Richtung wie der Graph.',
      score: 'Treffer: {k} von {n}',
    },
    en: {
      canvas:
        'Graph of a function with the point P at x₀ and the point Q at x₀ + h. The secant through P and Q is a solid line, the tangent at P is dashed. The slope triangle shows h and Δy; optionally the graph of the derivative f′ is traced.',
      secant: 'Secant',
      tangent: 'Tangent',
      zero: 'h = 0: the difference quotient is undefined (division by 0) – the tangent is shown.',
      zeroKink: 'h = 0: the difference quotient is undefined (division by 0). There is no tangent here either: the graph has a kink.',
      noTangent: 'none (kink)',
      kink: 'does not exist: kink. For h > 0 the difference quotient is 1, for h < 0 it is −1.',
      derivative: 'Derivative',
      avg: 'Average speed from {a} s to {b} s: Δs / Δt = {ds} m / {dt} s {rel} {v} m/s',
      inst: 'Speedometer at t₀ = {t} s: v = s′(t₀) = {v} m/s',
      tacho: 'Speedometer',
      yourLine: 'your line',
      avgShort: 'Average',
      road: 'Distance in m',
      lens: 'Magnifier {k}×',
      gapText: 'The magnifier window is {w} wide. Largest gap between graph and tangent: {g}',
      gapKink: 'At a kink the graph never becomes straight – two half-lines remain visible.',
      fitTask: 'Task {q}: Place the tangent to f(x) = {f} at the point P. Turn the line by its handle, then tap “Check”.',
      fitGreat: 'Very good! Your slope {u}, exactly f′({x}) {rel} {m}.',
      fitGood: 'Good – almost. Your slope {u}, exactly f′({x}) {rel} {m}.',
      fitNo: 'Not yet: your line cuts the graph. Your slope {u}, exactly f′({x}) {rel} {m}.',
      fitWait: 'Turn the line until it just touches the graph at P.',
      sideDq: 'Difference quotient',
      zeroShort: 'h = 0: undefined (division by 0)',
      sideFit: 'Place the tangent',
      yourSlope: 'Your line',
      noteLimit: 'Remember: as h tends to 0, m approaches the tangent slope f′(x₀).',
      noteKink: 'At a kink, h > 0 and h < 0 give different limits.',
      noteFit: 'At P the tangent has the same direction as the graph.',
      score: 'Hits: {k} of {n}',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    let task: FitTask = fitTask(seededRandom(1));
    let checked: { err: number } | null = null;
    let tries = 0;
    let good = 0;
    const fnId = (): FunctionId => (p.mode === 'speed' ? 'car' : p.mode === 'fit' ? task.fn : (p.fn as FunctionId));
    const fn = () => FUNCTIONS[fnId()];
    const range = () => RANGES[fnId()];
    /** Platz der Karte bei „Sekante“ und „Spiel“: Breite (breit) bzw. Höhe (am Handy). */
    const sideWide = (w: number, h: number) => w >= 520 && wideStage(w, h);
    const sideSize = (w: number, h: number) => (sideWide(w, h) ? Math.round(clamp(w * 0.33, 232, 330)) : p.mode === 'fit' ? 82 : 92);
    const sideRect = () => {
      const { width: w, height } = surface;
      const size = sideSize(w, height - band);
      return sideWide(w, height - band) ? { x: w - size + 2, y: band + 4, w: size - 10, h: height - band - 8 } : { x: 8, y: height - size + 6, w: w - 16, h: size - 10 };
    };
    /** Straßenstreifen oben (Auto) in Pixeln. */
    const roadH = (h: number) => Math.max(110, Math.min(170, h * 0.3));
    /** Höhe der Kopfzeile (Legende, Aufgabe) über Straße und Koordinatensystem. */
    let band = 0;
    const plot = new Plot(surface, {
      x: RANGES.x2.x,
      y: RANGES.x2.y,
      region: (w, fullH) => {
        const h = fullH - band;
        const y = band;
        if (p.mode === 'zoom') return wideStage(w, h) ? { x: 0, y, w: Math.round(w * 0.55), h } : { x: 0, y, w, h: Math.round(h * 0.5) };
        if (p.mode === 'speed') {
          const r = roadH(h);
          return { x: 0, y: y + r, w, h: h - r };
        }
        const side = sideSize(w, h);
        return sideWide(w, h) ? { x: 0, y, w: w - side, h } : { x: 0, y, w, h: h - side };
      },
    });
    const lens = new Plot(surface, {
      x: [-1, 1],
      y: [-1, 1],
      pan: false,
      zoom: false,
      controls: false,
      region: (w, fullH) => {
        const h = fullH - band;
        return wideStage(w, h)
          ? { x: Math.round(w * 0.55) + 12, y: band + 4, w: w - Math.round(w * 0.55) - 24, h: h - 16 }
          : { x: 12, y: band + Math.round(h * 0.5) + 10, w: w - 24, h: h - Math.round(h * 0.5) - 20 };
      },
    });
    const zoomTween = new Tween(900, ease.inOutCubic);
    let zoomFrom = p.zl;
    const zoomLevel = () => (zoomTween.running ? zoomFrom + (p.zl - zoomFrom) * zoomTween.value : p.zl);
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const color = {
      f: () => ctx.theme.series[0]!,
      secant: () => ctx.theme.series[3]!,
      tangent: () => ctx.theme.series[2]!,
      q: () => ctx.theme.series[1]!,
      derivative: () => ctx.theme.series[4]!,
    };
    const editable = () => !ctx.locked && !limit.running && p.mode !== 'fit';

    // Animation h → 0 (logarithmisch, damit man das Annähern sieht)
    const limit = new Tween(2600, ease.inOutCubic);
    let hFrom = 1;
    let hTo = 1;
    let animating = false;
    const hNow = (): number => {
      if (!animating) return p.h;
      const t = limit.value;
      const sign = Math.sign(hFrom) || 1;
      return sign * Math.abs(hFrom) * (Math.abs(hTo) / Math.abs(hFrom)) ** t;
    };

    const clampX0 = (x: number) => clamp(x, range().x0[0], range().x0[1]);
    plot.addHandle({
      get: () => [p.x0, fn().f(p.x0)],
      set: (x) => ctx.set({ x0: clampX0(x) }),
      axis: 'x',
      enabled: editable,
      color: color.f,
    });
    plot.addHandle({
      get: () => {
        const xq = p.x0 + hNow();
        return [xq, fn().f(xq)];
      },
      set: (x) => {
        const h = clamp(x - p.x0, -3, 3);
        ctx.set({ h: Math.abs(h) < H_MIN ? 0 : h });
      },
      axis: 'x',
      enabled: () => editable() && p.mode !== 'zoom',
      color: color.q,
    });

    // Spiel: Griff auf der eigenen Geraden (etwa 90 px rechts von P)
    const fitD = () => 90 / plot.scale.x;
    plot.addHandle({
      get: () => [task.x0 + fitD(), FUNCTIONS[task.fn].f(task.x0) + p.mu * fitD()],
      set: (x, y) => {
        const dx = x - task.x0;
        if (Math.abs(dx) < 0.05) return;
        ctx.set({ mu: clamp((y - FUNCTIONS[task.fn].f(task.x0)) / dx, -8, 8) });
      },
      enabled: () => !ctx.locked && p.mode === 'fit' && checked === null,
      color: () => ctx.theme.series[3]!,
    });

    const dec = (x: string) => (ctx.lang === 'de' ? x : x.replace(/(\d),(\d)/g, '$1.$2'));
    const num = (v: number, d = 3) => fmt.num(v, d);
    /** „=“, wenn die Zahl auf d Stellen exakt ist, sonst „≈“. */
    const eq = (v: number, d = 3) => (isExactAt(v, d) ? '=' : '≈');
    /** Negative Zahlen als Subtrahend in Klammern: 1 − (−0,77). */
    /** Gerundete Zahlen mit fester Stellenzahl (0,0099998 → „0,0100“), exakte ohne Endnullen. */
    const val = (v: number, d: number) => (isExactAt(v, d) ? num(v, d) : fmt.fixed(v, d));
    /** Negative Zahlen als Subtrahend in Klammern: 1 − (−0,77). */
    const paren = (v: number, d: number) => (val(v, d).startsWith('−') ? `(${val(v, d)})` : val(v, d));

    function fitText(): string {
      const f = FUNCTIONS[task.fn];
      if (!checked) return tr('fitTask', { q: p.q, f: dec(f.term) });
      const m = f.df(task.x0);
      const vars = { u: fmt.num(p.mu, 2), x: fmt.num(task.x0, 2), rel: eq(m, 2), m: fmt.num(m, 2) };
      return tr(checked.err <= 4 ? 'fitGreat' : checked.err <= 9 ? 'fitGood' : 'fitNo', vars);
    }
    function lensWidth(): number {
      const r = range();
      return (r.x[1] - r.x[0]) / 2 / 2 ** zoomLevel();
    }

    function updateReadouts(): void {
      for (const k of ['speed', 'gap', 'fit']) ctx.readout(k, null);
      if (p.mode === 'fit') {
        for (const k of ['dq', 'table', 'tangent']) ctx.readout(k, null);
        ctx.readout('fit', tries > 0 ? `${fitText()} (${good}/${tries})` : fitText());
        return;
      }
      if (p.mode === 'zoom') {
        const def = fn();
        ctx.readout('dq', null);
        ctx.readout('table', null);
        if (isDifferentiable(def, p.x0)) {
          const w = 2 * lensWidth();
          ctx.readout('gap', tr('gapText', { w: fmt.num(w, w < 0.1 ? 4 : 3), g: fmt.num(tangentGap(def, p.x0, w / 2), 5) }));
        } else ctx.readout('gap', ctx.t('gapKink'));
      }
      if (p.mode === 'speed') {
        const car = FUNCTIONS.car;
        const h = hNow();
        const a = Math.min(p.x0, p.x0 + h);
        const b = Math.max(p.x0, p.x0 + h);
        const ds = car.f(b) - car.f(a);
        const v = Math.abs(h) < 1e-9 ? car.df(p.x0) : ds / (b - a);
        const avg = Math.abs(h) < 1e-9 ? '' : tr('avg', { a: fmt.num(a, 2), b: fmt.num(b, 2), ds: fmt.num(ds, 3), dt: fmt.num(b - a, 3), rel: eq(v, 3), v: fmt.num(v, 3) });
        ctx.readout('speed', `${avg}${avg ? ' · ' : ''}${tr('inst', { t: fmt.num(p.x0, 2), v: fmt.num(car.df(p.x0), 2) })}`);
      }
      if (p.mode === 'zoom') {
        const f = fn();
        const d = f.df(p.x0);
        ctx.readout('tangent', {
          html: isDifferentiable(f, p.x0)
            ? `<var>f</var>′(<var>x</var>) = ${dec(f.derivative)}, &nbsp;<var>f</var>′(${num(p.x0, 2)}) ${eq(d)} <strong>${num(d)}</strong>`
            : `<var>f</var>′(${num(p.x0, 2)}) ${ctx.t('kink')}`,
        });
        return;
      }
      const f = fn();
      const h = hNow();
      const x0 = p.x0;
      const diff = isDifferentiable(f, x0);
      if (Math.abs(h) < 1e-9) {
        ctx.readout('dq', ctx.t(diff ? 'zero' : 'zeroKink'));
      } else {
        const m = differenceQuotient(f.f, x0, h);
        // Bei kleinem h unterscheiden sich die Funktionswerte erst in späteren Nachkommastellen
        const dv = Math.abs(h) < 0.01 ? 6 : Math.abs(h) < 0.1 ? 4 : 3;
        // h hat die Schrittweite 0,001: immer bis zu 3 Stellen (num lässt Endnullen weg)
        const dh = 3;
        const y1 = f.f(x0 + h);
        const y0 = f.f(x0);
        // „=“ nur, wenn alle eingesetzten Zahlen exakt sind, sonst „≈“
        const inserted = isExactAt(y1, dv) && isExactAt(y0, dv) && isExactAt(h, dh) ? '=' : '≈';
        ctx.readout('dq', {
          html:
            `<var>m</var><sub>s</sub> = <span class="frac"><span><var>f</var>(${num(x0 + h, dh + 1)}) − <var>f</var>(${num(x0, 2)})</span><span>${num(h, dh)}</span></span>` +
            ` ${inserted} <span class="frac"><span>${val(y1, dv)} − ${paren(y0, dv)}</span><span>${num(h, dh)}</span></span> ${eq(m)} <strong>${val(m, 3)}</strong>`,
        });
      }
      const sign = h < 0 ? -1 : 1;
      const rows = [1, 0.1, 0.01, 0.001]
        .map((value) => {
          const hh = sign * value;
          const current = Math.abs(Math.abs(h) - value) < value * 0.05;
          const mm = differenceQuotient(f.f, x0, hh);
          // Gerundete Werte mit fester Stellenzahl (0,99998 → „1,0000“, nicht „1“)
          const ms = isExactAt(mm, 4) ? num(mm, 4) : fmt.fixed(mm, 4);
          return `<tr${current ? ' class="is-current"' : ''}><td>${num(hh, value < 0.01 ? 3 : value < 0.1 ? 2 : 1)}</td><td>${ms}</td></tr>`;
        })
        .join('');
      ctx.readout('table', { html: `<table class="mini-table"><tr><th><var>h</var></th><th><var>m</var><sub>s</sub></th></tr>${rows}</table>` });
      const d = f.df(x0);
      ctx.readout('tangent', {
        html: diff
          ? `<var>f</var>′(<var>x</var>) = ${dec(f.derivative)}, &nbsp;<var>f</var>′(${num(x0, 2)}) ${eq(d)} <strong>${num(d)}</strong>`
          : `<var>f</var>′(${num(x0, 2)}) ${ctx.t('kink')}`,
      });
    }

    function fitRange(): void {
      const r = range();
      plot.setRange(r.x, r.y);
    }

    /** Kopfzeile zeichnen; ändert sich ihre Höhe, rücken Straße, Graph und Lupe nach. */
    function setHeader(lines: HeaderLine[], keys: HeaderKey[]): void {
      const h = drawHeader(surface.g, ctx.theme, surface.width, lines, keys, ctx.theme.series[3]);
      if (h !== band) {
        band = h;
        plot.resize();
        lens.resize();
      }
    }

    /* ───────────── Lupe ───────────── */

    function renderLens(): void {
      const theme = ctx.theme;
      const f = fn();
      const x0 = p.x0;
      const y0 = f.f(x0);
      const lr = lens.rect;
      const w = lensWidth();
      const wy = (w * lr.h) / Math.max(1, lr.w);
      lens.resize();
      lens.setRange([x0 - w, x0 + w], [y0 - wy, y0 + wy]);
      const g = surface.g;
      g.save();
      softShadow(g, theme.dark, 14, 3);
      roundRect(g, lr.x, lr.y, lr.w, lr.h, 14);
      g.fillStyle = theme.bg;
      g.fill();
      g.restore();
      lens.begin();
      lens.grid();
      const slope = f.df(x0);
      if (Number.isFinite(slope)) lens.line([x0, y0], [x0 + 1, y0 + slope], { color: color.tangent(), width: 3, dash: [9, 6] });
      lens.fn(f.f, { color: color.f(), width: 3.5 });
      lens.point(x0, y0, { color: color.f(), radius: 6 });
      lens.end();
      roundRect(g, lr.x, lr.y, lr.w, lr.h, 14);
      g.strokeStyle = theme.series[3]!;
      g.lineWidth = 2;
      g.stroke();
      g.font = `600 15px ${theme.font}`;
      g.fillStyle = theme.series[3]!;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(tr('lens', { k: Math.round(2 ** zoomLevel()) }), lr.x + 12, lr.y + 10);
    }

    /* ───────────── Auto auf der Straße ───────────── */

    /**
     * Auto in Seitenansicht, fährt nach rechts. `x` Mitte, `y` Fahrbahn (Unterkante der Räder),
     * `u` Maßstab (1 ≈ 60 px lang).
     */
    let shadedCar: { base: HTMLCanvasElement; shade: string; canvas: HTMLCanvasElement } | undefined;

    /** Auto-Foto; im Dunkelmodus mit Schleier nur über dem Auto. */
    function carSprite(photo: HTMLImageElement, w: number, h: number): HTMLCanvasElement {
      const base = scaledSprite(photo, w, h, surface.dpr);
      if (!ctx.theme.dark) return base;
      const shade = withAlpha(ctx.theme.bg, 0.45);
      if (shadedCar?.base !== base || shadedCar.shade !== shade) {
        const { canvas, g } = offscreenCanvas(w, h, surface.dpr);
        g.drawImage(base, 0, 0, w, h);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = shade;
        g.fillRect(0, 0, w, h);
        shadedCar = { base, shade, canvas };
      }
      return shadedCar.canvas;
    }

    function drawCar(g: CanvasRenderingContext2D, x: number, y: number, col: string, alpha: number, u: number): void {
      const dark = ctx.theme.dark;
      g.save();
      g.globalAlpha = alpha;
      // Schatten auf der Fahrbahn
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.beginPath();
      g.ellipse(x, y - 1, 30 * u, 3.5 * u, 0, 0, Math.PI * 2);
      g.fill();
      const photo = ctx.images.get('car');
      if (photo) {
        // Foto (734 × 359, Räder bis Bildzeile 354) so breit wie die Zeichnung;
        // das blasse Auto bei Q in der Farbe von Q
        const w = 64 * u;
        const h = (w * photo.naturalHeight) / photo.naturalWidth;
        const top = y + 1 - (h * 354) / photo.naturalHeight;
        const sprite = alpha < 1 ? tintedSprite(photo, w, h, surface.dpr, col, { amount: 0.85 }) : carSprite(photo, w, h);
        g.drawImage(sprite, x - w / 2, top, w, h);
        g.restore();
        return;
      }
      // Karosserie mit Verlauf
      const body = g.createLinearGradient(0, y - 30 * u, 0, y - 6 * u);
      body.addColorStop(0, withAlpha('#ffffff', 0.35));
      body.addColorStop(0.35, withAlpha(col, 0));
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(x - 30 * u, y - 9 * u);
      g.lineTo(x - 30 * u, y - 17 * u);
      g.quadraticCurveTo(x - 29 * u, y - 20 * u, x - 24 * u, y - 20 * u);
      g.lineTo(x - 15 * u, y - 20 * u);
      g.lineTo(x - 9 * u, y - 29 * u);
      g.lineTo(x + 8 * u, y - 29 * u);
      g.lineTo(x + 16 * u, y - 20 * u);
      g.lineTo(x + 26 * u, y - 18 * u);
      g.quadraticCurveTo(x + 31 * u, y - 17 * u, x + 31 * u, y - 12 * u);
      g.lineTo(x + 31 * u, y - 9 * u);
      g.closePath();
      g.fill();
      g.fillStyle = body;
      g.fill();
      // Fenster mit B-Säule
      const glass = dark ? '#a9c6e8' : '#d4e6fa';
      g.fillStyle = glass;
      g.beginPath();
      g.moveTo(x - 12.5 * u, y - 20.5 * u);
      g.lineTo(x - 7.5 * u, y - 27 * u);
      g.lineTo(x - 1 * u, y - 27 * u);
      g.lineTo(x - 1 * u, y - 20.5 * u);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(x + 1.5 * u, y - 20.5 * u);
      g.lineTo(x + 1.5 * u, y - 27 * u);
      g.lineTo(x + 7 * u, y - 27 * u);
      g.lineTo(x + 12.5 * u, y - 20.5 * u);
      g.closePath();
      g.fill();
      // Scheinwerfer, Rücklicht, Zierleiste
      g.fillStyle = '#ffe27a';
      roundRect(g, x + 27.5 * u, y - 16 * u, 3.5 * u, 3 * u, 1 * u);
      g.fill();
      g.fillStyle = '#e0453a';
      roundRect(g, x - 30 * u, y - 16.5 * u, 2.5 * u, 3.5 * u, 1 * u);
      g.fill();
      g.strokeStyle = withAlpha('#000000', 0.18);
      g.lineWidth = Math.max(1, u);
      g.beginPath();
      g.moveTo(x - 27 * u, y - 13 * u);
      g.lineTo(x + 28 * u, y - 13 * u);
      g.stroke();
      // Räder mit Felgen
      for (const wx of [x - 17 * u, x + 18 * u]) {
        g.fillStyle = '#1d222b';
        g.beginPath();
        g.arc(wx, y - 6 * u, 6 * u, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = dark ? '#9aa5b5' : '#c3cad4';
        g.beginPath();
        g.arc(wx, y - 6 * u, 3 * u, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }

    /** Runder Tacho (270°) mit Zeiger für die momentane und die mittlere Geschwindigkeit. */
    function drawTacho(cx: number, cy: number, R: number, v: number, avg: number | null, small: boolean): void {
      const g = surface.g;
      const theme = ctx.theme;
      const vMax = 2;
      const a0 = Math.PI * 0.75;
      const ang = (x: number) => a0 + (Math.min(vMax, Math.max(0, x)) / vMax) * Math.PI * 1.5;
      // Gehäuse mit Rand
      g.save();
      softShadow(g, theme.dark, 10, 2);
      const bezel = g.createLinearGradient(0, cy - R, 0, cy + R);
      bezel.addColorStop(0, theme.dark ? '#5b6577' : '#eef1f5');
      bezel.addColorStop(1, theme.dark ? '#2a303b' : '#b9c1cc');
      g.fillStyle = bezel;
      g.beginPath();
      g.arc(cx, cy, R + 5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      const face = g.createRadialGradient(cx, cy - R * 0.3, R * 0.1, cx, cy, R);
      face.addColorStop(0, theme.dark ? '#1f2633' : '#ffffff');
      face.addColorStop(1, theme.dark ? '#121722' : '#eef2f7');
      g.fillStyle = face;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fill();
      // Skala
      g.strokeStyle = withAlpha(color.tangent(), 0.25);
      g.lineWidth = R * 0.08;
      g.beginPath();
      g.arc(cx, cy, R * 0.86, a0, ang(vMax));
      g.stroke();
      g.strokeStyle = theme.text;
      g.lineCap = 'round';
      for (let k = 0; k <= 8; k++) {
        const a = ang((k / 8) * vMax);
        const major = k % 2 === 0;
        g.lineWidth = major ? 2 : 1;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * R * (major ? 0.72 : 0.78), cy + Math.sin(a) * R * (major ? 0.72 : 0.78));
        g.lineTo(cx + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9);
        g.stroke();
      }
      if (!small) {
        g.font = `normal ${Math.round(R * 0.17)}px ${theme.font}`;
        g.fillStyle = theme.muted;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (let x = 0; x <= vMax + 1e-9; x += 0.5) {
          const a = ang(x);
          g.fillText(fmt.num(x, 1), cx + Math.cos(a) * R * 0.56, cy + Math.sin(a) * R * 0.56);
        }
      }
      const needle = (x: number, col: string, wdt: number, len: number) => {
        const a = ang(x);
        g.strokeStyle = col;
        g.lineWidth = wdt;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - Math.cos(a) * R * 0.12, cy - Math.sin(a) * R * 0.12);
        g.lineTo(cx + Math.cos(a) * R * len, cy + Math.sin(a) * R * len);
        g.stroke();
      };
      if (avg !== null) needle(avg, color.secant(), small ? 2 : 2.5, 0.74);
      needle(v, color.tangent(), small ? 3 : 4, 0.84);
      g.fillStyle = theme.text;
      g.beginPath();
      g.arc(cx, cy, Math.max(3, R * 0.08), 0, Math.PI * 2);
      g.fill();
      // Anzeige im unteren Teil des Zifferblatts
      g.font = `700 ${Math.round(R * (small ? 0.3 : 0.2))}px ${theme.font}`;
      g.fillStyle = color.tangent();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(fmt.num(v, 2), cx, cy + R * (small ? 0.45 : 0.66));
    }

    function renderRoad(h: number): void {
      const theme = ctx.theme;
      const g = surface.g;
      const W = surface.width;
      const H = roadH(surface.height - band);
      const top = band;
      const car = FUNCTIONS.car;
      const narrow = W < 560;
      const R = narrow ? Math.min(34, H * 0.3) : Math.min(50, H * 0.36);
      // breit: Werte als Text links neben dem Tacho
      const avg0 = Math.abs(h) > 1e-9 ? (FUNCTIONS.car.f(p.x0 + h) - FUNCTIONS.car.f(p.x0)) / h : null;
      const lines: [string, string][] = narrow
        ? []
        : [[`${ctx.t('tacho')}: ${fmt.num(car.df(p.x0), 2)} m/s`, color.tangent()], ...(avg0 !== null ? [[`${ctx.t('avgShort')}: ${fmt.num(avg0, 2)} m/s`, color.secant()] as [string, string]] : [])];
      g.font = `600 12px ${theme.font}`;
      const textW = lines.length ? Math.max(...lines.map(([t]) => g.measureText(t).width)) + 16 : 0;
      const dialW = 2 * R + (narrow ? 22 : 30);
      const left = 30;
      const right = W - dialW - textW - 20;
      const sMax = 8;
      const sx = (s: number) => left + (Math.max(0, Math.min(sMax, s)) / sMax) * (right - left);
      const roadY = top + H * 0.6;
      const roadW = Math.max(18, Math.min(28, H * 0.18));
      // Streifen: Himmel hinter der Straße, Wiese darunter
      const sky = g.createLinearGradient(0, top, 0, roadY);
      sky.addColorStop(0, withAlpha(theme.dark ? '#1c2f4d' : '#cfe6fb', 0));
      sky.addColorStop(1, theme.dark ? '#1c2f4d' : '#dcecfb');
      g.fillStyle = sky;
      g.fillRect(0, top, W, roadY - top);
      g.fillStyle = theme.dark ? '#25432d' : '#cfe8c4';
      g.fillRect(0, roadY, W, top + H - roadY - 4);
      // Fahrbahn mit Bordsteinen und Mittellinie
      const asphalt = g.createLinearGradient(0, roadY - roadW / 2, 0, roadY + roadW / 2);
      asphalt.addColorStop(0, theme.dark ? '#3a404c' : '#6b7280');
      asphalt.addColorStop(1, theme.dark ? '#2a2f39' : '#555c68');
      g.fillStyle = asphalt;
      g.fillRect(0, roadY - roadW / 2, right + 14, roadW);
      g.fillStyle = theme.dark ? '#8a93a3' : '#e5e7eb';
      g.fillRect(0, roadY - roadW / 2 - 2, right + 14, 2);
      g.fillRect(0, roadY + roadW / 2, right + 14, 2);
      g.strokeStyle = theme.dark ? '#d8c27a' : '#ffffff';
      g.lineWidth = 2;
      g.setLineDash([12, 10]);
      g.beginPath();
      g.moveTo(0, roadY);
      g.lineTo(right + 14, roadY);
      g.stroke();
      g.setLineDash([]);
      // Entfernungsmarken am Rand
      g.font = `normal 11px ${theme.font}`;
      g.fillStyle = theme.dark ? '#c9d2df' : '#3f4a3c';
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let s = 0; s <= sMax; s += narrow ? 4 : 2) {
        g.fillRect(sx(s) - 1, roadY + roadW / 2 + 2, 2, 7);
        g.fillText(`${s} m`, sx(s), roadY + roadW / 2 + 11);
      }
      const s0 = car.f(p.x0);
      const s1 = car.f(p.x0 + h);
      const u = Math.max(0.55, Math.min(1, (right - left) / 520));
      const lane = roadY - roadW * 0.06;
      if (Math.abs(h) > 1e-9) {
        // Strecke Δs zwischen den beiden Positionen über den Autos
        const yb = roadY - roadW / 2 - 33 * u;
        g.strokeStyle = color.secant();
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(sx(Math.min(s0, s1)), yb);
        g.lineTo(sx(Math.max(s0, s1)), yb);
        g.stroke();
        drawCar(g, sx(s1), lane, color.q(), 0.45, u);
      }
      drawCar(g, sx(s0), lane, color.f(), 1, u);
      // Tacho rechts
      const avg = Math.abs(h) > 1e-9 ? (s1 - s0) / h : null;
      const cx = W - dialW / 2 - 6;
      const cy = top + H * (narrow ? 0.42 : 0.46);
      drawTacho(cx, cy, R, car.df(p.x0), avg, narrow);
      g.font = `600 12px ${theme.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      lines.forEach(([t, c], i) => {
        g.fillStyle = c;
        g.fillText(t, cx - R - 14, cy + (i - (lines.length - 1) / 2) * 18);
      });
    }

    /* ───────────── Karte neben dem Graphen ───────────── */

    function renderSide(h: number): void {
      const t = ctx.theme;
      const wide = sideWide(surface.width, surface.height - band);
      const blocks: SideBlock[] = [];
      if (p.mode === 'fit') {
        const user = t.series[3]!;
        blocks.push({ kind: 'result', value: `${ctx.t('yourSlope')}: m = ${num(p.mu, 2)}`, color: user });
        if (wide) {
          blocks.push({ kind: 'slope', m: p.mu, color: user, right: '1', up: num(p.mu, 2) });
          blocks.push({ kind: 'text', value: ctx.t('noteFit'), muted: true });
          if (tries) blocks.push({ kind: 'text', value: tr('score', { k: good, n: tries }), bold: true });
        }
        drawSide(surface.g, t, sideRect(), ctx.t('sideFit'), user, blocks);
        return;
      }
      const f = fn();
      const x0 = p.x0;
      const accent = color.secant();
      const diff = isDifferentiable(f, x0);
      if (Math.abs(h) < 1e-9) {
        if (wide) blocks.push({ kind: 'frac', lead: 'm =', num: 'f(x₀ + h) − f(x₀)', den: 'h' });
        blocks.push({ kind: 'text', value: ctx.t(!wide ? 'zeroShort' : diff ? 'zero' : 'zeroKink'), muted: true });
      } else {
        // Stellenzahlen und „=“/„≈“ wie bei den Messwerten
        const dv = Math.abs(h) < 0.01 ? 6 : Math.abs(h) < 0.1 ? 4 : 3;
        const y1 = f.f(x0 + h);
        const y0 = f.f(x0);
        const m = differenceQuotient(f.f, x0, h);
        const inserted = isExactAt(y1, dv) && isExactAt(y0, dv) && isExactAt(h, 3) ? '=' : '≈';
        if (wide) {
          blocks.push({ kind: 'frac', lead: 'm =', num: 'f(x₀ + h) − f(x₀)', den: 'h' });
          blocks.push({ kind: 'frac', lead: '=', num: `f(${num(x0 + h, 4)}) − f(${num(x0, 2)})`, den: num(h, 3) });
        }
        const result = `${eq(m)} ${val(m, 3)}`;
        // Am Handy stehen Bruch und Ergebnis in einer Zeile (die Karte bleibt kompakt)
        blocks.push({ kind: 'frac', lead: wide ? inserted : `m ${inserted}`, num: `${val(y1, dv)} − ${paren(y0, dv)}`, den: num(h, 3), tail: wide ? undefined : result });
        if (wide) blocks.push({ kind: 'result', value: `m ${result}`, color: accent });
        if (wide) blocks.push({ kind: 'text', value: ctx.t(diff ? 'noteLimit' : 'noteKink'), muted: true });
      }
      drawSide(surface.g, t, sideRect(), ctx.t('sideDq'), accent, blocks);
    }

    /* ───────────── Spiel: Tangente anlegen ───────────── */

    function renderFit(): void {
      const theme = ctx.theme;
      const f = FUNCTIONS[task.fn];
      const x0 = task.x0;
      const y0 = f.f(x0);
      plot.begin();
      plot.grid();
      plot.axes();
      plot.fn(f.f, { color: color.f(), width: 3 });
      const user = theme.series[3]!;
      plot.line([x0, y0], [x0 + 1, y0 + p.mu], { color: user, width: 3 });
      if (checked) {
        const m = f.df(x0);
        plot.line([x0, y0], [x0 + 1, y0 + m], { color: color.tangent(), width: 2.5, dash: [8, 6] });
      }
      plot.point(x0, y0, { color: color.f(), radius: 6 });
      plot.text(x0, y0, 'P', { color: color.f(), math: true, offset: [-12, -14], size: 16, weight: 'bold' });
      plot.end();
    }

    return {
      update(changed, source) {
        if (changed.has('q') || source === 'init' || source === 'replace') {
          task = fitTask(seededRandom(p.q * 977 + 5));
          checked = null;
        }
        if (changed.has('mu') && source === 'input' && checked) checked = null;
        if (changed.has('mode') || changed.has('q') || source === 'init' || source === 'replace') {
          fitRange();
          if (source === 'input' && clampX0(p.x0) !== p.x0) ctx.set({ x0: clampX0(p.x0) });
        }
        if (changed.has('zl') && source === 'input') {
          zoomFrom = zoomLevel();
          zoomTween.play();
        }
        if (changed.has('fn')) {
          fitRange();
          // Nur bei eigener Auswahl x₀ in den sinnvollen Bereich holen
          if (source === 'input' && clampX0(p.x0) !== p.x0) ctx.set({ x0: clampX0(p.x0) });
        }
        if ((changed.has('h') || changed.has('x0') || changed.has('fn')) && source !== 'sim') animating = false;
        updateReadouts();
      },

      action(id) {
        if (ctx.locked) return;
        if (id === 'zoomin') {
          zoomFrom = zoomLevel();
          ctx.set({ zl: p.zl >= 6 ? 0 : p.zl + 1 });
          zoomTween.play();
          ctx.requestRender();
          return;
        }
        if (id === 'check') {
          const m = FUNCTIONS[task.fn].df(task.x0);
          checked = { err: slopeAngleError(p.mu, m) };
          tries += 1;
          if (checked.err <= 9) good += 1;
          updateReadouts();
          ctx.announce(fitText());
          ctx.requestRender();
          return;
        }
        if (id === 'newq') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, mu: 0 });
          return;
        }
        if (id === 'limit') {
          const h = Math.abs(p.h) < H_MIN ? 1.5 : p.h;
          hFrom = h;
          hTo = Math.sign(h) * H_MIN;
          animating = true;
          limit.play();
        } else {
          animating = false;
          limit.finish();
          ctx.set({ h: Math.sign(p.h || 1) * 1.5 });
        }
        ctx.requestRender();
      },

      resetView() {
        fitRange();
      },

      render() {
        const theme = ctx.theme;
        surface.begin();
        if (p.mode === 'fit') {
          const col = !checked ? theme.text : checked.err <= 4 ? theme.series[2]! : checked.err <= 9 ? theme.series[3]! : theme.series[1]!;
          setHeader([{ text: fitText(), bold: true, color: col }], [
            { text: `f(x) = ${dec(FUNCTIONS[task.fn].term)}`, color: color.f() },
            { text: ctx.t('yourLine'), color: theme.series[3]! },
            ...(checked ? [{ text: ctx.t('tangent'), color: color.tangent(), dash: true }] : []),
          ]);
          plot.resize();
          renderFit();
          return renderSide(0);
        }
        const f = fn();
        if (animating && !limit.running) {
          animating = false;
          ctx.set({ h: hTo });
        }
        const h = p.mode === 'zoom' ? 0 : hNow();
        const x0 = p.x0;
        const y0 = f.f(x0);
        const xq = x0 + h;
        const yq = f.f(xq);
        const isZero = Math.abs(h) < 1e-9;
        const slope = f.df(x0);
        const hasTangent = Number.isFinite(slope);
        const m = isZero ? slope : differenceQuotient(f.f, x0, h);
        const showTangent = (p.tangent || isZero) && hasTangent;

        // Legende in der Kopfzeile, Linienmuster wie im Bild: Sekante durchgezogen, Tangente gestrichelt
        const keys: HeaderKey[] = [{ text: p.mode === 'speed' ? `s(t) = ${dec(f.term)}` : `f(x) = ${dec(f.term)}`, color: color.f() }];
        if (!isZero) keys.push({ text: `${ctx.t('secant')}: m ${eq(m)} ${fmt.num(m, 3)}`, color: color.secant() });
        if (p.tangent || isZero) {
          keys.push({
            text: hasTangent ? `${ctx.t('tangent')}: m ${eq(slope)} ${fmt.num(slope, 3)}` : `${ctx.t('tangent')}: ${ctx.t('noTangent')}`,
            color: color.tangent(),
            dash: true,
          });
        }
        // Ohne Term: Welche Funktion entsteht, sollen die Lernenden selbst erkennen (Term steht in der verdeckten Karte)
        if (p.trace) keys.push({ text: `${ctx.t('derivative')} f′`, color: color.derivative() });
        setHeader([], keys);
        plot.resize();

        plot.begin();
        if (p.grid) plot.grid();
        plot.axes();

        // Ableitungsgraph (bis zur aktuellen Stelle „gezeichnet“)
        if (p.trace) {
          // An Knickstellen getrennt zeichnen (keine senkrechte Verbindungslinie)
          const cuts = [plot.bounds.xMin, ...(f.kinks ?? []), plot.bounds.xMax];
          for (let i = 0; i + 1 < cuts.length; i++) {
            const a = cuts[i]!;
            const b = cuts[i + 1]!;
            plot.fn(f.df, { color: color.derivative(), width: 1.5, dash: [5, 5], alpha: 0.45, from: a, to: b });
            plot.fn(f.df, { color: color.derivative(), width: 3, from: a, to: Math.min(b, x0) });
          }
          if (hasTangent) {
            plot.point(x0, slope, { color: color.derivative(), radius: 5 });
            plot.segment([x0, y0], [x0, slope], { color: color.derivative(), width: 1, dash: [3, 4], alpha: 0.7 });
            // Links vom Punkt beschriften; passt das nicht (linker Rand), rechts – aber nur,
            // wenn dort nicht Q liegt (h < 0). Sonst entfällt die Beschriftung statt abgeschnitten zu werden.
            const nearLeft = (x0 - plot.bounds.xMin) * plot.scale.x < 90;
            if (!nearLeft || h < 0) {
              plot.text(x0, slope, `(${fmt.num(x0, 2)} | ${fmt.num(slope, 2)})`, {
                color: color.derivative(),
                offset: [nearLeft ? 10 : -10, -12],
                align: nearLeft ? 'left' : 'right',
                size: 12,
              });
            }
          }
        }

        // Beim Auto beginnt die Bewegung bei t = 0
        plot.fn(f.f, { color: color.f(), width: 3, from: p.mode === 'speed' ? 0 : undefined });

        // Steigungsdreieck
        if (p.triangle && !isZero) {
          plot.polygon(
            [
              [x0, y0],
              [xq, y0],
              [xq, yq],
            ],
            { fill: color.secant(), alpha: 0.13 },
          );
          plot.segment([x0, y0], [xq, y0], { color: color.secant(), width: 2 });
          plot.segment([xq, y0], [xq, yq], { color: color.secant(), width: 2 });
          const big = Math.abs(h) * plot.scale.x > 46;
          if (big) {
            const dh = 3;
            // Bei negativem h rechtsbündig links neben P, damit die Beschriftung P nicht überdeckt
            plot.text(h < 0 ? x0 : (x0 + xq) / 2, y0, `h ${eq(h, dh)} ${fmt.num(h, dh)}`, {
              color: color.secant(),
              offset: [h < 0 ? -14 : 0, yq >= y0 ? 14 : -14],
              align: h < 0 ? 'right' : 'center',
              size: 13,
              weight: '600',
            });
          }
          if (Math.abs(yq - y0) * plot.scale.y > 30) {
            plot.text(xq, (y0 + yq) / 2, `Δy ${eq(yq - y0, 2)} ${fmt.num(yq - y0, 2)}`, {
              color: color.secant(),
              offset: [h >= 0 ? 10 : -10, 0],
              align: h >= 0 ? 'left' : 'right',
              size: 13,
              weight: '600',
            });
          }
        }

        // Tangente (gestrichelt) und Sekante
        if (showTangent) {
          plot.line([x0, y0], [x0 + 1, y0 + slope], { color: color.tangent(), width: 2.5, dash: [8, 6] });
        }
        if (!isZero) {
          plot.line([x0, y0], [x0 + 1, y0 + m], { color: color.secant(), width: 2.5 });
        }

        // Punkte
        plot.point(x0, y0, { color: color.f(), radius: 5 });
        // P und Q auf der jeweils abgewandten Seite beschriften (auch bei negativem h)
        const side = h < 0 ? -1 : 1;
        plot.text(x0, y0, 'P', { color: color.f(), math: true, offset: [-12 * side, -14], size: 16, weight: 'bold' });
        if (!isZero) {
          plot.point(xq, yq, { color: color.q(), radius: 5 });
          plot.text(xq, yq, 'Q', { color: color.q(), math: true, offset: [12 * side, yq >= y0 ? -14 : 18], size: 16, weight: 'bold' });
        }
        // Markierungen auf der x-Achse
        plot.segment([x0, 0], [x0, y0], { color: theme.muted, width: 1, dash: [3, 4], alpha: 0.6 });
        const xName = p.mode === 'speed' ? 't₀' : 'x₀';
        plot.text(x0, 0, xName, { color: theme.muted, math: true, offset: [0, 16], size: 14 });
        if (!isZero && Math.abs(h) * plot.scale.x > 30) {
          plot.segment([xq, 0], [xq, yq], { color: theme.muted, width: 1, dash: [3, 4], alpha: 0.6 });
          plot.text(xq, 0, `${xName} + h`, { color: theme.muted, math: true, offset: [0, 16], size: 14 });
        }
        if (p.mode === 'zoom') {
          // Fenster der Lupe im großen Bild
          const lr = lens.rect;
          const w = lensWidth();
          const wy = (w * lr.h) / Math.max(1, lr.w);
          plot.polygon(
            [
              [x0 - w, y0 - wy],
              [x0 + w, y0 - wy],
              [x0 + w, y0 + wy],
              [x0 - w, y0 + wy],
            ],
            { fill: theme.series[3]!, alpha: 0.08, stroke: theme.series[3]!, width: 2 },
          );
        }

        plot.end();
        if (p.mode === 'zoom') renderLens();
        if (p.mode === 'speed') renderRoad(h);
        if (p.mode === 'secant') renderSide(h);

        if (zoomTween.running) {
          updateReadouts();
          ctx.requestRender();
        }
        if (animating) {
          updateReadouts();
          ctx.requestRender();
        }
      },

      destroy: () => surface.destroy(),
    };
  },
});
