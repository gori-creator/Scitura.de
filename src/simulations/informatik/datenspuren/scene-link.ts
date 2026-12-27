/**
 * Ansicht „Verknüpfen“: Eine Person aus der Vereinsliste (mit Namen) wird in
 * der Befragung ohne Namen gesucht. Merkmale an- und ausschalten oder
 * vergröbern, die Zahl der passenden Zeilen und k sofort sehen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, grid, measure, paragraph, text, title, type Cell, type View } from './common';
import { PEOPLE, ROWS, type Person, type Row } from './data';
import { birthText, groupKey, kValue, matching, plzText, sameAnswerGroups, sexText, uniqueRows, type Levels } from './model';
import { photos } from './tiles';

export interface LinkState {
  target: Person;
  levels: Levels;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'lang'>;

const yn = (v: Tr, b: boolean): string => v.tr(b ? 'yes' : 'no');

/** Satz zur Lage (auch für Bildschirmleser). */
export function linkVerdict(v: Tr, s: LinkState): { text: string; tone: 'bad' | 'ok' | 'info' } {
  if (s.hidden) return { text: v.tr('lHiddenText'), tone: 'info' };
  const rows = matching(s.target, s.levels);
  const same = rows.every((r) => r.appointment === rows[0]!.appointment);
  if (rows.length === 1) return { text: v.tr('lOne', { name: s.target.name, a: yn(v, rows[0]!.appointment) }), tone: 'bad' };
  if (same) return { text: v.tr('lSame', { k: rows.length, a: yn(v, rows[0]!.appointment) }), tone: 'bad' };
  return { text: v.tr('lMany', { k: rows.length }), tone: 'ok' };
}

export function kLine(v: Tr, s: LinkState): string {
  if (s.hidden) return v.tr('lQ');
  const k = kValue(s.levels);
  let out = k === 1 ? v.tr('lKOne', { u: uniqueRows(s.levels) }) : v.tr('lKText', { k, o: k - 1 });
  const same = sameAnswerGroups(s.levels).length;
  if (same > 0) out += ` ${v.tr('lWarn', { g: same })}`;
  return out;
}

export function linkMessage(v: Tr, s: LinkState): string {
  const n = s.hidden ? '?' : matching(s.target, s.levels).length;
  return `${v.tr('lCount', { k: n, n: ROWS.length })}. ${linkVerdict(v, s).text}`;
}

/** Zeilen mit vergröberten Werten. */
function cells(v: View, r: Row, l: Levels): Cell[] {
  return [{ text: plzText(r.plz, l.plz) }, { text: birthText(r.born, l.birth, v.lang) }, { text: sexText(r.sex, l.sex, v.lang) }, { text: v.tr('lHours', { h: r.screen }) }, { text: yn(v, r.appointment) }];
}

const head = (v: View) => [v.tr('lColPlz'), v.tr('lColBirth'), v.tr('lColSex'), v.tr('lColScreen'), v.tr(v.compact ? 'lColDocShort' : 'lColDoc')];
const SHARES = [1.1, 1.8, 1.1, 1.4, 1.1];

/** Drei antippbare Merkmale: Antippen schaltet weiter. */
function chips(v: View, x: number, y: number, w: number, s: LinkState): number {
  const cw = (w - 12) / 3;
  const l = s.levels;
  const t = s.target;
  const list: [string, string, string, boolean][] = [
    ['cplz', v.tr('lPlz'), l.plz === '0' ? v.tr('lOff') : plzText(t.plz, l.plz), l.plz !== '0'],
    ['cbirth', v.tr('lBirth'), l.birth === '0' ? v.tr('lOff') : birthText(t.born, l.birth, v.lang), l.birth !== '0'],
    ['csex', v.tr('lSex'), l.sex ? sexText(t.sex, true, v.lang) : v.tr('lOff'), l.sex],
  ];
  list.forEach(([id, label, value, on], i) => {
    const r: Rect = { x: x + i * (cw + 6), y, w: cw, h: 46 };
    const col = v.th.series[0]!;
    box(v, r, on ? { fill: withAlpha(col, v.th.dark ? 0.24 : 0.13), stroke: col, width: 2 } : { dash: [4, 3] });
    fitted(v, `${on ? '✓ ' : '✗ '}${label}`, r.x + cw / 2, y + 16, cw - 8, { size: 12, color: v.th.muted, align: 'center' });
    fitted(v, value, r.x + cw / 2, y + 36, cw - 8, { size: 14, weight: 700, align: 'center' });
    v.hit(id, r, `${label}: ${value}`);
  });
  return 46;
}

/** Große Zahl und ein Punkt je Zeile der Befragung. */
function counter(v: View, x: number, y: number, w: number, s: LinkState): number {
  const rows = matching(s.target, s.levels);
  const key = groupKey(s.target, s.levels);
  const n = s.hidden ? '?' : String(rows.length);
  text(v, n, x, y + 27, { size: 30, weight: 700, color: s.hidden ? v.th.muted : rows.length === 1 ? v.th.series[1]! : v.th.text });
  const nw = measure(v, n, 30, 700) + 10;
  fitted(v, v.tr('lWord', { k: n, n: ROWS.length }), x + nw, y + 22, w - nw, { size: 14, weight: 600 });
  const cols = w >= 440 ? 24 : 12;
  const d = Math.min(20, w / cols);
  const top = y + 38;
  ROWS.forEach((r, i) => {
    const hit = !s.hidden && groupKey(r, s.levels) === key;
    const cx = x + (i % cols) * d + d / 2;
    const cy = top + Math.floor(i / cols) * d + d / 2;
    const g = v.g;
    g.save();
    g.beginPath();
    g.arc(cx, cy, d * 0.32, 0, Math.PI * 2);
    g.fillStyle = hit ? v.th.series[rows.length === 1 ? 1 : 0]! : withAlpha(v.th.text, 0.12);
    g.fill();
    if (hit) {
      g.lineWidth = 2;
      g.strokeStyle = v.th.text;
      g.stroke();
    }
    g.restore();
  });
  return 38 + Math.ceil(ROWS.length / cols) * d + 4;
}

export function drawLink(v: View, r: Rect, s: LinkState): void {
  const x = 8;
  const w = r.w - 16;
  const rows = matching(s.target, s.levels);
  const key = groupKey(s.target, s.levels);
  const wide = !v.compact && w >= 640;
  let y = title(v, v.tr('lTitle'), x, w);
  const lw = wide ? Math.round(w * 0.46) : w;
  const t = s.target;
  box(v, { x, y, w: lw, h: 46 });
  text(v, v.tr('lTarget'), x + 10, y + 17, { size: 12, color: v.th.muted });
  fitted(v, `${t.name}: ${t.plz} · ${birthText(t.born, 'd', v.lang)} · ${sexText(t.sex, true, v.lang)}`, x + 10, y + 37, lw - 20, { size: 14, weight: 700 });
  y += 52;
  y += chips(v, x, y, lw, s) + 8;
  // Verdeckt sagt der Zähler nichts; auf dem Handy bekommt die ganze Tabelle den Platz
  if (wide || !s.hidden) y += counter(v, x, y, lw, s) + 6;
  const verdict = linkVerdict(v, s);
  y += banner(v, x, y, lw, verdict.text, verdict.tone) + 6;
  if (!s.hidden) y += paragraph(v, kLine(v, s), x, y, lw, { size: 13, color: v.th.muted }) + 8;

  if (wide) {
    // Vereinsliste als Namensfeld, rechts die ganze Befragung.
    text(v, v.tr('lClub'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 20;
    const cols = 4;
    const cw = (lw - (cols - 1) * 4) / cols;
    const ch = Math.max(20, Math.min(26, (r.h - y - 8) / 6 - 3));
    PEOPLE.forEach((p, i) => {
      const cell: Rect = { x: x + (i % cols) * (cw + 4), y: y + Math.floor(i / cols) * (ch + 3), w: cw, h: ch };
      const on = p.n === t.n;
      box(v, cell, on ? { fill: withAlpha(v.th.series[0]!, 0.2), stroke: v.th.series[0]!, width: 2 } : { radius: 6 });
      fitted(v, p.name, cell.x + cw / 2, cell.y + ch / 2, cw - 4, { size: 12.5, weight: on ? 700 : 400, align: 'center', base: 'middle' });
      v.hit(`p${p.n}`, cell, p.name);
    });
    const rx = x + lw + 14;
    const rw = w - lw - 14;
    let ry = title2(v, v.tr('lSurvey'), rx, 46, rw);
    const rowH = Math.max(15, Math.min(22, (r.h - ry - 32) / ROWS.length));
    grid(v, rx, ry, rw, head(v), SHARES, ROWS.map((q) => cells(v, q, s.levels)), {
      rowH,
      size: 12,
      mark: (i) => (!s.hidden && groupKey(ROWS[i]!, s.levels) === key ? v.th.series[rows.length === 1 ? 1 : 0]! : null),
      dim: (i) => !s.hidden && groupKey(ROWS[i]!, s.levels) !== key,
    });
    return;
  }

  // Schmal: nur die passenden Zeilen (höchstens fünf); verdeckt: alle Zeilen ohne Hervorhebung zum Zählen.
  text(v, v.tr(s.hidden ? 'lSurvey' : 'lMatches'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 20;
  const shown = s.hidden ? ROWS : rows.slice(0, 5);
  const rowH = s.hidden ? Math.max(14, Math.min(22, (r.h - y - 30) / ROWS.length)) : 22;
  y += grid(v, x, y, w, head(v), SHARES, shown.map((q) => cells(v, q, s.levels)), { rowH, size: 12 }) + 4;
  const more = rows.length - shown.length;
  if (more > 0 && !s.hidden) {
    text(v, v.tr('lMore', { n: more }), x, y + 12, { size: 12.5, color: v.th.muted });
    y += 18;
  }
  photos(v, x, y + 6, w, r.h - 4, [
    { key: 'puzzle', caption: 'pPuzzle' },
    { key: 'lupe', caption: 'pLoupe' },
  ]);
}

function title2(v: View, s: string, x: number, y: number, w: number): number {
  fitted(v, s, x, y - 14, w, { size: 13, weight: 700 });
  return y - 6;
}
