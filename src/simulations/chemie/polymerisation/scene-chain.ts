/**
 * Ansicht „Kettenwachstum“: Teilchenbild mit Monomeren, Initiatormolekülen,
 * wachsenden Ketten (Radikal am Ende leuchtet) und abgebrochenen Ketten;
 * rechts das Histogramm der Kettenlängen mit Umsatz und mittlerem
 * Polymerisationsgrad.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawSphere } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, font, label, paragraph, ticks, wrap, type View } from './common';
import { chainStateAt, hash, histogram, INITIATOR_LEVELS, meanLength, PARTICLES, type ChainRun, type InitiatorLevel } from './model';

export interface ChainView {
  run: ChainRun;
  level: InitiatorLevel;
  t: number;
  numbers: boolean;
  simple: boolean;
}

/** Lage eines freien Monomers (0…1) */
export function monomerSpot(i: number): { x: number; y: number } {
  return { x: 0.03 + hash(i * 3 + 1) * 0.94, y: 0.03 + hash(i * 7 + 5) * 0.94 };
}

/** Punkte einer Kette: Zufallsweg ab einem Startpunkt (0…1), Schrittweite d */
export function chainPath(seed: number, n: number, d: number): { x: number; y: number }[] {
  let x = 0.1 + hash(seed * 11 + 2) * 0.8;
  let y = 0.1 + hash(seed * 13 + 4) * 0.8;
  let a = hash(seed * 17 + 6) * Math.PI * 2;
  const pts = [{ x, y }];
  for (let i = 1; i <= n; i++) {
    a += (hash(seed * 31 + i * 7) - 0.5) * 1.6;
    let nx = x + Math.cos(a) * d;
    let ny = y + Math.sin(a) * d;
    if (nx < 0.02 || nx > 0.98) {
      a = Math.PI - a;
      nx = x + Math.cos(a) * d;
    }
    if (ny < 0.02 || ny > 0.98) {
      a = -a;
      ny = y + Math.sin(a) * d;
    }
    x = Math.min(0.98, Math.max(0.02, nx));
    y = Math.min(0.98, Math.max(0.02, ny));
    pts.push({ x, y });
  }
  return pts;
}

export function drawChain(v: View, r: Rect, s: ChainView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.52);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.5) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawParticles(v, left, s));
  clipTo(v, right, () => drawStats(v, right, s));
}

function drawParticles(v: View, r: Rect, s: ChainView): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  const y0 = cardTitle(v, r, v.tr('chainTitle'), v.th.series[0]);
  const legendH = legendRows(v, r.w - 26) * 15 + 14;
  const box: Rect = { x: r.x + 12, y: y0 + 2, w: r.w - 24, h: r.y + r.h - y0 - legendH - 10 };
  g.save();
  g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.08 : 0.05);
  g.fillRect(box.x, box.y, box.w, box.h);
  g.restore();
  const P = (p: { x: number; y: number }) => ({ x: box.x + p.x * box.w, y: box.y + p.y * box.h });
  const R = Math.max(2.4, Math.min(5, Math.sqrt((box.w * box.h) / PARTICLES) * 0.22));
  const cMono = v.th.dark ? '#8a93a0' : '#a5adb8';
  const cGrow = v.th.series[0]!;
  const cDead = v.th.series[4]!;
  const cRad = v.th.series[1]!;
  const cIni = v.th.series[3]!;
  const jitter = (i: number) => (v.still ? 0 : Math.sin(v.time * 2 + i) * 1.2);
  // freie Monomere
  for (let i = 0; i < PARTICLES; i++) {
    if (s.run.used[i]! <= s.t) continue;
    const p = P(monomerSpot(i));
    drawSphere(g, p.x + jitter(i), p.y + jitter(i + 3), R, cMono, { dark: v.th.dark });
  }
  // nicht zerfallene Initiatormoleküle (Hantel)
  const st = chainStateAt(s.run, s.level, s.t);
  for (let k = 0; k < Math.round(st.initiators); k++) {
    const p = P({ x: 0.06 + hash(k * 19 + 3) * 0.88, y: 0.06 + hash(k * 23 + 9) * 0.88 });
    g.save();
    g.strokeStyle = cIni;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(p.x - R * 1.6, p.y);
    g.lineTo(p.x + R * 1.6, p.y);
    g.stroke();
    g.fillStyle = cIni;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.rect(p.x + d * R * 1.6 - R * 0.8, p.y - R * 0.8, R * 1.6, R * 1.6);
      g.fill();
    }
    g.restore();
  }
  // Ketten
  const step = (R * 2.1) / Math.min(box.w, box.h);
  const heads = new Map<number, { x: number; y: number }>();
  s.run.chains.forEach((c, ci) => {
    if (c.start > s.t) return;
    const n = c.adds.filter((x) => x <= s.t).length;
    const dead = c.end !== null && c.end <= s.t;
    const path = chainPath(ci + 1, n, step).map(P);
    heads.set(ci, path[path.length - 1]!);
    g.save();
    g.strokeStyle = withAlpha(dead ? cDead : cGrow, 0.7);
    g.lineWidth = R * 0.8;
    g.lineJoin = 'round';
    g.beginPath();
    path.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.stroke();
    g.restore();
    path.slice(1).forEach((p) => drawSphere(g, p.x, p.y, R * 0.9, dead ? cDead : cGrow, { dark: v.th.dark }));
    // Initiatorbruchstück am Anfang
    const a = path[0]!;
    g.save();
    g.fillStyle = cIni;
    g.fillRect(a.x - R * 0.8, a.y - R * 0.8, R * 1.6, R * 1.6);
    g.restore();
    if (!dead) {
      // Radikal am Kettenende
      const h = path[path.length - 1]!;
      const glow = v.still ? 1 : 0.75 + 0.25 * Math.sin(v.time * 6 + ci);
      g.save();
      g.fillStyle = withAlpha(cRad, 0.35 * glow);
      g.beginPath();
      g.arc(h.x, h.y, R * 2.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = cRad;
      g.beginPath();
      g.arc(h.x + R * 0.9, h.y - R * 0.9, R * 0.45, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  });
  // Rekombination: Kettenenden verbunden
  s.run.chains.forEach((c, ci) => {
    if (c.end === null || c.end > s.t || c.partner === null || c.partner < ci) return;
    const a = heads.get(ci);
    const b = heads.get(c.partner);
    if (!a || !b) return;
    g.save();
    g.strokeStyle = withAlpha(cDead, 0.8);
    g.lineWidth = 1.6;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.restore();
  });
  // Legende (bricht in eine zweite Zeile um, wenn die Breite nicht reicht)
  const items: [string, string, boolean][] = [
    [v.tr('legMono'), cMono, false],
    [v.tr('legGrow'), cGrow, false],
    [v.tr('legDead'), cDead, false],
    [v.tr('legRad'), cRad, false],
    [v.tr('legIni'), cIni, true],
  ];
  g.save();
  g.font = font(v, 11);
  const widths = items.map(([t]) => 24 + g.measureText(t).width);
  g.restore();
  const maxX = r.x + r.w - 10;
  let lx = r.x + 16;
  let ly = r.y + r.h - legendH + 6;
  items.forEach(([text, color, sq], i) => {
    if (lx + widths[i]! > maxX && lx > r.x + 16) {
      lx = r.x + 16;
      ly += 15;
    }
    g.save();
    g.fillStyle = color;
    if (sq) g.fillRect(lx, ly - 4, 8, 8);
    else {
      g.beginPath();
      g.arc(lx + 4, ly, 4, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    label(v, text, lx + 12, ly, { size: 11, color: v.th.muted });
    lx += widths[i]!;
  });
}

function drawStats(v: View, r: Rect, s: ChainView): void {
  const g = v.g;
  card(v, r, v.th.series[4]);
  const y = cardTitle(v, r, v.tr('histTitle'), v.th.series[4]);
  const st = chainStateAt(s.run, s.level, s.t);
  // Platz für die Kennzahlen und die Erklärung nach deren Zeilenzahl (höchstens 5 Zeilen)
  const explain = v.tr(s.simple ? 'chainExplainSimple' : 'chainExplain');
  const explainLines = Math.min(5, wrap(v, explain, r.w - 32, 11.5).length);
  const infoH = Math.max(s.simple ? 80 : 104, 44 + explainLines * 11.5 * 1.38 + 8);
  const all = [...st.dead, ...st.growing].filter((x) => x > 0);
  const preview = s.numbers && all.length === 0;
  const end = preview ? chainStateAt(s.run, s.level, Number.MAX_SAFE_INTEGER).dead.filter((x) => x > 0) : [];
  const maxLen = Math.max(20, ...all, ...end);
  const binW = Math.max(2, Math.ceil(maxLen / 12 / 5) * 5);
  const bins = Math.ceil(maxLen / binW);
  const hDead = histogram(st.dead, binW, bins);
  const hGrow = histogram(st.growing, binW, bins);
  const endHist = histogram(end, binW, bins);
  const yMax = Math.max(4, ...hDead.map((h, i) => h + hGrow[i]!), ...endHist);
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - infoH }, { x1: bins * binW, y1: yMax, xTicks: ticks(bins * binW, 5), yTicks: ticks(yMax, 4).filter((t) => Number.isInteger(t)), xLabel: v.tr('axisLen'), yLabel: v.tr('axisCount'), xFmt: (x) => v.fmt.num(x, 0), yFmt: (n) => v.fmt.num(n, 0), padLeft: 34 });
  for (let i = 0; i < bins; i++) {
    const x1 = ax.X(i * binW) + 1.5;
    const x2 = ax.X((i + 1) * binW) - 1.5;
    const d = hDead[i]!;
    const gr = hGrow[i]!;
    g.save();
    g.fillStyle = v.th.series[4]!;
    g.fillRect(x1, ax.Y(d), x2 - x1, ax.Y(0) - ax.Y(d));
    g.fillStyle = withAlpha(v.th.series[0]!, 0.75);
    g.fillRect(x1, ax.Y(d + gr), x2 - x1, ax.Y(d) - ax.Y(d + gr));
    g.restore();
  }
  // vor dem Start: blasse Vorschau der Verteilung am Ende (nicht, wenn die Zahlenwerte ausgeblendet sind)
  if (preview) {
    g.save();
    g.fillStyle = withAlpha(v.th.series[4]!, 0.22);
    g.strokeStyle = withAlpha(v.th.series[4]!, 0.55);
    g.setLineDash([3, 3]);
    for (let i = 0; i < bins; i++) {
      const x1 = ax.X(i * binW) + 1.5;
      const x2 = ax.X((i + 1) * binW) - 1.5;
      if (!endHist[i]) continue;
      g.fillRect(x1, ax.Y(endHist[i]!), x2 - x1, ax.Y(0) - ax.Y(endHist[i]!));
      g.strokeRect(x1, ax.Y(endHist[i]!), x2 - x1, ax.Y(0) - ax.Y(endHist[i]!));
    }
    g.restore();
    label(v, v.lang === 'de' ? 'Vorschau' : 'Preview', ax.right - 4, ax.top + 6, { size: 11.5, color: v.th.muted, align: 'right', halo: true });
  }
  const mean = meanLength(st);
  if (mean > 0 && s.numbers) {
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.setLineDash([5, 4]);
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(ax.X(mean), ax.top);
    g.lineTo(ax.X(mean), ax.bottom);
    g.stroke();
    g.restore();
    label(v, `P̄ₙ = ${v.fmt.num(mean, 0)}`, ax.X(mean) + 5, ax.top + 6, { size: 11.5, color: v.th.series[1], weight: 650, halo: true });
  }
  // Kennzahlen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 8;
  label(v, v.tr('chainNow', { x: v.fmt.num((st.consumed / PARTICLES) * 100, 0), k: st.dead.length + st.growing.length, r: st.radicals }), x0, ty + 4, { size: 12.5, weight: 650 });
  ty += 20;
  label(v, v.tr('iniLine', { a: Math.round(st.initiators), b: INITIATOR_LEVELS[s.level] }), x0, ty + 2, { size: 12, color: v.th.muted });
  ty += 16;
  paragraph(v, explain, x0, ty, w, { size: 11.5, color: v.th.muted, maxLines: explainLines });
}

/** Zahl der Zeilen der Legende bei Breite w */
function legendRows(v: View, w: number): number {
  const g = v.g;
  g.save();
  g.font = font(v, 11);
  let rows = 1;
  let x = 0;
  for (const k of ['legMono', 'legGrow', 'legDead', 'legRad', 'legIni']) {
    const d = 24 + g.measureText(v.tr(k)).width;
    if (x + d > w && x > 0) {
      rows++;
      x = 0;
    }
    x += d;
  }
  g.restore();
  return rows;
}
