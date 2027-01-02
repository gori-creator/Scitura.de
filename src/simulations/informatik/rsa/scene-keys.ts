/**
 * Ansicht „Schlüssel erzeugen“: p und q wählen, n, φ(n), e und d, dazu die
 * Tabelle des erweiterten euklidischen Algorithmus, Zeile für Zeile.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, chip, fitted, paragraph, text, title, type Tone, type View } from './common';
import { photos } from './fill-photos';
import { allowedE, euclidTable, type KeyCheck } from './model';
import { table } from './parts';

export interface KeysState {
  check: KeyCheck;
  step: number;
  hidden: boolean;
}

/** 1 Primzahlen, 2 n, 3 φ(n), 4 e, danach je Schritt eine Tabellenzeile, zuletzt d. */
export function keysLength(check: KeyCheck): number {
  return check.key ? euclidTable(check.e, check.phi).rows.length + 4 : 1;
}

/** Wie viele Tabellenzeilen sind bei diesem Schritt sichtbar? */
export function rowsShown(check: KeyCheck, step: number): number {
  if (!check.key || step < 5) return 0;
  return Math.min(euclidTable(check.e, check.phi).rows.length, step - 3);
}

type Tr = Pick<View, 'tr'>;

export function problemText(v: Tr, c: KeyCheck): string {
  const vars = { p: c.p, q: c.q, e: c.e, phi: c.phi, t: c.detail, n: c.n };
  if (c.problem === 'p-not-prime') return v.tr(c.detail ? 'eNotPrimeP' : 'eSmallP', vars);
  if (c.problem === 'q-not-prime') return v.tr(c.detail ? 'eNotPrimeQ' : 'eSmallQ', vars);
  if (c.problem === 'equal') return v.tr('eEqual', vars);
  if (c.problem === 'too-small') return v.tr('eTooSmall', vars);
  if (c.problem === 'e-range') return v.tr('eRange', { ...vars, max: c.phi - 1 });
  return v.tr('eCoprime', vars);
}

export function keysMessage(v: Tr, s: KeysState): { text: string; tone: Tone } {
  const c = s.check;
  if (c.problem) return { text: problemText(v, c), tone: 'bad' };
  const vars = { p: c.p, q: c.q, n: s.hidden ? '?' : c.n, phi: c.phi, e: c.e, d: c.key!.d, p1: c.p - 1, q1: c.q - 1 };
  if (s.step === 1) return { text: v.tr('kStep1', vars), tone: 'info' };
  if (s.step === 2) return { text: v.tr('kStep2', vars), tone: 'info' };
  if (s.step === 3) return { text: v.tr(s.hidden ? 'kStep3h' : 'kStep3', vars), tone: 'info' };
  if (s.step === 4) return { text: v.tr('kStep4', vars), tone: 'info' };
  const run = euclidTable(c.e, c.phi);
  if (s.step < keysLength(c)) {
    const i = rowsShown(c, s.step) - 1;
    if (i < 2 || s.hidden) return { text: v.tr('kRowStart', vars), tone: 'info' };
    const [a, b, z] = [run.rows[i - 2]!, run.rows[i - 1]!, run.rows[i]!];
    const calc = v.tr('kRow', { r0: a.r, q: b.q!, r1: b.r, r: z.r, t0: a.t < 0 ? v.tr('minus', { x: -a.t }) : a.t, t1: b.t < 0 ? `(${v.tr('minus', { x: -b.t })})` : b.t, t: z.t < 0 ? v.tr('minus', { x: -z.t }) : z.t });
    return { text: calc, tone: 'info' };
  }
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const t = run.rows[run.rows.length - 2]!.t;
  return { text: v.tr(run.added ? 'kDoneAdd' : 'kDone', { ...vars, t: t < 0 ? v.tr('minus', { x: -t }) : t, prod: c.e * c.key!.d, k: (c.e * c.key!.d - 1) / c.phi }), tone: 'ok' };
}

export function drawKeys(v: View, r: Rect, s: KeysState): void {
  const c = s.check;
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.tr('kTitle'), x, w, c.key ? v.tr('stepOf', { i: s.step, n: keysLength(c) }) : '');
  const two = !v.compact && w >= 560;
  const lw = two ? Math.round(w * 0.5) : w;
  // Bei einer ungültigen Wahl alles zeigen, was bis zur Ursache berechenbar ist
  const step = c.key ? s.step : c.problem === 'e-range' || c.problem === 'e-not-coprime' ? 4 : c.problem === 'too-small' ? 3 : 1;
  const bad = c.problem;
  const q = '?';
  const rows: { label: string; value: string; note: string; at: number; bad?: boolean }[] = [
    { label: v.tr('kPrimes'), value: `p = ${c.p}, q = ${c.q}`, note: v.tr('kPrimesNote'), at: 1, bad: bad === 'p-not-prime' || bad === 'q-not-prime' || bad === 'equal' },
    { label: 'n = p · q', value: (bad && step < 2) || s.hidden ? q : String(c.n), note: v.tr('public'), at: 2 },
    { label: 'φ(n) = (p − 1) · (q − 1)', value: (bad && step < 3) || s.hidden ? q : String(c.phi), note: v.tr('secret'), at: 3, bad: bad === 'too-small' },
    { label: v.tr('kE'), value: `e = ${c.e}`, note: v.tr('public'), at: 4, bad: bad === 'e-range' || bad === 'e-not-coprime' },
    { label: v.tr('kD'), value: c.key && !s.hidden && step >= keysLength(c) ? `d = ${c.key.d}` : 'd = ?', note: v.tr('secret'), at: keysLength(c) },
  ];
  const ch = v.compact ? 36 : 46;
  rows.forEach((row, i) => {
    const visible = step >= row.at || row.bad;
    const now = !bad && (step === row.at || (i === 3 && step > 4 && step < keysLength(c)));
    const cell: Rect = { x, y: y + i * ch, w: lw, h: ch - (v.compact ? 3 : 5) };
    const col = row.bad ? v.th.series[1]! : v.th.series[0]!;
    box(v, cell, now || row.bad ? { fill: withAlpha(col, v.th.dark ? 0.24 : 0.12), stroke: col, width: 2 } : {});
    const label = (row.bad ? '✗ ' : '') + row.label;
    const color = visible ? v.th.text : v.th.muted;
    if (v.compact) fitted(v, label, cell.x + 10, cell.y + cell.h / 2, lw * 0.6, { size: 12.5, base: 'middle', color, weight: 600 });
    else {
      fitted(v, label, cell.x + 10, cell.y + cell.h / 2 - 7, lw * 0.62, { size: 12.5, base: 'middle', color, weight: 600 });
      fitted(v, row.note, cell.x + 10, cell.y + cell.h / 2 + 9, lw * 0.55, { size: 12, base: 'middle', color: v.th.muted });
    }
    fitted(v, visible ? row.value : '…', cell.x + lw - 10, cell.y + cell.h / 2, lw * 0.4, { size: 15, weight: 700, mono: true, align: 'right', base: 'middle' });
  });
  y += rows.length * ch + 2;
  const rowCount = c.key ? rowsShown(c, s.step) : 0;
  // Passende e zum Antippen
  if (!s.hidden && (!v.compact || rowCount <= 7) && c.phi > 2 && c.problem !== 'p-not-prime' && c.problem !== 'q-not-prime' && c.problem !== 'equal') {
    const list = allowedE(c.phi, 40).filter((e) => e >= 3).slice(0, v.compact ? 6 : 7);
    if (list.length) {
      text(v, v.tr('kChoose'), x, y + 13, { size: 12.5, color: v.th.muted });
      y += 19;
      const bw = (lw - (list.length - 1) * 5) / list.length;
      list.forEach((e, i) => {
        const cell: Rect = { x: x + i * (bw + 5), y, w: bw, h: v.compact ? 38 : 30 };
        chip(v, cell, String(e), { active: e === c.e, mono: true });
        v.hit(`e${e}`, cell, v.tr('kPickE', { e }));
      });
      y += (v.compact ? 38 : 30) + 8;
    }
  }
  // Tabelle
  const tx = two ? x + lw + 14 : x;
  const tw = two ? w - lw - 14 : w;
  let ty = two ? 34 : y;
  ty += paragraph(v, v.tr('kTable'), tx, ty - 2, tw, { size: 13, weight: 700 }) + 2;
  if (c.key) {
    const run = euclidTable(c.e, c.phi);
    const shown = rowsShown(c, s.step);
    const cells = run.rows.slice(0, shown).map((row, i) => [String(i), s.hidden ? q : String(row.r), s.hidden || row.q === null || i >= shown - 1 ? '–' : String(row.q), s.hidden ? q : row.t < 0 ? `−${-row.t}` : String(row.t)]);
    const final = run.rows.length - 2;
    ty += table(
      v,
      tx,
      ty,
      tw,
      [
        { title: v.tr('kRowNo'), share: 1 },
        { title: v.tr('kRest'), share: 1.4 },
        { title: 'q', share: 1 },
        { title: 't', share: 1.4 },
      ],
      cells.length ? cells : [['…', '…', '…', '…']],
      (i) => (s.hidden || !cells.length ? null : i === final && s.step >= keysLength(c) ? v.th.series[2]! : i === shown - 1 && s.step < keysLength(c) ? v.th.series[0]! : null),
      v.compact ? (cells.length > 9 ? 17 : 19) : 22,
    );
    if (!v.compact || cells.length <= 6) ty += 4 + paragraph(v, v.tr('kInvariant'), tx, ty + 4, tw, { size: 12.5, color: v.th.muted });
  } else ty += paragraph(v, v.tr('kNoTable'), tx, ty, tw, { size: 13, color: v.th.muted }) + 4;
  const msg = keysMessage(v, s);
  let by = two ? Math.max(y, ty + 6) : ty + 8;
  by += banner(v, x, by, w, msg.text, msg.tone) + 8;
  photos(v, x, by, w, r.h - 4, [
    { key: 'zahnraeder', caption: 'pGears' },
    { key: 'rechner', caption: 'pCalc' },
    { key: 'bund', caption: 'pKeys' },
  ]);
}
