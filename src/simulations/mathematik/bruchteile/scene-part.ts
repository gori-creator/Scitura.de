/** „Bruchteil von einer Größe“: Streifen mit Beschriftung und passende Zeichnung. */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { box, egg, marble } from './food';
import { inset, tiles } from './layout';
import { goodDenominators, partOf, QUANTITIES, type QuantityId } from './model';
import { shadowOn, tag, write, type Block, type View } from './ui';

export interface PartState {
  gr: QuantityId;
  z: number;
  n: number;
  /** 0: Ganzes, 1: durch n geteilt, 2: mal z */
  step: number;
}

const amount = (v: View, x: number, unit: string): string => `${v.fmt.num(x, 0)} ${unit}`;

function strip(v: View, r: Rect, s: PartState, one: number): void {
  const g = v.g;
  const q = QUANTITIES[s.gr];
  const unit = q.unit[v.lang];
  box(v, { x: r.x - 8, y: r.y - 30, w: r.w + 16, h: r.h + 62 }, v.th.bg);
  write(v, q.wholeText[v.lang].replace(' Kindern', ' Kinder').replace(' Eiern', ' Eier'), r.x + r.w / 2, r.y - 15, { size: 16, weight: 800 });
  const parts = s.step === 0 ? 1 : s.n;
  const pw = r.w / parts;
  for (let i = 0; i < parts; i++) {
    const on = s.step === 2 && i < s.z;
    g.save();
    roundRect(g, r.x + i * pw + 1.5, r.y, pw - 3, r.h, Math.min(8, pw / 4));
    g.fillStyle = on ? v.th.series[3]! : withAlpha(v.th.series[0]!, s.step === 0 ? 0.3 : 0.14);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
    if (s.step > 0 && pw > 30) write(v, v.veiled ? '?' : v.fmt.num(one, 0), r.x + (i + 0.5) * pw, r.y + r.h / 2, { size: 15, weight: 800, maxW: pw - 4, color: on ? textOn(v.th.series[3]!, v.th) : undefined });
  }
  const below = s.step === 0 ? v.say('das Ganze', 'the whole') : s.step === 1 ? v.say(`je 1 Teil: ${v.veiled ? '?' : amount(v, one, unit)}`, `each part: ${v.veiled ? '?' : amount(v, one, unit)}`) : `${s.z}/${s.n}: ${v.veiled ? '?' : amount(v, one * s.z, unit)}`;
  write(v, below, r.x + r.w / 2, r.y + r.h + 17, { size: 16, weight: 800, maxW: r.w, color: s.step === 2 ? v.th.series[3] : undefined });
}

function clock(v: View, a: Rect, share: number, n: number): void {
  const g = v.g;
  const R = Math.min(a.w, a.h) / 2;
  const cx = a.x + a.w / 2;
  const cy = a.y + a.h / 2;
  g.save();
  shadowOn(v, 12, 6);
  g.fillStyle = v.th.dark ? '#2b3342' : '#4b5563';
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.arc(cx, cy, R * 0.9, 0, Math.PI * 2);
  g.fill();
  if (share > 0) {
    g.fillStyle = withAlpha(v.th.series[3]!, 0.6);
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, R * 0.9, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = v.th.text;
  for (let i = 0; i < 60; i++) {
    const a0 = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const long = i % 5 === 0;
    g.lineWidth = long ? 2.2 : 1;
    g.beginPath();
    g.moveTo(cx + Math.cos(a0) * R * (long ? 0.8 : 0.84), cy + Math.sin(a0) * R * (long ? 0.8 : 0.84));
    g.lineTo(cx + Math.cos(a0) * R * 0.88, cy + Math.sin(a0) * R * 0.88);
    g.stroke();
  }
  const pending: [string, number, number][] = [];
  [0, 15, 30, 45].forEach((m) => {
    const a0 = (m / 60) * Math.PI * 2 - Math.PI / 2;
    pending.push([String(m === 0 ? 60 : m), cx + Math.cos(a0) * R * 0.64, cy + Math.sin(a0) * R * 0.64]);
  });
  if (n > 1)
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a0) * R * 0.9, cy + Math.sin(a0) * R * 0.9);
      g.stroke();
    }
  g.fillStyle = v.th.text;
  g.beginPath();
  g.arc(cx, cy, 5, 0, Math.PI * 2);
  g.fill();
  for (const [s, x, y] of pending) tag(v, s, x, y, { size: Math.max(12, R * 0.12) });
}

function scale(v: View, a: Rect, value: number, show: boolean): void {
  const g = v.g;
  const w = Math.min(a.w * 0.8, a.h * 1.25);
  const x = a.x + (a.w - w) / 2;
  const h = w / 1.25;
  const y = a.y + (a.h - h) / 2;
  // Schale und Gehäuse
  box(v, { x: x + w * 0.1, y: y + h * 0.03, w: w * 0.8, h: h * 0.09 }, v.th.dark ? '#7b8494' : '#cfd5de', 8);
  g.fillStyle = v.th.dark ? '#59606e' : '#aab2bf';
  g.fillRect(x + w * 0.46, y + h * 0.12, w * 0.08, h * 0.1);
  box(v, { x, y: y + h * 0.2, w, h: h * 0.8 }, v.th.series[0]!, 18);
  const cx = x + w / 2;
  const cy = y + h * 0.6;
  const R = h * 0.34;
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  for (let i = 0; i <= 8; i++) {
    const ang = Math.PI * 0.75 + (i / 8) * Math.PI * 1.5;
    g.strokeStyle = v.th.text;
    g.lineWidth = i % 2 === 0 ? 2.2 : 1;
    g.beginPath();
    g.moveTo(cx + Math.cos(ang) * R * 0.82, cy + Math.sin(ang) * R * 0.82);
    g.lineTo(cx + Math.cos(ang) * R * 0.95, cy + Math.sin(ang) * R * 0.95);
    g.stroke();
    if (i % 4 === 0) write(v, String(i * 25), cx + Math.cos(ang) * R * 0.6, cy + Math.sin(ang) * R * 0.6, { size: 12, weight: 700 });
  }
  const ang = Math.PI * 0.75 + ((show ? value : 0) / 200) * Math.PI * 1.5;
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.cos(ang) * R * 0.85, cy + Math.sin(ang) * R * 0.85);
  g.stroke();
  write(v, 'g', cx, cy + R * 0.55, { size: 14, weight: 800 });
}

function road(v: View, a: Rect, share: number, n: number, z: number): void {
  const g = v.g;
  const y = a.y + a.h / 2;
  const h = Math.min(70, a.h * 0.4);
  const x0 = a.x + 16;
  const w = a.w - 32;
  box(v, { x: x0 - 6, y: y - h / 2, w: w + 12, h }, v.th.dark ? '#4b5260' : '#6b7280', 14);
  g.fillStyle = withAlpha(v.th.series[3]!, 0.75);
  g.fillRect(x0, y - h / 2 + 4, w * share, h - 8);
  g.save();
  g.strokeStyle = '#ffffff';
  g.lineWidth = 3;
  g.setLineDash([12, 10]);
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x0 + w, y);
  g.stroke();
  g.restore();
  for (let i = 1; i < n; i++) {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x0 + (w * i) / n, y - h / 2 - 8);
    g.lineTo(x0 + (w * i) / n, y - h / 2 + 8);
    g.stroke();
  }
  // Fähnchen am Ende des Bruchteils
  const fx = x0 + w * share;
  g.strokeStyle = v.th.text;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(fx, y + h / 2);
  g.lineTo(fx, y - h);
  g.stroke();
  g.fillStyle = v.th.series[1]!;
  g.beginPath();
  g.moveTo(fx, y - h);
  g.lineTo(fx + (share > 0.85 ? -26 : 26), y - h + 10);
  g.lineTo(fx, y - h + 20);
  g.fill();
  tag(v, v.say('Start', 'start'), x0 + 24, y + h / 2 + 22, { size: 13 });
  tag(v, '2 km', x0 + w - 22, y + h / 2 + 22, { size: 13 });
}

/** Betrag als Scheine (10, 5) und Münzen (2, 1). */
function cash(value: number): number[] {
  const list: number[] = [];
  for (const note of [10, 5, 2, 1]) while (value >= note) (list.push(note), (value -= note));
  return list;
}

function money(v: View, t: Rect, value: number): void {
  const g = v.g;
  const list = cash(value);
  const cols = Math.max(1, Math.round(Math.sqrt((list.length * t.w) / t.h / 1.8)));
  const rows = Math.ceil(list.length / cols);
  const cw = (t.w - 8) / cols;
  const ch = (t.h - 8) / rows;
  list.forEach((note, i) => {
    const cx = t.x + 4 + ((i % cols) + 0.5) * cw;
    const cy = t.y + 4 + (Math.floor(i / cols) + 0.5) * ch;
    const nw = Math.min(cw - 4, (ch - 4) * 1.9, 70);
    g.save();
    shadowOn(v, 4, 2);
    g.fillStyle = v.th.series[note >= 5 ? 2 : 3]!;
    g.beginPath();
    if (note >= 5) g.rect(cx - nw / 2, cy - nw / 3.8, nw, nw / 1.9);
    else g.arc(cx, cy, Math.min(nw / 3, ch / 2 - 2), 0, Math.PI * 2);
    g.fill();
    g.restore();
    tag(v, `${note} €`, cx, cy, { size: 11 });
  });
}

/** Menge (Kinder als Namensschilder, Eier, Euro) in n gleichen Gruppen. */
function crowd(v: View, a: Rect, s: PartState, one: number): void {
  const n = s.step === 0 ? 1 : s.n;
  const size = s.step === 0 ? QUANTITIES[s.gr].whole : one;
  const geld = s.gr === 'geld';
  const per = geld ? cash(size).length : size;
  const cols = geld ? Math.ceil(Math.sqrt(per / 2)) : Math.ceil(Math.sqrt(per * 1.3));
  const rows = Math.ceil(per / cols);
  tiles(a, n, Math.max(0.7, Math.min(2, (cols * (geld ? 1.8 : 1)) / rows)), 8).forEach((t, i) => {
    const on = s.step === 2 && i < s.z;
    box(v, t, on ? (v.th.dark ? '#6d5a2e' : '#ffe7a8') : v.th.dark ? '#3a4150' : '#f1f3f6', 10);
    if (geld) return money(v, t, size);
    const cw = (t.w - 8) / cols;
    const ch = (t.h - 8) / rows;
    const d = Math.min(cw, ch);
    for (let j = 0; j < per; j++) {
      const cx = t.x + t.w / 2 + ((j % cols) - (cols - 1) / 2) * d;
      const cy = t.y + t.h / 2 + (Math.floor(j / cols) - (rows - 1) / 2) * d;
      if (s.gr === 'eier') egg(v, cx, cy, d * 0.42, '#c98a52', true);
      else marble(v, cx, cy, d * 0.36, v.th.series[on ? 1 : 0]!);
    }
  });
}

export function drawPart(v: View, area: Rect, s: PartState): void {
  const q = QUANTITIES[s.gr];
  const res = partOf(q.whole, s.z, s.n);
  const a = inset(area, 14);
  if (!res) {
    tag(v, v.say(`${q.whole} lässt sich nicht in ${s.n} gleiche Teile teilen.`, `${q.whole} cannot be split into ${s.n} equal parts.`), a.x + a.w / 2, a.y + a.h / 2 - 20, { size: 15, maxW: a.w });
    tag(v, v.say(`Nimm den Nenner ${goodDenominators(q.whole).join(', ')}.`, `Try denominator ${goodDenominators(q.whole).join(', ')}.`), a.x + a.w / 2, a.y + a.h / 2 + 16, { size: 14, maxW: a.w });
    return;
  }
  const bar: Rect = { x: a.x + 6, y: a.y + 30, w: a.w - 12, h: Math.min(46, a.h * 0.13) };
  strip(v, bar, s, res.one);
  const rest: Rect = { x: a.x, y: bar.y + bar.h + 46, w: a.w, h: a.y + a.h - bar.y - bar.h - 46 };
  // Im Aufgabenmodus bleibt die Zeichnung ungeteilt: Ablesen würde die Lösung verraten
  const share = s.step === 2 && !v.veiled ? s.z / s.n : 0;
  const n = s.step === 0 || v.veiled ? 1 : s.n;
  if (s.gr === 'min') clock(v, rest, share, n);
  else if (s.gr === 'g') scale(v, rest, res.all, share > 0);
  else if (s.gr === 'km') road(v, rest, share, n, s.z);
  else crowd(v, rest, v.veiled ? { ...s, step: 0 } : s, res.one);
}

export function partPanel(v: View, s: PartState): Block[] {
  const q = QUANTITIES[s.gr];
  const unit = q.unit[v.lang];
  const res = partOf(q.whole, s.z, s.n);
  const say = v.say;
  const blocks: Block[] = [
    {
      t: 'eq',
      size: 40,
      tokens: [{ z: String(s.z), n: String(s.n), color: v.th.series[3] }, say(`von ${q.wholeText.de}`, `of ${q.wholeText.en}`)],
    },
  ];
  if (!res) return blocks;
  const hide = v.veiled;
  if (s.step >= 1)
    blocks.push({ t: 'text', text: `1. ${say('Durch den Nenner teilen', 'Divide by the denominator')}: ${q.whole} ${say(':', '÷')} ${s.n} = ${hide ? '?' : res.one}`, size: 15.5, weight: 700 });
  if (s.step >= 2)
    blocks.push(
      { t: 'text', text: `2. ${say('Mal den Zähler', 'Times the numerator')}: ${hide ? '?' : res.one} ${say('·', '×')} ${s.z} = ${hide ? '?' : res.all}`, size: 15.5, weight: 700 },
      { t: 'text', text: `= ${hide ? '?' : amount(v, res.all, unit)}`, size: 22, weight: 800, color: v.th.series[3] },
    );
  if (s.step === 0) blocks.push({ t: 'text', text: say('Wie viel ist ein Teil davon? Tippe auf „Weiter“.', 'How much is a part of it? Tap “Next”.'), size: 15 });
  return blocks;
}
