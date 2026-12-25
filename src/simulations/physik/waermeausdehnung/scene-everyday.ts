/** Ansicht „Alltag“: Brückenfuge, Schienenstoß und Freileitung mit Diagramm und Tabelle. */
import { offscreenCanvas, scaledSprite, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { fx, layout, nf, say, segment, text, values, type Row, type View } from './common';
import { axes, curve, point } from './graph';
import { ALPHA, BRIDGE, cableSag, gapWidth, lengthChange, LINE, RAIL, T0 } from './physics';
import { footer } from './tiles';

export type Everyday = 'bruecke' | 'schiene' | 'leitung';

/** Fotos der Brückenfuge: 1200 × 600, Spalt in der Mitte bei x ≈ 620. */
const JOINT = { w: 1200, h: 600, cx: 620 } as const;

const sprites = new Map<string, HTMLCanvasElement>();
/** Foto in w × h, im Dunkelmodus mit Schleier; null ohne Foto. */
function sprite(v: View, key: string, w: number, h: number): HTMLCanvasElement | null {
  const img = v.image(key);
  if (!img || w < 4 || h < 4) return null;
  const base = scaledSprite(img, w, h, v.dpr);
  if (!v.th.dark) return base;
  const id = `${key}|${Math.round(w * 2)}|${Math.round(h * 2)}|${v.dpr}|${v.th.bg}`;
  let out = sprites.get(id);
  if (!out) {
    const { canvas, g } = offscreenCanvas(w, h, v.dpr);
    g.drawImage(base, 0, 0, w, h);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = withAlpha(v.th.bg, 0.45);
    g.fillRect(0, 0, w, h);
    if (sprites.size > 16) sprites.clear();
    sprites.set(id, (out = canvas));
  }
  return out;
}

export function drawEveryday(v: View, r: Rect, s: { av: Everyday; jt: number }): void {
  const L = layout(v, r, 0, { a: 0.32, b: 0.27, t: 0.17 });
  if (s.av === 'leitung') drawLine(v, L.a, s.jt);
  else drawJoint(v, L.a, s.av, s.jt);
  drawEverydayChart(v, L.b, s.av, s.jt);
  values(v, L.t, everydayRows(v, s.av, s.jt));
  const msg = {
    bruecke: say(v, 'Die Fuge lässt der Brücke Platz. Ohne sie würde sich die Fahrbahn im Sommer wölben oder reißen. Die Fugenbreite ist um ein Vielfaches vergrößert gezeichnet.', 'The joint gives the bridge room. Without it the deck would buckle or crack in summer. The joint width is drawn many times magnified.'),
    schiene: say(v, 'Alte Gleise haben Stoßlücken. Heute werden Schienen oft lückenlos verschweißt und so fest gehalten, dass sie sich nicht ausdehnen können.', 'Old tracks have gaps. Today rails are often welded without gaps and held so firmly that they cannot expand.'),
    leitung: say(v, 'Im Sommer ist das Seil länger und hängt tiefer. Die Leitung wird im Winter gespannt und hat dann weniger Durchhang.', 'In summer the cable is longer and sags lower. In winter it is tighter and sags less.'),
  }[s.av];
  footer(v, L.foot, { text: msg, tone: 'info' }, s.av === 'bruecke' ? ['bridge', 'loop', 'pipe'] : s.av === 'schiene' ? ['rail', 'train', 'loop'] : ['pylon']);
}

function drawLine(v: View, r: Rect, jt: number): void {
  const g = v.g;
  const y0 = r.y + 36;
  const xa = r.x + 34;
  const xb = r.x + r.w - 34;
  const f = cableSag(LINE.span, LINE.f0, ALPHA.aluminium, jt);
  const ppm = (r.h - 80) / 7;
  const pylon = v.image('pylon');
  for (const x of [xa, xb]) {
    if (pylon) {
      // Foto (384 × 768): oberste Traverse bei y 130, Mitte x 192, Fuß bei y 748
      const kp = (r.y + r.h - 6 - y0) / (748 - 130);
      g.save();
      softShadow(g, v.th.dark, 6, 2);
      g.drawImage(scaledSprite(pylon, 384 * kp, 768 * kp, v.dpr), x - 192 * kp, y0 - 130 * kp, 384 * kp, 768 * kp);
      g.restore();
    } else {
      segment(v, x, r.y + r.h - 6, x, y0 - 10, v.th.text, 3);
      segment(v, x - 14, y0, x + 14, y0, v.th.text, 3);
    }
  }
  const cable = (ff: number, col: string, w: number, dash: number[]) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.setLineDash(dash);
    g.beginPath();
    for (let k = 0; k <= 40; k++) {
      const u = k / 40;
      const x = xa + (xb - xa) * u;
      const y = y0 + 4 * ff * ppm * u * (1 - u);
      if (k) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
    g.setLineDash([]);
  };
  cable(LINE.f0, v.th.muted, 1.5, [5, 4]);
  cable(f, v.th.series[3]!, 3, []);
  text(v, `${nf(v, jt)}\u00a0°C`, r.x + r.w / 2, r.y + 18, { size: 16, weight: 700, align: 'center' });
  text(v, `f = ${v.hidden ? '?' : fx(v, f, 2)}\u00a0m`, (xa + xb) / 2, y0 + f * ppm + 22, { size: 13, weight: 700, color: v.th.series[3]!, align: 'center' });
}

function drawJoint(v: View, r: Rect, av: 'bruecke' | 'schiene', jt: number): void {
  const g = v.g;
  const isBridge = av === 'bruecke';
  const L = isBridge ? BRIDGE.L : RAIL.L;
  const g0 = isBridge ? BRIDGE.gap0 : RAIL.gap0;
  const gap = gapWidth(ALPHA.steel, L, g0, jt);
  const warm = jt >= T0 ? v.th.series[1]! : v.th.series[0]!;
  text(v, `${nf(v, jt)}\u00a0°C`, r.x + r.w - 6, r.y + 16, { size: 16, weight: 700, color: warm, align: 'right' });
  // Übersicht: Bauteil mit Länge
  const y = r.y + 30;
  const x0 = r.x + 8;
  const xEnd = r.x + r.w * 0.68;
  const bridge = isBridge ? v.image('bridge') : null;
  if (bridge) {
    // Foto (1024 × 384): Fahrbahn x 23 … 1000, Oberkante y 30, Pfeiler bis y 371
    const kb = (xEnd - x0) / 977;
    const rows = Math.min(384, 30 + (r.h * 0.28) / kb);
    g.drawImage(bridge, 0, 0, 1024, rows, xEnd - 1000 * kb, y - 30 * kb, 1024 * kb, rows * kb);
  } else {
    g.fillStyle = withAlpha(warm, 0.45);
    g.fillRect(x0, y, xEnd - x0, isBridge ? 14 : 9);
  }
  text(v, `${nf(v, L)}\u00a0m`, (x0 + xEnd) / 2, y - 8, { size: 13, weight: 700, align: 'center', color: v.th.muted });
  g.fillStyle = withAlpha(v.th.muted, 0.8);
  g.fillRect(xEnd + 8, y, r.x + r.w - xEnd - 16, isBridge ? 14 : 9);
  // Lupe: die Stoßstelle vergrößert
  const zy = r.y + r.h * 0.46;
  const zh = r.h * 0.36;
  const mm = gap * 1000;
  const maxMm = Math.max(1, gapWidth(ALPHA.steel, L, g0, -20) * 1000);
  const gpx = (mm / maxMm) * Math.min(100, r.w * 0.28);
  const cx = r.x + r.w / 2;
  segment(v, xEnd + 4, y + 18, cx, zy - 4, v.th.muted, 1.2, [3, 3]);
  const jw = r.w - 16;
  const jl = isBridge ? sprite(v, 'jointL', jw, (jw * JOINT.h) / JOINT.w) : null;
  const jr = isBridge ? sprite(v, 'jointR', jw, (jw * JOINT.h) / JOINT.w) : null;
  if (jl && jr) {
    const k = jw / JOINT.w;
    const ih = JOINT.h * k;
    g.save();
    g.beginPath();
    g.rect(x0, zy, jw, zh);
    g.clip();
    g.fillStyle = withAlpha(v.th.dark ? v.th.bg : v.th.text, 0.85);
    g.fillRect(cx - gpx / 2 - 30, zy, gpx + 60, zh);
    g.drawImage(jl, cx - gpx / 2 - JOINT.cx * k, zy + zh / 2 - ih / 2, jw, ih);
    g.drawImage(jr, cx + gpx / 2 - JOINT.cx * k, zy + zh / 2 - ih / 2, jw, ih);
    g.restore();
  } else {
    const rh = isBridge ? zh : zh * 0.55;
    g.fillStyle = withAlpha(warm, 0.55);
    g.fillRect(x0, zy, cx - gpx / 2 - x0, rh);
    g.fillStyle = withAlpha(v.th.muted, 0.8);
    g.fillRect(cx + gpx / 2, zy, x0 + jw - cx - gpx / 2, rh);
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.5;
    g.strokeRect(x0, zy, cx - gpx / 2 - x0, rh);
    g.strokeRect(cx + gpx / 2, zy, x0 + jw - cx - gpx / 2, rh);
  }
  const gapName = isBridge ? say(v, 'Fuge', 'joint') : say(v, 'Lücke', 'gap');
  const label = v.hidden ? '?' : mm > 0 ? `${fx(v, mm, 1)}\u00a0mm` : say(v, 'zu', 'closed');
  text(v, `${gapName}: ${label}`, cx, r.y + r.h - 6, { size: 14, weight: 700, align: 'center' });
}

function drawEverydayChart(v: View, r: Rect, av: Everyday, jt: number): void {
  const col = v.th.series[3]!;
  if (av === 'leitung') {
    const f = (t: number) => cableSag(LINE.span, LINE.f0, ALPHA.aluminium, t);
    const ax = axes(v, r, { xMin: -20, xMax: 50, yMin: 0, yMax: 7, xLabel: 'ϑ in °C', yLabel: say(v, 'Durchhang in m', 'sag in m'), yDigits: 0 });
    curve(v, ax, f, -20, 50, col);
    point(v, ax, jt, f(jt), col);
    return;
  }
  const L = av === 'bruecke' ? BRIDGE.L : RAIL.L;
  const g0 = av === 'bruecke' ? BRIDGE.gap0 : RAIL.gap0;
  const f = (t: number) => gapWidth(ALPHA.steel, L, g0, t) * 1000;
  const ax = axes(v, r, { xMin: -20, xMax: 50, yMin: 0, yMax: f(-20) * 1.12, xLabel: 'ϑ in °C', yLabel: av === 'bruecke' ? say(v, 'Fuge in mm', 'joint in mm') : say(v, 'Lücke in mm', 'gap in mm'), yDigits: 0 });
  curve(v, ax, f, -20, 50, col);
  point(v, ax, jt, f(jt), col);
}

function everydayRows(v: View, av: Everyday, jt: number): Row[] {
  const list = [...new Set([-20, 0, 20, 50, jt])].sort((x, y) => x - y);
  return list.map((t): Row => {
    let value: string;
    let label = `ϑ = ${nf(v, t)}\u00a0°C`;
    if (av === 'leitung') value = `${fx(v, cableSag(LINE.span, LINE.f0, ALPHA.aluminium, t), 2)}\u00a0m`;
    else {
      const L = av === 'bruecke' ? BRIDGE.L : RAIL.L;
      const g0 = av === 'bruecke' ? BRIDGE.gap0 : RAIL.gap0;
      const d = lengthChange(ALPHA.steel, L, t - T0) * 1000;
      if (!v.hidden) label += `, ΔL = ${d > 0 ? '+' : ''}${fx(v, d, 1)}\u00a0mm`;
      value = `${fx(v, gapWidth(ALPHA.steel, L, g0, t) * 1000, 1)}\u00a0mm`;
    }
    return { label, value: v.hidden ? '?' : value, strong: t === jt };
  });
}
