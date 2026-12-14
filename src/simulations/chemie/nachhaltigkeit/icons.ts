/**
 * Bilder der Gegenstände (Flasche, Dose, Düngersack, PET-Ballen, Alu-Schrott):
 * zuerst das Foto aus `images`, sonst eine gezeichnete Ersatzgrafik.
 * Farben nur aus dem Theme.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, wrap, type View } from './common';

export type ItemKey = 'pet' | 'dose' | 'duenger' | 'ballen' | 'schrott';

/** Bild einpassen (Seitenverhältnis bleibt); false, wenn es (noch) fehlt */
function photo(v: View, key: ItemKey, box: Rect): boolean {
  const img = v.image(key);
  if (!img || !(img.width > 0)) return false;
  const s = Math.min(box.w / img.width, box.h / img.height);
  const w = img.width * s;
  const h = img.height * s;
  v.g.drawImage(img, box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h);
  return true;
}

/** Foto oder Ersatzgrafik in das Rechteck */
export function drawItem(v: View, key: ItemKey, box: Rect, tint: string): void {
  if (photo(v, key, box)) return;
  const g = v.g;
  const ink = v.th.text;
  g.save();
  g.lineWidth = 1.6;
  g.lineJoin = 'round';
  g.strokeStyle = withAlpha(ink, 0.7);
  g.fillStyle = withAlpha(tint, v.th.dark ? 0.4 : 0.28);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const u = Math.min(box.w, box.h);
  if (key === 'pet') {
    // Flasche: Körper, Schulter, Hals, Deckel
    const bw = u * 0.42;
    const bh = u * 0.62;
    const top = cy - u * 0.46;
    g.beginPath();
    g.moveTo(cx - bw * 0.2, top + u * 0.12);
    g.lineTo(cx - bw * 0.2, top + u * 0.2);
    g.quadraticCurveTo(cx - bw / 2, top + u * 0.3, cx - bw / 2, top + u * 0.4);
    g.lineTo(cx - bw / 2, top + u * 0.12 + bh);
    g.quadraticCurveTo(cx - bw / 2, top + u * 0.18 + bh, cx - bw / 2 + 6, top + u * 0.18 + bh);
    g.lineTo(cx + bw / 2 - 6, top + u * 0.18 + bh);
    g.quadraticCurveTo(cx + bw / 2, top + u * 0.18 + bh, cx + bw / 2, top + u * 0.12 + bh);
    g.lineTo(cx + bw / 2, top + u * 0.4);
    g.quadraticCurveTo(cx + bw / 2, top + u * 0.3, cx + bw * 0.2, top + u * 0.2);
    g.lineTo(cx + bw * 0.2, top + u * 0.12);
    g.closePath();
    g.fill();
    g.stroke();
    roundRect(g, cx - bw * 0.24, top, bw * 0.48, u * 0.12, 3);
    g.fillStyle = withAlpha(v.th.series[0]!, 0.75);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(cx - bw / 2 + 3, top + u * 0.5);
    g.lineTo(cx + bw / 2 - 3, top + u * 0.5);
    g.moveTo(cx - bw / 2 + 3, top + u * 0.62);
    g.lineTo(cx + bw / 2 - 3, top + u * 0.62);
    g.stroke();
  } else if (key === 'dose') {
    // Dose: Zylinder mit Deckelellipse
    const bw = u * 0.4;
    const bh = u * 0.66;
    const x = cx - bw / 2;
    const y = cy - bh / 2;
    const ry = bw * 0.14;
    g.beginPath();
    g.moveTo(x, y + ry);
    g.lineTo(x, y + bh - ry);
    g.ellipse(cx, y + bh - ry, bw / 2, ry, 0, Math.PI, 0, true);
    g.lineTo(x + bw, y + ry);
    g.ellipse(cx, y + ry, bw / 2, ry, 0, 0, Math.PI, true);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(cx, y + ry, bw / 2, ry, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(ink, 0.12);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(cx, y + ry, bw * 0.16, ry * 0.45, 0, 0, Math.PI * 2);
    g.stroke();
  } else if (key === 'duenger') {
    // Sack: bauchige Form, oben zugebunden
    const bw = u * 0.56;
    const bh = u * 0.64;
    const x = cx - bw / 2;
    const y = cy - bh / 2 + u * 0.04;
    g.beginPath();
    g.moveTo(cx - bw * 0.2, y);
    g.quadraticCurveTo(x - bw * 0.04, y + bh * 0.08, x, y + bh * 0.4);
    g.quadraticCurveTo(x - bw * 0.04, y + bh * 0.9, x + bw * 0.12, y + bh);
    g.lineTo(x + bw * 0.88, y + bh);
    g.quadraticCurveTo(x + bw * 1.04, y + bh * 0.9, x + bw, y + bh * 0.4);
    g.quadraticCurveTo(x + bw * 1.04, y + bh * 0.08, cx + bw * 0.2, y);
    g.closePath();
    g.fill();
    g.stroke();
    // Zipfel und Bindung
    g.beginPath();
    g.moveTo(cx - bw * 0.2, y);
    g.lineTo(cx - bw * 0.14, y - u * 0.08);
    g.lineTo(cx + bw * 0.14, y - u * 0.08);
    g.lineTo(cx + bw * 0.2, y);
    g.stroke();
    // Etikett-Feld (ohne Text)
    roundRect(g, cx - bw * 0.3, y + bh * 0.35, bw * 0.6, bh * 0.3, 3);
    g.fillStyle = withAlpha(v.th.series[2]!, 0.55);
    g.fill();
    g.stroke();
  } else if (key === 'ballen') {
    // gepresster Ballen mit Spannbändern
    const bw = u * 0.78;
    const bh = u * 0.5;
    const x = cx - bw / 2;
    const y = cy - bh / 2;
    roundRect(g, x, y, bw, bh, 5);
    g.fill();
    g.stroke();
    g.strokeStyle = withAlpha(ink, 0.35);
    for (let i = 1; i <= 5; i++) {
      g.beginPath();
      g.moveTo(x + 4, y + (bh * i) / 6);
      g.lineTo(x + bw - 4, y + (bh * i) / 6);
      g.stroke();
    }
    g.strokeStyle = withAlpha(ink, 0.8);
    g.lineWidth = 2.4;
    for (const f of [0.28, 0.72]) {
      g.beginPath();
      g.moveTo(x + bw * f, y);
      g.lineTo(x + bw * f, y + bh);
      g.stroke();
    }
  } else {
    // Schrott: drei flachgedrückte Dosen übereinander
    const bw = u * 0.62;
    const bh = u * 0.16;
    const rows: [number, number, number][] = [
      [-0.04, 0.2, -0.04],
      [0.03, 0.02, 0.05],
      [-0.02, -0.16, -0.03],
    ];
    for (const [dx, dy, rot] of rows) {
      g.save();
      g.translate(cx + dx * u, cy + dy * u);
      g.rotate(rot);
      roundRect(g, -bw / 2, -bh / 2, bw, bh, 5);
      g.fillStyle = withAlpha(tint, v.th.dark ? 0.5 : 0.35);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(-bw * 0.3, -bh * 0.1);
      g.lineTo(bw * 0.3, -bh * 0.1);
      g.strokeStyle = withAlpha(ink, 0.35);
      g.stroke();
      g.restore();
    }
  }
  g.restore();
}

/** Auswahlkachel mit Bild links und Text rechts (höchstens drei Zeilen) */
export function itemTile(v: View, r: Rect, text: string, id: string, selected: boolean, accent: string, item: ItemKey | null, vertical = false): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = selected ? withAlpha(accent, v.th.dark ? 0.26 : 0.12) : v.th.bg;
  g.fill();
  g.strokeStyle = selected ? accent : withAlpha(v.th.text, 0.18);
  g.lineWidth = selected ? 2.4 : 1;
  g.stroke();
  g.restore();
  if (vertical) {
    // schmal: Bild oben, Text darunter (bis zu zwei Zeilen)
    const room = r.w - 8;
    let size = 13;
    while (size > 12 && measure(v, text, size, 650) > room) size -= 0.5;
    const lines = measure(v, text, size, 650) > room ? wrap(v, text, room, size, 650).slice(0, 2) : [text];
    const is = Math.max(16, r.h - 14 - lines.length * 14);
    if (item) drawItem(v, item, { x: r.x + (r.w - is) / 2, y: r.y + 4, w: is, h: is }, accent);
    lines.forEach((ln, i) => label(v, ln, r.x + r.w / 2, r.y + r.h - 9 - (lines.length - 1 - i) * 14, { size, align: 'center', weight: selected ? 700 : 600 }));
    v.hit(id, r, text);
    return;
  }
  let tx = r.x + 10;
  if (item) {
    const s = r.h - 12;
    drawItem(v, item, { x: r.x + 6, y: r.y + 6, w: s, h: s }, accent);
    tx = r.x + 6 + s + 6;
  }
  const room = r.x + r.w - 8 - tx;
  let size = 14;
  while (size > 12 && measure(v, text, size, 650) > room) size -= 0.5;
  const lines = measure(v, text, size, 650) > room ? wrap(v, text, room, size, 650).slice(0, 3) : [text];
  const lh = size * 1.2;
  lines.forEach((ln, i) => label(v, ln, tx, r.y + r.h / 2 + (i - (lines.length - 1) / 2) * lh, { size, weight: selected ? 700 : 600 }));
  v.hit(id, r, text);
}
