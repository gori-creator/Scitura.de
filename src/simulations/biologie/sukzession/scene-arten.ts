/** Wer kommt wann? Eine Art auf eine Fläche mit gewähltem Licht und Boden setzen. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, cover as coverImg, fit, frame, label, loc, paragraph, split, T, type PanelView } from '../../../sim-core/bio';
import { ball, beech, birch, boulder, bush, disc, fireweed, grass, lichen, moss, pal, shadow, type Pal } from './draw';
import { NEEDS, PLANTS, verdict, type Plant } from './model';
import { NEED_TEXT, PLANT_NAMES, VERDICT_TEXT } from './names';

export const PLANT_PHOTO: Partial<Record<Plant, string>> = { flechte: 'flechten-fels', weidenroeschen: 'weidenroeschen', birke: 'vorwald-birken' };

function sorrel(g: CanvasRenderingContext2D, p: Pal, x: number, y: number, h: number): void {
  g.strokeStyle = p.leafDark;
  g.lineWidth = Math.max(0.8, h * 0.06);
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + h * 0.1, y - h * 0.5, x, y - h);
  g.stroke();
  for (let i = 0; i < 3; i++) {
    g.save();
    g.translate(x, y - h);
    g.rotate((i * Math.PI * 2) / 3 + 0.5);
    const s = h * 0.46;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-s, -s * 0.4, -s * 0.7, -s * 1.15, 0, -s * 0.75);
    g.bezierCurveTo(s * 0.7, -s * 1.15, s, -s * 0.4, 0, 0);
    g.fillStyle = i % 2 ? p.leaf : mixColor(p.leaf, p.leafLight, 0.45);
    g.fill();
    g.restore();
  }
}

/** Die Art in Fußpunkt (x, y); `H` Höhe der Fläche über dem Boden */
export function drawPlant(g: CanvasRenderingContext2D, p: Pal, kind: Plant, x: number, y: number, H: number, sway = 0): void {
  switch (kind) {
    case 'flechte': {
      boulder(g, p, x, y + 2, H * 0.24, 3);
      for (const [dx, dy, r, s] of [
        [-0.11, 0.07, 0.055, 1],
        [0.06, 0.11, 0.07, 2],
        [0.13, 0.03, 0.04, 5],
        [-0.02, 0.045, 0.035, 9],
      ] as const)
        lichen(g, p, x + dx * H, y - dy * H, r * H, s);
      break;
    }
    case 'moos':
      for (const [dx, r] of [
        [-0.2, 0.06],
        [0, 0.085],
        [0.19, 0.055],
        [0.31, 0.035],
      ] as const)
        moss(g, p, x + dx * H, y, r * H);
      break;
    case 'weidenroeschen':
      fireweed(g, p, x - H * 0.18, y, H * 0.44, sway);
      fireweed(g, p, x + H * 0.17, y, H * 0.5, sway);
      fireweed(g, p, x, y, H * 0.62, sway);
      break;
    case 'birke':
      shadow(g, x, y, H * 0.16);
      birch(g, p, x, y, H * 0.82, 7, sway);
      break;
    case 'himbeere':
      shadow(g, x, y, H * 0.28);
      bush(g, p, x, y, H * 0.44, 4, p.pink);
      break;
    case 'sauerklee':
      for (const [dx, k] of [
        [-0.2, 0.8],
        [-0.08, 1],
        [0.05, 0.85],
        [0.17, 1.05],
        [0.28, 0.7],
      ] as const)
        sorrel(g, p, x + dx * H, y, H * 0.14 * k);
      for (const dx of [-0.14, 0.11]) {
        disc(g, x + dx * H, y - H * 0.16, H * 0.022, p.white);
        disc(g, x + dx * H, y - H * 0.16, H * 0.007, p.yellow);
      }
      break;
    case 'buche':
      shadow(g, x, y, H * 0.13);
      beech(g, p, x, y, H * 0.55, 13, sway);
      break;
  }
}

/** Fläche mit Boden (0 = Fels, 100 = tiefer Boden) und Licht (0 = tiefer Schatten) */
function plot(v: PanelView, r: Rect, art: Plant, light: number, soil: number, grow: number): void {
  const g = v.g;
  const p = pal(v.th);
  const ground = r.y + r.h * 0.78;
  const H = Math.min(ground - r.y, r.w * 0.95);
  const under = r.y + r.h - ground;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, ground);
  sky.addColorStop(0, p.skyTop);
  sky.addColorStop(1, p.skyLow);
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = p.rock;
  g.fillRect(r.x, ground, r.w, under);
  const depth = (soil / 100) * under;
  if (depth > 0) {
    const gr = g.createLinearGradient(0, ground, 0, ground + depth);
    gr.addColorStop(0, p.humus);
    gr.addColorStop(1, p.soil);
    g.fillStyle = gr;
    g.fillRect(r.x, ground, r.w, depth);
  }
  const q = seededRandom(5);
  for (let i = 0; i < 18; i++) {
    g.beginPath();
    g.ellipse(r.x + q() * r.w, ground + depth + q() * Math.max(2, under - depth), 5 + q() * 8, 3 + q() * 4, q(), 0, Math.PI * 2);
    g.fillStyle = withAlpha(p.rockLight, 0.5);
    g.fill();
  }
  const cx = r.x + r.w / 2;
  if (soil < 30) {
    boulder(g, p, r.x + r.w * 0.14, ground + 2, H * 0.09, 11);
    boulder(g, p, r.x + r.w * 0.86, ground + 2, H * 0.12, 12);
  } else
    for (let i = 0; i < Math.round(soil / 7); i++) {
      const x = r.x + ((i + q() * 0.7) / Math.round(soil / 7)) * r.w;
      if (Math.abs(x - cx) > H * 0.3) grass(g, i % 2 ? p.leaf : p.leafDark, x, ground + 2, H * 0.06);
    }

  // Keimling, der zur Pflanze heranwächst oder eingeht
  const ok = verdict(art, light, soil) === 'ok';
  const size = v.hide ? 0.3 : ok ? 0.3 + 0.7 * grow : 0.3 + 0.35 * Math.sin(Math.min(1, grow) * Math.PI * 0.5);
  const withered = !v.hide && !ok && grow > 0.5;
  const brown = mixColor(p.straw, p.trunk, 0.45);
  const use: Pal = withered
    ? { ...p, leaf: brown, leafDark: mixColor(brown, '#000000', 0.25), leafLight: p.straw, pink: brown, lichenA: brown, lichenB: brown, white: p.straw, yellow: p.straw }
    : p;
  g.save();
  g.translate(cx, ground + 1);
  g.scale(size, size);
  if (withered) g.rotate(0.08);
  drawPlant(g, use, art, 0, 0, H, v.still ? 0 : Math.sin(v.time * 1.2) * H * 0.006);
  g.restore();

  // Schatten von Bäumen daneben: Laubdach und Abdunkeln
  const shade = (100 - light) / 100;
  if (shade > 0.05) {
    g.fillStyle = withAlpha('#06140a', shade * 0.34);
    g.fillRect(r.x, r.y, r.w, r.h);
    const s = seededRandom(21);
    const n = Math.round(shade * 70);
    for (let i = 0; i < n; i++) {
      const x = r.x + s() * r.w;
      const y = r.y - 8 + s() * s() * r.h * 0.2 * (0.4 + shade);
      ball(g, x, y, 10 + s() * 14, i % 2 ? p.leafDark : mixColor(p.leafDark, p.leaf, 0.5));
    }
  } else {
    const sx = r.x + r.w - 30;
    const sy = r.y + 30;
    const halo = g.createRadialGradient(sx, sy, 6, sx, sy, 30);
    halo.addColorStop(0, withAlpha(p.yellow, 0.6));
    halo.addColorStop(1, withAlpha(p.yellow, 0));
    g.fillStyle = halo;
    g.fillRect(sx - 30, sy - 30, 60, 60);
    ball(g, sx, sy, 13, p.yellow);
  }
  g.restore();
}

function speciesCard(v: PanelView, r: Rect, kind: Plant, on: boolean): void {
  const g = v.g;
  const p = pal(v.th);
  const color = v.th.series[2]!;
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = on ? withAlpha(color, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.strokeStyle = on ? color : withAlpha(v.th.text, 0.14);
  g.lineWidth = on ? 2 : 1;
  g.stroke();
  const s = Math.min(r.h - 10, Math.max(34, r.w * 0.28), 58);
  const box = { x: r.x + 6, y: r.y + (r.h - s) / 2, w: s, h: s };
  const key = PLANT_PHOTO[kind];
  if (!key || !coverImg(v, key, box, 8)) {
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.clip();
    g.fillStyle = p.skyLow;
    g.fillRect(box.x, box.y, box.w, box.h);
    g.fillStyle = p.soil;
    g.fillRect(box.x, box.y + box.h * 0.86, box.w, box.h * 0.14);
    const zoom: Record<Plant, number> = { flechte: 2.3, moos: 2, weidenroeschen: 1.4, birke: 1.1, himbeere: 1.7, sauerklee: 2.1, buche: 1.6 };
    drawPlant(g, p, kind, box.x + box.w / 2, box.y + box.h * 0.88, box.h * zoom[kind]);
    g.restore();
  }
  const x = box.x + s + 8;
  const w = r.x + r.w - x - 6;
  const name = loc(v, PLANT_NAMES[kind]);
  const need = loc(v, NEED_TEXT[kind]);
  label(v, name, x, r.y + r.h * 0.27, { size: fit(v, name, 13.5, w, 650), weight: 650 });
  paragraph(v, need, x, r.y + r.h * 0.45, w, { size: 11.5, color: v.th.muted, maxH: r.h * 0.52, lineHeight: 13 });
}

export function drawSpecies(v: PanelView, r: Rect, art: Plant, light: number, soil: number, grow: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.46);
  card(v, a);
  const y0 = cardTitle(v, a, loc(v, PLANT_NAMES[art]));
  const textH = f.narrow ? 38 : 52;
  plot(v, { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - y0 - textH - 8 }, art, light, soil, grow);
  const res = verdict(art, light, soil);
  const msg = v.hide ? T(v, 'Wächst sie an? Überlege.', 'Will it take hold? Think first.') : loc(v, VERDICT_TEXT[res]);
  paragraph(v, msg, a.x + 14, a.y + a.h - textH, a.w - 28, { size: f.narrow ? 13 : 15, weight: 650, maxH: textH - 2, color: v.hide ? v.th.muted : res === 'ok' ? v.th.series[2] : v.th.series[1] });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Art auf die Fläche setzen', 'Put a species on the plot'), undefined, T(v, 'Art setzen', 'Choose a species'));
  const cols = 2;
  const rows = Math.ceil(PLANTS.length / cols);
  const gap = 6;
  const w = (b.w - 20 - gap) / cols;
  const h = Math.min(86, (b.y + b.h - y1 - 8 - (rows - 1) * gap) / rows);
  PLANTS.forEach((kind, i) => {
    const q = { x: b.x + 10 + (i % cols) * (w + gap), y: y1 + Math.floor(i / cols) * (h + gap), w, h };
    speciesCard(v, q, kind, kind === art);
    v.hit(`art-${kind}`, q, `${loc(v, PLANT_NAMES[kind])}: ${loc(v, NEED_TEXT[kind])}`);
  });
  // letzter Platz: Merkmal der gewählten Art
  const i = PLANTS.length;
  const q = { x: b.x + 10 + (i % cols) * (w + gap), y: y1 + Math.floor(i / cols) * (h + gap), w, h };
  const kindText = NEEDS[art].pioneer ? T(v, 'Gewählt: eine Pionierart (früh da).', 'Chosen: a pioneer species (early).') : T(v, 'Gewählt: eine Art späterer Stadien.', 'Chosen: a species of later stages.');
  paragraph(v, kindText, q.x + 6, q.y + h * 0.18, q.w - 10, { size: 12, color: v.th.muted, maxH: h * 0.8 });
}
