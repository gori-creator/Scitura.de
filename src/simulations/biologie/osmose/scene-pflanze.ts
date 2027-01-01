/**
 * Ansicht „Pflanzenzelle“: rote Zwiebelzellen unter dem Mikroskop in
 * Saccharoselösung. Die Zellwand ist durchlässig (in den Zwischenraum passt die
 * Außenlösung), der Protoplast mit Vakuole löst sich bei Plasmolyse ab.
 */
import { mixColor, roundRect, softShadow, withAlpha, type Rect, drawImageFit } from '../../../sim-core';
import { bioColors, card, cardTitle, drawChannel, drawOrganelle, drawStraightMembrane, label, paragraph, T, zoomCircle, type BioView } from '../../../sim-core/bio';
import { drawSphere } from '../../../sim-core/chem';
import { arrow, dots, liquid, row, tag, textCard, textCardHeight } from './common';
import { cellVolume, osmoticPressure, PLANT_C0, plantState, protoplastVolume, turgor } from './model';

export interface PlantSceneState {
  /** gerade sichtbare Konzentration (läuft dem Regler nach) */
  c: number;
  target: number;
  deep: boolean;
  hide: boolean;
}

const N = 120;
type Point = { x: number; y: number };

/** Sechseck-Zelle (längs) als Punktfolge */
function wallPoints(w: number, h: number, bulge: number): Point[] {
  const e = h * 0.36;
  const corners: Point[] = [
    { x: -w / 2, y: 0 },
    { x: -w / 2 + e, y: -h / 2 },
    { x: w / 2 - e, y: -h / 2 },
    { x: w / 2, y: 0 },
    { x: w / 2 - e, y: h / 2 },
    { x: -w / 2 + e, y: h / 2 },
  ];
  const out: Point[] = [];
  const per = N / 6;
  for (let k = 0; k < 6; k++) {
    const a = corners[k]!;
    const b = corners[(k + 1) % 6]!;
    for (let i = 0; i < per; i++) {
      const t = i / per;
      const s = 1 + bulge * Math.sin(Math.PI * t);
      out.push({ x: (a.x + (b.x - a.x) * t) * s, y: (a.y + (b.y - a.y) * t) * s });
    }
  }
  return out;
}

const area = (p: readonly Point[]) => Math.abs(p.reduce((s, a, i) => s + a.x * p[(i + 1) % p.length]!.y - p[(i + 1) % p.length]!.x * a.y, 0)) / 2;

/** Protoplast: rundet sich ab und löst sich; seine Fläche entspricht dem Volumen `vol`. */
function protoplastPoints(wall: readonly Point[], w: number, h: number, vol: number, seed: number): Point[] {
  const t = Math.min(1, (1 - vol) * 2.4);
  // Abstand zur Wandmitte: halbe Wand, Plasmasaum und Membran bleiben sichtbar getrennt
  const inset = Math.max(6, h * 0.05);
  const inner = wall.map((p) => {
    const f = 1 - inset / Math.hypot(p.x, p.y);
    return { x: p.x * f, y: p.y * f };
  });
  if (t <= 0) return inner;
  const a = w * 0.36;
  const b = h * 0.5;
  const shape = inner.map((p) => {
    const ang = Math.atan2(p.y, p.x);
    // Superellipse: gerundeter Körper, leicht unregelmäßig
    const rr = (Math.abs(Math.cos(ang) / a) ** 2.4 + Math.abs(Math.sin(ang) / b) ** 2.4) ** (-1 / 2.4);
    const wob = 1 + 0.055 * t * Math.sin(3 * ang + seed) + 0.035 * t * Math.sin(5 * ang + seed * 2);
    const len = Math.hypot(p.x, p.y);
    const mix = len + (Math.min(len, rr) - len) * t;
    return { x: Math.cos(ang) * mix * wob, y: Math.sin(ang) * mix * wob };
  });
  const k = Math.sqrt((vol * area(inner)) / area(shape));
  return shape.map((p, i) => {
    const q = inner[i]!;
    const max = Math.hypot(q.x, q.y);
    const len = Math.hypot(p.x, p.y);
    const f = Math.min(max / len, k);
    return { x: p.x * f, y: p.y * f };
  });
}

function trace(g: CanvasRenderingContext2D, p: readonly Point[]): void {
  g.beginPath();
  p.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
  g.closePath();
}

/** Farbe des Zellsafts (Anthocyan): wird dunkler, wenn die Vakuole Wasser verliert */
function sap(v: BioView, vol: number): string {
  const base = mixColor(v.th.series[1]!, v.th.series[4]!, 0.45);
  const light = mixColor(base, v.th.dark ? '#10161f' : '#ffffff', 0.38);
  return mixColor(light, mixColor(base, '#000000', 0.12), Math.min(1, (1 - vol) * 1.8));
}

function drawCell(v: BioView, cx: number, cy: number, w: number, h: number, c: number, seed: number, main: boolean): { wall: Point[]; proto: Point[] } {
  const g = v.g;
  const col = bioColors(v.th);
  const stretch = Math.sqrt(cellVolume(c));
  const bulge = Math.max(0, stretch - 1) * 0.45;
  const W = w * stretch;
  const H = h * stretch;
  const wall = wallPoints(W, H, bulge);
  const vol = protoplastVolume(c);
  const proto = protoplastPoints(wall, W, H, vol, seed);
  g.save();
  g.translate(cx, cy);
  // Zellwand (ihre Mitte bleibt frei: dort liegt die Außenlösung)
  const thick = Math.max(5, H * 0.045);
  trace(g, wall);
  g.lineJoin = 'round';
  g.lineWidth = thick + 2.5;
  g.strokeStyle = mixColor(col.wall, '#000000', 0.35);
  g.stroke();
  g.lineWidth = thick;
  g.strokeStyle = mixColor(col.wall, '#ffffff', v.th.dark ? 0.1 : 0.35);
  g.stroke();
  // Hecht-Fäden: dünne Plasmafäden, mit denen der Protoplast an der Wand hängt
  if (vol < 0.9) {
    g.strokeStyle = withAlpha(col.membrane, 0.5);
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 8 + (Math.round(seed) % 4); i < N; i += 24) {
      const p = proto[i]!;
      const q = wall[(i + 2) % N]!;
      g.moveTo(p.x, p.y);
      g.quadraticCurveTo((p.x + q.x) / 2 + 4, (p.y + q.y) / 2 + 3, q.x * 0.96, q.y * 0.95);
    }
    g.stroke();
  }
  // Protoplast: Zellplasma als Saum, darin die große Vakuole
  trace(g, proto);
  const grad = g.createRadialGradient(-W * 0.14, -H * 0.18, H * 0.05, 0, 0, W * 0.55);
  grad.addColorStop(0, mixColor(sap(v, vol), '#ffffff', 0.25));
  grad.addColorStop(1, sap(v, vol));
  g.fillStyle = grad;
  g.save();
  if (main) softShadow(g, v.th.dark, 10, 3);
  g.fill();
  g.restore();
  g.lineWidth = Math.max(3, H * 0.034);
  g.strokeStyle = col.cytoplasm;
  g.stroke();
  g.lineWidth = Math.max(1.6, H * 0.012);
  g.strokeStyle = col.membrane;
  trace(g, proto.map((p) => ({ x: p.x * (1 + (H * 0.016) / Math.hypot(p.x, p.y)), y: p.y * (1 + (H * 0.016) / Math.hypot(p.x, p.y)) })));
  g.stroke();
  // Zellkern am Rand im Zellplasma
  const k = proto[Math.round(N * 0.62)]!;
  drawOrganelle(g, v.th, 'nucleus', k.x * 0.8, k.y * 0.72, Math.max(5, H * 0.09 * Math.sqrt(vol)), { alpha: 0.95 });
  g.restore();
  return { wall: wall.map((p) => ({ x: p.x + cx, y: p.y + cy })), proto: proto.map((p) => ({ x: p.x + cx, y: p.y + cy })) };
}

function microscope(v: BioView, f: Rect, s: PlantSceneState): void {
  const g = v.g;
  const th = v.th;
  g.save();
  softShadow(g, th.dark, 14, 4);
  roundRect(g, f.x, f.y, f.w, f.h, 18);
  g.fillStyle = liquid(v, 0.7);
  g.fill();
  g.restore();
  g.save();
  roundRect(g, f.x, f.y, f.w, f.h, 18);
  g.clip();
  // Zucker in der Außenlösung, auch im Zwischenraum der Zellen
  dots(v, f, Math.round(s.c * (f.w * f.h) / 640), 11, Math.max(2.2, Math.min(3.2, f.w / 220)));
  const cx = f.x + f.w / 2;
  const cy = f.y + f.h / 2 - 8;
  const w = Math.min(f.w * 0.84, f.h * 1.55);
  const h = Math.min(w * 0.56, f.h * 0.54);
  const e = h * 0.36;
  const nb: [number, number][] = [[0, -h - 4], [0, h + 4], [-(w - e) - 4, -h / 2], [w - e + 4, -h / 2], [-(w - e) - 4, h / 2], [w - e + 4, h / 2]];
  g.globalAlpha = 0.62;
  // Nachbarn rücken mit, wenn sich die Zellen dehnen
  const grow = Math.sqrt(cellVolume(s.c)) * (1 + Math.max(0, Math.sqrt(cellVolume(s.c)) - 1) * 0.6);
  nb.forEach(([dx, dy], i) => drawCell(v, cx + dx * grow, cy + dy * grow, w, h, s.c, i * 1.9 + 2, false));
  g.globalAlpha = 1;
  const { wall, proto } = drawCell(v, cx, cy, w, h, s.c, 0.7, true);
  // Wasserpfeile an der Membran: während der Änderung netto, sonst in beide Richtungen
  const water = bioColors(th).water;
  const moving = s.target - s.c;
  const places = [Math.round(N * 0.0), Math.round(N * 0.25), Math.round(N * 0.5), Math.round(N * 0.83)];
  places.forEach((i, k) => {
    const p = proto[i]!;
    const dx = p.x - cx;
    const dy = p.y - cy;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const off = v.still ? 0 : Math.sin(v.time * 2.4 + k * 1.7) * 2.5;
    if (Math.abs(moving) > 0.02) {
      const out = moving > 0 ? 1 : -1;
      arrow(v, p.x - ux * 20 * out + ux * off, p.y - uy * 20 * out + uy * off, p.x + ux * 20 * out + ux * off, p.y + uy * 20 * out + uy * off, water, 4.5);
    } else {
      const tx = -uy * 6;
      const ty = ux * 6;
      arrow(v, p.x - ux * 13 + tx + ux * off, p.y - uy * 13 + ty + uy * off, p.x + ux * 13 + tx + ux * off, p.y + uy * 13 + ty + uy * off, water, 2.4);
      arrow(v, p.x + ux * 13 - tx - ux * off, p.y + uy * 13 - ty - uy * off, p.x - ux * 13 - tx - ux * off, p.y - uy * 13 - ty - uy * off, water, 2.4);
    }
  });
  g.restore();
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 2;
  roundRect(g, f.x, f.y, f.w, f.h, 18);
  g.stroke();
  // Schilder
  const lineTo = (x: number, y: number, tx: number, ty: number) => {
    g.strokeStyle = withAlpha(th.text, 0.7);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(tx, ty);
    g.stroke();
  };
  // jede Linie führt vom Schild zum nächsten passenden Punkt
  const small = f.w < 420;
  const at = (pts: readonly Point[], q: number) => pts[Math.round(N * q) % N]!;
  const lab = (name: string, tx: number, ty: number, p: Point, align: CanvasTextAlign) => {
    lineTo(p.x, p.y, tx + (align === 'left' ? 30 : -30), ty);
    g.fillStyle = th.text;
    g.beginPath();
    g.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
    g.fill();
    tag(v, name, tx, ty, { align, size: small ? 11.5 : 12.5 });
  };
  lab(T(v, 'Zellwand', 'cell wall'), f.x + 10, f.y + 20, at(wall, 0.11), 'left');
  lab(T(v, 'Zellmembran', 'cell membrane'), f.x + 10, f.y + f.h - 20, at(proto, 0.86), 'left');
  lab(T(v, 'Vakuole', 'vacuole'), f.x + f.w - 10, f.y + f.h - 20, { x: cx + w * 0.08, y: cy + h * 0.14 }, 'right');
  if (protoplastVolume(s.c) < 0.85) {
    const a = at(wall, 0.43);
    const b = at(proto, 0.43);
    lab(T(v, 'Außenlösung', 'outside solution'), f.x + f.w - 10, f.y + 20, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, 'right');
  }
}

/** Kurve Volumen des Protoplasten über der Konzentration */
function chart(v: BioView, r: Rect, s: PlantSceneState): void {
  const g = v.g;
  const th = v.th;
  card(v, r, th.series[0]);
  const y = cardTitle(v, r, T(v, 'Volumen des Protoplasten', 'Protoplast volume'), th.series[0], T(v, 'Volumen', 'Volume'));
  const p: Rect = { x: r.x + 46, y: y + 4, w: r.w - 62, h: r.y + r.h - y - 40 };
  if (p.h < 30) return;
  const X = (c: number) => p.x + c * p.w;
  const Y = (vol: number) => p.y + p.h - (vol / 1.15) * p.h;
  g.strokeStyle = withAlpha(th.text, 0.14);
  g.lineWidth = 1;
  for (const vol of [0.5, 1]) {
    g.beginPath();
    g.moveTo(p.x, Y(vol));
    g.lineTo(p.x + p.w, Y(vol));
    g.stroke();
    label(v, `${vol * 100} %`, p.x - 5, Y(vol), { size: 11, align: 'right', color: th.muted });
  }
  g.strokeStyle = th.text;
  g.beginPath();
  g.moveTo(p.x, p.y);
  g.lineTo(p.x, p.y + p.h);
  g.lineTo(p.x + p.w, p.y + p.h);
  g.stroke();
  for (const c of [0, 0.5, 1]) label(v, v.fmt.num(c, c === 0.5 ? 1 : 0), X(c), p.y + p.h + 11, { size: 11, align: 'center', color: th.muted });
  label(v, T(v, 'Saccharose in mol/L', 'sucrose in mol/L'), p.x + p.w / 2, p.y + p.h + 26, { size: 11.5, align: 'center', color: th.muted });
  g.strokeStyle = th.series[0]!;
  g.lineWidth = 2.6;
  g.beginPath();
  for (let i = 0; i <= 100; i++) {
    const c = i / 100;
    const q = { x: X(c), y: Y(protoplastVolume(c)) };
    if (i) g.lineTo(q.x, q.y);
    else g.moveTo(q.x, q.y);
  }
  g.stroke();
  if (!s.hide) {
    g.save();
    g.setLineDash([4, 4]);
    g.strokeStyle = th.muted;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(X(PLANT_C0), Y(0));
    g.lineTo(X(PLANT_C0), Y(1.12));
    g.stroke();
    g.restore();
    label(v, T(v, 'Grenzplasmolyse', 'incipient plasmolysis'), X(PLANT_C0) + 5, Y(1.12) + 4, { size: 11, color: th.muted });
  }
  g.fillStyle = th.series[1]!;
  g.strokeStyle = th.bg;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(X(s.c), Y(protoplastVolume(s.c)), 6.5, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

/** Blick auf den Rand: Zellwand lässt alles durch, Zellmembran nur das Wasser (Kanäle). */
function closeUp(v: BioView, cx: number, cy: number, rad: number, s: PlantSceneState): void {
  const th = v.th;
  const col = bioColors(th);
  zoomCircle(v, cx, cy, rad, (b) => {
    const g = v.g;
    const wallX = b.x + b.w * 0.2;
    const memX = b.x + b.w * 0.68;
    g.fillStyle = liquid(v, 0.8);
    g.fillRect(b.x, b.y, memX - b.x, b.h);
    g.fillStyle = sap(v, protoplastVolume(s.c));
    g.fillRect(memX, b.y, b.x + b.w - memX, b.h);
    dots(v, { x: b.x, y: b.y, w: memX - b.x - 10, h: b.h }, Math.round(s.c * 22), 5, 3.4);
    // Wand aus Fasern mit Lücken
    g.strokeStyle = col.wall;
    g.lineWidth = 3;
    for (let i = -2; i < 16; i++) {
      const y = b.y + (i * b.h) / 12;
      g.beginPath();
      g.moveTo(wallX - 11, y);
      g.lineTo(wallX + 11, y + b.h / 9);
      g.moveTo(wallX + 11, y);
      g.lineTo(wallX - 11, y + b.h / 9);
      g.stroke();
    }
    const gapY = cy;
    drawStraightMembrane(g, th, memX, b.y + b.h, memX, b.y, { thickness: 15, gaps: [{ at: b.y + b.h - gapY, width: 24 }] });
    drawChannel(g, th, memX, gapY, { width: 24, height: 22, open: 1, angle: Math.PI / 2 });
    const phase = v.still ? 0.4 : (v.time * 0.7) % 1;
    const dir = s.target >= s.c ? 1 : -1;
    for (let k = 0; k < 2; k++) {
      const q = (phase + k / 2) % 1;
      const x = memX + dir * (26 - 52 * q);
      drawSphere(g, x, gapY, 4.2, col.water, { dark: v.th.dark });
    }
    for (let k = 0; k < 7; k++) drawSphere(g, b.x + b.w * (0.34 + 0.04 * (k % 3)), b.y + (b.h * (k + 0.6)) / 7, 3.8, col.water, { dark: v.th.dark });
    for (let k = 0; k < 4; k++) drawSphere(g, memX + 24 + (k % 2) * 12, b.y + (b.h * (k + 0.5)) / 4, 3.8, col.water, { dark: v.th.dark });
  });
}

export function drawPlantView(v: BioView, r: Rect, s: PlantSceneState): void {
  const th = v.th;
  const narrow = r.w < 620;
  const sideW = narrow ? r.w - 20 : Math.min(310, r.w * 0.34);
  const field: Rect = narrow ? { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: Math.min(r.h * (s.deep ? 0.31 : 0.36), r.w * 0.82) } : { x: r.x + 10, y: r.y + 10, w: r.w - sideW - 30, h: r.h - 20 };
  microscope(v, field, s);
  const x = narrow ? r.x + 10 : field.x + field.w + 10;
  let y = narrow ? field.y + field.h + 10 : r.y + 10;
  const bottom = r.y + r.h - 10;
  // Zustand
  const state = plantState(s.c);
  const name = state === 'turgid' ? T(v, 'turgeszent (prall)', 'turgid') : state === 'limit' ? T(v, 'Grenzplasmolyse', 'incipient plasmolysis') : T(v, 'Plasmolyse', 'plasmolysis');
  // vertieft stehen die Werte bei wenig Höhe enger, damit Diagramm und Text Platz haben
  const step = s.deep && bottom - y < 520 ? 19 : 22;
  const stateH = s.deep ? 76 + 3 * step : 76;
  const head: Rect = { x, y, w: sideW, h: stateH };
  card(v, head, th.series[1]);
  let cy = cardTitle(v, head, s.hide ? T(v, 'Zustand: ?', 'State: ?') : name, th.series[1]);
  // Herkunft der Zellen: rote Zwiebel mit abgezogenem Häutchen, rechts neben dem Zustand
  const onion = v.image('onion');
  if (onion) {
    drawImageFit(v.g, onion, { x: head.x + head.w - 72, y: head.y + 5, w: 64, h: 52 });
    // vertieft folgen weitere Zeilen über die ganze Breite: dann ohne Unterschrift
    if (!s.deep) label(v, T(v, 'rote Zwiebel', 'red onion'), head.x + head.w - 40, head.y + 64, { size: 11, align: 'center', color: v.th.muted });
  }
  const beside = onion ? { ...head, w: head.w - 72 } : head;
  cy = row(v, beside, cy, T(v, 'außen', 'outside'), `${v.fmt.num(s.c, 2)} mol/L`);
  if (s.deep) {
    cy += step - 22;
    cy = row(v, head, cy, T(v, 'π außen (20 °C)', 'π outside (20 °C)'), `${v.fmt.num(osmoticPressure(s.c), 1)} bar`);
    cy += step - 22;
    cy = row(v, head, cy, T(v, 'Turgordruck', 'turgor pressure'), s.hide ? '?' : `${v.fmt.num(turgor(s.c), 1)} bar`);
    row(v, head, cy + step - 22, T(v, 'Protoplast', 'protoplast'), s.hide ? '?' : `${v.fmt.num(protoplastVolume(s.c) * 100, 0)} %`);
  }
  y += stateH + 10;
  const rest = bottom - y;
  const chartTop = y;
  const body = s.hide
    ? [T(v, 'Ändere die Außenlösung und beschreibe, was mit Wand und Protoplast passiert.', 'Change the outside solution and describe what happens to the wall and the protoplast.')]
    : state === 'plasmolysed'
      ? [T(v, 'Wasser geht netto aus der Vakuole. Der Protoplast löst sich von der Wand ab.', 'Water leaves the vacuole on balance. The protoplast pulls away from the wall.'), T(v, 'Die Wand bleibt. Den Zwischenraum füllt die Außenlösung.', 'The wall stays. The outside solution fills the gap.')]
      : state === 'limit'
        ? [T(v, 'Kein Turgor mehr, der Protoplast liegt gerade noch an. Innen und außen sind etwa gleich konzentriert.', 'No turgor left, the protoplast only just touches the wall. Inside and outside are about equally concentrated.')]
        : [T(v, 'Wasser drängt netto in die Vakuole. Die Zellwand hält dagegen: Turgordruck.', 'Water presses into the vacuole on balance. The wall holds against it: turgor pressure.'), T(v, 'Die Zelle platzt nicht.', 'The cell does not burst.')];
  // Diagramm: mindestens so hoch, dass die Kurve zu sehen ist; schmal bekommt der Text den Vorrang
  const need = textCardHeight(v, sideW, body);
  const least = Math.min(rest, 128);
  const chartH = Math.max(least, Math.min(200, narrow ? rest - need - 10 : rest * 0.37));
  chart(v, { x, y: chartTop, w: sideW, h: chartH }, s);
  y += chartH + 10;
  // Breit: unter dem Text eine Lupe auf den Rand der Zelle, wenn Platz ist
  const room = bottom - y;
  const zoom = !narrow && room - need >= 112;
  const textH = zoom ? need : room;
  // schmal als ein Absatz, damit kein Satz wegfällt
  if (textH > 62) textCard(v, { x, y, w: sideW, h: textH }, T(v, 'Was passiert?', 'What happens?'), narrow ? [body.join(' ')] : body, th.series[5]!);
  if (zoom) {
    const box: Rect = { x, y: y + textH + 8, w: sideW, h: room - textH - 8 };
    card(v, box, th.series[2]);
    const rad = Math.min(box.h / 2 - 6, 72);
    closeUp(v, x + 10 + rad, box.y + box.h / 2, rad, s);
    const tx = x + 2 * rad + 20;
    const tw = x + sideW - tx - 8;
    const notes = [T(v, 'Zellwand: lässt Wasser und Zucker durch', 'cell wall: lets water and sugar through'), T(v, 'Membran: Wasser durch Kanäle, Zucker nicht', 'membrane: water through channels, no sugar')];
    let ny = box.y + Math.max(8, box.h / 2 - 40);
    for (const note of notes) ny += paragraph(v, note, tx, ny, tw, { size: 12, maxH: (box.y + box.h - ny) / 1 }) + 8;
  }
}
