/**
 * Versuch „Fettfleckprobe“: Das Lebensmittel ist auf Papier gerieben. Beim
 * Trocknen verschwindet der nasse Fleck des Wassers, ein Fettfleck bleibt
 * und lässt Licht durch. Im Zoom: Papierfasern mit Luftlücken, die das Fett
 * füllt; Wasserteilchen steigen auf.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, statusLine, timer, zoomCircle, type View } from './common';
import { drawFood } from './food-draw';
import { DRY_T, fatLevel, FOOD, hash, spot } from './model';
import { paperFibers } from './particles';
import type { TestState } from './scene-test';

const T = (v: View, de: string, en: string) => (v.lang === 'de' ? de : en);

/** Papierblatt mit Fleck; `light`: von hinten beleuchtet */
export function paperWithSpot(v: View, r: Rect, sp: { wet: number; fat: number }, light: boolean, seed = 1): void {
  const g = v.g;
  if (!(r.w > 8 && r.h > 8)) return;
  const paper = v.th.dark ? '#e6e1d4' : '#fbf8f0';
  g.save();
  // Lampe hinter dem Papier
  if (light) {
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(r.w, r.h) * 0.75);
    grad.addColorStop(0, withAlpha('#fff3b0', 0.95));
    grad.addColorStop(1, withAlpha('#fff3b0', 0));
    g.fillStyle = grad;
    g.fillRect(r.x - r.w * 0.2, r.y - r.h * 0.2, r.w * 1.4, r.h * 1.4);
  }
  g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(16,24,40,0.15)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 2;
  g.fillStyle = light ? (v.th.dark ? '#d8d2c0' : '#ece6d4') : paper;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.shadowColor = 'transparent';
  // Fleck: Wasser (größer, grau), Fett (innen)
  const cx = r.x + r.w * 0.5;
  const cy = r.y + r.h * 0.52;
  const R = Math.min(r.w, r.h) * 0.32;
  const blob = (rad: number, fill: string) => {
    g.beginPath();
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 0.85 + 0.15 * hash(i * 7 + seed);
      const px = cx + Math.cos(a) * rad * k;
      const py = cy + Math.sin(a) * rad * 0.8 * k;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.fillStyle = fill;
    g.fill();
  };
  if (sp.wet > 0.01) blob(R * 1.15, withAlpha(light ? '#fff8d8' : '#9aa6b2', (light ? 0.45 : 0.45) * sp.wet));
  if (sp.fat > 0.01) blob(R * 0.85, light ? withAlpha('#fff6c4', 0.35 + 0.6 * sp.fat) : withAlpha('#c9b46a', 0.25 + 0.4 * sp.fat));
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.restore();
}

export function drawFatExp(v: View, r: Rect, s: TestState): void {
  const f = FOOD[s.food];
  card(v, r, v.th.series[3]);
  const name = loc(v, f.short);
  const y0 = cardTitle(v, r, T(v, `Fettfleckprobe: ${name}`, `Grease-spot test: ${name}`), v.th.series[3], T(v, 'Fettfleckprobe', 'Grease-spot test'));
  const t = Math.min(DRY_T, s.t);
  const sp = spot(s.food, t);
  const lvl = fatLevel(s.food);
  const status =
    t <= 0
      ? T(v, `${name} auf Papier gerieben: Der Fleck ist noch nass.`, `${name} rubbed on paper: the spot is still wet.`)
      : t < DRY_T
        ? T(v, 'Das Papier trocknet …', 'The paper is drying …')
        : lvl > 0
          ? T(v, 'Trocken: Ein durchscheinender Fleck bleibt', 'Dry: a see-through spot remains')
          : T(v, 'Trocken: Kein Fleck bleibt', 'Dry: no spot remains');
  const stColor = t >= DRY_T ? (lvl > 0 ? v.th.series[2] : v.th.muted) : v.th.muted;
  const lines = statusLine(v, r, status, stColor, false);
  const bottom = r.y + r.h - 26 - lines * 17;
  const avail = bottom - y0;
  const zoom = s.particles && r.w > 250;
  const zr = Math.min(70, r.w * 0.17, avail * 0.3);
  // Papier links, Lebensmittel klein daneben, Uhr
  const pw = Math.min(r.w * (zoom ? 0.5 : 0.62), avail * 1.1, 260);
  const ph = Math.min(avail - 30, pw * 0.72);
  const px = r.x + 18;
  const py = y0 + Math.max(6, (avail - ph) / 2 - 6);
  paperWithSpot(v, { x: px, y: py, w: pw, h: ph }, sp, s.light, s.food.length);
  if (s.light) label(v, T(v, 'gegen das Licht gehalten', 'held up to the light'), px + pw / 2, py + ph + 12, { size: 11.5, align: 'center', color: v.th.muted });
  // kleines Lebensmittel und Uhr
  const side = px + pw + 14;
  const sw = r.x + r.w - side - (zoom ? 2 * zr + 24 : 10);
  if (sw > 44) {
    const fsz = Math.min(64, sw, avail * 0.3);
    drawFood(v, s.food, side + sw / 2, py + fsz / 2, fsz);
    const tr = Math.min(22, sw * 0.3);
    timer(v, side + sw / 2, py + fsz + 18 + tr, tr, t / DRY_T, `${v.fmt.num(t, 0)} min`);
  } else {
    // ohne Platz: Uhr in der Ecke des Papiers
    const tr = 16;
    timer(v, px + pw - tr - 6, py + tr + 6, tr, t / DRY_T, `${v.fmt.num(t, 0)} min`);
  }
  if (zoom && zr > 30) {
    const zx = r.x + r.w - zr - 16;
    const zy = y0 + zr + 8;
    zoomCircle(v, zx, zy, zr, (box) => paperFibers(v, box, { fat: sp.fat, wet: sp.wet, time: v.time, still: v.still, light: s.light }), { x: px + pw * 0.62, y: py + ph * 0.5 }, T(v, 'Papierfasern', 'paper fibres'));
    // kleine Legende unter dem Zoom
    const ly = zy + zr + 30;
    if (ly + 30 < bottom) {
      const g = v.g;
      const lx = zx - zr + 4;
      const item = (y: number, col: string, text: string) => {
        g.save();
        roundRect(g, lx, y - 5, 10, 10, 2);
        g.fillStyle = col;
        g.fill();
        g.restore();
        label(v, text, lx + 15, y, { size: 11.5, color: v.th.muted });
      };
      item(ly, withAlpha(v.th.series[3]!, 0.6), T(v, 'Fett', 'fat'));
      item(ly + 17, withAlpha(v.th.series[0]!, 0.45), T(v, 'Wasser', 'water'));
    }
  }
  statusLine(v, r, status, stColor);
}
