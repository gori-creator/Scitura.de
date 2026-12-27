/** „Papier falten“: gefaltetes Blatt neben einer logarithmischen Höhenskala. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { LANDMARKS, layers, lengthParts, thicknessMm, type LandmarkId } from './model';
import { box3d, card, label, measure, para, photo, tone, type View } from './ui';

export const landmarkName = (v: Pick<View, 'say'>, id: LandmarkId): string =>
  ({
    blatt: v.say('1 Blatt', '1 sheet'),
    heft: v.say('Heft', 'booklet'),
    tisch: v.say('Tisch', 'table'),
    haus: v.say('Haus', 'house'),
    berg: v.say('Zugspitze', 'Zugspitze'),
    iss: v.say('Raumstation', 'space station'),
    mond: v.say('Mond', 'Moon'),
  })[id];

export function lengthText(v: Pick<View, 'fmt'>, mm: number): string {
  const [x, unit, d] = lengthParts(mm);
  return `${v.fmt.num(x, d)} ${unit}`;
}

/** Größtes Vergleichsding, das die Dicke schon erreicht oder überschritten hat. */
export function passed(n: number): LandmarkId | null {
  const t = thicknessMm(n);
  let best: LandmarkId | null = null;
  for (const m of LANDMARKS) if (t >= m.mm * 0.999) best = m.id;
  return best;
}

function paper(v: View, r: Rect, n: number, flap: number): void {
  const g = v.g;
  const th = v.th;
  const paperColor = th.dark ? tone(th.series[0]!, 0.55) : tone(th.series[0]!, 0.9);
  const edge = th.series[0]!;
  // Breite halbiert sich sinngemäß, Höhe wächst (nicht maßstäblich)
  const w = Math.max(44, r.w * 0.74 * Math.pow(0.9, Math.min(n, 14)));
  const h = Math.max(3, Math.min(r.h * 0.72, 3 + n * 3 + Math.pow(1.5, Math.min(n, 14)) * 0.6));
  const x = r.x + (r.w - w) / 2;
  const depth = Math.max(14, Math.min(44, w * 0.24));
  const base = r.y + r.h - 8;
  // Tischplatte
  box3d(v, r.x + 4, base, r.w - depth - 8, 7, depth, tone(th.series[3]!, -0.3));
  const y = base - h - 2;
  box3d(v, x, y, w, h, depth, paperColor);
  // Lagen als Linien an der Vorderseite
  const lines = Math.min(layers(n), Math.floor(h / 3));
  g.strokeStyle = withAlpha(edge, 0.45);
  g.lineWidth = 1;
  for (let i = 1; i < lines; i++) {
    const yy = Math.round(y + (i * h) / lines) + 0.5;
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + w, yy);
    g.stroke();
  }
  g.strokeStyle = withAlpha(edge, 0.8);
  g.strokeRect(x, y, w, h);
  if (flap > 0 && flap < 1) {
    // rechte Hälfte klappt nach links
    const angle = flap * Math.PI;
    const half = w / 2;
    const ex = x + half + Math.cos(angle) * half;
    const lift = Math.sin(angle) * Math.min(half * 0.7, r.h * 0.35);
    g.beginPath();
    g.moveTo(x + half, y);
    g.lineTo(ex, y - lift);
    g.lineTo(ex + depth, y - lift - depth * 0.6);
    g.lineTo(x + half + depth, y - depth * 0.6);
    g.closePath();
    g.fillStyle = tone(paperColor, -0.08);
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = 1.5;
    g.stroke();
  }
}

/** Kleine gezeichnete Ersatzbilder, auch für Blatt, Tisch und Raumstation. */
function icon(v: View, id: LandmarkId, x: number, y: number, s: number): void {
  const g = v.g;
  const th = v.th;
  const key = id === 'heft' ? 'book' : id === 'haus' ? 'house' : id === 'berg' ? 'mountain' : id === 'mond' ? 'moon' : null;
  if (key && photo(v, key, { x, y: y - s / 2, w: s, h: s })) return;
  g.save();
  g.translate(x, y);
  g.fillStyle = th.series[0]!;
  g.strokeStyle = th.text;
  g.lineWidth = 1.5;
  if (id === 'blatt') {
    g.fillStyle = th.bg;
    g.fillRect(s * 0.15, -s * 0.12, s * 0.7, s * 0.24);
    g.strokeRect(s * 0.15, -s * 0.12, s * 0.7, s * 0.24);
  } else if (id === 'tisch') {
    g.fillStyle = tone(th.series[3]!, -0.2);
    g.fillRect(0, -s * 0.2, s, s * 0.14);
    g.fillRect(s * 0.1, -s * 0.06, s * 0.1, s * 0.4);
    g.fillRect(s * 0.8, -s * 0.06, s * 0.1, s * 0.4);
  } else if (id === 'iss') {
    g.fillStyle = th.muted;
    g.fillRect(s * 0.42, -s * 0.14, s * 0.16, s * 0.28);
    g.fillStyle = th.series[0]!;
    g.fillRect(0, -s * 0.22, s * 0.36, s * 0.44);
    g.fillRect(s * 0.64, -s * 0.22, s * 0.36, s * 0.44);
  } else {
    g.beginPath();
    if (id === 'berg') {
      g.moveTo(0, s * 0.35);
      g.lineTo(s * 0.5, -s * 0.4);
      g.lineTo(s, s * 0.35);
    } else if (id === 'haus') {
      g.moveTo(s * 0.1, s * 0.35);
      g.lineTo(s * 0.1, -s * 0.05);
      g.lineTo(s * 0.5, -s * 0.4);
      g.lineTo(s * 0.9, -s * 0.05);
      g.lineTo(s * 0.9, s * 0.35);
    } else if (id === 'heft') {
      g.rect(s * 0.2, -s * 0.3, s * 0.6, s * 0.6);
    } else {
      g.arc(s * 0.5, 0, s * 0.4, 0, Math.PI * 2);
      g.fillStyle = th.muted;
    }
    g.closePath();
    g.fill();
  }
  g.restore();
}

const LOG_MIN = -1.3;
const LOG_MAX = 11.9;

function ladder(v: View, r: Rect, n: number): void {
  const th = v.th;
  const g = v.g;
  const axisX = r.x + 12;
  const top = r.y + 26;
  const bottom = r.y + r.h - 8;
  const yOf = (mm: number) => bottom - ((Math.log10(mm) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * (bottom - top);
  label(v, v.say('Höhenvergleich (gerundet)', 'Heights compared (rounded)'), r.x, r.y + 12, r.w, { size: 12.5, weight: 700, color: th.muted });
  g.strokeStyle = th.axis;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(axisX, bottom);
  g.lineTo(axisX, top);
  g.stroke();
  g.fillStyle = th.axis;
  g.beginPath();
  g.moveTo(axisX, top - 8);
  g.lineTo(axisX - 5, top + 2);
  g.lineTo(axisX + 5, top + 2);
  g.fill();
  const mm = thicknessMm(n);
  const y = yOf(mm);
  if (!v.veiled) {
    g.strokeStyle = th.series[1]!;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(axisX - 2, y);
    g.lineTo(r.x + r.w, y);
    g.stroke();
    g.fillStyle = th.series[1]!;
    g.beginPath();
    g.arc(axisX, y, 5, 0, Math.PI * 2);
    g.fill();
  }
  const s = Math.max(18, Math.min(30, (bottom - top) / 11));
  // Namen mit Mindestabstand (von unten nach oben), die Striche bleiben an ihrer Höhe
  let lowest = bottom + 26;
  for (const m of LANDMARKS) {
    const ly = yOf(m.mm);
    const ty = Math.min(ly, lowest - 30);
    lowest = ty;
    g.strokeStyle = th.axis;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(axisX - 4, ly);
    g.lineTo(axisX + 6, ly);
    g.lineTo(axisX + 14, ty);
    g.stroke();
    icon(v, m.id, axisX + 14, ty, s);
    const tx = axisX + 20 + s;
    // Hintergrund, damit die Marke der Dicke die Namen nicht durchstreicht
    g.fillStyle = v.th.dark ? 'rgb(20,27,38)' : v.th.bg;
    g.fillRect(tx - 2, ty - 13, Math.max(measure(v, landmarkName(v, m.id), 12.5, 700), measure(v, lengthText(v, m.mm), 11.5)) + 4, 27);
    label(v, landmarkName(v, m.id), tx, ty - 1, r.x + r.w - tx, { size: 12.5, weight: 700 });
    label(v, lengthText(v, m.mm), tx, ty + 12, r.x + r.w - tx, { size: 11.5, color: th.muted });
  }
  if (v.veiled) return;
  // Schild rechts neben der Linie
  const text = lengthText(v, mm);
  g.font = `700 13px ${th.font}`;
  const w = g.measureText(text).width + 14;
  const above = y - 24 > top;
  const by = above ? y - 22 : y + 4;
  g.fillStyle = th.series[1]!;
  roundRect(g, r.x + r.w - w, by, w, 19, 6);
  g.fill();
  label(v, text, r.x + r.w - w / 2, by + 14, w, { size: 13, weight: 700, color: th.bg, align: 'center' });
}

export function drawFold(v: View, r: Rect, s: { n: number; flap: number }): void {
  const th = v.th;
  const inner = card(v, r, v.say('Papier falten', 'Folding paper'), th.series[0]);
  const narrow = v.compact;
  const textH = narrow ? 78 : 84;
  const left: Rect = narrow
    ? { x: inner.x, y: inner.y + textH, w: inner.w, h: inner.h * 0.3 }
    : { x: inner.x, y: inner.y + textH, w: inner.w * 0.5 - 8, h: inner.h - textH - 40 };
  const right: Rect = narrow
    ? { x: inner.x, y: left.y + left.h + 8, w: inner.w, h: inner.y + inner.h - left.y - left.h - 44 }
    : { x: inner.x + inner.w * 0.52, y: inner.y + 2, w: inner.w * 0.48, h: inner.h - 2 };
  const tw = narrow ? inner.w : inner.w * 0.5 - 8;
  label(v, v.say(`${s.n}-mal gefaltet`, `folded ${s.n} times`), inner.x, inner.y + 20, tw, { size: 19, weight: 700, color: th.series[0]! });
  const count = layers(s.n);
  label(v, v.say(`Lagen: ${v.veiled ? '?' : `2^${s.n} = ${v.fmt.num(count, 0)}`}`, `Layers: ${v.veiled ? '?' : `2^${s.n} = ${v.fmt.num(count, 0)}`}`).replace(`2^${s.n}`, `2${superscript(s.n)}`), inner.x, inner.y + 42, tw, { size: 14 });
  const thick = v.veiled ? '?' : lengthText(v, thicknessMm(s.n));
  label(v, v.say(`Dicke: 0,1 mm · 2${superscript(s.n)} = ${thick}`, `Thickness: 0.1 mm × 2${superscript(s.n)} = ${thick}`), inner.x, inner.y + 62, tw, { size: 14, weight: 700 });
  paper(v, left, s.n, s.flap);
  ladder(v, right, s.n);
  const note = v.say('Stapel nicht maßstäblich. In Wirklichkeit gelingen meist nur etwa 7 Faltungen.', 'Stack not to scale. In reality you can usually fold only about 7 times.');
  para(v, note, inner.x, inner.y + inner.h - 32, narrow ? inner.w : inner.w * 0.5 - 8, { size: 12, color: th.muted });
}

export const superscript = (n: number): string => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
