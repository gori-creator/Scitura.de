/**
 * Vertiefung „Kleine Zahlen“: Potenzieren auf der Uhr mit n Stunden (RSA mit
 * Übungszahlen) und der Angriff, n in seine beiden Primzahlen zu zerlegen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { applyKey, powerSteps, smallestFactor, type PowerStep, type SmallKeyPair } from '../../../sim-core/info';
import { heading, measure, paragraph, text, type View } from './common';
import { pairOf, TARGETS, type TargetId } from './model';
import { banner, drawKey, drawLock, ownerColor, type Tone } from './scene-parts';
import { drawPower } from './scene-sign';
import { drawTile } from './tiles';

export interface MathState {
  pair: string;
  /** Nachricht als Zahl 0 … n − 1. */
  m: number;
  /** Schritt 1 … e + d + 1. */
  step: number;
  /** Richtung: verschlüsseln (erst e) oder unterschreiben (erst d). */
  way: 'ver' | 'sig';
  hidden: boolean;
}

export interface MathRun {
  key: SmallKeyPair;
  m: number;
  /** Exponenten der ersten und zweiten Hälfte. */
  first: number;
  second: number;
  a: PowerStep[];
  b: PowerStep[];
  /** Ergebnis der ersten Hälfte (Geheimzahl oder Signatur). */
  c: number;
  /** Ergebnis der zweiten Hälfte: wieder m. */
  back: number;
}

/** Kleinste und größte Zahl, die sich verschlüsseln lässt. */
export const clampMessage = (m: number, n: number): number => Math.max(0, Math.min(n - 1, Math.round(Number.isFinite(m) ? m : 0)));

export function mathRun(s: Pick<MathState, 'pair' | 'm' | 'way'>): MathRun {
  const key = pairOf(s.pair);
  const m = clampMessage(s.m, key.n);
  const [first, second] = s.way === 'ver' ? [key.e, key.d] : [key.d, key.e];
  const a = powerSteps(m, first, key.n);
  const c = applyKey(m, first, key.n);
  const b = powerSteps(c, second, key.n);
  return { key, m, first, second, a, b, c, back: applyKey(c, second, key.n) };
}

/** Schritt 1: Aufgabe; danach jede Multiplikation einzeln. */
export const mathLength = (s: Pick<MathState, 'pair' | 'm' | 'way'>): number => {
  const k = pairOf(s.pair);
  return 1 + k.e + k.d;
};

/** Welche Hälfte läuft, und welche Multiplikation ist die aktuelle? */
export function mathAt(run: MathRun, step: number): { half: 0 | 1 | 2; done: number; now: PowerStep | null } {
  const k = Math.max(0, step - 1);
  if (k === 0) return { half: 0, done: 0, now: null };
  if (k <= run.first) return { half: 1, done: k, now: run.a[k - 1]! };
  return { half: 2, done: k - run.first, now: run.b[Math.min(run.second, k - run.first) - 1]! };
}

type Tr = Pick<View, 'tr' | 'fmt'>;

export function mathMessage(v: Tr, s: MathState): { text: string; tone: Tone } {
  const run = mathRun(s);
  const at = mathAt(run, s.step);
  const { n } = run.key;
  const ver = s.way === 'ver';
  if (at.half === 0) return { text: v.tr(ver ? 'mStartVer' : 'mStartSig', { m: run.m, e: run.first, n }), tone: 'info' };
  const st = at.now!;
  const base = at.half === 1 ? run.m : run.c;
  const exp = at.half === 1 ? run.first : run.second;
  // Zweite Hälfte verdeckt: Jede ihrer Zahlen verriete das Ergebnis der ersten
  const calc =
    s.hidden && at.half === 2
      ? v.tr('mCalc', { b: '?', m: '?', p: '?', t: '?', n, r: '?' })
      : st.turns
        ? v.tr(st.turns === 1 ? 'mCalc1' : 'mCalc', { b: st.before, m: base, p: st.product, t: st.turns, n, r: st.after })
        : v.tr('mCalc0', { b: st.before, m: base, p: st.product, n });
  if (at.done < exp) return { text: calc, tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (at.half === 1) return { text: `${calc} ${v.tr(ver ? 'mDoneVer' : 'mDoneSig', { c: run.c })}`, tone: 'info' };
  return { text: `${calc} ${v.tr(ver ? 'mBackVer' : 'mBackSig', { m: run.back })}`, tone: 'ok' };
}

export function drawMath(v: View, r: Rect, s: MathState): void {
  const run = mathRun(s);
  const at = mathAt(run, s.step);
  const { key } = run;
  const x = 8;
  const w = r.w - 16;
  const bob = ownerColor(v, 'bob');
  text(v, v.tr('mTitle'), x, 21, { size: v.compact ? 14 : 16, weight: 700 });
  text(v, v.tr(v.compact ? 'stepShort' : 'stepOf', { i: s.step, n: mathLength(s) }), x + w, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
  // Schlüsselpaar
  let y = 32;
  const kw = (w - 10) / 2;
  const chips: [string, string, boolean][] = [
    [v.tr('mPub'), `n = ${key.n}, e = ${key.e}`, true],
    [v.tr('mPriv'), `n = ${key.n}, d = ${key.d}`, false],
  ];
  const active = at.half === 0 ? -1 : (at.half === 1) === (s.way === 'ver') ? 0 : 1;
  chips.forEach(([label, value, open], i) => {
    const cx = x + i * (kw + 10);
    const g = v.g;
    g.save();
    roundRect(g, cx, y, kw, 42, 9);
    g.fillStyle = withAlpha(bob, active === i ? 0.24 : 0.07);
    g.fill();
    g.strokeStyle = active === i ? bob : withAlpha(v.th.text, 0.22);
    g.lineWidth = active === i ? 2.5 : 1;
    g.stroke();
    g.restore();
    if (open) drawLock(v, cx + 19, y + 21, 24, bob, true);
    else drawKey(v, cx + 19, y + 21, 24, bob);
    text(v, label, cx + 37, y + 16, { size: 12, color: v.th.muted });
    text(v, value, cx + 37, y + 33, { size: v.compact ? 13 : 14.5, weight: 700, mono: true });
  });
  y += 50;

  const rad = v.compact ? 112 : 150;
  const cx = v.compact ? r.w / 2 : x + rad + 6;
  const cy = y + rad + 4;
  drawClock(v, cx, cy, rad, run, at, s.hidden);
  const px = v.compact ? x : cx + rad + 26;
  const pw = v.compact ? w : r.w - 8 - px;
  let py = v.compact ? cy + rad + 10 : y;
  // Beide Hälften als Rechnung
  const ver = s.way === 'ver';
  const rows: { label: string; sum: string; res: number; half: 1 | 2; exp: number }[] = [
    { label: v.tr(ver ? 'mEnc' : 'mSign'), sum: `${run.m}^${run.first} mod ${key.n}`, res: run.c, half: 1, exp: run.first },
    { label: v.tr(ver ? 'mDec' : 'mVerify'), sum: `${!s.hidden && (at.half === 2 || (at.half === 1 && at.done === run.first)) ? run.c : '?'}^${run.second} mod ${key.n}`, res: run.back, half: 2, exp: run.second },
  ];
  for (const row of rows) {
    const finished = at.half > row.half || (at.half === row.half && at.done === row.exp);
    text(v, row.label, px, py + 13, { size: 12.5, weight: 700, color: v.th.muted });
    drawPower(v, `${row.sum} = ${finished && !s.hidden ? row.res : '?'}`, px, py + 34, v.compact ? 15 : 18, at.half === row.half ? v.th.text : v.th.muted);
    py += v.compact ? 42 : 48;
  }
  // Letzte Multiplikationen
  const list = at.half === 2 ? run.b : run.a;
  const base = at.half === 2 ? run.c : run.m;
  const lines = v.compact ? 3 : 6;
  if (at.half) {
    heading(v, v.tr('mSteps'), px, py + 11);
    py += 17;
    const from = Math.max(0, at.done - lines);
    list.slice(from, at.done).forEach((st, i) => {
      const now = from + i === at.done - 1;
      const last = st.exp === (at.half === 1 ? run.first : run.second);
      text(v, `${st.exp}.`, px + 20, py + 14, { size: 12.5, align: 'right', color: v.th.muted });
      const sum = s.hidden && at.half === 2 ? '? · ? = ? → ?' : `${st.before} · ${base} = ${st.product} → ${last && s.hidden ? '?' : st.after}`;
      text(v, sum, px + 28, py + 14, { size: 13.5, weight: now ? 700 : 400, mono: true, color: now ? v.th.text : v.th.muted });
      py += 19;
    });
  } else py += paragraph(v, v.tr('mWhat'), px, py + 4, pw, { size: v.compact ? 13 : 13.5, maxLines: 7 });
  const msg = mathMessage(v, s);
  if (v.compact) {
    banner(v, x, Math.max(py + 10, cy + rad + 172), w, msg.text, msg.tone);
    return;
  }
  const by = cy + rad + 12;
  // Freier Platz rechts unten: Uhr als Bild
  if (by - py > 100) drawTile(v, { x: px, y: py + 10, w: Math.min(pw, 210), h: by - py - 22 }, 'uhr', v.tr('tileClock'));
  banner(v, x, by, w, msg.text, msg.tone, Math.min(60, r.h - by - 4));
}

/** Uhr mit n Stunden: Start-, Zwischen- und Zielwert. */
function drawClock(v: View, cx: number, cy: number, rad: number, run: MathRun, at: ReturnType<typeof mathAt>, hidden: boolean): void {
  const g = v.g;
  const { n } = run.key;
  const pos = (k: number, q: number) => {
    const a = (2 * Math.PI * k) / n - Math.PI / 2;
    return { x: cx + q * Math.cos(a), y: cy + q * Math.sin(a) };
  };
  const col = v.th.series[at.half === 2 ? 4 : 0]!;
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.text, 0.03);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.5;
  g.stroke();
  const every = n <= 24 ? 1 : n <= 40 ? (rad < 130 ? 3 : 1) : n <= 60 ? 5 : 5;
  for (let k = 0; k < n; k++) {
    const big = k % every === 0;
    const [a, b] = [pos(k, rad), pos(k, rad - (big ? 8 : 4))];
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
  }
  g.restore();
  const now = at.now;
  // Letzter Schritt der ersten Hälfte: Der Rest ist die gesuchte Zahl
  const secret = hidden && at.half === 1 && at.done === run.first;
  const marks = new Set(!now ? [run.m] : hidden && at.half === 2 ? [] : secret ? [now.before] : [now.before, now.after]);
  for (let k = 0; k < n; k++) {
    if (k % every && !marks.has(k)) continue;
    const near = !marks.has(k) && [...marks].some((q) => Math.min(Math.abs(q - k), n - Math.abs(q - k)) * ((2 * Math.PI * (rad - 19)) / n) < 17);
    if (near) continue;
    const q = pos(k, rad - 19);
    text(v, String(k), q.x, q.y, { size: marks.has(k) ? 13 : 11, weight: marks.has(k) ? 700 : 400, align: 'center', base: 'middle', color: marks.has(k) ? v.th.text : v.th.muted });
  }
  const inner = rad - 34;
  const dot = (k: number, color: string, solid: boolean) => {
    const q = pos(k, inner);
    g.save();
    g.beginPath();
    g.arc(q.x, q.y, 7, 0, Math.PI * 2);
    g.fillStyle = solid ? color : v.th.bg;
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 2.5;
    g.stroke();
    g.restore();
  };
  if (!now) {
    dot(run.m, v.th.series[0]!, true);
    text(v, v.tr('mClock', { n }), cx, cy - 6, { size: 13, weight: 700, align: 'center', color: v.th.muted });
    text(v, v.tr('mClock2', { k: n - 1 }), cx, cy + 12, { size: 12, align: 'center', color: v.th.muted });
    return;
  }
  if (hidden && at.half === 2) {
    // Weder Punkte noch Weg: Schon die Lage verriete das Zwischenergebnis
    text(v, `? mod ${n} = ?`, cx, cy, { size: 13.5, weight: 700, mono: true, align: 'center', base: 'middle' });
    return;
  }
  // Volle Runden als Spirale andeuten, dann bis zum Rest
  const [a, b] = [pos(now.before, inner), pos(now.after, inner)];
  if (!secret) {
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.quadraticCurveTo(cx + (a.x + b.x - 2 * cx) * 0.12, cy + (a.y + b.y - 2 * cy) * 0.12, b.x, b.y);
    g.stroke();
    g.restore();
  }
  dot(now.before, col, false);
  if (!secret) dot(now.after, col, true);
  // Verdeckt ohne Rundenzahl: Aus ihr ließe sich der Rest einfach abziehen
  const lab = secret ? `${v.fmt.num(now.product, 0)} mod ${n} = ?` : `${v.fmt.num(now.product, 0)} = ${now.turns} · ${n} + ${now.after}`;
  const size = rad < 130 ? 12 : 13.5;
  const lw = measure(v, lab, size, 700, true);
  g.save();
  roundRect(g, cx - lw / 2 - 6, cy - 12, lw + 12, 24, 6);
  g.fillStyle = withAlpha(v.th.bg, 0.92);
  g.fill();
  g.restore();
  text(v, lab, cx, cy, { size, weight: 700, mono: true, align: 'center', base: 'middle' });
}

/* ------------------------------------------------------------------ */
/* Angriff: n zerlegen                                                 */
/* ------------------------------------------------------------------ */

export interface AttackState {
  target: string;
  hidden: boolean;
}

export const TARGET_IDS = ['33', '323', '10403', '1022117', '100160063'] as const satisfies readonly TargetId[];

/** Versuche beim Teilen durch 2, 3, 5, 7 … bis zum kleineren Primfaktor. */
export function attackRow(id: TargetId): { n: number; p: number; q: number; tries: number; digits: number } {
  const [p, q] = TARGETS[id];
  return { n: p * q, p, q, tries: smallestFactor(p * q).tries, digits: String(p * q).length };
}

export function attackMessage(v: Tr, s: AttackState): string {
  if (s.hidden) return v.tr('guess');
  const a = attackRow((s.target in TARGETS ? s.target : '33') as TargetId);
  return v.tr('aMsg', { n: v.fmt.num(a.n, 0), p: v.fmt.num(a.p, 0), q: v.fmt.num(a.q, 0), t: v.fmt.num(a.tries, 0) });
}

export function drawAttack(v: View, r: Rect, s: AttackState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  text(v, v.tr('aTitle'), x, y + 15, { size: v.compact ? 14 : 16, weight: 700 });
  y += 24;
  y += paragraph(v, v.tr('aIntro'), x, y, w, { size: 13, color: v.th.muted, maxLines: 5 }) + 8;
  const rows = TARGET_IDS.map((id) => ({ id, ...attackRow(id) }));
  const max = Math.log10(rows[rows.length - 1]!.tries + 1);
  const c1 = v.compact ? 0.33 : 0.2;
  const c2 = v.compact ? 0.68 : 0.42;
  text(v, 'n', x + 8, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  text(v, v.tr('aFactors'), x + w * c1, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  text(v, v.tr('aTries'), x + w * c2, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 20;
  const g = v.g;
  const rh = v.compact ? 48 : 40;
  for (const row of rows) {
    const on = row.id === s.target;
    const cell: Rect = { x, y, w, h: rh - 4 };
    g.save();
    roundRect(g, cell.x, cell.y, cell.w, cell.h, 8);
    g.fillStyle = on ? withAlpha(v.th.series[1]!, v.th.dark ? 0.22 : 0.1) : withAlpha(v.th.text, 0.035);
    g.fill();
    g.strokeStyle = on ? v.th.series[1]! : withAlpha(v.th.text, 0.15);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    g.restore();
    const my = y + (rh - 4) / 2;
    const size = v.compact ? 12 : 14;
    text(v, v.fmt.num(row.n, 0), x + 8, my, { size, weight: 700, base: 'middle', mono: true });
    text(v, s.hidden ? '? · ?' : `${v.fmt.num(row.p, 0)} · ${v.fmt.num(row.q, 0)}`, x + w * c1, my, { size, base: 'middle', mono: true });
    const tx = x + w * c2;
    text(v, s.hidden ? '?' : v.fmt.num(row.tries, 0), tx, v.compact ? my - 6 : my, { size, base: 'middle', mono: true });
    const bx = v.compact ? tx : tx + 80;
    const bw = x + w - 10 - bx;
    roundRect(g, bx, v.compact ? my + 6 : my - 5, s.hidden ? 4 : Math.max(4, (bw * Math.log10(row.tries + 1)) / max), v.compact ? 7 : 10, 3);
    g.save();
    g.fillStyle = withAlpha(v.th.series[1]!, 0.7);
    g.fill();
    g.restore();
    v.hit(`num${row.id}`, cell, v.tr('aRow', { n: v.fmt.num(row.n, 0) }));
    y += rh;
  }
  y += 2 + paragraph(v, v.tr('aScale'), x, y, w, { size: 12, color: v.th.muted, maxLines: 2 }) + 6;
  const tw = v.compact ? 0 : 200;
  if (tw) drawTile(v, { x, y, w: tw, h: r.h - y - 4 }, 'chip', v.tr('tileChip'));
  const bx = x + (tw ? tw + 14 : 0);
  const bw = w - (bx - x);
  y += banner(v, bx, y, bw, attackMessage(v, s), 'info') + 8;
  y += paragraph(v, v.tr('aReal'), bx, y, bw, { size: v.compact ? 13 : 13.5, maxLines: 6 }) + 8;
  if (!tw && r.h - y > 76) drawTile(v, { x, y, w, h: r.h - y - 4 }, 'chip', v.tr('tileChip'));
}
