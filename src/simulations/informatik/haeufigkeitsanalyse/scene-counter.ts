/**
 * Ansicht „Gegenmittel“: Homophone und fehlende Leerzeichen. Oben die Verteilung
 * des Klartexts, darunter die der Geheimzeichen (häufigste zuerst).
 */
import { type Rect } from '../../../sim-core';
import { substitute } from '../../../sim-core/info';
import { heading, paragraph, text, type View } from './common';
import { homophoneEncode, homophoneTable, MONO_ALPHABET, shares, symbolShares, wordList, words, type Counter, type Lang } from './model';
import { barChart, cipherColor, textBlock, textColor } from './parts';
import { drawTile } from './tiles';

export interface CounterState {
  text: string;
  lang: Lang;
  mode: Counter;
  hidden: boolean;
}

/** Geheimtext und Anteile der Zeichen (absteigend, in Prozent). */
export function counterResult(s: Pick<CounterState, 'text' | 'lang' | 'mode'>): { cipher: string; shares: number[]; words3: number; eCodes: string[] } {
  const homo = s.mode === 'homo' || s.mode === 'beides';
  const spaces = s.mode === 'keins' || s.mode === 'homo';
  const table = homophoneTable(s.lang);
  let cipher: string;
  let values: number[];
  if (homo) {
    const codes = homophoneEncode(s.text, table, spaces);
    cipher = codes.join(' ').replace(/ \/ /g, '  /  ');
    values = symbolShares(codes).filter((x) => x > 0);
  } else {
    const plain = spaces ? words(s.text).join(' ') : words(s.text).join('');
    cipher = substitute(plain, MONO_ALPHABET);
    values = shares(cipher).filter((x) => x > 0);
  }
  values.sort((a, b) => b - a);
  const words3 = spaces && !homo ? wordList(cipher, 3).filter((w) => w.item.length === 3).reduce((n, w) => n + w.n, 0) : 0;
  return { cipher, shares: values, words3, eCodes: homo ? table[4]! : [] };
}

export function drawCounter(v: View, r: Rect, s: CounterState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  const res = counterResult(s);
  const plain = shares(s.text)
    .filter((n) => n > 0)
    .sort((a, b) => b - a);
  const max = Math.ceil(Math.max(plain[0] ?? 5, (s.hidden ? 0 : res.shares[0]) ?? 5) / 5) * 5;
  const rest = r.h - y;
  const chartH = Math.max(90, Math.min(190, rest * (v.compact ? 0.2 : 0.29)));
  const wide = !v.compact && w >= 640;
  const left = wide ? Math.round(w * 0.6) : w;
  const chart = (title: string, values: number[], color: string): void => {
    y += paragraph(v, title, x, y, left, { size: 13, weight: 700, color, maxLines: 2 }) + 2;
    const n = Math.max(26, values.length);
    const all = [...values, ...new Array<number>(n - values.length).fill(0)];
    barChart(v, { x, y, w: left, h: chartH }, { values: all, labels: new Array<string>(n).fill(''), color, max });
    y += chartH + 2;
    text(v, v.tr('hMax', { p: values.length ? v.fmt.num(values[0]!, 1) : '?' }), x, y + 12, { size: 12.5, color: v.th.muted });
    y += 20;
  };
  chart(v.tr('hPlain'), plain, textColor(v));
  // Verdeckt bleibt das zweite Diagramm leer: Wie es aussieht, ist die Frage
  chart(v.tr(s.hidden ? 'hHidden' : `hAfter_${s.mode}`), s.hidden ? [] : res.shares, cipherColor(v));
  y += 2;
  text(v, v.tr('hSymbols'), x, y + 10, { size: 12, color: v.th.muted });
  y += 18;

  const sx = wide ? x + left + 14 : x;
  const sw = wide ? w - left - 14 : w;
  let sy = wide ? 6 : y;
  heading(v, v.tr('hCipher'), sx, sy + 12, cipherColor(v));
  sy += 18;
  sy += textBlock(v, sx, sy, sw, res.cipher.slice(0, 220), cipherColor(v), { size: 13, maxLines: v.compact ? 4 : 6 }) + 6;
  const notes: string[] = [];
  if (res.eCodes.length) notes.push(v.tr('hE', { n: res.eCodes.length, list: res.eCodes.slice(0, 8).join(' ') + (res.eCodes.length > 8 ? ' …' : '') }));
  notes.push(s.mode === 'keins' ? v.tr('hWords', { n: res.words3 }) : v.tr(s.mode === 'leer' ? 'hNoWords' : 'hPairs'));
  if (s.mode !== 'keins') notes.push(v.tr('hPairs'));
  notes.push(v.tr('hVigenere'));
  const seen = new Set<string>();
  for (const n of s.hidden ? [] : notes) {
    if (seen.has(n) || sy > r.h - 18) continue;
    seen.add(n);
    const room = Math.floor((r.h - sy - 4) / 17);
    sy += paragraph(v, n, sx, sy, sw, { size: 12.5, maxLines: Math.max(1, Math.min(5, room)) }) + 6;
  }
  const free = r.h - sy - 6;
  if (free >= 80) drawTile(v, { x: sx, y: sy, w: sw, h: Math.min(free, 130) }, s.mode === 'keins' ? 'zettel' : s.mode === 'leer' ? 'umschlag' : 'setzkasten', '');
}
