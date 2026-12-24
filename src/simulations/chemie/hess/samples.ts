/**
 * Stoffkarten: Foto der Stoffprobe (falls vorhanden) oder eine gezeichnete
 * Ersatzgrafik in der Stofffarbe – Kristall, Pulver, Klumpen, Metall,
 * Gaskolben, Flüssigkeit, Edelstein, Gasflamme oder Lösung. Darunter Formel
 * und Name. Eine Reihe von Karten zeigt Edukte → Produkte (Stoffebene).
 */
import { drawArrowHead, drawImageFit, measureSubText, roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor, type ChemTheme } from '../../../sim-core/chem';
import { species, speciesText, type SampleKind, type Side } from './model';
import { type Box, type Lang } from './util';

export type Img = HTMLImageElement | null;

/** Etwas dunklere bzw. hellere Variante einer Stofffarbe. */
const shade = (c: string, f: number) => mixColor(c, f < 0 ? '#000000' : '#ffffff', Math.abs(f));

function crystal(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // Drei Würfel (Salzkristalle) in schräger Ansicht
  const s = Math.min(b.w, b.h) * 0.3;
  const cubes: [number, number, number][] = [
    [b.x + b.w * 0.36, b.y + b.h * 0.62, s],
    [b.x + b.w * 0.64, b.y + b.h * 0.66, s * 0.8],
    [b.x + b.w * 0.5, b.y + b.h * 0.38, s * 0.72],
  ];
  for (const [cx, cy, a] of cubes) {
    const d = a * 0.42;
    g.lineWidth = 1.2;
    g.strokeStyle = line;
    // Vorderseite
    g.fillStyle = color;
    g.beginPath();
    g.rect(cx - a / 2, cy - a / 2, a, a);
    g.fill();
    g.stroke();
    // Oberseite
    g.fillStyle = shade(color, 0.35);
    g.beginPath();
    g.moveTo(cx - a / 2, cy - a / 2);
    g.lineTo(cx - a / 2 + d, cy - a / 2 - d);
    g.lineTo(cx + a / 2 + d, cy - a / 2 - d);
    g.lineTo(cx + a / 2, cy - a / 2);
    g.closePath();
    g.fill();
    g.stroke();
    // rechte Seite
    g.fillStyle = shade(color, -0.12);
    g.beginPath();
    g.moveTo(cx + a / 2, cy - a / 2);
    g.lineTo(cx + a / 2 + d, cy - a / 2 - d);
    g.lineTo(cx + a / 2 + d, cy + a / 2 - d);
    g.lineTo(cx + a / 2, cy + a / 2);
    g.closePath();
    g.fill();
    g.stroke();
  }
}

function powder(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // Uhrglas mit einem Häufchen Pulver
  const cx = b.x + b.w / 2;
  const base = b.y + b.h * 0.78;
  const rw = b.w * 0.42;
  g.fillStyle = withAlpha('#cfe0ee', 0.55);
  g.strokeStyle = line;
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(cx, base, rw, rw * 0.18, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(cx - rw * 0.75, base);
  g.bezierCurveTo(cx - rw * 0.45, base - b.h * 0.42, cx + rw * 0.45, base - b.h * 0.42, cx + rw * 0.75, base);
  g.closePath();
  g.fill();
  g.stroke();
  // Körnchen
  g.fillStyle = shade(color, -0.25);
  for (let i = 0; i < 14; i++) {
    const a = (i * 2.399) % 1;
    const r = ((i * 0.618) % 1) * 0.8;
    const px = cx + (a - 0.5) * rw * 1.1 * (1 - r * 0.5);
    const py = base - 4 - r * b.h * 0.26;
    g.beginPath();
    g.arc(px, py, 1.3, 0, Math.PI * 2);
    g.fill();
  }
}

function lump(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // unregelmäßiger Brocken (Kalkstein, Graphit, Branntkalk)
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h * 0.56;
  const r = Math.max(0, Math.min(b.w, b.h) * 0.36);
  const pts = [1, 0.82, 0.95, 0.78, 1.02, 0.86, 0.92, 0.8, 0.98];
  g.fillStyle = color;
  g.strokeStyle = line;
  g.lineWidth = 1.3;
  g.beginPath();
  pts.forEach((k, i) => {
    const a = (i / pts.length) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * r * k * 1.15;
    const py = cy + Math.sin(a) * r * k * 0.85;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  });
  g.closePath();
  g.fill();
  g.stroke();
  // Glanzfläche oben links
  g.fillStyle = withAlpha('#ffffff', 0.35);
  g.beginPath();
  g.moveTo(cx - r * 0.7, cy - r * 0.35);
  g.lineTo(cx - r * 0.15, cy - r * 0.72);
  g.lineTo(cx + r * 0.1, cy - r * 0.3);
  g.lineTo(cx - r * 0.45, cy - r * 0.05);
  g.closePath();
  g.fill();
}

function metal(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // Metallstück (Stab) mit Glanzstreifen
  const w = b.w * 0.7;
  const h = b.h * 0.26;
  const x = b.x + (b.w - w) / 2;
  const y = b.y + b.h * 0.5 - h / 2;
  const grad = g.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, shade(color, 0.45));
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, shade(color, -0.3));
  g.fillStyle = grad;
  g.strokeStyle = line;
  g.lineWidth = 1.2;
  roundRect(g, x, y, w, h, 4);
  g.fill();
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', 0.7);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x + w * 0.12, y + h * 0.28);
  g.lineTo(x + w * 0.7, y + h * 0.28);
  g.stroke();
}

function gas(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // Rundkolben mit Stopfen, Gas als getönte Füllung
  const cx = b.x + b.w / 2;
  const r = Math.max(0, Math.min(b.w, b.h) * 0.3);
  const cy = b.y + b.h * 0.6;
  const neckW = r * 0.42;
  const top = cy - r - r * 0.7;
  g.fillStyle = withAlpha(color, 0.75);
  g.strokeStyle = line;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(cx - neckW / 2, top);
  g.lineTo(cx - neckW / 2, cy - r * 0.92);
  g.arc(cx, cy, r, -Math.PI / 2 - 0.42, Math.PI * 1.5 + 0.42, true);
  g.lineTo(cx + neckW / 2, top);
  g.closePath();
  g.fill();
  g.stroke();
  // Stopfen
  g.fillStyle = '#b07a4a';
  roundRect(g, cx - neckW * 0.62, top - r * 0.3, neckW * 1.24, r * 0.34, 2);
  g.fill();
  // Glanz
  g.strokeStyle = withAlpha('#ffffff', 0.6);
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, r * 0.72, Math.PI * 1.1, Math.PI * 1.4);
  g.stroke();
}

function liquid(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // Flasche mit Flüssigkeit
  const w = b.w * 0.36;
  const h = b.h * 0.58;
  const x = b.x + (b.w - w) / 2;
  const y = b.y + b.h * 0.3;
  const neck = w * 0.38;
  g.strokeStyle = line;
  g.lineWidth = 1.3;
  g.fillStyle = withAlpha('#e9f1f8', 0.5);
  g.beginPath();
  g.moveTo(x + (w - neck) / 2, b.y + b.h * 0.1);
  g.lineTo(x + (w - neck) / 2, y);
  g.lineTo(x, y + w * 0.3);
  g.lineTo(x, y + h);
  g.lineTo(x + w, y + h);
  g.lineTo(x + w, y + w * 0.3);
  g.lineTo(x + (w + neck) / 2, y);
  g.lineTo(x + (w + neck) / 2, b.y + b.h * 0.1);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = withAlpha(color, 0.9);
  g.fillRect(x + 1.5, y + h * 0.4, w - 3, h * 0.6 - 1.5);
  g.strokeStyle = shade(color, -0.25);
  g.beginPath();
  g.moveTo(x + 1.5, y + h * 0.4);
  g.lineTo(x + w - 1.5, y + h * 0.4);
  g.stroke();
}

function gem(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // Brillant von der Seite
  const cx = b.x + b.w / 2;
  const w = Math.min(b.w, b.h) * 0.64;
  const top = b.y + b.h * 0.3;
  const girdle = top + w * 0.22;
  const tip = b.y + b.h * 0.86;
  g.strokeStyle = line;
  g.lineWidth = 1.2;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(cx - w * 0.28, top);
  g.lineTo(cx + w * 0.28, top);
  g.lineTo(cx + w / 2, girdle);
  g.lineTo(cx, tip);
  g.lineTo(cx - w / 2, girdle);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(cx - w / 2, girdle);
  g.lineTo(cx + w / 2, girdle);
  g.moveTo(cx - w * 0.28, top);
  g.lineTo(cx - w * 0.14, girdle);
  g.lineTo(cx, top);
  g.lineTo(cx + w * 0.14, girdle);
  g.lineTo(cx + w * 0.28, top);
  g.moveTo(cx - w * 0.14, girdle);
  g.lineTo(cx, tip);
  g.lineTo(cx + w * 0.14, girdle);
  g.stroke();
}

function flame(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // Brennerrohr mit blauer Gasflamme
  const cx = b.x + b.w / 2;
  const tubeTop = b.y + b.h * 0.58;
  const tw = b.w * 0.12;
  g.fillStyle = '#9aa1aa';
  g.strokeStyle = line;
  g.lineWidth = 1.2;
  g.fillRect(cx - tw / 2, tubeTop, tw, b.h * 0.3);
  g.strokeRect(cx - tw / 2, tubeTop, tw, b.h * 0.3);
  g.fillRect(cx - tw * 1.6, b.y + b.h * 0.86, tw * 3.2, b.h * 0.06);
  const fh = b.h * 0.44;
  const outer = g.createLinearGradient(cx, tubeTop - fh, cx, tubeTop);
  outer.addColorStop(0, withAlpha(color, 0.15));
  outer.addColorStop(1, withAlpha(color, 0.55));
  g.fillStyle = outer;
  g.beginPath();
  g.moveTo(cx - tw * 0.9, tubeTop);
  g.quadraticCurveTo(cx - tw * 1.3, tubeTop - fh * 0.5, cx, tubeTop - fh);
  g.quadraticCurveTo(cx + tw * 1.3, tubeTop - fh * 0.5, cx + tw * 0.9, tubeTop);
  g.closePath();
  g.fill();
  g.fillStyle = withAlpha(shade(color, -0.1), 0.9);
  g.beginPath();
  g.moveTo(cx - tw * 0.5, tubeTop);
  g.quadraticCurveTo(cx - tw * 0.6, tubeTop - fh * 0.3, cx, tubeTop - fh * 0.5);
  g.quadraticCurveTo(cx + tw * 0.6, tubeTop - fh * 0.3, cx + tw * 0.5, tubeTop);
  g.closePath();
  g.fill();
}

function solution(g: CanvasRenderingContext2D, b: Box, color: string, line: string): void {
  // Becherglas mit Lösung
  const w = b.w * 0.5;
  const h = b.h * 0.56;
  const x = b.x + (b.w - w) / 2;
  const y = b.y + b.h * 0.28;
  g.fillStyle = withAlpha(color, 0.85);
  g.fillRect(x + 1.5, y + h * 0.35, w - 3, h * 0.65 - 1.5);
  g.strokeStyle = line;
  g.lineWidth = 1.3;
  g.beginPath();
  g.moveTo(x - 3, y);
  g.lineTo(x, y + 3);
  g.lineTo(x, y + h);
  g.lineTo(x + w, y + h);
  g.lineTo(x + w, y + 3);
  g.lineTo(x + w + 3, y);
  g.stroke();
}

const DRAW: Record<SampleKind, (g: CanvasRenderingContext2D, b: Box, color: string, line: string) => void> = {
  crystal,
  powder,
  lump,
  metal,
  gas,
  liquid,
  gem,
  flame,
  solution,
};

/** Ersatzgrafik einer Stoffprobe in der Box. */
export function drawSampleFallback(g: CanvasRenderingContext2D, t: ChemTheme, kind: SampleKind, color: string, b: Box): void {
  g.save();
  DRAW[kind](g, b, color, t.dark ? withAlpha('#dfe6ef', 0.8) : withAlpha('#1e3a6e', 0.75));
  g.restore();
}

/**
 * Stoffkarte: Bild oder Ersatzgrafik, darunter Formel (mit Koeffizient) und Name.
 * `graphite`: Kohlenstoff als Graphit bezeichnen (wenn Diamant im Vorgang vorkommt).
 */
export function drawSpeciesCard(g: CanvasRenderingContext2D, t: ChemTheme, b: Box, key: string, coef: string, image: Img, lang: Lang, graphite = false): void {
  const s = species(key);
  g.save();
  roundRect(g, b.x, b.y, b.w, b.h, 10);
  g.fillStyle = t.dark ? '#1a2331' : '#f6f8fc';
  g.fill();
  g.strokeStyle = withAlpha(t.muted, 0.3);
  g.lineWidth = 1;
  g.stroke();
  const textH = Math.min(36, b.h * 0.34);
  const pic: Box = { x: b.x + 6, y: b.y + 5, w: b.w - 12, h: b.h - textH - 8 };
  if (image) drawImageFit(g, image, pic, 'contain');
  else drawSampleFallback(g, t, s.kind, s.color, pic);
  const size = Math.max(9.5, Math.min(12.5, b.w / 8.5));
  const formula = `${coef ? `${coef} ` : ''}${speciesText(key, lang, graphite)}`;
  // lange Formeln (z. B. „C(s, graphite)“) passend verkleinern
  let fSize = size;
  while (fSize > 11 && measureSubText(g, formula, { size: fSize, family: t.font, color: t.text, weight: 700 }) > b.w - 6) fSize -= 0.5;
  subText(g, formula, b.x + b.w / 2, b.y + b.h - textH + size * 0.75, {
    size: fSize,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'center',
    baseline: 'middle',
  });
  const name = key === 'Cdia' ? (lang === 'de' ? 'Diamant' : 'Diamond') : key === 'C' ? (graphite ? (lang === 'de' ? 'Graphit' : 'Graphite') : lang === 'de' ? 'Kohlenstoff' : 'Carbon') : s.name[lang];
  // Namen notfalls verkleinern, damit er in die Karte passt; unter 11 px hebt der Kern die Schrift
  // wieder an – passt er dann nicht, entfällt der Name (die Formel steht ja darüber)
  g.font = `500 ${size - 1.5}px ${t.font}`;
  const nameSize = Math.max(11, (size - 1.5) * Math.min(1, (b.w - 6) / Math.max(1, g.measureText(name).width)));
  g.font = `500 ${nameSize}px ${t.font}`;
  if (g.measureText(name).width <= b.w - 4)
    subText(g, name, b.x + b.w / 2, b.y + b.h - textH + size * 2.05, {
      size: nameSize,
      family: t.font,
      weight: 500,
      color: t.muted,
      align: 'center',
      baseline: 'middle',
    });
  g.restore();
}

/**
 * Reihe von Stoffkarten „Edukte → Produkte“. Passen nicht alle Karten,
 * werden zuerst die mit Foto gezeigt, der Rest als „+ …“.
 */
export function drawSpeciesStrip(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  b: Box,
  left: Side,
  right: Side,
  getImage: (key: string) => Img,
  lang: Lang,
  coefText: (n: number) => string,
  graphite = false,
): void {
  const arrowW = 34;
  const gap = 6;
  // Karten so schmal wie nötig, damit alle Stoffe zu sehen sind (sonst fehlte z. B. das Wasser)
  const all = left.length + right.length;
  const fitW = (b.w - arrowW - gap * all) / all;
  const cardW = Math.max(56, Math.min(112, b.h * 0.8, fitW));
  const maxCards = Math.max(2, Math.floor((b.w - arrowW + gap) / (cardW + gap)));
  const pick = (side: Side, n: number) => {
    const withImg = side.filter(([k]) => species(k).image && getImage(species(k).image!));
    const rest = side.filter((e) => !withImg.includes(e));
    return [...withImg, ...rest].slice(0, Math.max(1, n));
  };
  const nl = Math.min(left.length, Math.max(1, Math.round((maxCards * left.length) / (left.length + right.length))));
  const nr = Math.min(right.length, Math.max(1, maxCards - nl));
  const L = pick(left, nl);
  const R = pick(right, nr);
  const total = (L.length + R.length) * (cardW + gap) - gap + arrowW + gap;
  let x = b.x + Math.max(0, (b.w - total) / 2);
  const h = b.h;
  const card = ([k, n]: readonly [string, number]) => {
    const s = species(k);
    drawSpeciesCard(g, t, { x, y: b.y, w: cardW, h }, k, coefText(n), s.image ? getImage(s.image) : null, lang, graphite);
    x += cardW + gap;
  };
  L.forEach(card);
  const ay = b.y + h * 0.42;
  g.strokeStyle = t.muted;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x + 4, ay);
  g.lineTo(x + arrowW - 6, ay);
  g.stroke();
  drawArrowHead(g, x + arrowW - 2, ay, 0, 8, t.muted);
  x += arrowW + gap;
  R.forEach(card);
  // nicht alle Stoffe passen: deutlich machen, dass noch etwas fehlt
  if (L.length + R.length < all) {
    g.font = `700 13px ${t.font}`;
    g.fillStyle = t.muted;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('+ …', Math.min(x, b.x + b.w - 24), ay);
  }
}
