/** Plastische Türen, Bühne und Preise (Fotos mit gezeichnetem Ersatz). */
import { drawImageFit, roundRect, softShadow, type Rect } from '../../../sim-core';
import { fontOf, label, type View } from './ui';

export type Prize = 'car' | 'goat';

/** Ziege oder Auto, unten bündig in das Rechteck eingepasst. */
export function drawPrize(v: View, kind: Prize, box: Rect): void {
  const g = v.g;
  const img = v.image(kind);
  if (img) {
    drawImageFit(g, img, box, 'contain');
    return;
  }
  const cx = box.x + box.w / 2;
  const base = box.y + box.h * 0.82;
  const s = Math.min(box.w / 100, box.h / 90);
  g.save();
  g.translate(cx, base);
  g.scale(s, s);
  if (kind === 'car') {
    g.fillStyle = v.th.series[1]!;
    g.beginPath();
    g.moveTo(-46, -8);
    g.lineTo(-44, -22);
    g.lineTo(-24, -26);
    g.lineTo(-12, -42);
    g.lineTo(18, -42);
    g.lineTo(32, -26);
    g.lineTo(46, -22);
    g.lineTo(48, -8);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath();
    g.moveTo(-8, -38);
    g.lineTo(14, -38);
    g.lineTo(24, -27);
    g.lineTo(-18, -27);
    g.closePath();
    g.fill();
    g.fillStyle = '#20252c';
    for (const x of [-28, 28]) {
      g.beginPath();
      g.arc(x, -6, 10, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    g.fillStyle = '#f1efe9';
    g.strokeStyle = '#6b6258';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, -30, 30, 16, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    for (const x of [-20, -8, 10, 22]) {
      g.beginPath();
      g.moveTo(x, -18);
      g.lineTo(x, 0);
      g.stroke();
    }
    g.beginPath();
    g.ellipse(32, -48, 11, 9, -0.5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(30, -56);
    g.quadraticCurveTo(26, -70, 18, -72);
    g.moveTo(36, -56);
    g.quadraticCurveTo(36, -70, 28, -74);
    g.stroke();
  }
  g.restore();
}

/** Bühnenfoto bzw. Verlauf mit Lichtkegeln auf die angegebenen Stellen, Boden und Vorhang. */
export function drawStage(v: View, w: number, h: number, floor: number, spots: readonly number[]): void {
  const g = v.g;
  const bg = v.image('stage');
  g.save();
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  if (bg) drawImageFit(g, bg, { x: 0, y: 0, w, h }, 'cover');
  else {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#2a1b3d');
    grad.addColorStop(0.7, '#41275e');
    grad.addColorStop(1, '#1d1429');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  }
  g.fillStyle = v.th.dark ? 'rgba(8,4,16,0.5)' : 'rgba(12,6,24,0.28)';
  g.fillRect(0, 0, w, h);
  // glänzender Bühnenboden
  const fl = g.createLinearGradient(0, floor, 0, h);
  fl.addColorStop(0, 'rgba(90,50,110,0.85)');
  fl.addColorStop(1, 'rgba(18,8,28,0.92)');
  g.fillStyle = fl;
  g.fillRect(0, floor, w, h - floor);
  g.fillStyle = 'rgba(255,220,150,0.55)';
  g.fillRect(0, floor, w, 2);
  // Scheinwerfer
  g.globalCompositeOperation = 'lighter';
  const half = Math.min(110, (w / Math.max(3, spots.length)) * 0.55);
  for (const x of spots) {
    const cone = g.createLinearGradient(0, 0, 0, floor);
    cone.addColorStop(0, 'rgba(255,236,190,0.2)');
    cone.addColorStop(1, 'rgba(255,236,190,0.05)');
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(x - 8, 0);
    g.lineTo(x + 8, 0);
    g.lineTo(x + half, floor + 8);
    g.lineTo(x - half, floor + 8);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,230,170,0.16)';
    g.beginPath();
    g.ellipse(x, floor + 10, half, 9, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  curtain(v, w, h, floor);
  g.restore();
}

/** Roter Samtvorhang: zu den Seiten gerafft, oben ein Bogenbehang. */
function curtain(v: View, w: number, h: number, floor: number): void {
  const g = v.g;
  const side = Math.min(46, w * 0.055);
  const velvet = (x0: number, x1: number) => {
    const grad = g.createLinearGradient(x0, 0, x1, 0);
    for (let i = 0; i <= 8; i++) grad.addColorStop(i / 8, i % 2 ? '#a11d33' : '#57091a');
    return grad;
  };
  for (const dir of [1, -1]) {
    const x = dir === 1 ? 0 : w;
    g.fillStyle = velvet(x, x + dir * side * 1.5);
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + dir * side * 1.6, 0);
    g.quadraticCurveTo(x + dir * side * 1.2, floor * 0.45, x + dir * side * 0.45, floor * 0.62);
    g.quadraticCurveTo(x + dir * side * 1.1, floor * 0.8, x + dir * side * 1.2, floor + 6);
    g.lineTo(x, floor + 6);
    g.closePath();
    g.fill();
    // Raffband
    g.fillStyle = '#e6b94a';
    g.fillRect(dir === 1 ? 0 : w - side * 0.55, floor * 0.6, side * 0.55, 6);
  }
  const drop = Math.min(20, h * 0.04);
  const n = Math.max(4, Math.round(w / 90));
  g.fillStyle = velvet(0, w);
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(w, 0);
  g.lineTo(w, drop);
  for (let i = n; i > 0; i--) g.quadraticCurveTo(((i - 0.5) * w) / n, drop * 2.1, ((i - 1) * w) / n, drop);
  g.closePath();
  g.fill();
  g.strokeStyle = '#e6b94a';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(w, drop);
  for (let i = n; i > 0; i--) g.quadraticCurveTo(((i - 0.5) * w) / n, drop * 2.1, ((i - 1) * w) / n, drop);
  g.stroke();
}

export interface DoorOpts {
  /** 0 = zu, 1 = offen */
  open: number;
  prize: Prize;
  number: number;
  /** Farbe des Markierungsrahmens */
  frame?: string | null;
  dashed?: boolean;
  lift?: number;
  /** kleine Türen: ohne Lämpchen und Beschriftung im Innern */
  small?: boolean;
}

/** Tür mit Rahmen, Innenraum und Türblatt, das sich um die linke Kante nach vorn dreht. */
export function drawDoor(v: View, rect: Rect, o: DoorOpts): void {
  const g = v.g;
  const { x, w, h } = rect;
  const y = rect.y - (o.lift ?? 0);
  const small = o.small ?? w < 34;
  const fr = small ? Math.max(1.5, w * 0.08) : Math.max(5, w * 0.09);
  g.save();
  if (!small) softShadow(g, true, 18, 8);
  const wood = g.createLinearGradient(x - fr, 0, x + w + fr, 0);
  wood.addColorStop(0, '#f6d27a');
  wood.addColorStop(0.18, '#b8862f');
  wood.addColorStop(0.82, '#8a611c');
  wood.addColorStop(1, '#e3b85a');
  roundRect(g, x - fr, y - fr, w + 2 * fr, h + fr, small ? 2 : 8);
  g.fillStyle = wood;
  g.fill();
  g.restore();
  const inside = g.createLinearGradient(0, y, 0, y + h);
  inside.addColorStop(0, '#1b1a26');
  inside.addColorStop(1, '#3a3044');
  g.fillStyle = inside;
  g.fillRect(x, y, w, h);
  const open = Math.max(0, Math.min(1, o.open));
  if (open > 0.02) {
    // Licht im Raum dahinter
    const glow = g.createRadialGradient(x + w / 2, y + h * 0.55, 2, x + w / 2, y + h * 0.55, h * 0.62);
    const warm = o.prize === 'car' ? '255,214,110' : '255,240,215';
    glow.addColorStop(0, `rgba(${warm},${0.8 * open})`);
    glow.addColorStop(1, `rgba(${warm},0)`);
    g.fillStyle = glow;
    g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(x, y + h * 0.86, w, h * 0.14);
    drawPrize(v, o.prize, { x: x + w * 0.04, y: y + h * 0.34, w: w * 0.92, h: h * 0.6 });
    if (!small && w >= 44) label(v, v.say(o.prize === 'car' ? 'Auto' : 'Ziege', o.prize === 'car' ? 'Car' : 'Goat'), x + w / 2, y + h * 0.22, w - 4, { size: Math.min(18, w * 0.15), weight: 700, color: '#ffffff', align: 'center' });
  }
  if (!small && open > 0.02) {
    // Lichtschein auf dem Boden
    g.fillStyle = `rgba(255,224,150,${0.2 * open})`;
    g.beginPath();
    g.moveTo(x, y + h);
    g.lineTo(x + w, y + h);
    g.lineTo(x + w * 1.12, y + h + 9);
    g.lineTo(x - w * 0.12, y + h + 9);
    g.fill();
  }
  leaf(v, { x, y, w, h }, open, o.number, small);
  if (o.frame) {
    const pad = fr + (small ? 1 : 3);
    g.save();
    g.strokeStyle = o.frame;
    g.lineWidth = small ? 2 : 4.5;
    if (o.dashed) g.setLineDash(small ? [3, 2] : [11, 7]);
    roundRect(g, x - pad, y - pad, w + 2 * pad, h + pad + 2, small ? 3 : 11);
    g.stroke();
    g.restore();
  }
}

/** Türblatt: in Streifen gezeichnet, damit die freie Kante perspektivisch größer wird. */
function leaf(v: View, r: Rect, open: number, number: number, small: boolean): void {
  const g = v.g;
  const { x, y, w, h } = r;
  const angle = open * 1.42; // gut 80°
  const width = w * Math.cos(angle);
  const grow = h * 0.075 * Math.sin(angle);
  const img = v.image('door');
  const strips = open > 0 && !small ? 14 : 1;
  const top = (u: number) => y - grow * u * 0.6;
  const bottom = (u: number) => y + h + grow * u;
  g.save();
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + width, top(1));
  g.lineTo(x + width, bottom(1));
  g.lineTo(x, y + h);
  g.closePath();
  g.save();
  g.clip();
  for (let i = 0; i < strips; i++) {
    const u = (i + 0.5) / strips;
    const sx = x + (width * i) / strips;
    const sw = width / strips + 0.6;
    if (img) g.drawImage(img, (img.width * i) / strips, 0, img.width / strips, img.height, sx, top(u), sw, bottom(u) - top(u));
    else {
      g.fillStyle = '#a53826';
      g.fillRect(sx, top(u), sw, bottom(u) - top(u));
    }
  }
  if (!img && !small) {
    g.strokeStyle = 'rgba(255,255,255,0.25)';
    g.lineWidth = 2;
    g.strokeRect(x + width * 0.14, y + h * 0.08, width * 0.72, h * 0.36);
    g.strokeRect(x + width * 0.14, y + h * 0.52, width * 0.72, h * 0.4);
    g.fillStyle = '#f2c94c';
    g.beginPath();
    g.arc(x + width * 0.84, y + h * 0.52, Math.max(3, w * 0.04), 0, Math.PI * 2);
    g.fill();
  }
  if (open > 0) {
    g.fillStyle = `rgba(0,0,0,${0.38 * open})`;
    g.fillRect(x, top(1) - 2, width + 1, bottom(1) - top(1) + 4);
  }
  g.restore();
  g.restore();
  // Kante des Türblatts (Dicke)
  if (open > 0.05) {
    g.fillStyle = '#e08a6a';
    g.fillRect(x + width - 1, top(1), Math.max(1.5, w * 0.05 * Math.sin(angle)), bottom(1) - top(1));
  }
  if (open < 0.45) {
    const cx = x + width / 2;
    const cy = y + h * (small ? 0.5 : 0.2);
    const rad = small ? Math.min(w * 0.42, 9) : Math.max(11, w * 0.15);
    g.save();
    g.beginPath();
    g.arc(cx, cy, rad, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,250,232,0.94)';
    if (!small) g.fill();
    g.font = fontOf(v, small ? Math.max(8, w * 0.42) : Math.max(12, w * 0.17), 800);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = small ? '#ffffff' : '#2b2b2b';
    if (!small || w >= 20) g.fillText(String(number), cx, cy + 0.5);
    g.restore();
  }
}
