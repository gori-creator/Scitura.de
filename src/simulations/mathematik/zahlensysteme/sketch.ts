/** Skizzen zu den Aufgaben: zeigen genau die Angaben der Aufgabe, nie die Lösung. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { fitSize, panel, sub, text, type View } from './common';
import { babylonDigits, EGYPT_VALUES } from './model';
import { big } from './num';
import { gable } from './scene-roemisch';
import { babylonPlace, egyptNumber, egyptSign, romanText } from './signs';
import type { Sketch } from './tasks';

/** Kästchen mit je einem Zeichen nebeneinander. */
function boxes(v: View, r: Rect, chars: readonly string[]): void {
  const w = Math.min(100, r.w / chars.length);
  const h = Math.min(132, r.h);
  const x0 = r.x + (r.w - w * chars.length) / 2;
  const y = r.y + (r.h - h) / 2;
  chars.forEach((c, i) => {
    const b: Rect = { x: x0 + i * w + 3, y, w: w - 6, h };
    panel(v, b, 0.06);
    text(v, c, b.x + b.w / 2, b.y + b.h / 2, { size: Math.min(62, b.w * 0.75, h * 0.55), weight: 800, align: 'center', base: 'middle' });
  });
}

/** Diese Skizzen passen sich selbst an die Fläche an und werden nicht vergrößert. */
const SELF_SIZED: readonly Sketch['kind'][] = ['bundle', 'gable', 'egypt'];

/** Skizze auf die freie Fläche vergrößern (höchstens 1,8-fach). */
export function drawSketch(v: View, r: Rect, s: Sketch): void {
  const f = SELF_SIZED.includes(s.kind) ? 1 : Math.max(1, Math.min(1.8, r.h / 175, r.w / 250));
  v.g.save();
  v.g.translate(r.x, r.y);
  v.g.scale(f, f);
  sketch(v, { x: 0, y: 0, w: r.w / f, h: r.h / f }, s);
  v.g.restore();
}

function sketch(v: View, r: Rect, s: Sketch): void {
  if (r.h < 44 || r.w < 120) return;
  const g = v.g;
  const col = v.th.series[1]!;
  switch (s.kind) {
    case 'bundle': {
      // genau so viele Bälle wie in der Aufgabe
      let d = 46;
      while (d > 6 && Math.floor(r.w / d) * Math.floor(r.h / d) < s.n) d -= 0.5;
      // Zehnerreihen, wenn der Platz reicht: leichter zu zählen
      const fit = Math.floor(r.w / d);
      const per = fit > 10 && Math.ceil(s.n / 10) * d <= r.h ? 10 : fit;
      const rows = Math.ceil(s.n / per);
      const x0 = r.x + (r.w - Math.min(per, s.n) * d) / 2;
      const y0 = r.y + Math.max(0, (r.h - rows * d) / 2);
      g.save();
      g.fillStyle = withAlpha(v.th.series[0]!, 0.75);
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      for (let i = 0; i < s.n; i++) {
        g.beginPath();
        g.arc(x0 + (i % per) * d + d / 2, y0 + Math.floor(i / per) * d + d / 2, d * 0.38, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.restore();
      return;
    }
    case 'digits': {
      const inner: Rect = { x: r.x, y: r.y, w: r.w - 34, h: r.h };
      boxes(v, inner, s.code.split(''));
      const w = Math.min(100, inner.w / s.code.length) * s.code.length;
      const h = Math.min(132, r.h);
      text(v, sub(s.base), inner.x + (inner.w + w) / 2 + 4, r.y + (r.h + h) / 2, { size: 34, weight: 700, color: v.th.muted });
      return;
    }
    case 'roman':
      panel(v, { x: r.x, y: r.y + (r.h - Math.min(r.h, 150)) / 2, w: r.w, h: Math.min(r.h, 150) }, 0.04);
      romanText(v, { x: r.x + 10, y: r.y, w: r.w - 20, h: r.h }, s.s, v.th.text, 80);
      return;
    case 'gable':
      gable(v, r, s.s);
      return;
    case 'egypt':
      panel(v, r, 0.035);
      egyptNumber(v, { x: r.x + 8, y: r.y + 6, w: r.w - 16, h: r.h - 12 }, s.n, col, undefined, 64);
      return;
    case 'egyptKey': {
      const cols = r.w < 340 ? 3 : 6;
      const w = r.w / cols;
      const h = Math.min(120, r.h / Math.ceil(6 / cols));
      const y0 = r.y + (r.h - h * Math.ceil(6 / cols)) / 2;
      EGYPT_VALUES.forEach((val, i) => {
        const x = r.x + (i % cols) * w + w / 2;
        const y = y0 + Math.floor(i / cols) * h;
        egyptSign(v, i, x, y + h * 0.36, Math.min(52, h * 0.55, w * 0.8), v.th.text);
        if (h > 30) text(v, big(val), x, y + h - 4, { size: Math.min(17, Math.max(12.5, h * 0.15)), align: 'center', weight: 700 });
      });
      return;
    }
    case 'babylon': {
      const d = babylonDigits(s.n);
      const w = Math.min(240, r.w / d.length);
      const h = Math.min(190, r.h);
      const x0 = r.x + (r.w - w * d.length) / 2;
      d.forEach((dig, i) => {
        const b: Rect = { x: x0 + i * w + 4, y: r.y + (r.h - h) / 2, w: w - 8, h };
        panel(v, b, 0.05);
        babylonPlace(v, b, dig, col, false);
      });
      return;
    }
    case 'powers': {
      const h = Math.min(r.h, 130);
      const y = r.y + (r.h - h) / 2;
      const w = r.w / 4;
      [3, 2, 1, 0].forEach((k, i) => {
        const b: Rect = { x: r.x + i * w + 3, y, w: w - 6, h };
        panel(v, b, 0.05);
        text(v, `${s.base}^{${k}}`, b.x + b.w / 2, y + 20, { size: 15, weight: 700, align: 'center', color: v.th.muted });
        if (h > 40) text(v, '?', b.x + b.w / 2, y + h - 12, { size: 20, weight: 800, align: 'center' });
      });
      return;
    }
    case 'time': {
      const parts = [`${s.h} h`, `${s.m} min`, `${s.s} s`];
      const w = r.w / 3;
      const h = Math.min(r.h, 110);
      parts.forEach((p, i) => {
        const b: Rect = { x: r.x + i * w + 3, y: r.y + (r.h - h) / 2, w: w - 6, h };
        g.save();
        roundRect(g, b.x, b.y, b.w, b.h, 8);
        g.strokeStyle = withAlpha(col, 0.7);
        g.lineWidth = 1.5;
        g.stroke();
        g.restore();
        text(v, p, b.x + b.w / 2, b.y + h / 2, { size: fitSize(v, p, b.w - 8, 32, 700), weight: 700, align: 'center', base: 'middle' });
      });
      return;
    }
    case 'compare': {
      // Ziffern mit unbekannter Basis b, darunter die Zahl im Zehnersystem
      const ih = Math.min(120, r.h * 0.62);
      const inner: Rect = { x: r.x + 20, y: r.y + Math.max(0, (r.h - ih - 44) / 2), w: r.w - 40, h: ih };
      boxes(v, inner, s.code.split(''));
      const w = Math.min(100, inner.w / s.code.length) * s.code.length;
      text(v, 'b', inner.x + (inner.w + w) / 2 + 6, inner.y + inner.h, { size: 24, weight: 700, color: v.th.muted });
      if (r.h - ih > 26) text(v, `= ${s.n}`, r.x + r.w / 2, inner.y + ih + Math.min(40, r.h - ih - 4), { size: 30, weight: 800, align: 'center', color: col });
      return;
    }
  }
}
