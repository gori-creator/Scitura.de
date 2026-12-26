/**
 * Ansicht „Feuer und Löschen“: Brennstoff in der Porzellanschale bzw. Kerze
 * mit Flamme, Glas, Wasser und Entfernen (Stoff), Teilchen-Zoom in die
 * Flamme (Teilchen), Branddreieck und Sauerstoff-Zeit-Diagramm (Symbol).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawFlame } from '../../../sim-core/chem';
import { benchBox, drawBench } from './bench';
import { axes, card, cardTitle, clipTo, dot, label, loc, paragraph, plaque, polyline, statusLine, table, wrap, type View } from './common';
import { formulaText } from './format';
import { burnTime, FUEL, fireDuration, fireState, fuelEquation, hash, O2_AIR, O2_MIN, type FireState, type FuelId, type Measure, type Triangle } from './model';
import { drawMol, zoomCircle, type MolKind } from './particles';

export interface FireView {
  fuel: FuelId;
  o2: number;
  measure: Measure;
  /** Glasvolumen (L), 0 = ohne */
  V: number;
  /** Sekunden seit der Löschmaßnahme */
  t: number;
  numbers: boolean;
  simple: boolean;
}

export function drawFire(v: View, r: Rect, s: FireView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.54);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.48) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  const st = fireState(s.fuel, s.o2, s.measure, s.V, s.t);
  clipTo(v, left, () => drawLab(v, left, s, st));
  clipTo(v, right, () => drawSymbols(v, right, s, st));
}

/** Text zum Zustand der Flamme */
export function fireText(s: Pick<FireView, 'fuel' | 'o2' | 'measure'>, st: FireState): string {
  if (s.o2 < O2_MIN) return 'stNoLight';
  if (st.danger) return st.burst ? 'stBurst' : 'stStill';
  if (st.burning) return s.measure === 'deckel' ? 'stShrinks' : s.o2 > 30 ? 'stBright' : 'stBurns';
  return s.measure === 'deckel' ? 'stOutO2' : s.measure === 'wasser' ? 'stOutCool' : 'stOutFuel';
}

function drawLab(v: View, r: Rect, s: FireView, st: FireState): void {
  const g = v.g;
  card(v, r, v.th.series[1]);
  const y0 = cardTitle(v, r, v.tr('fireTitle', { f: loc(v, FUEL[s.fuel].name) }), v.th.series[1]);
  const status = v.tr(fireText(s, st));
  const statusColor = st.danger ? v.th.series[1] : st.burning ? v.th.series[2] : v.th.muted;
  const bottom = r.y + r.h - 34 - (statusLine(v, r, status, statusColor, false) - 1) * 16;
  const base = bottom - 12;
  const h = base - y0;
  const zoomR = Math.min(92, r.w * 0.2, h * 0.3);
  const cx = r.x + Math.min(r.w * 0.34, r.w - 2 * zoomR - 40);
  drawBench(v, benchBox(r, y0), base);
  // Brennstoff
  const unit = Math.min(2.3, h / 190, r.w / 180);
  let flameY = base - 40 * unit;
  if (s.fuel === 'kerze') {
    const cw = 26 * unit;
    const ch = 70 * unit;
    const img = v.image('kerze');
    if (img) {
      // Foto: Dochtspitze am oberen Bildrand
      const ih = ch + 8 * unit;
      const iw = (ih * img.width) / img.height;
      g.drawImage(img, cx - iw / 2, base - ih, iw, ih);
    } else {
      g.save();
      g.fillStyle = FUEL.kerze.color;
      g.strokeStyle = withAlpha(v.th.text, 0.35);
      roundRect(g, cx - cw / 2, base - ch, cw, ch, 3);
      g.fill();
      g.stroke();
      g.strokeStyle = s.measure === 'weg' && s.t > 0.2 ? withAlpha(v.th.text, 0.2) : '#222';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, base - ch);
      g.lineTo(cx, base - ch - 8 * unit);
      g.stroke();
      g.restore();
    }
    flameY = base - ch - 6 * unit;
  } else {
    // Porzellanschale
    const sw = 70 * unit;
    const sh = 22 * unit;
    const fuelLeft = s.measure === 'weg' ? Math.max(0, 1 - s.t * 3) : 1;
    g.save();
    g.fillStyle = v.th.dark ? '#d8d6cf' : '#f6f4ee';
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(cx - sw / 2, base - sh);
    g.quadraticCurveTo(cx - sw / 2, base, cx, base);
    g.quadraticCurveTo(cx + sw / 2, base, cx + sw / 2, base - sh);
    g.closePath();
    g.fill();
    g.stroke();
    if (fuelLeft > 0) {
      g.globalAlpha = fuelLeft;
      g.fillStyle = FUEL[s.fuel].color;
      if (s.fuel === 'holz' || s.fuel === 'papier') {
        for (let i = 0; i < 5; i++) {
          g.save();
          g.translate(cx - sw * 0.3 + i * sw * 0.15, base - sh * 0.9);
          g.rotate((hash(i + 3) - 0.5) * 1.2);
          g.fillRect(-sw * 0.16, -3 * unit, sw * 0.32, (s.fuel === 'holz' ? 6 : 2.5) * unit);
          g.strokeStyle = withAlpha(v.th.text, 0.3);
          g.lineWidth = 0.8;
          g.strokeRect(-sw * 0.16, -3 * unit, sw * 0.32, (s.fuel === 'holz' ? 6 : 2.5) * unit);
          g.restore();
        }
      } else {
        g.beginPath();
        g.ellipse(cx, base - sh * 0.8, sw * 0.4, sh * 0.25, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
    flameY = base - sh * 0.75;
  }
  // Flamme
  const fh = 46 * unit * st.flame;
  if (st.burning && fh > 0) {
    const sooty = s.fuel === 'oel' || s.fuel === 'holz' ? 0.7 : s.fuel === 'spiritus' ? 0 : 0.35;
    if (st.burst) {
      // Fettexplosion: viele Flammen und Tröpfchen
      for (let i = 0; i < 5; i++) drawFlame(g, { x: cx + (i - 2) * 14 * unit, y: flameY, h: fh * (0.7 + 0.3 * hash(i)), theme: v.th, time: v.time + i, sooty: 0.8 });
      g.save();
      for (let i = 0; i < 24; i++) {
        const a = -Math.PI / 2 + (hash(i * 3) - 0.5) * 2.2;
        const d = (0.3 + hash(i * 7)) * fh * Math.min(1, s.t * 2 + 0.3);
        g.fillStyle = withAlpha(i % 3 ? '#ffb02e' : '#ff5a1f', 0.85);
        g.beginPath();
        g.arc(cx + Math.cos(a) * d, flameY + Math.sin(a) * d, 2.2 * unit, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    } else if (s.fuel === 'kerze') drawFlame(g, { x: cx, y: flameY, h: fh, theme: v.th, time: v.time, sooty });
    else for (let i = -1; i <= 1; i++) drawFlame(g, { x: cx + i * 16 * unit, y: flameY, h: fh * (i === 0 ? 1 : 0.75), theme: v.th, time: v.time + i * 1.7, sooty });
  } else if (!st.burning && s.o2 >= O2_MIN) {
    // Rauchfaden nach dem Erlöschen
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.5);
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i <= 20; i++) {
      const yy = flameY - i * 3 * unit;
      const xx = cx + Math.sin(i * 0.5 + v.time * 2) * (2 + i * 0.4);
      if (i === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
    g.restore();
  }
  // Glas über dem Brennstoff
  if (s.measure === 'deckel') {
    const vol = s.V > 0 ? s.V : 0.25;
    // Höhe nach Volumen: auch das kleinste Glas passt über Brennstoff und Flamme, das größte unter den Titel
    const step = Math.log2(vol / 0.25) / 3;
    const gh = (h - 8) * (0.66 + 0.34 * step);
    const gw = Math.min(r.w * 0.36, (h - 8) * (0.4 + 0.2 * step));
    const top = base - gh;
    g.save();
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.1 : 0.06);
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx - gw / 2, base);
    g.lineTo(cx - gw / 2, top + 10);
    g.quadraticCurveTo(cx - gw / 2, top, cx - gw / 2 + 10, top);
    g.lineTo(cx + gw / 2 - 10, top);
    g.quadraticCurveTo(cx + gw / 2, top, cx + gw / 2, top + 10);
    g.lineTo(cx + gw / 2, base);
    g.fill();
    g.stroke();
    // Ruß bzw. Beschlag an der Glaswand, wenn Wasser entsteht
    g.fillStyle = withAlpha(v.th.muted, Math.min(0.25, s.t / 60));
    g.fillRect(cx - gw / 2 + 2, top + 2, gw - 4, gh * 0.25);
    g.restore();
    plaque(v, `${v.fmt.num(vol, 2)}\u00a0L`, cx - gw / 2 - 8, top + 16, { size: 11.5, color: v.th.muted, align: 'right' });
  }
  // Wasser aus dem Becherglas
  if (s.measure === 'wasser' && s.t < 1.5) {
    g.save();
    g.fillStyle = withAlpha(v.th.series[0]!, 0.7);
    for (let i = 0; i < 14; i++) {
      const fall = ((s.t * 3 + hash(i)) % 1) * (flameY - y0 - 20);
      g.beginPath();
      g.ellipse(cx - 20 + hash(i * 5) * 40, y0 + 20 + fall, 2.2, 4, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  if (s.measure === 'wasser' && s.fuel !== 'oel' && s.t >= 0.6) {
    // Wasserdampf
    g.save();
    g.fillStyle = withAlpha(v.th.muted, Math.max(0, 0.3 - (s.t - 0.6) * 0.06));
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(cx + (i - 2.5) * 9, flameY - 12 - i * 5 - s.t * 4, 9 + i, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  // Teilchen-Zoom in die Flamme
  const zx = r.x + r.w - zoomR - 16;
  const zy = y0 + zoomR + 6;
  if (r.w > 300) {
    zoomCircle(v, zx, zy, zoomR, (box) => drawFlameParticles(v, box, s, st), { x: cx + 10, y: flameY - 20 * unit });
    plaque(v, v.tr(st.burning ? 'zoomFlame' : 'zoomAir'), zx, zy + zoomR + 14, { align: 'center', color: v.th.muted });
  }
  statusLine(v, r, status, statusColor);
}

/** Teilchen im Ausschnitt: O₂ nach Anteil, Rest N₂; in der Flamme entstehen CO₂ und H₂O */
function drawFlameParticles(v: View, b: Rect, s: FireView, st: FireState): void {
  const n = 22;
  const rr = Math.max(3.2, b.w / 30);
  const nO2 = Math.round((n * st.o2) / 100);
  const used = s.measure === 'deckel' ? Math.round((n * (s.o2 - st.o2)) / 100) : 0;
  const kinds: MolKind[] = [];
  for (let i = 0; i < n; i++) kinds.push(i < nO2 ? 'o2' : 'n2');
  // verbrauchter Sauerstoff steckt jetzt in CO₂ und H₂O
  for (let i = 0; i < used; i++) kinds.push(i % 2 ? 'h2o' : 'co2');
  if (st.burning) kinds.push('fuel', 'co2', 'h2o');
  kinds.forEach((k, i) => {
    const speed = v.still ? 0 : st.burning ? 0.5 : 0.2;
    const x = b.x + 8 + ((hash(i * 3.1) * (b.w - 16) + v.time * 18 * speed * (hash(i) - 0.5)) % (b.w - 16) + (b.w - 16)) % (b.w - 16);
    const y = b.y + 8 + ((hash(i * 7.3) * (b.h - 16) + v.time * 14 * speed * (hash(i * 2) - 0.5)) % (b.h - 16) + (b.h - 16)) % (b.h - 16);
    drawMol(v, x, y, k, rr, hash(i * 11) * Math.PI + (v.still ? 0 : v.time * (hash(i) - 0.5)));
  });
  if (st.burning) {
    v.g.save();
    v.g.fillStyle = withAlpha('#ffb347', 0.18);
    v.g.fillRect(b.x, b.y + b.h * 0.55, b.w, b.h * 0.45);
    v.g.restore();
  }
}

/** Branddreieck: drei Seiten, je erfüllte Bedingung farbig */
function drawTriangle(v: View, x: number, y: number, size: number, tri: Triangle): void {
  const g = v.g;
  const h = (size * Math.sqrt(3)) / 2;
  const A = { x: x, y: y };
  const B = { x: x - size / 2, y: y + h };
  const C = { x: x + size / 2, y: y + h };
  const sides: [keyof Triangle, { x: number; y: number }, { x: number; y: number }, string][] = [
    ['fuel', B, C, v.th.series[3] ?? v.th.series[2]!],
    ['oxygen', A, C, v.th.series[0]!],
    ['heat', A, B, v.th.series[1]!],
  ];
  g.save();
  g.lineCap = 'round';
  for (const [k, p, q, col] of sides) {
    g.strokeStyle = tri[k] ? col : withAlpha(v.th.muted, 0.45);
    g.lineWidth = tri[k] ? 6 : 3;
    g.setLineDash(tri[k] ? [] : [6, 6]);
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(q.x, q.y);
    g.stroke();
  }
  g.restore();
  const all = tri.fuel && tri.oxygen && tri.heat;
  if (all) drawFlame(g, { x, y: y + h * 0.82, h: h * 0.5, theme: v.th, time: v.time, sooty: 0.3 });
  label(v, v.tr('triFuel'), x, y + h + 14, { size: 11.5, align: 'center', weight: tri.fuel ? 650 : 400, color: tri.fuel ? v.th.text : v.th.muted });
  label(v, v.tr('triO2'), x + size * 0.32 + 6, y + h * 0.45, { size: 11.5, weight: tri.oxygen ? 650 : 400, color: tri.oxygen ? v.th.text : v.th.muted });
  label(v, v.tr('triHeat'), x - size * 0.32 - 6, y + h * 0.45, { size: 11.5, align: 'right', weight: tri.heat ? 650 : 400, color: tri.heat ? v.th.text : v.th.muted });
}

function drawSymbols(v: View, r: Rect, s: FireView, st: FireState): void {
  card(v, r, v.th.series[4]);
  let y = cardTitle(v, r, v.tr('triTitle'), v.th.series[4]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  const triSize = Math.min(120, r.h * 0.22, w * 0.36);
  drawTriangle(v, r.x + r.w / 2, y + 4, triSize, st.tri);
  y += (triSize * Math.sqrt(3)) / 2 + 26;
  const why = s.o2 < O2_MIN ? 'whyLow' : s.measure === 'keine' ? (s.o2 > 30 ? 'whyRich' : 'whyBurn') : s.measure === 'wasser' && s.fuel === 'oel' ? 'whyFat' : `why_${s.measure}`;
  const whyTxt = v.tr(why, { v: v.fmt.num(s.V > 0 ? s.V : 0.25, 2), air: v.fmt.num(O2_AIR, 0), min: v.fmt.num(O2_MIN, 0) });
  // Platz für Tabelle und Erklärung (mindestens in 11 px), der Rest gehört dem Diagramm
  const infoH = (s.numbers && !s.simple ? 4 * 18 + 8 : 0) + wrap(v, whyTxt, w, 11).length * 15 + 14;
  // Sauerstoffanteil gegen die Zeit
  const dur = fireDuration(s.fuel, s.o2, s.measure, s.V);
  const yMax = Math.max(25, Math.ceil(s.o2 / 5) * 5 + 2);
  const plotH = r.y + r.h - y - infoH - 6;
  if (plotH > 80) {
    const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: plotH }, {
      x0: 0,
      x1: dur,
      y0: 0,
      y1: yMax,
      xTicks: ticksFor(dur),
      yTicks: yMax > 50 ? [0, 20, 40, 60, 80, 100].filter((t) => t <= yMax) : [0, 5, 10, 15, 20, 25].filter((t) => t <= yMax),
      xLabel: v.tr('axisT'),
      yLabel: v.tr('axisO2'),
      xFmt: (x) => v.fmt.num(x, 0),
      yFmt: (x) => v.fmt.num(x, 0),
    });
    polyline(v, ax, [[0, O2_MIN], [dur, O2_MIN]], withAlpha(v.th.series[1]!, 0.8), { width: 1.4, dash: [5, 4] });
    label(v, v.tr('limitLine'), ax.right - 4, ax.Y(O2_MIN) + 10, { size: 10.5, align: 'right', color: v.th.series[1], halo: true });
    const pts: [number, number][] = [];
    for (let i = 0; i <= 80; i++) {
      const t = (dur * i) / 80;
      pts.push([t, fireState(s.fuel, s.o2, s.measure, s.V, t).o2]);
    }
    polyline(v, ax, pts, v.th.series[0]!, { width: 2.4 });
    dot(v, ax.X(Math.min(s.t, dur)), ax.Y(st.o2), v.th.series[0]!, 5, true);
    if (st.tOut !== null && s.measure === 'deckel') {
      polyline(v, ax, [[st.tOut, 0], [st.tOut, yMax]], withAlpha(v.th.muted, 0.7), { width: 1.2, dash: [3, 4] });
      label(v, v.tr('outMark'), ax.X(st.tOut) + 4, ax.top + 10, { size: 10.5, color: v.th.muted, halo: true });
    }
  }
  // Erklärung und Zahlen
  let ty = r.y + r.h - infoH + 4;
  if (s.numbers && !s.simple) {
    const rows: string[][] = [
      [v.tr('rowTz'), `${v.fmt.num(FUEL[s.fuel].tz, 0)} °C`],
      [v.tr('rowO2'), `${v.fmt.num(st.o2, 1)} %`],
    ];
    if (s.measure === 'deckel') rows.push([v.tr('rowOut'), `${v.fmt.num(burnTime(s.fuel, s.V > 0 ? s.V : 0.25, s.o2), 1)} s`]);
    else rows.push([v.tr('rowEq'), formulaText(fuelEquation(s.fuel))]);
    ty += table(v, x0, ty, w, [0, 0.42], [v.tr('colQty'), v.tr('colVal')], rows, { size: 11.5, rowH: 18, align: ['left', 'right'] }) + 6;
  }
  paragraph(v, whyTxt, x0, ty, w, { size: 11.5, lineHeight: 15, color: v.th.muted, maxLines: Math.floor((r.y + r.h - ty - 6) / 15), whole: true });
}

function ticksFor(d: number): number[] {
  const step = d <= 6 ? 1 : d <= 15 ? 2 : d <= 30 ? 5 : 10;
  const out: number[] = [];
  for (let t = 0; t <= d + 1e-9; t += step) out.push(t);
  return out;
}
