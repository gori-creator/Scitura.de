/**
 * Zeichnen für die Simulation „Entropie“: Gaskasten mit Trennwand,
 * zwei Einstein-Festkörper, Teilchenbild für fest/flüssig/gasförmig,
 * waagerechte Balken und ein kleiner Zeitverlauf.
 * Farben nur aus dem Theme.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere, drawSphereShadow, type ChemTheme as Theme } from '../../../sim-core/chem';
import { BOX_H, BOX_W, type GasParticle, type Phase } from './model';

const font = (th: Theme, size: number, weight = 600) => `${weight} ${size}px ${th.font}`;

/** Kasten mit zwei Kammern; liefert das Rechteck, in dem die Teilchen liegen. */
export function drawGasBox(g: CanvasRenderingContext2D, th: Theme, r: Rect, ps: readonly GasParticle[], open: boolean, labels: { left: string; right: string }): Rect {
  const ratio = BOX_W / BOX_H;
  let w = r.w;
  let h = w / ratio;
  if (h > r.h) {
    h = r.h;
    w = h * ratio;
  }
  const x = r.x + (r.w - w) / 2;
  const y = r.y + (r.h - h) / 2;
  const inner = { x, y, w, h };
  g.save();
  // Glaskasten mit Rückwand und Boden für die Tiefe
  const dp = Math.min(20, h * 0.09);
  g.fillStyle = withAlpha('#000000', th.dark ? 0.3 : 0.08);
  g.beginPath();
  g.ellipse(x + w / 2, y + h + 7, w * 0.5, 7, 0, 0, 7);
  g.fill();
  const lg = g.createLinearGradient(0, y, 0, y + h);
  lg.addColorStop(0, th.dark ? '#1a2740' : '#f5faff');
  lg.addColorStop(1, th.dark ? '#101a2b' : '#d3e3f3');
  g.fillStyle = lg;
  roundRect(g, x, y, w, h, 10);
  g.fill();
  g.fillStyle = withAlpha(th.dark ? '#ffffff' : '#5b7fa6', th.dark ? 0.05 : 0.1);
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x + dp, y + h - dp);
  g.lineTo(x + w - dp, y + h - dp);
  g.lineTo(x + w, y + h);
  g.closePath();
  g.fill();
  g.strokeStyle = withAlpha(th.muted, 0.3);
  g.lineWidth = 1;
  g.strokeRect(x + dp, y + dp, w - 2 * dp, h - 2 * dp);
  g.beginPath();
  for (const [ex, ey, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]] as const) {
    g.moveTo(ex + sx * 3, ey + sy * 3);
    g.lineTo(ex + sx * dp, ey + sy * dp);
  }
  g.stroke();
  g.lineWidth = 3;
  g.strokeStyle = th.dark ? '#8797ad' : '#7d8b9e';
  roundRect(g, x, y, w, h, 10);
  g.stroke();
  // Trennwand: geschlossen durchgehend, offen nur oben und unten ein Stummel
  const mx = x + w / 2;
  g.lineWidth = 4;
  g.strokeStyle = open ? withAlpha(th.muted, 0.45) : th.axis;
  g.beginPath();
  if (open) {
    g.moveTo(mx, y);
    g.lineTo(mx, y + h * 0.08);
    g.moveTo(mx, y + h * 0.92);
    g.lineTo(mx, y + h);
  } else {
    g.moveTo(mx, y);
    g.lineTo(mx, y + h);
  }
  g.stroke();
  if (open) {
    g.setLineDash([4, 5]);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(mx, y + h * 0.08);
    g.lineTo(mx, y + h * 0.92);
    g.stroke();
    g.setLineDash([]);
  }
  // Teilchen
  const rad = Math.max(4, Math.min(10, w * 0.0165));
  const col = th.series[0]!;
  for (const p of ps) {
    const px = x + (p.x / BOX_W) * w;
    const py = y + (p.y / BOX_H) * h;
    drawSphereShadow(g, px, py, rad, th.dark, 0.5);
    drawSphere(g, px, py, rad, col, { dark: th.dark });
  }
  // Beschriftung der Kammern
  g.font = font(th, 14, 800);
  g.fillStyle = th.text;
  g.textBaseline = 'bottom';
  g.textAlign = 'center';
  g.fillText(labels.left, x + w / 4, y - 4);
  g.fillText(labels.right, x + (3 * w) / 4, y - 4);
  g.restore();
  return inner;
}

/** Zeitverlauf einer Zahl (z. B. Teilchen links) als kleine Linie mit Mittellinie. */
export function drawTrace(g: CanvasRenderingContext2D, th: Theme, r: Rect, values: readonly number[], max: number, mid: number, label: string, color: string): void {
  g.save();
  g.fillStyle = withAlpha(th.muted, th.dark ? 0.1 : 0.05);
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fill();
  // oben Platz für die Beschriftung lassen
  const y = (v: number) => r.y + r.h - 6 - ((r.h - 26) * v) / Math.max(1, max);
  g.setLineDash([4, 4]);
  g.strokeStyle = withAlpha(th.muted, 0.6);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(r.x + 4, y(mid));
  g.lineTo(r.x + r.w - 4, y(mid));
  g.stroke();
  g.setLineDash([]);
  if (values.length > 1) {
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.beginPath();
    const n = values.length;
    values.forEach((v, i) => {
      const px = r.x + 4 + ((r.w - 8) * i) / Math.max(1, n - 1);
      if (i === 0) g.moveTo(px, y(v));
      else g.lineTo(px, y(v));
    });
    g.stroke();
  }
  g.font = font(th, 11, 600);
  g.fillStyle = th.muted;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(label, r.x + 8, r.y + 4);
  g.restore();
}

/** Ein Einstein-Festkörper: Gitter aus Oszillatoren, Punkte = Energiequanten; Tönung nach Energie je Oszillator. */
export function drawSolid(
  g: CanvasRenderingContext2D,
  th: Theme,
  r: Rect,
  osc: readonly number[],
  from: number,
  to: number,
  color: string,
  title: string,
  sub: string,
): void {
  const n = to - from;
  let q = 0;
  for (let i = from; i < to; i++) q += osc[i]!;
  const hot = Math.min(1, q / Math.max(1, n) / 3);
  g.save();
  g.fillStyle = withAlpha(th.series[1]!, (th.dark ? 0.08 : 0.05) + hot * 0.25);
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = color;
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.stroke();
  // Titel (auf den Block begrenzt, damit schmale Blöcke nichts überdecken)
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  g.font = font(th, 13, 800);
  g.fillStyle = color;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(title, r.x + 10, r.y + 8);
  g.font = font(th, 11, 600);
  g.fillStyle = th.muted;
  g.fillText(sub, r.x + 10, r.y + 26);
  g.restore();
  // Gitter
  const top = r.y + 44;
  const area = { x: r.x + 8, y: top, w: r.w - 16, h: r.y + r.h - 8 - top };
  if (area.h < 10 || n === 0) {
    g.restore();
    return;
  }
  let cols = Math.max(1, Math.round(Math.sqrt((n * area.w) / area.h)));
  let rows = Math.ceil(n / cols);
  while (rows > 1 && (cols - 1) * rows >= n) {
    cols--;
    rows = Math.ceil(n / cols);
  }
  const cell = Math.min(area.w / cols, area.h / rows);
  const ox = area.x + (area.w - cols * cell) / 2;
  const oy = area.y + (area.h - rows * cell) / 2;
  for (let i = 0; i < n; i++) {
    const cx = ox + (i % cols) * cell;
    const cy = oy + Math.floor(i / cols) * cell;
    g.strokeStyle = withAlpha(th.muted, 0.35);
    g.lineWidth = 1;
    roundRect(g, cx + 1.5, cy + 1.5, cell - 3, cell - 3, Math.min(5, cell * 0.2));
    g.stroke();
    const k = osc[from + i]!;
    if (k === 0) continue;
    if (k <= 4 && cell >= 12) {
      const rad = Math.max(1.6, Math.min(4, cell * 0.12));
      const off = cell * 0.22;
      const pos: [number, number][] = k === 1 ? [[0, 0]] : k === 2 ? [[-off, 0], [off, 0]] : k === 3 ? [[-off, off], [off, off], [0, -off]] : [[-off, -off], [off, -off], [-off, off], [off, off]];
      for (const [dx, dy] of pos) drawSphere(g, cx + cell / 2 + dx, cy + cell / 2 + dy, rad, th.series[1]!, { dark: th.dark });
    } else {
      g.fillStyle = th.series[1]!;
      g.font = font(th, Math.max(8, Math.min(13, cell * 0.5)), 800);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(k), cx + cell / 2, cy + cell / 2 + 0.5);
    }
  }
  g.restore();
}

/** Teilchenbild eines Aggregatzustands (Gitter, dicht ungeordnet, wenige weit verteilt); `t` bewegt die Teilchen. */
export function drawPhaseBox(g: CanvasRenderingContext2D, th: Theme, r: Rect, phase: Phase, T: number, t: number): void {
  g.save();
  g.fillStyle = withAlpha(th.series[5]!, th.dark ? 0.1 : 0.06);
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fill();
  g.strokeStyle = withAlpha(th.muted, 0.6);
  g.lineWidth = 1.5;
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.stroke();
  g.beginPath();
  g.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
  g.clip();
  const col = th.series[0]!;
  const rad = Math.max(3, Math.min(9, r.w / 17));
  const amp = Math.min(1, T / 300);
  const dot = (x: number, y: number) => {
    if (phase !== 's') drawSphereShadow(g, x, y, rad, th.dark, 0.6);
    drawSphere(g, x, y, rad, col, { dark: th.dark });
  };
  if (phase === 's') {
    const step = rad * 2.6;
    const cols = Math.floor((r.w - 8) / step);
    const rows = Math.floor((r.h - 8) / step);
    const ox = r.x + (r.w - (cols - 1) * step) / 2;
    const oy = r.y + (r.h - (rows - 1) * step) / 2;
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const k = i * cols + j;
        const jx = Math.sin(t * 9 + k * 1.7) * rad * 0.35 * amp;
        const jy = Math.cos(t * 8 + k * 2.3) * rad * 0.35 * amp;
        dot(ox + j * step + jx, oy + i * step + jy);
      }
  } else if (phase === 'l') {
    const step = rad * 2.25;
    const cols = Math.floor((r.w - 8) / step);
    const rows = Math.floor((r.h * 0.75 - 8) / step);
    const ox = r.x + (r.w - (cols - 1) * step) / 2;
    const base = r.y + r.h - 6 - rad;
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const k = i * cols + j;
        if ((k * 7) % 11 === 0) continue;
        const jx = Math.sin(t * 2.1 + k * 2.9) * rad * 0.9 + ((k * 37) % 7) - 3;
        const jy = Math.cos(t * 1.7 + k * 1.3) * rad * 0.6;
        dot(ox + j * step + jx, base - i * step + jy);
      }
  } else {
    const n = 9;
    for (let k = 0; k < n; k++) {
      const fx = (Math.sin(t * (0.6 + 0.07 * k) + k * 2.4) + 1) / 2;
      const fy = (Math.cos(t * (0.5 + 0.09 * k) + k * 1.1) + 1) / 2;
      dot(r.x + rad + 4 + fx * (r.w - 2 * rad - 8), r.y + rad + 4 + fy * (r.h - 2 * rad - 8));
    }
  }
  g.restore();
}

export interface HBar {
  label: string;
  sub?: string;
  value: number;
  color: string;
  /** Wert verdeckt (Vermuten). */
  hidden?: boolean;
  /** Bild links neben der Beschriftung (Mitte, Kantenlänge). */
  icon?: (x: number, y: number, size: number) => void;
}

/**
 * Waagerechte Balken mit Beschriftung links und Wert rechts; negative Werte
 * gehen von der Null-Linie nach links. Gibt die x-Position der Null zurück.
 */
export function drawHBars(
  g: CanvasRenderingContext2D,
  th: Theme,
  r: Rect,
  bars: readonly HBar[],
  opts: { min: number; max: number; unit: string; format: (v: number) => string; band?: [number, number, string] },
): void {
  if (!bars.length) return;
  g.save();
  const fs = r.w < 400 ? 12 : 14;
  const icons = bars.some((b) => b.icon);
  const rowH = Math.min(icons ? 74 : 46, r.h / bars.length);
  const iconS = icons ? Math.min(rowH - 4, r.w * 0.14, 68) : 0;
  g.font = font(th, fs, 700);
  let labelW = 0;
  for (const b of bars) labelW = Math.max(labelW, g.measureText(b.label).width);
  g.font = font(th, fs - 1, 500);
  for (const b of bars) if (b.sub) labelW = Math.max(labelW, g.measureText(b.sub).width);
  labelW = Math.min(labelW + 12, r.w * (icons ? 0.42 : 0.45)) + iconS;
  g.font = font(th, fs, 600);
  const valueW = Math.max(46, g.measureText(`${opts.format(opts.max)} ${opts.unit}`).width * 0.6 + 8);
  const x0 = r.x + labelW;
  const x1 = r.x + r.w - valueW;
  const scale = (v: number) => x0 + ((v - opts.min) / (opts.max - opts.min)) * (x1 - x0);
  const zero = scale(Math.max(opts.min, Math.min(opts.max, 0)));
  const barH = Math.max(8, Math.min(rowH * 0.56, 28));
  const top = r.y + (r.h - rowH * bars.length) / 2;
  if (opts.band) {
    const [a, b, text] = opts.band;
    g.fillStyle = withAlpha(th.series[2]!, th.dark ? 0.18 : 0.12);
    g.fillRect(scale(a), top - 4, scale(b) - scale(a), rowH * bars.length + 8);
    g.font = font(th, 11, 700);
    g.fillStyle = th.series[2]!;
    g.textAlign = 'center';
    g.textBaseline = 'bottom';
    g.fillText(text, (scale(a) + scale(b)) / 2, top - 6);
  }
  bars.forEach((b, i) => {
    const cy = top + i * rowH + rowH / 2;
    b.icon?.(r.x + iconS / 2, cy, iconS);
    g.font = font(th, fs, 700);
    g.fillStyle = th.text;
    g.textAlign = 'right';
    g.textBaseline = b.sub ? 'bottom' : 'middle';
    g.fillText(b.label, x0 - 8, b.sub ? cy + 1 : cy);
    if (b.sub) {
      g.font = font(th, fs - 1, 500);
      g.fillStyle = th.muted;
      g.textBaseline = 'top';
      // zu lang für den Platz neben dem Bild: am letzten passenden Leerzeichen oder Bindestrich trennen
      const room = labelW - iconS - 6;
      let first = b.sub;
      let rest = '';
      while (g.measureText(first).width > room) {
        const cut = Math.max(first.lastIndexOf(' ', first.length - 2), first.lastIndexOf('-', first.length - 2) + 1);
        if (cut <= 0) break;
        rest = first.slice(cut) + rest;
        first = first.slice(0, cut);
      }
      g.fillText(first.trim(), x0 - 8, cy + 1);
      if (rest) g.fillText(rest.trim(), x0 - 8, cy + 1 + fs * 1.1);
    }
    if (b.hidden) {
      g.setLineDash([4, 4]);
      g.strokeStyle = withAlpha(th.muted, 0.7);
      g.lineWidth = 1.2;
      roundRect(g, x0, cy - barH / 2, (x1 - x0) * 0.6, barH, 4);
      g.stroke();
      g.setLineDash([]);
      g.font = font(th, fs, 800);
      g.fillStyle = th.muted;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('?', x0 + (x1 - x0) * 0.3 - 3, cy);
      return;
    }
    const xv = scale(Math.max(opts.min, Math.min(opts.max, b.value)));
    const left = Math.min(zero, xv);
    const width = Math.max(1.5, Math.abs(xv - zero));
    g.fillStyle = withAlpha(b.color, th.dark ? 0.75 : 0.8);
    roundRect(g, left, cy - barH / 2, width, barH, 4);
    g.fill();
    g.font = font(th, fs, 700);
    g.fillStyle = b.color;
    g.textBaseline = 'middle';
    if (b.value >= 0) {
      g.textAlign = 'left';
      g.fillText(opts.format(b.value), xv + 6, cy);
    } else {
      g.textAlign = 'left';
      g.fillText(opts.format(b.value), zero + 6, cy);
    }
  });
  // Null-Linie
  g.strokeStyle = th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(zero, top - 2);
  g.lineTo(zero, top + rowH * bars.length + 2);
  g.stroke();
  g.restore();
}

/** Senkrechter Balken (für ΔS-Vergleich) mit Wert und Beschriftung; `scale` rechnet Wert → Pixel. */
export function drawVBar(g: CanvasRenderingContext2D, th: Theme, x: number, w: number, zeroY: number, valueY: number, color: string, label: string, value: string, fs = 12): void {
  g.save();
  const top = Math.min(zeroY, valueY);
  const h = Math.max(1.5, Math.abs(valueY - zeroY));
  g.fillStyle = withAlpha(color, th.dark ? 0.75 : 0.82);
  roundRect(g, x, top, w, h, 4);
  g.fill();
  g.font = font(th, fs, 800);
  g.fillStyle = color;
  g.textAlign = 'center';
  g.textBaseline = valueY <= zeroY ? 'bottom' : 'top';
  g.fillText(value, x + w / 2, valueY <= zeroY ? valueY - 4 : valueY + 4);
  g.font = font(th, fs - 1, 700);
  g.fillStyle = th.text;
  g.textBaseline = valueY <= zeroY ? 'top' : 'bottom';
  g.fillText(label, x + w / 2, valueY <= zeroY ? zeroY + 5 : zeroY - 5);
  g.restore();
}
