/** Ansicht „Bau und Größe“: Bakterium und Virus zum Antippen, darunter der Maßstab. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, frame, label, loc, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { SIZE } from './model';
import { BACT_PARTS, PART, PARTS, PART_TEXT, VIRUS_PARTS, type Part } from './names';
import { ball, drawBacterium, drawVirus, inside, palette, rod, thumbPhoto, TAU, type Anchors } from './draw';

/** Schilder mit Zuleitung: eine Reihe oben, eine unten */
function tags(v: PanelView, r: Rect, ids: readonly Part[], y: number, at: Anchors, sel: Part, color: string): void {
  const g = v.g;
  const names = ids.map((p) => (v.hide ? `${PARTS.indexOf(p) + 1}` : loc(v, PART[p])));
  const gap = 5;
  const need = names.map((n) => (v.hide ? 30 : measure(v, n, 12.5, 650) + 16));
  const room = r.w - 16 - gap * (ids.length - 1);
  const k = Math.min(1, room / need.reduce((a, b) => a + b, 0));
  const ws = need.map((w) => w * k);
  let x = r.x + r.w / 2 - (ws.reduce((a, b) => a + b, 0) + gap * (ids.length - 1)) / 2;
  ids.forEach((p, i) => {
    const q: Rect = { x, y, w: ws[i]!, h: 24 };
    x += ws[i]! + gap;
    const a = at[p];
    if (a) {
      g.strokeStyle = withAlpha(p === sel ? color : v.th.text, p === sel ? 0.9 : 0.32);
      g.lineWidth = p === sel ? 2 : 1;
      g.beginPath();
      const fromY = a[1] < q.y ? q.y : q.y + q.h;
      g.moveTo(q.x + q.w / 2, fromY);
      g.lineTo(a[0], a[1]);
      g.stroke();
      g.fillStyle = p === sel ? color : withAlpha(v.th.text, 0.5);
      g.beginPath();
      g.arc(a[0], a[1], p === sel ? 3.5 : 2.2, 0, TAU);
      g.fill();
    }
    chip(v, q, names[i]!, p === sel, color, 12.5);
    v.hit(`teil-${p}`, q, v.hide ? `${T(v, 'Teil', 'Part')} ${names[i]}` : names[i]!);
    if (a) v.hit(`teil-${p}`, { x: a[0] - 11, y: a[1] - 11, w: 22, h: 22 });
  });
}

function textBox(v: PanelView, r: Rect, y: number, sel: Part | null, general: string): void {
  const h = r.y + r.h - y - 8;
  if (v.hide) {
    paragraph(v, T(v, 'Wie heißen die Teile? Tippe eine Nummer an und überlege.', 'What are the parts called? Tap a number and think.'), r.x + 12, y, r.w - 24, { size: 13, maxH: h, color: v.th.muted });
    return;
  }
  paragraph(v, sel ? `${loc(v, PART[sel])}: ${loc(v, PART_TEXT[sel])}` : general, r.x + 12, y, r.w - 24, { size: 13, maxH: h, color: sel ? v.th.text : v.th.muted });
}

function bacteriumCard(v: PanelView, r: Rect, sel: Part): void {
  card(v, r, v.th.series[2]);
  const top = cardTitle(v, r, T(v, 'Bakterium: eine Zelle', 'Bacterium: a cell'), v.th.series[2], T(v, 'Bakterium', 'Bacterium'));
  const mine = BACT_PARTS.includes(sel) ? sel : null;
  const textH = Math.min(52, r.h * 0.18);
  const chipTop = top - 2;
  const chipBottom = r.y + r.h - textH - 32;
  const area = chipBottom - chipTop - 24;
  const h = Math.min(area - 20, (r.w - 40) / 3.5, 120);
  const w = h * 2.45;
  const cy = chipTop + 24 + area / 2;
  const cx = r.x + r.w / 2 + w * 0.18;
  const at = drawBacterium(v, cx, cy, w, h, mine);
  tags(v, r, ['geissel', 'wand', 'membran', 'ribosom'], chipTop, at, sel, v.th.series[2]!);
  tags(v, r, ['plasma', 'dna', 'plasmid'], chipBottom, at, sel, v.th.series[2]!);
  textBox(v, r, chipBottom + 31, mine, T(v, 'Ein Einzeller ohne Zellkern. Er hat einen eigenen Stoffwechsel und vermehrt sich durch Teilung.', 'A single cell without a nucleus. It has its own metabolism and reproduces by dividing.'));
}

function virusCard(v: PanelView, r: Rect, sel: Part): void {
  card(v, r, v.th.series[3]);
  const wide = r.w > 340;
  const top = cardTitle(v, r, T(v, 'Virus: keine Zelle', 'Virus: not a cell'), v.th.series[3], 'Virus');
  const mine = VIRUS_PARTS.includes(sel) ? sel : null;
  const textH = Math.min(66, r.h * 0.24);
  const chipTop = top - 2;
  const chipBottom = r.y + r.h - textH - 32;
  const area = chipBottom - chipTop - 24;
  const rad = Math.min((area - 8) / 2.9, r.w / 5);
  const cx = r.x + (wide ? r.w * 0.4 : r.w * 0.36);
  const cy = chipTop + 24 + area / 2;
  const at = drawVirus(v, cx, cy, rad, mine, { shadow: false });
  tags(v, { ...r, w: r.w * (wide ? 0.8 : 0.72) }, ['spikes', 'kapsid'], chipTop, at, sel, v.th.series[3]!);
  tags(v, { ...r, w: r.w * (wide ? 0.8 : 0.72) }, ['huelle', 'genom'], chipBottom, at, sel, v.th.series[3]!);
  const pw = Math.min(r.w * 0.24, area * 0.9, 92);
  thumbPhoto(v, 'virus', { x: r.x + r.w - pw - 8, y: cy - pw / 2 - 8, w: pw, h: pw }, T(v, wide ? 'Kapsid-Modell' : 'Modell', wide ? 'capsid model' : 'model'), (q) => drawVirus(v, q.x + q.w / 2, q.y + q.h / 2, q.w * 0.3, null, { spikes: false, shadow: false }), 'contain');
  textBox(v, r, chipBottom + 31, mine, T(v, 'Erbgut in einer Proteinhülle. Zum Vermehren braucht ein Virus eine Wirtszelle.', 'A genome in a protein case. To reproduce, a virus needs a host cell.'));
}

const BARS = [10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02];

/** Alles im richtigen Größenverhältnis; `zoom` 0 zeigt die menschliche Zelle, 100 das Virus groß */
function scale(v: PanelView, b: Rect, zoom: number): void {
  const g = v.g;
  const p = palette(v);
  const s0 = Math.min(b.w / 28, b.h / 22);
  const s1 = (0.62 * b.h) / SIZE.virus;
  const s = s0 * (s1 / s0) ** (zoom / 100);
  // bei 100 % steht das Virus genau in der Mitte
  const centre = 25.6 + (13 - 25.6) * ((s0 / s - s0 / s1) / (1 - s0 / s1));
  const X = (um: number) => b.x + b.w / 2 + (um - centre) * s;
  const cy = b.y + b.h / 2;
  g.save();
  roundRect(g, b.x, b.y, b.w, b.h, 10);
  g.fillStyle = v.th.dark ? '#0d131c' : '#f6f8fc';
  g.fill();
  g.clip();
  // menschliche Zelle
  const zr = (SIZE.zelle / 2) * s;
  const zx = X(10);
  if (zx + zr > b.x) {
    const gr = g.createRadialGradient(zx - zr * 0.3, cy - zr * 0.3, zr * 0.1, zx, cy, zr);
    gr.addColorStop(0, mixColor(p.cell, '#ffffff', v.th.dark ? 0.08 : 0.5));
    gr.addColorStop(1, p.cell);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(zx, cy, zr, 0, TAU);
    g.fill();
    g.strokeStyle = p.cellEdge;
    g.lineWidth = Math.max(1.5, Math.min(8, 0.15 * s));
    g.stroke();
    ball(v, zx - zr * 0.12, cy, zr * 0.32, p.nucleus);
  }
  const bx = X(23);
  const bl = SIZE.bakterium * s;
  if (bx + bl > b.x && bx - bl < b.x + b.w) rod(v, bx, cy, Math.max(3, bl), Math.max(1.8, bl * 0.42), 0, mixColor(v.th.series[2]!, p.base, 0.15));
  const vx = X(25.6);
  const vr = (SIZE.virus / 2) * s;
  if (vr < 4) ball(v, vx, cy, Math.max(1.6, vr), p.envelope);
  else drawVirus(v, vx, cy, vr / 1.35, null, { shadow: false });
  // Namen: über bzw. unter dem Gegenstand, nur wenn er im Bild ist
  const name = (x: number, half: number, dy: number, text: string, at = x): void => {
    const w = measure(v, text, 12, 650) + 12;
    if (x + half < b.x + 4 || x - half > b.x + b.w - 4) return;
    const tx = Math.min(b.x + b.w - w / 2 - 4, Math.max(b.x + w / 2 + 4, at));
    const ty = cy + dy;
    if (Math.abs(dy) > half + 8) {
      g.strokeStyle = withAlpha(v.th.text, 0.4);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(tx, ty - Math.sign(dy) * 9);
      g.lineTo(x, cy + Math.sign(dy) * (half + 2));
      g.stroke();
    }
    roundRect(g, tx - w / 2, ty - 9, w, 18, 6);
    g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.88);
    g.fill();
    label(v, text, tx, ty + 0.5, { size: 12, weight: 650, align: 'center' });
  };
  const um = (x: number) => (v.hide ? '? µm' : `${v.fmt.num(x, 1)} µm`);
  const topY = -b.h / 2 + 13;
  // in flachen Kästen stehen Zelle und Bakterium nebeneinander in der oberen Zeile
  const flat = b.h < 100;
  name(zx, zr, topY, `${T(v, 'Zelle', 'Cell')} ${um(SIZE.zelle)}`, flat ? Math.min(zx, b.x + 50) : zx);
  name(bx, bl / 2, flat ? topY : b.h / 2 - 34, `${T(v, 'Bakterium', 'Bacterium')} ${um(SIZE.bakterium)}`, flat ? Math.max(bx, b.x + 165) : bx);
  name(vx, Math.max(2, vr), b.h / 2 - 13, `Virus ${um(SIZE.virus)}`);
  // Maßstabsbalken
  const len = BARS.find((x) => x * s <= b.w * 0.2) ?? 0.02;
  const lx = b.x + b.w - len * s - 12;
  const ly = b.y + b.h - 8;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(lx, ly - 5);
  g.lineTo(lx, ly);
  g.lineTo(lx + len * s, ly);
  g.lineTo(lx + len * s, ly - 5);
  g.stroke();
  label(v, `${v.fmt.num(len, 2)} µm`, lx + len * s, ly - 13, { size: 11.5, weight: 650, align: 'right', halo: true });
  g.restore();
}

export function drawStructure(v: PanelView, r: Rect, sel: Part, zoom: number, setZoom: (z: number) => void): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  let bact: Rect;
  let vir: Rect;
  let sc: Rect;
  if (f.narrow) {
    const h1 = Math.round(H * 0.34);
    const h2 = Math.round(H * 0.3);
    bact = { x, y, w: W, h: h1 };
    vir = { x, y: y + h1 + f.gap, w: W, h: h2 };
    sc = { x, y: vir.y + h2 + f.gap, w: W, h: H - h1 - h2 - 2 * f.gap };
  } else {
    const h1 = Math.round(H * 0.65);
    const w1 = Math.round((W - f.gap) * 0.57);
    bact = { x, y, w: w1, h: h1 };
    vir = { x: x + w1 + f.gap, y, w: W - w1 - f.gap, h: h1 };
    sc = { x, y: y + h1 + f.gap, w: W, h: H - h1 - f.gap };
  }
  inside(v, bact, () => bacteriumCard(v, bact, sel));
  inside(v, vir, () => virusCard(v, vir, sel));
  card(v, sc);
  const title = T(v, 'Größen im gleichen Maßstab – ziehen zum Vergrößern', 'Sizes to scale – drag to zoom in');
  label(v, measure(v, title, 13, 650) > sc.w - 24 ? T(v, 'Im gleichen Maßstab (ziehen)', 'To scale (drag)') : title, sc.x + 12, sc.y + 14, { size: 13, weight: 650 });
  const photos = f.narrow ? { x: sc.x + 10, y: sc.y + sc.h - 70, w: sc.w - 20, h: 52 } : { x: sc.x + sc.w - 196, y: sc.y + 26, w: 186, h: sc.h - 46 };
  const box: Rect = f.narrow ? { x: sc.x + 8, y: sc.y + 26, w: sc.w - 16, h: sc.h - 26 - 78 } : { x: sc.x + 8, y: sc.y + 26, w: sc.w - 214, h: sc.h - 34 };
  scale(v, box, zoom);
  v.grab('zoom', box, (px) => setZoom(Math.round(Math.min(1, Math.max(0, (px - box.x - 12) / (box.w - 24))) * 100)));
  const pw = (photos.w - 8) / 2;
  const fallback = (round: boolean) => (q: Rect) => {
    for (let i = 0; i < 9; i++) {
      const px = q.x + q.w * (0.2 + 0.3 * (i % 3)) + (Math.floor(i / 3) % 2) * 6;
      const py = q.y + q.h * (0.22 + 0.28 * Math.floor(i / 3));
      if (round) ball(v, px, py, q.h * 0.12, '#8d949f');
      else rod(v, px, py, q.w * 0.26, q.h * 0.15, i * 0.7, '#8d949f');
    }
  };
  thumbPhoto(v, 'rods', { x: photos.x, y: photos.y, w: pw, h: photos.h }, T(v, 'Stäbchen (EM-Bild)', 'rods (EM image)'), fallback(false));
  thumbPhoto(v, 'cocci', { x: photos.x + pw + 8, y: photos.y, w: pw, h: photos.h }, T(v, 'Kugeln (EM-Bild)', 'spheres (EM image)'), fallback(true));
}
