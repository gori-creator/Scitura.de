/** Skizzen zu den Aufgaben: zeigen den Aufbau mit den gegebenen Zahlen, nie die Lösung. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, coldColor, hotColor, nf, tag, tempColor, text, waveArrow, type View } from './common';
import type { HeatTask } from './tasks';
import { drawTile } from './tiles';

export type SketchId = 'arten' | 'schicht' | 'frage' | 'wand' | 'haus' | 'strahler' | 'kurve' | 'fenster' | 'kollektor' | 'anfassen' | 'kleidung';

const nbsp = '\u00a0';

export function drawSketch(v: View, r: Rect, task: HeatTask): void {
  if (r.h < 70 || r.w < 120) return;
  box(v, r);
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  const w = Math.min(r.w - 16, 420);
  const h = Math.min(r.h - 16, 220);
  const c: Rect = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
  const cx = c.x + c.w / 2;
  const cy = c.y + c.h / 2;
  const [a = 0, b = 0] = task.values;
  switch (task.sketch) {
    case 'arten': {
      // drei Symbole nebeneinander, ohne eines hervorzuheben
      const s = c.w / 3;
      const names = [v.tr('sk_leitung'), v.tr('sk_stroemung'), v.tr('sk_strahlung')];
      for (let i = 0; i < 3; i++) {
        const x = c.x + s * (i + 0.5);
        const y = cy - 10;
        const k = Math.min(s * 0.36, c.h * 0.3, 40);
        if (i === 0) {
          roundRect(g, x - k, y - 8, 2 * k, 16, 4);
          g.fillStyle = withAlpha(v.th.text, 0.2);
          g.fill();
          for (let j = 0; j < 5; j++) {
            g.beginPath();
            g.arc(x - k + 6 + (j * (2 * k - 12)) / 4, y, 4, 0, Math.PI * 2);
            g.fillStyle = tempColor(v, 4 - j, 0, 4);
            g.fill();
          }
        } else if (i === 1) {
          g.strokeStyle = withAlpha(hotColor(v), 0.9);
          g.lineWidth = 3;
          g.beginPath();
          g.arc(x, y, k * 0.75, Math.PI * 0.2, Math.PI * 1.75);
          g.stroke();
          const e = Math.PI * 1.75;
          arrow(v, x + k * 0.75 * Math.cos(e - 0.2), y + k * 0.75 * Math.sin(e - 0.2), x + k * 0.75 * Math.cos(e + 0.3), y + k * 0.75 * Math.sin(e + 0.3), hotColor(v), 3);
        } else {
          for (const dy of [-12, 0, 12]) waveArrow(v, x - k, y + dy, x + k, y + dy, hotColor(v), 2);
        }
        text(v, names[i]!, x, y + Math.min(k + 24, c.h / 2), { size: 12, color: v.th.muted, align: 'center' });
      }
      break;
    }
    case 'frage': {
      const keys = task.photos.slice(0, 2);
      const tw = (c.w - 8) / keys.length;
      keys.forEach((key, i) => drawTile(v, { x: c.x + i * (tw + 8), y: c.y, w: tw, h: c.h }, key, v.tr(`ph_${key}`)));
      break;
    }
    case 'schicht': {
      const bw = Math.min(c.w * 0.18, 70);
      const top = c.y + 26;
      const hh = c.h - 52;
      g.fillStyle = withAlpha(v.th.series[3]!, 0.6);
      g.fillRect(cx - bw / 2, top, bw, hh);
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.5;
      g.strokeRect(cx - bw / 2, top, bw, hh);
      arrow(v, c.x + c.w * 0.1, top + hh / 2, c.x + c.w * 0.9, top + hh / 2, hotColor(v), 5);
      tag(v, v.tr('sk_hot'), c.x + c.w * 0.18, top + 14, hotColor(v), c);
      tag(v, v.tr('sk_cold'), c.x + c.w * 0.82, top + 14, coldColor(v), c);
      tag(v, `ΔT = ${nf(v, task.values[3]!, 0)}${nbsp}K`, cx, c.y + 12, v.th.text, c);
      tag(v, `d = ${nf(v, a, 0)}${nbsp}cm · A = ${nf(v, task.values[2]!, 0)}${nbsp}m²`, cx, c.y + c.h - 12, v.th.text, c);
      break;
    }
    case 'wand': {
      const scale = Math.min(c.w * 0.6, 240) / 58;
      const w1 = a * scale;
      const w2 = Math.max(10, b * scale);
      const x0 = cx - (w1 + w2) / 2;
      const top = c.y + 30;
      const hh = c.h - 62;
      g.fillStyle = withAlpha(v.th.series[3]!, 0.75);
      g.fillRect(x0, top, w1, hh);
      g.fillStyle = withAlpha(v.th.muted, 0.3);
      g.fillRect(x0 + w1, top, w2, hh);
      g.strokeStyle = v.th.text;
      g.strokeRect(x0, top, w1, hh);
      g.strokeRect(x0 + w1, top, w2, hh);
      tag(v, v.tr('inside'), x0 - 10, top + hh / 2, hotColor(v), c, 'right');
      tag(v, v.tr('outside'), x0 + w1 + w2 + 10, top + hh / 2, coldColor(v), c, 'left');
      tag(v, `${v.tr('brick')} ${nf(v, a, a % 1 ? 1 : 0)}${nbsp}cm`, x0 + w1 / 2, c.y + 14, v.th.text, c);
      tag(v, `${v.tr('insul')} ${nf(v, b, 0)}${nbsp}cm`, x0 + w1 + w2 / 2, c.y + c.h - 14, v.th.text, c);
      break;
    }
    case 'haus':
    case 'kleidung':
    case 'kurve':
    case 'strahler':
    case 'kollektor':
    case 'fenster':
    case 'anfassen':
      drawOther(v, c, task);
  }
  g.restore();
}

function drawOther(v: View, c: Rect, task: HeatTask): void {
  const g = v.g;
  const cx = c.x + c.w / 2;
  const cy = c.y + c.h / 2;
  const [a = 0, b = 0] = task.values;
  if (task.sketch === 'haus') {
    const hw = Math.min(c.w * 0.34, 130);
    const top = c.y + c.h * 0.3;
    g.fillStyle = withAlpha(hotColor(v), 0.16);
    g.fillRect(cx - hw / 2, top, hw, c.h * 0.6);
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.strokeRect(cx - hw / 2, top, hw, c.h * 0.6);
    g.beginPath();
    g.moveTo(cx - hw / 2 - 10, top);
    g.lineTo(cx, c.y + 6);
    g.lineTo(cx + hw / 2 + 10, top);
    g.stroke();
    for (const d of [-1, 1]) arrow(v, cx + d * (hw / 2 - 12), top + c.h * 0.3, cx + d * (hw / 2 + 46), top + c.h * 0.3, hotColor(v), 4);
    if (task.kind === 'loss') {
      tag(v, `A = ${nf(v, a, 0)}${nbsp}m²`, cx, top + c.h * 0.18, v.th.text, c);
      tag(v, `20${nbsp}°C | ${nf(v, task.values[2]!, 0)}${nbsp}°C`, cx, c.y + c.h - 12, v.th.text, c);
    } else {
      tag(v, `P = ${nf(v, a, 0)}${nbsp}W`, cx, top + c.h * 0.18, v.th.text, c);
      tag(v, `t = ${nf(v, b, 0)}${nbsp}h`, cx, c.y + c.h - 12, v.th.text, c);
    }
  } else if (task.sketch === 'kleidung') {
    // Schichtenbild: Haut – Kleidung – Luft
    const top = c.y + 24;
    const hh = c.h - 48;
    const x0 = c.x + c.w * 0.15;
    const sw = c.w * 0.18;
    const parts = [
      { w: sw, col: withAlpha(hotColor(v), 0.45), label: v.tr('sk_skin') },
      { w: sw * 0.9, col: withAlpha(v.th.series[2]!, 0.4), label: v.tr('sk_cloth') },
      { w: sw * 0.9, col: withAlpha(coldColor(v), 0.18), label: v.tr('sk_air') },
    ];
    let x = x0;
    for (const p of parts) {
      g.fillStyle = p.col;
      g.fillRect(x, top, p.w, hh);
      text(v, p.label, x + p.w / 2, top + hh + 16, { size: 12, align: 'center', color: v.th.muted });
      x += p.w;
    }
    arrow(v, x0 + sw * 0.5, top + hh / 2, x + c.w * 0.1, top + hh / 2, hotColor(v), 5);
    tag(v, `33${nbsp}°C`, x0 + sw / 2, c.y + 12, hotColor(v), c);
    tag(v, `${nf(v, a, 0)}${nbsp}°C`, x + c.w * 0.06, c.y + 12, coldColor(v), c);
  } else if (task.sketch === 'kurve') {
    const x0 = c.x + 30;
    const y0 = c.y + c.h - 24;
    const x1 = c.x + c.w - 14;
    const y1 = c.y + 14;
    arrow(v, x0, y0, x1, y0, v.th.text, 1.5);
    arrow(v, x0, y0, x0, y1, v.th.text, 1.5);
    g.strokeStyle = hotColor(v);
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const y = y0 - (y0 - y1 - 14) * (0.25 + 0.75 * Math.exp(-2.2 * u));
      if (i) g.lineTo(x0 + u * (x1 - x0 - 16), y);
      else g.moveTo(x0, y);
    }
    g.stroke();
    tag(v, `${nf(v, a, 0)}${nbsp}°C`, x0 + 8, y1 + 12, hotColor(v), c, 'left');
    tag(v, `20${nbsp}°C`, x1 - 8, y0 - 14, coldColor(v), c, 'right');
    text(v, 't', x1, y0 + 18, { align: 'right', size: 12 });
    text(v, 'T', x0 - 10, y1 + 8, { size: 12 });
  } else if (task.sketch === 'strahler') {
    const rad = Math.min(c.h * 0.2, 34);
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fillStyle = withAlpha(hotColor(v), 0.5);
    g.fill();
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * Math.PI * 2;
      waveArrow(v, cx + (rad + 6) * Math.cos(an), cy + (rad + 6) * Math.sin(an), cx + (rad + 42) * Math.cos(an), cy + (rad + 42) * Math.sin(an), hotColor(v), 2, v.t * 5);
    }
    tag(v, `${nf(v, a, 0)}${nbsp}°C`, cx, cy, v.th.text, c);
    if (b) tag(v, `ε = ${nf(v, b, 2)}`, c.x + 8, c.y + c.h - 12, v.th.text, c, 'left');
  } else if (task.sketch === 'kollektor') {
    const x0 = c.x + c.w * 0.2;
    const x1 = c.x + c.w * 0.85;
    const y0 = c.y + c.h - 20;
    const y1 = c.y + c.h * 0.45;
    g.strokeStyle = v.th.text;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    g.strokeStyle = withAlpha(coldColor(v), 0.6);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x0, y0 - 16);
    g.lineTo(x1, y1 - 16);
    g.stroke();
    g.beginPath();
    g.arc(c.x + 26, c.y + 24, 13, 0, Math.PI * 2);
    g.fillStyle = v.th.series[3]!;
    g.fill();
    for (const f of [0.3, 0.55, 0.8]) arrow(v, c.x + 44, c.y + 34, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - 22, v.th.series[3]!, 2);
    tag(v, `G = ${nf(v, a, 0)}${nbsp}W/m²`, c.x + 46, c.y + 14, v.th.text, c, 'left');
    tag(v, `ΔT = ${nf(v, b, 0)}${nbsp}K`, c.x + c.w - 6, c.y + c.h - 12, hotColor(v), c, 'right');
  } else if (task.sketch === 'fenster') {
    const s = Math.min(c.w * 0.3, c.h - 50);
    for (const [x, label, panes] of [
      [c.x + c.w * 0.25, '5,8', 1],
      [c.x + c.w * 0.75, '0,7', 3],
    ] as const) {
      const top = cy - s / 2 - 6;
      g.fillStyle = withAlpha(coldColor(v), 0.2);
      g.fillRect(x - s / 2, top, s, s);
      g.strokeStyle = v.th.text;
      g.lineWidth = 3;
      for (let i = 0; i < panes; i++) g.strokeRect(x - s / 2 + i * 5, top + i * 5, s - i * 10, s - i * 10);
      tag(v, `U = ${v.lang === 'de' ? label : label.replace(',', '.')}`, x, top + s + 16, v.th.text, c);
    }
    arrow(v, cx - 18, cy - 6, cx + 18, cy - 6, v.th.muted, 3);
    tag(v, `A = ${nf(v, a, 0)}${nbsp}m² · ΔT = ${nf(v, b, 0)}${nbsp}K`, cx, c.y + 10, v.th.text, c);
  } else if (task.sketch === 'anfassen') {
    const s = Math.min(c.w * 0.28, c.h - 40);
    (['cubeIron', 'cubeWood'] as const).forEach((key, i) => {
      const x = c.x + c.w * (0.28 + 0.44 * i);
      drawTile(v, { x: x - s / 2, y: c.y + 4, w: s, h: s }, key);
      tag(v, `${v.tr(i ? 'sk_wood' : 'sk_metal')}: ${nf(v, a, 0)}${nbsp}°C`, x, c.y + s + 20, v.th.text, c);
    });
  }
}
