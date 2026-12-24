/** Ansicht „Römische Zahlen“: aufbauen, lesen, Jahreszahl am Haus, Zifferblatt. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, box, fitSize, footer, panel, paragraph, table, text, titleRow, veilCard, type Base, type Message, type View } from './common';
import { ROMAN_VALUES, toRoman } from './model';
import { big } from './num';
import { romanText } from './signs';
import { drawTiles, type ImageKey } from './tiles';

export type RomanView = 'bauen' | 'lesen' | 'jahr' | 'uhr';
export interface RomanState {
  view: RomanView;
  n: number;
  step: number;
  hour: number;
  four: boolean;
}

const PLACE_NAMES = [
  ['Tausender', 'thousands'],
  ['Hunderter', 'hundreds'],
  ['Zehner', 'tens'],
  ['Einer', 'units'],
] as const;

/** Zahl in Tausender, Hunderter, Zehner und Einer zerlegt (nur vorkommende). */
export function placeGroups(n: number): { name: number; value: number; roman: string }[] {
  return [1000, 100, 10, 1].map((p, i) => ({ name: i, value: (Math.floor(n / p) % 10) * p, roman: '' })).filter((x) => x.value > 0).map((x) => ({ ...x, roman: toRoman(x.value) ?? '' }));
}

export interface ReadStep {
  s: string;
  value: number;
  minus: boolean;
  total: number;
}

/** Zeichen für Zeichen von links: kleiner vor größer wird abgezogen. */
export function readSteps(roman: string): ReadStep[] {
  let total = 0;
  return roman.split('').map((s, i) => {
    const value = ROMAN_VALUES[s]!;
    const minus = value < (ROMAN_VALUES[roman[i + 1] ?? ''] ?? 0);
    total += minus ? -value : value;
    return { s, value, minus, total };
  });
}

export const hourLabel = (h: number, four: boolean): string => (h === 4 && four ? 'IIII' : toRoman(h)!);

/** Zahl der Schritte, die beim Abspielen erscheinen. */
export const romanStepCount = (view: RomanView, n: number): number => (view === 'bauen' ? placeGroups(n).length : view === 'lesen' ? (toRoman(n)?.length ?? 0) : 0);

export function romanMessage(b: Base, s: RomanState): Message {
  if (s.view === 'uhr') return { tone: 'info', text: s.four ? b.say('IIII auf Zifferblättern ist eine alte Gewohnheit. Beim Rechnen und in Jahreszahlen schreibt man heute IV.', 'IIII on clock faces is an old habit. In numbers and years we write IV today.') : b.say('Nach der heute üblichen Regel steht für 4 das Paar IV. Viele Uhren zeigen trotzdem IIII.', 'By the usual modern rule 4 is written as the pair IV. Many clocks still show IIII.') };
  if (b.veiled) return { tone: 'info', text: b.say('Rechne zuerst selbst: Welche Zeichen brauchst du?', 'Work it out first: which signs do you need?') };
  if (s.view === 'bauen') return { tone: 'info', text: b.say('Abziehen darf man nur so: I vor V oder X, X vor L oder C, C vor D oder M. Höchstens drei gleiche Zeichen folgen aufeinander. Eine Null gibt es nicht.', 'Subtracting works only like this: I before V or X, X before L or C, C before D or M. At most three equal signs in a row. There is no zero.') };
  if (s.view === 'lesen') return { tone: 'info', text: b.say('Steht ein kleineres Zeichen vor einem größeren, wird es abgezogen, sonst addiert. Der Platz allein gibt keinen Stellenwert.', 'A smaller sign before a larger one is subtracted, otherwise added. Position alone gives no place value.') };
  return { tone: 'info', text: b.say('Jahreszahlen an Gebäuden liest man in Blöcken: Tausender, Hunderter, Zehner, Einer.', 'Years on buildings are read in blocks: thousands, hundreds, tens, units.') };
}

export function romanResult(b: Base, s: RomanState): string {
  if (s.view === 'uhr') return b.say(`${s.hour} Uhr: Der kurze Zeiger steht bei ${hourLabel(s.hour, s.four)}.`, `${s.hour} o’clock: the short hand points to ${hourLabel(s.hour, s.four)}.`);
  const groups = placeGroups(s.n);
  return `${s.view === 'bauen' ? `${s.n} = ${toRoman(s.n)}` : `${toRoman(s.n)} = ${s.n}`} (${groups.map((x) => `${x.roman} = ${x.value}`).join(', ')})`;
}

const TILES: Record<RomanView, [ImageKey, ImageKey]> = {
  bauen: ['wachstafel', 'meilenstein'],
  lesen: ['meilenstein', 'steintafel'],
  jahr: ['triumphbogen', 'steintafel'],
  uhr: ['kirchturm', 'sonnenuhr'],
};

function signTable(v: View, r: Rect): void {
  const keys = Object.keys(ROMAN_VALUES);
  const w = r.w / keys.length;
  panel(v, r, 0.035);
  keys.forEach((k, i) => {
    text(v, k, r.x + (i + 0.5) * w, r.y + 17, { size: 15, weight: 800, align: 'center' });
    text(v, big(ROMAN_VALUES[k]!), r.x + (i + 0.5) * w, r.y + 34, { size: 12, align: 'center', color: v.th.muted });
  });
}

function build(v: View, m: Rect, s: RomanState): void {
  signTable(v, { x: m.x, y: m.y, w: m.w, h: 42 });
  if (v.veiled) {
    veilCard(v, { x: m.x, y: m.y + 50, w: m.w, h: m.h - 50 });
    return;
  }
  const groups = placeGroups(s.n);
  const shown = Math.min(s.step, groups.length);
  const big_ = Math.max(70, Math.min(130, m.h * 0.3));
  romanText(v, { x: m.x, y: m.y + 48, w: m.w, h: big_ }, groups.slice(0, shown).map((x) => x.roman).join('') || '…', v.th.series[1]!, 70);
  const cols = [
    { head: v.say('Stelle', 'place'), cells: groups.map((x) => PLACE_NAMES[x.name]![v.lang === 'en' ? 1 : 0]) },
    { head: v.say('Wert', 'value'), cells: groups.map((x, i) => (i < shown ? String(x.value) : '')) },
    { head: v.say('Zeichen', 'signs'), cells: groups.map((x, i) => (i < shown ? x.roman : '')) },
  ];
  const y = m.y + 52 + big_;
  const used = table(v, { x: m.x, y, w: m.w, h: m.y + m.h - y }, cols, shown - 1);
  const rest = m.y + m.h - y - used - 10;
  if (rest > 34) paragraph(v, `${s.n} = ${groups.map((x) => x.value).join(' + ')}`, m.x, y + used + 8, m.w, { size: 15, weight: 700, align: 'center' });
  if (rest > 120) pairs(v, { x: m.x, y: y + used + 40, w: m.w, h: Math.min(110, rest - 36) }, s.step >= groups.length ? groups.map((x) => x.roman).join('') : '');
}

/** Die sechs erlaubten Subtraktionspaare; vorkommende sind hervorgehoben. */
function pairs(v: View, r: Rect, roman: string): void {
  text(v, v.say('Die sechs erlaubten Abziehpaare', 'The six allowed subtractive pairs'), r.x + r.w / 2, r.y + 12, { size: 12.5, align: 'center', color: v.th.muted });
  const list = [['IV', 4], ['IX', 9], ['XL', 40], ['XC', 90], ['CD', 400], ['CM', 900]] as const;
  const cols = v.compact ? 3 : 6;
  const w = r.w / cols;
  const h = Math.min(48, (r.h - 20) / Math.ceil(6 / cols) - 4);
  list.forEach(([s, value], i) => {
    const b: Rect = { x: r.x + (i % cols) * w + 3, y: r.y + 20 + Math.floor(i / cols) * (h + 4), w: w - 6, h };
    const used = roman.includes(s);
    box(v, b, used ? v.th.series[1]! : v.th.series[0]!, { active: used });
    text(v, `${s} = ${value}`, b.x + b.w / 2, b.y + h / 2 + 5, { size: fitSize(v, `${s} = ${value}`, b.w - 6, 14, 700), weight: 700, align: 'center' });
  });
}

function read(v: View, m: Rect, s: RomanState): void {
  signTable(v, { x: m.x, y: m.y, w: m.w, h: 42 });
  const roman = toRoman(s.n)!;
  const steps = readSteps(roman);
  const shown = v.veiled ? 0 : Math.min(s.step, steps.length);
  const per = Math.min(steps.length, v.compact ? 8 : 10);
  const lines = Math.ceil(steps.length / per);
  const avail = m.h - 50 - 66;
  const ch = Math.min(118, avail / lines - 8);
  const cw = Math.min(70, m.w / per);
  const col = v.th.series[1]!;
  steps.forEach((x, i) => {
    const row = Math.floor(i / per);
    const inRow = Math.min(per, steps.length - row * per);
    const bx = m.x + (m.w - inRow * cw) / 2 + (i - row * per) * cw;
    const by = m.y + 52 + row * (ch + 8);
    const on = i < shown;
    panel(v, { x: bx + 2, y: by, w: cw - 4, h: ch }, on ? 0.08 : 0.035);
    text(v, x.s, bx + cw / 2, by + ch * 0.34, { size: Math.min(34, ch * 0.36, cw * 0.7), weight: 800, align: 'center', base: 'middle' });
    if (on) {
      const label = `${x.minus ? '−' : '+'}${x.value}`;
      text(v, label, bx + cw / 2, by + ch * 0.66, { size: fitSize(v, label, cw - 6, 14, 700), weight: 700, align: 'center', base: 'middle', color: x.minus ? col : v.th.text });
      const t = String(x.total);
      text(v, t, bx + cw / 2, by + ch * 0.87, { size: fitSize(v, t, cw - 6, 12), align: 'center', base: 'middle', color: v.th.muted });
    }
  });
  const y = m.y + 52 + lines * (ch + 8);
  if (v.veiled) paragraph(v, v.say('Addiere und subtrahiere selbst.', 'Add and subtract yourself.'), m.x, y + 6, m.w, { size: 13, color: v.th.muted, align: 'center' });
  else if (shown === steps.length) text(v, `${roman} = ${s.n}`, m.x + m.w / 2, y + 30, { size: fitSize(v, `${roman} = ${s.n}`, m.w - 8, 24, 800), weight: 800, align: 'center', color: col });
  else paragraph(v, v.say('Unter jedem Zeichen: was es zählt und die Zwischensumme.', 'Below each sign: what it counts and the running total.'), m.x, y + 6, m.w, { size: 13, color: v.th.muted, align: 'center' });
}

/** Hausgiebel mit Inschrift (selbst gezeichnet). */
export function gable(v: View, r: Rect, inscription: string): void {
  const g = v.g;
  const w = Math.min(r.w, r.h * 1.5);
  const h = Math.min(r.h, w * 0.85);
  const x = r.x + (r.w - w) / 2;
  const y = r.y + (r.h - h) / 2;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.6;
  g.fillStyle = withAlpha(v.th.series[1]!, 0.22);
  g.beginPath();
  g.moveTo(x, y + h * 0.34);
  g.lineTo(x + w / 2, y);
  g.lineTo(x + w, y + h * 0.34);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = withAlpha(v.th.series[3]!, 0.18);
  g.fillRect(x + w * 0.04, y + h * 0.34, w * 0.92, h * 0.66);
  g.strokeRect(x + w * 0.04, y + h * 0.34, w * 0.92, h * 0.66);
  const plate: Rect = { x: x + w * 0.09, y: y + h * 0.4, w: w * 0.82, h: Math.max(26, h * 0.2) };
  g.fillStyle = v.th.bg;
  roundRect(g, plate.x, plate.y, plate.w, plate.h, 5);
  g.fill();
  g.stroke();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.25);
  for (const fx of [0.14, 0.68]) g.fillRect(x + w * fx, y + h * 0.66, w * 0.18, h * 0.18);
  g.fillStyle = withAlpha(v.th.text, 0.2);
  g.fillRect(x + w * 0.43, y + h * 0.7, w * 0.14, h * 0.3);
  g.restore();
  romanText(v, { x: plate.x + 5, y: plate.y, w: plate.w - 10, h: plate.h }, inscription, v.th.text, 30);
}

function year(v: View, m: Rect, s: RomanState): void {
  const roman = toRoman(s.n)!;
  const h = m.h - 84;
  gable(v, { x: m.x, y: m.y, w: m.w, h }, roman);
  const y = m.y + h + 6;
  if (v.veiled) {
    paragraph(v, v.say('Welches Jahr ist das? Rechne selbst.', 'Which year is this? Work it out.'), m.x, y + 8, m.w, { size: 14, color: v.th.muted, align: 'center' });
    return;
  }
  const groups = placeGroups(s.n);
  paragraph(v, groups.map((x) => `${x.roman} = ${x.value}`).join(' · '), m.x, y, m.w, { size: 14, align: 'center', maxLines: 2 });
  text(v, `${roman} = ${s.n}`, m.x + m.w / 2, y + 66, { size: fitSize(v, `${roman} = ${s.n}`, m.w - 8, 22, 800), weight: 800, align: 'center', color: v.th.series[1]! });
}

/** Zifferblatt mit römischen Zahlen; kurzer Zeiger auf `hour`, langer auf XII. */
export function clock(v: View, r: Rect, hour: number, four: boolean): void {
  const g = v.g;
  const R = Math.min(r.w, r.h) / 2 - 4;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 3;
  g.stroke();
  const size = Math.max(11, Math.min(26, R * 0.16));
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    text(v, hourLabel(h, four), cx + Math.cos(a) * R * 0.79, cy + Math.sin(a) * R * 0.79, { size, weight: 700, align: 'center', base: 'middle', color: h === 4 ? v.th.series[1]! : v.th.text });
  }
  const hand = (turn: number, len: number, width: number, color: string) => {
    const a = turn * Math.PI * 2 - Math.PI / 2;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * R * len, cy + Math.sin(a) * R * len);
    g.stroke();
  };
  hand(0, 0.62, 3, v.th.muted);
  hand(hour / 12, 0.45, 6, v.th.series[0]!);
  g.restore();
}

export function drawRoman(v: View, r: Rect, s: RomanState): void {
  const titles: Record<RomanView, string> = {
    bauen: v.say(`Aufbauen: ${s.n} römisch`, `Building ${s.n} in Roman numerals`),
    lesen: v.say(`Lesen: ${toRoman(s.n)}`, `Reading ${toRoman(s.n)}`),
    jahr: v.say('Jahreszahl an einem Haus', 'A year on a house'),
    uhr: v.say('Zifferblatt mit römischen Zahlen', 'Clock face with Roman numerals'),
  };
  titleRow(v, titles[s.view], r.w);
  const bottom = footer(v, r, romanMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.view]);
  if (s.view === 'bauen') build(v, a.main, s);
  else if (s.view === 'lesen') read(v, a.main, s);
  else if (s.view === 'jahr') year(v, a.main, s);
  else clock(v, a.main, s.hour, s.four);
}
