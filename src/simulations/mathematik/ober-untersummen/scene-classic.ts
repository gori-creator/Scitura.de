/** Die drei ursprünglichen Ansichten: Rechtecksummen, Zufluss und Wassermenge, Summe berechnen. */
import { ease, Plot, roundRect, seededRandom, softShadow, Tween, withAlpha, type Rect, type SimContext, type Surface } from '../../../sim-core';
import {
  checkSum,
  exactIntegral,
  FUNCTIONS,
  PROFILES,
  strips,
  sumOf,
  sumTask,
  volume,
  type FunctionId,
  type ProfileId,
  type Strip,
  type SumKind,
  type SumTask,
} from './model';
import { drawChart, drawTextCard, drawTiles, type Line, type Series, type Tile } from './cards';
import { drawTankScene } from './tank';
import { measureRich, rich } from '../../../sim-core/math';

const VIEW: Record<FunctionId, { x: [number, number]; y: [number, number] }> = {
  x2: { x: [-0.6, 3.2], y: [-0.8, 9.5] },
  sqrt: { x: [-0.5, 9.5], y: [-0.6, 3.6] },
  sin: { x: [-0.6, 6.9], y: [-1.5, 1.5] },
  cubic: { x: [-3.4, 3.4], y: [-4.2, 4.2] },
  exp: { x: [-3.2, 3.6], y: [-0.5, 6.5] },
};
const START: Record<FunctionId, [number, number]> = { x2: [0, 2], sqrt: [0, 9], sin: [0, 6.3], cubic: [-2, 3], exp: [-2, 3] };

export const CLASSIC: readonly string[] = ['sum', 'fill', 'quiz'];

export interface ClassicParams {
  mode: string;
  fn: string;
  prof: string;
  t: number;
  a: number;
  b: number;
  n: number;
  kind: string;
  area: boolean;
  grid: boolean;
  q: number;
  ans: string;
}

export function createClassic(ctx: SimContext<ClassicParams>, surface: Surface) {
    const p = ctx.params;
    const active = () => CLASSIC.includes(p.mode);
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    /** Höhe der Aufgabenkarte über dem Graphen (nur beim Üben). */
    const stripH = () => (p.mode === 'quiz' ? (surface.width < 520 ? 150 : 104) : 0);
    /** Aufteilung: Graph links (am Handy oben), daneben Karten bzw. Becken. */
    function layout(w: number, h: number): { wide: boolean; plot: Rect; col: Rect } {
      if (p.mode === 'quiz') {
        const s = stripH();
        return { wide: true, plot: { x: 0, y: s, w, h: h - s }, col: { x: 0, y: 0, w: 0, h: 0 } };
      }
      if (w >= 640) {
        const colW = Math.round(Math.min(340, Math.max(250, w * 0.34)));
        return { wide: true, plot: { x: 0, y: 0, w: w - colW - 6, h }, col: { x: w - colW, y: 6, w: colW - 6, h: h - 12 } };
      }
      const ph = Math.round(h * (p.mode === 'fill' ? 0.52 : 0.55));
      return { wide: false, plot: { x: 0, y: 0, w, h: ph }, col: { x: 4, y: ph + 6, w: w - 8, h: h - ph - 10 } };
    }
    const plot = new Plot(surface, {
      x: VIEW.x2.x,
      y: VIEW.x2.y,
      equalAspect: false,
      region: (w, h) => (active() ? layout(w, h).plot : { x: -20, y: -20, w: 1, h: 1 }),
    });
    const profile = () => PROFILES[(p.prof as ProfileId) in PROFILES ? (p.prof as ProfileId) : 'const'];
    const FILL_Y: Record<ProfileId, [number, number]> = { const: [-0.9, 4.6], linear: [-0.9, 6.9], wave: [-0.9, 5.9], outflow: [-6.9, 4.9] };
    let task: SumTask = sumTask(1, seededRandom(1));
    let taskState: { ok: boolean; got: number | null } | null = null;
    const pop = new Tween(450, ease.outBack);
    // Abspielen: Zeit läuft von 0 (bzw. der aktuellen Zeit) bis 10 Minuten
    const run = new Tween(6000, ease.linear);
    let runFrom = 0;
    const timeNow = () => (run.running ? runFrom + (10 - runFrom) * run.value : p.t);
    let wasRunning = false;
    const def = () => FUNCTIONS[p.fn as FunctionId];
    const clampToDomain = (x: number) => Math.min(def().domain[1], Math.max(def().domain[0], x));
    // Grenzen auf den Definitionsbereich begrenzen (z. B. √x nur für x ≥ 0, auch bei geteilten Links)
    const ga = () => clampToDomain(p.a);
    const gb = () => clampToDomain(p.b);
    const lo = () => Math.min(ga(), gb());
    const hi = () => Math.max(ga(), gb());
    const crit = () => def().critical;

    // Übergang beim Ändern von n: neue Streifen wachsen aus den alten heraus
    const split = new Tween(700, ease.outCubic);
    let previous: Strip[] = [];
    let previousKind = '';

    function kinds(): SumKind[] {
      return p.kind === 'both' ? ['upper', 'lower'] : [p.kind as SumKind];
    }

    function heightBefore(list: Strip[], x: number, fallback: number): number {
      const s = list.find((q) => x >= q.x0 - 1e-12 && x <= q.x1 + 1e-12);
      return s ? (s.h0 + s.h1) / 2 : fallback;
    }

    function updateReadouts(): void {
      const f = def().f;
      const a = lo();
      const b = hi();
      const values = kinds().map((k) => [k, sumOf(strips(f, a, b, p.n, k, crit()))] as const);
      if (p.kind === 'both') {
        const up = values[0]![1];
        const low = values[1]![1];
        ctx.readout('sum', { html: `<var>U</var><sub>${p.n}</sub> ≈ ${fmt.num(low, 4)}; <var>O</var><sub>${p.n}</sub> ≈ ${fmt.num(up, 4)}; ${ctx.t('diff')} <var>O</var><sub>${p.n}</sub> − <var>U</var><sub>${p.n}</sub> ≈ ${fmt.num(up - low, 4)}` });
      } else {
        ctx.readout('sum', ctx.t('sumText').replace('{name}', ctx.t(p.kind)).replace('{n}', String(p.n)).replace('{v}', fmt.num(values[0]![1], 4)));
      }
      const exact = exactIntegral(def(), a, b);
      const integral = (x0: number, x1: number) => `∫<sub>${fmt.num(x0, 2)}</sub><sup>${fmt.num(x1, 2)}</sup> <var>f</var>(<var>x</var>) d<var>x</var>`;
      // a > b: Integral mit Vorzeichen (Grenzen vertauschen ändert das Vorzeichen)
      const swapped = ga() > gb();
      ctx.readout('exact', {
        html: swapped
          ? `${integral(ga(), gb())} = −${integral(a, b)} ≈ <strong>${fmt.num(-exact, 4)}</strong>`
          : `${integral(a, b)} ≈ <strong>${fmt.num(exact, 4)}</strong>`,
      });
      const kind = p.kind === 'both' ? (['lower', 'upper'] as SumKind[]) : [p.kind as SumKind];
      const rows = [4, 8, 16, 32, 64, 128]
        .map((n) => `<tr${n === p.n ? ' class="is-current"' : ''}><td>${n}</td>${kind.map((k) => `<td>${fmt.num(sumOf(strips(f, a, b, n, k, crit())), 4)}</td>`).join('')}</tr>`)
        .join('');
      const head = kind.map((k) => `<th>${ctx.t(k)}</th>`).join('');
      ctx.readout('table', { html: `<table class="mini-table"><tr><th><var>n</var></th>${head}</tr>${rows}</table>` });
    }

    // Grenzen auf der x-Achse ziehen
    const editable = () => !ctx.locked && p.mode === 'sum';
    plot.addHandle({ get: () => [ga(), 0], set: (x) => ctx.set({ a: clampToDomain(x) }), axis: 'x', enabled: editable, color: () => ctx.theme.series[4]! });
    plot.addHandle({ get: () => [gb(), 0], set: (x) => ctx.set({ b: clampToDomain(x) }), axis: 'x', enabled: editable, color: () => ctx.theme.series[4]! });
    plot.addHandle({
      get: () => [timeNow(), 0],
      set: (x) => ctx.set({ t: Math.round(Math.min(10, Math.max(0, x)) * 10) / 10 }),
      axis: 'x',
      enabled: () => !ctx.locked && p.mode === 'fill' && !run.running,
      color: () => ctx.theme.series[3]!,
    });

    function setView(): void {
      plot.setControlsVisible(p.mode === 'sum');
      if (!active()) return;
      if (p.mode === 'fill') {
        plot.setAxes({ x: { label: ctx.t('timeAxis') }, y: { label: ctx.t('rateAxis') } });
        plot.setRange([-0.9, 10.9], FILL_Y[(p.prof as ProfileId) in FILL_Y ? (p.prof as ProfileId) : 'const']);
      } else if (p.mode === 'quiz') {
        plot.setAxes({ x: {}, y: {} });
        const top = FUNCTIONS[task.fn].f(task.b);
        plot.setRange([task.a - 0.5, task.b + 0.5], [-0.2 * top - 0.5, top * 1.14 + 0.2]);
      } else {
        plot.setAxes({ x: {}, y: {} });
        const v = VIEW[p.fn as FunctionId];
        plot.setRange(v.x, v.y);
      }
    }

    /* ───────────── Zufluss und Wassermenge ───────────── */

    function updateFillReadouts(): void {
      const pr = profile();
      const t = timeNow();
      const v = volume(pr, t);
      // Linkssumme der gezeichneten Rechtecke auf [0; 10], abgeschnitten bei t
      const est = pr.v0 + strips(pr.rate, 0, 10, p.n, 'left').reduce((sum, st) => sum + st.h0 * Math.max(0, Math.min(st.x1, t) - st.x0), 0);
      ctx.readout('water', tr('waterText', { t: fmt.num(t, 1), v0: fmt.num(pr.v0, 0), v: fmt.num(v, 2) }));
      ctx.readout('sum', t > 0 ? tr('estimate', { n: p.n, v: fmt.num(est, 2) }) : null);
      ctx.readout('exact', tr('rateNow', { t: fmt.num(t, 1), r: fmt.num(pr.rate(t), 2) }));
      ctx.readout('table', null);
    }

    function drawFill(): void {
      const theme = ctx.theme;
      const pr = profile();
      const t = timeNow();
      if (p.grid) plot.grid();
      plot.axes();
      // Rechtecke der Linkssumme auf [0; 10] (blass), bis t kräftig
      const list = strips(pr.rate, 0, 10, p.n, 'left');
      const bar = (x0: number, x1: number, h: number, alpha: number, width: number, color: string) =>
        plot.polygon(
          [
            [x0, 0],
            [x0, h],
            [x1, h],
            [x1, 0],
          ],
          { fill: color, alpha, stroke: color, width },
        );
      for (const st of list) {
        const color = st.h0 >= 0 ? theme.series[0]! : theme.series[1]!;
        bar(st.x0, st.x1, st.h0, 0.05, 0.8, color);
        if (st.x0 < t) bar(st.x0, Math.min(st.x1, t), st.h0, 0.18, 1.2, color);
      }
      // exakte Fläche bis t
      if (t > 0) {
        plot.fillBetween(pr.rate, () => 0, 0, t, { fill: theme.series[5], alpha: 0.3 });
      }
      plot.fn(pr.rate, { color: theme.text, width: 3, from: 0, to: 10 });
      plot.vline(t, { color: theme.series[3], width: 1.5, dash: [5, 4] });
      plot.point(t, pr.rate(t), { color: theme.series[3], radius: 5 });
      plot.text(t, 0, 't', { color: theme.series[3], math: true, size: 16, weight: 'bold', offset: [0, 22] });
      const r = plot.rect;
      const label = `r(t) = ${ctx.lang === 'de' ? pr.term : pr.term.replace(/,/g, '.')}`;
      const g = surface.g;
      g.font = `700 15px ${theme.font}`;
      const lw = g.measureText(label).width;
      g.fillStyle = withAlpha(theme.bg, 0.9);
      roundRect(g, r.x + r.w - lw - 26, r.y + 8, lw + 18, 28, 8);
      g.fill();
      plot.textPx(r.x + r.w - 17, r.y + 22, label, { color: theme.text, size: 15, weight: 'bold', align: 'right', halo: false });
      if (p.prof === 'outflow') {
        plot.text(1.6, 1.2, ctx.t('inflow'), { color: theme.series[0], size: 13, weight: 'bold', align: 'center', halo: true });
        plot.text(8, -1.6, ctx.t('outflowLabel'), { color: theme.series[1], size: 13, weight: 'bold', align: 'center', halo: true });
      }
    }

    function drawFillCards(): void {
      const theme = ctx.theme;
      const pr = profile();
      const t = timeNow();
      const v = volume(pr, t);
      const { wide, col } = layout(surface.width, surface.height);
      const g = surface.g;
      const sceneW = wide ? col.w : Math.round(col.w * 0.44);
      const sceneH = wide ? Math.round(col.h * 0.64) : col.h;
      const rate = pr.rate(t);
      const showRate = !ctx.isHidden('exact');
      drawTankScene(g, theme, { x: col.x, y: col.y, w: sceneW, h: sceneH }, ctx.images.get('tank'), {
        title: ctx.t('tank'),
        volume: tr('liters', { v: fmt.num(v, 1) }),
        value: v,
        rate,
        rateText: `${ctx.t(rate > 0 ? 'inflow' : 'outflowLabel')}${showRate ? ` ${fmt.num(Math.abs(rate), 2)} l/min` : ''}`,
        water: theme.series[5]!,
        inColor: theme.series[0]!,
        outColor: theme.series[1]!,
      });
      const est = pr.v0 + strips(pr.rate, 0, 10, p.n, 'left').reduce((sum, st) => sum + st.h0 * Math.max(0, Math.min(st.x1, t) - st.x0), 0);
      const lines: Line[] = [
        { text: `V(t) = ${fmt.num(pr.v0, 0)} + ∫ r(t) dt`, muted: true },
        { text: `V(${fmt.num(t, 1)}) ≈ ${fmt.num(v, 2)} l`, big: true },
      ];
      if (t > 0 && !ctx.isHidden('sum')) lines.push({ text: tr('estimate', { n: p.n, v: fmt.num(est, 2) }), color: theme.series[0] });
      if (showRate) lines.push({ text: tr('rateNow', { t: fmt.num(t, 1), r: fmt.num(rate, 2) }), muted: true });
      const card: Rect = wide ? { x: col.x, y: col.y + sceneH + 8, w: col.w, h: col.h - sceneH - 8 } : { x: col.x + sceneW + 8, y: col.y, w: col.w - sceneW - 8, h: col.h };
      drawTextCard(g, theme, card, ctx.t('water'), theme.series[5]!, lines);
    }

    /* ───────────── Summen: Karten ───────────── */

    function drawSumCards(): void {
      const theme = ctx.theme;
      const g = surface.g;
      const { col } = layout(surface.width, surface.height);
      const f = def().f;
      const a = lo();
      const b = hi();
      const sumHidden = ctx.isHidden('sum');
      const exactHidden = ctx.isHidden('exact');
      const colors = { lower: theme.series[0]!, upper: theme.series[3]!, one: theme.series[0]!, exact: theme.series[2]! };
      const value = (k: SumKind, n: number) => sumOf(strips(f, a, b, n, k, crit()));
      const short = (k: string) => (k === 'lower' ? 'U' : k === 'upper' ? 'O' : '');
      const name = (k: string) => (short(k) ? `${ctx.t(k)} ${short(k)}_{${p.n}}` : ctx.t(k));
      const exact = exactIntegral(def(), a, b);
      const exactTile: Tile = { label: tr('exactTile', {}), value: exactHidden ? null : fmt.num(exact, 4), color: colors.exact };
      // Tiefgestelltes n als kleine Schreibweise ohne „_“
      const sub = (s: string) => s.replace(/_\{(\d+)\}/g, (_, d: string) => d.replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[+c]!));
      let tiles: Tile[];
      let kindList: SumKind[];
      if (p.kind === 'both') {
        kindList = ['lower', 'upper'];
        const low = value('lower', p.n);
        const up = value('upper', p.n);
        tiles = [
          { label: sub(name('lower')), value: sumHidden ? null : fmt.num(low, 4), color: colors.lower, swatch: 0.45 },
          { label: sub(name('upper')), value: sumHidden ? null : fmt.num(up, 4), color: colors.lower, swatch: 0.12 },
          { label: sub(`${ctx.t('gap')} O_{${p.n}} − U_{${p.n}}`), value: sumHidden ? null : fmt.num(up - low, 4), color: colors.upper },
          exactTile,
        ];
      } else {
        kindList = [p.kind as SumKind];
        tiles = [{ label: sub(name(p.kind)), value: sumHidden ? null : fmt.num(value(kindList[0]!, p.n), 4), color: colors.one, swatch: 0.32 }, exactTile];
      }
      const bottom = drawTiles(g, theme, col, tiles, ctx.t('hidden'));
      const h = col.y + col.h - bottom - 8;
      if (h < 92) return;
      const ns = [...new Set([1, 2, 4, 8, 16, 32, 64, 128, p.n])].sort((x, y) => x - y);
      const series: Series[] = kindList.map((k) => ({
        label: sub(short(k) ? `${short(k)}_{n}` : ctx.t(k)).replace('_{n}', 'ₙ'),
        color: kindList.length === 2 ? colors[k as 'lower' | 'upper'] : colors.one,
        values: ns.map((n) => value(k, n)),
      }));
      drawChart(g, theme, { x: col.x, y: bottom + 8, w: col.w, h }, {
        title: ctx.t('course'),
        ns,
        current: p.n,
        series,
        exact: exactHidden ? null : { label: '∫', value: exact },
        note: ctx.t(p.kind === 'both' ? 'noteBoth' : 'noteOne'),
        veiled: sumHidden || ctx.isHidden('table') ? ctx.t('courseHidden') : null,
        fmt: (v) => fmt.num(v, 2),
      });
    }

    /* ───────────── Üben ───────────── */

    const fnText = (fn: SumTask['fn']) => (fn === 'x2' ? 'x²' : '√x');

    function taskText(): string {
      return `${tr('qText', { q: p.q, kind: ctx.t(`kind_${task.kind}`), f: fnText(task.fn), a: fmt.num(task.a), b: fmt.num(task.b), n: task.n })} ${ctx.t('qRound')}`;
    }

    function calcText(): string {
      const hs = task.heights.map((h) => fmt.num(h, 2)).join(' + ');
      return `${fmt.num(task.width, 2)} · (${hs}) ${fmt.approx(task.answer, 2)}`;
    }

    function feedback(): { text: string; color: string } | null {
      if (!taskState) return null;
      if (taskState.got === null) return { text: ctx.t('wait'), color: ctx.theme.muted };
      if (taskState.ok) return { text: tr('okMsg', { calc: calcText() }), color: ctx.theme.series[2]! };
      return { text: tr('noMsg', { hint: `${ctx.t(`hint_${task.kind}`)} ${tr('hintSum', { w: fmt.num(task.width, 2) })}` }), color: ctx.theme.series[1]! };
    }

    function wrapText(textValue: string, maxW: number, font: string): string[] {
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

    function drawTaskCard(): void {
      const g = surface.g;
      const theme = ctx.theme;
      const r: Rect = { x: 8, y: 8, w: surface.width - 16, h: stripH() - 14 };
      g.save();
      softShadow(g, theme.dark, 10, 2);
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.fillStyle = theme.bg;
      g.fill();
      g.restore();
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.strokeStyle = theme.grid;
      g.lineWidth = 1;
      g.stroke();
      const fb = feedback();
      const fbLines = (sz: number) => (fb ? wrapText(fb.text, r.w - 24, `600 ${sz}px ${theme.font}`) : []);
      const rows = (sz: number) => Math.floor((r.h - 16) / (sz * 1.3));
      let size = 15;
      let lines = wrapText(taskText(), r.w - 24, `normal ${size}px ${theme.font}`);
      while (lines.length + fbLines(size).length > rows(size) && size > 11) {
        size--;
        lines = wrapText(taskText(), r.w - 24, `normal ${size}px ${theme.font}`);
      }
      lines = lines.slice(0, Math.max(1, rows(size) - Math.min(2, fbLines(size).length)));
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `normal ${size}px ${theme.font}`;
      g.fillStyle = theme.text;
      let y = r.y + 10;
      for (const l of lines) {
        g.fillText(l, r.x + 12, y);
        y += size * 1.3;
      }
      if (fb) {
        g.font = `600 ${size}px ${theme.font}`;
        g.fillStyle = fb.color;
        for (const l of fbLines(size).slice(0, Math.max(1, rows(size) - lines.length))) {
          g.fillText(l, r.x + 12, y + 2);
          y += size * 1.3;
        }
      }
    }

    function drawQuiz(): void {
      const theme = ctx.theme;
      const def = FUNCTIONS[task.fn];
      const solved = taskState?.ok === true;
      if (p.grid) plot.grid();
      plot.axes();
      const list = strips(def.f, task.a, task.b, task.n, task.kind, def.critical);
      const grow = solved ? (pop.running ? Math.min(1, pop.value) : 1) : 0;
      list.forEach((st, i) => {
        // Streifengrenzen immer, gefüllte Rechtecke erst nach richtiger Lösung
        plot.polygon(
          [
            [st.x0, 0],
            [st.x0, st.h0 * grow],
            [st.x1, st.h0 * grow],
            [st.x1, 0],
          ],
          { fill: theme.series[0], alpha: 0.28 * grow, stroke: theme.series[0], width: 1.4 },
        );
        if (!solved) plot.segment([st.x0, 0], [st.x0, def.f(st.x0)], { color: theme.series[0], width: 1, dash: [4, 4] });
        if (i === list.length - 1 && !solved) plot.segment([st.x1, 0], [st.x1, def.f(st.x1)], { color: theme.series[0], width: 1, dash: [4, 4] });
        if (solved) plot.text((st.x0 + st.x1) / 2, st.h0, fmt.num(st.h0, 2), { color: theme.series[0], size: 12, weight: 'bold', align: 'center', offset: [0, -10], halo: true });
      });
      plot.fn(def.f, { color: theme.text, width: 3, from: Math.max(def.domain[0], task.a - 0.5), to: task.b + 0.5 });
      // Breite eines Streifens
      const w = task.width;
      plot.text(task.a + w / 2, 0, `Δx = ${fmt.num(w, 2)}`, { color: theme.series[3], size: 13, weight: 'bold', align: 'center', offset: [0, 34] });
      const r = plot.rect;
      plot.textPx(r.x + r.w - 17, r.y + 22, `f(x) = ${fnText(task.fn)}`, { color: theme.text, size: 15, weight: 'bold', align: 'right', halo: true });
    }

    function newTask(): void {
      task = sumTask(p.q, seededRandom(p.q * 7919 + 29));
      taskState = null;
    }

    function updateQuizReadouts(): void {
      ctx.readout('sum', null);
      ctx.readout('exact', null);
      ctx.readout('table', null);
      ctx.readout('water', null);
      ctx.readout('task', taskText());
      const fb = feedback();
      ctx.readout('verdict', fb ? fb.text : ctx.t('emptyMsg'));
    }

    function refresh(): void {
      ctx.readout('task', null);
      ctx.readout('verdict', null);
      ctx.readout('water', null);
      if (p.mode === 'fill') updateFillReadouts();
      else if (p.mode === 'quiz') updateQuizReadouts();
      else updateReadouts();
    }

    function snapshot(): void {
      previous = strips(def().f, lo(), hi(), p.n, kinds()[0]!, crit());
      previousKind = String(p.kind);
    }

    return {
      update(changed: ReadonlySet<string>, source: string): void {
        if (changed.has('q') || source === 'init' || source === 'replace') newTask();
        if (changed.has('ans') && taskState && !taskState.ok) taskState = null;
        if (changed.has('mode') || changed.has('prof') || changed.has('q') || source === 'init' || source === 'replace') setView();
        if (changed.has('fn')) {
          if (p.mode === 'sum') setView();
          if (source === 'input') {
            const [a, b] = START[p.fn as FunctionId];
            ctx.set({ a, b });
          }
        }
        // Regler außerhalb des Definitionsbereichs (z. B. a < 0 bei √x) auf den Rand setzen
        if (source === 'input' && (changed.has('a') || changed.has('b')) && (ga() !== p.a || gb() !== p.b)) {
          ctx.set({ a: ga(), b: gb() });
        }
        if (!active()) return;
        if (!changed.has('n')) snapshot();
        refresh();
      },

      action(id: string): void {
        if (id === 'check') {
          taskState = checkSum(task, p.ans);
          pop.play();
          refresh();
          const fb = feedback();
          if (fb) ctx.announce(fb.text);
          ctx.requestRender();
          return;
        }
        if (id === 'newq') {
          ctx.set({ q: p.q >= 999 ? 1 : p.q + 1, ans: '' });
          return;
        }
        if (id === 'play') {
          runFrom = p.t >= 9.95 ? 0 : p.t;
          run.play(6000 * ((10 - runFrom) / 10));
          wasRunning = true;
          ctx.requestRender();
          return;
        }
        snapshot();
        const n = id === 'double' ? Math.min(128, p.n * 2) : Math.max(1, Math.floor(p.n / 2));
        split.play();
        ctx.set({ n });
      },

      resetView() {
        setView();
      },

      render() {
        const theme = ctx.theme;
        plot.resize();
        if (p.mode !== 'sum') {
          setView();
          surface.begin();
          plot.begin();
          if (p.mode === 'fill') drawFill();
          else drawQuiz();
          plot.end();
          if (p.mode === 'fill') {
            drawFillCards();
            if (run.running) updateFillReadouts();
            else if (wasRunning) {
              wasRunning = false;
              ctx.set({ t: 10 });
            }
          } else drawTaskCard();
          if (run.running || pop.running || wasRunning) ctx.requestRender();
          return;
        }
        surface.begin();
        const f = def().f;
        const a = lo();
        const b = hi();
        const [d0, d1] = def().domain;
        plot.begin();
        if (p.grid) plot.grid();
        plot.axes();
        if (p.area) {
          plot.fillBetween(f, () => 0, a, b, { fill: theme.series[2], alpha: 0.28 });
        }
        const t = split.value;
        const anim = split.running && previousKind === String(p.kind);
        kinds().forEach((kind) => {
          const list = strips(f, a, b, p.n, kind, crit());
          const outline = kind === 'upper' && p.kind === 'both';
          for (const s of list) {
            let h0 = s.h0;
            let h1 = s.h1;
            if (anim) {
              const before = heightBefore(previous, (s.x0 + s.x1) / 2, h0);
              h0 = before + (h0 - before) * t;
              h1 = before + (h1 - before) * t;
            }
            const positive = (h0 + h1) / 2 >= 0;
            const color = positive ? theme.series[0]! : theme.series[1]!;
            const pts: [number, number][] = [
              [s.x0, 0],
              [s.x0, h0],
              [s.x1, h1],
              [s.x1, 0],
            ];
            plot.polygon(pts, { fill: color, alpha: outline ? 0.12 : 0.32, stroke: color, width: p.n > 64 ? 0.6 : 1.4 });
            if (kind === 'mid' && p.n <= 32) plot.point((s.x0 + s.x1) / 2, f((s.x0 + s.x1) / 2), { color: theme.series[3], radius: 3 });
          }
        });
        plot.fn(f, { color: theme.text, width: 3, from: d0, to: d1 });
        // Grenzen
        for (const [x, name] of [
          [ga(), 'a'],
          [gb(), 'b'],
        ] as const) {
          plot.vline(x, { color: theme.series[4], width: 1.5, dash: [5, 4] });
          plot.text(x, 0, name, { color: theme.series[4], math: true, size: 16, weight: 'bold', offset: [0, 22] });
        }
        const r = plot.rect;
        const label = `f(x) = ${ctx.lang === 'de' ? def().term : def().term.replace(',', '.')}`;
        const g = surface.g;
        const style = { size: 16, family: theme.font, weight: 700, color: theme.text };
        g.fillStyle = withAlpha(theme.bg, 0.9);
        roundRect(g, r.x + 8, r.y + 6, measureRich(g, label, style) + 18, 34, 8);
        g.fill();
        rich(g, label, r.x + 17, r.y + 26, style);
        plot.end();
        drawSumCards();
        if (split.running) ctx.requestRender();
      },

    };
}
