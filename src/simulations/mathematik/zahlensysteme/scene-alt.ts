/** Ansicht „Alte Zahlschriften“: Ägypten, Babylon, unsere Zeit, Maya. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, panel, paragraph, text, titleRow, veilCard, type Base, type Message, type View } from './common';
import { babylonDigits, EGYPT_VALUES, egyptCounts, egyptSigns, mayaDigits, toSeconds } from './model';
import { big } from './num';
import { babylonPlace, egyptNumber, egyptSign, mayaPlace, wedgeOne, wedgeTen } from './signs';
import { drawTiles, type ImageKey } from './tiles';

export type OldView = 'aeg' | 'bab' | 'zeit' | 'maya';
export interface OldState {
  view: OldView;
  egypt: number;
  mixed: boolean;
  babylon: number;
  gap: boolean;
  h: number;
  m: number;
  s: number;
  maya: number;
}

const MIXED = [0, 3, 1, 5, 2, 4];
const EGYPT_NAMES = [
  ['Strich', 'stroke'],
  ['Bügel', 'arch'],
  ['Seil', 'rope'],
  ['Lotosblüte', 'lotus'],
  ['Finger', 'finger'],
  ['Kaulquappe', 'tadpole'],
] as const;

export function oldMessage(b: Base, s: OldState): Message {
  const say = b.say;
  if (b.veiled) return { tone: 'info', text: say('Zeichne oder notiere die Schreibweise selbst, dann prüfe mit dem Link ohne Ausblenden.', 'Draw or note the writing yourself first.') };
  if (s.view === 'aeg')
    return {
      tone: 'info',
      text: s.mixed
        ? say('Die Gruppen stehen jetzt durcheinander, der Wert ist derselbe: Jedes Zeichen zählt für sich. So ist ein Additionssystem gebaut.', 'The groups are now in a jumbled order, the value is the same: every sign counts by itself. That is how an additive system works.')
        : say('Jedes Zeichen hat einen festen Wert, und alle Werte werden addiert. Eine Null braucht man dafür nicht.', 'Every sign has a fixed value and all values are added. No zero is needed.'),
    };
  if (s.view === 'bab') {
    const zero = babylonDigits(s.babylon).some((d) => d.value === 0);
    return {
      tone: 'info',
      text: zero
        ? s.gap
          ? say('Das Lückenzeichen kam erst später auf und stand nur für eine freie Stelle. Eine Zahl Null war es nicht.', 'The gap sign came only later and only marked an empty place. It was not a number zero.')
          : say('Die leere Stelle hatte lange kein Zeichen. Welche Zahl gemeint war, ergab sich aus dem Zusammenhang.', 'For a long time the empty place had no sign. Which number was meant followed from the context.')
        : say('Basis 60: Jede Stelle ist 60-mal so viel wert wie die rechts daneben. In einer Stelle zählt man mit Zehner- und Einerkeilen.', 'Base 60: each place is worth 60 times the one to its right. Within a place you count with ten and one wedges.'),
    };
  }
  if (s.view === 'zeit') return { tone: 'info', text: say('Stunden, Minuten und Sekunden zählen in Sechzigern. Auch Winkel: 1° = 60 Winkelminuten, 1 Winkelminute = 60 Winkelsekunden.', 'Hours, minutes and seconds count in sixties. So do angles: 1° = 60 arcminutes, 1 arcminute = 60 arcseconds.') };
  return { tone: 'info', text: say('Hier die reine Zwanzigerzählung. Im Kalender der Maya war die dritte Stelle 18 · 20 = 360 statt 400 wert.', 'This is plain counting in twenties. In the Maya calendar the third place was worth 18 · 20 = 360 instead of 400.') };
}

export function oldResult(b: Base, s: OldState): string {
  if (s.view === 'aeg') {
    const c = egyptCounts(s.egypt);
    const terms = [5, 4, 3, 2, 1, 0].filter((i) => c[i]).map((i) => `${c[i]} · ${big(EGYPT_VALUES[i]!)}`);
    return `${big(s.egypt)} = ${terms.join(' + ')}; ${egyptSigns(s.egypt)} ${b.say('Zeichen', 'signs')}`;
  }
  if (s.view === 'bab') return sexagesimal(s.babylon);
  if (s.view === 'maya') {
    const d = mayaDigits(s.maya);
    return `${big(s.maya)} = ${d.map((x, i) => `${x.value} · ${big(20 ** (d.length - 1 - i))}`).join(' + ')}`;
  }
  const t = toSeconds(s.h, s.m, s.s);
  return `${s.h} h ${s.m} min ${s.s} s = ${big(t)} s`;
}

export function sexagesimal(n: number): string {
  const d = babylonDigits(n);
  return `${big(n)} = ${d.map((x, i) => `${x.value} · ${big(60 ** (d.length - 1 - i))}`).join(' + ')}`;
}

function legend(v: View, r: Rect): void {
  const cols = v.compact ? 3 : 6;
  const rows = Math.ceil(6 / cols);
  const w = r.w / cols;
  const h = r.h / rows;
  panel(v, r, 0.035);
  EGYPT_VALUES.forEach((val, i) => {
    const x = r.x + (i % cols) * w;
    const y = r.y + Math.floor(i / cols) * h;
    egyptSign(v, i, x + w / 2, y + 17, 26, v.th.text);
    text(v, big(val), x + w / 2, y + 45, { size: 13, weight: 700, align: 'center' });
    const name = EGYPT_NAMES[i]![v.lang === 'en' ? 1 : 0];
    text(v, name, x + w / 2, y + 60, { size: fitSize(v, name, w - 4, 12), align: 'center', color: v.th.muted });
  });
}

function egypt(v: View, m: Rect, s: OldState): void {
  const lh = v.compact ? 140 : 72;
  legend(v, { x: m.x, y: m.y + m.h - lh, w: m.w, h: lh });
  const area: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - lh - 8 };
  if (v.veiled) {
    veilCard(v, area);
    return;
  }
  panel(v, area, 0.025);
  const sumH = 46;
  egyptNumber(v, { x: area.x + 8, y: area.y + 8, w: area.w - 16, h: area.h - sumH - 12 }, s.egypt, v.th.series[1]!, s.mixed ? MIXED : undefined, 52);
  const c = egyptCounts(s.egypt);
  const order = (s.mixed ? MIXED : [5, 4, 3, 2, 1, 0]).filter((i) => c[i]);
  paragraph(v, `${order.map((i) => big(c[i]! * EGYPT_VALUES[i]!)).join(' + ')} = ${big(s.egypt)}`, area.x + 6, area.y + area.h - sumH, area.w - 12, { size: 15, weight: 700, align: 'center', maxLines: 2 });
}

/** Die Zahlen 1, 60 und 3600 sehen ohne Lückenzeichen gleich aus. */
function lookalikes(v: View, r: Rect): void {
  panel(v, r, 0.045);
  text(v, v.say('Verwechslung ohne Lückenzeichen', 'Easy to confuse without a gap sign'), r.x + r.w / 2, r.y + 17, { size: 12.5, weight: 700, align: 'center' });
  const w = r.w / 3;
  [1, 60, 3600].forEach((n, i) => {
    wedgeOne(v, r.x + (i + 0.5) * w, r.y + 40, 24, v.th.series[1]!);
    text(v, big(n), r.x + (i + 0.5) * w, r.y + 68, { size: 13, align: 'center' });
  });
}

function babylon(v: View, m: Rect, s: OldState): void {
  const lookH = 76;
  const area: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - lookH - 62 };
  const keyY = area.y + area.h + 4;
  wedgeOne(v, m.x + m.w * 0.22, keyY + 10, 18, v.th.text);
  text(v, '= 1', m.x + m.w * 0.22 + 14, keyY + 15, { size: 13, weight: 700 });
  wedgeTen(v, m.x + m.w * 0.62, keyY + 10, 18, v.th.text);
  text(v, '= 10', m.x + m.w * 0.62 + 14, keyY + 15, { size: 13, weight: 700 });
  lookalikes(v, { x: m.x, y: m.y + m.h - lookH, w: m.w, h: lookH });
  if (v.veiled) {
    veilCard(v, area);
    return;
  }
  const d = babylonDigits(s.babylon);
  const w = area.w / Math.max(d.length, 2);
  const x0 = area.x + (area.w - w * d.length) / 2;
  const h = Math.min(area.h - 46, 170);
  const top = area.y + (area.h - h - 46) / 2;
  d.forEach((dig, i) => {
    const box: Rect = { x: x0 + i * w + 3, y: top, w: w - 6, h };
    panel(v, box, 0.05);
    babylonPlace(v, box, dig, v.th.series[1]!, s.gap);
    const k = d.length - 1 - i;
    text(v, `${dig.value} · ${big(60 ** k)}`, box.x + box.w / 2, top + h + 18, { size: fitSize(v, `${dig.value} · ${big(60 ** k)}`, w - 4, 14, 700), weight: 700, align: 'center' });
  });
  const total = `= ${big(s.babylon)}`;
  text(v, total, area.x + area.w / 2, top + h + 40, { size: 17, weight: 800, align: 'center', color: v.th.series[1]! });
}

function time(v: View, m: Rect, s: OldState): void {
  const d = [s.h, s.m, s.s];
  const unit = ['h', 'min', 's'];
  const w = m.w / 3;
  const h = Math.min(150, m.h * 0.36);
  d.forEach((val, i) => {
    const box: Rect = { x: m.x + i * w + 3, y: m.y + 22, w: w - 6, h };
    panel(v, box, 0.05);
    babylonPlace(v, box, { value: val, tens: Math.floor(val / 10), ones: val % 10 }, v.th.series[1]!, false);
    text(v, `${val} ${unit[i]}`, box.x + box.w / 2, m.y + 15, { size: 15, weight: 700, align: 'center' });
    const f = ['· 3600 s', '· 60 s', '· 1 s'][i]!;
    text(v, f, box.x + box.w / 2, m.y + 22 + h + 17, { size: 13, align: 'center', color: v.th.muted });
  });
  const y = m.y + h + 50;
  if (v.veiled) {
    veilCard(v, { x: m.x, y, w: m.w, h: m.y + m.h - y });
    return;
  }
  const t = toSeconds(s.h, s.m, s.s);
  const lines = [`${s.h} · 3600 + ${s.m} · 60 + ${s.s} = ${big(t)} s`, v.say(`Als Winkel: ${s.h}° ${s.m}′ ${s.s}″ = ${big(t)}″`, `As an angle: ${s.h}° ${s.m}′ ${s.s}″ = ${big(t)}″`)];
  let cy = y;
  for (const l of lines) cy += paragraph(v, l, m.x, cy, m.w, { size: 15, weight: 700, align: 'center', maxLines: 2 }) + 8;
  // Kreis als Erinnerung an die Winkelteilung
  const R = Math.min((m.y + m.h - cy) / 2 - 16, 62);
  if (R > 22) {
    const g = v.g;
    const cx = m.x + m.w / 2;
    const yy = cy + R + 2;
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(cx, yy, R, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const inner = i % 5 ? 0.92 : 0.84;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * R * inner, yy + Math.sin(a) * R * inner);
      g.lineTo(cx + Math.cos(a) * R, yy + Math.sin(a) * R);
      g.stroke();
    }
    g.restore();
    text(v, v.say('360° = 6 · 60°', '360° = 6 · 60°'), cx, yy + R + 15, { size: 12.5, align: 'center', color: v.th.muted });
  }
}

function maya(v: View, m: Rect, s: OldState): void {
  const legendH = 52;
  panel(v, { x: m.x, y: m.y + m.h - legendH, w: m.w, h: legendH }, 0.035);
  const items: [number, string][] = [
    [1, '= 1'],
    [5, '= 5'],
    [0, '= 0'],
  ];
  items.forEach(([val, label], i) => {
    const cx = m.x + ((i + 0.5) * m.w) / 3;
    mayaPlace(v, { x: cx - 40, y: m.y + m.h - legendH + 6, w: 44, h: legendH - 12 }, { value: val, bars: Math.floor(val / 5), dots: val % 5 }, v.th.text);
    text(v, label, cx + 8, m.y + m.h - legendH / 2 + 5, { size: 14, weight: 700 });
  });
  const area: Rect = { x: m.x, y: m.y, w: m.w, h: m.h - legendH - 40 };
  if (v.veiled) {
    veilCard(v, area);
    return;
  }
  const d = mayaDigits(s.maya);
  const h = Math.min(96, area.h / d.length - 4);
  const w = Math.min(160, area.w * 0.5);
  const x = area.x + (area.w - w - 90) / 2;
  const top = area.y + (area.h - (h + 4) * d.length) / 2;
  d.forEach((dig, i) => {
    const box: Rect = { x, y: top + i * (h + 4), w, h };
    panel(v, box, 0.05);
    mayaPlace(v, box, dig, v.th.series[1]!);
    const k = d.length - 1 - i;
    text(v, `${dig.value} · ${20 ** k}`, box.x + box.w + 12, box.y + h / 2 + 5, { size: 14, weight: 700 });
  });
  text(v, `= ${big(s.maya)}`, area.x + area.w / 2, area.y + area.h + 26, { size: 18, weight: 800, align: 'center', color: v.th.series[1]! });
}

const TILES: Record<OldView, [ImageKey, ImageKey]> = {
  aeg: ['pyramiden', 'papyrus'],
  bab: ['tontafel', 'knochenfund'],
  zeit: ['stoppuhr', 'sanduhr'],
  maya: ['mayapyramide', 'muschelschale'],
};

export function drawOld(v: View, r: Rect, s: OldState): void {
  const titles: Record<OldView, string> = {
    aeg: v.say(`Ägyptische Zeichen: ${big(s.egypt)}`, `Egyptian signs: ${big(s.egypt)}`),
    bab: v.say(`Babylonisch, Basis 60: ${big(s.babylon)}`, `Babylonian, base 60: ${big(s.babylon)}`),
    zeit: v.say('Unsere Zeit zählt in Sechzigern', 'Our time counts in sixties'),
    maya: v.say(`Maya, Basis 20: ${big(s.maya)}`, `Maya, base 20: ${big(s.maya)}`),
  };
  titleRow(v, titles[s.view], r.w);
  const bottom = footer(v, r, oldMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, TILES[s.view]);
  if (s.view === 'aeg') egypt(v, a.main, s);
  else if (s.view === 'bab') babylon(v, a.main, s);
  else if (s.view === 'zeit') time(v, a.main, s);
  else maya(v, a.main, s);
}
