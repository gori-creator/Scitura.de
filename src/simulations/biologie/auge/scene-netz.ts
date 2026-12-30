/** Ansicht „Netzhaut“: Szene bei Tag und in der Dämmerung, Sehzellen und ihre Verteilung. */
import { offscreenCanvas, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, legend, paragraph, type PanelView } from '../../../sim-core/bio';
import { colorShare, coneDensity, coneShare, lightState, rodDensity } from './model';

export interface NetzState {
  bright: number;
  /** Abstand von der Mitte in Grad (0 … 60) */
  deg: number;
}

const SW = 480;
const SH = 270;

/** Straßenszene mit rotem Auto, grünem Baum und blauem Schild (Foto oder gezeichnet) */
function paintStreet(g: CanvasRenderingContext2D, v: PanelView): void {
  const own = v.image('street');
  if (own) {
    const k = Math.max(SW / own.width, SH / own.height);
    g.drawImage(own, (SW - own.width * k) / 2, (SH - own.height * k) / 2, own.width * k, own.height * k);
    return;
  }
  const land = v.image('land');
  if (land) g.drawImage(land, 0, 0, SW, SH);
  else {
    g.fillStyle = '#a9cdf0';
    g.fillRect(0, 0, SW, SH);
    g.fillStyle = '#6da544';
    g.fillRect(0, SH * 0.62, SW, SH * 0.38);
  }
  // Straße in Fluchtperspektive
  g.fillStyle = '#5b5f66';
  g.beginPath();
  g.moveTo(SW * 0.52, SH * 0.64);
  g.lineTo(SW * 0.6, SH * 0.64);
  g.lineTo(SW * 0.98, SH);
  g.lineTo(SW * 0.2, SH);
  g.fill();
  g.strokeStyle = '#f4f4ec';
  g.lineWidth = 4;
  g.setLineDash([14, 12]);
  g.beginPath();
  g.moveTo(SW * 0.56, SH * 0.66);
  g.lineTo(SW * 0.6, SH);
  g.stroke();
  g.setLineDash([]);
  const tree = v.image('tree');
  if (tree) {
    const h = SH * 0.78;
    const w = (h * tree.width) / tree.height;
    g.drawImage(tree, SW * 0.06, SH * 0.18, w, h);
  } else {
    g.fillStyle = '#6e4a2e';
    g.fillRect(SW * 0.15, SH * 0.55, 14, SH * 0.35);
    g.fillStyle = '#2f8a3a';
    g.beginPath();
    g.arc(SW * 0.17, SH * 0.45, SH * 0.2, 0, 2 * Math.PI);
    g.fill();
  }
  // rotes Auto
  const x = SW * 0.62;
  const y = SH * 0.74;
  g.fillStyle = '#d3261e';
  roundRect(g, x, y, 128, 36, 12);
  g.fill();
  g.beginPath();
  g.moveTo(x + 24, y + 2);
  g.lineTo(x + 42, y - 24);
  g.lineTo(x + 90, y - 24);
  g.lineTo(x + 108, y + 2);
  g.fill();
  g.fillStyle = '#bfe0f5';
  g.beginPath();
  g.moveTo(x + 34, y);
  g.lineTo(x + 46, y - 18);
  g.lineTo(x + 64, y - 18);
  g.lineTo(x + 64, y);
  g.fill();
  g.beginPath();
  g.moveTo(x + 70, y);
  g.lineTo(x + 70, y - 18);
  g.lineTo(x + 87, y - 18);
  g.lineTo(x + 98, y);
  g.fill();
  for (const wx of [x + 28, x + 102]) {
    g.fillStyle = '#20222a';
    g.beginPath();
    g.arc(wx, y + 36, 14, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = '#b8bcc4';
    g.beginPath();
    g.arc(wx, y + 36, 6, 0, 2 * Math.PI);
    g.fill();
  }
  // blaues Schild
  g.fillStyle = '#6a6e76';
  g.fillRect(SW * 0.47, SH * 0.42, 5, SH * 0.34);
  g.fillStyle = '#1f62c4';
  g.beginPath();
  g.arc(SW * 0.475, SH * 0.42, 24, 0, 2 * Math.PI);
  g.fill();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(SW * 0.475, SH * 0.42 + 13);
  g.lineTo(SW * 0.475, SH * 0.42 - 12);
  g.lineTo(SW * 0.475 - 8, SH * 0.42 - 3);
  g.moveTo(SW * 0.475, SH * 0.42 - 12);
  g.lineTo(SW * 0.475 + 8, SH * 0.42 - 3);
  g.stroke();
}

let cache: { key: string; color: HTMLCanvasElement; gray: HTMLCanvasElement } | null = null;

/** Farbbild und Stäbchen-Bild (grau; Rot wirkt dunkel, Blau-Grün heller), zwischengespeichert */
function streetImages(v: PanelView): { color: HTMLCanvasElement; gray: HTMLCanvasElement } {
  const key = ['street', 'land', 'tree'].map((k) => (v.image(k) ? 1 : 0)).join('');
  if (cache?.key === key) return cache;
  const color = offscreenCanvas(SW, SH, 1);
  paintStreet(color.g, v);
  const gray = offscreenCanvas(SW, SH, 1);
  gray.g.drawImage(color.canvas, 0, 0);
  const data = gray.g.getImageData(0, 0, SW, SH);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const y = Math.min(255, 0.05 * d[i]! + 0.62 * d[i + 1]! + 0.42 * d[i + 2]!);
    d[i] = y * 0.9;
    d[i + 1] = y * 0.97;
    d[i + 2] = Math.min(255, y * 1.08);
  }
  gray.g.putImageData(data, 0, 0);
  cache = { key, color: color.canvas, gray: gray.canvas };
  return cache;
}

function sceneCard(v: PanelView, r: Rect, s: NetzState): void {
  const g = v.g;
  card(v, r, v.th.series[3]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('netzScene'), v.th.series[3]!);
    const textH = 46;
    const w = Math.min(r.w - 24, ((r.y + r.h - y - textH - 6) * SW) / SH);
    const h = (w * SH) / SW;
    const x = r.x + (r.w - w) / 2;
    const img = streetImages(v);
    g.save();
    roundRect(g, x, y, w, h, 8);
    g.clip();
    g.drawImage(img.gray, x, y, w, h);
    g.globalAlpha = colorShare(s.bright);
    g.drawImage(img.color, x, y, w, h);
    g.globalAlpha = 1;
    g.fillStyle = withAlpha('#030614', 0.74 * (1 - Math.min(1, s.bright / 80)));
    g.fillRect(x, y, w, h);
    // In der Dämmerung sieht die Mitte schlechter
    const night = Math.max(0, (35 - s.bright) / 35);
    if (night > 0) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const spot = g.createRadialGradient(cx, cy, 0, cx, cy, h * 0.3);
      spot.addColorStop(0, withAlpha('#02030a', 0.75 * night));
      spot.addColorStop(1, withAlpha('#02030a', 0));
      g.fillStyle = spot;
      g.fillRect(x, y, w, h);
    }
    g.restore();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x + w / 2 - 8, y + h / 2);
    g.lineTo(x + w / 2 + 8, y + h / 2);
    g.moveTo(x + w / 2, y + h / 2 - 8);
    g.lineTo(x + w / 2, y + h / 2 + 8);
    g.stroke();
    paragraph(v, v.hide ? v.tr('netzHidden') : v.tr(`st_${lightState(s.bright)}`), r.x + 14, y + h + 6, r.w - 28, { size: 13, weight: 650, maxH: r.y + r.h - (y + h + 6) - 3 });
  });
}

const CONE_COLORS = ['#4f6fe8', '#2fa84f', '#e0483a'] as const;

function mosaic(v: PanelView, r: Rect, s: NetzState): void {
  const g = v.g;
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    const where = s.deg < 0.5 ? v.tr('atCenter') : v.tr('atDeg', { a: v.fmt.num(s.deg, 0) });
    let y = cardTitle(v, r, v.tr('netzZoom', { w: where }), v.th.series[0]!, where);
    const items = [
      { text: v.tr('coneS'), icon: (x: number, yy: number) => blob(v, x, yy, 7, CONE_COLORS[0]) },
      { text: v.tr('coneM'), icon: (x: number, yy: number) => blob(v, x, yy, 7, CONE_COLORS[1]) },
      { text: v.tr('coneL'), icon: (x: number, yy: number) => blob(v, x, yy, 7, CONE_COLORS[2]) },
      { text: v.tr('rodW'), icon: (x: number, yy: number) => blob(v, x, yy, 4.5, '#b8b3c9') },
    ];
    const lh = legend(v, items, r.x + 12, 0, r.w - 24, false);
    const h = r.y + r.h - y - lh - 10;
    const box: Rect = { x: r.x + 10, y, w: r.w - 20, h: Math.max(40, h) };
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = '#1b1420';
    g.fill();
    g.clip();
    const share = coneShare(s.deg);
    // Zapfen werden zum Rand hin dicker und seltener, Stäbchen füllen die Lücken
    const cell = 17 + Math.min(1, s.deg / 30) * 3;
    const coneR = (s.deg < 1 ? 0.48 : 0.62 + Math.min(1, s.deg / 20) * 0.25) * cell;
    const rnd = seededRandom(97);
    const state = lightState(s.bright);
    const coneOn = state === 'tag' ? 1 : state === 'daemmerung' ? 0.6 : 0.22;
    const rodOn = state === 'tag' ? 0.3 : state === 'daemmerung' ? 0.85 : 1;
    const rows = Math.ceil(box.h / (cell * 0.87)) + 1;
    const cols = Math.ceil(box.w / cell) + 1;
    const cones: [number, number, number][] = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = box.x + i * cell + (j % 2 ? cell / 2 : 0) + (rnd() - 0.5) * 2;
        const yy = box.y + j * cell * 0.87 + (rnd() - 0.5) * 2;
        const isCone = rnd() < share;
        const t = rnd();
        if (isCone) cones.push([x, yy, s.deg < 1 ? (t < 0.04 ? 0 : t < 0.55 ? 2 : 1) : t < 0.1 ? 0 : t < 0.58 ? 2 : 1]);
        else {
          g.globalAlpha = rodOn;
          for (let k = 0; k < 4; k++) {
            const dx = (k % 2 ? 1 : -1) * cell * 0.22;
            const dy = (k < 2 ? -1 : 1) * cell * 0.2;
            blob(v, x + dx, yy + dy, cell * 0.2, '#b8b3c9');
          }
          g.globalAlpha = 1;
        }
      }
    }
    for (const [x, yy, type] of cones) {
      g.globalAlpha = coneOn;
      blob(v, x, yy, coneR, CONE_COLORS[type]!);
      g.globalAlpha = 1;
    }
    g.restore();
    legend(v, items, r.x + 12, box.y + box.h + 2, r.w - 24);
  });
}

function blob(v: PanelView, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * Math.PI);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.35)';
  g.beginPath();
  g.arc(x - r * 0.3, y - r * 0.3, r * 0.34, 0, 2 * Math.PI);
  g.fill();
}

function curveCard(v: PanelView, r: Rect, s: NetzState, setDeg: (d: number) => void): void {
  const g = v.g;
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, v.tr('netzCurve'), v.th.series[2]!);
    const items = [
      { text: v.tr('cones'), icon: (x: number, yy: number) => blob(v, x, yy, 6, CONE_COLORS[2]) },
      { text: v.tr('rods'), icon: (x: number, yy: number) => blob(v, x, yy, 5, v.th.series[4]!) },
    ];
    y += legend(v, items, r.x + 14, y - 4, r.w - 28);
    const left = r.x + 24;
    const right = r.x + r.w - 18;
    const bottom = r.y + r.h - 38;
    const top = y + 2;
    const X = (d: number) => left + (d / 60) * (right - left);
    const Y = (k: number) => bottom - k * (bottom - top);
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(left, top);
    g.lineTo(left, bottom);
    g.lineTo(right, bottom);
    g.stroke();
    // blinder Fleck: etwa 15° (auf der Nasenseite der Netzhaut), keine Sehzellen
    g.fillStyle = withAlpha(v.th.text, 0.12);
    g.fillRect(X(12.5), top, X(17.5) - X(12.5), bottom - top);
    const line = (f: (d: number) => number, color: string) => {
      g.strokeStyle = color;
      g.lineWidth = 2.6;
      g.beginPath();
      let pen = false;
      for (let d = 0; d <= 60; d += 0.5) {
        if (d > 12.5 && d < 17.5) {
          pen = false;
          continue;
        }
        if (pen) g.lineTo(X(d), Y(f(d) * 0.94));
        else g.moveTo(X(d), Y(f(d) * 0.94));
        pen = true;
      }
      g.stroke();
    };
    line(coneDensity, CONE_COLORS[2]);
    line(rodDensity, v.th.series[4]!);
    for (const d of [0, 20, 40, 60]) label(v, `${d}°`, X(d), bottom + 15, { size: 11, align: 'center', color: v.th.muted });
    label(v, v.tr('center'), r.x + 12, bottom + 29, { size: 11, color: v.th.muted });
    label(v, v.tr('edge'), right, bottom + 29, { size: 11, align: 'right', color: v.th.muted });
    label(v, v.tr('p_blind'), X(15), bottom - 12, { size: fit(v, v.tr('p_blind'), 11, 90), align: 'center', color: v.th.muted, halo: true });
    const x = X(s.deg);
    g.strokeStyle = v.th.series[0]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, top);
    g.lineTo(x, bottom);
    g.stroke();
    g.fillStyle = v.th.series[0]!;
    g.beginPath();
    g.arc(x, bottom, 7, 0, 2 * Math.PI);
    g.fill();
    v.grab('curve', { x: left - 12, y: top, w: right - left + 24, h: bottom - top + 14 }, (px) => setDeg(Math.round(Math.max(0, Math.min(60, ((px - left) / (right - left)) * 60)))));
  });
}

export function drawNetz(v: PanelView, r: Rect, s: NetzState, setDeg: (d: number) => void): void {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const a = Math.round(Math.min(H * 0.34, (full * SH) / SW + 80));
    const b = Math.round((H - a - 2 * gap) * 0.53);
    sceneCard(v, { x: pad, y: pad, w: full, h: a }, s);
    mosaic(v, { x: pad, y: pad + a + gap, w: full, h: b }, s);
    curveCard(v, { x: pad, y: pad + a + b + 2 * gap, w: full, h: H - a - b - 2 * gap }, s, setDeg);
    return;
  }
  const lw = Math.round(full * 0.54);
  const a = Math.round(H * 0.62);
  sceneCard(v, { x: pad, y: pad, w: lw, h: a }, s);
  curveCard(v, { x: pad, y: pad + a + gap, w: lw, h: H - a - gap }, s, setDeg);
  mosaic(v, { x: pad + lw + gap, y: pad, w: full - lw - gap, h: H }, s);
}
