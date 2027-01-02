/** Ansicht „Tonhöhe und Ort“: Hörschnecke aufgerollt und abgerollt, Wanderwelle und Haarzellen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, measure, split, T, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { palette, spiral } from './ear';
import { audible, freqAt, HZ_MAX, HZ_MIN, MEMBRANE_MM, mmFromBase, placeOf, upperLimit } from './model';

export interface OrtState {
  hz: number;
  age: number;
  phase: number;
}

export const hzText = (v: PanelView, hz: number): string => `${v.fmt.num(Math.round(hz), 0)} Hz`;

/** Farbe nach Ort: Anfang (hoch) bis Spitze (tief) */
const tint = (v: PanelView, u: number): string => (u < 0.5 ? mixColor(v.th.series[3]!, v.th.series[2]!, u * 2) : mixColor(v.th.series[2]!, v.th.series[0]!, (u - 0.5) * 2));

function coil(v: PanelView, r: Rect, s: OrtState): void {
  card(v, r);
  const g = v.g;
  const yt = cardTitle(v, r, T(v, 'Hörschnecke', 'Cochlea'));
  const room = { x: r.x + 10, y: yt, w: r.w - 20, h: r.y + r.h - yt - 20 };
  const R = Math.max(20, Math.min(room.w / 2.5, room.h / 2.25));
  const cx = room.x + room.w / 2 + R * 0.08;
  const cy = room.y + room.h / 2;
  const q = (u: number) => spiral(u, cx, cy, R);
  const seg = (from: number, to: number, w: number, color: string) => {
    g.beginPath();
    for (let i = 0; i <= 6; i++) {
      const pt = q(from + ((to - from) * i) / 6);
      if (i) g.lineTo(pt.x, pt.y);
      else g.moveTo(pt.x, pt.y);
    }
    g.strokeStyle = color;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.stroke();
  };
  const width = (u: number) => R * (0.27 - 0.17 * u);
  for (let i = 0; i < 48; i++) seg(i / 48, (i + 1.2) / 48, width(i / 48) + 3, palette(v).innerEdge);
  for (let i = 0; i < 48; i++) seg(i / 48, (i + 1.2) / 48, width(i / 48), v.hide ? palette(v).inner : tint(v, i / 48));
  const u = 1 - placeOf(s.hz);
  if (!v.hide) {
    const pt = q(u);
    const pulse = v.still ? 1 : 0.85 + 0.15 * Math.sin(s.phase * 6);
    const rad = Math.max(10, width(u)) * pulse;
    g.strokeStyle = v.th.text;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(pt.x, pt.y, rad, 0, 2 * Math.PI);
    g.stroke();
  }
  // Anfang der Schnecke (am Steigbügel) mit Beschriftung darunter
  const a = q(0);
  g.strokeStyle = v.th.muted;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(a.x, a.y);
  g.lineTo(r.x + 20, r.y + r.h - 22);
  g.stroke();
  label(v, T(v, 'Anfang', 'start'), r.x + 8, r.y + r.h - 12, { size: 11.5, color: v.th.muted });
  label(v, T(v, 'Spitze innen', 'tip inside'), r.x + r.w - 8, r.y + r.h - 12, { size: 11.5, color: v.th.muted, align: 'right' });
}

function strip(v: PanelView, r: Rect, s: OrtState, drag: (hz: number) => void): void {
  card(v, r, v.th.series[0]!);
  const g = v.g;
  const c = palette(v);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, T(v, 'Abgerollt: wo wirkt der Ton?', 'Uncoiled: where does the tone act?'), v.th.series[0]!, T(v, 'Abgerollt', 'Uncoiled'));
    const u = 1 - placeOf(s.hz);
    label(v, hzText(v, s.hz), r.x + 14, y + 10, { size: 22, weight: 750 });
    const where = v.hide ? '?' : v.tr('qu_mm', { mm: v.fmt.num(mmFromBase(s.hz), 0) });
    label(v, where, r.x + r.w - 14, y + 10, { size: fit(v, where, 13.5, r.w - measure(v, hzText(v, s.hz), 22, 750) - 44), align: 'right' });
    y += 30;

    const left = r.x + 22;
    const right = r.x + r.w - 22;
    const W = right - left;
    const bottomRoom = 150;
    const h = Math.max(56, Math.min(130, r.y + r.h - y - bottomRoom));
    const mid = y + h / 2;
    const X = (k: number) => left + k * W;
    // Basilarmembran: am Anfang schmal und straff, zur Spitze breit
    const half = (k: number) => 5 + 11 * k;
    g.beginPath();
    g.moveTo(X(0), mid - half(0));
    g.lineTo(X(1), mid - half(1));
    g.lineTo(X(1), mid + half(1));
    g.lineTo(X(0), mid + half(0));
    g.closePath();
    const gr = g.createLinearGradient(left, 0, right, 0);
    for (const k of [0, 0.5, 1]) gr.addColorStop(k, withAlpha(v.hide ? c.inner : tint(v, k), 0.4));
    g.fillStyle = gr;
    g.fill();
    if (!v.hide) {
      // Wanderwelle: wächst bis zum Ort des Tons und bricht dahinter schnell ab
      const env = (k: number) => Math.exp(-(((k - u) / (k < u ? 0.2 : 0.05)) ** 2));
      const A = h / 2 - 2;
      g.lineWidth = 1.2;
      g.strokeStyle = withAlpha(v.th.text, 0.45);
      g.setLineDash([4, 3]);
      for (const sign of [-1, 1]) {
        g.beginPath();
        for (let i = 0; i <= 120; i++) {
          const k = i / 120;
          const yy = mid + sign * A * env(k);
          if (i) g.lineTo(X(k), yy);
          else g.moveTo(X(k), yy);
        }
        g.stroke();
      }
      g.setLineDash([]);
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 2.6;
      g.beginPath();
      for (let i = 0; i <= 160; i++) {
        const k = i / 160;
        const wave = Math.sin(2 * Math.PI * (k * 7 + 2.5 * k * k) - s.phase * 7);
        const yy = mid + A * env(k) * wave;
        if (i) g.lineTo(X(k), yy);
        else g.moveTo(X(k), yy);
      }
      g.stroke();
    }
    y += h + 4;
    // Frequenzen am Ort
    const ticks = W > 380 ? [16000, 8000, 4000, 2000, 1000, 500, 250, 100] : [16000, 4000, 1000, 250];
    if (!v.hide)
      for (const f of ticks) {
        const k = 1 - placeOf(f);
        g.strokeStyle = v.th.axis;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(X(k), y);
        g.lineTo(X(k), y + 5);
        g.stroke();
        label(v, f >= 1000 ? `${f / 1000}k` : String(f), X(k), y + 14, { size: 11.5, align: 'center', color: v.th.muted });
      }
    label(v, v.hide ? T(v, 'Anfang', 'start') : T(v, 'Anfang: hoch', 'start: high'), left - 8, y + 30, { size: 11.5, color: v.th.muted });
    label(v, v.hide ? T(v, 'Spitze', 'tip') : T(v, 'Spitze: tief', 'tip: low'), right + 8, y + 30, { size: 11.5, color: v.th.muted, align: 'right' });
    label(v, T(v, `etwa ${MEMBRANE_MM} mm`, `about ${MEMBRANE_MM} mm`), (left + right) / 2, y + 30, { size: 11.5, color: v.th.muted, align: 'center' });
    // Ziehen auf dem Streifen
    v.grab('strip', { x: left - 12, y: y - h - 6, w: W + 24, h: h + 44 }, (px) => {
      const k = Math.max(0, Math.min(1, (px - left) / W));
      drag(Math.max(HZ_MIN, Math.min(HZ_MAX, Math.round(freqAt(1 - k)))));
    });

    // Ausschnitt mit Haarzellen: eine innere und drei äußere Reihen
    const top = y + 44;
    const ch = r.y + r.h - top - 30;
    if (ch >= 36) {
      const n = Math.min(26, Math.floor(W / 13));
      const rowH = Math.min(17, ch / 4.4);
      for (let row = 0; row < 4; row++) {
        const yy = top + rowH * (row + 0.7) + (row > 0 ? rowH * 0.4 : 0);
        for (let i = 0; i < n; i++) {
          const k = (i + 0.5) / n;
          const near = v.hide ? 0 : Math.exp(-(((k - u) / 0.06) ** 2));
          const bend = near * (v.still ? 2 : 3 * Math.sin(s.phase * 7));
          const x = X(k);
          roundRect(g, x - 4, yy, 8, rowH * 0.62, 3);
          g.fillStyle = near > 0.3 ? v.th.series[1]! : mixColor(c.inner, v.th.dark ? '#111827' : '#ffffff', row === 0 ? 0.1 : 0.45);
          g.fill();
          g.strokeStyle = near > 0.3 ? v.th.series[1]! : v.th.muted;
          g.lineWidth = 1;
          g.beginPath();
          for (const dx of [-2.5, 0, 2.5]) {
            g.moveTo(x + dx, yy);
            g.lineTo(x + dx + bend, yy - rowH * 0.34);
          }
          g.stroke();
        }
      }
    }
    const limit = upperLimit(s.age);
    const ok = audible(s.hz, s.age);
    const line = v.hide
      ? T(v, `Alter ${s.age}: Hörgrenze?`, `Age ${s.age}: hearing limit?`)
      : T(v, `Mit ${s.age} Jahren etwa bis ${hzText(v, limit)}: ${ok ? 'hörbar' : 'zu hoch'}`, `At age ${s.age} up to about ${hzText(v, limit)}: ${ok ? 'audible' : 'too high'}`);
    label(v, line, r.x + r.w / 2, r.y + r.h - 14, { size: fit(v, line, 13, r.w - 20, 650), weight: 650, align: 'center' });
  });
}

export function drawOrt(v: PanelView, r: Rect, s: OrtState, drag: (hz: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.36, 0.34);
  coil(v, a, s);
  strip(v, b, s, drag);
}
