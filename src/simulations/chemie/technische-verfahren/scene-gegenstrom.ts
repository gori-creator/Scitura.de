import { drawCard, heatColor, pill, roundRect, text, textCard, tx, withAlpha, type Row, type V } from './common';
import { EXAMPLE_INFO, type ExampleId, type ExchangerResult, type FlowMode } from './model';

export interface GegenstromState {
  flow: FlowMode;
  ex: ExampleId;
  thIn: number;
  tcIn: number;
  /** Verhältnis der Wärmekapazitätsströme heiß/kalt */
  r: number;
  res: ExchangerResult;
}

const N = 48;

function tri(g: CanvasRenderingContext2D, x: number, y: number, dir: 1 | -1, color: string): void {
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x + dir * 9, y);
  g.lineTo(x - dir * 3, y - 7);
  g.lineTo(x - dir * 3, y + 7);
  g.closePath();
  g.fill();
  g.restore();
}

/** Zwei Rohre, nach der Temperatur gefärbt, mit Strömungspunkten */
function pipes(v: V, s: GegenstromState, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const t = v.th;
  const side = v.W < 600 ? 76 : 80;
  const x0 = x + side;
  const x1 = x + w - side;
  // Rohre füllen die Karte: oben und unten bleibt Platz für die Namen der Ströme
  const ph = Math.max(30, Math.min(52, (h - 86) / 2));
  const y1 = y + (h - 2 * ph - 10) / 2;
  const y2 = y1 + ph + 10;
  const span = Math.max(1, s.thIn - s.tcIn);
  const frac = (temp: number) => (temp - s.tcIn) / span;
  const L = x1 - x0;
  const counter = s.flow === 'gegen';
  // Mantel
  g.save();
  roundRect(g, x0 - 4, y1 - 5, L + 8, 2 * ph + 10 + 10, 8);
  g.fillStyle = withAlpha(t.text, 0.07);
  g.fill();
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  for (let i = 0; i < N; i++) {
    const xm = (i + 0.5) / N;
    const sx = x0 + (i * L) / N;
    g.fillStyle = heatColor(t, v.hid ? 1 : frac(s.res.th(xm)));
    g.fillRect(sx, y1, L / N + 0.6, ph);
    g.fillStyle = heatColor(t, v.hid ? 0 : frac(s.res.tc(xm)));
    g.fillRect(sx, y2, L / N + 0.6, ph);
  }
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = 1.5;
  g.strokeRect(x0, y1, L, ph);
  g.strokeRect(x0, y2, L, ph);
  g.restore();
  // Glanz: Die Rohre wirken rund
  for (const yy of [y1, y2]) {
    const shine = g.createLinearGradient(0, yy, 0, yy + ph);
    shine.addColorStop(0, 'rgba(0, 0, 0, 0.28)');
    shine.addColorStop(0.28, 'rgba(255, 255, 255, 0.42)');
    shine.addColorStop(0.55, 'rgba(255, 255, 255, 0.04)');
    shine.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
    g.fillStyle = shine;
    g.fillRect(x0, yy, L, ph);
    // Flansche an den Enden
    for (const fx of [x0 - 3, x1 - 5]) {
      const metal = g.createLinearGradient(0, yy - 4, 0, yy + ph + 4);
      metal.addColorStop(0, '#5f6873');
      metal.addColorStop(0.3, '#d5dbe2');
      metal.addColorStop(1, '#4d5560');
      g.fillStyle = metal;
      roundRect(g, fx, yy - 4, 8, ph + 8, 2);
      g.fill();
    }
  }
  // Strömungspunkte
  const dots = 7;
  const speed = 0.16;
  for (let i = 0; i < dots; i++) {
    const base = v.still ? 0.5 / dots : (v.time * speed) % (1 / dots);
    const pos = i / dots + base;
    const hx = x0 + pos * L;
    const cx = counter ? x1 - pos * L : x0 + pos * L;
    g.save();
    g.fillStyle = withAlpha(t.bg, 0.92);
    g.beginPath();
    g.arc(hx, y1 + ph / 2, 4.2, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.arc(cx, y2 + ph / 2, 4.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  // Pfeile an den Enden und Temperaturen
  const arrowCol = withAlpha(t.text, 0.75);
  tri(g, x0 - 17, y1 + ph / 2, 1, arrowCol);
  tri(g, x1 + 18, y1 + ph / 2, 1, arrowCol);
  tri(g, counter ? x1 + 18 : x0 - 17, y2 + ph / 2, counter ? -1 : 1, arrowCol);
  tri(g, counter ? x0 - 17 : x1 + 18, y2 + ph / 2, counter ? -1 : 1, arrowCol);
  const unit = '°C';
  const tl = (temp: number | null, px: number, py: number, align: CanvasTextAlign, f: number, tag: string) => {
    const col = heatColor(t, f);
    const label = temp === null ? '?' : `${v.fmt.num(temp, 0)} ${unit}`;
    text(v, label, px, py - 2, { size: label.length > 6 ? 11.5 : 12.5, weight: 800, color: t.text, align });
    text(v, tag, px, py + 11, { size: 12, weight: 600, color: t.muted, align });
    g.save();
    g.fillStyle = col;
    g.fillRect(align === 'right' ? px - 26 : px, py + 14, 26, 3);
    g.restore();
  };
  const ein = tx(v, 'ein', 'in');
  const aus = tx(v, 'aus', 'out');
  const hy = y1 + ph / 2 - 6;
  const cy = y2 + ph / 2 - 6;
  tl(s.thIn, x0 - 30, hy, 'right', 1, ein);
  tl(v.hid ? null : s.res.thOut, x1 + 30, hy, 'left', v.hid ? 0.5 : frac(s.res.thOut), aus);
  if (counter) {
    tl(s.tcIn, x1 + 30, cy, 'left', 0, ein);
    tl(v.hid ? null : s.res.tcOut, x0 - 30, cy, 'right', v.hid ? 0.5 : frac(s.res.tcOut), aus);
  } else {
    tl(s.tcIn, x0 - 30, cy, 'right', 0, ein);
    tl(v.hid ? null : s.res.tcOut, x1 + 30, cy, 'left', v.hid ? 0.5 : frac(s.res.tcOut), aus);
  }
  const info = EXAMPLE_INFO[s.ex];
  text(v, info.hot[v.lang], x0, y1 - 12, { size: 12, weight: 800, color: t.series[1] });
  text(v, info.cold[v.lang], x0, y2 + ph + 18, { size: 12, weight: 800, color: t.series[0] });
}

function niceStep(raw: number): number {
  const base = 10 ** Math.floor(Math.log10(raw));
  const f = raw / base;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * base;
}

/** Temperaturverlauf beider Ströme */
function diagram(v: V, s: GegenstromState, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const t = v.th;
  const px0 = x + 50;
  const px1 = x + w - 16;
  const py0 = y + 30;
  const py1 = y + h - 32;
  const lo = s.tcIn;
  const hi = s.thIn;
  const pad = (hi - lo) * 0.06;
  const ylo = lo - pad;
  const yhi = hi + pad;
  const X = (u: number) => px0 + u * (px1 - px0);
  const Y = (T: number) => py1 - ((T - ylo) / (yhi - ylo)) * (py1 - py0);
  const step = niceStep((hi - lo) / 4);
  g.save();
  g.strokeStyle = t.grid;
  g.lineWidth = 1;
  for (let T = Math.ceil(ylo / step) * step; T <= yhi; T += step) {
    g.beginPath();
    g.moveTo(px0, Y(T));
    g.lineTo(px1, Y(T));
    g.stroke();
    text(v, v.fmt.num(T, 0), px0 - 6, Y(T) + 4, { size: 11, weight: 500, color: t.muted, align: 'right' });
  }
  g.strokeStyle = t.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(px0, py0 - 6);
  g.lineTo(px0, py1);
  g.lineTo(px1 + 4, py1);
  g.stroke();
  g.restore();
  text(v, tx(v, 'Temperatur in °C', 'Temperature in °C'), x + 12, y + 18, { size: 12, weight: 700 });
  text(v, tx(v, 'Ort im Rohr (heißer Strom →)', 'position in the pipe (hot stream →)'), (px0 + px1) / 2, py1 + 20, { size: 12, weight: 600, color: t.muted, align: 'center' });
  text(v, tx(v, 'Anfang', 'start'), px0, py1 + 20, { size: 12, weight: 500, color: t.muted, align: 'center' });
  text(v, tx(v, 'Ende', 'end'), px1 + 8, py1 + 20, { size: 12, weight: 500, color: t.muted, align: 'right' });
  if (v.hid) {
    text(v, tx(v, 'Verlauf verdeckt', 'curve hidden'), (px0 + px1) / 2, (py0 + py1) / 2, { size: 14, weight: 700, color: t.muted, align: 'center' });
    return;
  }
  // Temperaturunterschied am Anfang und Ende
  for (const u of [0, 1]) {
    const a = s.res.th(u);
    const b = s.res.tc(u);
    g.save();
    g.setLineDash([4, 4]);
    g.strokeStyle = withAlpha(t.text, 0.55);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(X(u), Y(a));
    g.lineTo(X(u), Y(b));
    g.stroke();
    g.restore();
  }
  const curve = (f: (u: number) => number, col: string) => {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 3.2;
    g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      if (i === 0) g.moveTo(X(u), Y(f(u)));
      else g.lineTo(X(u), Y(f(u)));
    }
    g.stroke();
    g.restore();
  };
  curve(s.res.th, t.series[1]!);
  curve(s.res.tc, t.series[0]!);
  // Schild mit dem Temperaturunterschied: neben der gestrichelten Linie, auf Plakette über den Kurven
  const du = 38 / (px1 - px0);
  for (const u of [0, 1]) {
    const at = u === 0 ? du : 1 - du;
    const ya = Y(s.res.th(at));
    const yb = Y(s.res.tc(at));
    pill(v, `Δ ${v.fmt.num(s.res.th(u) - s.res.tc(u), 0)} K`, X(at), Math.abs(ya - yb) < 34 ? Math.min(ya, yb) - 20 : (ya + yb) / 2, { size: 12 });
  }
  const info = EXAMPLE_INFO[s.ex];
  const lx = px1 - 4;
  const hot = info.hot[v.lang];
  const cold = info.cold[v.lang];
  text(v, hot.split(' (')[0] ?? hot, lx, py0 + 4, { size: 12, weight: 700, color: t.series[1], align: 'right' });
  text(v, cold.split(' (')[0] ?? cold, lx, py0 + 18, { size: 12, weight: 700, color: t.series[0], align: 'right' });
}

export function drawGegenstrom(v: V, s: GegenstromState): void {
  const t = v.th;
  const res = s.res;
  const narrow = v.W < 600;
  const M = 12;
  const q = (x: string) => (v.hid ? '?' : x);
  const info = EXAMPLE_INFO[s.ex];
  const mix = (s.r * s.thIn + s.tcIn) / (s.r + 1);
  const share = (res.tcOut - s.tcIn) / Math.max(1, s.thIn - s.tcIn);
  const rows: Row[] = [
    { t: info.name[v.lang], size: 13, weight: 800, color: t.series[4] },
    { t: info.note[v.lang], size: 12, color: t.muted },
    { t: `${tx(v, 'Wirksamkeit', 'Effectiveness')}: ${q(`${v.fmt.num(res.effectiveness * 100, 0)} %`)}`, size: 15, weight: 800, color: t.series[2], gap: 8 },
    { t: tx(v, 'Anteil der größtmöglichen Wärmeübertragung (100 % wäre ein unendlich langer Tauscher).', 'Share of the largest possible heat transfer (100 % would need an infinitely long exchanger).'), size: 12, color: t.muted },
  ];
  if (s.flow === 'gleich') {
    rows.push({ t: tx(v, `Gleichstrom: Die Temperaturen nähern sich an. Das kalte Gut erreicht höchstens die Mischtemperatur (${v.fmt.num(mix, 0)} °C).`, `Cocurrent: the temperatures approach each other. The cold stream reaches at most the mixing temperature (${v.fmt.num(mix, 0)} °C).`), weight: 600, gap: 8 });
  } else if (!v.hid && share > 0.7 && s.r >= 0.9) {
    rows.push({ t: tx(v, `Gegenstrom: Das kalte Gut wird auf ${v.fmt.num(res.tcOut, 0)} °C erwärmt, fast auf die Eintrittstemperatur des heißen (${v.fmt.num(s.thIn, 0)} °C).`, `Countercurrent: the cold stream is heated to ${v.fmt.num(res.tcOut, 0)} °C, almost the inlet temperature of the hot one (${v.fmt.num(s.thIn, 0)} °C).`), weight: 600, gap: 8 });
  } else {
    rows.push({ t: tx(v, 'Gegenstrom: Über die ganze Länge bleibt ein Temperaturunterschied, deshalb wird mehr Wärme übertragen.', 'Countercurrent: a temperature difference remains along the whole length, so more heat is transferred.'), weight: 600, gap: 8 });
  }
  rows.push({ t: narrow ? tx(v, 'Modell: Wärmestrom proportional zum Temperaturunterschied.', 'Model: heat flow proportional to the temperature difference.') : tx(v, 'Modell: gleichbleibende Wärmekapazitäten, der Wärmestrom ist proportional zum Temperaturunterschied. Keine Rohrgeometrie, keine Strömungsrechnung.', 'Model: constant heat capacities, heat flow proportional to the temperature difference. No pipe geometry, no flow calculation.'), size: 12, color: t.muted, gap: 8 });
  const title = tx(v, 'Was man sieht', 'What you see');
  const pk = s.ex === 'kalkofen' ? 'kalkofen' : s.ex === 'hochofen' ? 'hochofen' : 'tauscher';
  const pcap = s.ex === 'kalkofen' ? tx(v, 'Kalkschachtofen (Beispiel)', 'Lime shaft kiln (example)') : s.ex === 'hochofen' ? tx(v, 'Hochofen (Beispiel)', 'Blast furnace (example)') : tx(v, 'Rohrbündel-Wärmetauscher (Beispiel)', 'Shell and tube heat exchanger (example)');
  const photo = { key: pk, h: pk === 'tauscher' ? (narrow ? 72 : 90) : narrow ? 100 : 150, caption: pcap };
  if (narrow) {
    const ph = 160;
    drawCard(v.g, { x: M, y: M, w: v.W - 2 * M, h: ph }, t, t.series[1]);
    pipes(v, s, M, M, v.W - 2 * M, ph);
    const dh = 236;
    drawCard(v.g, { x: M, y: M + ph + 10, w: v.W - 2 * M, h: dh }, t, t.series[0]);
    diagram(v, s, M, M + ph + 10, v.W - 2 * M, dh);
    // Foto nur, wenn die Karte damit noch in die Zeichenfläche passt
    const ok = M + ph + dh + 20 + textCard(v, M, M + ph + dh + 20, v.W - 2 * M, title, rows, t.series[4], false, photo) <= v.H;
    textCard(v, M, M + ph + dh + 20, v.W - 2 * M, title, rows, t.series[4], true, ok ? photo : undefined);
  } else {
    const lw = Math.floor((v.W - 3 * M) * 0.62);
    const ph = Math.round((v.H - 2 * M) * 0.36);
    drawCard(v.g, { x: M, y: M, w: lw, h: ph }, t, t.series[1]);
    pipes(v, s, M, M, lw, ph);
    const dh = v.H - 2 * M - ph - 10;
    drawCard(v.g, { x: M, y: M + ph + 10, w: lw, h: dh }, t, t.series[0]);
    diagram(v, s, M, M + ph + 10, lw, dh);
    const ok = M + textCard(v, 2 * M + lw, M, v.W - 3 * M - lw, title, rows, t.series[4], false, photo) <= v.H;
    textCard(v, 2 * M + lw, M, v.W - 3 * M - lw, title, rows, t.series[4], true, ok ? photo : undefined);
  }
}
