/** Zeichnet das Board (LED-Feld, Taster, Sensorwerte, Lüfter) und die Zeitleiste. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { TICKS, type Env, type Frame, type Run } from './board';
import { measure, text, type View } from './common';
import type { Level } from './levels';
import { badColor, deepColor, mainColor, okColor, warmColor } from './parts';

/** LED-Feld; `null` = verdeckt. */
export function drawLeds(v: View, r: Rect, leds: readonly boolean[] | null): void {
  const g = v.g;
  const s = Math.min(r.w, r.h) / 5;
  const x0 = r.x + (r.w - 5 * s) / 2;
  const y0 = r.y + (r.h - 5 * s) / 2;
  g.save();
  for (let i = 0; i < 25; i++) {
    const on = leds?.[i] ?? false;
    const x = x0 + (i % 5) * s + s / 2;
    const y = y0 + Math.floor(i / 5) * s + s / 2;
    if (on) {
      g.beginPath();
      g.arc(x, y, s * 0.46, 0, Math.PI * 2);
      g.fillStyle = withAlpha(badColor(v), 0.28);
      g.fill();
    }
    g.beginPath();
    g.arc(x, y, s * (on ? 0.33 : 0.2), 0, Math.PI * 2);
    g.fillStyle = on ? badColor(v) : withAlpha(v.th.text, 0.2);
    g.fill();
  }
  g.restore();
  if (!leds) text(v, '?', r.x + r.w / 2, r.y + r.h / 2, { size: 40, weight: 700, align: 'center', base: 'middle' });
}
/** Lüfterrad mit Leistung in Prozent; `null` = verdeckt. */
export function drawFan(v: View, cx: number, cy: number, rad: number, power: number | null): void {
  const g = v.g;
  const on = (power ?? 0) > 0;
  g.save();
  g.translate(cx, cy);
  g.beginPath();
  g.arc(0, 0, rad, 0, Math.PI * 2);
  g.fillStyle = withAlpha(on ? okColor(v) : v.th.text, on ? 0.2 : 0.06);
  g.fill();
  g.strokeStyle = on ? okColor(v) : withAlpha(v.th.text, 0.45);
  g.lineWidth = on ? 2.5 : 1.3;
  g.stroke();
  g.fillStyle = withAlpha(on ? okColor(v) : v.th.text, on ? 0.75 : 0.35);
  for (let i = 0; i < 3; i++) {
    g.rotate((Math.PI * 2) / 3);
    g.beginPath();
    g.ellipse(rad * 0.45, 0, rad * 0.4, rad * 0.18, 0.4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
function button(v: View, cx: number, cy: number, name: string, down: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, cx - 17, cy - 17, 34, 34, 6);
  g.fillStyle = withAlpha(v.th.text, 0.1);
  g.fill();
  g.beginPath();
  g.arc(cx, cy, down ? 11 : 13, 0, Math.PI * 2);
  g.fillStyle = down ? warmColor(v) : withAlpha(v.th.text, 0.25);
  g.fill();
  if (down) {
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.stroke();
  }
  g.restore();
  text(v, name, cx, cy + 32, { size: 12, weight: 700, align: 'center' });
}

export function drawBoard(v: View, r: Rect, f: Frame | null, e: Env, t: number, hidden: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.16 : 0.07);
  g.fill();
  g.strokeStyle = withAlpha(mainColor(v), 0.6);
  g.lineWidth = 1.4;
  g.stroke();
  // Goldene Anschlüsse am unteren Rand
  g.fillStyle = withAlpha(warmColor(v), 0.6);
  for (let x = r.x + 16; x < r.x + r.w - 18; x += 14) g.fillRect(x, r.y + r.h - 6, 8, 6);
  g.restore();
  const side = Math.min(r.h - 18, r.w * 0.36);
  const cx = r.x + r.w * 0.36;
  const cy = r.y + r.h / 2 - 3;
  drawLeds(v, { x: cx - side / 2, y: cy - side / 2, w: side, h: side }, hidden ? null : (f?.leds ?? []));
  button(v, r.x + 28, cy - 6, 'A', e.a[t]!);
  button(v, cx + side / 2 + 26, cy - 6, 'B', e.b[t]!);
  const x = cx + side / 2 + 54;
  const w = r.x + r.w - x - 8;
  let y = r.y + 18;
  const row = (name: string, value: string) => {
    let size = 12.5;
    while (size > 11 && measure(v, name, size) + measure(v, value, size, 700) > w - 6) size -= 0.5;
    text(v, name, x, y, { size, color: v.th.muted });
    text(v, value, x + w, y, { size, weight: 700, align: 'right' });
    y += 17;
  };
  row(v.tr('bLight'), String(e.light[t]!));
  row(v.tr('bTempShort'), `${e.temp[t]!} °C`);
  row(v.tr('bMotor'), hidden ? '?' : v.tr('pct', { n: f?.motor ?? 0 }));
  const free = r.y + r.h - 10 - y;
  const vars = hidden ? [] : (f?.vars ?? []);
  if (vars.length) {
    const s = vars.map((q) => `${q.name} = ${q.value}`).slice(0, 2);
    s.forEach((q, i) => text(v, q, x, y + 2 + i * 15, { size: 12, mono: true, weight: 700 }));
  } else if (free > 26) drawFan(v, x + w / 2, y + free / 2 - 4, Math.min(26, free / 2 - 1), hidden ? null : (f?.motor ?? 0));
}

/** Höhe der Zeitleiste zum Auftrag. */
export const timelineH = (level: Level): number => 34 + (level.watch === 'ab' ? 36 : level.watch === 'a' ? 20 : level.watch === 'none' ? 0 : 36);

/** Zeitleiste: Eingaben oben, Ausgabe unten, Rahmen um den gezeigten Zeitpunkt. */
export function drawTimeline(v: View, r: Rect, s: { level: Level; env: Env; frames: readonly Frame[] | null; t: number; miss: number | null; printed: Run['printed']; hidden: boolean }): void {
  const g = v.g;
  const { level, env } = s;
  const left = 58;
  const cw = (r.w - left) / TICKS;
  const xOf = (t: number) => r.x + left + t * cw;
  let y = r.y;
  const label = (key: string, mid: number) => text(v, v.tr(key), r.x, mid, { size: 11.5, base: 'middle', color: v.th.muted });
  const presses = (key: string, list: readonly boolean[]) => {
    label(key, y + 8);
    list.forEach((on, t) => {
      g.save();
      g.beginPath();
      g.arc(xOf(t) + cw / 2, y + 8, on ? 4.6 : 1.5, 0, Math.PI * 2);
      g.fillStyle = on ? warmColor(v) : withAlpha(v.th.text, 0.35);
      g.fill();
      g.restore();
    });
    y += 18;
  };
  if (level.watch === 'a' || level.watch === 'ab') presses('bA', env.a);
  if (level.watch === 'ab') presses('bB', env.b);
  if (level.watch === 'light' || level.watch === 'temp') {
    const list = level.watch === 'light' ? env.light : env.temp;
    label(level.watch === 'light' ? 'bLight' : 'bTempShort', y + 16);
    const lo = level.watch === 'light' ? 0 : 15;
    const hi = level.watch === 'light' ? 255 : 30;
    g.save();
    g.fillStyle = withAlpha(level.watch === 'light' ? warmColor(v) : deepColor(v), 0.6);
    list.forEach((q, t) => {
      const h = Math.max(1.5, ((q - lo) / (hi - lo)) * 30);
      g.fillRect(xOf(t) + 1, y + 32 - h, cw - 2, h);
    });
    g.restore();
    y += 36;
  }
  const mot = level.palette.includes('motor') && !level.palette.includes('heart');
  const log = level.id === 'logger';
  label(log ? 'pPrint' : mot ? 'bMotor' : 'bLeds', y + 8);
  if (s.frames && !s.hidden)
    for (const f of s.frames) {
      const x = xOf(f.t);
      g.save();
      if (log) {
        // Messung mit `print`: gefüllter Punkt
        const n = s.printed.filter((q) => q.t === f.t).length;
        g.beginPath();
        g.arc(x + cw / 2, y + 8, n ? 4.6 : 1.5, 0, Math.PI * 2);
        g.fillStyle = n ? okColor(v) : withAlpha(v.th.text, 0.35);
        g.fill();
      } else if (mot) {
        g.fillStyle = f.motor > 0 ? okColor(v) : withAlpha(v.th.text, 0.25);
        const h = f.motor > 0 ? Math.max(3, (f.motor / 100) * 14) : 1.5;
        g.fillRect(x + 1, y + 15 - h, cw - 2, h);
      } else {
        const d = Math.min(cw - 1, 11) / 5;
        f.leds.forEach((on, i) => {
          g.fillStyle = on ? badColor(v) : withAlpha(v.th.text, 0.12);
          g.fillRect(x + (i % 5) * d, y + 2 + Math.floor(i / 5) * d, d * 0.85, d * 0.85);
        });
      }
      g.restore();
    }
  else text(v, '?', xOf(TICKS / 2), y + 8, { size: 13, weight: 700, base: 'middle' });
  y += 18;
  // Erste Abweichung unter der Ausgabe, Zeitangaben daneben
  for (const t of [0, 6, 12, 18, 23]) if (s.miss === null || s.hidden || Math.abs(t - s.miss) > 1) text(v, String(t), xOf(t) + cw / 2, y + 9, { size: 11, align: 'center', color: v.th.muted });
  if (s.miss !== null && !s.hidden) text(v, '✗', xOf(s.miss) + cw / 2, y + 10, { size: 13, weight: 700, align: 'center', color: badColor(v) });
  g.save();
  roundRect(g, xOf(s.t) - 1, r.y - 2, cw + 2, y - r.y + 2, 3);
  g.strokeStyle = mainColor(v);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  for (let t = 0; t < TICKS; t++) v.hit(`t${t}`, { x: xOf(t), y: r.y - 4, w: cw, h: y - r.y + 18 });
}
