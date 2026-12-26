/**
 * Ansicht „Zerteilungsgrad“: Eisen bzw. Holz als Block, Späne, Wolle/Mehl
 * und Pulver/Staub in der Brennerflamme (Stoff), Querschnitt mit
 * Oberflächenteilchen und Sauerstoff (Teilchen), Würfel-Zerteilung,
 * Oberflächen-Balken und Tabelle (Symbol).
 */
import { roundRect, withAlpha, type Formatter, type Rect } from '../../../sim-core';
import { drawGasBurner, mixColor } from '../../../sim-core/chem';
import { benchBox, drawBench } from './bench';
import { card, cardTitle, clipTo, label, measure, paragraph, plaque, statusLine, table, wrap, type View } from './common';
import { superscript } from './format';
import { behaviour, burnDuration, burnedFraction, hash, pieces, SIZES, surface, surfaceShare, type Behaviour, type MaterialId } from './model';
import { drawMetal, drawMol, zoomCircle } from './particles';

export interface SplitView {
  mat: MaterialId;
  /** Kantenlänge (cm) */
  a: number;
  /** Sekunden in der Flamme */
  t: number;
  numbers: boolean;
  simple: boolean;
}

/** Dauer der Beobachtung (s) */
export const SPLIT_T_MAX = 20;

const IRON = '#8a8f96';
const WOOD = '#c8975c';

export function drawSplit(v: View, r: Rect, s: SplitView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.5);
  // gestapelt: die untere Karte bekommt die Höhe, die Tabelle und Erklärung brauchen (die obere mindestens 130)
  const leftH = narrow ? Math.max(130, Math.min(Math.round(r.h * 0.46), r.h - 3 * pad - surfaceNeed(v, r.w - 2 * pad - 32, s))) : r.h - 2 * pad;
  const left: Rect = { x: pad, y: pad, w: leftW, h: leftH };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawBurnerScene(v, left, s));
  clipTo(v, right, () => drawSurface(v, right, s, narrow));
}

/** Name der Probe für Stoff und Kantenlänge */
export function sampleKey(mat: MaterialId, a: number): string {
  const i = Math.max(0, SIZES.findIndex((x) => Math.abs(x - a) < 1e-12));
  return `sample_${mat}_${i}`;
}

function drawBurnerScene(v: View, r: Rect, s: SplitView): void {
  const g = v.g;
  card(v, r, v.th.series[1]);
  const y0 = cardTitle(v, r, v.tr('splitTitle'), v.th.series[1]);
  const beh = behaviour(s.mat, s.a);
  const burned = burnedFraction(s.mat, s.a, s.t);
  const status = v.tr(`beh_${beh}`);
  const statusColor = beh === 'gluehen' ? v.th.muted : beh === 'verpuffung' || beh === 'funken' ? v.th.series[1] : v.th.series[2];
  const bottom = r.y + r.h - 34 - (statusLine(v, r, status, statusColor, false) - 1) * 16;
  const base = bottom - 8;
  drawBench(v, benchBox(r, y0), base);
  const bh = Math.min(210, (base - y0) * 0.54);
  const bx = r.x + r.w * (r.w < 420 ? 0.33 : 0.36);
  const geo = drawGasBurner(g, { x: bx, y: base, h: bh, theme: v.th, air: 1, flame: bh * 0.6, time: v.time, hose: -1, image: v.image('bunsenbrenner') });
  const hot = { x: bx, y: geo.hottest };
  const col = s.mat === 'eisen' ? IRON : WOOD;
  const ash = s.mat === 'eisen' ? '#2f3238' : '#4a4038';
  const glow = s.t > 0.5;
  const size = Math.max(36, Math.min(84, r.w * 0.2, bh * 0.5));
  /** Maß der Probe: Striche und Körner wachsen mit */
  const u = size / 60;
  const done = burned >= 1;
  // Funken und Feuerball bleiben unter der Überschrift
  g.save();
  g.beginPath();
  g.rect(r.x + 3, y0 - 4, r.w - 6, r.y + r.h - y0);
  g.clip();
  g.save();
  if (s.a >= 1) {
    // Nagel bzw. Klotz in der Tiegelzange
    if (s.mat === 'eisen') {
      g.fillStyle = col;
      g.fillRect(hot.x - size * 0.9, hot.y - 3 * u, size * 1.4, 6 * u);
      g.fillRect(hot.x - size * 0.9, hot.y - 7 * u, 4 * u, 14 * u);
      if (glow) {
        g.fillStyle = withAlpha('#ff5a1f', 0.75);
        g.fillRect(hot.x + size * 0.1, hot.y - 3 * u, size * 0.4, 6 * u);
      }
    } else {
      const k = 1 - burned * 0.85;
      g.fillStyle = mixColor(col, ash, Math.min(1, s.t / 30));
      g.fillRect(hot.x - (size * k) / 2, hot.y - (size * k) / 2, size * k, size * k);
      g.strokeStyle = withAlpha(v.th.text, 0.4);
      g.strokeRect(hot.x - (size * k) / 2, hot.y - (size * k) / 2, size * k, size * k);
    }
  } else if (s.a >= 0.1) {
    // Späne
    for (let i = 0; i < 12; i++) {
      if (hash(i * 3) < burned) continue;
      g.save();
      g.translate(hot.x + (hash(i) - 0.5) * size, hot.y + (hash(i * 5) - 0.5) * size * 0.5);
      g.rotate(hash(i * 7) * Math.PI);
      g.fillStyle = glow && beh !== 'gluehen' ? '#ff8c42' : col;
      g.fillRect(-7 * u, -1.6 * u, 14 * u, 3.2 * u);
      g.restore();
    }
  } else if (s.a >= 0.01) {
    // Eisenwolle bzw. Sägemehl
    g.lineWidth = u;
    for (let i = 0; i < 26; i++) {
      if (hash(i * 3) < burned) continue;
      const x = hot.x + (hash(i) - 0.5) * size * 1.3;
      const y = hot.y + (hash(i * 5) - 0.5) * size * 0.6;
      g.strokeStyle = glow ? (hash(i + 9) > 0.5 ? '#ff8c42' : '#ffd27a') : col;
      g.beginPath();
      if (s.mat === 'eisen') {
        g.moveTo(x - 10 * u, y);
        g.bezierCurveTo(x - 4 * u, y - 8 * u, x + 4 * u, y + 8 * u, x + 10 * u, y);
        g.stroke();
      } else {
        g.fillStyle = g.strokeStyle;
        g.arc(x, y, 1.6 * u, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else {
    // Pulver bzw. Staub wird in die Flamme gestreut
    for (let i = 0; i < 40; i++) {
      const life = (v.still ? hash(i) : (v.time * 0.8 + hash(i)) % 1);
      const x = hot.x - size + life * size * 2 + (hash(i * 7) - 0.5) * 10;
      const y = hot.y + (-20 + Math.sin(life * Math.PI) * -30 + (hash(i * 3) - 0.5) * 30) * u;
      g.fillStyle = s.t > 0 && life > 0.4 ? (beh === 'funken' ? '#ffd27a' : '#ff8c42') : col;
      g.beginPath();
      g.arc(x, y, (s.t > 0 && life > 0.4 ? 1.8 : 1.3) * u, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  drawEffect(v, hot, beh, s, size);
  g.restore();
  if (done && s.a >= 0.01 && s.a < 0.1) {
    // links neben der Probe, damit das Wort nicht auf dem Brenner liegt
    const text = v.tr('leftover');
    const x = Math.max(r.x + 14, hot.x - size * 0.75 - measure(v, text, 11) - 6);
    plaque(v, text, x, hot.y + size * 0.2 + 9, { color: v.th.muted });
  }
  // Teilchen-Zoom: Querschnitt eines Stücks, Beschriftung darunter
  const zr = Math.min(84, r.w * 0.19, (base - y0 - 20) / 2);
  if (r.w > 270) {
    const zx = r.x + r.w - zr - 12;
    const zt = v.tr('zoomSurface');
    const half = measure(v, zt, 11) / 2 + 6;
    // nicht über den rechten Kartenrand hinausschieben
    const tx = Math.min(zx, r.x + r.w - 8 - half);
    // Lupe möglichst auf Höhe der Probe, dann läuft die Hilfslinie nicht durch die Beschriftung
    const zy = Math.max(y0 + zr + 2, Math.min(hot.y, base + 2 - zr - 20));
    zoomCircle(v, zx, zy, zr, (box) => drawCross(v, box, s), { x: hot.x + size * 0.45, y: hot.y });
    plaque(v, zt, tx, zy + zr + 13, { align: 'center', color: v.th.muted });
  }
  plaque(v, v.tr(sampleKey(s.mat, s.a)), r.x + 16, y0 + 10, { size: 12, weight: 600 });
  statusLine(v, r, status, statusColor);
}

/** Funken, Flammen oder Feuerball je nach Verhalten */
function drawEffect(v: View, p: { x: number; y: number }, beh: Behaviour, s: SplitView, size: number): void {
  if (s.t <= 0) return;
  const g = v.g;
  const active = burnDuration(s.mat, s.a);
  const going = active !== null && s.t < active + 0.5;
  g.save();
  if (beh === 'funken' && going) {
    g.strokeStyle = '#ffd27a';
    g.lineWidth = 1.4;
    for (let i = 0; i < 30; i++) {
      const a = hash(i * 13 + Math.floor(v.time * 8)) * Math.PI * 2;
      const d = size * (0.5 + hash(i * 3 + Math.floor(v.time * 8)) * 1.4);
      g.beginPath();
      g.moveTo(p.x + Math.cos(a) * d * 0.6, p.y + Math.sin(a) * d * 0.6);
      g.lineTo(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d);
      g.stroke();
    }
  } else if (beh === 'verpuffung' && going) {
    const k = Math.min(1, s.t / Math.max(0.05, active ?? 0.2));
    const rad = size * (0.8 + 1.6 * k);
    const grad = g.createRadialGradient(p.x, p.y - 10, 0, p.x, p.y - 10, rad);
    grad.addColorStop(0, withAlpha('#fff3b0', 0.95));
    grad.addColorStop(0.5, withAlpha('#ffa03a', 0.7));
    grad.addColorStop(1, withAlpha('#ff5a1f', 0));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(p.x, p.y - 10, rad, 0, Math.PI * 2);
    g.fill();
  } else if (beh === 'brennt' && going) {
    g.fillStyle = withAlpha('#ffb347', 0.35);
    g.beginPath();
    g.ellipse(p.x, p.y - size * 0.4, size * 0.5, size * 0.7, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Querschnitt: Teilchen im Gitter; außen liegende reagieren mit O₂ */
function drawCross(v: View, b: Rect, s: SplitView): void {
  const k = Math.max(0, SIZES.findIndex((x) => Math.abs(x - s.a) < 1e-12));
  // je feiner, desto kleiner die Stücke im Ausschnitt
  const n = [9, 5, 3, 2][k]!;
  const blocks = [1, 2, 3, 5][k]!;
  const cell = (b.w * 0.6) / (blocks * n + (blocks - 1) * 1.2);
  const rr = cell * 0.45;
  const col = s.mat === 'eisen' ? IRON : WOOD;
  const startX = b.x + b.w / 2 - (blocks * n * cell + (blocks - 1) * 1.2 * cell) / 2;
  const startY = b.y + b.h / 2 - (blocks * n * cell + (blocks - 1) * 1.2 * cell) / 2;
  const burned = burnedFraction(s.mat, s.a, s.t);
  for (let bi = 0; bi < blocks; bi++) {
    for (let bj = 0; bj < blocks; bj++) {
      const ox = startX + bi * (n + 1.2) * cell;
      const oy = startY + bj * (n + 1.2) * cell;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const edge = i === 0 || j === 0 || i === n - 1 || j === n - 1;
          const reacted = edge && s.t > 0 && hash(i * 31 + j * 7 + bi * 3 + bj) < Math.max(0.3, burned);
          drawMetal(v, ox + (i + 0.5) * cell, oy + (j + 0.5) * cell, rr, reacted ? mixColor(col, '#2f3238', 0.6) : col, edge ? 1 : 0.55);
        }
      }
    }
  }
  // Sauerstoffmoleküle um die Stücke
  for (let i = 0; i < 10; i++) {
    const a = hash(i * 9) * Math.PI * 2 + (v.still ? 0 : v.time * 0.3);
    const d = b.w * (0.36 + hash(i) * 0.1);
    drawMol(v, b.x + b.w / 2 + Math.cos(a) * d, b.y + b.h / 2 + Math.sin(a) * d, 'o2', Math.max(2.5, rr * 0.8), a);
  }
}

/** Kantenlänge als Text */
export function sizeText(fmt: Formatter, a: number): string {
  if (a >= 1) return `${fmt.num(a, 0)} cm`;
  if (a >= 0.1) return `${fmt.num(a * 10, 0)} mm`;
  return `${fmt.num(a * 10, a >= 0.01 ? 1 : 2)} mm`;
}

/** Höhe, die die Karte „Zerteilen und Oberfläche“ am Handy braucht (Würfel, Balken, Tabelle, Erklärung in 11 px) */
function surfaceNeed(v: View, w: number, s: SplitView): number {
  const txt = v.tr(s.simple ? 'splitSimple' : 'splitRule', { p: v.fmt.num(surfaceShare(10) * 100, 0) });
  const table = s.numbers && !s.simple ? 5 * 17 + 10 : 0;
  return 39 + Math.round(40 * 1.35) + 24 + 12 + SIZES.length * 16 + 4 + (table ? 5 * 15 + 4 : 0) + wrap(v, txt, w, 11).length * 14 + 8;
}

function drawSurface(v: View, r: Rect, s: SplitView, tight: boolean): void {
  const g = v.g;
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('surfTitle'), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const k = Math.max(0, SIZES.findIndex((x) => Math.abs(x - s.a) < 1e-12));
  // Würfel: ganz und zerteilt (schematisch, höchstens 4 × 4 × 4)
  const cubeS = Math.min(90, w * 0.24, tight ? 40 : r.h * 0.18, r.w < 520 ? 50 : 90);
  const split = [1, 2, 3, 4][k]!;
  drawCube(v, x0 + 10, y + 12, cubeS, 1, v.th.series[4]!);
  label(v, '→', x0 + cubeS * 1.55 + 12, y + 12 + cubeS * 0.55, { size: 18, color: v.th.muted, align: 'center' });
  drawCube(v, x0 + cubeS * 1.9 + 12, y + 12, cubeS, split, v.th.series[4]!);
  // Hinweis rechts der Würfel – nur wenn er dort ganz Platz hat (sonst lag er über dem Würfel)
  if (x0 + cubeS * 3.3 + 18 + measure(v, v.tr('cubeNote'), 11) <= x0 + w) label(v, v.tr('cubeNote'), x0 + cubeS * 3.3 + 18, y + 18, { size: 11, color: v.th.muted });
  y += cubeS * 1.35 + (tight ? 24 : 22);
  // Balken der Oberfläche (logarithmisch)
  const barH = tight ? 13 : r.w < 520 ? 16 : 18;
  const barGap = tight ? 3 : r.w < 520 ? 4 : 6;
  const maxW = w - 130;
  label(v, v.tr('barTitle'), x0, y, { size: 11.5, weight: 600 });
  y += 12;
  SIZES.forEach((a, i) => {
    const S = surface(a);
    const bw = Math.max(4, (maxW * (Math.log10(S) - Math.log10(3))) / (Math.log10(6000) - Math.log10(3)));
    const yy = y + i * (barH + barGap);
    const on = i === k;
    label(v, sizeText(v.fmt, a), x0, yy + barH / 2, { size: 11, color: on ? v.th.text : v.th.muted, weight: on ? 650 : 400 });
    g.save();
    g.fillStyle = on ? v.th.series[4]! : withAlpha(v.th.series[4]!, 0.3);
    roundRect(g, x0 + 62, yy, bw, barH, 3);
    g.fill();
    g.restore();
    label(v, `${v.fmt.num(S, 0)} cm²`, x0 + 68 + bw, yy + barH / 2, { size: 11, color: on ? v.th.text : v.th.muted });
  });
  y += SIZES.length * (barH + barGap) + (tight ? 4 : 10);
  if (s.numbers && !s.simple) {
    const S = surface(s.a);
    const n = pieces(s.a);
    const d = burnDuration(s.mat, s.a);
    const rows = [
      [v.tr('rowEdge'), sizeText(v.fmt, s.a)],
      [v.tr('rowPieces'), n >= 1e6 ? `10${superscript(Math.round(Math.log10(n)))}` : v.fmt.num(n, 0)],
      [v.tr('rowSurf'), `${v.fmt.num(S, 0)} cm²`],
      [v.tr('rowDur'), d === null ? v.tr('noSustain') : `${v.fmt.num(d, d < 1 ? 2 : 1)} s`],
    ];
    y += table(v, x0, y, w, [0, 0.55], [v.tr('colQty'), v.tr('colVal')], rows, { size: 11.5, rowH: tight ? 15 : 17, align: ['left', 'right'] }) + (tight ? 4 : 8);
  }
  paragraph(v, v.tr(s.simple ? 'splitSimple' : 'splitRule', { p: v.fmt.num(surfaceShare(10) * 100, 0) }), x0, y, w, { size: tight ? 11 : 11.5, lineHeight: tight ? 14 : 15, color: v.th.muted, maxLines: Math.floor((r.y + r.h - y - 6) / (tight ? 14 : 15)), whole: true });
}

/** Würfel in Schrägansicht, in n × n × n Teilwürfel zerlegt */
function drawCube(v: View, x: number, y: number, s: number, n: number, color: string): void {
  const g = v.g;
  const d = s * 0.35;
  const front: [number, number][] = [
    [x, y + d],
    [x + s, y + d],
    [x + s, y + d + s],
    [x, y + d + s],
  ];
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  const face = (pts: [number, number][], alpha: number) => {
    g.fillStyle = withAlpha(color, alpha);
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fill();
    g.stroke();
  };
  face(front, 0.35);
  face([[x, y + d], [x + d, y], [x + s + d, y], [x + s, y + d]], 0.22);
  face([[x + s, y + d], [x + s + d, y], [x + s + d, y + s], [x + s, y + d + s]], 0.5);
  // Schnittlinien
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  for (let i = 1; i < n; i++) {
    const f = i / n;
    g.beginPath();
    g.moveTo(x + s * f, y + d);
    g.lineTo(x + s * f, y + d + s);
    g.moveTo(x, y + d + s * f);
    g.lineTo(x + s, y + d + s * f);
    g.moveTo(x + s * f, y + d);
    g.lineTo(x + s * f + d, y);
    g.moveTo(x + s + d * f, y + d - d * f);
    g.lineTo(x + s + d * f, y + d - d * f + s);
    g.moveTo(x + d * f, y + d - d * f);
    g.lineTo(x + s + d * f, y + d - d * f);
    g.moveTo(x + s, y + d + s * f);
    g.lineTo(x + s + d, y + s * f);
    g.stroke();
  }
  g.restore();
}
