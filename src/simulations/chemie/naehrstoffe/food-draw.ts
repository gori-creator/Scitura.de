/**
 * Lebensmittel zeichnen: Foto aus `images`, sonst eine einfache gezeichnete
 * Ersatzgrafik je Form (Knolle, Brotscheibe, Apfel …), dazu die Kachelleiste
 * zum Antippen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, loc, measure, type View } from './common';
import { FOOD, mix, type FoodId } from './model';

/** Linienfarbe der Ersatzgrafik: dunklere Stofffarbe */
function edge(c: string): string {
  return mix(c, '#2a1d12', 0.45);
}

function fillStroke(g: CanvasRenderingContext2D, fill: string, stroke = edge(fill), lw = 1.4): void {
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = stroke;
  g.lineWidth = lw;
  g.stroke();
}

/**
 * Lebensmittel mit Mittelpunkt (cx, cy) in einem Quadrat der Seitenlänge s.
 * `cut`: aufgeschnitten (Schnittfläche sichtbar), für den Iodtropfen.
 */
export function drawFood(v: View, id: FoodId, cx: number, cy: number, s: number, o: { cut?: boolean; photo?: boolean } = {}): void {
  if (!(s > 6)) return;
  const f = FOOD[id];
  const img = o.photo === false ? null : v.image(f.image);
  const g = v.g;
  if (img && img.width > 0) {
    const k = Math.min(s / img.width, s / img.height);
    g.drawImage(img, cx - (img.width * k) / 2, cy - (img.height * k) / 2, img.width * k, img.height * k);
    return;
  }
  const u = s / 100;
  g.save();
  g.translate(cx, cy);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  switch (f.shape) {
    case 'knolle': {
      g.beginPath();
      g.ellipse(0, 4 * u, 42 * u, 30 * u, -0.15, 0, Math.PI * 2);
      fillStroke(g, f.color2);
      if (o.cut) {
        g.beginPath();
        g.ellipse(2 * u, 2 * u, 34 * u, 23 * u, -0.15, 0, Math.PI * 2);
        fillStroke(g, mix(f.color, '#fff6d8', 0.35), withAlpha(f.color2, 0.8), 1);
      } else {
        g.fillStyle = edge(f.color2);
        for (const [x, y] of [
          [-18, -6],
          [10, 14],
          [22, -4],
          [-6, 18],
        ]) {
          g.beginPath();
          g.arc(x! * u, y! * u, 2.2 * u, 0, Math.PI * 2);
          g.fill();
        }
      }
      break;
    }
    case 'scheibe': {
      g.beginPath();
      g.moveTo(-38 * u, 40 * u);
      g.lineTo(-38 * u, -8 * u);
      g.bezierCurveTo(-46 * u, -44 * u, 46 * u, -44 * u, 38 * u, -8 * u);
      g.lineTo(38 * u, 40 * u);
      g.closePath();
      fillStroke(g, f.color2);
      g.beginPath();
      g.moveTo(-31 * u, 34 * u);
      g.lineTo(-31 * u, -8 * u);
      g.bezierCurveTo(-37 * u, -36 * u, 37 * u, -36 * u, 31 * u, -8 * u);
      g.lineTo(31 * u, 34 * u);
      g.closePath();
      g.fillStyle = f.color;
      g.fill();
      g.fillStyle = withAlpha(f.color2, 0.35);
      for (let i = 0; i < 12; i++) {
        g.beginPath();
        g.arc(((i * 37) % 50) * u - 25 * u, ((i * 23) % 56) * u - 22 * u, 1.6 * u, 0, Math.PI * 2);
        g.fill();
      }
      break;
    }
    case 'nudel': {
      for (const [x, y, a] of [
        [-16, -10, -0.5],
        [14, -14, 0.4],
        [0, 12, 0.1],
        [-22, 18, 0.8],
        [24, 14, -0.7],
      ]) {
        g.save();
        g.translate(x! * u, y! * u);
        g.rotate(a!);
        g.beginPath();
        g.moveTo(-18 * u, -6 * u);
        g.lineTo(14 * u, -8 * u);
        g.lineTo(18 * u, 6 * u);
        g.lineTo(-14 * u, 8 * u);
        g.closePath();
        fillStroke(g, f.color, f.color2);
        g.strokeStyle = withAlpha(f.color2, 0.7);
        g.lineWidth = 1;
        for (let k = -10; k <= 10; k += 5) {
          g.beginPath();
          g.moveTo(k * u - 2 * u, -7 * u);
          g.lineTo(k * u + 2 * u, 7 * u);
          g.stroke();
        }
        g.restore();
      }
      break;
    }
    case 'flocken': {
      g.beginPath();
      g.ellipse(0, 22 * u, 44 * u, 14 * u, 0, 0, Math.PI * 2);
      fillStroke(g, mix(f.color2, '#ffffff', 0.5));
      for (let i = 0; i < 16; i++) {
        const x = (((i * 41) % 70) - 35) * u;
        const y = (((i * 29) % 34) - 14) * u;
        g.beginPath();
        g.ellipse(x, y, 9 * u, 6 * u, i * 0.7, 0, Math.PI * 2);
        fillStroke(g, i % 3 ? f.color : mix(f.color, f.color2, 0.4), f.color2, 1);
      }
      break;
    }
    case 'apfel': {
      if (o.cut) {
        g.beginPath();
        g.ellipse(0, 4 * u, 40 * u, 36 * u, 0, 0, Math.PI * 2);
        fillStroke(g, f.color);
        g.beginPath();
        g.ellipse(0, 4 * u, 34 * u, 30 * u, 0, 0, Math.PI * 2);
        g.fillStyle = '#f6efc9';
        g.fill();
        g.fillStyle = '#5a3a1c';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          g.beginPath();
          g.ellipse(Math.cos(a) * 9 * u, 4 * u + Math.sin(a) * 9 * u, 2.4 * u, 4 * u, a, 0, Math.PI * 2);
          g.fill();
        }
      } else {
        g.beginPath();
        g.moveTo(0, -24 * u);
        g.bezierCurveTo(26 * u, -44 * u, 50 * u, -10 * u, 34 * u, 22 * u);
        g.bezierCurveTo(24 * u, 44 * u, 8 * u, 40 * u, 0, 36 * u);
        g.bezierCurveTo(-8 * u, 40 * u, -24 * u, 44 * u, -34 * u, 22 * u);
        g.bezierCurveTo(-50 * u, -10 * u, -26 * u, -44 * u, 0, -24 * u);
        fillStroke(g, f.color);
        g.fillStyle = withAlpha('#ffffff', 0.35);
        g.beginPath();
        g.ellipse(-18 * u, -8 * u, 6 * u, 12 * u, 0.4, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#6b4a24';
        g.lineWidth = 3 * u;
        g.beginPath();
        g.moveTo(0, -22 * u);
        g.lineTo(3 * u, -38 * u);
        g.stroke();
        g.beginPath();
        g.ellipse(14 * u, -36 * u, 12 * u, 5 * u, -0.5, 0, Math.PI * 2);
        fillStroke(g, f.color2);
      }
      break;
    }
    case 'banane': {
      g.beginPath();
      g.moveTo(-44 * u, -10 * u);
      g.quadraticCurveTo(-10 * u, 46 * u, 42 * u, -16 * u);
      g.quadraticCurveTo(40 * u, -6 * u, 34 * u, 0);
      g.quadraticCurveTo(-6 * u, 30 * u, -38 * u, -14 * u);
      g.closePath();
      fillStroke(g, f.color, mix(f.color, '#5a4512', 0.5));
      g.strokeStyle = f.color2;
      g.lineWidth = 4 * u;
      g.beginPath();
      g.moveTo(42 * u, -16 * u);
      g.lineTo(46 * u, -22 * u);
      g.stroke();
      g.beginPath();
      g.moveTo(-44 * u, -10 * u);
      g.lineTo(-40 * u, -13 * u);
      g.stroke();
      break;
    }
    case 'taefelchen': {
      for (const [x, y] of [
        [-22, -14],
        [8, -14],
        [-22, 14],
        [8, 14],
        [-7, 0],
      ]) {
        roundRect(g, x! * u - 2 * u, y! * u - 12 * u, 28 * u, 24 * u, 4 * u);
        fillStroke(g, f.color, f.color2);
        g.strokeStyle = withAlpha(f.color2, 0.8);
        g.beginPath();
        g.moveTo(x! * u + 12 * u, y! * u - 9 * u);
        g.lineTo(x! * u + 12 * u, y! * u + 9 * u);
        g.stroke();
      }
      break;
    }
    case 'zucker': {
      g.beginPath();
      g.moveTo(-44 * u, 32 * u);
      g.quadraticCurveTo(-20 * u, -30 * u, 0, -30 * u);
      g.quadraticCurveTo(20 * u, -30 * u, 44 * u, 32 * u);
      g.closePath();
      fillStroke(g, f.color, f.color2);
      g.fillStyle = withAlpha(f.color2, 0.9);
      for (let i = 0; i < 26; i++) {
        const x = (((i * 37) % 70) - 35) * u * (0.4 + ((i * 13) % 10) / 16);
        const y = (((i * 17) % 50) - 16) * u;
        if (Math.abs(x) < 40 * u - (32 * u - y) * 0) g.fillRect(x, y, 2.4 * u, 2.4 * u);
      }
      break;
    }
    case 'glas': {
      roundRect(g, -30 * u, -24 * u, 60 * u, 64 * u, 10 * u);
      fillStroke(g, f.color, f.color2);
      g.fillStyle = withAlpha('#ffffff', 0.3);
      roundRect(g, -24 * u, -16 * u, 8 * u, 46 * u, 4 * u);
      g.fill();
      roundRect(g, -34 * u, -40 * u, 68 * u, 16 * u, 4 * u);
      fillStroke(g, '#c9a24a', '#7a5a1e');
      break;
    }
    case 'baer': {
      const bear = (x: number, y: number, col: string) => {
        g.save();
        g.translate(x * u, y * u);
        g.beginPath();
        g.ellipse(0, 6 * u, 12 * u, 15 * u, 0, 0, Math.PI * 2);
        g.ellipse(0, -14 * u, 10 * u, 9 * u, 0, 0, Math.PI * 2);
        g.fillStyle = withAlpha(col, 0.85);
        g.fill();
        for (const [ex, ey] of [
          [-8, -21],
          [8, -21],
          [-13, 0],
          [13, 0],
          [-8, 19],
          [8, 19],
        ]) {
          g.beginPath();
          g.arc(ex! * u, ey! * u, 4.6 * u, 0, Math.PI * 2);
          g.fill();
        }
        g.strokeStyle = edge(col);
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(0, 6 * u, 12 * u, 15 * u, 0, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      };
      bear(-22, 4, f.color);
      bear(4, -4, f.color2);
      bear(28, 8, '#4caf50');
      break;
    }
    case 'becher': {
      // Glas mit Flüssigkeit
      g.beginPath();
      g.moveTo(-28 * u, -38 * u);
      g.lineTo(-22 * u, 40 * u);
      g.lineTo(22 * u, 40 * u);
      g.lineTo(28 * u, -38 * u);
      g.closePath();
      g.fillStyle = withAlpha(v.th.dark ? '#c6d6e6' : '#e8f0f7', 0.35);
      g.fill();
      g.beginPath();
      g.moveTo(-26.2 * u, -14 * u);
      g.lineTo(-21.5 * u, 38 * u);
      g.lineTo(21.5 * u, 38 * u);
      g.lineTo(26.2 * u, -14 * u);
      g.closePath();
      g.fillStyle = id === 'wasser' ? withAlpha(f.color, 0.75) : f.color;
      g.fill();
      g.beginPath();
      g.moveTo(-28 * u, -38 * u);
      g.lineTo(-22 * u, 40 * u);
      g.lineTo(22 * u, 40 * u);
      g.lineTo(28 * u, -38 * u);
      g.strokeStyle = withAlpha(v.th.text, 0.55);
      g.lineWidth = 1.6;
      g.stroke();
      g.fillStyle = withAlpha('#ffffff', 0.35);
      g.fillRect(-20 * u, -10 * u, 5 * u, 40 * u);
      break;
    }
    case 'block': {
      g.beginPath();
      g.moveTo(-40 * u, 0);
      g.lineTo(-14 * u, -22 * u);
      g.lineTo(42 * u, -22 * u);
      g.lineTo(42 * u, 8 * u);
      g.lineTo(16 * u, 30 * u);
      g.lineTo(-40 * u, 30 * u);
      g.closePath();
      fillStroke(g, f.color2);
      g.beginPath();
      g.moveTo(-40 * u, 0);
      g.lineTo(-14 * u, -22 * u);
      g.lineTo(42 * u, -22 * u);
      g.lineTo(16 * u, 0);
      g.closePath();
      fillStroke(g, f.color, edge(f.color2), 1);
      g.beginPath();
      g.moveTo(16 * u, 0);
      g.lineTo(16 * u, 30 * u);
      g.stroke();
      break;
    }
    case 'flasche': {
      g.beginPath();
      g.moveTo(-8 * u, -46 * u);
      g.lineTo(8 * u, -46 * u);
      g.lineTo(8 * u, -28 * u);
      g.quadraticCurveTo(22 * u, -20 * u, 22 * u, -4 * u);
      g.lineTo(22 * u, 42 * u);
      g.lineTo(-22 * u, 42 * u);
      g.lineTo(-22 * u, -4 * u);
      g.quadraticCurveTo(-22 * u, -20 * u, -8 * u, -28 * u);
      g.closePath();
      g.fillStyle = withAlpha(v.th.dark ? '#c6d6e6' : '#e8f0f7', 0.3);
      g.fill();
      g.save();
      g.clip();
      g.fillStyle = withAlpha(f.color, 0.9);
      g.fillRect(-24 * u, -10 * u, 48 * u, 54 * u);
      g.restore();
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      g.lineWidth = 1.6;
      g.stroke();
      roundRect(g, -10 * u, -54 * u, 20 * u, 10 * u, 2 * u);
      fillStroke(g, f.color2);
      g.fillStyle = withAlpha('#ffffff', 0.35);
      g.fillRect(-15 * u, -2 * u, 5 * u, 38 * u);
      break;
    }
    case 'nuss': {
      const nut = (x: number, y: number, r: number) => {
        g.beginPath();
        g.ellipse(x * u, y * u, r * u, r * 0.88 * u, 0.3, 0, Math.PI * 2);
        fillStroke(g, f.color, f.color2);
        g.strokeStyle = withAlpha(f.color2, 0.8);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(x * u - r * 0.9 * u, y * u);
        g.bezierCurveTo(x * u - r * 0.3 * u, y * u - r * 0.5 * u, x * u + r * 0.3 * u, y * u + r * 0.5 * u, x * u + r * 0.9 * u, y * u);
        g.stroke();
        for (let k = -1; k <= 1; k += 2) {
          g.beginPath();
          g.arc(x * u + k * r * 0.35 * u, y * u + k * 0.2 * r * u, r * 0.3 * u, 0, Math.PI * 2);
          g.stroke();
        }
      };
      nut(-20, 10, 20);
      nut(18, 14, 18);
      nut(0, -18, 19);
      break;
    }
    case 'chips': {
      for (const [x, y, a] of [
        [-16, 6, 0.3],
        [14, -6, -0.4],
        [4, 18, 0.9],
      ]) {
        g.save();
        g.translate(x! * u, y! * u);
        g.rotate(a!);
        g.beginPath();
        g.moveTo(-26 * u, 0);
        g.bezierCurveTo(-24 * u, -20 * u, 22 * u, -22 * u, 26 * u, -2 * u);
        g.bezierCurveTo(24 * u, 18 * u, -20 * u, 22 * u, -26 * u, 0);
        fillStroke(g, f.color, f.color2);
        g.fillStyle = withAlpha(f.color2, 0.6);
        for (let k = 0; k < 4; k++) {
          g.beginPath();
          g.arc((k * 11 - 16) * u, ((k * 7) % 10 - 4) * u, 1.6 * u, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }
      break;
    }
    case 'keil': {
      g.beginPath();
      g.moveTo(-42 * u, 26 * u);
      g.lineTo(42 * u, 26 * u);
      g.lineTo(42 * u, -2 * u);
      g.lineTo(-42 * u, 6 * u);
      g.closePath();
      fillStroke(g, f.color2);
      g.beginPath();
      g.moveTo(-42 * u, 6 * u);
      g.lineTo(42 * u, -2 * u);
      g.lineTo(24 * u, -30 * u);
      g.closePath();
      fillStroke(g, f.color, edge(f.color2), 1);
      g.fillStyle = withAlpha(f.color2, 0.85);
      for (const [x, y, r] of [
        [-20, 16, 5],
        [8, 12, 4],
        [28, 16, 3],
        [14, -12, 4],
      ]) {
        g.beginPath();
        g.arc(x! * u, y! * u, r! * u, 0, Math.PI * 2);
        g.fill();
      }
      break;
    }
    case 'tafel': {
      roundRect(g, -40 * u, -28 * u, 80 * u, 56 * u, 4 * u);
      fillStroke(g, f.color, f.color2);
      g.strokeStyle = withAlpha(f.color2, 0.95);
      g.lineWidth = 1.6;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo(-40 * u + i * 20 * u, -26 * u);
        g.lineTo(-40 * u + i * 20 * u, 26 * u);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(-38 * u, 0);
      g.lineTo(38 * u, 0);
      g.stroke();
      g.fillStyle = withAlpha('#ffffff', 0.12);
      g.fillRect(-36 * u, -24 * u, 14 * u, 20 * u);
      break;
    }
    case 'gurke': {
      if (o.cut) {
        g.beginPath();
        g.arc(0, 0, 38 * u, 0, Math.PI * 2);
        fillStroke(g, f.color);
        g.beginPath();
        g.arc(0, 0, 33 * u, 0, Math.PI * 2);
        g.fillStyle = f.color2;
        g.fill();
        g.fillStyle = '#f1f5df';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          g.beginPath();
          g.ellipse(Math.cos(a) * 12 * u, Math.sin(a) * 12 * u, 3 * u, 5 * u, a, 0, Math.PI * 2);
          g.fill();
        }
      } else {
        roundRect(g, -46 * u, -15 * u, 92 * u, 30 * u, 15 * u);
        fillStroke(g, f.color);
        g.fillStyle = withAlpha('#ffffff', 0.25);
        for (let i = 0; i < 8; i++) {
          g.beginPath();
          g.arc((-36 + i * 10) * u, (i % 2 ? -5 : 5) * u, 1.8 * u, 0, Math.PI * 2);
          g.fill();
        }
      }
      break;
    }
  }
  g.restore();
}

/**
 * Kachelleiste: Lebensmittel zum Antippen (eine oder zwei Reihen).
 * `selected`: hervorgehoben; `marks`: kleine zweite Markierung (z. B. „B“).
 */
export function drawTiles(v: View, r: Rect, ids: readonly FoodId[], selected: readonly string[], o: { rows?: number; prefix?: string; marks?: Record<string, string> } = {}): void {
  const g = v.g;
  const rows = o.rows ?? 1;
  const perRow = Math.ceil(ids.length / rows);
  const gap = 6;
  const tw = (r.w - (perRow - 1) * gap) / perRow;
  const th = (r.h - (rows - 1) * gap) / rows;
  ids.forEach((id, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const t: Rect = { x: r.x + col * (tw + gap), y: r.y + row * (th + gap), w: tw, h: th };
    const sel = selected.includes(id);
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = sel ? withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = sel ? v.th.series[0]! : withAlpha(v.th.text, 0.16);
    g.lineWidth = sel ? 2.4 : 1;
    g.stroke();
    g.restore();
    const name = loc(v, FOOD[id].short);
    let size = 12.5;
    while (size > 11 && measure(v, name, size, 600) > t.w - 6) size -= 0.5;
    const showName = measure(v, name, size, 600) <= t.w - 4;
    const labelH = showName ? 16 : 0;
    const icon = Math.min(t.w - 10, t.h - labelH - 8);
    drawFood(v, id, t.x + t.w / 2, t.y + 4 + icon / 2, icon);
    if (showName) label(v, name, t.x + t.w / 2, t.y + t.h - 10, { size, align: 'center', weight: sel ? 700 : 500 });
    const mark = o.marks?.[id];
    if (mark) {
      g.save();
      g.beginPath();
      g.arc(t.x + t.w - 11, t.y + 11, 9, 0, Math.PI * 2);
      g.fillStyle = v.th.series[mark === 'B' ? 3 : 0]!;
      g.fill();
      g.restore();
      label(v, mark, t.x + t.w - 11, t.y + 11.5, { size: 11, align: 'center', weight: 700, color: '#ffffff' });
    }
    v.hit(`${o.prefix ?? 'food'}:${id}`, t, loc(v, FOOD[id].name));
  });
}
