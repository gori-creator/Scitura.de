/**
 * Ansicht „Gleichgewicht“: Polyester bzw. Polyamid im Rundkolben mit
 * Wasserabscheider. Je mehr Wasser entfernt wird, desto weiter liegt das
 * Gleichgewicht auf der Seite der Verknüpfungen und desto länger werden die
 * Ketten: X̄ₙ = 1 + √(K / w).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawVessel, drawWaterMolecule, glassColors, mixColor } from '../../../sim-core/chem';
import { axes, benchTop, card, cardTitle, clipTo, dot, footShadow, label, paragraph, polyline, table, type View } from './common';
import { sciText } from './format';
import { equilibriumConversion, equilibriumDegree, hash, repeatMass, SYSTEMS, type SystemId } from './model';

export interface EqView {
  system: SystemId;
  /** Anteil des gebildeten Wassers, der im Kolben bleibt (1 = geschlossen) */
  w: number;
  numbers: boolean;
  simple: boolean;
}

/** Restwasser-Stufen für den Regler (Anteil) */
export const WATER_LEVELS = [1, 0.1, 0.01, 0.001, 0.0001] as const;

export function drawEquilibrium(v: View, r: Rect, s: EqView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.44);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.38) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawFlask(v, left, s));
  clipTo(v, right, () => drawCurve(v, right, s));
}

function drawFlask(v: View, r: Rect, s: EqView): void {
  const g = v.g;
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, v.tr(`sys_${s.system}`), v.th.series[2]);
  const K = SYSTEMS[s.system];
  const p = equilibriumConversion(K, s.w);
  const xn = equilibriumDegree(K, s.w);
  const inner: Rect = { x: r.x + 12, y: y0 + 4, w: r.w - 24, h: r.y + r.h - y0 - 40 };
  const floor = inner.y + inner.h;
  // Heizpilz mit Rundkolben
  const R = Math.min(inner.w * 0.2, (inner.h - 14) / 4.4, 80);
  const fx = inner.x + R + 14;
  const table = floor - 5;
  const base = R * 0.34;
  const fy = table - base - R;
  const nw = R * 0.24;
  const neckTop = fy - R * 1.9;
  const tx = fx + R * 1.4;
  const tTop = neckTop + 6;
  const tBot = fy + R * 0.2;
  benchTop(v, inner.x, inner.x + inner.w, table);
  footShadow(v, fx, table, R * 1.25);
  footShadow(v, tx + R * 0.34, table, R * 0.45);
  const metal = (x0: number, x1: number) => {
    const grad = g.createLinearGradient(x0, 0, x1, 0);
    grad.addColorStop(0, mixColor(v.th.text, v.th.bg, v.th.dark ? 0.75 : 0.35));
    grad.addColorStop(0.35, mixColor(v.th.text, v.th.bg, v.th.dark ? 0.35 : 0.75));
    grad.addColorStop(1, mixColor(v.th.text, v.th.bg, v.th.dark ? 0.7 : 0.4));
    return grad;
  };
  // Stativ hinter dem Abscheider mit Klemme
  const sx = tx + R * 0.34;
  g.save();
  g.fillStyle = metal(sx - 2.5, sx + 2.5);
  g.fillRect(sx - 2.5, tTop - R * 0.6, 5, table - tTop + R * 0.6);
  g.fillStyle = metal(sx - R * 0.35, sx + R * 0.35);
  roundRect(g, sx - R * 0.35, table - 6, R * 0.7, 6, 2);
  g.fill();
  g.fillStyle = metal(tx, sx + 4);
  roundRect(g, tx, tTop + R * 0.12, sx - tx + 4, 6, 2);
  g.fill();
  g.restore();
  // Heizpilz: Schale mit Heizgewebe auf einem Sockel mit Drehknopf
  g.save();
  g.fillStyle = metal(fx - R * 1.2, fx + R * 1.2);
  g.beginPath();
  g.moveTo(fx - R * 1.2, fy + R * 0.3);
  g.bezierCurveTo(fx - R * 1.2, fy + R * 1.1, fx - R * 0.8, table - 2, fx - R * 0.75, table);
  g.lineTo(fx + R * 0.75, table);
  g.bezierCurveTo(fx + R * 0.8, table - 2, fx + R * 1.2, fy + R * 1.1, fx + R * 1.2, fy + R * 0.3);
  g.closePath();
  g.fill();
  g.fillStyle = mixColor(v.th.series[3]!, v.th.bg, v.th.dark ? 0.55 : 0.45);
  g.beginPath();
  g.ellipse(fx, fy + R * 0.3, R * 1.12, R * 0.2, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Schmelze: je länger die Ketten, desto zäher (dunkler, glatter)
  const visc = Math.min(1, Math.log10(xn) / 2.5);
  const melt = mixColor(mixColor(v.th.bg, v.th.series[3]!, 0.3), v.th.series[3]!, visc * 0.75);
  // Rundkolben aus Glas: Kugel mit Hals als Profil von unten nach oben
  const profile: [number, number][] = [[R * 0.18, 0]];
  const joint = Math.PI - Math.asin(nw / R);
  for (let i = 1; i <= 22; i++) {
    const a = 0.18 + ((joint - 0.18) * i) / 22;
    profile.push([R * Math.sin(a), R * (1 - Math.cos(a))]);
  }
  profile.push([nw, fy + R - neckTop]);
  drawVessel(g, profile, { x: fx, y: fy + R, theme: v.th, fillHeight: R * 1.1, liquid: melt, shadow: false });
  // Blasen (Wasserdampf), weniger je zäher
  if (!v.still) {
    g.save();
    g.beginPath();
    g.arc(fx, fy, R - 2, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = withAlpha(v.th.dark ? v.th.text : v.th.bg, 0.7);
    const n = Math.round(10 * (1 - visc) + 2);
    for (let i = 0; i < n; i++) {
      const ph = (v.time * (0.4 + hash(i) * 0.4) + hash(i + 5)) % 1;
      g.beginPath();
      g.arc(fx + (hash(i * 7) - 0.5) * R * 1.4, fy + R * 0.8 - ph * R * 0.9, 1.5 + hash(i * 3) * 2, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  const glass = glassColors(v.th);
  /** Glasrohr entlang eines Linienzugs: Kante, Glas, Glanzlicht */
  const tube = (pts: [number, number][], width: number) => {
    g.save();
    g.lineJoin = 'round';
    for (const [w2, color, dy] of [
      [width, glass.edge, 0],
      [width - 3, mixColor(glass.tint, v.th.bg, 0.45), 0],
      [width * 0.18, glass.shine, -width * 0.2],
    ] as const) {
      g.strokeStyle = color;
      g.lineWidth = w2;
      g.beginPath();
      pts.forEach(([px, py], i) => (i ? g.lineTo(px + dy, py + dy) : g.moveTo(px + dy, py + dy)));
      g.stroke();
    }
    g.restore();
  };
  // Seitenrohr zum Abscheider
  tube([[fx + nw, neckTop + 10], [tx - nw, neckTop + 10]], Math.max(7, nw * 0.7));
  // Rückflusskühler auf dem Abscheider: Innenrohr mit Kühlmantel und Schlauchanschlüssen
  tube([[tx, tTop], [tx, tTop - R * 1.25]], Math.max(7, nw));
  g.save();
  const water = v.th.series[0]!;
  g.fillStyle = withAlpha(water, v.th.dark ? 0.28 : 0.2);
  roundRect(g, tx - nw * 1.3, tTop - R * 1.1, nw * 2.6, R * 0.9, nw * 0.8);
  g.fill();
  g.strokeStyle = glass.edge;
  g.lineWidth = 1.5;
  g.stroke();
  g.fillStyle = glass.shine;
  roundRect(g, tx - nw * 1.0, tTop - R * 1.04, Math.max(2, nw * 0.3), R * 0.78, 2);
  g.fill();
  g.fillStyle = withAlpha(water, 0.85);
  for (const yy of [tTop - R * 0.98, tTop - R * 0.4]) g.fillRect(tx - nw * 1.3 - 6, yy, 6, 5);
  g.restore();
  // Sammelrohr mit gesammeltem Wasser (Anteil des gebildeten Wassers, der entfernt wurde)
  const removed = p * (1 - s.w);
  const tubeProfile: [number, number][] = [
    [2, 0],
    [nw * 0.7, 2],
    [nw, nw * 0.7],
    [nw, tBot - tTop],
  ];
  drawVessel(g, tubeProfile, { x: tx, y: tBot, theme: v.th, fillHeight: Math.min(1, removed) * (tBot - tTop - 8), liquid: v.th.series[5] ?? water, rim: false, shadow: false });
  // Hahn
  tube([[tx, tBot], [tx, tBot + 16]], 6);
  g.save();
  g.fillStyle = v.th.series[1]!;
  roundRect(g, tx - 8, tBot + 5, 16, 5, 2);
  g.fill();
  g.restore();
  // rechts neben der Stativstange, sonst liefe sie durch das Wort
  label(v, v.tr('trap'), Math.max(tx + nw, tx + R * 0.34 + 2.5) + 6, (tTop + tBot) / 2, { size: 11, color: v.th.muted });
  label(v, v.tr('melt'), fx, fy + R * 0.45, { size: 10.5, color: v.th.text, align: 'center', halo: true });
  // Teilchen-Zoom oben rechts neben dem Kühler: Ketten aus Bausteinen, Wassermoleküle
  const zR = Math.min(64, (inner.x + inner.w - (tx + nw * 1.3 + 10)) / 2 - 2, (tTop + tBot) / 2 - inner.y - 24);
  if (zR >= 26) drawZoom(v, inner.x + inner.w - zR - 2, inner.y + zR + 4, zR, p, s.w);
  label(v, v.tr('flaskCaption', { w: v.fmt.num(s.w * 100, s.w >= 0.01 ? 0 : s.w >= 0.001 ? 1 : 2) }), r.x + 14, r.y + r.h - 14, { size: 11.5, color: v.th.muted });
}

/** Zoom: Bausteine (Kugelpaare) zu Ketten verbunden, Wassermoleküle als Punkte */
function drawZoom(v: View, x: number, y: number, R: number, p: number, w: number): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.clip();
  // Raster aus 5 Reihen; je X̄ₙ Bausteine bilden eine Kette (Lücke = Kettenende)
  const len = Math.max(1, Math.round(1 / Math.max(0.02, 1 - p)));
  const step = R * 0.17;
  const perRow = Math.floor((1.6 * R) / step);
  for (let row = 0; row < 5; row++) {
    const py = y - R * 0.62 + row * R * 0.27;
    for (let i = 0; i < perRow; i++) {
      const idx = row * perRow + i;
      const px = x - 0.8 * R + step * (i + 0.5);
      if (i < perRow - 1 && (idx + 1) % len !== 0) {
        g.strokeStyle = v.th.series[2]!;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + step, py);
        g.stroke();
      }
      g.fillStyle = idx % 2 === 0 ? v.th.series[0]! : v.th.series[1]!;
      g.beginPath();
      g.arc(px, py, step * 0.32, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Wasser: Anteil, der im Kolben bleibt
  const water = Math.round(12 * p * w + (w < 1 ? 0 : 2));
  for (let i = 0; i < water; i++) {
    const px = x + (hash(i * 13) - 0.5) * R * 1.5;
    const py = y + R * 0.75 - hash(i * 7) * R * 0.3;
    drawWaterMolecule(g, { x: px, y: py, radius: 2.5, angle: i * 0.6, colors: v.colors, theme: v.th });
  }
  g.restore();
  g.save();
  g.strokeStyle = withAlpha(v.th.axis, 0.8);
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(x, y, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

function drawCurve(v: View, r: Rect, s: EqView): void {
  card(v, r, v.th.series[4]);
  const y = cardTitle(v, r, v.tr('eqTitle'), v.th.series[4]);
  const K = SYSTEMS[s.system];
  const infoH = s.simple ? 74 : s.numbers ? 180 : 96;
  // x: verbliebenes Wasser logarithmisch von 100 % bis 0,01 %; y: X̄ₙ logarithmisch
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - infoH }, {
    x0: 0,
    x1: 4,
    y1: 3,
    xTicks: [0, 1, 2, 3, 4],
    yTicks: [0, 1, 2, 3],
    xLabel: v.tr('axisWater'),
    yLabel: v.tr('axisXn'),
    xFmt: (x) => `${v.fmt.num(100 * Math.pow(10, -x), x <= 2 ? 0 : x - 2)} %`,
    yFmt: (n) => v.fmt.num(Math.pow(10, n), 0),
    padLeft: 40,
  });
  for (const sys of ['ester', 'amid'] as const) {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 80; i++) {
      const lx = (4 * i) / 80;
      pts.push([lx, Math.min(3, Math.log10(equilibriumDegree(SYSTEMS[sys], Math.pow(10, -lx))))]);
    }
    const on = sys === s.system;
    polyline(v, ax, pts, on ? v.th.series[4]! : withAlpha(v.th.muted, 0.8), { width: on ? 2.6 : 1.6, dash: on ? undefined : [6, 5] });
    const last = pts[Math.round(pts.length * 0.15)]!;
    label(v, v.tr(`curve_${sys}`), ax.X(last[0]) + 4, ax.Y(last[1]) - 10, { size: 10.5, color: on ? v.th.series[4] : v.th.muted, halo: true });
  }
  const lw = -Math.log10(s.w);
  const xn = equilibriumDegree(K, s.w);
  dot(v, ax.X(lw), ax.Y(Math.min(3, Math.log10(xn))), v.th.series[4]!, 5, true);
  // Kennzahlen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 8;
  const p = equilibriumConversion(K, s.w);
  label(v, v.tr('eqNow', { x: v.fmt.num(xn, xn < 10 ? 1 : 0), p: v.fmt.num(p * 100, 1) }), x0, ty + 4, { size: 13, weight: 650 });
  ty += 20;
  if (s.simple) {
    paragraph(v, v.tr('eqSimple'), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 3, whole: true });
    return;
  }
  if (s.numbers) {
    const mRep = repeatMass(s.system === 'ester' ? 'pet' : 'pa66');
    const rows = [
      ['K', v.fmt.num(K, 0)],
      [v.tr('rowRest'), s.w >= 0.001 ? `${v.fmt.num(s.w * 100, s.w >= 0.01 ? 0 : 1)} %` : sciText(v, s.w, 0)],
      ['p / (1 − p) = √(K / w)', v.fmt.num(Math.sqrt(K / s.w), 1)],
      [v.tr('rowMn', { s: s.system === 'ester' ? 'PET' : 'PA 6,6' }), `${v.fmt.num(Math.round(((xn / 2) * mRep) / 10) * 10, 0)} g/mol`],
    ];
    ty += table(v, x0, ty - 2, w, [0, 0.62], [v.tr('colQty'), v.tr('colVal')], rows, { size: 11.5, rowH: 19, align: ['left', 'right'] }) + 6;
  }
  paragraph(v, v.tr('eqRule'), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 3, whole: true });
}
