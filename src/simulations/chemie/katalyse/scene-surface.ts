/**
 * Ansicht „Oberfläche“: heterogene Katalyse am Platin im Abgaskatalysator.
 * Links die Oberfläche als Teilchenbild: CO und O werden adsorbiert, reagieren
 * zu CO₂, das sich ablöst; mit Blei vergiftete Plätze bleiben blockiert.
 * Rechts der Umsatz von CO gegen die Temperatur mit und ohne Katalysator
 * (Anspringtemperatur), dazu Kennzahlen und Gleichungen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawSphere } from '../../../sim-core/chem';
import { axes, card, cardTitle, clipTo, equationText, label, paragraph, polyline, ticks, type View } from './common';
import { coConversion, cycleStage, hash, K0, lightOff, poisonedSites, tableEnthalpy, turnover, type SiteSize } from './model';

export interface SurfaceView {
  /** Temperatur (K) */
  T: number;
  /** Anteil vergifteter Plätze 0…1 */
  poison: number;
  sites: SiteSize;
  numbers: boolean;
  simple: boolean;
}

/** Zahl der gezeigten Plätze je Oberfläche */
const SITE_COUNT: Record<SiteSize, number> = { klein: 4, mittel: 8, gross: 14 };

export function drawSurface(v: View, r: Rect, s: SurfaceView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.5);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.45) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawParticles(v, left, s));
  clipTo(v, right, () => drawCurve(v, right, s));
}

/* ---------------- Teilchenbild der Oberfläche ---------------- */

function drawParticles(v: View, r: Rect, s: SurfaceView): void {
  const g = v.g;
  card(v, r, v.th.series[3]);
  const y0 = cardTitle(v, r, v.tr('surfTitle'), v.th.series[3]);
  const n = SITE_COUNT[s.sites];
  const poisoned = poisonedSites(n, s.poison);
  const x0 = r.x + 18;
  const w = r.w - 36;
  const legendH = s.simple ? 40 : 76;
  const cell = w / n;
  const R = Math.min(cell * 0.42, 22);
  // Unterkante der hinteren Atomreihe: surfY + 3,3 R
  const surfY = r.y + r.h - legendH - R * 3.3 - 4;
  // Stofffarben: Platin hell, hintere Reihe dunkler, Blei dunkelgrau
  const cPt = '#b9bec6';
  const cPtBack = '#9aa0a9';
  const cPb = '#5d6168';
  const cC = atomColor(v.colors, 'C');
  const cO = atomColor(v.colors, 'O');
  const rate = turnover(s.T);
  // Gasraum
  g.save();
  g.fillStyle = withAlpha(v.th.series[5]!, v.th.dark ? 0.08 : 0.06);
  g.fillRect(r.x + 2, y0, r.w - 4, surfY - y0);
  g.restore();
  label(v, v.tr('gasSpace'), r.x + 16, y0 + 10, { size: 11, color: v.th.muted });
  // Foto: so sieht der Wabenkörper mit der Platin-Oberfläche im Auto aus (nur wenn Platz ist)
  const photo = v.image('converter');
  if (photo) {
    const pw = Math.min(r.w * 0.3, 150);
    const ph = (pw * 384) / 640;
    if (surfY - y0 > ph + 44 && r.w > 300) {
      const px = r.x + r.w - pw - 10;
      const py = y0 + 22;
      g.drawImage(photo, px, py, pw, ph);
      label(v, v.tr('converterCap'), px + pw, py + ph + 11, { size: 10, color: v.th.muted, align: 'right' });
    }
  }
  // Platin-Atome (zwei Reihen)
  for (let row = 1; row >= 0; row--) {
    for (let i = 0; i <= n; i++) {
      const px = x0 + i * cell - (row === 1 ? cell / 2 : 0);
      if (px < r.x + 4 || px > r.x + r.w - 4) continue;
      drawSphere(g, px, surfY + R * 0.9 + row * R * 1.4, R * 0.95, row === 1 ? cPtBack : cPt, { dark: v.th.dark });
    }
  }
  const a = R * 0.48;
  const lift = surfY - y0;
  for (let i = 0; i < n; i++) {
    const sx = x0 + (i + 0.5) * cell;
    const sy = surfY - R * 0.15;
    if (poisoned[i]) {
      drawSphere(g, sx, sy - R * 0.55, R * 0.75, cPb, { dark: v.th.dark });
      if (n <= 8) label(v, 'Pb', sx, sy - R * 0.55, { size: 10, color: '#ffffff', align: 'center', weight: 700 });
      continue;
    }
    const phase = v.still ? 0.4 + hash(i) * 0.5 : v.time * rate * 0.35 + hash(i * 7 + 1);
    const f = phase - Math.floor(phase);
    const stage = cycleStage(phase);
    const coX = sx - a * 1.1;
    const oX = sx + a * 1.2;
    if (stage === 0) {
      // CO und O₂ kommen aus dem Gasraum
      const k = f / 0.25;
      const yIn = sy - a - (1 - k) * lift * 0.7;
      drawSphere(g, coX, yIn - a * 1.6, a, cO, { dark: v.th.dark });
      drawSphere(g, coX, yIn, a, cC, { dark: v.th.dark });
      drawSphere(g, oX, yIn - (1 - k) * lift * 0.15, a, cO, { dark: v.th.dark });
    } else if (stage === 1) {
      // adsorbiert: CO mit dem C-Atom am Platin, O als Atom
      drawSphere(g, coX, sy - a * 2.6, a, cO, { dark: v.th.dark });
      drawSphere(g, coX, sy - a, a, cC, { dark: v.th.dark });
      drawSphere(g, oX, sy - a, a, cO, { dark: v.th.dark });
    } else if (stage === 2) {
      // O wandert zum CO: Übergangszustand
      const k = (f - 0.6) / 0.2;
      drawSphere(g, coX, sy - a * 2.6, a, cO, { dark: v.th.dark });
      drawSphere(g, coX + k * a * 0.3, sy - a - k * a * 0.6, a, cC, { dark: v.th.dark });
      drawSphere(g, oX - k * a * 1.2, sy - a - k * a * 1.4, a, cO, { dark: v.th.dark });
    } else {
      // CO₂ löst sich und steigt auf
      const k = (f - 0.8) / 0.2;
      const cy = sy - a * 2.4 - k * lift * 0.75;
      g.save();
      g.globalAlpha = 1 - k * 0.6;
      drawSphere(g, sx - a * 1.7, cy, a, cO, { dark: v.th.dark });
      drawSphere(g, sx, cy, a, cC, { dark: v.th.dark });
      drawSphere(g, sx + a * 1.7, cy, a, cO, { dark: v.th.dark });
      g.restore();
    }
  }
  // Legende und Zahlen
  let ly = r.y + r.h - legendH + 6;
  const active = poisoned.filter((p) => !p).length;
  label(v, v.tr('sitesLine', { a: active, n }), r.x + 16, ly, { size: 12.5, weight: 650 });
  ly += 18;
  if (!s.simple) {
    paragraph(v, v.tr('stepsSurface'), r.x + 16, ly - 4, r.w - 32, { size: 11.5, color: v.th.muted, maxLines: 3 });
  }
}

/* ---------------- Umsatz gegen Temperatur ---------------- */

function drawCurve(v: View, r: Rect, s: SurfaceView): void {
  const g = v.g;
  card(v, r, v.th.series[0]);
  const y = cardTitle(v, r, v.tr('lightTitle'), v.th.series[0]);
  const infoH = s.simple ? 60 : r.w < 460 ? 108 : 96;
  const tMin = 100;
  const tMax = 800;
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: r.y + r.h - y - infoH }, {
    x0: tMin,
    x1: tMax,
    y1: 100,
    xTicks: ticks(tMax, 7, tMin),
    yTicks: ticks(100, 4),
    xLabel: v.tr('axisTc'),
    yLabel: v.tr('axisX'),
    xFmt: (x) => v.fmt.num(x, 0),
    yFmt: (n) => v.fmt.num(n, 0),
    padLeft: 34,
  });
  const curve = (o: { catalyst: boolean; poison: number }) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 160; i++) {
      const tc = tMin + ((tMax - tMin) * i) / 160;
      pts.push([tc, coConversion(tc + K0, { ...o, sites: s.sites }) * 100]);
    }
    return pts;
  };
  polyline(v, ax, curve({ catalyst: false, poison: 0 }), v.th.series[1]!, { width: 2.2, dash: [7, 5] });
  if (s.poison > 0) polyline(v, ax, curve({ catalyst: true, poison: 0 }), withAlpha(v.th.series[0]!, 0.35), { width: 2 });
  polyline(v, ax, curve({ catalyst: true, poison: s.poison }), v.th.series[0]!, { width: 2.6 });
  // aktuelle Temperatur
  const tc = s.T - K0;
  const xNow = coConversion(s.T, { catalyst: true, poison: s.poison, sites: s.sites });
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.setLineDash([3, 4]);
  g.beginPath();
  g.moveTo(ax.X(tc), ax.bottom);
  g.lineTo(ax.X(tc), ax.top);
  g.stroke();
  g.restore();
  g.save();
  g.fillStyle = v.th.series[0]!;
  g.beginPath();
  g.arc(ax.X(tc), ax.Y(xNow * 100), 5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Legende
  const lx = ax.right - 4;
  label(v, v.tr('legCat'), lx, ax.Y(30), { size: 11.5, color: v.th.series[0], weight: 650, align: 'right', halo: true });
  label(v, v.tr('legNoCat'), lx, ax.Y(30) + 16, { size: 11.5, color: v.th.series[1], weight: 650, align: 'right', halo: true });
  // Kennzahlen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 10;
  label(v, v.tr('convNow', { t: v.fmt.num(tc, 0), x: v.fmt.num(xNow * 100, 0) }), x0, ty + 4, { size: 13, weight: 650 });
  ty += 20;
  if (s.numbers) {
    const lo = lightOff({ catalyst: true, poison: s.poison, sites: s.sites });
    const lo0 = lightOff({ catalyst: false, poison: 0, sites: s.sites });
    const t = (k: number | null) => (k === null ? '> 800' : v.fmt.num(k - K0, 0));
    ty += paragraph(v, v.tr('lightLine', { a: t(lo), b: t(lo0) }), x0, ty - 4, w, { size: 12, maxLines: 2 }) + 2;
  }
  if (!s.simple) {
    const dh1 = tableEnthalpy('2 CO(g) + O2(g) -> 2 CO2(g)');
    const dh2 = tableEnthalpy('2 NO(g) + 2 CO(g) -> N2(g) + 2 CO2(g)');
    paragraph(v, `${equationText('2 CO + O2 -> 2 CO2')} (Δ_rH = ${v.fmt.num(dh1, 1)} kJ/mol) · ${equationText('2 NO + 2 CO -> N2 + 2 CO2')} (${v.fmt.num(dh2, 1)} kJ/mol)`, x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 3 });
  }
}
