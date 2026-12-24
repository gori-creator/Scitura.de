/** Ansicht „Nachmessen“: Verhältnisse an Gegenständen und Bauwerken, Mythen prüfen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, measure, chip, dot, footer, frame, line, panel, paragraph, polygon, text, titleRow, veilCard, type Base, type Message, type Txt, type View, L } from './common';
import { deviation, INV, MEASURES, NAUTILUS_PER_TURN, PHI, range, SPIRAL_PER_TURN, type Measured, type MeasureId, type Pt } from './model';
import { drawPicture, drawTiles, type ImageKey } from './tiles';

export type ObjectId = MeasureId | 'nautilus' | 'eigen' | 'wahl';

export interface MeasureState {
  object: ObjectId;
  /** eigene Messung in cm */
  l1: number;
  l2: number;
  /** Messfehler in Prozent der Länge */
  error: number;
  /** Auswahl beim Schönheitsversuch, 0 = keine */
  pick: number;
}

interface Info {
  title: Txt;
  image: ImageKey;
  long: Txt;
  short: Txt;
  note: Txt;
  tiles: [ImageKey, ImageKey];
}

export const OBJECTS: Record<MeasureId, Info> = {
  karte: { title: L('Bankkarte (Scheckkartenformat)', 'Bank card (ID-1 format)'), image: 'chipkarte', long: L('Breite', 'width'), short: L('Höhe', 'height'), note: L('Genormt. Nahe an φ, aber nicht gleich.', 'Standardised. Close to φ, but not equal.'), tiles: ['lineal', 'bleistift'] },
  a4: { title: L('DIN-A4-Blatt', 'A4 sheet'), image: 'a4', long: L('lange Seite', 'long side'), short: L('kurze Seite', 'short side'), note: L('Genormt mit √2: Halbieren gibt wieder dasselbe Format.', 'Standardised with √2: halving gives the same shape.'), tiles: ['karopapier', 'bleistift'] },
  breitbild: { title: L('Breitbild-Fernseher 16 : 9', 'Widescreen television 16 : 9'), image: 'fernseher', long: L('Breite', 'width'), short: L('Höhe', 'height'), note: L('16 : 9 ist deutlich breiter als φ.', '16 : 9 is clearly wider than φ.'), tiles: ['handy', 'kamera'] },
  monitor: { title: L('Computerbildschirm 16 : 10', 'Computer screen 16 : 10'), image: 'monitor', long: L('Breite', 'width'), short: L('Höhe', 'height'), note: L('16 : 10 liegt nahe bei φ, ist aber eine eigene Festlegung.', '16 : 10 is close to φ, but it is its own standard.'), tiles: ['handy', 'kamera'] },
  foto: { title: L('Foto 3 : 2', 'Photo 3 : 2'), image: 'kamera', long: L('Breite', 'width'), short: L('Höhe', 'height'), note: L('3 : 2 kommt vom Kleinbildfilm, nicht von φ.', '3 : 2 comes from 35 mm film, not from φ.'), tiles: ['rahmen', 'buch'] },
  grundriss: { title: L('Parthenon: Stufenbau von oben', 'Parthenon: floor plan'), image: 'tempel', long: L('Länge', 'length'), short: L('Breite', 'width'), note: L('Literaturwerte (Entwurf). Länge : Breite ist rund 9 : 4 und nicht φ.', 'Literature values (draft). Length : width is about 9 : 4, not φ.'), tiles: ['zirkel', 'lineal'] },
  front: { title: L('Parthenon: Front bis zum Gesims', 'Parthenon: front up to the cornice'), image: 'tempel', long: L('Breite', 'width'), short: L('Höhe', 'height'), note: L('Literaturwerte (Entwurf). Ohne Giebel wieder rund 9 : 4.', 'Literature values (draft). Without the pediment again about 9 : 4.'), tiles: ['lineal', 'bleistift'] },
  giebel: { title: L('Parthenon: Front mit Giebel', 'Parthenon: front with pediment'), image: 'tempel', long: L('Breite', 'width'), short: L('Höhe (ungefähr)', 'height (approx.)'), note: L('Entwurf: Die Höhe mit Giebel ist nur geschätzt. Der Wert hängt davon ab, wo man misst.', 'Draft: the height with pediment is an estimate. The value depends on where you measure.'), tiles: ['lineal', 'bleistift'] },
  pyramide: { title: L('Cheops-Pyramide: Seitenhöhe', 'Great Pyramid: slant height'), image: 'pyramide', long: L('Seitenhöhe', 'slant height'), short: L('halbe Grundkante', 'half the base'), note: L('Entwurf: passt fast zu φ. Die Neigung folgt aber aus dem ägyptischen Maß für Steigungen; Absicht ist nicht belegt.', 'Draft: nearly matches φ. The slope follows from the Egyptian measure of inclination; intention is not proven.'), tiles: ['lineal', 'zirkel'] },
};

/** Längen und Verhältnis zum gewählten Gegenstand. */
export function measured(s: MeasureState): Measured | null {
  if (s.object === 'eigen') return { long: Math.max(s.l1, s.l2), short: Math.min(s.l1, s.l2), unit: 'cm', d: 1 };
  if (s.object === 'nautilus' || s.object === 'wahl') return null;
  return MEASURES[s.object];
}

/** Rechtecke zum Schönheitsversuch (Verhältnis Breite : Höhe), gemischt. */
export const CHOICE_RATIOS: readonly number[] = [1.25, 2, PHI, 1, 1.5];
export const PHI_CHOICE = CHOICE_RATIOS.indexOf(PHI) + 1;

export function measureMessage(b: Base, s: MeasureState): Message {
  if (b.veiled) return { text: b.say('Miss nach und rechne selbst: Verhältnis = lange Länge : kurze Länge.', 'Measure and calculate yourself: ratio = long length : short length.'), tone: 'info' };
  if (s.object === 'wahl') {
    if (!s.pick) return { text: b.say('Tippe das Rechteck an, das dir am besten gefällt.', 'Tap the rectangle you like best.'), tone: 'info' };
    const own = CHOICE_RATIOS[s.pick - 1]!;
    return { text: b.say(`Deine Wahl hat ${b.fmt.fixed(own, 3)} : 1. Ob das goldene Rechteck wirklich am schönsten ist, ist umstritten: Versuche dazu ergeben kein einheitliches Bild.`, `Your choice is ${b.fmt.fixed(own, 3)} : 1. Whether the golden rectangle really is the most beautiful is disputed: experiments do not agree.`), tone: 'info' };
  }
  if (s.object === 'nautilus') return { text: b.say('Der Nautilus hat eine logarithmische Spirale, aber in der Regel keine goldene: Er wächst je Umdrehung viel langsamer.', 'The nautilus has a logarithmic spiral, but usually not a golden one: it grows much more slowly per turn.'), tone: 'no' };
  const m = measured(s)!;
  const dev = deviation(m.long / m.short);
  const near = Math.abs(dev) < 0.5;
  if (s.object === 'eigen') {
    if (near) return { text: b.say('Sehr nah an φ. Trotzdem heißt nah nicht: mit Absicht gebaut.', 'Very close to φ. Still, close does not mean built that way on purpose.'), tone: 'ok' };
    return { text: b.say(`Abweichung von φ: ${b.fmt.fixed(Math.abs(dev), 1)} %. Miss noch einmal: Ein paar Millimeter ändern viel.`, `Deviation from φ: ${b.fmt.fixed(Math.abs(dev), 1)} %. Measure again: a few millimetres change a lot.`), tone: Math.abs(dev) < 3 ? 'info' : 'no' };
  }
  return { text: OBJECTS[s.object].note[b.lang], tone: near ? 'ok' : Math.abs(dev) < 3 ? 'info' : 'no' };
}

export function measureResult(b: Base, s: MeasureState): string | null {
  if (s.object === 'wahl') return b.say(`Das goldene Rechteck ist Nummer ${PHI_CHOICE}.`, `The golden rectangle is number ${PHI_CHOICE}.`);
  if (s.object === 'nautilus')
    return b.say(`Wachstum je Umdrehung: goldene Spirale φ⁴ = ${b.fmt.fixed(SPIRAL_PER_TURN, 2)}, Nautilus rund ${b.fmt.num(NAUTILUS_PER_TURN, 0)}`, `Growth per turn: golden spiral φ⁴ = ${b.fmt.fixed(SPIRAL_PER_TURN, 2)}, nautilus about ${b.fmt.num(NAUTILUS_PER_TURN, 0)}`);
  const m = measured(s)!;
  const q = m.long / m.short;
  const dev = deviation(q);
  const sign = dev >= 0 ? '+' : '−';
  return b.say(`Verhältnis ${b.fmt.fixed(q, 3)}, Abweichung von φ: ${sign}${b.fmt.fixed(Math.abs(dev), 1)} %`, `ratio ${b.fmt.fixed(q, 3)}, deviation from φ: ${sign}${b.fmt.fixed(Math.abs(dev), 1)} %`);
}

export function drawMeasure(v: View, r: Rect, s: MeasureState): void {
  const bottom = footer(v, r, measureMessage(v, s));
  const info = s.object === 'eigen' || s.object === 'nautilus' || s.object === 'wahl' ? null : OBJECTS[s.object];
  const title =
    info?.title[v.lang] ?? (s.object === 'eigen' ? v.say('Deine eigene Messung', 'Your own measurement') : s.object === 'nautilus' ? v.say('Spirale im Nautilus', 'The nautilus spiral') : v.say('Welches Rechteck gefällt dir?', 'Which rectangle do you like?'));
  titleRow(v, title, r.w);
  const a = areas(v, r, bottom);
  const tiles: [ImageKey, ImageKey] = info?.tiles ?? (s.object === 'nautilus' ? ['schnecke', 'muschel'] : s.object === 'wahl' ? ['rahmen', 'buch'] : ['bleistift', 'blatt']);
  drawTiles(v, a.tiles, tiles);
  const m = a.main;
  if (s.object === 'wahl') choices(v, m, s);
  else if (s.object === 'nautilus') nautilus(v, m);
  else {
    const axisH = v.compact ? 110 : 118;
    object(v, { x: m.x, y: m.y, w: m.w, h: m.h - axisH - 6 }, s);
    axis(v, { x: m.x, y: m.y + m.h - axisH, w: m.w, h: axisH }, s);
  }
}

/** Gegenstand mit Maßlinien. */
function object(v: View, r: Rect, s: MeasureState): void {
  const m = measured(s)!;
  const info = s.object === 'eigen' ? null : OBJECTS[s.object as MeasureId];
  const th = v.th;
  const picH = r.h * 0.45;
  if (info) {
    drawPicture(v, { x: r.x + r.w * 0.08, y: r.y, w: r.w * 0.84, h: picH }, info.image);
  } else {
    const h = Math.min(picH, r.w / 2);
    drawPicture(v, { x: r.x + (r.w - h) / 2, y: r.y, w: h, h }, 'lineal');
  }
  const top = r.y + picH + 8;
  const room = r.h - picH - 8;
  if (room < 50) return;
  // Maßrechteck im richtigen Seitenverhältnis
  const q = m.long / m.short;
  const lenText = (val: number) => `${v.fmt.fixed(val, m.d)} ${m.unit}`;
  const longName = info ? info.long[v.lang] : v.say('lange Länge', 'long length');
  const shortName = info ? info.short[v.lang] : v.say('kurze Länge', 'short length');
  // Platz rechts für Name und Wert der kurzen Länge
  const need = Math.max(measure(v, shortName, 12), measure(v, lenText(m.short), 12.5, 700)) + 16;
  const w = Math.min(r.w - need - 16, (room - 34) * q);
  const h = w / q;
  if (w < 30) return;
  const x = r.x + (r.w - w - need) / 2;
  const y = top + 22;
  polygon(v, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { fill: withAlpha(th.series[0]!, 0.14), stroke: th.series[0]!, width: 2 });
  if (!v.veiled && w > 90 && h > 24) {
    const gx = x + w * INV;
    line(v, [gx, y], [gx, y + h], th.series[2]!, 1.5, [5, 4]);
  }
  line(v, [x, y - 8], [x + w, y - 8], th.text, 1.3);
  line(v, [x, y - 12], [x, y - 4], th.text, 1.3);
  line(v, [x + w, y - 12], [x + w, y - 4], th.text, 1.3);
  chip(v, `${longName}: ${lenText(m.long)}`, x + w / 2, y - 18, { size: 12.5 });
  const sx = x + w + 8;
  line(v, [sx, y], [sx, y + h], th.text, 1.3);
  line(v, [sx - 4, y], [sx + 4, y], th.text, 1.3);
  line(v, [sx - 4, y + h], [sx + 4, y + h], th.text, 1.3);
  text(v, shortName, sx + 8, y + h / 2 - 4, { size: 12, color: th.muted });
  text(v, lenText(m.short), sx + 8, y + h / 2 + 13, { size: 12.5, weight: 700 });
}

/** Zahlenstrahl mit den bekannten Verhältnissen und dem gemessenen Wert. */
function axis(v: View, r: Rect, s: MeasureState): void {
  if (v.veiled) {
    veilCard(v, r);
    return;
  }
  const m = measured(s)!;
  const th = v.th;
  panel(v, r, 0.035);
  const q = m.long / m.short;
  const lo = 1;
  const hi = Math.max(2.4, Math.ceil(q * 5) / 5);
  const x0 = r.x + 16;
  const x1 = r.x + r.w - 16;
  const X = (a: number) => x0 + ((Math.min(hi, Math.max(lo, a)) - lo) / (hi - lo)) * (x1 - x0);
  const y = r.y + r.h - 46;
  line(v, [x0, y], [x1, y], th.text, 1.6);
  for (let t = 1; t <= hi + 1e-9; t += 0.2) {
    line(v, [X(t), y - 3], [X(t), y + 3], th.text, 1);
  }
  const marks: [number, string, number][] = [
    [1, '1', 0],
    [Math.SQRT2, '√2', 0],
    [PHI, 'φ', 1],
    [16 / 9, '16:9', 0],
    [2.25, '9:4', 0],
  ];
  for (const [val, name, hiMark] of marks) {
    if (val > hi) continue;
    const col = hiMark ? th.series[2]! : th.muted;
    line(v, [X(val), y - 9], [X(val), y + 9], col, hiMark ? 3 : 1.6);
    text(v, name, X(val), y + 24, { size: 12.5, weight: hiMark ? 700 : 500, align: 'center', color: col });
  }
  if (s.error > 0) {
    const rg = range(m.long, m.short, s.error);
    v.g.fillStyle = withAlpha(th.series[1]!, 0.25);
    v.g.fillRect(X(rg.lo), y - 14, X(rg.hi) - X(rg.lo), 28);
  }
  dot(v, X(q), y, 7, th.series[1]!, true);
  const sign = deviation(q) >= 0 ? '+' : '−';
  text(v, `${v.say('Verhältnis', 'ratio')} ${v.fmt.fixed(q, 3)}`, r.x + 10, r.y + 18, { size: 13.5, weight: 700 });
  text(v, `${sign}${v.fmt.fixed(Math.abs(deviation(q)), 1)} % ${v.say('zu φ', 'from φ')}`, r.x + r.w - 10, r.y + 18, { size: 13.5, weight: 700, align: 'right', color: th.series[1]! });
  if (s.error > 0) {
    const rg = range(m.long, m.short, s.error);
    text(v, v.say(`Mit Messfehler ±${v.fmt.num(s.error, 1)} %: ${v.fmt.fixed(rg.lo, 3)} bis ${v.fmt.fixed(rg.hi, 3)}`, `With ±${v.fmt.num(s.error, 1)} % error: ${v.fmt.fixed(rg.lo, 3)} to ${v.fmt.fixed(rg.hi, 3)}`), r.x + 10, r.y + 36, { size: 12, color: th.muted });
  }
}

/** Zwei logarithmische Spiralen: Wachstum φ⁴ und rund 3 je Umdrehung. */
export function spiralPoints(perTurn: number, turns = 2, steps = 90): Pt[] {
  const out: Pt[] = [];
  const n = Math.round(turns * steps);
  const last = perTurn ** turns;
  for (let i = 0; i <= n; i++) {
    const t = i / steps;
    const r = perTurn ** t / last;
    out.push([r * Math.cos(t * 2 * Math.PI), r * Math.sin(t * 2 * Math.PI)]);
  }
  return out;
}

function nautilus(v: View, m: Rect): void {
  const th = v.th;
  const half = (m.w - 8) / 2;
  const picH = Math.min(m.h * 0.34, 130);
  drawPicture(v, { x: m.x + m.w * 0.2, y: m.y, w: m.w * 0.6, h: picH }, 'nautilus');
  const rows: [string, number, string][] = [
    [v.say('goldene Spirale', 'golden spiral'), SPIRAL_PER_TURN, th.series[1]!],
    [v.say('Nautilus (Entwurf)', 'nautilus (draft)'), NAUTILUS_PER_TURN, th.series[0]!],
  ];
  const top = m.y + picH + 8;
  const boxH = m.y + m.h - top;
  rows.forEach(([name, g, col], i) => {
    const x = m.x + i * (half + 8);
    panel(v, { x, y: top, w: half, h: boxH }, 0.035);
    text(v, name, x + half / 2, top + 18, { size: 13, weight: 700, align: 'center' });
    const size = Math.min(half - 14, boxH - 62);
    const pts = spiralPoints(g);
    // Spirale in das Feld einpassen
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const sc = size / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    const ox = x + half / 2 - ((Math.max(...xs) + Math.min(...xs)) / 2) * sc;
    const oy = top + 28 + size / 2 - ((Math.max(...ys) + Math.min(...ys)) / 2) * sc;
    v.g.save();
    v.g.strokeStyle = col;
    v.g.lineWidth = 2.6;
    v.g.beginPath();
    pts.forEach(([px, py], k) => (k ? v.g.lineTo(ox + px * sc, oy + py * sc) : v.g.moveTo(ox + px * sc, oy + py * sc)));
    v.g.stroke();
    v.g.restore();
    if (!v.veiled) paragraph(v, v.say(`je Umdrehung mal ${v.fmt.num(g, 2)}`, `times ${v.fmt.num(g, 2)} per turn`), x + 6, top + boxH - 30, half - 12, { align: 'center', size: 12.5 });
  });
}

function choices(v: View, m: Rect, s: MeasureState): void {
  const th = v.th;
  const cols = v.compact ? 2 : 3;
  const cw = (m.w - (cols - 1) * 8) / cols;
  const rows = Math.ceil(CHOICE_RATIOS.length / cols);
  const ch = (m.h - (rows - 1) * 8) / rows;
  CHOICE_RATIOS.forEach((q, i) => {
    const x = m.x + (i % cols) * (cw + 8);
    const y = m.y + Math.floor(i / cols) * (ch + 8);
    const chosen = s.pick === i + 1;
    const rect: Rect = { x, y, w: cw, h: ch };
    frame(v, rect, chosen ? th.series[1]! : th.series[0]!, { active: chosen });
    const w = Math.min(cw - 24, (ch - 52) * q);
    const h = w / q;
    if (w > 20) {
      v.g.save();
      roundRect(v.g, x + (cw - w) / 2, y + 10 + (ch - 52 - h) / 2, w, h, 3);
      v.g.fillStyle = withAlpha(th.series[3]!, 0.55);
      v.g.fill();
      v.g.strokeStyle = th.text;
      v.g.lineWidth = 1.6;
      v.g.stroke();
      v.g.restore();
    }
    text(v, `${i + 1}`, x + 10, y + ch - 22, { size: 14, weight: 700 });
    if (s.pick && !v.veiled) text(v, `${v.fmt.fixed(q, 3)} : 1`, x + cw / 2, y + ch - 8, { size: 12.5, weight: i + 1 === PHI_CHOICE ? 700 : 400, align: 'center', color: i + 1 === PHI_CHOICE ? th.series[2]! : th.muted });
    v.hit(`rw:${i + 1}`, rect, v.say(`Rechteck ${i + 1}`, `rectangle ${i + 1}`));
  });
}
