/**
 * Versuch „Stärkenachweis“: Lebensmittel auf dem Uhrglas, darüber die
 * Tropfflasche mit Iod-Kaliumiodid-Lösung. Der Tropfen fällt, breitet sich
 * aus und färbt sich je nach Stärkegehalt blauschwarz oder bleibt braun.
 * Im Zoom: Stärke-Schraube mit Iod-Teilchen bzw. frei schwimmendes Iod.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, statusLine, zoomCircle, type View } from './common';
import { drawFood } from './food-draw';
import { dropColor, DROP_T, ease, fatLevel, FOOD, hash, IODINE, mix, starchLevel, type FoodId } from './model';
import { fat, freeIodine, starchHelix, sugar, waterBackground } from './particles';
import type { TestState } from './scene-test';

const T = (v: View, de: string, en: string) => (v.lang === 'de' ? de : en);

/** Uhrglas (flache Glasschale) von der Seite; gibt die Oberkante der Mitte zurück */
export function watchGlass(v: View, cx: number, y: number, w: number, liquid?: string): number {
  const g = v.g;
  const h = w * 0.16;
  g.save();
  if (liquid) {
    g.beginPath();
    g.moveTo(cx - w * 0.42, y - h * 0.62);
    g.quadraticCurveTo(cx, y + h * 0.9, cx + w * 0.42, y - h * 0.62);
    g.closePath();
    g.fillStyle = liquid;
    g.fill();
  }
  g.beginPath();
  g.moveTo(cx - w / 2, y - h);
  g.quadraticCurveTo(cx, y + h, cx + w / 2, y - h);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 2;
  g.stroke();
  g.beginPath();
  g.moveTo(cx - w * 0.42, y - h * 0.62);
  g.quadraticCurveTo(cx, y + h * 0.75, cx + w * 0.42, y - h * 0.62);
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  return y - h * 0.1;
}

/** Tropfflasche aus braunem Glas mit Pipettenkappe; gibt die Spitze zurück */
export function dropperBottle(v: View, cx: number, top: number, h: number, squeeze = 0): { x: number; y: number } {
  const g = v.g;
  const w = h * 0.5;
  const bodyTop = top + h * 0.38;
  g.save();
  // Gummikappe
  roundRect(g, cx - w * 0.18, top, w * 0.36, h * 0.2 * (1 - squeeze * 0.25), w * 0.12);
  g.fillStyle = v.th.dark ? '#5a5f6a' : '#3c414b';
  g.fill();
  // Hals
  g.fillStyle = v.th.dark ? '#c9ced6' : '#e8ebf0';
  g.fillRect(cx - w * 0.1, top + h * 0.18, w * 0.2, h * 0.22);
  // Flasche (umgedreht gehalten: hier aufrecht mit Pipette unten)
  roundRect(g, cx - w / 2, bodyTop, w, h * 0.5, w * 0.16);
  g.fillStyle = mix(IODINE.brown, '#3a1f08', 0.35);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  g.stroke();
  g.fillStyle = withAlpha('#ffffff', 0.22);
  g.fillRect(cx - w * 0.36, bodyTop + h * 0.06, w * 0.1, h * 0.36);
  // Pipettenspitze
  g.beginPath();
  g.moveTo(cx - w * 0.08, bodyTop + h * 0.5);
  g.lineTo(cx - w * 0.03, top + h);
  g.lineTo(cx + w * 0.03, top + h);
  g.lineTo(cx + w * 0.08, bodyTop + h * 0.5);
  g.closePath();
  g.fillStyle = withAlpha(v.th.dark ? '#d4dae4' : '#c8ced8', 0.9);
  g.fill();
  g.stroke();
  g.restore();
  return { x: cx, y: top + h };
}

export function drawStarchExp(v: View, r: Rect, s: TestState): void {
  const g = v.g;
  const f = FOOD[s.food];
  card(v, r, v.th.series[4]);
  const name = loc(v, f.short);
  const y0 = cardTitle(v, r, T(v, `Stärkenachweis: ${name}`, `Starch test: ${name}`), v.th.series[4], T(v, 'Stärkenachweis', 'Starch test'));
  const t = s.t;
  const status =
    t <= 0 && !s.running
      ? T(v, 'Bereit: Tropfflasche mit Iod-Kaliumiodid-Lösung', 'Ready: dropper bottle with iodine solution')
      : t < DROP_T
        ? T(v, 'Der Tropfen breitet sich aus …', 'The drop spreads …')
        : starchLevel(s.food) > 0
          ? T(v, 'Blauschwarz: Stärke nachgewiesen', 'Blue-black: starch detected')
          : T(v, 'Bleibt braun: keine Stärke', 'Stays brown: no starch');
  const stColor = t >= DROP_T ? (starchLevel(s.food) > 0 ? v.th.series[2] : v.th.muted) : v.th.muted;
  const lines = statusLine(v, r, status, stColor, false);
  const bottom = r.y + r.h - 26 - lines * 17;
  const zoom = s.particles && r.w > 250;
  const zr = Math.min(84, r.w * 0.2, (bottom - y0) * 0.36);
  const zx = r.x + r.w - zr - 16;
  const cx = zoom ? r.x + Math.max(70, (zx - zr - r.x) * 0.5) : r.x + r.w / 2;
  const avail = bottom - y0;
  const fs0 = Math.min(r.w * 0.36, avail * 0.46, 150);
  const gw = Math.min(fs0 * 1.55, (zoom ? zx - zr - r.x - 20 : r.w - 30), 240);
  const glassY = bottom - 6;
  const surf = watchGlass(v, cx, glassY, gw, f.liquid ? withAlpha(f.color, s.food === 'wasser' ? 0.6 : 0.9) : undefined);
  const fs = f.liquid ? 0 : Math.min(fs0, gw * 0.7);
  const foodY = surf - fs * 0.34;
  if (!f.liquid) drawFood(v, s.food, cx, foodY, fs, { cut: true, photo: false });
  const topY = f.liquid ? surf - gw * 0.06 : foodY - fs * 0.22;
  // Flasche
  const bh = Math.min(110, Math.max(54, (topY - y0) * 0.62));
  const by = y0 + 2;
  const tip = dropperBottle(v, cx, by, bh, s.running && t < 0.6 ? 1 : 0);
  // Tropfen
  if (s.running || t > 0) {
    const fall = Math.min(1, t / 0.6);
    if (fall < 1) {
      const dy = tip.y + 6 + (topY - tip.y - 6) * fall * fall;
      g.save();
      g.fillStyle = IODINE.brown;
      g.beginPath();
      g.ellipse(cx, dy, 4.5, 6.5, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    } else {
      const spread = ease((t - 0.6) / 1.4);
      const col = dropColor(s.food, t);
      // bei winzigen Zwischengrößen (Größenänderung) nie negativ
      const rx = Math.max(1, (f.liquid ? gw * 0.3 : fs * 0.3) * (0.25 + 0.75 * spread));
      g.save();
      if (f.liquid) {
        // Schliere in der Flüssigkeit
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + (v.still ? 0 : v.time * 0.3);
          g.fillStyle = withAlpha(col, 0.35 + 0.3 * spread);
          g.beginPath();
          g.ellipse(cx + Math.cos(a) * rx * 0.5, topY + 3 + Math.sin(a) * 2, rx * 0.55, 4, 0, 0, Math.PI * 2);
          g.fill();
        }
      } else {
        g.fillStyle = withAlpha(col, 0.92);
        g.beginPath();
        // unregelmäßiger Fleck
        const n = 14;
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * Math.PI * 2;
          const k = 0.82 + 0.18 * hash(i + 3);
          const px = cx + Math.cos(a) * rx * k;
          const py = topY + 4 + Math.sin(a) * rx * 0.45 * k;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.fill();
        g.fillStyle = withAlpha('#ffffff', 0.25);
        g.beginPath();
        g.ellipse(cx - rx * 0.35, topY + 1, rx * 0.2, rx * 0.08, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
  }
  // Beschriftung der Flasche
  // Beschriftung der Flasche: links daneben, sonst kurz, sonst weg
  {
    const right = cx - bh * 0.32;
    const room = right - r.x - 14;
    const long = T(v, 'Iod-Kaliumiodid-Lösung', 'iodine solution');
    const short = T(v, 'Iod-Lösung', 'iodine');
    const txt = measure(v, long, 11.5) <= room ? long : measure(v, short, 11.5) <= room ? short : '';
    if (txt) label(v, txt, right, by + bh * 0.62, { size: 11.5, color: v.th.muted, align: 'right', halo: true });
  }
  if (zoom && zr > 30) {
    const zy = y0 + zr + 8;
    const done = t >= DROP_T && starchLevel(s.food) > 0;
    const cap1 = done ? T(v, 'Iod in der Stärke-Schraube', 'iodine inside the starch coil') : T(v, 'Teilchen (vereinfacht)', 'particles (simplified)');
    zoomCircle(v, zx, zy, zr, (box) => starchParticles(v, box, s.food, t), { x: cx + (f.liquid ? gw * 0.2 : fs * 0.25), y: topY + 2 }, measure(v, cap1, 11.5) <= 2 * zr + 24 ? cap1 : T(v, 'Teilchen', 'particles'));
  }
  statusLine(v, r, status, stColor);
}


/** Teilchenbild im Zoom */
export function starchParticles(v: View, box: Rect, food: FoodId, t: number): void {
  const lvl = starchLevel(food);
  const k = ease((t - 0.6) / (DROP_T - 1));
  waterBackground(v, box, 12, v.time, v.still, 0.35);
  if (lvl > 0) {
    const inner: Rect = { x: box.x, y: box.y + box.h * 0.12, w: box.w, h: box.h * 0.6 };
    starchHelix(v, inner, { iod: t > 0.6 ? k : 0, time: v.time, turns: lvl === 2 ? 3 : 2, length: lvl === 2 ? 0.86 : 0.6 });
    // übrige Iod-Teilchen noch frei
    if (t > 0.6) freeIodine(v, { x: box.x, y: box.y + box.h * 0.68, w: box.w, h: box.h * 0.28 }, Math.round(4 * (1 - k)) + 1, v.time, v.still);
  } else {
    if (t > 0.6) freeIodine(v, box, 6, v.time, v.still);
    // was stattdessen drin ist
    if (FOOD[food].sugar > 1) {
      sugar(v, food === 'zucker' ? 'saccharose' : 'glucose', box.x + box.w * 0.3, box.y + box.h * 0.75, box.w * 0.06, 0.3);
      sugar(v, 'fructose', box.x + box.w * 0.68, box.y + box.h * 0.28, box.w * 0.06, -0.4);
    }
    if (fatLevel(food) > 0) fat(v, box.x + box.w * 0.32, box.y + box.h * 0.3, box.w * 0.1, 0.4);
  }
  if (t <= 0.6) label(v, T(v, 'noch kein Iod', 'no iodine yet'), box.x + box.w / 2, box.y + box.h * 0.86, { size: 11, align: 'center', color: v.th.muted, halo: true });
}
