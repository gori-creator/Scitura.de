/** Die sechs ursprünglichen Ansichten: Thaleskreis, Beweis, Tangenten, Konstruktion, Kreismitte und „spitz, recht oder stumpf?“. */
import { degToRad, ease, mod, offscreenCanvas, Plot, radToDeg, roundRect, scaledSprite, TapTarget, Tween, withAlpha, type Rect, type SimContext, type Surface } from '../../../sim-core';
import { angleAt, angleKind, lineIntersection, positionToCircle, quizPoint, rightTriangle, setSquareChord, tangentPoints, type AngleKind, type Point } from './model';
import { drawCards, keep, splitLayout, type Card, type Row } from '../../../sim-core/math';
import { drawStepList, STEP_ROW, type StepKind } from './thumbs';

const R = 3;
const A: Point = [-R, 0];
const B: Point = [R, 0];
const M: Point = [0, 0];

export const CLASSIC: readonly string[] = ['explore', 'proof', 'tangent', 'construct', 'centre', 'quiz'];

export interface ClassicParams {
  mode: string;
  st: number;
  kr: number;
  px: number;
  py: number;
  hc: number;
  ha: number;
  v1: number;
  w1: number;
  v2: number;
  w2: number;
  qn: number;
  qa: string;
  phi: number;
  free: boolean;
  cx: number;
  cy: number;
  proof: boolean;
  grid: boolean;
  val: boolean;
}

export function createClassic(ctx: SimContext<ClassicParams>, surface: Surface) {
    // Die Aufteilung wird weiter unten definiert; bis dahin die ganze Fläche
    let layoutReady = false;
    const plot = new Plot(surface, { x: [-5, 5], y: [-3.6, 4.4], pan: false, region: (w, h) => (layoutReady ? plotRegion() : { x: 0, y: 0, w, h }) });
    const p = ctx.params;
    const fmt = ctx.fmt;
    let phi = p.phi;

    const pointC = (): Point => {
      if (p.free && p.mode === 'explore') return [p.cx, p.cy];
      const r = degToRad(phi);
      return [R * Math.cos(r), R * Math.sin(r)];
    };

    plot.addHandle({
      get: () => pointC(),
      set: (x, y) => {
        if (p.free && p.mode === 'explore') ctx.set({ cx: x, cy: y });
        else {
          phi = mod(radToDeg(Math.atan2(y, x)), 360);
          ctx.set({ phi: Math.round(phi) });
        }
      },
      enabled: () => !ctx.locked && (p.mode === 'explore' || p.mode === 'proof'),
      color: () => ctx.theme.text,
    });

    /**
     * Farbe für den Winkel bei C: grün = 90°, orange = stumpf, blau = spitz.
     * Sind die Ergebnisse verdeckt, neutral, damit die Farbe nichts verrät.
     */
    const angleColor = (kind: AngleKind) =>
      !p.val
        ? ctx.theme.series[4]!
        : kind === 'degenerate'
          ? ctx.theme.text
        : kind === 'right'
          ? ctx.theme.series[2]!
          : kind === 'obtuse'
            ? ctx.theme.series[3]!
            : ctx.theme.series[0]!;

    /** Innenwinkel bei `v` zwischen den Strahlen zu p1 und p2 als Bogen (Radius in Pixeln). */
    function angleArc(v: Point, p1: Point, p2: Point, radius: number, color: string, fill = 0.18): void {
      let a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
      let a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0]);
      let sweep = mod(a2 - a1, 2 * Math.PI);
      if (sweep > Math.PI) {
        [a1, a2] = [a2, a1];
        sweep = 2 * Math.PI - sweep;
      }
      plot.arcPx(v[0], v[1], radius, a1, a1 + sweep, { fill: color, alpha: fill, sector: true });
      plot.arcPx(v[0], v[1], radius, a1, a1 + sweep, { stroke: color, width: 2 });
    }

    /** Markierung für einen rechten Winkel bei `v`. */
    function rightAngleMark(v: Point, p1: Point, p2: Point, size: number, color: string): void {
      const g = surface.g;
      const [vx, vy] = plot.toPx(v[0], v[1]);
      const unit = (q: Point) => {
        const [qx, qy] = plot.toPx(q[0], q[1]);
        const len = Math.hypot(qx - vx, qy - vy) || 1;
        return [(qx - vx) / len, (qy - vy) / len] as const;
      };
      const u = unit(p1);
      const w = unit(p2);
      g.beginPath();
      g.moveTo(vx + u[0] * size, vy + u[1] * size);
      g.lineTo(vx + (u[0] + w[0]) * size, vy + (u[1] + w[1]) * size);
      g.lineTo(vx + w[0] * size, vy + w[1] * size);
      g.lineTo(vx, vy);
      g.closePath();
      g.fillStyle = withAlpha(color, 0.22);
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(vx + u[0] * size, vy + u[1] * size);
      g.lineTo(vx + (u[0] + w[0]) * size, vy + (u[1] + w[1]) * size);
      g.lineTo(vx + w[0] * size, vy + w[1] * size);
      g.stroke();
      g.beginPath();
      g.arc(vx + ((u[0] + w[0]) * size) / 2, vy + ((u[1] + w[1]) * size) / 2, 2, 0, Math.PI * 2);
      g.fillStyle = color;
      g.fill();
    }

    /** Kleiner Querstrich in der Mitte einer Strecke (gleich lange Strecken markieren). */
    function tick(p1: Point, p2: Point, color: string): void {
      const [x1, y1] = plot.toPx(p1[0], p1[1]);
      const [x2, y2] = plot.toPx(p2[0], p2[1]);
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const len = Math.hypot(x2 - x1, y2 - y1) || 1;
      const nx = -(y2 - y1) / len;
      const ny = (x2 - x1) / len;
      const g = surface.g;
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(mx - nx * 7, my - ny * 7);
      g.lineTo(mx + nx * 7, my + ny * 7);
      g.stroke();
    }

    /** Beschriftung eines Eckpunkts, vom Dreieck weg nach außen versetzt. */
    function vertexLabel(q: Point, name: string, centre: Point, color = ctx.theme.text): void {
      const dx = q[0] - centre[0];
      const dy = q[1] - centre[1];
      const len = Math.hypot(dx, dy) || 1;
      plot.textPx(plot.px(q[0]) + (dx / len) * 20, plot.py(q[1]) - (dy / len) * 20, name, {
        math: true,
        size: 19,
        color,
        align: 'center',
        baseline: 'middle',
      });
    }

    function exploreUpdate(changed: ReadonlySet<string>): void {
        if (changed.has('phi') && Math.abs(p.phi - phi) > 0.6) phi = p.phi;
        const c = pointC();
        const gamma = angleAt(c, A, B);
        // Lage und Winkelart mit derselben (strengen) Toleranz, damit z. B. nicht
        // „auf dem Thaleskreis“ neben „γ ≈ 89,9° – spitz“ steht.
        const position = positionToCircle(c, M, R, 1e-9);
        const kind = angleKind(c, A, B);
        ctx.readout('gamma', kind === 'degenerate' ? ctx.t('degenerate') : `γ ≈ ${fmt.num(gamma, 1)}° – ${ctx.t(kind)}`);
        ctx.readout('position', ctx.t(position));
        if (!p.proof) ctx.readout('proof', null);
        else if (kind === 'degenerate') ctx.readout('proof', ctx.t('degenerate'));
        else if (position !== 'on') ctx.readout('proof', ctx.t('proofFree'));
        else {
          const alpha = angleAt(A, B, c);
          const beta = angleAt(B, A, c);
          ctx.readout('proof', `α ≈ ${fmt.num(alpha, 1)}°, β ≈ ${fmt.num(beta, 1)}°; ${ctx.t('proofText')}`);
        }
      }

    function exploreCards(col: Rect, c: Point, kind: AngleKind, color: string): void {
      const t = th();
      const gamma = angleAt(c, A, B);
      const position = positionToCircle(c, M, R, 1e-9);
      const angle: Row[] =
        kind === 'degenerate'
          ? [{ text: ctx.t('degenerate') }]
          : p.val
            ? [
                { text: kind === 'right' ? 'γ = 90°' : `γ ≈ ${fmt.num(gamma, 1)}°`, big: true, color },
                { text: ctx.t(kind), bold: true, color },
              ]
            : [{ text: 'γ = ?', big: true }];
      const showProof = p.val && p.proof && position === 'on' && kind !== 'degenerate';
      const list: Card[] = [{ title: ctx.t('angleTitle'), color, rows: angle }];
      // Am Handy weicht die Lage der Beweisidee
      if (regions().wide || !showProof) list.push({ title: ctx.t('posTitle'), color: t.series[4]!, rows: [{ text: tr('posText', { pos: ctx.t(position) }) }] });
      // Beweisidee und Satz nur, wenn die Ergebnisse sichtbar sind
      if (showProof) {
        const alpha = angleAt(A, B, c);
        const beta = angleAt(B, A, c);
        list.push({ title: ctx.t('proofTitle'), color: t.series[1]!, rows: [{ text: `α ≈ ${fmt.num(alpha, 1)}°, β ≈ ${fmt.num(beta, 1)}°`, bold: true }, { text: ctx.t('proofText') }] });
      }
      if (p.val) list.push({ title: ctx.t('lawTitle'), color: t.series[2]!, rows: [{ text: ctx.t('law') }, { text: ctx.t('converse'), gap: 4 }], optional: true });
      cards(col, list);
    }

    function drawExplore(col: Rect): void {
        const c = pointC();
        const theme = ctx.theme;
        const gamma = angleAt(c, A, B);
        const position = positionToCircle(c, M, R, 1e-9);
        const kind = angleKind(c, A, B);
        const color = angleColor(kind);
        const showProof = p.proof && position === 'on' && kind !== 'degenerate';
        const centre: Point = [(A[0] + B[0] + c[0]) / 3, (A[1] + B[1] + c[1]) / 3];

        plot.begin();
        if (p.grid) plot.grid();

        // Thaleskreis
        plot.circle(0, 0, R, { fill: theme.series[4]!, alpha: 0.05 });
        plot.circle(0, 0, R, { stroke: withAlpha(theme.series[4]!, 0.85), width: 2, dash: p.free ? [7, 6] : undefined });

        // Dreieck
        plot.polygon([A, B, c], { fill: color, alpha: 0.12 });
        plot.polygon([A, B, c], { stroke: theme.text, width: 2.5 });
        plot.segment(A, B, { color: theme.text, width: 3.5 });

        // Beweisidee: zwei gleichschenklige Dreiecke AMC und MBC
        if (showProof) {
          const ca = theme.series[0]!;
          const cb = theme.series[1]!;
          plot.segment(M, c, { color: theme.series[4], width: 2, dash: [6, 5] });
          angleArc(A, B, c, 34, ca);
          angleArc(c, A, M, 30, ca);
          angleArc(B, A, c, 34, cb);
          angleArc(c, M, B, 42, cb, 0.12);
          for (const q of [A, B, c]) tick(M, q, theme.series[4]!);
          plot.text(A[0], A[1], 'α', { color: ca, math: true, size: 17, offset: [40, -12] });
          plot.text(B[0], B[1], 'β', { color: cb, math: true, size: 17, offset: [-48, -12] });
        }

        // Winkel bei C
        // Rechtwinkelzeichen nur, wenn C wirklich auf dem Kreis liegt (und die
        // Ergebnisse sichtbar sind); sonst ein Winkelbogen.
        if (kind !== 'degenerate') {
          if (!showProof) {
            if (kind === 'right' && p.val) rightAngleMark(c, A, B, 18, color);
            else angleArc(c, A, B, 28, color);
          }
          const dx = centre[0] - c[0];
          const dy = centre[1] - c[1];
          const len = Math.hypot(dx, dy) || 1;
          const label = p.val ? `γ = ${fmt.num(gamma, kind === 'right' ? 0 : 1)}°` : 'γ';
          // Flaches Dreieck: Beschriftung neben C statt auf der Strecke AB
          const flat = Math.abs(c[1]) * plot.scale.y < 90;
          const lx = flat ? plot.px(c[0]) + (c[0] > 0 ? -78 : 78) : plot.px(c[0]) + (dx / len) * 62;
          const ly = flat ? plot.py(c[1]) - (c[1] >= 0 ? 10 : -10) : plot.py(c[1]) - (dy / len) * 62;
          plot.textPx(lx, ly, label, {
            color,
            weight: 'bold',
            size: 15,
            math: !p.val,
            align: 'center',
            baseline: 'middle',
          });
        }

        // Punkte und Beschriftungen
        plot.point(M[0], M[1], { color: theme.series[4], radius: 4 });
        plot.text(M[0], M[1], 'M', { math: true, size: 16, color: theme.series[4], align: 'center', offset: [0, 20] });
        plot.point(A[0], A[1], { color: theme.text, radius: 5 });
        plot.point(B[0], B[1], { color: theme.text, radius: 5 });
        vertexLabel(A, 'A', centre);
        vertexLabel(B, 'B', centre);
        plot.point(c[0], c[1], { color, radius: 7 });
        vertexLabel(c, 'C', centre, color);
        plot.end();
        exploreCards(col, c, kind, color);
      }

    /* -------------------------------------------------------------- */
    /* Aufteilung: Karte + Zeichnung                                   */
    /* -------------------------------------------------------------- */

    const th = () => ctx.theme;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    /** Karten links neben der Zeichnung, am Handy darunter. */
    function regions(): { wide: boolean; plot: Rect; col: Rect } {
      const w = surface.width;
      const h = surface.height;
      const lay = splitLayout(w, h, p.mode === 'quiz' ? 0.48 : p.mode === 'explore' && p.proof ? 0.48 : 0.54);
      if (!lay.wide) return lay;
      return { wide: true, col: { x: 6, y: lay.col.y, w: lay.col.w, h: lay.col.h }, plot: { x: lay.col.w + 10, y: 0, w: w - lay.col.w - 10, h } };
    }
    function plotRegion(): Rect {
      const r = regions().plot;
      return { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 8 };
    }
    layoutReady = true;
    plot.resize();

    /** Ausschnitt so wählen, dass das Rechteck [x0,x1]×[y0,y1] ganz sichtbar ist. */
    function fitBox(x0: number, x1: number, y0: number, y1: number): void {
      plot.resize();
      const reg = plotRegion();
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const k = Math.min(reg.w / (x1 - x0), reg.h / (y1 - y0));
      const hx = reg.w / (2 * k);
      const hy = reg.h / (2 * k);
      plot.setRange([cx - hx, cx + hx], [cy - hy, cy + hy]);
    }
    let fitKey = '';
    function fitView(): void {
      fitKey = `${surface.width}x${surface.height}|${p.mode}|${p.hc}|${p.free}`;
      if (p.mode === 'explore') return p.free ? fitBox(-5.35, 5.35, -4.3, 4.4) : fitBox(-3.8, 3.8, -3.4, 3.9);
      if (p.mode === 'proof' || p.mode === 'quiz') return p.mode === 'quiz' ? fitBox(-3.6, 3.6, -3.3, 4.9) : fitBox(-3.6, 3.6, -3.4, 4.2);
      if (p.mode === 'tangent') return fitBox(-3.4, 6.4, -4.2, 4.2);
      if (p.mode === 'centre') return fitBox(-3.8, 3.8, -3.8, 3.8);
      const c = p.hc;
      return fitBox(-c / 2 - 0.8, c / 2 + 0.8, -c * 0.12 - 0.5, c / 2 + 0.9);
    }

    const maxStep = () => (p.mode === 'proof' ? 5 : 4);
    const step = () => Math.max(1, Math.min(maxStep(), p.st));
    const stepTw = new Tween(450, ease.outCubic);
    /** Einblenden des neuen Schritts */
    const fade = (k: number) => (step() === k && stepTw.running ? stepTw.value : 1);

    const cards = (col: Rect, list: Card[]) => drawCards(surface.g, th(), col, list);

    /** Schrittkarte und darunter die Liste aller Schritte. */
    function stepCards(col: Rect, kind: StepKind, prefix: string, color: string, extra: Row[], body: Row): void {
      const k = step();
      const n = maxStep();
      const titles = Array.from({ length: n }, (_, i) => ctx.t(`${prefix}${i + 1}T`));
      const list: Card = {
        title: ctx.t('allSteps'),
        color: th().muted,
        optional: true,
        figure: { height: () => n * STEP_ROW, paint: (r) => drawStepList(surface.g, th(), r, kind, titles, k, color, kind !== 'tangent') },
      };
      cards(col, [{ title: titles[k - 1]!, color, rows: [{ text: tr('stepOf', { k, n }), muted: true }, body, ...extra] }, list]);
    }

    /* -------------------------------------------------------------- */
    /* Beweis Schritt für Schritt                                      */
    /* -------------------------------------------------------------- */

    function drawProof(col: Rect): void {
      const t = th();
      const k = step();
      const c = pointC();
      const kind = angleKind(c, A, B);
      const alpha = angleAt(A, B, c);
      const beta = angleAt(B, A, c);
      const extra: Row[] =
        kind !== 'degenerate' && k >= 4
          ? [
              { text: keep(`α ≈ ${fmt.num(alpha, 1)}°   β ≈ ${fmt.num(beta, 1)}°`), bold: true, gap: 4 },
              { text: keep(`γ = α + β ≈ ${fmt.num(alpha + beta, 1)}°`), bold: true, color: t.series[2]! },
            ]
          : [];
      stepCards(col, 'proof', 'pr', t.series[4]!, extra, { text: ctx.t(`pr${k}`) });

      plot.begin();
      plot.circle(0, 0, R, { fill: t.series[4]!, alpha: 0.05 });
      plot.circle(0, 0, R, { stroke: withAlpha(t.series[4]!, 0.85), width: 2 });
      const ca = t.series[0]!;
      const cb = t.series[1]!;
      if (k >= 3 && kind !== 'degenerate') {
        const a = 0.16 * fade(3);
        plot.polygon([A, M, c], { fill: ca, alpha: a });
        plot.polygon([M, B, c], { fill: cb, alpha: a });
      } else plot.polygon([A, B, c], { fill: t.series[2]!, alpha: 0.08 });
      plot.polygon([A, B, c], { stroke: t.text, width: 2.5 });
      plot.segment(A, B, { color: t.text, width: 3.5 });
      if (k >= 2) {
        plot.segment(M, c, { color: withAlpha(t.series[4]!, fade(2)), width: 2.5, dash: [6, 5] });
        for (const q of [A, B, c]) tick(M, q, withAlpha(t.series[4]!, fade(2)));
      }
      if (kind !== 'degenerate') {
        if (k >= 4) {
          const f = fade(4);
          angleArc(A, B, c, 34, withAlpha(ca, f));
          angleArc(c, A, M, 30, withAlpha(ca, f));
          angleArc(B, A, c, 34, withAlpha(cb, f));
          angleArc(c, M, B, 42, withAlpha(cb, f), 0.12);
          plot.text(A[0], A[1], 'α', { color: ca, math: true, size: 17, offset: [40, -12] });
          plot.text(B[0], B[1], 'β', { color: cb, math: true, size: 17, offset: [-48, -12] });
        }
        if (k === 5) rightAngleMark(c, A, B, 16, t.series[2]!);
        else if (k < 4) angleArc(c, A, B, 26, t.series[2]!);
        const centre: Point = [(A[0] + B[0] + c[0]) / 3, (A[1] + B[1] + c[1]) / 3];
        const dx = centre[0] - c[0];
        const dy = centre[1] - c[1];
        const len = Math.hypot(dx, dy) || 1;
        if (k === 5 || k === 1) {
          plot.textPx(plot.px(c[0]) + (dx / len) * 64, plot.py(c[1]) - (dy / len) * 64, k === 5 ? 'γ = 90°' : 'γ = ?', {
            color: t.series[2]!,
            weight: 'bold',
            size: 15,
            align: 'center',
            baseline: 'middle',
          });
        }
      }
      const centre: Point = [(A[0] + B[0] + c[0]) / 3, (A[1] + B[1] + c[1]) / 3];
      plot.point(M[0], M[1], { color: t.series[4], radius: 4 });
      plot.text(M[0], M[1], 'M', { math: true, size: 16, color: t.series[4], align: 'center', offset: [0, 20] });
      plot.point(A[0], A[1], { color: t.text, radius: 5 });
      plot.point(B[0], B[1], { color: t.text, radius: 5 });
      vertexLabel(A, 'A', centre);
      vertexLabel(B, 'B', centre);
      plot.point(c[0], c[1], { color: t.series[2]!, radius: 7 });
      vertexLabel(c, 'C', centre, t.series[2]!);
      plot.end();
    }

    /* -------------------------------------------------------------- */
    /* Tangenten an einen Kreis                                        */
    /* -------------------------------------------------------------- */

    plot.addHandle({
      get: () => [p.px, p.py],
      set: (x, y) => ctx.set({ px: Math.round(Math.max(-6, Math.min(6, x)) * 10) / 10, py: Math.round(Math.max(-4, Math.min(4, y)) * 10) / 10 }),
      enabled: () => !ctx.locked && p.mode === 'tangent',
      color: () => ctx.theme.series[3]!,
    });
    function drawTangent(col: Rect): void {
      const t = th();
      const k = step();
      const O: Point = [0, 0];
      const P: Point = [p.px, p.py];
      const r = p.kr;
      const d = Math.hypot(P[0], P[1]);
      const Mm: Point = [P[0] / 2, P[1] / 2];
      const ts = tangentPoints(O, r, P);
      const body: Row =
        d < r - 1e-9
          ? { text: ctx.t('tgIn'), color: t.series[1]!, bold: true }
          : ts.length === 1
            ? { text: ctx.t('tgOn'), color: t.series[1]!, bold: true }
            : { text: ctx.t(`tg${k}`) };
      const extra: Row[] = k === 4 && ts.length === 2 ? [{ text: tr('tgLen', { d: fmt.num(d, 2), r: fmt.num(r, 1), t: fmt.num(Math.sqrt(d * d - r * r), 2) }), color: t.series[3]!, bold: true, gap: 4 }] : [];
      stepCards(col, 'tangent', 'tg', t.series[3]!, extra, body);

      plot.begin();
      plot.grid();
      plot.circle(0, 0, r, { fill: t.series[0]!, alpha: 0.07 });
      plot.circle(0, 0, r, { stroke: t.series[0]!, width: 2.5 });
      plot.segment(O, P, { color: withAlpha(t.text, 0.55), width: 1.6 });
      if (k >= 3 && d > r) {
        const f = fade(3);
        plot.circle(Mm[0], Mm[1], d / 2, { stroke: withAlpha(t.series[4]!, 0.85 * f), width: 2, dash: [7, 6] });
      }
      if (k >= 4) {
        const f = fade(4);
        for (const T of ts) {
          // Tangente als Gerade durch P und T
          plot.line(P, T, { color: withAlpha(t.series[3]!, f), width: 2.6 });
          plot.segment(O, T, { color: withAlpha(t.series[0]!, f), width: 2 });
          if (ts.length === 2) rightAngleMark(T, O, P, 12, withAlpha(t.series[2]!, f));
        }
      }
      if (k >= 2) {
        plot.point(Mm[0], Mm[1], { color: t.series[4]!, radius: 4.5 });
        plot.text(Mm[0], Mm[1], 'M', { color: t.series[4]!, math: true, size: 15, offset: [8, -10] });
      }
      if (k >= 3) {
        ts.forEach((T, i) => {
          plot.point(T[0], T[1], { color: t.series[2]!, radius: 5.5 });
          plot.text(T[0], T[1], ts.length > 1 ? `T${i === 0 ? '₁' : '₂'}` : 'T', { color: t.series[2]!, math: true, size: 16, offset: [T[0] >= 0 ? 10 : -10, T[1] >= 0 ? -10 : 16], align: T[0] >= 0 ? 'left' : 'right' });
        });
      }
      plot.point(0, 0, { color: t.series[0]!, radius: 4.5 });
      plot.text(0, 0, 'O', { color: t.series[0]!, math: true, size: 16, offset: [-8, 16], align: 'right' });
      plot.text(r * Math.cos(2.4), r * Math.sin(2.4), 'k', { color: t.series[0]!, math: true, size: 17, offset: [-12, -8], align: 'right' });
      plot.point(P[0], P[1], { color: t.series[3]!, radius: 6.5 });
      plot.text(P[0], P[1], 'P', { color: t.series[3]!, math: true, size: 17, offset: [10, -10] });
      plot.end();
    }

    /* -------------------------------------------------------------- */
    /* Rechtwinkliges Dreieck konstruieren                             */
    /* -------------------------------------------------------------- */

    function drawConstruct(col: Rect): void {
      const t = th();
      const k = step();
      const c = p.hc;
      const a = p.ha;
      const tri = rightTriangle(c, a);
      const Ac: Point = [-c / 2, 0];
      const Bc: Point = [c / 2, 0];
      const body: Row =
        !tri && k >= 3
          ? { text: ctx.t('coNo'), color: t.series[1]!, bold: true }
          : {
              text: tr(`co${k}`, {
                c: fmt.num(c, 1),
                r: fmt.num(c / 2, 2),
                a: fmt.num(a, 1),
                b: tri ? fmt.num(tri.b, 2) : '–',
                al: tri ? fmt.num(tri.alpha, 1) : '–',
                be: tri ? fmt.num(tri.beta, 1) : '–',
              }),
            };
      stepCards(col, 'construct', 'co', t.series[2]!, [], body);

      plot.begin();
      plot.grid();
      if (k >= 2) {
        const f = fade(2);
        plot.circle(0, 0, c / 2, { stroke: withAlpha(t.series[4]!, 0.85 * f), width: 2, dash: [7, 6] });
        plot.point(0, 0, { color: t.series[4]!, radius: 4 });
        plot.text(0, 0, 'M', { math: true, size: 15, color: t.series[4]!, align: 'center', offset: [0, 18] });
      }
      if (k >= 3) {
        const f = fade(3);
        plot.circle(Bc[0], Bc[1], a, { stroke: withAlpha(t.series[1]!, 0.8 * f), width: 2, dash: [3, 5] });
      }
      if (k >= 3 && tri) {
        if (k >= 4) {
          plot.polygon([tri.A, tri.B, tri.C], { fill: t.series[2]!, alpha: 0.14 * fade(4) });
          plot.segment(tri.A, tri.C, { color: t.text, width: 2.5 });
          rightAngleMark(tri.C, tri.A, tri.B, 14, t.series[2]!);
          const mid = (q1: Point, q2: Point): Point => [(q1[0] + q2[0]) / 2, (q1[1] + q2[1]) / 2];
          const mb = mid(tri.A, tri.C);
          plot.text(mb[0], mb[1], `b ≈ ${fmt.num(tri.b, 1)}`, { color: t.text, size: 14, weight: '600', offset: [-8, -8], align: 'right' });
        }
        plot.segment(tri.B, tri.C, { color: t.series[1]!, width: 2.8 });
        const ma: Point = [(tri.B[0] + tri.C[0]) / 2, (tri.B[1] + tri.C[1]) / 2];
        plot.text(ma[0], ma[1], `a = ${fmt.num(a, 1)}`, { color: t.series[1]!, size: 14, weight: '600', offset: [8, -8] });
        plot.point(tri.C[0], tri.C[1], { color: t.series[2]!, radius: 6.5 });
        plot.text(tri.C[0], tri.C[1], 'C', { math: true, size: 18, color: t.series[2]!, align: 'center', offset: [0, -16] });
      }
      plot.segment(Ac, Bc, { color: t.text, width: 3.5 });
      plot.text(0, 0, `c = ${fmt.num(c, 1)} cm`, { color: t.text, size: 14, weight: '600', align: 'center', offset: [0, k >= 2 ? 36 : 18] });
      plot.point(Ac[0], Ac[1], { color: t.text, radius: 5 });
      plot.point(Bc[0], Bc[1], { color: t.text, radius: 5 });
      plot.text(Ac[0], Ac[1], 'A', { math: true, size: 18, align: 'right', offset: [-10, 6] });
      plot.text(Bc[0], Bc[1], 'B', { math: true, size: 18, offset: [10, 6] });
      plot.end();
    }

    /* -------------------------------------------------------------- */
    /* Kreismitte mit dem Geodreieck                                   */
    /* -------------------------------------------------------------- */

    const angOf = (x: number, y: number) => Math.round(mod(radToDeg(Math.atan2(y, x)), 360)) % 360;
    const onCircle = (deg: number): Point => [R * Math.cos(degToRad(deg)), R * Math.sin(degToRad(deg))];
    for (const [vk, wk] of [['v1', 'w1'], ['v2', 'w2']] as const) {
      plot.addHandle({
        get: () => onCircle(p[vk]),
        set: (x, y) => ctx.set({ [vk]: angOf(x, y) }),
        enabled: () => !ctx.locked && p.mode === 'centre',
        color: () => ctx.theme.series[vk === 'v1' ? 0 : 1]!,
      });
      plot.addHandle({
        get: () => onCircle(p[wk]),
        set: (x, y) => ctx.set({ [wk]: angOf(x, y) }),
        enabled: () => !ctx.locked && p.mode === 'centre',
        color: () => ctx.theme.series[vk === 'v1' ? 0 : 1]!,
      });
    }
    /** Lage eines Geodreiecks: Ecke V auf dem Rand, ein Schenkel Richtung W. */
    function square(vDeg: number, wDeg: number) {
      const V = onCircle(vDeg);
      const Wp = onCircle(wDeg === vDeg ? vDeg + 1 : wDeg);
      const rot = Math.atan2(Wp[1] - V[1], Wp[0] - V[0]);
      // Der zweite Schenkel muss ins Innere zeigen: wähle die Drehrichtung entsprechend
      const inward = (ang: number) => Math.cos(ang) * -V[0] + Math.sin(ang) * -V[1] > 0;
      const second = inward(rot + Math.PI / 2) ? rot + Math.PI / 2 : rot - Math.PI / 2;
      const s1 = setSquareChord(R, degToRad(vDeg), rot);
      const s2 = setSquareChord(R, degToRad(vDeg), second);
      return { V, P: s1.P, Q: s2.P, rot, second };
    }
    let shadedSquare: { base: HTMLCanvasElement; shade: string; canvas: HTMLCanvasElement } | undefined;

    /** Höhe des Geodreieck-Fotos in der Karte (höchstens 150 px). */
    const setSquareHeight = (w: number) => {
      const img = ctx.images.get('square');
      return img ? Math.min(150, (w * img.naturalHeight) / img.naturalWidth) : 0;
    };

    /** Foto eines Geodreiecks in der eigenen Karte. */
    function drawSetSquare(r: Rect): void {
      const img = ctx.images.get('square');
      if (!img) return;
      const t = th();
      const g = surface.g;
      const h = r.h;
      const w = (h * img.naturalWidth) / img.naturalHeight;
      let sprite = scaledSprite(img, w, h, surface.dpr);
      if (t.dark) {
        const shade = withAlpha(t.bg, 0.45);
        if (shadedSquare?.base !== sprite || shadedSquare.shade !== shade) {
          const { canvas, g: sg } = offscreenCanvas(w, h, surface.dpr);
          sg.drawImage(sprite, 0, 0, w, h);
          sg.globalCompositeOperation = 'source-atop';
          sg.fillStyle = shade;
          sg.fillRect(0, 0, w, h);
          shadedSquare = { base: sprite, shade, canvas };
        }
        sprite = shadedSquare.canvas;
      }
      g.drawImage(sprite, r.x + (r.w - w) / 2, r.y, w, h);
    }

    /** Teller als Kreis (Foto, sonst Holzscheibe). */
    function drawPlate(): void {
      const t = th();
      const g = surface.g;
      const img = ctx.images.get('plate');
      if (!img) {
        plot.circle(0, 0, R, { fill: t.dark ? '#6b4a2b' : '#e8cfa6', alpha: t.dark ? 0.45 : 0.6 });
        plot.circle(0, 0, R, { stroke: t.dark ? '#c79a62' : '#9a6b33', width: 3 });
        return;
      }
      // Der Tellerrand im Foto reicht bis auf gut 1 % an die Bildkante
      const d = (2 * R * plot.scale.x) / 0.987;
      const sprite = scaledSprite(img, d, d, surface.dpr);
      g.drawImage(sprite, plot.px(0) - d / 2, plot.py(0) - d / 2, d, d);
      if (t.dark) plot.circle(0, 0, R, { fill: t.bg, alpha: 0.55 });
      plot.circle(0, 0, R, { stroke: withAlpha(t.text, 0.45), width: 1.5 });
    }

    /**
     * Geodreieck-Foto am Kreis: rechte Ecke (im Foto unten links, 0 | 367) auf V,
     * die Schenkel (oben 365 px, rechts 499 px lang) entlang V→P und V→Q. Das
     * Dreieck ist größer als die Sehnen, die Schenkel ragen also über den Rand.
     */
    function drawSetSquareOn(g: CanvasRenderingContext2D, V: Point, P: Point, Q: Point): void {
      const img = ctx.images.get('square');
      if (!img) return;
      const v: Point = [plot.px(V[0]), plot.py(V[1])];
      let a: Point = [plot.px(P[0]) - v[0], plot.py(P[1]) - v[1]];
      let b: Point = [plot.px(Q[0]) - v[0], plot.py(Q[1]) - v[1]];
      // langer Schenkel des Fotos auf die längere Sehne
      if (Math.hypot(a[0], a[1]) > Math.hypot(b[0], b[1])) [a, b] = [b, a];
      const la = Math.hypot(a[0], a[1]) || 1;
      const lb = Math.hypot(b[0], b[1]) || 1;
      const k = 1.03 * Math.max(la / 365, lb / 499);
      const ux: Point = [b[0] / lb, b[1] / lb];
      const uy: Point = [-a[0] / la, -a[1] / la];
      g.save();
      g.globalAlpha = th().dark ? 0.5 : 0.6;
      // Abbildung Foto → Bildschirm: x entlang V→Q, y nach unten entgegen V→P, Ursprung so, dass (0 | 367) auf V liegt
      g.transform(ux[0] * k, ux[1] * k, uy[0] * k, uy[1] * k, v[0] - uy[0] * k * 367, v[1] - uy[1] * k * 367);
      g.drawImage(img, 0, 0);
      g.restore();
    }

    function drawCentre(col: Rect): void {
      const g = surface.g;
      const t = th();
      const s1 = square(p.v1, p.w1);
      const s2 = square(p.v2, p.w2);
      const m = lineIntersection(s1.P, s1.Q, s2.P, s2.Q);
      const list: Card[] = [
        {
          title: ctx.t('ceT'),
          color: t.series[2]!,
          rows: [
            { text: ctx.t('ce1') },
            { text: ctx.t('ce2'), gap: 4 },
            { text: m ? ctx.t('ceHow') : ctx.t('ceSame'), color: m ? t.muted : t.series[1]!, bold: !m, gap: 6 },
          ],
        },
      ];
      if (ctx.images.get('square')) list.push({ title: ctx.t('squareTitle'), color: t.muted, figure: { height: setSquareHeight, paint: drawSetSquare }, optional: true });
      cards(col, list);

      plot.begin();
      drawPlate();
      const cols = [t.series[0]!, t.series[1]!];
      const photo = !!ctx.images.get('square');
      if (photo) [s1, s2].forEach((sq) => drawSetSquareOn(g, sq.V, sq.P, sq.Q));
      [s1, s2].forEach((sq, i) => {
        const col = cols[i]!;
        if (!photo) plot.polygon([sq.V, sq.P, sq.Q], { fill: col, alpha: 0.14 });
        plot.segment(sq.V, sq.P, { color: col, width: 2.4 });
        plot.segment(sq.V, sq.Q, { color: col, width: 2.4 });
        plot.segment(sq.P, sq.Q, { color: col, width: 2, dash: [7, 5] });
        rightAngleMark(sq.V, sq.P, sq.Q, 13, col);
        plot.point(sq.P[0], sq.P[1], { color: col, radius: 4.5, hollow: true });
        plot.point(sq.Q[0], sq.Q[1], { color: col, radius: 4.5, hollow: true });
        plot.point(sq.V[0], sq.V[1], { color: col, radius: 6 });
      });
      if (m) {
        plot.point(m[0], m[1], { color: t.series[2]!, radius: 6.5 });
        plot.text(m[0], m[1], 'M', { math: true, size: 18, color: t.series[2]!, offset: [10, -12] });
      }
      plot.end();
    }

    /* -------------------------------------------------------------- */
    /* Übung                                                           */
    /* -------------------------------------------------------------- */

    let quiz = quizPoint(p.qn, R);
    let verdict: boolean | null = null;
    let score = { right: 0, all: 0 };
    let history: boolean[] = [];
    const verdictTw = new Tween(450, ease.outCubic);
    function check(): void {
      if (verdict !== null) return;
      verdict = p.qa === quiz.kind;
      score = { right: score.right + (verdict ? 1 : 0), all: score.all + 1 };
      history = [...history, verdict].slice(-10);
      ctx.announce(verdict ? ctx.t('qOk') : `${ctx.t('qNo')} ${whyText()}`);
      verdictTw.play();
      ctx.requestRender();
    }
    const whyText = () => {
      const pos = quiz.kind === 'right' ? 'on' : quiz.kind === 'obtuse' ? 'inside' : 'outside';
      const kind = ctx.t(quiz.kind).split(' (')[0]!;
      return tr('qWhy', { pos: ctx.t(pos), kind });
    };
    /* Antworten als Kacheln: Antippen wählt die Antwort (Parameter „qa“), geprüft wird mit „Prüfen“. */
    const OPTIONS = [
      ['acute', 'optAcute'],
      ['right', 'optRight'],
      ['obtuse', 'optObtuse'],
    ] as const;
    const TILE_H = 34;
    let tiles: { id: (typeof OPTIONS)[number][0]; r: Rect }[] = [];
    let hover: string | null = null;
    let keysActive = false;
    const choose = (id: string) => {
      if (ctx.locked || p.mode !== 'quiz' || verdict !== null) return;
      ctx.set({ qa: id as (typeof OPTIONS)[number][0] });
      ctx.requestRender();
    };
    new TapTarget(surface, {
      hit: (px, py) => {
        if (p.mode !== 'quiz' || ctx.locked || verdict !== null) return null;
        return tiles.find((q) => px >= q.r.x && px <= q.r.x + q.r.w && py >= q.r.y && py <= q.r.y + q.r.h)?.id ?? null;
      },
      onTap: choose,
      onHover: (id) => {
        hover = id;
        surface.setCursor(id === null ? '' : 'pointer');
        ctx.requestRender();
      },
    });

    function drawTiles(r: Rect): void {
      const t = th();
      const g = surface.g;
      tiles = OPTIONS.map(([id], i) => ({ id, r: { x: r.x, y: r.y + i * (TILE_H + 6), w: r.w, h: TILE_H } }));
      tiles.forEach(({ id, r: q }, i) => {
        const chosen = p.qa === id;
        const good = verdict !== null && quiz.kind === id;
        const bad = verdict === false && chosen;
        const c = good ? t.series[2]! : bad ? t.series[1]! : t.series[4]!;
        g.save();
        roundRect(g, q.x, q.y, q.w, q.h, 8);
        g.fillStyle = good || bad || chosen ? withAlpha(c, t.dark ? 0.28 : 0.15) : hover === id || ctx.keyFocus === id ? withAlpha(t.text, 0.08) : t.bg;
        g.fill();
        g.strokeStyle = good || bad || chosen ? c : t.grid;
        g.lineWidth = good || chosen ? 2 : 1;
        g.stroke();
        g.fillStyle = t.text;
        g.font = `${chosen || good ? 700 : 500} 14px ${t.font}`;
        g.textAlign = 'left';
        g.textBaseline = 'middle';
        g.fillText(ctx.t(OPTIONS[i]![1]), q.x + 12, q.y + q.h / 2 + 0.5);
        if (good || bad) {
          g.fillStyle = c;
          g.textAlign = 'right';
          g.font = `700 16px ${t.font}`;
          g.fillText(good ? '✓' : '✗', q.x + q.w - 12, q.y + q.h / 2 + 0.5);
        }
        g.restore();
      });
      keysActive = true;
      ctx.setKeyTargets(
        tiles.map(({ id, r: q }, i) => ({ id, label: ctx.t(OPTIONS[i]![1]), rect: q, disabled: verdict !== null || ctx.locked, activate: () => choose(id) })),
      );
    }

    /** Punktereihe der letzten Antworten. */
    function drawScore(r: Rect): void {
      const t = th();
      const g = surface.g;
      history.forEach((ok, i) => {
        g.beginPath();
        g.arc(r.x + 7 + i * 18, r.y + 8, 6, 0, Math.PI * 2);
        g.fillStyle = ok ? t.series[2]! : withAlpha(t.series[1]!, 0.85);
        g.fill();
      });
    }

    function drawQuiz(col: Rect): void {
      const t = th();
      const list: Card[] = [{ title: ctx.t('qT'), color: t.series[4]!, figure: { height: () => 3 * TILE_H + 12, paint: drawTiles } }];
      if (verdict === null) list.push({ title: ctx.t('feedback'), color: t.muted, rows: [{ text: ctx.t('qHow'), muted: true }], optional: true });
      else {
        const c = verdict ? t.series[2]! : t.series[1]!;
        list.push({
          title: verdict ? ctx.t('qOk') : ctx.t('qNo'),
          color: c,
          rows: [{ text: whyText() }, { text: `γ ≈ ${fmt.num(angleAt(quiz.C, A, B), 1)}°`, bold: true }],
        });
      }
      if (score.all) list.push({ title: tr('qScore', { k: score.right, n: score.all }), color: t.muted, figure: { height: () => 16, paint: drawScore }, optional: true });
      cards(col, list);

      const c = quiz.C;
      const centre: Point = [(A[0] + B[0] + c[0]) / 3, (A[1] + B[1] + c[1]) / 3];
      const tint = verdict === null ? t.series[4]! : quiz.kind === 'right' ? t.series[2]! : quiz.kind === 'obtuse' ? t.series[3]! : t.series[0]!;
      plot.begin();
      plot.circle(0, 0, R, { fill: t.series[4]!, alpha: 0.05 });
      plot.circle(0, 0, R, { stroke: withAlpha(t.series[4]!, 0.85), width: 2, dash: [7, 6] });
      plot.polygon([A, B, c], { fill: tint, alpha: 0.12 });
      plot.polygon([A, B, c], { stroke: t.text, width: 2.5 });
      plot.segment(A, B, { color: t.text, width: 3.5 });
      if (verdict !== null && quiz.kind === 'right') rightAngleMark(c, A, B, 16, tint);
      else angleArc(c, A, B, 26, tint);
      if (verdict !== null) plot.segment(M, c, { color: withAlpha(t.series[4]!, 0.7), width: 1.6, dash: [4, 4] });
      plot.point(M[0], M[1], { color: t.series[4], radius: 4 });
      plot.text(M[0], M[1], 'M', { math: true, size: 16, color: t.series[4], align: 'center', offset: [0, 20] });
      plot.point(A[0], A[1], { color: t.text, radius: 5 });
      plot.point(B[0], B[1], { color: t.text, radius: 5 });
      vertexLabel(A, 'A', centre);
      vertexLabel(B, 'B', centre);
      plot.point(c[0], c[1], { color: tint, radius: 7 });
      vertexLabel(c, 'C', centre, tint);
      plot.end();
    }

    /** Antwortkacheln abmelden, sobald eine andere Ansicht zeichnet. */
    function leave(): void {
      if (!keysActive) return;
      keysActive = false;
      ctx.setKeyTargets([]);
    }

    return {
      leave,

      /** Zoom-Knöpfe gehören nur zu diesen Ansichten. */
      showControls: (on: boolean) => plot.setControlsVisible(on),

      update(changed: ReadonlySet<string>, source: string): void {
        if (changed.has('qn') || source === 'init' || source === 'replace') {
          quiz = quizPoint(p.qn, R);
          verdict = null;
        }
        if (changed.has('mode')) verdict = null;
        if (changed.has('st') && !changed.has('mode') && source === 'input') stepTw.play();
        if (p.mode === 'explore') exploreUpdate(changed);
        else for (const k of ['gamma', 'position', 'proof']) ctx.readout(k, null);
        if (changed.has('phi') && Math.abs(p.phi - phi) > 0.6) phi = p.phi;
      },

      action(id: string): void {
        if (id === 'fwd' && p.st < maxStep()) {
          ctx.set({ st: Math.min(maxStep(), step() + 1) });
          stepTw.play();
        }
        if (id === 'back' && p.st > 1) ctx.set({ st: step() - 1 });
        if (id === 'qcheck') check();
        if (id === 'qnext') ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1 });
      },

      tick(dt: number): void {
        if (p.free || p.mode !== 'explore') return;
        phi = mod(phi + 30 * dt, 360);
        // Bei 0° und 180° liegt C auf A bzw. B – dort zeigt die Anzeige „kein Dreieck“.
        ctx.set({ phi: Math.round(phi) });
      },

      resetTime(): void {
        phi = 62;
        ctx.set({ phi: 62 });
      },

      render(): void {
        surface.begin();
        if (fitKey !== `${surface.width}x${surface.height}|${p.mode}|${p.hc}|${p.free}`) fitView();
        const { col } = regions();
        if (p.mode !== 'quiz') leave();
        if (p.mode === 'explore') drawExplore(col);
        else if (p.mode === 'proof') drawProof(col);
        else if (p.mode === 'tangent') drawTangent(col);
        else if (p.mode === 'construct') drawConstruct(col);
        else if (p.mode === 'centre') drawCentre(col);
        else drawQuiz(col);
        if (stepTw.running || verdictTw.running) ctx.requestRender();
      },

      resetView: () => fitView(),
    };
}
