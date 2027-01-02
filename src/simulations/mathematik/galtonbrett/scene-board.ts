/**
 * „Kugeln fallen lassen“ (und die Aufgabenreihe 0): Kugeln prallen an n
 * Nagelreihen mit Wahrscheinlichkeit p nach rechts ab, das Fach zählt die
 * Rechts-Sprünge.
 */
import { ease, prefersReducedMotion, roundRect, seededRandom, text, Tween, withAlpha, type Rect, type SimContext, type Surface } from '../../../sim-core';
import { drawCards, isWide, splitLayout, type Card, type Row } from '../../../sim-core/math';
import { binomialCoefficient, binomialMean, binomialPmf, binomialSd, checkGalton, dropBalls, galtonTask, randomPath, roundedRelation, statsFromCounts, type GaltonTask } from './model';
import { ball as steelBall, peg, woodBoard, type View } from './ui';

/** Sekunden pro Reihe (Fallzeit von Nagel zu Nagel). */
const ROW_TIME = 0.16;
const MAX_FLYING = 600;
interface Ball {
  path: number[];
  /** Zeit seit dem Start in Sekunden. */
  t: number;
  /** Fach am Ende (Anzahl der Abpraller nach rechts). */
  bin: number;
  hue: number;
  /** Fallphase ins Fach: Höhe (Pixel) und Geschwindigkeit. */
  fallY?: number;
  fallStart?: number;
  fallV?: number;
}

interface Geometry {
  board: Rect;
  bins: Rect;
  top: number;
  dx: number;
  dy: number;
  cx: number;
  ballR: number;
  pegR: number;
}


export interface BoardParams {
  mode: string;
  q: number;
  n: number;
  p: number;
  ans: string;
  binomial: boolean;
  normal: boolean;
  pascal: boolean;
  path: boolean;
  rate: number;
}

export function createBoard(ctx: SimContext<Record<string, unknown>>, surface: Surface, view: () => View) {
  const p = ctx.params as unknown as BoardParams;
  const fmt = ctx.fmt;
  const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
  const random = seededRandom((Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0);
  let task: GaltonTask = galtonTask(1, seededRandom(1));
  let taskState: { ok: boolean; got: number | null } | null = null;
  const quiz = () => p.mode === 'quiz';
  const solved = () => taskState?.ok === true;
  // Beim Üben gelten n und p der Aufgabe
  const N = () => (quiz() ? task.n : p.n);
  const Pp = () => (quiz() ? task.p : p.p);
  let counts: number[] = [];
  let flying: Ball[] = [];
  let queued = 0;
  let carry = 0;
  let lastPath: number[] | null = null;
  let lastBin = -1;
  let hueSeed = 0;
  /** Kugeln, die „sofort“ einsortiert wurden, wachsen animiert in die Fächer. */
  const grow = new Tween(900, ease.outCubic);
  let growFrom: number[] = [];
  let lastFrame = performance.now();
  const pulse: { bin: number; t: number }[] = [];

  function reset(): void {
    counts = Array.from({ length: N() + 1 }, () => 0);
    growFrom = counts.slice();
    flying = [];
    queued = 0;
    carry = 0;
    lastPath = null;
    lastBin = -1;
    pulse.length = 0;
    grow.finish();
    updateReadouts();
  }

  function launch(count: number): void {
    // Reduzierte Bewegung: Kugeln landen ohne Flug sofort im Fach.
    if (prefersReducedMotion()) {
      for (let i = 0; i < count; i++) {
        const path = randomPath(N(), Pp(), random);
        land({ path, t: 0, bin: path.reduce((s, v) => s + v, 0), hue: 0 });
      }
      return;
    }
    for (let i = 0; i < count && flying.length < MAX_FLYING; i++) {
      const path = randomPath(N(), Pp(), random);
      flying.push({ path, t: -i * 0.06, bin: path.reduce((s, v) => s + v, 0), hue: (hueSeed++ * 47) % 360 });
    }
  }

  function land(ball: Ball): void {
    counts[ball.bin] = (counts[ball.bin] ?? 0) + 1;
    lastPath = ball.path;
    lastBin = ball.bin;
    if (!prefersReducedMotion()) {
      pulse.push({ bin: ball.bin, t: performance.now() });
      if (pulse.length > 30) pulse.shift();
    }
    updateReadouts();
  }

  /** „= 2“ bei exakten Werten, sonst „≈ 1,30“ (zwei Stellen, mit Endnull). */
  const rel = (value: number) => {
    const r = roundedRelation(value, 2);
    return `${r.exact ? '=' : '≈'} ${r.exact ? fmt.num(value, 2) : fmt.fixed(value, 2)}`;
  };

  function taskText(): string {
    const pText = fmt.num(task.p, 1);
    return task.kind === 'paths' ? tr('qPaths', { q: p.q, n: task.n, k: task.k }) : tr('qProb', { q: p.q, n: task.n, p: pText, k: task.k });
  }

  function feedback(): { text: string; color: string } | null {
    if (!taskState) return null;
    if (taskState.got === null) return { text: ctx.t('wait'), color: ctx.theme.muted };
    if (taskState.ok) {
      if (task.kind === 'paths') return { text: tr(task.answer === 1 ? 'okPaths1' : 'okPaths', { v: task.answer }), color: ctx.theme.series[2]! };
      const sup = (x: number) => String(x).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
      const text0 = tr('okProb', { k: task.k, c: binomialCoefficient(task.n, task.k), p: fmt.num(task.p, 1), q1: fmt.num(1 - task.p, 1), v: fmt.num(task.answer, 1), nk: task.n - task.k })
        .replace(`^${task.k}`, sup(task.k))
        .replace(`^${task.n - task.k}`, sup(task.n - task.k));
      return { text: text0, color: ctx.theme.series[2]! };
    }
    return { text: ctx.t(task.kind === 'paths' ? 'noPaths' : 'noProb'), color: ctx.theme.series[1]! };
  }

  function newTask(): void {
    task = galtonTask(p.q, seededRandom(p.q * 7919 + 67));
    taskState = null;
  }

  /** Markierung des gefragten Fachs beim Üben (die Frage steht in der Karte). */
  function drawQuiz(geo: Geometry): void {
    const g = surface.g;
    const theme = ctx.theme;
    const x = binX(geo, task.k);
    g.save();
    g.strokeStyle = theme.series[3]!;
    g.lineWidth = 3;
    g.setLineDash([6, 4]);
    roundRect(g, x - geo.dx / 2 + 2, geo.bins.y + 2, geo.dx - 4, geo.bins.h - 4, 6);
    g.stroke();
    g.restore();
    const label = solved() ? (task.kind === 'paths' ? String(task.answer) : `${fmt.num(task.answer, 1)} %`) : '?';
    const fs = Math.max(12, Math.min(20, geo.dx * 0.45));
    g.font = `800 ${fs}px ${theme.font}`;
    const tw = g.measureText(label).width + 12;
    g.fillStyle = withAlpha(theme.bg, 0.92);
    roundRect(g, x - tw / 2, geo.bins.y + geo.bins.h * 0.35 - fs * 0.7, tw, fs * 1.4, 6);
    g.fill();
    text(g, label, x, geo.bins.y + geo.bins.h * 0.35, { font: `800 ${fs}px ${theme.font}`, color: theme.series[3]! });
  }

  /** Darf die Erwartung (Binomialverteilung) gezeigt werden? Schalter an und nicht verdeckt. */
  const showExpected = () => p.binomial && !ctx.hidden;

  /** Kleines Säulendiagramm: Anteil je Fach (gefüllt) und erwarteter Anteil (Umriss). */
  function paintShares(r: Rect): void {
    const g = surface.g;
    const theme = ctx.theme;
    const n = N();
    const total = counts.reduce((s, c) => s + c, 0);
    const pmf = Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, k, Pp()));
    const exp = showExpected();
    const max = Math.max(1e-9, ...counts.map((c) => (total ? c / total : 0)), ...(exp ? pmf : []));
    const axis = r.y + r.h - 18;
    const hMax = r.h - 22;
    const step = r.w / (n + 1);
    for (let k = 0; k <= n; k++) {
      const x = r.x + k * step;
      const share = total ? (counts[k] ?? 0) / total : 0;
      if (share > 0) {
        g.fillStyle = theme.series[0]!;
        roundRect(g, x + step * 0.16, axis - (share / max) * hMax, step * 0.68, (share / max) * hMax, 2);
        g.fill();
      }
      if (exp) {
        g.strokeStyle = theme.series[1]!;
        g.lineWidth = 2;
        g.setLineDash(total ? [] : [3, 3]);
        g.strokeRect(x + step * 0.1, axis - (pmf[k]! / max) * hMax, step * 0.8, (pmf[k]! / max) * hMax);
        g.setLineDash([]);
      }
    }
    g.strokeStyle = theme.muted;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(r.x, axis + 0.5);
    g.lineTo(r.x + r.w, axis + 0.5);
    g.stroke();
    const every = step >= 17 ? 1 : 2;
    for (let k = 0; k <= n; k += every) text(g, String(k), r.x + (k + 0.5) * step, axis + 11, { font: `600 12px ${theme.font}`, color: theme.muted });
  }

  function cards(wide: boolean): Card[] {
    const theme = ctx.theme;
    const n = N();
    const stats = statsFromCounts(counts);
    if (quiz()) {
      const fb = feedback();
      const rows: Row[] = [{ text: taskText().replace(/^[^:]*:\s*/, ''), big: true }];
      rows.push(fb ? { text: fb.text, color: fb.color, bold: true, gap: 8 } : { text: ctx.t('emptyMsg'), muted: true, gap: 8 });
      return [{ title: tr('cardTask', { q: p.q }), color: theme.series[3]!, rows }];
    }
    const now: Row[] = stats.total
      ? [
          { label: ctx.t('balls'), text: fmt.num(stats.total, 0), big: true },
          { label: ctx.t('mean'), text: rel(stats.mean), bold: true },
        ]
      : [{ text: ctx.t('empty'), muted: true }];
    if (stats.total && lastPath) {
      const path = lastPath.map((v) => ctx.t(v ? 'right' : 'left')).join(' ');
      now.push({ label: ctx.t('lastBall'), text: tr('pathText', { path, k: lastBin }) });
    }
    const exp = showExpected();
    const chart: Card = {
      title: ctx.t(exp ? 'cardCompare' : 'cardShare'),
      color: theme.series[1]!,
      rows: [],
      figure: { height: () => 130, paint: paintShares },
    };
    if (exp) chart.rows!.push({ text: `■ ${ctx.t('measured')}`, color: theme.series[0]!, bold: true }, { text: `□ ${ctx.t(stats.total ? 'expected' : 'preview')}`, color: theme.series[1]!, bold: true });
    else if (!p.binomial && !ctx.hidden) chart.rows!.push({ text: ctx.t('switchHint'), muted: true });
    if (!exp && !stats.total) chart.figure = undefined;
    // Handy: eine kompakte Karte mit Zahlen und kleinem Diagramm
    if (!wide) {
      const rows: Row[] = stats.total ? [{ text: `${ctx.t('balls')} ${fmt.num(stats.total, 0)} · ${ctx.t('mean')} ${rel(stats.mean)}`, bold: true }] : [{ text: ctx.t('empty'), muted: true }];
      if (exp) rows.push({ text: `■ ${ctx.t('measured')}   □ ${ctx.t(stats.total ? 'expected' : 'preview')}`, muted: true });
      return [{ title: ctx.t(exp ? 'cardCompare' : 'cardNow'), color: theme.series[0]!, rows, figure: exp || stats.total ? { height: () => 76, paint: paintShares } : undefined }];
    }
    const list: Card[] = [{ title: ctx.t('cardNow'), color: theme.series[0]!, rows: now }];
    if (chart.figure || chart.rows!.length) list.push(chart);
    list.push({ title: ctx.t('cardNote'), color: theme.series[2]!, rows: [{ text: tr('noteText', { n, p: fmt.num(Pp(), 2) }) }], optional: true });
    return list;
  }

  function updateReadouts(): void {
    ctx.readout('task', quiz() ? taskText() : null);
    const fb = feedback();
    ctx.readout('verdict', quiz() ? (fb ? fb.text : ctx.t('emptyMsg')) : null);
    const stats = statsFromCounts(counts);
    ctx.readout('count', fmt.num(stats.total, 0));
    if (lastPath) {
      const path = lastPath.length ? lastPath.map((v) => ctx.t(v ? 'right' : 'left')).join(' ') : '–';
      ctx.readout('last', tr('pathText', { path, k: lastBin }));
    } else ctx.readout('last', ctx.t('none'));
    ctx.readout('stats', stats.total ? tr('stats', { mean: rel(stats.mean), sd: rel(stats.sd) }) : '–');
    ctx.readout('theory', tr('theory', { mu: fmt.num(binomialMean(N(), Pp()), 2), sigma: rel(binomialSd(N(), Pp())) }));
  }

  /* ---------- Geometrie ---------- */
  function geometry(): Geometry {
    const w = surface.width;
    const h = surface.height;
    const { plot } = splitLayout(w, h, 0.64);
    const board: Rect = { x: plot.x + 4, y: plot.y + 6, w: plot.w - 8, h: plot.h - (isWide(w, h) ? 12 : 6) };
    const n = N();
    const binsH = board.h * 0.36;
    const pegArea = board.h - binsH - 56;
    const dx = Math.min((board.w - 24) / (n + 1.6), 64);
    const dy = Math.min(dx * 0.9, pegArea / Math.max(n, 1));
    const top = board.y + 52;
    const bottomPegs = top + (n - 1) * dy;
    const binsTop = bottomPegs + Math.max(18, dy * 0.6);
    const bins: Rect = { x: board.x + 10, y: binsTop, w: board.w - 20, h: board.y + board.h - 10 - binsTop };
    const ballR = Math.max(2.2, Math.min(dx * 0.17, 7.5));
    const pegR = Math.max(1.8, Math.min(dx * 0.075, 4.2));
    return { board, bins, top, dx, dy, cx: board.x + board.w / 2, ballR, pegR };
  }

  const pegX = (geo: Geometry, row: number, j: number) => geo.cx + (j - row / 2) * geo.dx;
  const pegY = (geo: Geometry, row: number) => geo.top + row * geo.dy;
  const binX = (geo: Geometry, k: number) => geo.cx + (k - N() / 2) * geo.dx;

  interface BinScale {
    /** Höhe pro Kugel in Pixeln (gemittelt über eine Reihe). */
    unit: number;
    /** Werden einzelne Kugeln gezeichnet (sonst Balken)? */
    balls: boolean;
    perRow: number;
    rowH: number;
  }

  /** Wie hoch werden die Fächer gefüllt – als Kugelstapel oder (wenn es zu viele sind) als Balken? */
  function binScale(geo: Geometry): BinScale {
    const total = counts.reduce((s, c) => s + c, 0);
    const maxCount = Math.max(1, ...counts);
    const expectedMax = p.binomial || p.normal ? total * Math.max(...counts.map((_, k) => binomialPmf(N(), k, Pp()))) : 0;
    const perRow = Math.max(1, Math.floor((geo.dx * 0.86) / (2 * geo.ballR)));
    const rowH = geo.ballR * 2 * 0.9;
    const avail = geo.bins.h * 0.88;
    const ballUnit = rowH / perRow;
    const needed = Math.max(Math.ceil(maxCount / perRow) * rowH, expectedMax * ballUnit);
    const balls = needed <= avail;
    return { unit: balls ? ballUnit : avail / Math.max(maxCount, expectedMax, 1), balls, perRow, rowH };
  }

  /** Platz der i-ten Kugel (ab 0) im Fach k. */
  function slot(geo: Geometry, scale: BinScale, k: number, index: number): [number, number] {
    const bottom = geo.bins.y + geo.bins.h;
    if (!scale.balls) return [binX(geo, k), bottom - geo.ballR - index * scale.unit];
    const row = Math.floor(index / scale.perRow);
    const col = index % scale.perRow;
    const width = scale.perRow * 2 * geo.ballR;
    const shift = scale.perRow > 1 ? (row % 2 ? 0.22 : -0.22) * geo.ballR : 0;
    return [binX(geo, k) - width / 2 + geo.ballR + col * 2 * geo.ballR + shift, bottom - geo.ballR - row * scale.rowH];
  }

  /** Position einer Kugel auf dem Weg durch die Nagelreihen (oder `null`, wenn sie im Fall ins Fach ist). */
  function ballPosition(geo: Geometry, ball: Ball): [number, number] | null {
    const n = N();
    const lift = geo.pegR + geo.ballR + 1;
    const t = ball.t / ROW_TIME;
    if (t < 0) return null;
    // Einlauf von oben bis zum ersten Nagel
    if (t < 1) {
      const u = t;
      return [geo.cx, geo.top - 40 - lift + 40 * u * u];
    }
    const seg = Math.floor(t - 1);
    if (seg >= n) return null;
    const u = t - 1 - seg;
    let j = 0;
    for (let i = 0; i < seg; i++) j += ball.path[i]!;
    const dir = ball.path[seg]!;
    const x0 = pegX(geo, seg, j);
    const y0 = pegY(geo, seg) - lift;
    const x1 = seg + 1 < n ? pegX(geo, seg + 1, j + dir) : binX(geo, j + dir);
    const y1 = seg + 1 < n ? pegY(geo, seg + 1) - lift : pegY(geo, seg) + geo.dy * 0.9;
    // Abprall: seitlich ausweichen, kleiner Hüpfer nach oben, dann Fall
    const ux = ease.inOutCubic(u);
    const hop = Math.sin(Math.PI * Math.min(1, u * 1.15)) * geo.dy * 0.28;
    return [x0 + (x1 - x0) * ux, y0 + (y1 - y0) * u * u - hop];
  }

  function drawBall(x: number, y: number, r: number, hue: number): void {
    steelBall(view(), x, y, r, hue);
  }

  function drawBoard(geo: Geometry): void {
    const g = surface.g;
    const theme = ctx.theme;
    const { board } = geo;
    woodBoard(view(), board);
    // Trichter oben
    const fy = geo.top - 40;
    g.fillStyle = theme.dark ? 'rgba(10,10,14,0.7)' : 'rgba(60,40,20,0.55)';
    g.beginPath();
    g.moveTo(geo.cx - 44, board.y + 8);
    g.lineTo(geo.cx + 44, board.y + 8);
    g.lineTo(geo.cx + geo.ballR + 3, fy);
    g.lineTo(geo.cx - geo.ballR - 3, fy);
    g.closePath();
    g.fill();
  }

  function drawPegs(geo: Geometry): void {
    const g = surface.g;
    const n = N();
    const showPascal = ((p.pascal && !ctx.hidden) || (quiz() && solved())) && geo.dx >= 24;
    for (let row = 0; row < n; row++) {
      for (let j = 0; j <= row; j++) {
        const x = pegX(geo, row, j);
        const y = pegY(geo, row);
        peg(g, x, y, geo.pegR);
        if (showPascal) {
          const label = fmt.num(binomialCoefficient(row, j), 0);
          const size = Math.max(9, Math.min(13, geo.dx * 0.26));
          g.font = `700 ${size}px ${ctx.theme.font}`;
          const tw = g.measureText(label).width + 8;
          g.fillStyle = withAlpha(ctx.theme.bg, 0.88);
          roundRect(g, x - tw / 2, y - geo.pegR - size - 8, tw, size + 4, 4);
          g.fill();
          text(g, label, x, y - geo.pegR - size / 2 - 6, { font: `700 ${size}px ${ctx.theme.font}`, color: ctx.theme.text });
        }
      }
    }
  }

  function drawPath(geo: Geometry): void {
    if (!p.path || !lastPath || lastPath.length !== N()) return;
    const g = surface.g;
    const color = ctx.theme.series[0]!;
    g.save();
    g.strokeStyle = withAlpha(color, 0.85);
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.shadowColor = color;
    g.shadowBlur = 8;
    g.beginPath();
    let j = 0;
    g.moveTo(geo.cx, geo.top - 30);
    for (let row = 0; row < N(); row++) {
      g.lineTo(pegX(geo, row, j), pegY(geo, row) - geo.pegR - 2);
      j += lastPath[row]!;
    }
    g.lineTo(binX(geo, j), geo.bins.y + 6);
    g.stroke();
    g.restore();
  }

  function drawBins(geo: Geometry, now: number): void {
    const g = surface.g;
    const theme = ctx.theme;
    const n = N();
    const { bins } = geo;
    const bottom = bins.y + bins.h;
    const scale = binScale(geo);
    const { unit, balls } = scale;
    const half = geo.dx / 2;
    const growT = grow.value;
    // Fachrückwand
    g.fillStyle = withAlpha(theme.bg, theme.dark ? 0.35 : 0.28);
    g.fillRect(binX(geo, 0) - half, bins.y, geo.dx * (n + 1), bins.h);
    for (let k = 0; k <= n; k++) {
      const x = binX(geo, k);
      const count = grow.running ? (growFrom[k] ?? 0) + ((counts[k] ?? 0) - (growFrom[k] ?? 0)) * growT : (counts[k] ?? 0);
      const pulseAge = pulse.filter((q) => q.bin === k).reduce((m, q) => Math.min(m, now - q.t), Infinity);
      const glow = pulseAge < 400 ? 1 - pulseAge / 400 : 0;
      if (balls && !grow.running) {
        // Einzelne Kugeln, in Reihen leicht versetzt gestapelt
        for (let i = 0; i < count; i++) {
          const [bx, by] = slot(geo, scale, k, i);
          drawBall(bx, by, geo.ballR, (k * 53 + i * 29) % 360);
        }
      } else {
        // Zu viele Kugeln zum Einzeln-Zeichnen: Säule aus dicht gepackten Kugeln
        // (Höhe maßstäblich wie ein Balken), damit das Fach weiter wie gefüllt aussieht
        const h = count * unit;
        if (h > 0.5) {
          const w = half * 1.72;
          const per = Math.max(2, Math.min(4, scale.perRow));
          const rr = w / (2 * per);
          const rowH = rr * 1.74;
          g.save();
          g.beginPath();
          g.rect(x - w / 2, bottom - h, w, h);
          g.clip();
          for (let row = 0, y = bottom - rr; y > bottom - h - rr; row++, y -= rowH) {
            const odd = row % 2 === 1;
            for (let i = odd ? -1 : 0; i < per; i++) drawBall(x - w / 2 + rr + i * 2 * rr + (odd ? rr : 0), y, rr, (k * 53 + row * 29 + i * 11) % 360);
          }
          // Oberkante leicht betonen
          g.fillStyle = withAlpha(theme.dark ? '#000000' : '#ffffff', 0.18);
          g.fillRect(x - w / 2, bottom - h, w, Math.min(2, h));
          g.restore();
        }
      }
      if (glow > 0) {
        g.fillStyle = withAlpha(theme.bg, 0.35 * glow);
        g.fillRect(x - half, bins.y, geo.dx, bins.h);
      }
    }
    // Trennwände
    g.strokeStyle = theme.dark ? 'rgba(220,200,170,0.55)' : 'rgba(70,45,20,0.7)';
    g.lineWidth = 2;
    for (let k = 0; k <= n + 1; k++) {
      const x = binX(geo, k) - half;
      g.beginPath();
      g.moveTo(x, bins.y);
      g.lineTo(x, bottom);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(binX(geo, 0) - half, bottom);
    g.lineTo(binX(geo, n) + half, bottom);
    g.stroke();

    // Theorie: erwartete Anzahl je Fach und Glockenkurve
    const total = counts.reduce((s, c) => s + c, 0);
    if (total === 0 && showExpected() && !quiz()) {
      // blasse Umrisse der erwarteten Höhen (nur Form, noch keine Kugeln)
      const pmf = Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, k, Pp()));
      const max = Math.max(...pmf);
      g.save();
      g.fillStyle = withAlpha(theme.series[1]!, 0.14);
      g.strokeStyle = withAlpha(theme.series[1]!, 0.75);
      g.lineWidth = 1.5;
      g.setLineDash([5, 4]);
      for (let k = 0; k <= n; k++) {
        const h = (pmf[k]! / max) * (bins.h - 44);
        if (h < 1.5) continue;
        roundRect(g, binX(geo, k) - half * 0.78, bottom - h - 2, half * 1.56, h, 4);
        g.fill();
        g.stroke();
      }
      g.restore();
    }
    if (total > 0 && showExpected()) {
      g.strokeStyle = theme.series[1]!;
      g.lineWidth = 3;
      for (let k = 0; k <= n; k++) {
        const e = total * binomialPmf(n, k, Pp());
        const y = bottom - e * unit;
        const x = binX(geo, k);
        g.beginPath();
        g.moveTo(x - half * 0.85, y);
        g.lineTo(x + half * 0.85, y);
        g.stroke();
      }
    }
    if (total > 0 && p.normal && !ctx.hidden && n >= 2) {
      const mu = binomialMean(n, Pp());
      const sigma = binomialSd(n, Pp());
      g.strokeStyle = theme.series[2]!;
      g.lineWidth = 2.5;
      g.beginPath();
      const steps = 160;
      for (let i = 0; i <= steps; i++) {
        const kx = -0.5 + ((n + 1) * i) / steps;
        const density = Math.exp(-((kx - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
        const x = binX(geo, kx);
        const y = bottom - total * density * unit;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    // Beschriftung der Fächer
    const labelSize = Math.max(10, Math.min(14, geo.dx * 0.3));
    const labelColor = theme.text;
    const pillBg = withAlpha(theme.bg, theme.dark ? 0.7 : 0.8);
    for (let k = 0; k <= n; k++) {
      g.save();
      g.fillStyle = pillBg;
      roundRect(g, binX(geo, k) - labelSize * 0.8, bins.y + 4, labelSize * 1.6, labelSize + 6, 5);
      g.fill();
      g.restore();
      text(g, String(k), binX(geo, k), bins.y + 7 + labelSize / 2, { font: `700 ${labelSize}px ${theme.font}`, color: labelColor });
      const c = counts[k] ?? 0;
      if (c > 0 && geo.dx >= 26) {
        const shown = grow.running ? Math.round((growFrom[k] ?? 0) + (c - (growFrom[k] ?? 0)) * growT) : c;
        // über Säule und Erwartungsstrich, damit sich beide nicht überdecken
        const mark = showExpected() ? total * binomialPmf(n, k, Pp()) : 0;
        const stackH = balls && !grow.running ? Math.ceil(shown / scale.perRow) * scale.rowH + geo.ballR * 0.2 : shown * unit;
        const y = Math.max(bins.y + labelSize + 22, bottom - Math.max(stackH, mark * unit) - 10);
        // auf heller Plakette, denn bei vollen Fächern steht die Zahl über den Kugeln
        const font = `600 ${Math.max(9, labelSize - 2)}px ${theme.font}`;
        g.font = font;
        const tw = g.measureText(fmt.num(shown, 0)).width;
        g.fillStyle = pillBg;
        roundRect(g, binX(geo, k) - tw / 2 - 4, y - labelSize / 2 - 1, tw + 8, labelSize + 2, 4);
        g.fill();
        text(g, fmt.num(shown, 0), binX(geo, k), y, { font, color: labelColor });
      }
    }
    // Legende
    const items: [string, string][] = [];
    if (showExpected()) items.push([`${tr('binomial', { n, p: fmt.num(Pp(), 2) })}${total === 0 && showExpected() && !quiz() ? ` · ${ctx.t('preview')}` : ''}`, theme.series[1]!]);
    if (p.normal && !ctx.hidden && n >= 2) items.push(['N(μ; σ²)', theme.series[2]!]);
    items.forEach(([label, color], i) => {
      const x = geo.board.x + 18;
      const y = geo.board.y + 22 + i * 22;
      g.fillStyle = pillBg;
      g.font = `700 13px ${theme.font}`;
      roundRect(g, x - 8, y - 10, g.measureText(label).width + 36, 20, 6);
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 16, y);
      g.stroke();
      text(g, label, x + 22, y + 1, { font: `700 13px ${theme.font}`, color: labelColor, align: 'left' });
    });
  }

  function drawFlying(geo: Geometry): void {
    const g = surface.g;
    const scale = binScale(geo);
    for (const ball of flying) {
      if (ball.t < 0) continue;
      const pos = ballPosition(geo, ball);
      if (pos) drawBall(pos[0], pos[1], geo.ballR, ball.hue);
      else if (ball.fallY !== undefined) {
        // Beim Fallen seitlich zum freien Platz im Fach gleiten
        const [sx, sy] = slot(geo, scale, ball.bin, counts[ball.bin] ?? 0);
        const start = ball.fallStart ?? ball.fallY;
        const u = Math.min(1, Math.max(0, (ball.fallY - start) / Math.max(1, sy - start)));
        drawBall(binX(geo, ball.bin) + (sx - binX(geo, ball.bin)) * ease.outCubic(u), ball.fallY, geo.ballR, ball.hue);
      }
    }
  }

  function step(dt: number, geo: Geometry): void {
    const scale = binScale(geo);
    const keep: Ball[] = [];
    for (const ball of flying) {
      ball.t += dt;
      if (ball.t / ROW_TIME - 1 >= N()) {
        if (ball.fallY === undefined) {
          ball.fallY = pegY(geo, Math.max(0, N() - 1)) + geo.dy * 0.9 - geo.pegR - geo.ballR - 1;
          ball.fallStart = ball.fallY;
          ball.fallV = geo.dy / ROW_TIME;
        }
        ball.fallV = (ball.fallV ?? 0) + 2600 * dt;
        ball.fallY += (ball.fallV ?? 0) * dt;
        const stackTop = slot(geo, scale, ball.bin, counts[ball.bin] ?? 0)[1];
        if (ball.fallY >= stackTop) {
          land(ball);
          continue;
        }
      }
      keep.push(ball);
    }
    flying = keep;
  }


  reset();

  return {
    reset,
    newTask,
    updateReadouts,
    feedback,
    taskText,
    /** Passen die Fächer nicht mehr zur Reihenzahl? */
    get stale() {
      return counts.length !== N() + 1;
    },
    get busy() {
      return flying.length > 0 || queued > 0 || grow.running || pulse.some((q) => performance.now() - q.t < 400);
    },
    check(): string | null {
      taskState = checkGalton(task, p.ans);
      updateReadouts();
      return feedback()?.text ?? null;
    },
    /** Eine geänderte Antwort verwirft die Rückmeldung. */
    answerChanged(): void {
      if (taskState && !taskState.ok) taskState = null;
    },
    act(id: string): void {
      switch (id) {
        case 'one':
          launch(1);
          break;
        case 'ten':
          launch(10);
          break;
        case 'hundred':
          if (prefersReducedMotion()) launch(100);
          else queued += 100;
          break;
        case 'instant': {
          growFrom = counts.slice();
          const drop = dropBalls(N(), Pp(), 1000, random);
          drop.counts.forEach((c, k) => (counts[k] = (counts[k] ?? 0) + c));
          lastPath = drop.lastPath;
          lastBin = drop.lastBin;
          grow.play();
          updateReadouts();
          break;
        }
        case 'reset':
          ctx.clock.pause();
          reset();
          break;
      }
      lastFrame = performance.now();
    },
    tick(dt: number): void {
      carry += dt * p.rate;
      const m = Math.floor(carry);
      carry -= m;
      if (m > 0) launch(Math.min(m, 20));
    },
    render(): void {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      const geo = geometry();
      if (queued > 0) {
        const m = Math.min(queued, Math.max(1, Math.round(dt * 60)));
        launch(m);
        queued -= m;
      }
      step(dt, geo);
      drawBoard(geo);
      drawPath(geo);
      drawPegs(geo);
      drawBins(geo, now);
      drawFlying(geo);
      if (quiz()) drawQuiz(geo);
      const lay = splitLayout(surface.width, surface.height, 0.64);
      drawCards(surface.g, ctx.theme, lay.col, cards(lay.wide));
    },
  };
}
