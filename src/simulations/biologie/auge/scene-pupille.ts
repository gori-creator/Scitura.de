/** Ansicht „Pupille“: Auge von vorn, Öffnung im Vergleich und Regelkreis. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, wrap, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { areaFactor, pupilDiameter } from './model';

export interface PupilState {
  /** Helligkeit 0 … 100 */
  bright: number;
  /** gezeichneter Durchmesser in mm (gleitet nach) */
  d: number;
}

/** Iris hat etwa 12 mm Durchmesser */
const IRIS_MM = 12;

/** Iris mit Faserstruktur und Pupille */
export function drawIris(v: PanelView, cx: number, cy: number, R: number, mm: number): void {
  const g = v.g;
  const rp = (R * mm) / IRIS_MM;
  const gr = g.createRadialGradient(cx, cy, rp * 0.9, cx, cy, R);
  gr.addColorStop(0, '#b9813c');
  gr.addColorStop(0.35, '#8e5f2c');
  gr.addColorStop(0.9, '#6a451f');
  gr.addColorStop(1, '#3a2814');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(cx, cy, R, 0, 2 * Math.PI);
  g.fill();
  const rnd = seededRandom(11);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R * 0.97, 0, 2 * Math.PI);
  g.clip();
  g.lineCap = 'round';
  for (let i = 0; i < 170; i++) {
    const a = (i / 170) * 2 * Math.PI + rnd() * 0.03;
    const r0 = rp + (R - rp) * rnd() * 0.25;
    const r1 = rp + (R - rp) * (0.45 + rnd() * 0.55);
    const wob = (rnd() - 0.5) * 0.12;
    g.strokeStyle = rnd() < 0.5 ? withAlpha('#f0c27a', 0.45) : withAlpha('#2c1b0b', 0.45);
    g.lineWidth = Math.max(0.7, R * 0.012 * (0.5 + rnd()));
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.quadraticCurveTo(cx + Math.cos(a + wob) * (r0 + r1) * 0.5, cy + Math.sin(a + wob) * (r0 + r1) * 0.5, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g.stroke();
  }
  g.restore();
  g.fillStyle = '#07070a';
  g.beginPath();
  g.arc(cx, cy, rp, 0, 2 * Math.PI);
  g.fill();
  // Spiegelungen
  g.fillStyle = withAlpha('#ffffff', 0.9);
  g.beginPath();
  g.ellipse(cx - R * 0.32, cy - R * 0.34, R * 0.11, R * 0.085, -0.5, 0, 2 * Math.PI);
  g.fill();
  g.fillStyle = withAlpha('#ffffff', 0.45);
  g.beginPath();
  g.arc(cx + R * 0.3, cy + R * 0.3, R * 0.05, 0, 2 * Math.PI);
  g.fill();
}

/** Auge von vorn: Lider, Wimpern, Lederhaut, Iris; `w` = Breite der Lidspalte */
export function drawFrontEye(v: PanelView, cx: number, cy: number, w: number, mm: number): void {
  const g = v.g;
  const h = w * 0.43;
  const skin = v.th.dark ? '#a97c64' : '#e8bfa3';
  const open = () => {
    g.beginPath();
    g.moveTo(cx - w / 2, cy + h * 0.06);
    g.bezierCurveTo(cx - w * 0.28, cy - h * 0.66, cx + w * 0.22, cy - h * 0.7, cx + w / 2, cy - h * 0.06);
    g.bezierCurveTo(cx + w * 0.26, cy + h * 0.6, cx - w * 0.24, cy + h * 0.62, cx - w / 2, cy + h * 0.06);
    g.closePath();
  };
  // Haut um das Auge, weich auslaufend
  const soft = g.createRadialGradient(cx, cy, w * 0.3, cx, cy, w * 0.57);
  soft.addColorStop(0, skin);
  soft.addColorStop(0.7, withAlpha(skin, 0.95));
  soft.addColorStop(1, withAlpha(skin, 0));
  g.save();
  g.translate(cx, cy);
  g.scale(1, 0.68);
  g.translate(-cx, -cy);
  g.fillStyle = soft;
  g.beginPath();
  g.arc(cx, cy, w * 0.57, 0, 2 * Math.PI);
  g.fill();
  g.restore();
  g.save();
  open();
  g.clip();
  const sc = g.createRadialGradient(cx, cy, w * 0.1, cx, cy, w * 0.55);
  sc.addColorStop(0, v.th.dark ? '#dcd8d4' : '#fdfcfa');
  sc.addColorStop(1, v.th.dark ? '#a89c98' : '#e4d5cf');
  g.fillStyle = sc;
  g.fillRect(cx - w / 2, cy - h, w, 2 * h);
  drawIris(v, cx, cy - h * 0.02, h * 0.45, mm);
  // Schatten unter dem Oberlid
  g.strokeStyle = withAlpha('#3b2418', 0.22);
  g.lineWidth = h * 0.14;
  open();
  g.stroke();
  g.restore();
  // Lidränder
  g.strokeStyle = mixColor(skin, '#5a2c18', 0.45);
  g.lineWidth = Math.max(2, w * 0.012);
  open();
  g.stroke();
  // Lidfalte
  g.strokeStyle = withAlpha('#6a3a22', 0.45);
  g.lineWidth = Math.max(1.5, w * 0.008);
  g.beginPath();
  g.moveTo(cx - w * 0.44, cy - h * 0.3);
  g.bezierCurveTo(cx - w * 0.22, cy - h * 0.92, cx + w * 0.2, cy - h * 0.95, cx + w * 0.45, cy - h * 0.4);
  g.stroke();
  // Wimpern entlang des oberen und unteren Lids
  const bez = (t: number, p: readonly number[]) => {
    const u = 1 - t;
    return u * u * u * p[0]! + 3 * u * u * t * p[1]! + 3 * u * t * t * p[2]! + t * t * t * p[3]!;
  };
  const rnd = seededRandom(5);
  g.strokeStyle = '#2a1a12';
  g.lineCap = 'round';
  for (const [up, n, len] of [
    [true, 60, 0.19],
    [false, 34, 0.09],
  ] as const) {
    const xs = up ? [cx - w / 2, cx - w * 0.28, cx + w * 0.22, cx + w / 2] : [cx - w / 2, cx - w * 0.24, cx + w * 0.26, cx + w / 2];
    const ys = up ? [cy + h * 0.06, cy - h * 0.66, cy - h * 0.7, cy - h * 0.06] : [cy + h * 0.06, cy + h * 0.62, cy + h * 0.6, cy - h * 0.06];
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const x = bez(t, xs);
      const y = bez(t, ys);
      const l = h * len * (0.45 + rnd() * 0.7) * Math.sin(Math.PI * t) ** 0.35;
      const side = (t - 0.4) * 2 + (rnd() - 0.5) * 0.3;
      g.lineWidth = Math.max(1, w * (up ? 0.0045 : 0.003));
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + side * l * 0.3, y + (up ? -l * 0.9 : l * 0.9), x + side * l, y + (up ? -l * 0.8 : l * 0.95));
      g.stroke();
    }
  }
}

function eyeCard(v: PanelView, r: Rect, s: PupilState): void {
  card(v, r);
  clipTo(v, r, () => {
    const g = v.g;
    label(v, v.tr('pupTitle'), r.x + 14, r.y + 18, { size: 14, weight: 650, halo: true });
    const w = Math.min(r.w - 40, (r.h - 70) * 1.55);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2 + 8;
    drawFrontEye(v, cx, cy, w, s.d);
    const h = w * 0.43;
    // Beschriftung Iris und Pupille
    const lead = (text: string, x0: number, y0: number, x1: number, y1: number, align: CanvasTextAlign) => {
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      label(v, text, x0 + (align === 'left' ? -4 : 4), y0 + 9, { size: 13, weight: 700, align, halo: true });
    };
    const R = h * 0.45;
    lead(v.hide ? '?' : v.tr('pupLabel'), r.x + 16, r.y + r.h - 28, cx - ((R * s.d) / 12) * 0.6, cy + ((R * s.d) / 12) * 0.5, 'left');
    lead(v.hide ? '?' : v.tr('irisLabel'), r.x + r.w - 16, r.y + r.h - 28, cx + R * 0.6, cy + R * 0.66, 'right');
    // Helligkeit als Sonne/Mond
    const bx = r.x + r.w - 30;
    const by = r.y + 24;
    g.fillStyle = mixColor('#6d7b92', '#ffc21a', s.bright / 100);
    g.beginPath();
    g.arc(bx, by, 9, 0, 2 * Math.PI);
    g.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const l = 12 + (s.bright / 100) * 6;
      g.strokeStyle = g.fillStyle;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(bx + Math.cos(a) * 12, by + Math.sin(a) * 12);
      g.lineTo(bx + Math.cos(a) * l, by + Math.sin(a) * l);
      g.stroke();
    }
    label(v, `${v.fmt.num(s.bright, 0)} %`, bx - 22, by + 1, { size: 13, weight: 700, align: 'right' });
  });
}

function areaCard(v: PanelView, r: Rect, s: PupilState): void {
  const g = v.g;
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('areaTitle'), v.th.series[0]!);
    const d = pupilDiameter(s.bright);
    const room = r.y + r.h - y - 58;
    const unit = Math.min(room / 8, (r.w - 40) / 20);
    const cy = y + 4 + 4 * unit;
    const sizes: [string, number, boolean][] = [
      ['2 mm', 2, false],
      [`${v.fmt.num(d, 1)} mm`, d, true],
      ['8 mm', 8, false],
    ];
    sizes.forEach(([text, mm, now], i) => {
      const x = r.x + r.w * (0.18 + 0.32 * i);
      g.fillStyle = now ? '#0b0b10' : withAlpha(v.th.text, 0.18);
      g.beginPath();
      g.arc(x, cy, (mm / 2) * unit, 0, 2 * Math.PI);
      g.fill();
      if (now) {
        g.strokeStyle = v.th.series[0]!;
        g.lineWidth = 3;
        g.stroke();
      }
      label(v, v.hide && now ? '?' : text, x, y + 8 * unit + 16, { size: 13, weight: now ? 750 : 500, align: 'center', color: now ? v.th.series[0] : v.th.muted });
    });
    const text = !v.hide && areaFactor(d) < 1.05 ? v.tr('areaSame') : v.tr('areaText', { f: v.hide ? '?' : v.fmt.num(areaFactor(d), 1) });
    paragraph(v, text, r.x + 14, y + 8 * unit + 30, r.w - 28, { size: 13.5, weight: 700, maxH: r.y + r.h - (y + 8 * unit + 30) - 4 });
  });
}

/** kleines Zeichen im Regelkreis: 0 Netzhaut, 1 Gehirn, 2 Muskel, 3 Pupille */
function icon(v: PanelView, i: number, x: number, y: number, r: number): void {
  const g = v.g;
  g.save();
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  if (i === 0) {
    g.strokeStyle = v.th.dark ? '#d18a5c' : '#d9773f';
    g.beginPath();
    g.arc(x - r * 0.3, y, r, -1.1, 1.1);
    g.stroke();
    g.fillStyle = v.th.series[3]!;
    g.fillRect(x - r * 0.9, y - 1.5, r, 3);
  } else if (i === 1) {
    g.fillStyle = v.th.dark ? '#c98fa0' : '#e3a1b4';
    for (const [dx, dy, k] of [
      [-0.35, 0, 0.62],
      [0.25, -0.2, 0.68],
      [0.35, 0.3, 0.5],
      [-0.1, 0.35, 0.45],
    ] as const) {
      g.beginPath();
      g.arc(x + dx * r, y + dy * r, k * r, 0, 2 * Math.PI);
      g.fill();
    }
  } else if (i === 2) {
    g.strokeStyle = v.th.dark ? '#d8635b' : '#c4514b';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(x, y, r * 0.75, 0, 2 * Math.PI);
    g.stroke();
  } else {
    g.fillStyle = '#8e5f2c';
    g.beginPath();
    g.arc(x, y, r, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = '#07070a';
    g.beginPath();
    g.arc(x, y, r * 0.45, 0, 2 * Math.PI);
    g.fill();
  }
  g.restore();
}

function loopCard(v: PanelView, r: Rect, s: PupilState): void {
  const g = v.g;
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('loopTitle'), v.th.series[2]!);
    const textH = Math.min(104, (r.y + r.h - y) * 0.5);
    const gh = r.y + r.h - y - textH;
    const bw = (r.w - 40) / 2;
    const bh = Math.min(52, gh / 2 - 8);
    // im Uhrzeigersinn: oben links, oben rechts, unten rechts, unten links
    const pos = [
      [r.x + 14, y],
      [r.x + 26 + bw, y],
      [r.x + 26 + bw, y + gh - bh - 2],
      [r.x + 14, y + gh - bh - 2],
    ] as const;
    pos.forEach(([x, by], i) => {
      roundRect(g, x, by, bw, bh, 10);
      g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.2 : 0.1);
      g.fill();
      icon(v, i, x + 17, by + bh / 2, Math.min(11, bh * 0.28));
      const lines = wrap(v, v.tr(`loop${i + 1}`), bw - 38, 12, 600).slice(0, 3);
      lines.forEach((t, k) => label(v, t, x + 33, by + bh / 2 + (k - (lines.length - 1) / 2) * 14, { size: fit(v, t, 12, bw - 36, 600), weight: 600 }));
    });
    const arrow = (x0: number, y0: number, x1: number, y1: number) => {
      const a = Math.atan2(y1 - y0, x1 - x0);
      g.strokeStyle = v.th.series[2]!;
      g.fillStyle = v.th.series[2]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      g.beginPath();
      g.moveTo(x1 + Math.cos(a) * 3, y1 + Math.sin(a) * 3);
      g.lineTo(x1 - Math.cos(a - 0.5) * 7, y1 - Math.sin(a - 0.5) * 7);
      g.lineTo(x1 - Math.cos(a + 0.5) * 7, y1 - Math.sin(a + 0.5) * 7);
      g.fill();
    };
    arrow(r.x + 15 + bw, y + bh / 2, r.x + 24 + bw, y + bh / 2);
    arrow(r.x + 26 + bw * 1.5, y + bh + 3, r.x + 26 + bw * 1.5, y + gh - bh - 6);
    arrow(r.x + 24 + bw, y + gh - bh / 2 - 2, r.x + 16 + bw, y + gh - bh / 2 - 2);
    arrow(r.x + 14 + bw * 0.5, y + gh - bh - 5, r.x + 14 + bw * 0.5, y + bh + 4);
    const key = s.bright >= 65 ? 'loopBright' : s.bright <= 35 ? 'loopDark' : 'loopMid';
    let ty = y + gh + 6;
    ty += paragraph(v, v.hide ? '?' : v.tr(key), r.x + 14, ty, r.w - 28, { size: 13, weight: 650, maxH: textH * 0.55 }) + 4;
    paragraph(v, v.tr('darkNote'), r.x + 14, ty, r.w - 28, { size: 12, color: v.th.muted, maxH: r.y + r.h - ty - 4 });
  });
}

export function drawPupilScene(v: PanelView, r: Rect, s: PupilState): void {
  const f = frame(r);
  const { pad, gap } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const a = Math.round(Math.min(H * 0.34, full * 0.74));
    const b = Math.round((H - a - 2 * gap) * 0.4);
    eyeCard(v, { x: pad, y: pad, w: full, h: a }, s);
    areaCard(v, { x: pad, y: pad + a + gap, w: full, h: b }, s);
    loopCard(v, { x: pad, y: pad + a + b + 2 * gap, w: full, h: H - a - b - 2 * gap }, s);
    return;
  }
  const lw = Math.round(full * 0.56);
  eyeCard(v, { x: pad, y: pad, w: lw, h: H }, s);
  const rw = full - lw - gap;
  const a = Math.round((H - gap) * 0.42);
  areaCard(v, { x: pad + lw + gap, y: pad, w: rw, h: a }, s);
  loopCard(v, { x: pad + lw + gap, y: pad + a + gap, w: rw, h: H - a - gap }, s);
}
