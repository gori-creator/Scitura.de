/** Die fünf ursprünglichen Ansichten: Gerade, zwei Punkte, Wertetabelle, Alltag, Gerade treffen. */
import { drawCard, offscreenCanvas, Plot, roundRect, scaledSprite, term, withAlpha, type Rect, type SimContext, type Surface } from '../../../sim-core';
import { drawCards, keep, splitLayout, type Card, type Row } from '../../../sim-core/math';
import { clean, CONTEXTS, contextReach, contextValue, hits, isRounded, lineRelation, lineThrough, slopeAngleDeg, tableRows, targetLine, zeroOf, type ContextId } from './model';

export const CLASSIC: readonly string[] = ['explore', 'points', 'table', 'context', 'quiz'];

export interface ClassicParams {
  mode: string;
  cx: string;
  qt: string;
  cs: number;
  qn: number;
  px1: number;
  py1: number;
  px2: number;
  py2: number;
  m: number;
  b: number;
  m2: number;
  b2: number;
  second: boolean;
  triangle: boolean;
  zero: boolean;
  grid: boolean;
}

export function createClassic(ctx: SimContext<ClassicParams>, surface: Surface) {
    const p = ctx.params;
    const active = () => CLASSIC.includes(p.mode);
    // Die Aufteilung wird erst weiter unten definiert; bis dahin die ganze Fläche
    let layoutReady = false;
    const plot = new Plot(surface, { x: [-10, 10], y: [-7, 7], region: (w, h) => (layoutReady ? mainRegion() : { x: 0, y: 0, w, h }) });
    const color = {
      f: () => ctx.theme.series[0]!,
      g: () => ctx.theme.series[1]!,
      triangle: () => ctx.theme.series[2]!,
      zero: () => ctx.theme.series[3]!,
    };
    const editable = () => !ctx.locked;

    const lineMode = () => p.mode === 'explore' || p.mode === 'table' || p.mode === 'quiz';
    plot.addHandle({ get: () => [0, p.b], set: (_x, y) => ctx.set({ b: y }), axis: 'y', enabled: () => editable() && lineMode(), color: color.f });
    plot.addHandle({ get: () => [1, p.b + p.m], set: (_x, y) => ctx.set({ m: y - p.b }), axis: 'y', enabled: () => editable() && lineMode(), color: color.triangle });
    plot.addHandle({
      get: () => [0, p.b2],
      set: (_x, y) => ctx.set({ b2: y }),
      axis: 'y',
      enabled: () => editable() && p.second && p.mode === 'explore',
      color: color.g,
    });
    plot.addHandle({
      get: () => [1, p.b2 + p.m2],
      set: (_x, y) => ctx.set({ m2: y - p.b2 }),
      axis: 'y',
      enabled: () => editable() && p.second && p.mode === 'explore',
      color: color.g,
    });

    const fmt = ctx.fmt;
    /** „=“, wenn der gerundete Wert exakt ist, sonst „≈“ (z. B. x₀ ≈ −1,33 statt = −1,33). */
    const relSign = (value: number, decimals: number) => (isRounded(value, decimals) ? '≈' : '=');
    const lineTerm = (name: string, m: number, b: number) =>
      term.fnDef(name, term.sum([{ coef: m, body: term.x }, { coef: b, body: '' }], fmt));

    /** Position für die Beschriftung einer Geraden am Rand des sichtbaren Bereichs. */
    function labelPosition(m: number, b: number): [number, number] {
      const { xMin, xMax, yMin, yMax } = plot.bounds;
      const margin = 34 / plot.scale.x;
      let x = xMax - margin;
      let y = m * x + b;
      const top = yMax - 24 / plot.scale.y;
      const bottom = yMin + 24 / plot.scale.y;
      if (y > top && m !== 0) x = (top - b) / m;
      else if (y < bottom && m !== 0) x = (bottom - b) / m;
      x = Math.max(xMin + margin, Math.min(xMax - margin, x));
      y = m * x + b;
      return [x, y];
    }

    function exploreReadouts(): void {
        ctx.readout('f', { html: lineTerm('f', p.m, p.b) });
        ctx.readout('course', p.m > 0 ? ctx.t('rising') : p.m < 0 ? ctx.t('falling') : ctx.t('constant'));
        const alpha = slopeAngleDeg(p.m);
        ctx.readout('angle', `α ${relSign(alpha, 1)} ${fmt.num(alpha, 1)}°`);

        const x0 = zeroOf(p.m, p.b);
        if (typeof x0 === 'number') {
          ctx.readout('zero', { html: `${term.v('x')}<sub>0</sub> ${relSign(x0, 2)} ${fmt.num(x0)} &nbsp;→&nbsp; N${fmt.point(x0, 0)}` });
        } else {
          ctx.readout('zero', x0 === 'all' ? ctx.t('everywhere') : ctx.t('none'));
        }

        if (p.second) {
          ctx.readout('g', { html: lineTerm('g', p.m2, p.b2) });
          const rel = lineRelation(p.m, p.b, p.m2, p.b2);
          if (rel.kind === 'identical') ctx.readout('relation', ctx.t('identical'));
          else if (rel.kind === 'parallel') ctx.readout('relation', ctx.t('parallel'));
          else {
            const label = rel.perpendicular ? ctx.t('perpendicular') : ctx.t('intersect');
            ctx.readout('relation', `${label} S${fmt.point(rel.x, rel.y)}`);
          }
        } else {
          ctx.readout('g', null);
          ctx.readout('relation', null);
        }
      }

    function drawExplore(): void {
        plot.begin();
        if (p.grid) plot.grid();
        plot.axes();

        const f = (x: number) => p.m * x + p.b;
        const muted = ctx.theme.muted;

        if (p.second) {
          plot.line([0, p.b2], [1, p.b2 + p.m2], { color: color.g(), width: 2.5 });
          const [lx, ly] = labelPosition(p.m2, p.b2);
          plot.text(lx, ly, 'g', { color: color.g(), math: true, size: 18, offset: [6, -8] });
        }

        plot.line([0, p.b], [1, p.b + p.m], { color: color.f(), width: 3 });
        const [lx, ly] = labelPosition(p.m, p.b);
        plot.text(lx, ly, 'f', { color: color.f(), math: true, size: 18, offset: [6, -8] });

        if (p.triangle) {
          const c = color.triangle();
          plot.polygon(
            [
              [0, f(0)],
              [1, f(0)],
              [1, f(1)],
            ],
            { fill: c, alpha: 0.14 },
          );
          plot.segment([0, f(0)], [1, f(0)], { color: c, width: 2 });
          plot.segment([1, f(0)], [1, f(1)], { color: c, width: 2 });
          const below = p.m >= 0;
          plot.text(0.5, f(0), '1', { color: c, align: 'center', baseline: below ? 'top' : 'bottom', offset: [0, below ? 5 : -5], weight: '600' });
          plot.text(1, (f(0) + f(1)) / 2, `m = ${fmt.num(p.m, 1)}`, { color: c, baseline: 'middle', offset: [8, 0], weight: '600' });
          plot.point(1, f(1), { color: c, radius: 5 });
        }

        if (p.second) {
          const rel = lineRelation(p.m, p.b, p.m2, p.b2);
          if (rel.kind === 'intersect') {
            plot.point(rel.x, rel.y, { color: ctx.theme.text, radius: 5 });
            plot.text(rel.x, rel.y, 'S', { math: true, size: 16, offset: [8, -8] });
          }
          plot.point(0, p.b2, { color: color.g(), radius: 5 });
          plot.point(1, p.b2 + p.m2, { color: color.g(), radius: 4, hollow: true });
        }

        const x0 = zeroOf(p.m, p.b);
        if (p.zero && typeof x0 === 'number') {
          plot.point(x0, 0, { color: color.zero(), radius: 5 });
          // Beschriftung auf die Seite, auf der die Gerade nicht verläuft
          const right = p.m < 0;
          plot.text(x0, 0, 'N', { color: color.zero(), math: true, size: 16, align: right ? 'left' : 'right', offset: [right ? 8 : -8, -9] });
        }

        plot.point(0, p.b, { color: color.f(), radius: 6 });
        plot.text(0, p.b, `${ctx.t('intercept')} = ${fmt.num(p.b, 1)}`, { color: muted, offset: [-10, -10], align: 'right', size: 13 });
        plot.end();
      }

    /* -------------------------------------------------------------- */
    /* Karten                                                          */
    /* -------------------------------------------------------------- */

    function drawSide(cards: Card[]): void {
      const R = regions();
      drawCards(surface.g, ctx.theme, R.card, cards, R.wide && R.card.w >= 280 ? 14 : 13);
    }

    function exploreCards(): Card[] {
      const hidden = ctx.isHidden('f');
      const eqRows: Row[] = [{ text: hidden ? 'f(x) = ?' : keep(eqText('f', p.m, p.b)), color: color.f(), big: true }];
      if (p.second) eqRows.push({ text: ctx.isHidden('g') ? 'g(x) = ?' : keep(eqText('g', p.m2, p.b2)), color: color.g(), big: true });

      const slope: Row[] = [{ text: hidden ? '?' : tr(p.m > 0 ? 'slopeUp' : p.m < 0 ? 'slopeDown' : 'slopeFlat', { m: fmt.num(Math.abs(p.m), 2) }) }];
      const alpha = slopeAngleDeg(p.m);
      slope.push({ label: ctx.t('lblAngle'), text: ctx.isHidden('angle') ? '?' : keep(`α ${relSign(alpha, 1)} ${fmt.num(alpha, 1)}°`) });

      const axes: Row[] = [{ label: ctx.t('lblY'), text: hidden ? '?' : keep(fmt.point(0, p.b)), color: color.f() }];
      if (p.zero) {
        const x0 = zeroOf(p.m, p.b);
        const secret = ctx.isHidden('zero');
        const value = typeof x0 === 'number' ? `N${fmt.point(x0, 0)}` : ctx.t(x0 === 'all' ? 'zeroAll' : 'zeroNone');
        axes.push({ label: ctx.t('lblX'), text: secret ? '?' : keep(value), color: color.zero() });
        // Rechenweg nur, wenn die Karten neben dem Graphen Platz haben
        if (typeof x0 === 'number' && !secret && !hidden && regions().wide) {
          axes.push({ text: keep(`0 = ${eqText('f', p.m, p.b).slice(7)}`), muted: true });
          axes.push({ text: keep(`x_0 ${relSign(x0, 2)} ${fmt.num(x0)}`), muted: true });
        }
      }

      const cards: Card[] = [
        { title: ctx.t('cardEq'), color: color.f(), rows: eqRows },
        { title: ctx.t('cardSlope'), color: color.triangle(), rows: slope, optional: p.second && !regions().wide },
        { title: ctx.t('cardAxes'), color: color.zero(), rows: axes },
      ];
      if (p.second) {
        const rel = lineRelation(p.m, p.b, p.m2, p.b2);
        const value =
          rel.kind === 'identical'
            ? ctx.t('identical')
            : rel.kind === 'parallel'
              ? ctx.t('parallel')
              : `${ctx.t(rel.perpendicular ? 'perpendicular' : 'intersect')} S${keep(fmt.point(rel.x, rel.y))}`;
        cards.push({ title: ctx.t('cardPos'), color: color.g(), rows: [{ text: ctx.isHidden('relation') ? '?' : value }] });
      }
      return cards;
    }

    /* -------------------------------------------------------------- */
    /* Aufteilung: Karte + Koordinatensystem                           */
    /* -------------------------------------------------------------- */

    const th = () => ctx.theme;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const OFF: Rect = { x: -2000, y: -2000, w: 10, h: 10 };
    /** Graph links, Karten rechts; am Handy Graph oben, Karten darunter. */
    function regions(): { card: Rect; plot: Rect; wide: boolean } {
      const share = p.mode === 'context' ? 0.46 : p.mode === 'points' ? 0.5 : p.mode === 'table' ? 0.55 : p.mode === 'quiz' ? 0.52 : p.second ? 0.46 : 0.5;
      const r = splitLayout(surface.width, surface.height, share);
      return { card: r.col, plot: r.plot, wide: r.wide };
    }
    const mainRegion = (): Rect => (p.mode === 'context' || !active() ? OFF : regions().plot);
    // Sachsituation: eigenes Koordinatensystem mit Einheiten
    const plotC = new Plot(surface, {
      x: [0, 16],
      y: [0, 40],
      equalAspect: false,
      region: () => {
        if (p.mode !== 'context') return OFF;
        return regions().plot;
      },
    });
    layoutReady = true;
    plot.resize();
    const ctxOf = () => CONTEXTS[p.cx as ContextId];
    const snap = (v: number, st: number) => clean(Math.round(v / st) * st);
    const csClamped = () => {
      const c = ctxOf();
      return Math.max(c.x[0], Math.min(c.x[1], snap(p.cs, c.step)));
    };

    // Ziehpunkte der neuen Ansichten
    const pts = () => p.mode === 'points';
    plot.addHandle({ get: () => [p.px1, p.py1], set: (x, y) => ctx.set({ px1: clampTo(snap(x, 0.5), 9), py1: clampTo(snap(y, 0.5), 6) }), enabled: () => editable() && pts(), color: color.f });
    plot.addHandle({ get: () => [p.px2, p.py2], set: (x, y) => ctx.set({ px2: clampTo(snap(x, 0.5), 9), py2: clampTo(snap(y, 0.5), 6) }), enabled: () => editable() && pts(), color: color.triangle });
    plotC.addHandle({
      get: () => [csClamped(), contextValue(ctxOf(), ctxOf().lines[0]!, csClamped())],
      set: (x) => ctx.set({ cs: snap(Math.max(ctxOf().x[0], Math.min(ctxOf().x[1], x)), ctxOf().step) }),
      axis: 'x',
      enabled: () => editable() && p.mode === 'context',
      color: () => ctx.theme.series[3]!,
    });
    function clampTo(v: number, lim: number): number {
      return Math.max(-lim, Math.min(lim, v));
    }

    /** Gleichung als Text, z. B. „f(x) = 0,5x − 2“. */
    function eqText(name: string, m: number, t: number): string {
      const parts: string[] = [];
      if (m !== 0) parts.push(`${m === 1 ? '' : m === -1 ? '−' : fmt.num(m, 2)}x`);
      if (t !== 0 || m === 0) parts.push(parts.length ? `${t < 0 ? '−' : '+'} ${fmt.num(Math.abs(t), 2)}` : fmt.num(t, 2));
      return `${name}(x) = ${parts.join(' ')}`;
    }

    /* -------------------------------------------------------------- */
    /* Text in der Karte                                               */
    /* -------------------------------------------------------------- */

    interface Seg {
      s: string;
      c?: string;
      w?: number;
    }
    function writer(g: CanvasRenderingContext2D, R: Rect) {
      const x = R.x + 18;
      const maxW = R.w - 36;
      const size = Math.max(13, Math.min(17, R.w / 26));
      let y = R.y + 26;
      const font = (w: number, fs: number) => `${w} ${fs}px ${th().font}`;
      return {
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        x,
        maxW,
        size,
        line(segs: Seg[], d = 0): void {
          let fs = size + d;
          const width = (f: number) =>
            segs.reduce((acc, sg) => {
              g.font = font(sg.w ?? 500, f);
              return acc + g.measureText(sg.s).width;
            }, 0);
          while (fs > 10.5 && width(fs) > maxW) fs -= 0.5;
          g.save();
          g.textBaseline = 'middle';
          g.textAlign = 'left';
          let cx = x;
          for (const sg of segs) {
            g.font = font(sg.w ?? 500, fs);
            g.fillStyle = sg.c ?? th().text;
            g.fillText(sg.s, cx, y);
            cx += g.measureText(sg.s).width;
          }
          g.restore();
          y += fs * 1.45;
        },
        para(text: string, c: string, d = 0, w = 500): void {
          const fs = Math.max(11, size + d);
          g.save();
          g.font = font(w, fs);
          g.fillStyle = c;
          g.textBaseline = 'middle';
          g.textAlign = 'left';
          let cur = '';
          const flush = () => {
            g.fillText(cur, x, y);
            y += fs * 1.4;
            cur = '';
          };
          for (const word of text.split(' ')) {
            const next = cur ? `${cur} ${word}` : word;
            if (cur && g.measureText(next).width > maxW) {
              flush();
              cur = word;
            } else cur = next;
          }
          if (cur) flush();
          y += fs * 0.15;
          g.restore();
        },
        gap(h = 6): void {
          y += h;
        },
      };
    }

    /* -------------------------------------------------------------- */
    /* Gerade durch zwei Punkte                                        */
    /* -------------------------------------------------------------- */

    function pointsCards(dx: number, dy: number): Card[] {
      const { px1: x1, py1: y1, px2: x2, py2: y2 } = p;
      const ln = lineThrough(x1, y1, x2, y2);
      const sign = (v: number) => (isRounded(v, 2) ? '≈' : '=');
      const rows: Row[] = [
        { text: `${keep(`P${fmt.point(x1, y1)}`)}   ${keep(`Q${fmt.point(x2, y2)}`)}`, bold: true },
        { text: keep(`Δx = ${fmt.num(x2)} − ${paren(x1)} = ${fmt.num(dx)}`), color: color.zero() },
        { text: keep(`Δy = ${fmt.num(y2)} − ${paren(y1)} = ${fmt.num(dy)}`), color: color.g() },
      ];
      const cards: Card[] = [{ title: ctx.t('ptsT'), color: color.f(), rows }];
      if (dx === 0 && dy === 0) rows.push({ text: ctx.t('ptsSame'), muted: true, gap: 4 });
      else if (!ln) rows.push({ text: tr('ptsVert', { x: fmt.num(x1) }), color: color.g(), gap: 4 });
      else {
        const m = clean(ln.m);
        const t = clean(ln.t);
        const mText = fmt.num(m, 2);
        // „= ≈ 0,14“ zu „≈ 0,14“ zusammenfassen
        const once = (v: string) => v.replace('= ≈ ', '≈ ');
        rows.push({ text: keep(once(tr('ptsM', { dy: fmt.num(dy), dx: fmt.num(dx), m: `${isRounded(m, 2) ? '≈ ' : ''}${mText}` }))), gap: 4 });
        rows.push({ text: keep(once(tr('ptsT2', { y1: fmt.num(y1), m: paren(m), x1: paren(x1), t: `${isRounded(t, 2) ? '≈ ' : ''}${fmt.num(t, 2)}` }))) });
        rows.push({ text: keep(eqText('f', clean(Math.round(m * 100) / 100), clean(Math.round(t * 100) / 100))), color: color.f(), big: true, gap: 4 });
        const check = (name: string, x: number, y: number): Row => {
          // „≈“, sobald mit gerundeten Werten gerechnet wird
          const exact = !isRounded(m, 2) && !isRounded(t, 2);
          const term_ = m === 0 ? fmt.num(t, 2) : `${fmt.num(m, 2)} · ${paren(x)}${t === 0 ? '' : ` ${t < 0 ? '−' : '+'} ${fmt.num(Math.abs(t), 2)}`}`;
          return { label: `${name}:`, text: keep(`${term_} ${exact ? '=' : sign(1 / 3)} ${fmt.num(y)} ✓`) };
        };
        cards.push({ title: ctx.t('cardCheck'), color: color.triangle(), rows: [check('P', x1, y1), check('Q', x2, y2)], optional: true });
      }
      rows.push({ text: ctx.t('ptsHow'), muted: true, gap: 4 });
      return cards;
    }

    function drawPoints(): void {
      const { px1: x1, py1: y1, px2: x2, py2: y2 } = p;
      const dx = clean(x2 - x1);
      const dy = clean(y2 - y1);
      const ln = lineThrough(x1, y1, x2, y2);
      drawSide(pointsCards(dx, dy));

      // Koordinatensystem
      plot.resize();
      plot.begin();
      if (p.grid) plot.grid();
      plot.axes();
      if (ln) plot.line([x1, y1], [x2, y2], { color: color.f(), width: 3 });
      else if (dy !== 0) plot.vline(x1, { color: color.g(), width: 3, dash: [8, 6] });
      if (dx !== 0 || dy !== 0) {
        plot.polygon([[x1, y1], [x2, y1], [x2, y2]], { fill: color.triangle(), alpha: 0.1 });
        plot.segment([x1, y1], [x2, y1], { color: color.zero(), width: 2.5 });
        plot.segment([x2, y1], [x2, y2], { color: color.g(), width: 2.5 });
        if (dx !== 0) plot.text((x1 + x2) / 2, y1, `Δx = ${fmt.num(dx)}`, { color: color.zero(), align: 'center', baseline: dy >= 0 ? 'top' : 'bottom', offset: [0, dy >= 0 ? 6 : -6], weight: 'bold' });
        if (dy !== 0) plot.text(x2, (y1 + y2) / 2, `Δy = ${fmt.num(dy)}`, { color: color.g(), align: dx >= 0 ? 'left' : 'right', baseline: 'middle', offset: [dx >= 0 ? 8 : -8, 0], weight: 'bold' });
      }
      if (ln) {
        plot.point(0, ln.t, { color: color.f(), radius: 4, hollow: true });
      }
      plot.point(x1, y1, { color: color.f(), radius: 6 });
      plot.text(x1, y1, 'P', { color: color.f(), math: true, size: 17, offset: [-10, -10], align: 'right' });
      plot.point(x2, y2, { color: color.triangle(), radius: 6 });
      plot.text(x2, y2, 'Q', { color: color.triangle(), math: true, size: 17, offset: [10, -10] });
      plot.end();
    }
    const paren = (v: number) => (v < 0 ? `(${fmt.num(v, 2)})` : fmt.num(v, 2));

    /* -------------------------------------------------------------- */
    /* Wertetabelle                                                    */
    /* -------------------------------------------------------------- */

    /** Wertetabelle als Zeichnung: senkrecht in der Spalte, waagerecht am Handy. */
    function paintTable(R: Rect, rows: { x: number; y: number }[], horiz: boolean): void {
      const g = surface.g;
      const t = th();
      const fs = 13.5;
      const step = `${p.m >= 0 ? '+' : '−'}${fmt.num(Math.abs(p.m), 2)}`;
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const cell = (value: string, x: number, y: number, c: string, weight = 600) => {
        g.font = `${weight} ${fs}px ${t.font}`;
        g.fillStyle = c;
        g.fillText(value, x, y);
      };
      const nCols = horiz ? rows.length : 2;
      const nRows = horiz ? 2 : rows.length + 1;
      const head = horiz ? 40 : 0;
      const colW = horiz ? Math.min(62, (R.w - head) / rows.length) : Math.min(84, (R.w - 80) / 2);
      const rowH = horiz ? 26 : 23;
      const x0 = horiz ? R.x + (R.w - head - colW * nCols) / 2 + head : R.x + (R.w - colW * 2) / 2;
      const y0 = horiz ? R.y + 16 : R.y + 2;
      const left = x0 - head;
      const width = head + colW * nCols;
      g.fillStyle = withAlpha(color.f(), 0.08);
      g.fillRect(left, y0, width, rowH * nRows);
      g.strokeStyle = withAlpha(t.text, 0.22);
      g.lineWidth = 1;
      g.strokeRect(left, y0, width, rowH * nRows);
      g.beginPath();
      for (let i = 1; i < nRows; i++) {
        g.moveTo(left, y0 + i * rowH);
        g.lineTo(left + width, y0 + i * rowH);
      }
      for (let i = horiz ? 0 : 1; i < nCols; i++) {
        g.moveTo(x0 + i * colW, y0);
        g.lineTo(x0 + i * colW, y0 + nRows * rowH);
      }
      g.stroke();
      if (horiz) {
        cell('x', left + head / 2, y0 + rowH / 2, t.text, 700);
        cell('f(x)', left + head / 2, y0 + rowH * 1.5, color.f(), 700);
      } else {
        cell('x', x0 + colW / 2, y0 + rowH / 2, t.text, 700);
        cell('f(x)', x0 + colW * 1.5, y0 + rowH / 2, color.f(), 700);
      }
      rows.forEach((r, i) => {
        const zero = r.x === 0;
        const c = zero ? color.f() : t.text;
        if (horiz) {
          const cx = x0 + (i + 0.5) * colW;
          cell(fmt.num(r.x), cx, y0 + rowH / 2, t.text);
          cell(fmt.num(r.y, 2), cx, y0 + rowH * 1.5, c, zero ? 800 : 600);
          if (i > 0) {
            cell('+1', x0 + i * colW, y0 - 8, t.muted);
            cell(step, x0 + i * colW, y0 + rowH * 2 + 11, color.triangle(), 700);
          }
        } else {
          const cy = y0 + (i + 1.5) * rowH;
          cell(fmt.num(r.x), x0 + colW / 2, cy, t.text);
          cell(fmt.num(r.y, 2), x0 + colW * 1.5, cy, c, zero ? 800 : 600);
          if (i > 0) {
            cell('+1', x0 - 18, cy - rowH / 2, t.muted);
            cell(step, x0 + colW * 2 + 22, cy - rowH / 2, color.triangle(), 700);
          }
        }
      });
      g.restore();
    }

    function drawTable(): void {
      const t = th();
      const rows = tableRows(p.m, p.b, -2, 6);
      const horiz = !regions().wide;
      drawSide([
        {
          title: `${ctx.t('tabT')}: ${eqText('f', p.m, p.b)}`,
          color: color.f(),
          figure: { height: () => (horiz ? 88 : (rows.length + 1) * 23 + 4), paint: (r) => paintTable(r, rows, horiz) },
        },
        {
          title: ctx.t('tabCard'),
          color: color.triangle(),
          rows: [
            { text: tr('tabStart', { t: fmt.num(p.b, 2) }), color: color.f() },
            { text: ctx.t('tabHow'), muted: true, gap: 4 },
          ],
          optional: true,
        },
      ]);

      plot.resize();
      plot.begin();
      if (p.grid) plot.grid();
      plot.axes();
      plot.line([0, p.b], [1, p.b + p.m], { color: withAlpha(color.f(), 0.55), width: 2.5 });
      for (let i = 1; i < rows.length; i++) {
        const a = rows[i - 1]!;
        const b = rows[i]!;
        plot.segment([a.x, a.y], [b.x, a.y], { color: t.muted, width: 1.6 });
        plot.segment([b.x, a.y], [b.x, b.y], { color: color.triangle(), width: 2.6 });
      }
      for (const r of rows) plot.point(r.x, r.y, { color: color.f(), radius: r.x === 0 ? 6.5 : 5 });
      plot.end();
    }

    /* -------------------------------------------------------------- */
    /* Sachsituationen                                                 */
    /* -------------------------------------------------------------- */

    const CKEY: Record<ContextId, string> = { taxi: 'cTaxi', candle: 'cCandle', tariff: 'cTariff', tank: 'cTank' };
    let shownCtx = '';
    function syncContextAxes(): void {
      if (shownCtx === p.cx) return;
      shownCtx = p.cx;
      const c = ctxOf();
      const k = CKEY[c.id];
      plotC.setAxes({ x: { label: ctx.t(`${k}X`) }, y: { label: ctx.t(`${k}Y`) } });
      const sx = c.x[1] - c.x[0];
      const sy = c.y[1] - c.y[0];
      plotC.setRange([c.x[0] - 0.09 * sx, c.x[1] + 0.03 * sx], [c.y[0] - 0.1 * sy, c.y[1] + 0.05 * sy]);
    }
    function drawContext(g: CanvasRenderingContext2D, R: Rect, wide: boolean): void {
      const t = th();
      const c = ctxOf();
      const k = CKEY[c.id];
      const xs = csClamped();
      const y0 = contextValue(c, c.lines[0]!, xs);
      const val = (v: number) => (c.yDec === 2 ? fmt.fixed(v, 2) : fmt.num(v, c.yDec));
      const narrow = !wide;
      // Rechts: Text oben, das Bild darunter füllt den Rest. Am Handy: Bild neben dem Text.
      const picW = narrow ? Math.min(96, R.w * 0.3) : 0;
      const textR: Rect = { x: R.x, y: R.y, w: narrow ? R.w - picW - 6 : R.w, h: R.h };
      const W2 = writer(g, textR);
      W2.line([{ s: ctx.t(k), c: color.f(), w: 800 }], 1);
      if (!narrow) W2.para(ctx.t(`${k}D`), t.text, -1.5);
      W2.para(ctx.t(`${k}W`), color.f(), -2, 700);
      W2.para(ctx.t(`${k}M`), color.triangle(), -2.5, 600);
      W2.para(ctx.t(`${k}T`), color.f(), -2.5, 600);
      W2.gap(2);
      if (c.id === 'tariff') {
        const a = contextValue(c, c.lines[0]!, xs);
        const b = contextValue(c, c.lines[1]!, xs);
        W2.para(tr('cTariffR', { x: fmt.num(xs, 1), a: fmt.fixed(a, 2), b: fmt.fixed(b, 2) }), color.zero(), -1.5, 700);
        W2.para(ctx.t(Math.abs(a - b) < 0.005 ? 'cTariffE' : a < b ? 'cTariffA' : 'cTariffB'), t.text, -2, 600);
      } else {
        W2.para(tr(`${k}R`, { x: fmt.num(xs, 1), y: val(y0) }), color.zero(), -1.5, 700);
        if (c.id === 'candle') W2.para(tr('cCandleZ', { z: fmt.num(contextReach(c.lines[0]!, 0)!, 1) }), t.muted, -2.5);
      }
      const bottom = R.y + R.h - 12;
      if (narrow) {
        drawPicture(g, { x: R.x + R.w - picW - 12, y: R.y + 14, w: picW, h: Math.min(R.h - 28, 130) }, xs);
        if (c.id === 'taxi') drawTaxi(g, { x: R.x + 14, y: W2.y + 6, w: R.w - 28, h: bottom - (W2.y + 6) }, xs / c.x[1]);
      } else if (c.id === 'taxi') {
        // Taxameter, darunter die Straße mit großem Foto
        const top = W2.y + 4;
        const meterH = 86;
        drawPicture(g, { x: R.x + 14, y: top, w: R.w - 28, h: meterH }, xs);
        drawTaxi(g, { x: R.x + 14, y: top + meterH + 10, w: R.w - 28, h: bottom - (top + meterH + 10) }, xs / c.x[1]);
      } else if (c.id === 'tariff') {
        drawPicture(g, { x: R.x + 14, y: W2.y + 4, w: R.w - 28, h: Math.min(130, bottom - W2.y - 4) }, xs);
      } else {
        const h = Math.min(260, bottom - (W2.y + 4));
        drawPicture(g, { x: R.x + 14, y: bottom - h, w: R.w - 28, h }, xs);
      }

      syncContextAxes();
      plotC.resize();
      plotC.begin();
      plotC.grid();
      plotC.axes();
      c.lines.forEach((l, i) => {
        const col = i === 0 ? color.f() : color.g();
        if (c.id === 'candle') {
          const z = contextReach(l, 0)!;
          plotC.segment([0, l.t], [z, 0], { color: col, width: 3 });
          plotC.segment([z, 0], [c.x[1], 0], { color: col, width: 3, dash: [6, 5] });
          plotC.point(z, 0, { color: color.g(), radius: 5 });
        } else plotC.line([0, l.t], [1, l.t + l.m], { color: col, width: 3 });
        plotC.point(0, l.t, { color: col, radius: 5, hollow: true });
        if (c.lines.length > 1) {
          const xl = c.x[1] * 0.92;
          plotC.text(xl, contextValue(c, l, xl), i === 0 ? 'A' : 'B', { color: col, size: 16, weight: 'bold', offset: [0, i === 0 ? -14 : 16], align: 'center' });
        }
      });
      if (c.lines.length > 1) {
        const rel = lineRelation(c.lines[0]!.m, c.lines[0]!.t, c.lines[1]!.m, c.lines[1]!.t);
        if (rel.kind === 'intersect') {
          plotC.point(rel.x, rel.y, { color: t.text, radius: 5 });
          plotC.text(rel.x, rel.y, 'S', { math: true, size: 16, offset: [-10, -10], align: 'right' });
        }
      }
      // Ablesen
      const ac = color.zero();
      plotC.segment([xs, 0], [xs, y0], { color: withAlpha(ac, 0.7), width: 1.5, dash: [4, 4] });
      plotC.segment([0, y0], [xs, y0], { color: withAlpha(ac, 0.7), width: 1.5, dash: [4, 4] });
      if (c.lines.length > 1) {
        const yb = contextValue(c, c.lines[1]!, xs);
        plotC.segment([0, yb], [xs, yb], { color: withAlpha(color.g(), 0.6), width: 1.5, dash: [4, 4] });
        plotC.point(xs, yb, { color: color.g(), radius: 5 });
      }
      plotC.point(xs, y0, { color: ac, radius: 6 });
      plotC.end();
    }
    let darkCandle: { image: HTMLImageElement; shade: string; canvas: HTMLCanvasElement } | undefined;

    function drawCandlePhoto(g: CanvasRenderingContext2D, r: Rect, image: HTMLImageElement, height: number): void {
      const t = th();
      const shade = withAlpha(t.bg, 0.45);
      if (t.dark && (darkCandle?.image !== image || darkCandle.shade !== shade)) {
        const { g: photo, canvas } = offscreenCanvas(image.naturalWidth, image.naturalHeight, 1);
        photo.drawImage(image, 0, 0);
        photo.globalCompositeOperation = 'source-atop';
        photo.fillStyle = shade;
        photo.fillRect(0, 0, canvas.width, canvas.height);
        darkCandle = { image, shade, canvas };
      }
      const sprite = t.dark ? darkCandle!.canvas : image;
      // Teller und Flamme behalten ihren Maßstab. Nur das Wachs zwischen
      // Oberkante (y = 145) und Teller (y = 550) wird nach und nach gekürzt.
      const scale = Math.min((r.w - 10) / 384, (r.h - 18) / 603);
      const width = 384 * scale;
      const x = r.x + (r.w - width) / 2;
      const base = r.y + r.h - 9 - 72 * scale;
      const wax = Math.round(405 * Math.min(20, Math.max(0, height)) / 20);
      g.drawImage(sprite, 0, 550 - wax, 384, wax + 72, x, base - wax * scale, width, (wax + 72) * scale);
      if (wax > 0) g.drawImage(sprite, 0, 19, 384, 126, x, base - (wax + 126) * scale, width, 126 * scale);
    }

    const darkPhotos = new Map<string, { base: HTMLCanvasElement; shade: string; canvas: HTMLCanvasElement }>();
    /** Freigestelltes Foto in w × h, im Dunkelmodus mit Schleier nur auf den Bildpunkten. */
    function photoSprite(key: string, img: HTMLImageElement, w: number, h: number, crop?: Rect): HTMLCanvasElement {
      const base = scaledSprite(img, w, h, surface.dpr, { crop });
      const t = th();
      if (!t.dark) return base;
      const shade = withAlpha(t.bg, 0.45);
      const hit = darkPhotos.get(key);
      if (hit && hit.base === base && hit.shade === shade) return hit.canvas;
      const { canvas, g } = offscreenCanvas(w, h, surface.dpr);
      g.drawImage(base, 0, 0, w, h);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = shade;
      g.fillRect(0, 0, w, h);
      darkPhotos.set(key, { base, shade, canvas });
      return canvas;
    }

    /**
     * Taxi-Foto unten in der Textkarte. Es fährt mit der eingestellten Strecke
     * (0 … Ende der x-Achse) von links nach rechts. Ohne Foto bleibt die Fläche leer.
     */
    function drawTaxi(g: CanvasRenderingContext2D, area: Rect, share: number): void {
      const img = ctx.images.get('taxi');
      if (!img || area.h < 30) return;
      const crop: Rect = { x: 32, y: 52, w: 702, h: 278 };
      const w = Math.round(Math.min(area.w * 0.82, (area.h - 6) * (crop.w / crop.h), 290));
      const h = Math.round((w * crop.h) / crop.w);
      if (w < 70) return;
      const t = th();
      // Straße unter dem Wagen; mittig, wenn die Fläche viel höher als das Foto ist
      const ground = area.h > h + 30 ? area.y + (area.h + h) / 2 : area.y + area.h - 4;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.18);
      g.lineWidth = 2;
      g.setLineDash([10, 8]);
      g.beginPath();
      g.moveTo(area.x, ground);
      g.lineTo(area.x + area.w, ground);
      g.stroke();
      g.setLineDash([]);
      const x = area.x + Math.max(0, Math.min(1, share)) * (area.w - w);
      g.drawImage(photoSprite('taxi', img, w, h, crop), Math.round(x), Math.round(ground - h - 1), w, h);
      g.restore();
    }

    /** Kleines Bild zur Situation: Kerze, Tank, Taxameter bzw. zwei Rechnungen. */
    function drawPicture(g: CanvasRenderingContext2D, r: Rect, xs: number): void {
      const t = th();
      const c = ctxOf();
      const v = contextValue(c, c.lines[0]!, xs);
      g.save();
      g.fillStyle = t.dark ? '#0f141c' : '#f4f6fa';
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.fill();
      const cx = r.x + r.w / 2;
      const base = r.y + r.h - 14;
      if (c.id === 'candle') {
        const candle = ctx.images.get('candle');
        if (candle) {
          drawCandlePhoto(g, r, candle, v);
          g.restore();
          return;
        }
        const full = r.h - 50;
        const h = (full * v) / 20;
        const w = Math.min(34, r.w * 0.32);
        // Teller
        g.fillStyle = withAlpha(t.text, 0.25);
        g.fillRect(cx - w, base, 2 * w, 5);
        if (h > 0.5) {
          const grad = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
          grad.addColorStop(0, '#e9dcc0');
          grad.addColorStop(0.5, '#fbf4e4');
          grad.addColorStop(1, '#ddcfae');
          g.fillStyle = grad;
          g.fillRect(cx - w / 2, base - h, w, h);
          // Docht und Flamme
          g.strokeStyle = '#3a3027';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(cx, base - h);
          g.lineTo(cx, base - h - 7);
          g.stroke();
          const fy = base - h - 16;
          const fg = g.createRadialGradient(cx, fy + 4, 1, cx, fy, 14);
          fg.addColorStop(0, '#fff6c8');
          fg.addColorStop(0.5, '#ffb43c');
          fg.addColorStop(1, 'rgba(255,120,30,0)');
          g.fillStyle = fg;
          g.beginPath();
          g.ellipse(cx, fy, 7, 13, 0, 0, Math.PI * 2);
          g.fill();
        }
        // Skala der Anfangshöhe
        g.strokeStyle = withAlpha(t.text, 0.35);
        g.setLineDash([3, 3]);
        g.beginPath();
        g.moveTo(cx - w, base - full);
        g.lineTo(cx + w, base - full);
        g.stroke();
      } else if (c.id === 'tank') {
        const tw = Math.min(70, r.w * 0.66);
        const th2 = r.h - 40;
        const fill = (th2 * v) / 200;
        const x0 = cx - tw / 2;
        g.fillStyle = withAlpha(t.series[5]!, 0.55);
        g.fillRect(x0, base - fill, tw, fill);
        g.strokeStyle = t.text;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x0, base - th2);
        g.lineTo(x0, base);
        g.lineTo(x0 + tw, base);
        g.lineTo(x0 + tw, base - th2);
        g.stroke();
        // Zulauf
        g.strokeStyle = withAlpha(t.series[5]!, 0.8);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x0 + tw * 0.7, base - th2 - 8);
        g.lineTo(x0 + tw * 0.7, base - fill);
        g.stroke();
        g.fillStyle = t.text;
        g.font = `700 13px ${t.font}`;
        g.textAlign = 'center';
        g.fillText(`${fmt.num(v, 0)} l`, cx, base - th2 / 2);
      } else {
        // Anzeige wie ein Taxameter / zwei Rechnungen
        const lines = c.lines.map((l) => contextValue(c, l, xs));
        const boxH = 34;
        lines.forEach((val, i) => {
          const by = r.y + 18 + i * (boxH + 12);
          g.fillStyle = '#10161f';
          roundRect(g, r.x + 8, by, r.w - 16, boxH, 6);
          g.fill();
          g.fillStyle = i === 0 ? '#7cf2a8' : '#ffb3cf';
          const label = lines.length > 1 ? 22 : 0;
          let fs = 16;
          const txt = `${fmt.fixed(val, 2)} €`;
          do {
            g.font = `700 ${fs}px ui-monospace, monospace`;
            fs -= 1;
          } while (fs > 9 && g.measureText(txt).width > r.w - 32 - label);
          g.textAlign = 'right';
          g.textBaseline = 'middle';
          g.fillText(txt, r.x + r.w - 16, by + boxH / 2);
          if (lines.length > 1) {
            g.textAlign = 'left';
            g.fillText(i === 0 ? 'A' : 'B', r.x + 14, by + boxH / 2);
          }
        });
        g.fillStyle = t.muted;
        g.font = `600 13px ${t.font}`;
        g.textAlign = 'center';
        g.textBaseline = 'alphabetic';
        g.fillText(`${fmt.num(xs, 1)} ${c.id === 'taxi' ? 'km' : 'min'}`, cx, base);
      }
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Übung „Gerade treffen“                                          */
    /* -------------------------------------------------------------- */

    let target = targetLine(p.qn);
    let verdict: boolean | null = null;
    let score = { right: 0, all: 0 };
    const history: boolean[] = [];
    function check(): void {
      if (verdict !== null) return;
      verdict = hits(p.m, p.b, target);
      score = { right: score.right + (verdict ? 1 : 0), all: score.all + 1 };
      history.push(verdict);
      ctx.announce(verdict ? ctx.t('quizOk') : tr('quizNo', { eq: eqText('f', target.m, target.t) }));
      ctx.requestRender();
    }
    /** Punktereihe der letzten Versuche. */
    function paintDots(R: Rect): void {
      const g = surface.g;
      const t = th();
      const n = 10;
      const d = Math.min(20, (R.w - 9 * 4) / n);
      const last = history.slice(-n);
      for (let i = 0; i < n; i++) {
        const x = R.x + d / 2 + i * (d + 4);
        const y = R.y + d / 2 + 2;
        g.beginPath();
        g.arc(x, y, d / 2 - 1, 0, Math.PI * 2);
        const ok = last[i];
        if (ok === undefined) {
          g.strokeStyle = withAlpha(t.text, 0.25);
          g.lineWidth = 1.5;
          g.stroke();
          continue;
        }
        g.fillStyle = ok ? color.triangle() : color.g();
        g.fill();
        g.strokeStyle = t.bg;
        g.lineWidth = 2;
        g.lineCap = 'round';
        g.beginPath();
        const k = d * 0.18;
        if (ok) {
          g.moveTo(x - k, y);
          g.lineTo(x - k * 0.2, y + k * 0.8);
          g.lineTo(x + k * 1.1, y - k * 0.8);
        } else {
          g.moveTo(x - k, y - k);
          g.lineTo(x + k, y + k);
          g.moveTo(x + k, y - k);
          g.lineTo(x - k, y + k);
        }
        g.stroke();
      }
    }

    function quizCards(): Card[] {
      const read = p.qt === 'read';
      const task: Row[] = [{ text: ctx.t(read ? 'quizRead' : 'quizDraw'), bold: true, big: read }];
      if (!read) task.push({ text: keep(eqText('f', target.m, target.t)), color: color.f(), big: true, gap: 2 });
      if (verdict !== null) {
        task.push({ text: verdict ? ctx.t('quizOk') : tr('quizNo', { eq: keep(eqText('f', target.m, target.t)) }), color: verdict ? color.triangle() : color.g(), bold: true, big: verdict, gap: 6 });
        task.push({ text: tr('quizYours', { eq: keep(eqText('f', p.m, p.b)) }), muted: true });
      }
      return [
        { title: tr('cardTask', { n: p.qn }), color: color.f(), rows: task },
        {
          title: ctx.t('cardSteps'),
          color: color.triangle(),
          rows: [{ text: ctx.t(read ? 'stepRead1' : 'stepDraw1') }, { text: ctx.t(read ? 'stepRead2' : 'stepDraw2'), gap: 4 }],
          optional: true,
        },
        {
          title: ctx.t('cardScore'),
          color: color.zero(),
          rows: [{ text: score.all ? tr('quizScore', { k: score.right, n: score.all }) : ctx.t('scoreNone'), muted: true }],
          figure: { height: () => 24, paint: paintDots },
        },
      ];
    }

    function drawQuiz(): void {
      const t = th();
      const read = p.qt === 'read';
      drawSide(quizCards());

      plot.resize();
      plot.begin();
      if (p.grid) plot.grid();
      plot.axes();
      const showTarget = read || verdict !== null;
      if (showTarget) {
        plot.line([0, target.t], [1, target.t + target.m], { color: withAlpha(t.text, 0.6), width: 4, dash: [10, 8] });
      }
      plot.line([0, p.b], [1, p.b + p.m], { color: color.f(), width: 3 });
      if (p.triangle) {
        const c = color.triangle();
        plot.segment([0, p.b], [1, p.b], { color: c, width: 2 });
        plot.segment([1, p.b], [1, p.b + p.m], { color: c, width: 2 });
      }
      plot.point(0, p.b, { color: color.f(), radius: 6 });
      plot.point(1, p.b + p.m, { color: color.triangle(), radius: 5 });
      plot.end();
    }

    /* -------------------------------------------------------------- */
    /* Anzeigen                                                         */
    /* -------------------------------------------------------------- */

    /** Passender Ausschnitt je Ansicht (auf dem Handy sonst zu klein). */
    let fitKey = '';
    function fitView(): void {
      if (!active()) return;
      plot.resize();
      fitKey = `${surface.width}x${surface.height}|${p.mode}`;
      if (p.mode === 'context') return;
      if (p.mode === 'explore') return plot.setRange([-10, 10], [-7, 7]);
      // gewünschter Bereich; bei gleichen Einheiten bestimmt die knappere Richtung den Maßstab
      // Wertetabelle: alle Punkte der Tabelle ins Bild nehmen
      const tableY = p.mode === 'table' ? Math.max(4.5, ...tableRows(p.m, p.b, -2, 6).map((r) => Math.abs(r.y) + 0.6)) : 0;
      const [xr, yr] = p.mode === 'points' ? [9.5, 6.8] : p.mode === 'table' ? [4.5, tableY] : [6.5, 5.5];
      const reg = mainRegion();
      const k = Math.min(reg.w / (2 * xr), reg.h / (2 * yr));
      const hx = reg.w / (2 * k);
      const hy = reg.h / (2 * k);
      plot.setRange([-hx, hx], [-hy, hy]);
    }

    function readouts(): void {
      if (!active()) return;
      if (p.mode === 'explore') return exploreReadouts();
      for (const k of ['course', 'angle', 'zero', 'g', 'relation']) ctx.readout(k, null);
      if (p.mode === 'table') ctx.readout('f', { html: lineTerm('f', p.m, p.b) });
      else if (p.mode === 'points') {
        const ln = lineThrough(p.px1, p.py1, p.px2, p.py2);
        ctx.readout('f', ln ? { html: lineTerm('f', clean(Math.round(ln.m * 100) / 100), clean(Math.round(ln.t * 100) / 100)) } : null);
      } else ctx.readout('f', null);
    }

    return {
      /** Zoom-Knöpfe gehören nur zu den Ansichten mit eigenem Koordinatensystem. */
      showControls(): void {
        plot.setControlsVisible(active() && p.mode !== 'context');
        plotC.setControlsVisible(p.mode === 'context');
      },

      update(changed: ReadonlySet<string>, source: string): void {
        if (changed.has('qn') || source === 'init' || source === 'replace') {
          target = targetLine(p.qn);
          verdict = null;
        }
        if (changed.has('qt') || changed.has('mode')) verdict = null;
        if (changed.has('mode') || source === 'init' || source === 'replace') fitView();
        if (changed.has('cx') && source === 'input') ctx.set({ cs: CONTEXTS[p.cx as ContextId].x0 });
        readouts();
      },

      action(id: string): void {
        if (id === 'qcheck') check();
        if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, m: 1, b: 0 });
        }
      },

      render() {
        const g = surface.begin();
        if (fitKey !== `${surface.width}x${surface.height}|${p.mode}`) fitView();
        if (p.mode === 'explore') {
          plot.resize();
          drawExplore();
          drawSide(exploreCards());
        } else if (p.mode === 'context') {
          const R = regions();
          drawCard(g, R.card, th());
          drawContext(g, R.card, R.wide);
        } else if (p.mode === 'points') drawPoints();
        else if (p.mode === 'table') drawTable();
        else drawQuiz();
      },

      resetView: () => {
        fitView();
        shownCtx = '';
      },
    };
}
