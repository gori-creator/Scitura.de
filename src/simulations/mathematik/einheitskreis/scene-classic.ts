/**
 * Die vier ursprünglichen Ansichten (Sinus und Kosinus am Kreis, Symmetrien,
 * Gleichung lösen, Winkel finden). Koordinaten von P sind (cos α | sin α); rechts
 * entsteht daraus der Graph – die waagerechte Hilfslinie zeigt den Zusammenhang.
 */
import { degToRad, drawCard, ease, formatPiFraction, mod, Plot, radToDeg, seededRandom, Surface, TapTarget, Tween, withAlpha, type Rect, type SimContext, type UpdateSource } from '../../../sim-core';
import { angleTask, checkAngle, exactTrig, quadrant, relatedAngle, solveTrig, SPECIAL_ANGLES, tanDefined, type AngleTask, type Relation } from './model';
import { drawCards, keep, type Card, type Row } from '../../../sim-core/math';

const TAU = Math.PI * 2;
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
/** Kreis und Graph nebeneinander (breit) oder untereinander (schmal)? */
const isWide = (w: number) => w >= 600;
/** Höhe der Kartenreihe unter Kreis und Graph. */
const cardsHeight = (w: number, h: number) => Math.round(isWide(w) ? Math.min(166, Math.max(148, h * 0.22)) : Math.min(176, h * 0.27));
const circleSize = (w: number, h: number) => Math.min(h - cardsHeight(w, h), w * 0.44);

/** Aufteilung beim Üben: großer Kreis, Aufgabenkarte daneben bzw. darunter. */
const quizRegions = (w: number, h: number): { circle: Rect; card: Rect } => {
  if (!isWide(w)) {
    const s = Math.min(w, h * 0.58);
    return { circle: { x: (w - s) / 2, y: 0, w: s, h: s }, card: { x: 0, y: s, w, h: h - s } };
  }
  const s = Math.min(h, w * 0.56);
  return { circle: { x: 0, y: (h - s) / 2, w: s, h: s }, card: { x: s, y: 0, w: w - s, h } };
};


export interface ClassicParams {
  mode: string;
  angle: number;
  rel: string;
  fn: 'sin' | 'cos';
  cv: number;
  q: number;
  unit: string;
  sin: boolean;
  cos: boolean;
  tan: boolean;
  snap: boolean;
  show: boolean;
  speed: number;
}

export function createClassic(ctx: SimContext<ClassicParams>, surface: Surface) {
    const circle = new Plot(surface, {
      x: [-1.35, 1.35],
      y: [-1.35, 1.35],
      region: (w, h) => {
        if (ctx.params.mode === 'quiz') return quizRegions(w, h).circle;
        const top = h - cardsHeight(w, h);
        if (!isWide(w)) return { x: 0, y: 0, w, h: top * 0.6 };
        const size = circleSize(w, h);
        return { x: 0, y: (top - size) / 2, w: size, h: size };
      },
      pan: false,
      zoom: false,
    });
    const graph = new Plot(surface, {
      x: [-0.35, TAU + 0.35],
      y: [-1.5, 1.5],
      equalAspect: false,
      region: (w, h) => {
        const top = h - cardsHeight(w, h);
        if (!isWide(w)) return { x: 0, y: top * 0.6, w, h: top * 0.4 };
        const size = circleSize(w, h);
        return { x: size, y: 0, w: w - size, h: top };
      },
      pan: false,
      zoom: false,
      xAxis: { degrees: true, label: 'α' },
    });
    const p = ctx.params;
    const fmt = ctx.fmt;
    const editable = () => !ctx.locked;
    /** Lösungen sichtbar? (Schalter und Aufgabenmodus) */
    const shown = () => p.show && !ctx.hidden;
    const color = {
      sin: () => ctx.theme.series[1]!,
      cos: () => ctx.theme.series[0]!,
      tan: () => ctx.theme.series[2]!,
      angle: () => ctx.theme.series[3]!,
    };

    /** Fließkomma-Winkel für ruckelfreie Animation (der Parameter ist auf 0,5° gerundet). */
    let phi = p.angle;
    let lastSize = '';

    const setAngle = (deg: number) => {
      let value = mod(deg, 360);
      if (p.snap) value = Math.round(value / 5) * 5;
      phi = value;
      ctx.set({ angle: value });
    };

    circle.addHandle({
      get: () => {
        const r = degToRad(phi);
        return [Math.cos(r), Math.sin(r)];
      },
      set: (x, y) => setAngle(radToDeg(Math.atan2(y, x))),
      enabled: () => editable() && (p.mode === 'explore' || p.mode === 'symm'),
      color: () => ctx.theme.text,
    });
    graph.addHandle({
      get: () => {
        const r = degToRad(phi);
        /* Griff auf der sichtbaren Kurve; ohne Sinus und Kosinus auf der α-Achse */
        return [r, p.sin ? Math.sin(r) : p.cos ? Math.cos(r) : 0];
      },
      set: (x) => setAngle(radToDeg(Math.min(TAU, Math.max(0, x)))),
      axis: 'x',
      enabled: () => editable() && (p.mode === 'explore' || p.mode === 'symm'),
      color: () => (p.sin ? color.sin() : p.cos ? color.cos() : ctx.theme.text),
    });
    /* Gleichung lösen: waagrechte Linie y = c im Graphen ziehen */
    graph.addHandle({
      get: () => [TAU + 0.18, p.cv],
      set: (_x, y) => ctx.set({ cv: Math.max(-1, Math.min(1, y)) }),
      axis: 'y',
      enabled: () => editable() && p.mode === 'solve',
      color: () => (p.fn === 'sin' ? color.sin() : color.cos()),
    });

    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    /** Winkel in der gewählten Einheit, z. B. „150°“ oder „5π/6“. */
    const angleText = (deg: number) => {
      if (p.unit === 'rad') {
        const t = formatPiFraction(degToRad(deg));
        return t ?? fmt.num(degToRad(deg), 3);
      }
      return `${fmt.num(deg, 1)}°`;
    };

    /* ---- Üben: Zustand ---- */
    let task: AngleTask = angleTask(1, seededRandom(1));
    let answered: { deg: number; ok: boolean } | null = null;
    let tries = 0;
    let right = 0;
    let hoverPt: number | null = null;
    const pop = new Tween(500, ease.outBack);
    const newTask = () => {
      task = angleTask(p.q, seededRandom(p.q * 4099 + 7));
      answered = null;
    };
    const ptPx = (deg: number) => circle.toPx(Math.cos(degToRad(deg)), Math.sin(degToRad(deg)));
    function answer(deg: number): void {
      if (ctx.locked || p.mode !== 'quiz' || answered) return;
      const ok = checkAngle(task, deg);
      answered = { deg, ok };
      tries += 1;
      if (ok) right += 1;
      pop.play();
      updateQuizReadouts();
      ctx.announce(ok ? tr('ok', { a: angleText(task.answer) }) : tr('no', { t: angleText(deg) }));
      ctx.requestRender();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        if (p.mode !== 'quiz' || ctx.locked) return null;
        for (const d of SPECIAL_ANGLES) {
          const [x, y] = ptPx(d);
          if (Math.hypot(px - x, py - y) <= 16) return String(d);
        }
        return null;
      },
      onTap: (id) => answer(Number(id)),
      onHover: (id) => {
        hoverPt = id === null ? null : Number(id);
        surface.setCursor(id === null ? '' : 'pointer');
        ctx.requestRender();
      },
    });

    function quizText(): string {
      if (task.kind === 'angle') return tr('qAngle', { q: p.q, a: angleText(task.answer) });
      const g = task.fn === 'sin' ? 'cos' : 'sin';
      const other = task.otherSign ? tr('qOther', { g, sign: task.otherSign === '+' ? '>' : '<' }) : '';
      return tr('qValues', { q: p.q, fn: task.fn!, v: task.value!, other });
    }
    function feedback(): { text: string; ok: boolean | null } {
      if (!answered) return { text: ctx.t('tapMsg'), ok: null };
      return answered.ok ? { text: tr('ok', { a: angleText(task.answer) }), ok: true } : { text: tr('no', { t: angleText(answered.deg) }), ok: false };
    }
    function updateQuizReadouts(): void {
      ctx.readout('task', p.mode === 'quiz' ? quizText() : null);
      if (p.mode !== 'quiz') {
        ctx.readout('fb', null);
        return;
      }
      const fb = feedback();
      ctx.readout('fb', tries > 0 ? `${fb.text} (${tr('score', { r: right, n: tries })})` : fb.text);
    }

    function trigText(fn: 'sin' | 'cos' | 'tan', deg: number, value: number): string {
      const exact = exactTrig(deg, fn);
      if (exact === '0' || exact === '1' || exact === '−1') return `${fn} α = ${exact}`;
      /* „=“, wenn die Dezimalzahl exakt ist (1/2 = 0,5), sonst „≈“ (√3/2 ≈ 0,866) */
      const rel = fmt.rel(value, 3);
      if (exact) return `${fn} α = ${exact} ${rel} ${fmt.num(value, 3)}`;
      return `${fn} α ≈ ${fmt.num(value, 3)}`;
    }

    function layout(): void {
      circle.resize();
      graph.resize();
      const key = `${surface.width}x${surface.height}`;
      if (key === lastSize) return;
      lastSize = key;
      const { width: w, height: h } = surface;
      const k = isWide(w) ? (1.35 * (h - cardsHeight(w, h))) / circleSize(w, h) : 1.5;
      graph.setRange([-0.35, TAU + 0.35], [-k, k]);
    }

    /* ───────────── gemeinsame Teile der neuen Ansichten ───────────── */

    let keysActive = false;
    function clearKeys(): void {
      if (!keysActive) return;
      keysActive = false;
      ctx.setKeyTargets([]);
    }

    /** Kreisscheibe mit weichem Verlauf und kräftigem Rand (statt nur einer dünnen Linie). */
    function disk(): void {
      const g = surface.g;
      const [cx, cy] = circle.toPx(0, 0);
      const R = circle.scale.x;
      const tint = ctx.theme.series[0]!;
      const grad = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      grad.addColorStop(0, withAlpha(tint, ctx.theme.dark ? 0.04 : 0.03));
      grad.addColorStop(1, withAlpha(tint, ctx.theme.dark ? 0.16 : 0.1));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(cx, cy, R, 0, TAU);
      g.fill();
    }

    function baseCircle(): void {
      circle.begin();
      circle.grid({ minor: false });
      disk();
      circle.axes();
      circle.circle(0, 0, 1, { stroke: ctx.theme.muted, width: 2.5 });
    }

    function separator(): void {
      if (!isWide(surface.width)) return;
      const g = surface.g;
      const r = graph.rect;
      g.strokeStyle = ctx.theme.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(r.x + 0.5, 0);
      g.lineTo(r.x + 0.5, r.y + r.h);
      g.stroke();
    }

    /* ───────────── Karten unter Kreis und Graph ───────────── */

    const HIDDEN = '?';
    /** Wert für die Karten; bei verborgenen Ergebnissen „?“. */
    const value = (fn: 'sin' | 'cos' | 'tan', deg: number, v: number, name = 'α') =>
      keep(shown() ? trigText(fn, deg, v).replace('α', name) : `${fn} ${name} = ${HIDDEN}`);
    /** Gradmaß und Bogenmaß, die gewählte Einheit zuerst. */
    const bothUnits = (deg: number) => {
      const rad = degToRad(deg);
      const piText = formatPiFraction(rad);
      const radText = piText ?? fmt.num(rad, 3);
      return p.unit === 'deg' ? { main: `${fmt.num(deg, 1)}°`, other: radText } : { main: radText, other: `${fmt.num(deg, 1)}°` };
    };
    const quadrantText = (deg: number) => {
      const q = quadrant(deg);
      return q === 0 ? ctx.t('onAxis') : ctx.lang === 'de' ? `${ROMAN[q]}. Quadrant` : `Quadrant ${ROMAN[q]}`;
    };

    function drawRow(cards: Card[], compact: Card): void {
      const { width: w, height: h } = surface;
      const ch = cardsHeight(w, h);
      const y = h - ch;
      if (!isWide(w)) {
        drawCards(surface.g, ctx.theme, { x: 4, y: y + 4, w: w - 8, h: ch - 8 }, [{ ...compact, fill: true }], 14);
        return;
      }
      const gap = 10;
      const cw = (w - gap * (cards.length + 1)) / cards.length;
      cards.forEach((card, i) => drawCards(surface.g, ctx.theme, { x: gap + i * (cw + gap), y: y + 4, w: cw, h: ch - 10 }, [{ ...card, fill: true }], 15));
    }

    function exploreCards(deg: number): void {
      const rad = degToRad(deg);
      const s = Math.sin(rad);
      const c = Math.cos(rad);
      const u = bothUnits(deg);
      const q = quadrant(deg);
      const sign = (v: number) => (v > 0 ? '> 0' : '< 0');
      const angleRows: Row[] = [{ text: keep(`α = ${u.main} ≙ ${u.other}`), big: true }, { text: quadrantText(deg), bold: true }];
      if (q !== 0) angleRows.push({ text: keep(`sin α ${sign(s)}, cos α ${sign(c)}`), muted: true });
      const values: Row[] = [
        { text: value('sin', deg, s), color: color.sin(), bold: true },
        { text: value('cos', deg, c), color: color.cos(), bold: true },
      ];
      if (p.tan) values.push({ text: tanDefined(deg) ? value('tan', deg, s / c) : `tan α: ${ctx.t('undefined')}`, color: color.tan(), bold: true });
      const point: Row[] = [{ text: keep('P = (cos α | sin α)'), big: true }, { text: keep('sin²α + cos²α = 1') }];
      if (shown()) point.push({ text: keep(`${fmt.num(s * s, 3)} + ${fmt.num(c * c, 3)} = 1`), muted: true });
      drawRow(
        [
          { title: ctx.t('angleTitle'), color: color.angle(), rows: angleRows },
          { title: ctx.t('valuesTitle'), color: color.sin(), rows: values },
          { title: ctx.t('pointTitle'), color: ctx.theme.muted, rows: point },
        ],
        { title: keep(`α = ${u.main} ≙ ${u.other}`), color: color.angle(), rows: [...values, { text: quadrantText(deg), muted: true }] },
      );
    }

    function angleArc(deg: number, radiusPx: number, col: string, label: string): void {
      const r = degToRad(deg);
      circle.arcPx(0, 0, radiusPx, 0, r, { fill: col, alpha: 0.14, sector: true });
      circle.arcPx(0, 0, radiusPx, 0, r, { stroke: col, width: 2 });
      const [ax, ay] = circle.toPx(0, 0);
      const mid = r / 2;
      circle.textPx(ax + Math.cos(mid) * (radiusPx + 13), ay - Math.sin(mid) * (radiusPx + 13), label, { color: col, math: true, size: 15, align: 'center', baseline: 'middle' });
    }

    function wrap(textValue: string, maxW: number, font: string): string[] {
      const g = surface.g;
      g.font = font;
      const lines: string[] = [];
      let line = '';
      for (const w of textValue.split(' ')) {
        const next = line ? `${line} ${w}` : w;
        if (g.measureText(next).width > maxW && line) {
          lines.push(line);
          line = w;
        } else line = next;
      }
      if (line) lines.push(line);
      return lines;
    }

    /* ───────────── Symmetrien ───────────── */

    function renderSymm(): void {
      clearKeys();
      const rel = p.rel as Relation;
      const rad = degToRad(phi);
      const deg2 = relatedAngle(phi, rel);
      const rad2 = degToRad(deg2);
      const P: [number, number] = [Math.cos(rad), Math.sin(rad)];
      const Q: [number, number] = [Math.cos(rad2), Math.sin(rad2)];
      const second = ctx.theme.series[4]!;
      surface.begin();
      baseCircle();
      // Spiegelachse bzw. Spiegelzentrum
      const mirror = { color: second, width: 2.5, dash: [8, 6], alpha: 0.8 };
      if (rel === 'y') circle.segment([0, -1.3], [0, 1.3], mirror);
      else if (rel === 'x') circle.segment([-1.3, 0], [1.3, 0], mirror);
      else circle.point(0, 0, { color: second, radius: 5 });
      circle.segment(P, Q, { color: second, width: 1.5, dash: [3, 4], alpha: 0.7 });
      angleArc(phi, 26, color.angle(), 'α');
      angleArc(deg2, 46, second, 'α′');
      for (const [pt, alpha] of [
        [P, 1],
        [Q, 0.6],
      ] as const) {
        if (p.cos) circle.segment([0, 0], [pt[0], 0], { color: color.cos(), width: 4, alpha });
        if (p.sin) circle.segment([pt[0], 0], pt, { color: color.sin(), width: 4, alpha });
      }
      circle.segment([0, 0], P, { color: ctx.theme.text, width: 2 });
      circle.segment([0, 0], Q, { color: second, width: 2 });
      circle.point(P[0], P[1], { color: ctx.theme.text, radius: 6 });
      circle.point(Q[0], Q[1], { color: second, radius: 6 });
      circle.text(P[0], P[1], 'P', { math: true, size: 17, align: P[0] >= 0 ? 'left' : 'right', offset: [P[0] >= 0 ? 10 : -10, P[1] >= 0 ? -10 : 20] });
      circle.text(Q[0], Q[1], 'P′', { math: true, size: 17, color: second, align: Q[0] >= 0 ? 'left' : 'right', offset: [Q[0] >= 0 ? 10 : -10, Q[1] >= 0 ? -10 : 20] });
      circle.end();

      graph.begin();
      graph.grid({ minor: false });
      graph.axes();
      graph.vline(rad, { color: ctx.theme.text, width: 1, dash: [4, 4] });
      graph.vline(rad2, { color: second, width: 1.5, dash: [4, 4] });
      const curves: ['sin' | 'cos', (x: number) => number][] = [];
      if (p.cos) curves.push(['cos', Math.cos]);
      if (p.sin) curves.push(['sin', Math.sin]);
      for (const [name, f] of curves) {
        const col = color[name]();
        graph.fn(f, { color: col, width: 2.5, from: 0, to: TAU });
        const y1 = f(rad);
        const y2 = f(rad2);
        // Höhenlinien bis zur y-Achse: gleiche oder entgegengesetzte Werte direkt vergleichbar
        graph.segment([0, y1], [rad, y1], { color: col, width: 1.2, dash: [3, 4], alpha: 0.75 });
        graph.segment([0, y2], [rad2, y2], { color: col, width: 1.2, dash: [3, 4], alpha: 0.75 });
        graph.point(rad, y1, { color: col, radius: 5 });
        graph.point(rad2, y2, { color: col, radius: 5, hollow: true });
      }
      // Namen oben an den Linien: nicht übereinander und nicht auf der y-Achsen-Beschriftung
      const top = graph.bounds.yMax;
      const axisX = graph.px(0) + 26;
      let x1 = Math.max(axisX, graph.px(rad));
      let x2 = Math.max(axisX, graph.px(rad2));
      if (Math.abs(x1 - x2) < 26) {
        const m = (x1 + x2) / 2;
        const dir = rad <= rad2 ? -1 : 1;
        x1 = m + dir * 13;
        x2 = m - dir * 13;
      }
      graph.text(rad, top, 'α', { math: true, size: 15, align: 'center', baseline: 'top', offset: [x1 - graph.px(rad), 6] });
      graph.text(rad2, top, 'α′', { math: true, size: 15, color: second, align: 'center', baseline: 'top', offset: [x2 - graph.px(rad2), 6] });
      graph.end();
      separator();
      symmCards(phi, rel);
    }

    function symmCards(deg: number, rel: Relation): void {
      const rule = { y: '180° − α', o: '180° + α', x: '360° − α' }[rel];
      const half = Math.round(deg * 2) / 2;
      const half2 = relatedAngle(half, rel);
      const u = bothUnits(half);
      const u2 = bothUnits(half2);
      const rows = (fn: 'sin' | 'cos'): Row[] => {
        const f = fn === 'sin' ? Math.sin : Math.cos;
        return [
          { text: value(fn, half, f(degToRad(half))), color: color[fn](), bold: true },
          { text: value(fn, half2, f(degToRad(half2)), 'α′'), color: color[fn]() },
        ];
      };
      const values = [...(p.sin ? rows('sin') : []), ...(p.cos ? rows('cos') : [])];
      const [axis, identity] = ctx.t(rel === 'y' ? 'relY' : rel === 'o' ? 'relO' : 'relX').split(': ');
      const angles: Row[] = [{ text: keep(`α = ${u.main}`), big: true }, { text: keep(`α′ = ${rule} = ${u2.main}`), big: true, color: ctx.theme.series[4]! }];
      const idRows: Row[] = identity!.split(/, (?=sin|cos)/).map((line) => ({ text: keep(line), bold: true }));
      drawRow(
        [
          { title: ctx.t('angleTitle'), color: color.angle(), rows: angles },
          { title: ctx.t('valuesTitle'), color: color.sin(), rows: values },
          { title: axis!, color: ctx.theme.series[4]!, rows: idRows },
        ],
        { title: axis!, color: ctx.theme.series[4]!, rows: [{ text: keep(`α = ${u.main}, α′ = ${u2.main}`) }, ...idRows] },
      );
    }

    function solveCards(sols: number[], solCols: string[]): void {
      const fnCol = p.fn === 'sin' ? color.sin() : color.cos();
      const half = p.unit === 'rad' ? 'π' : '180°';
      const full = p.unit === 'rad' ? '2π' : '360°';
      const eq = keep(`${p.fn} α = ${fmt.num(p.cv)}`);
      const solutions: Row[] = shown()
        ? sols.map((d, i) => ({ text: keep(`${sols.length === 1 ? 'α' : i === 0 ? 'α₁' : 'α₂'} ${fmt.rel(d, 1)} ${angleText(d)}`), big: true, color: solCols[i]! }))
        : [{ text: `α = ${HIDDEN}`, big: true }];
      const rule: Row[] = [
        { text: keep(p.fn === 'sin' ? `α₂ = ${half} − α₁` : `α₂ = ${full} − α₁`), big: true },
        ...(shown() && sols.length === 1 ? [{ text: ctx.t('ruleOne'), muted: true }] : p.fn === 'sin' ? [{ text: ctx.t('ruleWrap').replace('{f}', full), muted: true }] : []),
        { text: ctx.t('ruleAll').replace('{f}', full), gap: 4 },
      ];
      const equation: Row[] = [{ text: eq, big: true, color: fnCol }, { text: ctx.t(p.fn === 'sin' ? 'meanSin' : 'meanCos'), muted: true }];
      drawRow(
        [
          { title: ctx.t('eqTitle'), color: fnCol, rows: equation },
          { title: ctx.t('solTitle'), color: ctx.theme.series[3]!, rows: solutions },
          { title: ctx.t('ruleTitle'), color: ctx.theme.muted, rows: rule },
        ],
        { title: eq, color: fnCol, rows: [...solutions, rule[0]!] },
      );
    }

    /* ───────────── Gleichung lösen ───────────── */

    function renderSolve(): void {
      clearKeys();
      const fnCol = p.fn === 'sin' ? color.sin() : color.cos();
      const sols = solveTrig(p.fn, p.cv);
      surface.begin();
      baseCircle();
      if (p.fn === 'sin') circle.segment([-1.3, p.cv], [1.3, p.cv], { color: fnCol, width: 2.5, dash: [8, 5] });
      else circle.segment([p.cv, -1.3], [p.cv, 1.3], { color: fnCol, width: 2.5, dash: [8, 5] });
      const solCols = [ctx.theme.series[3]!, ctx.theme.series[4]!];
      if (shown()) {
        sols.forEach((d, i) => {
          const r = degToRad(d);
          const pt: [number, number] = [Math.cos(r), Math.sin(r)];
          angleArc(d, 24 + i * 22, solCols[i]!, sols.length === 1 ? 'α' : i === 0 ? 'α₁' : 'α₂');
          circle.segment([0, 0], pt, { color: solCols[i]!, width: 2 });
          circle.point(pt[0], pt[1], { color: solCols[i]!, radius: 6 });
        });
      }
      circle.end();

      graph.begin();
      graph.grid({ minor: false });
      graph.axes();
      const f = p.fn === 'sin' ? Math.sin : Math.cos;
      graph.fn(f, { color: fnCol, width: 3, from: 0, to: TAU });
      graph.segment([0, p.cv], [TAU + 0.18, p.cv], { color: fnCol, width: 2, dash: [8, 5] });
      graph.text(TAU + 0.18, p.cv, `c = ${fmt.num(p.cv)}`, { size: 13, weight: '600', color: fnCol, align: 'right', baseline: p.cv >= 0 ? 'bottom' : 'top', offset: [-14, p.cv >= 0 ? -8 : 8] });
      graph.text(0.15, graph.bounds.yMax, `${p.fn} α = c`, { size: 14, weight: '600', color: fnCol, align: 'left', baseline: 'top', offset: [0, 8] });
      if (shown()) {
        sols.forEach((d, i) => {
          const r = degToRad(d);
          graph.segment([r, 0], [r, p.cv], { color: solCols[i]!, width: 1.5, dash: [4, 4] });
          graph.point(r, p.cv, { color: solCols[i]!, radius: 6 });
          const name = sols.length === 1 ? 'α' : i === 0 ? 'α₁' : 'α₂';
          const align = r < 0.6 ? 'left' : r > TAU - 0.9 ? 'right' : 'center';
          graph.text(r, 0, `${name} ${fmt.rel(d, 1)} ${angleText(d)}`, { size: 13, weight: '600', color: solCols[i]!, align, baseline: p.cv >= 0 ? 'top' : 'bottom', offset: [align === 'left' ? -4 : align === 'right' ? 4 : 0, p.cv >= 0 ? 22 : -10] });
        });
      }
      graph.end();
      separator();
      solveCards(sols, solCols);
    }

    /* ───────────── Üben: Winkel finden ───────────── */

    function renderQuiz(): void {
      const g = surface.begin();
      baseCircle();
      const ok = ctx.theme.series[2]!;
      const bad = ctx.theme.series[1]!;
      const pk = pop.running ? pop.value : 1;
      for (const d of SPECIAL_ANGLES) {
        const r = degToRad(d);
        const x = Math.cos(r);
        const y = Math.sin(r);
        const isAnswer = answered && checkAngle(task, d);
        const isWrong = answered && !answered.ok && answered.deg === d;
        const focus = ctx.keyFocus === String(d) || hoverPt === d;
        if (isAnswer) {
          circle.point(x, y, { color: ok, radius: 9 * pk });
          circle.text(x, y, angleText(d), { size: 13, weight: '600', color: ok, align: x >= 0 ? 'left' : 'right', baseline: 'middle', offset: [x >= 0 ? 14 : -14, y >= 0 ? -10 : 10] });
        } else if (isWrong) {
          circle.point(x, y, { color: bad, radius: 8 });
        } else {
          circle.point(x, y, { color: focus ? color.angle() : ctx.theme.muted, radius: focus ? 8 : 6, hollow: !focus });
        }
      }
      if (answered) {
        const r = degToRad(answered.deg);
        circle.segment([0, 0], [Math.cos(r), Math.sin(r)], { color: answered.ok ? ok : bad, width: 2 });
      }
      circle.end();

      // Aufgabenkarte neben (am Handy unter) dem Kreis: so hoch wie ihr Inhalt
      const area = quizRegions(surface.width, surface.height).card;
      const narrow = !isWide(surface.width);
      const pad = narrow ? 8 : 18;
      const inner = narrow ? 14 : 22;
      const w = Math.min(area.w - 2 * pad, 460);
      const size = narrow ? 15 : 19;
      const font = `600 ${size}px ${ctx.theme.font}`;
      const fb = feedback();
      const fbSize = size - 2;
      const fbFont = `${fb.ok === null ? 'normal' : '600'} ${fbSize}px ${ctx.theme.font}`;
      const taskLines = wrap(quizText(), w - 2 * inner, font);
      const fbLines = wrap(fb.text, w - 2 * inner, fbFont);
      const dotsH = tries > 0 ? 30 : 0;
      const h = inner * 2 + taskLines.length * size * 1.35 + 10 + fbLines.length * fbSize * 1.4 + dotsH;
      const box: Rect = { x: area.x + (area.w - w) / 2, y: area.y + Math.max(pad, (area.h - h) / 2), w, h };
      const accent = fb.ok === null ? color.angle() : fb.ok ? ok : bad;
      drawCard(g, box, ctx.theme, accent);
      // farbige Kante links
      g.fillStyle = accent;
      g.fillRect(box.x + 1, box.y + 14, 4, box.h - 28);
      let y = box.y + inner;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillStyle = ctx.theme.text;
      g.font = font;
      for (const line of taskLines) {
        g.fillText(line, box.x + inner, y);
        y += size * 1.35;
      }
      y += 10;
      g.font = fbFont;
      g.fillStyle = fb.ok === null ? ctx.theme.muted : fb.ok ? ok : bad;
      for (const line of fbLines) {
        g.fillText(line, box.x + inner, y);
        y += fbSize * 1.4;
      }
      if (tries > 0) {
        // Trefferbilanz als Punkte (grün richtig, grau falsch) und Text
        y += 8;
        const dots = Math.min(tries, 12);
        for (let i = 0; i < dots; i++) {
          g.fillStyle = i < Math.min(right, dots) ? ok : withAlpha(ctx.theme.muted, 0.45);
          g.beginPath();
          g.arc(box.x + inner + 6 + i * 16, y + 8, 6, 0, TAU);
          g.fill();
        }
        g.font = `normal ${size - 4}px ${ctx.theme.font}`;
        g.fillStyle = ctx.theme.muted;
        g.textBaseline = 'middle';
        g.fillText(tr('score', { r: right, n: tries }), box.x + inner + dots * 16 + 8, y + 8);
      }

      // Tastatur: die 16 Punkte als Ziele
      keysActive = true;
      ctx.setKeyTargets(
        SPECIAL_ANGLES.map((d) => {
          const [x, yy] = ptPx(d);
          return { id: String(d), label: tr('point', { a: angleText(d) }), rect: { x: x - 12, y: yy - 12, w: 24, h: 24 }, disabled: answered !== null, activate: () => answer(d) };
        }),
      );
      if (pop.running) ctx.requestRender();
    }

  return {
    clearKeys,
    update(changed: ReadonlySet<string>, source: UpdateSource): void {
      if (changed.has('angle') && Math.abs(p.angle - phi) > 0.3) phi = p.angle;
      if (changed.has('unit')) graph.setAxes({ x: { degrees: p.unit === 'deg', pi: p.unit === 'rad', label: 'α' } });
      if (changed.has('q') || source === 'init' || source === 'replace') newTask();
      if (!['explore', 'symm', 'solve', 'quiz'].includes(p.mode)) return;
        for (const k of ['angle', 'sin', 'cos', 'tan', 'quadrant', 'pyth', 'rel', 'sol', 'task', 'fb']) ctx.readout(k, null);
        if (p.mode === 'quiz') {
          updateQuizReadouts();
          return;
        }
        if (p.mode === 'solve') {
          const sols = solveTrig(p.fn, p.cv);
          const eq = `${p.fn} α = ${fmt.num(p.cv)}`;
          const body = sols.length === 1 ? tr('solOne', { a: angleText(sols[0]!) }) : tr('solTwo', { a1: angleText(sols[0]!), a2: angleText(sols[1]!) });
          ctx.readout('sol', `${eq}: ${body}. ${ctx.t('solAll')}`);
          return;
        }

        const deg = p.angle;
        const rad = degToRad(deg);
        const piText = formatPiFraction(rad);
        const radText = piText && piText !== '0' ? `${piText} ≈ ${fmt.num(rad, 3)}` : fmt.num(rad, 3);
        ctx.readout(
          'angle',
          p.unit === 'deg' ? `α = ${fmt.num(deg, 1)}° ≙ ${radText}` : `α = ${radText} ≙ ${fmt.num(deg, 1)}°`,
        );
        const s = Math.sin(rad);
        const c = Math.cos(rad);
        ctx.readout('sin', trigText('sin', deg, s));
        ctx.readout('cos', trigText('cos', deg, c));
        ctx.readout('tan', !p.tan ? null : tanDefined(deg) ? trigText('tan', deg, s / c) : `tan α: ${ctx.t('undefined')}`);
        const q = quadrant(deg);
        const sign = (v: number) => (v > 0 ? '> 0' : '< 0');
        ctx.readout(
          'quadrant',
          q === 0
            ? ctx.t('onAxis')
            : `${ctx.lang === 'de' ? `${ROMAN[q]}. Quadrant` : `Quadrant ${ROMAN[q]}`} (sin α ${sign(s)}, cos α ${sign(c)})`,
        );
        ctx.readout('pyth', `sin²α + cos²α = ${fmt.num(s * s, 3)} + ${fmt.num(c * c, 3)} = 1`);
        if (p.mode === 'symm') {
          const r2 = relatedAngle(deg, p.rel as Relation);
          const rr = degToRad(r2);
          ctx.readout('rel', `${ctx.t(p.rel === 'y' ? 'relY' : p.rel === 'o' ? 'relO' : 'relX')} – α′ = ${angleText(r2)}: sin α′ ${fmt.approx(Math.sin(rr), 3)}, cos α′ ${fmt.approx(Math.cos(rr), 3)}`);
          ctx.readout('tan', null);
          ctx.readout('pyth', null);
        }
    },

    action(id: string): void {
      if (id === 'newq' && !ctx.locked) ctx.set({ q: p.q >= 999 ? 1 : p.q + 1 });
    },

    tick(dt: number): void {
      phi = mod(phi + p.speed * dt, 360);
      ctx.set({ angle: Math.round(phi * 2) / 2 });
    },

    resetTime(): void {
      setAngle(0);
    },

    render(): void {
      layout();
      if (p.mode === 'symm') return renderSymm();
      if (p.mode === 'solve') return renderSolve();
      if (p.mode === 'quiz') return renderQuiz();
      clearKeys();
        const rad = degToRad(phi);
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        const g = surface.begin();
        const muted = ctx.theme.muted;

        /* ---- Einheitskreis ---- */
        baseCircle();

        circle.arcPx(0, 0, 30, 0, rad, { fill: color.angle(), alpha: 0.18, sector: true });
        circle.arcPx(0, 0, 30, 0, rad, { stroke: color.angle(), width: 2 });
        const mid = rad / 2;
        const [ax, ay] = circle.toPx(0, 0);
        circle.textPx(ax + Math.cos(mid) * 44, ay - Math.sin(mid) * 44, 'α', {
          color: color.angle(),
          math: true,
          size: 16,
          align: 'center',
          baseline: 'middle',
        });

        if (p.tan && tanDefined(phi)) {
          const t = Math.max(-3, Math.min(3, s / c));
          circle.vline(1, { color: color.tan(), width: 1, dash: [3, 5], alpha: 0.6 });
          circle.segment([0, 0], [1, t], { color: color.tan(), width: 1.5, dash: [5, 5] });
          circle.segment([1, 0], [1, t], { color: color.tan(), width: 4 });
          /* Beschriftung im sichtbaren Bereich halten (bei α nahe 90° ist die Strecke länger als das Bild) */
          circle.text(1, Math.max(-1.15, Math.min(1.15, t / 2)), 'tan α', { color: color.tan(), baseline: 'middle', offset: [8, 0], weight: '600', size: 13 });
        }
        if (p.cos) {
          circle.segment([0, 0], [c, 0], { color: color.cos(), width: 4 });
          circle.text(c / 2, 0, 'cos α', { color: color.cos(), align: 'center', baseline: s >= 0 ? 'top' : 'bottom', offset: [0, s >= 0 ? 22 : -8], weight: '600', size: 13 });
        }
        if (p.sin) {
          circle.segment([c, 0], [c, s], { color: color.sin(), width: 4 });
          circle.text(c, s / 2, 'sin α', { color: color.sin(), align: c >= 0 ? 'left' : 'right', baseline: 'middle', offset: [c >= 0 ? 8 : -8, 0], weight: '600', size: 13 });
        }
        circle.segment([0, 0], [c, s], { color: ctx.theme.text, width: 2 });
        circle.point(c, s, { color: ctx.theme.text, radius: 6 });
        circle.text(c, s, 'P', { math: true, size: 17, align: c >= 0 ? 'left' : 'right', offset: [c >= 0 ? 10 : -10, s >= 0 ? -10 : 20] });
        circle.end();

        /* ---- Graphen ---- */
        graph.begin();
        graph.grid({ minor: false });
        graph.axes();
        graph.vline(rad, { color: muted, width: 1, dash: [4, 4] });
        const curves: ['sin' | 'cos' | 'tan', (x: number) => number][] = [];
        if (p.tan) curves.push(['tan', Math.tan]);
        if (p.cos) curves.push(['cos', Math.cos]);
        if (p.sin) curves.push(['sin', Math.sin]);
        for (const [name, f] of curves) {
          const col = color[name]();
          graph.fn(f, { color: col, width: 2, alpha: 0.3, from: 0, to: TAU });
          graph.fn(f, { color: col, width: 3, from: 0, to: rad });
          if (name !== 'tan' || tanDefined(phi)) graph.point(rad, f(rad), { color: col, radius: 5 });
        }
        /* Kurvennamen, damit die Graphen nicht nur über die Farbe unterscheidbar sind */
        const curveLabel = { weight: '600', size: 13 } as const;
        if (p.sin) graph.text(Math.PI / 2, 1, 'sin α', { ...curveLabel, color: color.sin(), align: 'center', baseline: 'bottom', offset: [0, -8] });
        if (p.cos) graph.text(Math.PI, -1, 'cos α', { ...curveLabel, color: color.cos(), align: 'center', baseline: 'top', offset: [0, 8] });
        if (p.tan) graph.text((5 * Math.PI) / 4, 1, 'tan α', { ...curveLabel, color: color.tan(), align: 'left', baseline: 'middle', offset: [10, 0] });
        graph.end();
        exploreCards(Math.round(phi * 2) / 2);

        /* ---- Verbindungslinie und Trennlinie (nur nebeneinander) ---- */
        if (isWide(surface.width)) {
          const r = graph.rect;
          g.strokeStyle = ctx.theme.grid;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(r.x + 0.5, 0);
          g.lineTo(r.x + 0.5, r.y + r.h);
          g.stroke();
          if (p.sin) {
            const [x1, y1] = circle.toPx(c, s);
            const [x2, y2] = graph.toPx(rad, s);
            g.save();
            g.strokeStyle = color.sin();
            g.globalAlpha = 0.7;
            g.setLineDash([5, 5]);
            g.lineWidth = 1.5;
            g.beginPath();
            g.moveTo(x1, y1);
            g.lineTo(x2, y2);
            g.stroke();
            g.restore();
          }
        }
    },
  };
}
