/**
 * Versuch „Traubenzucker-Teststreifen“: Probe im Becherglas (gelöst bzw.
 * zerdrückt), Streifen eintauchen, nach der Wartezeit Farbe mit der Skala
 * auf der Dose vergleichen. Im Zoom: Traubenzucker passt ins „Schloss“ des
 * Streifens, Doppelzucker und Stärke nicht.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, measure, statusLine, timer, wrap, zoomCircle, type View } from './common';
import { drawFood } from './food-draw';
import { ease, FOOD, glucoseLevel, hash, mix, STRIP_COLORS, STRIP_WAIT, stripColor, type FoodId } from './model';
import { lock, ring, sugar, sugarColor, type SugarKind } from './particles';
import type { TestState } from './scene-test';

const T = (v: View, de: string, en: string) => (v.lang === 'de' ? de : en);

/** Teststreifen (Kunststoff mit Testfeld unten) */
export function stripAt(v: View, x: number, top: number, len: number, w: number, pad: string, angle = 0): void {
  const g = v.g;
  g.save();
  g.translate(x, top);
  g.rotate(angle);
  roundRect(g, -w / 2, 0, w, len, 2);
  g.fillStyle = v.th.dark ? '#e9ecef' : '#ffffff';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  roundRect(g, -w / 2 + 1.5, len - w * 1.3, w - 3, w * 1.1, 1.5);
  g.fillStyle = pad;
  g.fill();
  g.restore();
}

/** Farbe der Probe im Becherglas */
function sampleColor(v: View, food: FoodId): string {
  const f = FOOD[food];
  if (food === 'wasser') return withAlpha(v.th.series[0]!, 0.18);
  if (f.liquid) return withAlpha(f.color, 0.85);
  // zerdrückt in Wasser: blasse Stofffarbe
  return withAlpha(mix(f.color, '#ffffff', 0.45), 0.85);
}

export function drawSugarExp(v: View, r: Rect, s: TestState): void {
  const g = v.g;
  const f = FOOD[s.food];
  card(v, r, v.th.series[2]);
  const name = loc(v, f.short);
  const y0 = cardTitle(v, r, T(v, `Traubenzucker-Test: ${name}`, `Glucose test: ${name}`), v.th.series[2], T(v, 'Traubenzucker-Test', 'Glucose test'));
  const t = Math.min(STRIP_WAIT, s.t);
  const lvl = glucoseLevel(s.food);
  const dipped = t > 0 || s.running;
  const status = !dipped
    ? f.liquid
      ? T(v, `Bereit: ${name} im Becherglas`, `Ready: ${name} in a beaker`)
      : T(v, `Bereit: ${name} mit etwas Wasser zerdrückt`, `Ready: ${name} mashed with a little water`)
    : t < STRIP_WAIT
      ? T(v, 'Warten und dann mit der Farbskala vergleichen …', 'Wait, then compare with the colour chart …')
      : lvl > 0
        ? T(v, 'Grün: Traubenzucker nachgewiesen', 'Green: glucose detected')
        : T(v, 'Gelb: kein Traubenzucker', 'Yellow: no glucose');
  const stColor = t >= STRIP_WAIT ? (lvl > 0 ? v.th.series[2] : v.th.muted) : v.th.muted;
  const lines = statusLine(v, r, status, stColor, false);
  const bottom = r.y + r.h - 26 - lines * 17;
  const avail = bottom - y0;
  const zoom = s.particles && r.w > 250;
  let zr = Math.min(70, r.w * 0.17, avail * 0.3);
  // Becherglas
  const bh = Math.min(120, avail * 0.55);
  const bx = r.x + 16 + bh * 0.45;
  drawBeaker(g, { x: bx, y: bottom - 4, h: bh, theme: v.th, level: 0.55, liquid: sampleColor(v, s.food), marks: false });
  if (!f.liquid) {
    // Bröckchen im Glas
    g.save();
    g.fillStyle = withAlpha(f.color, 0.9);
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.arc(bx - bh * 0.25 + hash(i * 3 + 1) * bh * 0.5, bottom - 10 - hash(i * 5) * bh * 0.2, 2.5 + hash(i) * 2.5, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  // Lebensmittel klein oben links
  const fsz = Math.min(56, bh * 0.5, avail - bh - 30);
  if (fsz > 24) drawFood(v, s.food, r.x + 16 + fsz / 2, y0 + fsz / 2 + 2, fsz);
  // Streifen: vor dem Eintauchen darüber, beim Eintauchen im Glas, danach daneben an der Skala
  const sl = Math.min(110, avail * 0.6);
  const sw = 12;
  const colX = bx + bh * 0.62 + 28;
  if (!dipped) stripAt(v, bx + bh * 0.1, Math.max(y0 + 4, bottom - bh * 1.05 - sl), sl, sw, STRIP_COLORS[0]);
  else if (t < 3) stripAt(v, bx + bh * 0.1, bottom - sl - 8, sl, sw, stripColor(s.food, t));
  else stripAt(v, colX, y0 + 6, sl, sw, stripColor(s.food, t));
  // Farbskala (Dose)
  const scX = colX + 20;
  // Lupenkreis nie über die Farbskala schieben: so groß, wie rechts neben den Wörtern Platz bleibt
  if (zoom) {
    const wordW = Math.max(...['kein', 'wenig', 'mittel', 'viel', 'none', 'little', 'medium', 'a lot'].map((wd) => measure(v, wd, 11.5, 700)));
    zr = Math.min(zr, (r.x + r.w - 16 - (scX + 19 + wordW + 14)) / 2);
  }
  const roomRight = r.x + r.w - (zoom ? 2 * zr + 28 : 12);
  const scW = Math.min(64, roomRight - scX);
  if (scW > 30) {
    const ch = Math.min(26, (sl - 8) / 4);
    const words: [string, string][] = [
      ['kein', 'none'],
      ['wenig', 'little'],
      ['mittel', 'medium'],
      ['viel', 'a lot'],
    ];
    roundRect(g, scX - 4, y0 + 2, scW + 8, 4 * ch + 3 * 4 + 10, 8);
    g.fillStyle = v.th.dark ? '#26303d' : '#eef1f5';
    g.fill();
    STRIP_COLORS.forEach((c, i) => {
      const y = y0 + 7 + i * (ch + 4);
      roundRect(g, scX, y, 14, ch, 2);
      g.fillStyle = c;
      g.fill();
      const reached = t >= STRIP_WAIT && i === lvl;
      if (reached) {
        g.strokeStyle = v.th.text;
        g.lineWidth = 2;
        g.stroke();
      }
      label(v, words[i]![v.lang === 'de' ? 0 : 1], scX + 19, y + ch / 2, { size: 11.5, color: reached ? v.th.text : v.th.muted, weight: reached ? 700 : 400 });
    });
    // Uhr unter der Skala
    const tr = 18;
    const ty = y0 + 4 * ch + 3 * 4 + 22 + tr;
    if (ty + tr + 16 < bottom) timer(v, scX + scW / 2 - 4, ty, tr, t / STRIP_WAIT, `${v.fmt.num(t, 0)} s`);
  }
  if (zoom && zr > 30) {
    const zx = r.x + r.w - zr - 16;
    const zy = y0 + zr + 8;
    zoomCircle(v, zx, zy, zr, (box) => sugarParticles(v, box, s.food, t, dipped), { x: dipped && t >= 3 ? colX : bx, y: dipped && t >= 3 ? y0 + 6 + sl - sw : bottom - bh * 0.3 }, T(v, 'Testfeld (vereinfacht)', 'test pad (simplified)'));
  }
  statusLine(v, r, status, stColor);
}

/** Welche Zuckerteilchen schwimmen in der Probe? */
export function sugarsIn(food: FoodId): SugarKind[] {
  switch (food) {
    case 'traubenzucker':
      return ['glucose', 'glucose', 'glucose', 'glucose', 'glucose'];
    case 'honig':
      return ['glucose', 'fructose', 'glucose', 'fructose', 'glucose'];
    case 'apfel':
    case 'apfelsaft':
    case 'banane':
      return ['fructose', 'glucose', 'saccharose', 'fructose', 'fructose'];
    case 'gurke':
      return ['glucose', 'fructose'];
    case 'gummibaerchen':
      return ['saccharose', 'glucose', 'saccharose', 'glucose'];
    case 'zucker':
      return ['saccharose', 'saccharose', 'saccharose', 'saccharose'];
    case 'milch':
    case 'schokolade':
      return food === 'milch' ? ['lactose', 'lactose', 'lactose'] : ['saccharose', 'saccharose', 'lactose'];
    default:
      return [];
  }
}

/** Teilchenbild: Testfeld mit Schlössern unten, Zuckerteilchen in der Lösung darüber */
export function sugarParticles(v: View, box: Rect, food: FoodId, t: number, dipped: boolean): void {
  const g = v.g;
  const lvl = glucoseLevel(food);
  // Testfeld
  const padY = box.y + box.h * 0.72;
  g.fillStyle = withAlpha(stripColor(food, t), 0.75);
  g.fillRect(box.x, padY, box.w, box.h * 0.3);
  const locks = 4;
  const k = dipped ? ease(t / STRIP_WAIT) : 0;
  const filled = Math.round(Math.min(locks, lvl * 1.4) * k);
  const lr = box.w * 0.07;
  for (let i = 0; i < locks; i++) lock(v, box.x + box.w * (0.14 + i * 0.24), padY, lr, i < filled);
  if (!dipped) {
    // im kleinen Lupenkreis zweizeilig, damit nichts über den Rand ragt
    const txt = T(v, 'noch nicht eingetaucht', 'not dipped yet');
    wrap(v, txt, box.w * 0.92, 11).forEach((ln, i, all) => label(v, ln, box.x + box.w / 2, box.y + box.h * 0.4 + (i - (all.length - 1) / 2) * 13, { size: 11, align: 'center', color: v.th.muted, halo: true }));
    return;
  }
  const kinds = sugarsIn(food);
  kinds.forEach((kind, i) => {
    const bob = v.still ? 0 : Math.sin(v.time * 1.4 + i * 1.7) * box.h * 0.03;
    const x = box.x + box.w * (0.16 + 0.68 * hash(i * 5 + 2));
    const y = box.y + box.h * (0.2 + 0.36 * hash(i * 9 + 4)) + bob;
    sugar(v, kind, x, y, box.w * (kind === 'glucose' || kind === 'fructose' ? 0.055 : 0.045), hash(i) * 0.8 - 0.4);
  });
  if (FOOD[food].starch > 1) {
    // ein Stück Stärkekette: zu groß fürs Schloss
    for (let i = 0; i < 6; i++) ring(v, box.x + box.w * (0.2 + i * 0.1), box.y + box.h * (0.34 + (i % 2) * 0.06), box.w * 0.04, sugarColor(v));
  }
  if (!kinds.length && FOOD[food].starch <= 1) label(v, T(v, 'kein Zucker', 'no sugar'), box.x + box.w / 2, box.y + box.h * 0.38, { size: 11, align: 'center', color: v.th.muted, halo: true });
}
