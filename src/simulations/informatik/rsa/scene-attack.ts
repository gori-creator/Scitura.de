/**
 * Ansicht „Angriff“: n durch Probedivision zerlegen, daraus φ(n) und d; dazu
 * der Aufwand in Abhängigkeit von der Länge (kleine Beispiele echt gerechnet).
 */
import { withAlpha, type Rect } from '../../../sim-core';
import type { SmallKeyPair } from '../../../sim-core/info';
import { banner, box, chip, fitted, paragraph, paragraphHeight, text, title, type Tone, type View } from './common';
import { photos } from './fill-photos';
import { attackData, factorize, TARGET_IDS, TARGETS, type TargetId } from './model';
import { table } from './parts';

export interface AttackState {
  key: SmallKeyPair;
  target: TargetId;
  step: number;
  hidden: boolean;
}

/** Höchstzahl der Schritte bei den Versuchen; viele Versuche werden gebündelt. */
const CHUNKS = 48;

export const attackChunks = (tries: number): number => Math.max(1, Math.min(CHUNKS, tries));

/** Versuche, dann ein letzter Schritt für φ(n) und d. */
export const attackLength = (s: Pick<AttackState, 'key' | 'target'>): number => attackChunks(attackData(s.target, s.key).tries) + 1;

/** So viele Versuche sind bei diesem Schritt gemacht. */
export function triesShown(tries: number, step: number): number {
  const chunks = attackChunks(tries);
  return Math.min(tries, Math.ceil((tries * Math.min(step, chunks)) / chunks));
}

/** Teiler des k-ten Versuchs (ab 1): 2, 3, 5, 7, 9 … */
export const divisor = (k: number): number => (k === 1 ? 2 : 2 * k - 1);

type Tr = Pick<View, 'tr' | 'fmt'>;

export function attackMessage(v: Tr, s: AttackState): { text: string; tone: Tone } {
  const a = attackData(s.target, s.key);
  const n = v.fmt.num(a.n, 0);
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const done = triesShown(a.tries, s.step);
  if (done < a.tries) return { text: v.tr('aRunning', { n, k: v.fmt.num(done, 0), d: v.fmt.num(divisor(done), 0) }), tone: 'info' };
  const vars = { n, p: v.fmt.num(a.p, 0), q: v.fmt.num(a.q, 0), t: v.fmt.num(a.tries, 0), phi: v.fmt.num(a.phi, 0), e: a.e, d: v.fmt.num(a.d, 0) };
  if (s.step < attackChunks(a.tries) + 1) return { text: v.tr('aFound', vars), tone: 'bad' };
  return { text: v.tr('aBroken', vars), tone: 'bad' };
}

export function drawAttack(v: View, r: Rect, s: AttackState): void {
  const x = 8;
  const w = r.w - 16;
  const a = attackData(s.target, s.key);
  const h = s.hidden;
  let y = title(v, v.tr('aTitle'), x, w, h ? '' : v.tr('stepOf', { i: s.step, n: attackLength(s) }));
  const cw = (w - 3 * 6) / 4;
  TARGET_IDS.forEach((id, i) => {
    const n = id === 'eigen' ? s.key.n : TARGETS[id].p * TARGETS[id].q;
    const cell: Rect = { x: x + i * (cw + 6), y, w: cw, h: v.compact ? 44 : 38 };
    chip(v, cell, '', { active: id === s.target });
    fitted(v, id === 'eigen' ? v.tr('aOwn') : v.tr('aDigits', { k: String(n).length }), cell.x + cw / 2, cell.y + (v.compact ? 16 : 14), cw - 6, { size: 12, align: 'center', base: 'middle', color: v.th.muted });
    fitted(v, v.fmt.num(n, 0), cell.x + cw / 2, cell.y + (v.compact ? 32 : 28), cw - 4, { size: 13, weight: 700, mono: true, align: 'center', base: 'middle' });
    v.hit(`gz${id}`, cell, v.tr('aPick', { n: v.fmt.num(n, 0) }));
  });
  y += (v.compact ? 44 : 38) + 8;
  // Die letzten Versuche
  const done = h ? 0 : triesShown(a.tries, s.step);
  const cols = v.compact ? 3 : 6;
  const count = v.compact ? 9 : 18;
  const from = Math.max(1, done - count + 1);
  text(v, v.tr('aTriesHead', { k: h ? '?' : v.fmt.num(done, 0) }), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  const tw = (w - (cols - 1) * 5) / cols;
  for (let i = 0; i < count; i++) {
    const k = from + i;
    const cell: Rect = { x: x + (i % cols) * (tw + 5), y: y + Math.floor(i / cols) * 27, w: tw, h: 23 };
    if (k > done) {
      box(v, cell, { radius: 6, dash: [3, 3] });
      continue;
    }
    const rest = a.n % divisor(k);
    const col = v.th.series[1]!;
    box(v, cell, rest === 0 ? { fill: withAlpha(col, 0.25), stroke: col, width: 2.5, radius: 6 } : { radius: 6 });
    fitted(v, `${divisor(k)} → ${rest}${rest === 0 ? ' ✓' : ''}`, cell.x + tw / 2, cell.y + 12, tw - 4, { size: 12.5, mono: true, align: 'center', base: 'middle', weight: rest === 0 ? 700 : 400 });
  }
  y += Math.ceil(count / cols) * 27 + 4;
  // Ergebnis
  const found = !h && done >= a.tries;
  const broken = found && s.step >= attackLength(s);
  const items: [string, string][] = [
    ['p · q', found ? `${v.fmt.num(a.p, 0)} · ${v.fmt.num(a.q, 0)}` : '?'],
    ['φ(n)', broken ? v.fmt.num(a.phi, 0) : '?'],
    [`d (e = ${a.e})`, broken ? v.fmt.num(a.d, 0) : '?'],
  ];
  const iw = (w - 12) / 3;
  items.forEach(([label, value], i) => {
    const cell: Rect = { x: x + i * (iw + 6), y, w: iw, h: 40 };
    box(v, cell);
    fitted(v, label, cell.x + iw / 2, cell.y + 14, iw - 6, { size: 12, align: 'center', color: v.th.muted });
    fitted(v, value, cell.x + iw / 2, cell.y + 32, iw - 6, { size: 14, weight: 700, mono: true, align: 'center' });
  });
  y += 48;
  const msg = attackMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone) + 8;
  // Aufwand gegen Länge
  const samples: [number, number][] = [
    [11, 13],
    [101, 103],
    [1009, 1013],
    [10007, 10009],
  ];
  const rows = samples.map(([p, q]) => {
    const f = factorize(p * q);
    return [String(String(p * q).length), v.fmt.num(p * q, 0), h ? '?' : v.fmt.num(f.tries, 0)];
  });
  rows.push([v.tr('a2048digits'), v.tr('a2048n'), v.tr('a2048tries')]);
  y +=
    table(
      v,
      x,
      y,
      w,
      [
        { title: v.tr('aLength'), share: 1 },
        { title: 'n', share: 1.6 },
        { title: v.tr('aTries'), share: 1.6 },
      ],
      rows,
      (i) => (i === rows.length - 1 ? v.th.series[4]! : null),
      v.compact ? 18 : 20,
    ) + 6;
  const note = [v.tr('aReal'), v.tr('aShort')].find((t) => y + paragraphHeight(v, t, w, 12.5) <= r.h - 2);
  if (note) y += paragraph(v, note, x, y, w, { size: 12.5 }) + 8;
  photos(v, x, y, w, r.h - 4, [
    { key: 'server', caption: 'pServer' },
    { key: 'kryostat', caption: 'pQuantum' },
    { key: 'tresor', caption: 'pSafe' },
  ]);
}
