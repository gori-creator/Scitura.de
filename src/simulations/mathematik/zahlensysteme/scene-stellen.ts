/** Ansicht „Stellenwerte“: Tafel mit Potenzen, Ziffern zum Verändern, Summe. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, panel, paragraph, sub, text, titleRow, type Base, type Message, type View } from './common';
import { digitChar, toDigits } from './model';
import { big } from './num';
import { drawTiles } from './tiles';

export interface PlaceState {
  base: number;
  n: number;
}
export const PLACE_MAX = 4095;

export function placeMessage(b: Base, s: PlaceState): Message {
  if (b.veiled) return { tone: 'info', text: b.say(`Schreibe ${s.n} selbst zur Basis ${s.base}: Welche Potenzen passen hinein?`, `Write ${s.n} in base ${s.base} yourself: which powers fit into it?`) };
  const full = toDigits(s.n, s.base);
  const last = full[full.length - 1]!;
  if (s.n > 0 && last === 0) return { tone: 'info', text: b.say(`Die 0 hält eine Stelle frei: Ohne sie rutschen alle Ziffern davor nach rechts und bedeuten weniger.`, `The 0 keeps a place free: without it all digits in front would move right and mean less.`) };
  return { tone: 'info', text: b.say(`Zur Basis ${s.base} gibt es nur die Ziffern 0 bis ${digitChar(s.base - 1)}. Jede Stelle ist ${s.base}-mal so viel wert wie die rechts daneben.`, `In base ${s.base} there are only the digits 0 to ${digitChar(s.base - 1)}. Each place is worth ${s.base} times the one to its right.`) };
}

export function placeResult(b: Base, s: PlaceState): string {
  const d = toDigits(s.n, s.base);
  const terms = d.map((x, i) => `${x} · ${big(s.base ** (d.length - 1 - i))}`);
  return `${d.map(digitChar).join('')}${sub(s.base)} = ${terms.join(' + ')} = ${big(s.n)}`;
}

/** Neue Zahl, wenn die Ziffer an Stelle k um eins weiterrückt (nach b − 1 kommt 0). */
export function bumpDigit(n: number, base: number, k: number): number {
  const d = Math.floor(n / base ** k) % base;
  const next = n + (d === base - 1 ? -d : 1) * base ** k;
  return next > PLACE_MAX ? n - d * base ** k : next;
}

export function drawPlaces(v: View, r: Rect, s: PlaceState): void {
  titleRow(v, v.say(`Stellenwerttafel zur Basis ${s.base}: ${s.n}`, `Place value table in base ${s.base}: ${s.n}`), r.w);
  const bottom = footer(v, r, placeMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['zaehlwerk', 'schubladen']);
  const m = a.main;
  const g = v.g;
  const digits = toDigits(s.n, s.base);
  // verdeckt: immer gleich viele Spalten, damit die Stellenzahl nichts verrät
  let cols = v.veiled ? toDigits(PLACE_MAX, s.base).length : Math.max(digits.length, 4);
  // mindestens eine Spalte je Potenz, die angetippt werden kann
  if (s.base ** cols <= PLACE_MAX && !v.veiled) cols += 1;
  const cw = Math.min(110, m.w / cols);
  const left = m.x + (m.w - cw * cols) / 2;
  const headH = 58;
  const digH = Math.min(78, Math.max(44, m.h * 0.14));
  const sumH = v.compact ? 92 : 76;
  const chips = v.veiled ? 30 : Math.max(40, m.h - headH - digH - sumH - 8);
  const boxTop = m.y + headH + digH;
  const col = v.th.series[1]!;
  for (let i = 0; i < cols; i++) {
    const k = cols - 1 - i;
    const x = left + i * cw;
    const inNumber = k < digits.length;
    const d = inNumber ? digits[digits.length - 1 - k]! : 0;
    panel(v, { x: x + 1, y: m.y, w: cw - 2, h: headH + digH + chips }, i % 2 ? 0.02 : 0.045);
    text(v, `${s.base}^{${k}}`, x + cw / 2, m.y + 20, { size: 13, weight: 700, align: 'center', color: v.th.muted });
    const value = big(s.base ** k);
    const tight = cw < 36;
    text(v, value, x + cw / 2, m.y + 38 + (tight && i % 2 ? 15 : 0), { size: tight ? 11 : fitSize(v, value, cw - 3, 13, 700), weight: 700, align: 'center' });
    const shown = v.veiled ? '?' : digitChar(d);
    const size = Math.min(digH * 0.62, cw * 0.78, 40);
    text(v, shown, x + cw / 2, m.y + headH + digH / 2 + 2, { size, weight: 800, align: 'center', base: 'middle', color: inNumber && !v.veiled ? col : withAlpha(v.th.muted, 0.6) });
    if (!v.veiled) {
      const cell: Rect = { x: x + 2, y: m.y + headH, w: cw - 4, h: digH };
      g.save();
      g.strokeStyle = withAlpha(col, 0.45);
      g.lineWidth = 1;
      roundRect(g, cell.x, cell.y, cell.w, cell.h, 6);
      g.stroke();
      g.restore();
      v.hit(`place:${k}`, cell, v.say(`Ziffer an der Stelle ${s.base} hoch ${k} um eins erhöhen`, `Raise the digit at place ${s.base} to the power ${k} by one`));
    }
    if (!v.veiled && d > 0) {
      // Plättchen: je Ziffer eines
      const per = Math.ceil(s.base > 8 ? 5 : 4);
      const nc = Math.ceil(d / per);
      const rad = Math.max(2, Math.min(15, (cw - 6) / (nc * 2.4), (chips - 34) / (per * 2.4)));
      const gx = x + cw / 2 - ((nc - 1) * rad * 2.3) / 2;
      g.fillStyle = col;
      for (let j = 0; j < d; j++) {
        g.beginPath();
        g.arc(gx + Math.floor(j / per) * rad * 2.3, boxTop + 8 + rad + (j % per) * rad * 2.3, rad, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Beitrag der Stelle zum Wert
    if (!v.veiled && inNumber) {
      const part = big(d * s.base ** k);
      // schmale Spalten: versetzt, damit sich lange Werte nicht berühren
      const low = cw < 40 && i % 2 ? 0 : cw < 40 ? 16 : 0;
      text(v, part, x + cw / 2, boxTop + chips - 10 - low, { size: cw < 40 ? 11 : fitSize(v, part, cw - 4, 17, 700), weight: 700, align: 'center', color: col });
    }
  }
  const sy = boxTop + chips + 8;
  if (v.veiled) paragraph(v, v.say('Die Ziffern sind ausgeblendet.', 'The digits are hidden.'), m.x, sy, m.w, { size: 13, color: v.th.muted, align: 'center' });
  else {
    const d = digits.map(digitChar).join('');
    const terms = digits.map((x, i) => `${x} · ${big(s.base ** (digits.length - 1 - i))}`);
    const hex = digits.some((x) => x > 9) ? v.say(' (A = 10, B = 11, … F = 15)', ' (A = 10, B = 11, … F = 15)') : '';
    paragraph(v, `${d}_{${s.base}} = ${terms.join(' + ')} = ${big(s.n)}${hex}`, m.x, sy, m.w, { size: v.compact ? 14 : 16, weight: 700, align: 'center', maxLines: 4 });
  }
}
