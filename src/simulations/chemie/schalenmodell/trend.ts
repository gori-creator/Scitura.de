/**
 * Ansicht „Trend“: erste Ionisierungsenergie über der Ordnungszahl (Z = 1 bis 20,
 * vertieft bis 36), Perioden als Streifen, Alkalimetalle und Edelgase
 * hervorgehoben. Antippen wählt ein Element; daneben sein Schalenmodell und eine
 * kurze Begründung. Vertieft: Atomradius als zweite Reihe und die Knicks.
 */

import { subText, withAlpha } from '../../../sim-core';
import { elementByZ } from '../../../sim-core/chem';
import { drawShellAtom } from './atom';
import { groundShells, numText, periodAndGroup, roman, shellText, SUBSTANCE_COLORS, trendDips, trendPoints, trendReason, type TrendPoint } from './model';
import { card, drawLines, fitBottom, inBox, pill, pillWidth, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface TrendSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  zMax: number;
  selected: number;
  radius: boolean;
  time: number;
  hide: boolean;
  adv: boolean;
  neon: CanvasImageSource | null;
}

export interface TrendHits {
  points: { z: number; x: number; y: number }[];
  plot: Box | null;
}

/** Obergrenze der Achse in kJ/mol. */
export const IE_AXIS_MAX = 2600;
/** Obergrenze der Radius-Achse in pm. */
export const RADIUS_AXIS_MAX = 250;
/** Erste Ordnungszahl jeder Periode (für die Streifen). */
export const PERIOD_STARTS = [1, 3, 11, 19, 37] as const;

export function drawTrendScene(g: CanvasRenderingContext2D, o: TrendSceneOptions): TrendHits {
  const b = o.box;
  const hits: TrendHits = { points: [], plot: null };
  if (o.narrow) {
    const ch = b.h * 0.52;
    drawChart(g, { x: b.x, y: b.y, w: b.w, h: ch }, o, hits);
    drawSide(g, { x: b.x, y: b.y + ch + 10, w: b.w, h: b.h - ch - 10 }, o);
  } else {
    const cw = b.w * 0.63;
    drawChart(g, { x: b.x, y: b.y, w: cw, h: b.h }, o, hits);
    drawSide(g, { x: b.x + cw + 12, y: b.y, w: b.w - cw - 12, h: b.h }, o);
  }
  return hits;
}

function pointColor(t: Theme, p: TrendPoint): string {
  const rc = roleColors(t);
  return p.kind === 'noble' ? rc.ok : p.kind === 'alkali' ? rc.warn : rc.electron;
}

function drawChart(g: CanvasRenderingContext2D, b: Box, o: TrendSceneOptions, hits: TrendHits): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  card(g, t, b);
  subText(g, de ? 'Erste Ionisierungsenergie in kJ/mol' : 'First ionisation energy in kJ/mol', b.x + 14, b.y + 22, {
    size: o.narrow ? 12 : 13.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
  });
  const rightPad = o.radius ? 46 : 16;
  const top = o.narrow ? 78 : 76;
  const plot: Box = { x: b.x + 52, y: b.y + top, w: b.w - 52 - rightPad, h: b.h - top - 48 };
  hits.plot = plot;
  const pts = trendPoints(o.zMax);
  const xOf = (z: number) => plot.x + ((z - 0.5) / o.zMax) * plot.w;
  const yOf = (v: number) => plot.y + plot.h - (v / IE_AXIS_MAX) * plot.h;
  const rOf = (v: number) => plot.y + plot.h - (v / RADIUS_AXIS_MAX) * plot.h;

  // Perioden als Streifen
  for (let k = 0; k < PERIOD_STARTS.length - 1; k++) {
    const z0 = PERIOD_STARTS[k]!;
    const z1 = Math.min(o.zMax, PERIOD_STARTS[k + 1]! - 1);
    if (z0 > o.zMax) break;
    const x0 = xOf(z0 - 0.5);
    const x1 = xOf(z1 + 0.5);
    if (k % 2 === 1) {
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.035);
      g.fillRect(x0, plot.y, x1 - x0, plot.h);
    }
    const label = de ? `Periode ${k + 1}` : `Period ${k + 1}`;
    if (x1 - x0 > 40) subText(g, label, (x0 + x1) / 2, plot.y - 8, { size: 11, family: t.font, weight: 700, color: t.muted });
    else subText(g, String(k + 1), (x0 + x1) / 2, plot.y - 8, { size: 11, family: t.font, weight: 700, color: t.muted });
  }
  // Gitter und Achse
  for (let v = 0; v <= IE_AXIS_MAX; v += 500) {
    const y = yOf(v);
    g.save();
    g.strokeStyle = withAlpha(t.grid, 0.9);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(plot.x, y);
    g.lineTo(plot.x + plot.w, y);
    g.stroke();
    g.restore();
    subText(g, numText(v, o.lang), plot.x - 6, y + 4, { size: 10.5, family: t.font, weight: 600, color: t.muted, align: 'right' });
  }
  if (o.radius) {
    for (let v = 0; v <= RADIUS_AXIS_MAX; v += 50) subText(g, String(v), plot.x + plot.w + 6, rOf(v) + 4, { size: 10, family: t.font, weight: 600, color: t.series[4]!, align: 'left' });
    subText(g, 'pm', plot.x + plot.w + 6, plot.y - 8, { size: 10.5, family: t.font, weight: 700, color: t.series[4]!, align: 'left' });
  }
  // Linie
  g.save();
  g.strokeStyle = withAlpha(rc.electron, 0.75);
  g.lineWidth = 2;
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(xOf(p.z), yOf(p.ie)) : g.moveTo(xOf(p.z), yOf(p.ie))));
  g.stroke();
  if (o.radius) {
    g.strokeStyle = withAlpha(t.series[4]!, 0.8);
    g.setLineDash([5, 4]);
    g.beginPath();
    let started = false;
    for (const p of pts) {
      if (p.radius === null) continue;
      if (started) g.lineTo(xOf(p.z), rOf(p.radius));
      else g.moveTo(xOf(p.z), rOf(p.radius));
      started = true;
    }
    g.stroke();
    g.setLineDash([]);
    for (const p of pts) {
      if (p.radius === null) continue;
      g.fillStyle = withAlpha(t.series[4]!, 0.85);
      g.fillRect(xOf(p.z) - 2.5, rOf(p.radius) - 2.5, 5, 5);
    }
  }
  g.restore();
  // Knicks (vertieft)
  if (o.adv) {
    for (const z of trendDips(o.zMax)) {
      const p = pts[z - 1]!;
      const x = xOf(z);
      const y = yOf(p.ie);
      g.save();
      g.strokeStyle = withAlpha(rc.accent, 0.9);
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, y, 9, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }
  // Punkte und Symbole
  const small = plot.w / o.zMax < 16;
  for (const p of pts) {
    const x = xOf(p.z);
    const y = yOf(p.ie);
    const sel = p.z === o.selected;
    const col = pointColor(t, p);
    g.beginPath();
    g.arc(x, y, sel ? 7.5 : p.kind === 'other' ? 4 : 5.5, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
    if (sel) {
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, 11 + Math.sin(o.time * 3) * 1.2, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    hits.points.push({ z: p.z, x, y });
    if (!small || p.kind !== 'other' || sel)
      subText(g, p.symbol, x, p.kind === 'alkali' ? y + (sel ? 24 : 18) : y - (sel ? 16 : 11), { size: small ? 9.5 : 11, family: t.font, weight: 700, color: p.kind === 'other' ? t.muted : col });
    if (!small || sel || ((p.z === 1 || p.z % 5 === 0) && Math.abs(p.z - o.selected) > 1))
      subText(g, String(p.z), x, plot.y + plot.h + 14, { size: small ? 8.5 : 10, family: t.font, weight: 600, color: sel ? t.text : t.muted });
  }
  subText(g, de ? 'Ordnungszahl Z' : 'Atomic number Z', plot.x + plot.w / 2, plot.y + plot.h + 32, { size: 11, family: t.font, weight: 600, color: t.muted });
  // Legende
  let lx = b.x + 14;
  const ly = b.y + 44;
  const items: [string, string][] = [
    [de ? 'Alkalimetall' : 'alkali metal', rc.warn],
    [de ? 'Edelgas' : 'noble gas', rc.ok],
  ];
  if (o.radius) items.push([de ? 'Atomradius' : 'atomic radius', t.series[4]!]);
  if (o.adv) items.push([de ? 'Knick' : 'dip', rc.accent]);
  for (const [label, col] of items) {
    const w = pillWidth(g, t, label, 10.5);
    pill(g, t, label, lx + w / 2, ly, col, 10.5);
    lx += w + 6;
  }
}

function drawSide(g: CanvasRenderingContext2D, b: Box, o: TrendSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const el = elementByZ(o.selected)!;
  const p = trendPoints(o.zMax)[o.selected - 1]!;
  card(g, t, b, pointColor(t, p));
  subText(g, `${de ? el.name.de : el.name.en} (${el.symbol}), Z = ${o.selected}`, b.x + 18, b.y + 22, { size: 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  const photo = o.selected === 10;
  const atomH = Math.min(o.narrow ? b.h * 0.5 : b.h * 0.42, b.w * 0.7);
  const atomW = o.narrow ? b.w * 0.4 : b.w;
  const shells = groundShells(o.selected);
  drawShellAtom(g, {
    cx: b.x + atomW / 2 + (o.narrow ? 6 : 0),
    cy: b.y + 32 + atomH / 2,
    R: Math.max(24, Math.min(atomW, atomH) / 2 - 10),
    theme: t,
    z: o.selected,
    symbol: el.symbol,
    shells,
    highlightOuter: true,
    labels: !o.narrow,
    time: o.time,
  });
  const text: Box = o.narrow ? { x: b.x + atomW + 10, y: b.y + 32, w: b.w - atomW - 22, h: b.h - 40 } : { x: b.x + 18, y: b.y + 40 + atomH, w: b.w - 32, h: b.h - atomH - 48 };
  const pg = periodAndGroup(o.selected);
  const lines: CardLine[] = [
    { text: `${de ? 'Verteilung' : 'Distribution'}: ${shellText(shells)}`, bold: true },
    {
      text: o.hide ? (de ? 'Erste Ionisierungsenergie: ?' : 'First ionisation energy: ?') : `${de ? 'Erste Ionisierungsenergie' : 'First ionisation energy'}: ${numText(p.ie, o.lang)} kJ/mol`,
      color: pointColor(t, p),
    },
  ];
  if (pg.group) lines.push({ text: de ? `Periode ${pg.period}, Hauptgruppe ${roman(pg.group)}` : `Period ${pg.period}, main group ${roman(pg.group)}`, head: true });
  else lines.push({ text: de ? `Periode ${pg.period}, Nebengruppe` : `Period ${pg.period}, transition group`, head: true });
  if (o.radius && p.radius !== null) lines.push({ text: `${de ? 'Atomradius' : 'Atomic radius'}: ${p.radius} pm`, color: t.series[4]! });
  if (!o.hide) lines.push({ text: trendReason(o.selected, o.lang) });
  else lines.push({ text: de ? 'Begründung: selbst überlegen (Kernladung, Abstand, Abschirmung).' : 'Reason: think it through yourself (nuclear charge, distance, shielding).' });
  const photoH = photo && !o.narrow ? Math.min(120, text.h * 0.42) : 0;
  drawLines(g, t, { ...text, h: text.h - (photoH ? photoH + 8 : 0) }, lines, o.narrow ? 12 : 13);
  if (photo && o.narrow) {
    const y = b.y + atomH + 36;
    const ib: Box = { x: b.x + 12, y, w: atomW - 8, h: b.y + b.h - y - 10 };
    if (ib.h > 35) {
      if (o.neon) {
        const fb = fitBottom(o.neon as { width: number; height: number }, ib);
        g.drawImage(o.neon, fb.x, fb.y, fb.w, fb.h);
      } else drawNeonFallback(g, t, ib);
    }
  }
  if (photoH) {
    const ib: Box = { x: text.x, y: text.y + text.h - photoH, w: text.w, h: photoH };
    if (o.neon) {
      const fb = fitBottom(o.neon as { width: number; height: number }, { x: ib.x, y: ib.y, w: ib.w * 0.5, h: ib.h });
      g.drawImage(o.neon, fb.x, fb.y, fb.w, fb.h);
    } else drawNeonFallback(g, t, { x: ib.x, y: ib.y, w: ib.w * 0.5, h: ib.h });
    drawLines(
      g,
      t,
      { x: ib.x + ib.w * 0.5 + 10, y: ib.y, w: ib.w * 0.5 - 10, h: ib.h },
      [
        {
          text: de
            ? 'Neonröhre: Strom regt die Elektronen an; zurück auf die tiefere Stufe leuchtet Neon rotorange.'
            : 'Neon tube: the current excites the electrons; falling back, neon glows red-orange.',
        },
      ],
      11.5,
    );
  }
}

/** Gezeichneter Ersatz: leuchtende Röhre. */
function drawNeonFallback(g: CanvasRenderingContext2D, t: Theme, b: Box): void {
  g.save();
  g.fillStyle = withAlpha(t.text, t.dark ? 0.1 : 0.06);
  g.fillRect(b.x, b.y, b.w, b.h);
  g.strokeStyle = withAlpha(SUBSTANCE_COLORS.neon, 0.35);
  g.lineWidth = 14;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(b.x + b.w * 0.15, b.y + b.h * 0.7);
  g.bezierCurveTo(b.x + b.w * 0.3, b.y + b.h * 0.1, b.x + b.w * 0.6, b.y + b.h * 0.9, b.x + b.w * 0.85, b.y + b.h * 0.3);
  g.stroke();
  g.strokeStyle = SUBSTANCE_COLORS.neon;
  g.lineWidth = 5;
  g.stroke();
  g.restore();
}

/** Nächster Punkt zu (x, y) im Diagramm (Abstand höchstens 24 px), sonst null. */
export function trendPointAt(h: TrendHits, x: number, y: number): number | null {
  if (!h.plot || !inBox(h.plot, x, y, 20)) return null;
  let best: number | null = null;
  let bestD = 24;
  for (const p of h.points) {
    const d = Math.hypot(p.x - x, (p.y - y) * 0.6);
    if (d < bestD) {
      bestD = d;
      best = p.z;
    }
  }
  return best;
}
