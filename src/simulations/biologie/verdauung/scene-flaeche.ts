/** Ansicht „Oberfläche“: vom glatten Rohr zu den Mikrovilli, die Fläche im Vergleich mit einem Badmintonfeld. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { areaAt, COURT, courtArea, FACTORS, totalFactor } from './model';
import { organColors } from './organs';

export interface AreaState {
  stufe: number;
}

/** Nachkommastellen passend zur Größe: 0,236 / 0,38 / 2,45 / 31,9 */
export const areaDigits = (stufe: number): number => [3, 2, 2, 1][stufe] ?? 1;

function picture(v: PanelView, r: Rect, stufe: number): void {
  const g = v.g;
  const c = organColors(v);
  const dark = v.th.dark;
  const wall = c.small;
  const inside = mixColor(wall, dark ? '#10161f' : '#ffffff', 0.55);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  if (stufe <= 1) {
    // Rohrstück, aufgeschnitten
    const len = Math.min(r.w * 0.82, 400);
    const R = Math.min(r.h * 0.34, len * 0.3);
    const x0 = cx - len / 2;
    const x1 = cx + len / 2;
    const ell = R * 0.34;
    const gr = g.createLinearGradient(0, cy - R, 0, cy + R);
    gr.addColorStop(0, mixColor(wall, '#000000', 0.18));
    gr.addColorStop(0.45, mixColor(wall, '#ffffff', 0.25));
    gr.addColorStop(1, mixColor(wall, '#000000', 0.25));
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = 12;
    g.shadowOffsetY = 6;
    g.beginPath();
    g.moveTo(x0, cy - R);
    g.lineTo(x1, cy - R);
    g.ellipse(x1, cy, ell, R, 0, -Math.PI / 2, Math.PI / 2);
    g.lineTo(x0, cy + R);
    g.ellipse(x0, cy, ell, R, 0, Math.PI / 2, -Math.PI / 2);
    g.fillStyle = gr;
    g.fill();
    g.shadowColor = 'transparent';
    // Fenster ins Innere
    roundRect(g, x0 + len * 0.1, cy - R * 0.62, len * 0.72, R * 1.24, R * 0.3);
    g.fillStyle = inside;
    g.fill();
    g.strokeStyle = c.edge;
    g.lineWidth = 1.4;
    g.stroke();
    if (stufe === 1) {
      g.save();
      roundRect(g, x0 + len * 0.1, cy - R * 0.62, len * 0.72, R * 1.24, R * 0.3);
      g.clip();
      const n = 9;
      for (let i = 0; i < n; i++) {
        const x = x0 + len * 0.13 + (i * len * 0.7) / n;
        for (const side of [-1, 1]) {
          g.beginPath();
          g.moveTo(x, cy + side * R * 0.66);
          g.quadraticCurveTo(x + 4, cy + side * R * 0.02, x + len * 0.028, cy + side * R * 0.05);
          g.quadraticCurveTo(x + len * 0.052, cy + side * R * 0.02, x + len * 0.055, cy + side * R * 0.66);
          g.fillStyle = wall;
          g.fill();
          g.strokeStyle = c.edge;
          g.lineWidth = 1;
          g.stroke();
        }
      }
      g.restore();
    }
    g.beginPath();
    g.ellipse(x1, cy, ell, R, 0, 0, Math.PI * 2);
    g.fillStyle = wall;
    g.fill();
    g.strokeStyle = c.edge;
    g.lineWidth = 1.4;
    g.stroke();
    g.beginPath();
    g.ellipse(x1, cy, ell * 0.72, R * 0.76, 0, 0, Math.PI * 2);
    g.fillStyle = mixColor(wall, '#000000', 0.45);
    g.fill();
    if (stufe === 1)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        g.beginPath();
        g.ellipse(x1 + Math.cos(a) * ell * 0.55, cy + Math.sin(a) * R * 0.6, ell * 0.2, R * 0.13, a, 0, Math.PI * 2);
        g.fillStyle = wall;
        g.fill();
      }
    if (stufe === 0) {
      // Maße
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.4;
      const y = cy + R + 16;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.moveTo(x0, y - 6);
      g.lineTo(x0, y + 6);
      g.moveTo(x1, y - 6);
      g.lineTo(x1, y + 6);
      g.moveTo(x1 + ell + 10, cy - R);
      g.lineTo(x1 + ell + 10, cy + R);
      g.stroke();
      label(v, `3 m`, cx, y + 14, { size: 14, weight: 700, align: 'center' });
      label(v, `${v.fmt.num(2.5, 1)} cm`, Math.min(x1 + ell + 14, r.x + r.w - 4), cy - R - 12, { size: 14, weight: 700, align: 'right' });
    }
  } else if (stufe === 2) {
    // Zotten auf einer Falte
    const base = r.y + r.h * 0.88;
    const fold = (x: number) => base - Math.exp(-(((x - cx) / (r.w * 0.28)) ** 2)) * r.h * 0.26;
    const h = r.h * 0.46;
    for (const [row, shade, off] of [
      [1, 0.3, 14],
      [0, 0, 0],
    ] as const) {
      const n = Math.max(7, Math.floor(r.w / 40));
      for (let i = 0; i <= n; i++) {
        const x = r.x + (i + (row ? 0.5 : 0)) * (r.w / n);
        const y = fold(x) - off;
        const hh = h * (0.85 + 0.15 * Math.sin(i * 2.3 + row));
        const w = Math.min(13, r.w / n / 3);
        const lean = Math.sin(i * 1.7) * 6 + (v.still ? 0 : Math.sin(v.time + i) * 2);
        g.beginPath();
        g.moveTo(x - w, y + 6);
        g.bezierCurveTo(x - w * 1.15, y - hh * 0.6, x - w + lean, y - hh, x + lean, y - hh);
        g.bezierCurveTo(x + w + lean, y - hh, x + w * 1.15, y - hh * 0.6, x + w, y + 6);
        g.closePath();
        g.fillStyle = mixColor(wall, '#000000', shade);
        g.fill();
        g.strokeStyle = c.edge;
        g.lineWidth = 1;
        g.stroke();
      }
    }
    g.beginPath();
    g.moveTo(r.x - 4, r.y + r.h + 4);
    for (let x = r.x - 4; x <= r.x + r.w + 4; x += 8) g.lineTo(x, fold(x));
    g.lineTo(r.x + r.w + 4, r.y + r.h + 4);
    g.closePath();
    g.fillStyle = mixColor(wall, '#000000', 0.14);
    g.fill();
  } else {
    // Drei Zellen mit Bürstensaum
    const w = Math.min(r.w * 0.29, 130);
    const top = cy - r.h * 0.08;
    const bottom = r.y + r.h * 0.94;
    for (let k = -1; k <= 1; k++) {
      const x = cx + k * (w + 3);
      roundRect(g, x - w / 2, top, w, bottom - top, 10);
      const gr = g.createLinearGradient(0, top, 0, bottom);
      gr.addColorStop(0, mixColor(wall, '#ffffff', 0.2));
      gr.addColorStop(1, mixColor(wall, '#000000', 0.12));
      g.fillStyle = gr;
      g.fill();
      g.strokeStyle = c.edge;
      g.lineWidth = 1.4;
      g.stroke();
      g.beginPath();
      g.ellipse(x, top + (bottom - top) * 0.62, w * 0.24, (bottom - top) * 0.16, 0, 0, Math.PI * 2);
      g.fillStyle = withAlpha(v.th.series[4]!, 0.7);
      g.fill();
      const n = 10;
      const mw = w / n;
      const mh = r.h * 0.24;
      for (let i = 0; i < n; i++) {
        const sway = v.still ? 0 : Math.sin(v.time * 1.5 + i * 0.6 + k) * 1.6;
        const bx = x - w / 2 + i * mw + mw * 0.15;
        g.beginPath();
        g.moveTo(bx, top + 4);
        g.lineTo(bx + sway, top - mh + mw * 0.35);
        g.quadraticCurveTo(bx + sway + mw * 0.35, top - mh - 3, bx + sway + mw * 0.7, top - mh + mw * 0.35);
        g.lineTo(bx + mw * 0.7, top + 4);
        g.fillStyle = mixColor(wall, '#ffffff', 0.1);
        g.fill();
        g.strokeStyle = c.edge;
        g.lineWidth = 1;
        g.stroke();
      }
    }
  }
  g.restore();
}

function levels(v: PanelView, r: Rect, s: AreaState, inner: number): void {
  const col = organColors(v).small;
  card(v, r, col);
  clipTo(v, r, () => {
    const gap = 5;
    const two = r.w < 420;
    const cw = two ? (r.w - 16 - gap) / 2 : (r.w - 16 - 3 * gap) / 4;
    [0, 1, 2, 3].forEach((i) => {
      const q: Rect = { x: r.x + 8 + (two ? i % 2 : i) * (cw + gap), y: r.y + 10 + (two ? Math.floor(i / 2) * 33 : 0), w: cw, h: 29 };
      chip(v, q, v.tr(`s${i}`), i === s.stufe, v.th.series[0]!, 13);
      v.hit(`st_${i}`, q, v.tr(`s${i}`));
    });
    const top = r.y + (two ? 78 : 46);
    const textH = two ? 62 : 56;
    const pic: Rect = { x: r.x + 4, y: top, w: r.w - 8, h: r.y + r.h - top - textH - 24 };
    picture(v, pic, s.stufe);
    const ty = pic.y + pic.h + 2;
    const cap = s.stufe ? v.tr(`aSize${s.stufe}`) : '';
    label(v, cap ? `${cap} · ${v.tr('aScale')}` : v.tr('aScale'), r.x + r.w / 2, ty + 8, { size: 11.5, align: 'center', color: v.th.muted });
    paragraph(v, v.tr(`a${s.stufe}`), r.x + inner, ty + 20, r.w - 2 * inner, { size: 14, maxH: r.y + r.h - ty - 24 });
  });
}

function numbers(v: PanelView, r: Rect, s: AreaState, inner: number): void {
  const g = v.g;
  card(v, r, v.th.series[0]!);
  clipTo(v, r, () => {
    const head = v.hide ? v.tr('aHidden') : v.tr('aArea', { a: v.fmt.num(areaAt(s.stufe), areaDigits(s.stufe)) });
    const y = cardTitle(v, r, head, v.th.series[0]!);
    const rows = 4;
    const rowH = Math.min(34, (r.y + r.h - y - 26) / rows);
    const x = r.x + inner;
    const w = r.w - 2 * inner;
    const max = areaAt(3);
    for (let i = 0; i < rows; i++) {
      const yy = y + i * rowH;
      const on = i <= s.stufe;
      const name = `${v.tr(`s${i}`)}${i ? ` × ${v.fmt.num(FACTORS[i]!, 1)}` : ''}`;
      label(v, name, x, yy + rowH / 2, { size: fit(v, name, 13, w * 0.44, i === s.stufe ? 700 : 500), weight: i === s.stufe ? 700 : 500, color: on ? v.th.text : v.th.muted });
      const bx = x + w * 0.46;
      const bw = w * 0.3;
      roundRect(g, bx, yy + rowH / 2 - 5, bw, 10, 5);
      g.fillStyle = withAlpha(v.th.text, 0.08);
      g.fill();
      if (!v.hide) {
        roundRect(g, bx, yy + rowH / 2 - 5, Math.max(3, (bw * areaAt(i)) / max), 10, Math.min(5, Math.max(1.5, (bw * areaAt(i)) / max / 2)));
        g.fillStyle = i === s.stufe ? v.th.series[0]! : withAlpha(v.th.series[0]!, on ? 0.5 : 0.2);
        g.fill();
      }
      label(v, v.hide ? '?' : `${v.fmt.num(areaAt(i), areaDigits(i))} m²`, x + w, yy + rowH / 2, { size: 13, align: 'right', weight: i === s.stufe ? 700 : 500, color: on ? v.th.text : v.th.muted });
    }
    const foot = v.hide ? v.tr('aSteps') : `${v.tr('aSteps')} · ${v.tr('aTotal', { f: v.fmt.num(totalFactor(s.stufe), totalFactor(s.stufe) % 1 && totalFactor(s.stufe) < 100 ? 1 : 0) })}`;
    label(v, foot, x, y + rows * rowH + 12, { size: fit(v, foot, 12.5, w), color: v.th.muted });
  });
}

function court(v: PanelView, r: Rect, s: AreaState, inner: number): void {
  const g = v.g;
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    const y = cardTitle(v, r, v.tr('aCourtShort'), v.th.series[2]!);
    const noteH = r.h < 190 ? 34 : 56;
    const k = Math.min((r.w - 2 * inner) / COURT.length, (r.y + r.h - y - noteH - 26) / COURT.width);
    const w = COURT.length * k;
    const h = COURT.width * k;
    const x = r.x + (r.w - w) / 2;
    g.fillStyle = mixColor(v.th.series[2]!, v.th.dark ? '#10161f' : '#ffffff', v.th.dark ? 0.6 : 0.62);
    g.fillRect(x, y, w, h);
    g.strokeStyle = v.th.dark ? 'rgba(255,255,255,0.75)' : '#ffffff';
    g.lineWidth = 2;
    g.strokeRect(x + 1, y + 1, w - 2, h - 2);
    g.beginPath();
    for (const f of [0.057, 0.352, 0.648, 0.943]) {
      g.moveTo(x + w * f, y);
      g.lineTo(x + w * f, y + h);
    }
    for (const f of [0.075, 0.925]) {
      g.moveTo(x, y + h * f);
      g.lineTo(x + w, y + h * f);
    }
    g.moveTo(x, y + h / 2);
    g.lineTo(x + w * 0.352, y + h / 2);
    g.moveTo(x + w * 0.648, y + h / 2);
    g.lineTo(x + w, y + h / 2);
    g.stroke();
    // Netz
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.5;
    g.setLineDash([5, 3]);
    g.beginPath();
    g.moveTo(x + w / 2, y - 4);
    g.lineTo(x + w / 2, y + h + 4);
    g.stroke();
    g.setLineDash([]);
    if (!v.hide) {
      // Fläche als Fliese im gleichen Maßstab, unten links
      const a = areaAt(s.stufe);
      const th = Math.min(h, Math.sqrt(a) * k);
      const tw = (a * k * k) / th;
      g.fillStyle = withAlpha(v.th.series[1]!, 0.88);
      g.fillRect(x, y + h - th, tw, th);
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 1.5;
      g.strokeRect(x, y + h - th, Math.max(2, tw), Math.max(2, th));
    }
    const t = `${v.tr('aCourt', { a: v.fmt.num(courtArea(), 1) })} · ${v.tr('aHalf', { a: v.fmt.num(courtArea() / 2, 1) })}`;
    label(v, t, r.x + r.w / 2, y + h + 14, { size: fit(v, t, 12.5, r.w - 2 * inner), align: 'center', weight: 600 });
    // die neueren Messwerte würden in Aufgaben die Lösung verraten
    if (!v.hide) paragraph(v, v.tr('aNote'), r.x + inner, y + h + 26, r.w - 2 * inner, { size: 12.5, maxH: r.y + r.h - y - h - 28, color: v.th.muted });
  });
}

export function drawArea(v: PanelView, r: Rect, s: AreaState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  if (f.narrow) {
    const a: Rect = { x: pad, y: pad, w: full, h: Math.round(H * 0.47) };
    const b: Rect = { x: pad, y: a.y + a.h + gap, w: full, h: Math.round(H * 0.25) };
    levels(v, a, s, inner);
    numbers(v, b, s, inner);
    court(v, { x: pad, y: b.y + b.h + gap, w: full, h: r.h - pad - b.y - b.h - gap }, s, inner);
  } else {
    const a: Rect = { x: pad, y: pad, w: Math.round(full * 0.56), h: H };
    const rx = a.x + a.w + gap;
    const b: Rect = { x: rx, y: pad, w: full - a.w - gap, h: Math.round(H * 0.45) };
    levels(v, a, s, inner);
    numbers(v, b, s, inner);
    court(v, { x: rx, y: b.y + b.h + gap, w: b.w, h: H - b.h - gap }, s, inner);
  }
}
