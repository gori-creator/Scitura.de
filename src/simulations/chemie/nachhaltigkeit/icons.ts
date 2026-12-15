/**
 * Bilder der Gegenstände (Flasche, Dose, Düngersack, PET-Ballen, Alu-Schrott,
 * Rohöl, Bauxit, Erdgas, Windrad):
 * zuerst das Foto aus `images`, sonst eine gezeichnete Ersatzgrafik.
 * Farben nur aus dem Theme.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { label, measure, wrap, type View } from './common';

export type ItemKey = 'pet' | 'dose' | 'duenger' | 'ballen' | 'schrott' | 'rohoel' | 'bauxit' | 'erdgas' | 'windrad';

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
    // Sack: Kissenform mit zugenähter Oberkante, spitzen Ecken, Falten und leerem Etikett
    const bw = u * 0.6;
    const bh = u * 0.74;
    const x = cx - bw / 2;
    const y = cy - bh / 2;
    const ear = bw * 0.1;
    g.beginPath();
    g.moveTo(x - ear * 0.3, y);
    g.lineTo(x + bw + ear * 0.3, y);
    g.quadraticCurveTo(x + bw * 1.06, y + bh * 0.5, x + bw * 1.0, y + bh * 0.94);
    g.quadraticCurveTo(x + bw * 0.98, y + bh, x + bw * 0.9, y + bh);
    g.lineTo(x + bw * 0.1, y + bh);
    g.quadraticCurveTo(x + bw * 0.02, y + bh, x, y + bh * 0.94);
    g.quadraticCurveTo(x - bw * 0.06, y + bh * 0.5, x - ear * 0.3, y);
    g.closePath();
    g.fill();
    g.stroke();
    // zugenähte Oberkante: Doppelnaht mit Stichen
    const seam = bh * 0.1;
    g.beginPath();
    g.moveTo(x, y + seam);
    g.lineTo(x + bw, y + seam);
    g.stroke();
    g.save();
    g.setLineDash([3, 3]);
    g.strokeStyle = withAlpha(ink, 0.55);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(x + 2, y + seam * 0.5);
    g.lineTo(x + bw - 2, y + seam * 0.5);
    g.stroke();
    g.restore();
    // Falten
    g.strokeStyle = withAlpha(ink, 0.3);
    g.lineWidth = 1.2;
    for (const f of [0.12, 0.88]) {
      g.beginPath();
      g.moveTo(x + bw * f, y + seam + 3);
      g.quadraticCurveTo(x + bw * (f < 0.5 ? 0.08 : 0.92), y + bh * 0.5, x + bw * f, y + bh - 4);
      g.stroke();
    }
    // Etikett mit zwei Textbalken (ohne Schrift)
    roundRect(g, cx - bw * 0.32, y + bh * 0.3, bw * 0.64, bh * 0.4, 3);
    g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.6 : 0.5);
    g.fill();
    g.strokeStyle = withAlpha(ink, 0.7);
    g.lineWidth = 1.4;
    g.stroke();
    g.fillStyle = withAlpha(ink, 0.55);
    roundRect(g, cx - bw * 0.22, y + bh * 0.4, bw * 0.44, bh * 0.06, 1.5);
    g.fill();
    roundRect(g, cx - bw * 0.22, y + bh * 0.52, bw * 0.3, bh * 0.05, 1.5);
    g.fill();
  } else if (key === 'rohoel') {
    // Rohöl: dunkler Tropfen auf einer Lache
    const r = u * 0.26;
    g.beginPath();
    g.ellipse(cx, cy + u * 0.3, u * 0.34, u * 0.08, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(ink, v.th.dark ? 0.35 : 0.55);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(cx, cy - u * 0.4);
    g.bezierCurveTo(cx + r * 0.3, cy - u * 0.15, cx + r, cy, cx + r, cy + u * 0.1);
    g.arc(cx, cy + u * 0.1, r, 0, Math.PI, false);
    g.bezierCurveTo(cx - r, cy, cx - r * 0.3, cy - u * 0.15, cx, cy - u * 0.4);
    g.closePath();
    g.fillStyle = withAlpha(ink, v.th.dark ? 0.55 : 0.75);
    g.fill();
    g.stroke();
  } else if (key === 'bauxit') {
    // Bauxit: rotbraune Gesteinsbrocken
    const lumps: [number, number, number][] = [[-0.2, 0.12, 0.2], [0.18, 0.14, 0.22], [0, -0.12, 0.2]];
    for (const [dx, dy, q] of lumps) {
      const lx = cx + dx * u;
      const ly = cy + dy * u;
      const r = u * q;
      g.beginPath();
      g.moveTo(lx - r, ly + r * 0.3);
      g.lineTo(lx - r * 0.6, ly - r * 0.8);
      g.lineTo(lx + r * 0.3, ly - r);
      g.lineTo(lx + r, ly - r * 0.1);
      g.lineTo(lx + r * 0.7, ly + r * 0.8);
      g.lineTo(lx - r * 0.4, ly + r);
      g.closePath();
      g.fillStyle = mixColor(v.th.series[3]!, v.th.bg, v.th.dark ? 0.4 : 0.25);
      g.fill();
      g.stroke();
    }
  } else if (key === 'erdgas') {
    // Erdgas: Brennerdüse mit Flamme
    roundRect(g, cx - u * 0.2, cy + u * 0.22, u * 0.4, u * 0.14, 3);
    g.fillStyle = withAlpha(ink, 0.3);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(cx, cy - u * 0.38);
    g.bezierCurveTo(cx + u * 0.08, cy - u * 0.2, cx + u * 0.22, cy - u * 0.05, cx + u * 0.16, cy + u * 0.12);
    g.quadraticCurveTo(cx + u * 0.12, cy + u * 0.22, cx, cy + u * 0.22);
    g.quadraticCurveTo(cx - u * 0.12, cy + u * 0.22, cx - u * 0.16, cy + u * 0.12);
    g.bezierCurveTo(cx - u * 0.22, cy - u * 0.05, cx - u * 0.06, cy - u * 0.2, cx, cy - u * 0.38);
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.6 : 0.45);
    g.fill();
    g.stroke();
    g.beginPath();
    g.ellipse(cx, cy + u * 0.08, u * 0.06, u * 0.11, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.bg, 0.7);
    g.fill();
  } else if (key === 'windrad') {
    // Windrad: Mast mit drei Flügeln
    const hubY = cy - u * 0.12;
    g.beginPath();
    g.moveTo(cx - u * 0.03, cy + u * 0.4);
    g.lineTo(cx - u * 0.015, hubY);
    g.lineTo(cx + u * 0.015, hubY);
    g.lineTo(cx + u * 0.03, cy + u * 0.4);
    g.closePath();
    g.fillStyle = withAlpha(ink, 0.25);
    g.fill();
    g.stroke();
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3 + 0.25;
      g.save();
      g.translate(cx, hubY);
      g.rotate(a);
      g.beginPath();
      g.moveTo(0, -u * 0.02);
      g.lineTo(u * 0.3, -u * 0.012);
      g.lineTo(u * 0.3, u * 0.012);
      g.lineTo(0, u * 0.02);
      g.closePath();
      g.fillStyle = v.th.dark ? withAlpha(ink, 0.8) : v.th.bg;
      g.fill();
      g.stroke();
      g.restore();
    }
    g.beginPath();
    g.arc(cx, hubY, u * 0.035, 0, Math.PI * 2);
    g.fillStyle = withAlpha(ink, 0.6);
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
