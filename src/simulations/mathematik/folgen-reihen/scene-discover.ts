/**
 * Ansicht „Entdecken“: Ein Muster wächst Figur für Figur. Darunter stehen die
 * explizite und die rekursive Vorschrift und eine Wertetabelle.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, formulaBox, formulaHeight, panel, stack, text, titleRow, type Message, type View } from './common';
import { CIRCLE_ANGLES, PATTERN_MAX, patternTerm, patternTerms, type PatternId } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles, type ImageKey } from './tiles';

export interface DiscoverState {
  id: PatternId;
  n: number;
}

export const PATTERN_NAMES: Record<PatternId, [string, string]> = {
  dreieck: ['Dreieckszahlen', 'Triangular numbers'],
  quadrat: ['Quadratzahlen', 'Square numbers'],
  rechteck: ['Rechteckzahlen', 'Rectangle numbers'],
  hoelzer: ['Streichholzquadrate', 'Matchstick squares'],
  tische: ['Plätze an Tischen', 'Seats at tables'],
  doppel: ['Verdoppeln', 'Doubling'],
  fibonacci: ['Fibonacci-Zahlen', 'Fibonacci numbers'],
  kreis: ['Kreisgebiete', 'Regions in a circle'],
};

/** Explizite und rekursive Vorschrift im Formelsatz. */
export const EXPLICIT: Record<PatternId, [string, string]> = {
  dreieck: ['$a_n = \\f{n·(n + 1)}{2}$', '$a_n = \\f{n·(n + 1)}{2}$'],
  quadrat: ['$a_n = n^2$', '$a_n = n^2$'],
  rechteck: ['$a_n = n·(n + 1)$', '$a_n = n·(n + 1)$'],
  hoelzer: ['$a_n = 3n + 1$', '$a_n = 3n + 1$'],
  tische: ['$a_n = 2n + 2$', '$a_n = 2n + 2$'],
  doppel: ['$a_n = 2^{n−1}$', '$a_n = 2^{n−1}$'],
  fibonacci: ['einfache Formel fehlt (Binet: mit √5)', 'no simple formula (Binet: uses √5)'],
  kreis: ['$a_n = \\f{n(n−1)(n−2)(n−3)}{24} + \\f{n(n−1)}{2} + 1$', '$a_n = \\f{n(n−1)(n−2)(n−3)}{24} + \\f{n(n−1)}{2} + 1$'],
};
export const RECURSIVE: Record<PatternId, [string, string]> = {
  dreieck: ['$a_1 = 1$,  $a_n = a_{n−1} + n$', '$a_1 = 1$,  $a_n = a_{n−1} + n$'],
  quadrat: ['$a_1 = 1$,  $a_n = a_{n−1} + 2n − 1$', '$a_1 = 1$,  $a_n = a_{n−1} + 2n − 1$'],
  rechteck: ['$a_1 = 2$,  $a_n = a_{n−1} + 2n$', '$a_1 = 2$,  $a_n = a_{n−1} + 2n$'],
  hoelzer: ['$a_1 = 4$,  $a_n = a_{n−1} + 3$', '$a_1 = 4$,  $a_n = a_{n−1} + 3$'],
  tische: ['$a_1 = 4$,  $a_n = a_{n−1} + 2$', '$a_1 = 4$,  $a_n = a_{n−1} + 2$'],
  doppel: ['$a_1 = 1$,  $a_n = 2·a_{n−1}$', '$a_1 = 1$,  $a_n = 2·a_{n−1}$'],
  fibonacci: ['$a_1 = a_2 = 1$,  $a_n = a_{n−1} + a_{n−2}$', '$a_1 = a_2 = 1$,  $a_n = a_{n−1} + a_{n−2}$'],
  kreis: ['kein „immer doppelt so viele“', 'no “always twice as many”'],
};

const TILES: Record<PatternId, [ImageKey, ImageKey]> = {
  dreieck: ['kegel', 'teller'],
  quadrat: ['fliesen', 'schokolade'],
  rechteck: ['kino', 'ziegel'],
  hoelzer: ['hoelzer', 'bausteine'],
  tische: ['tische', 'perlen'],
  doppel: ['petrischale', 'reisbrett'],
  fibonacci: ['kaninchen', 'zapfen'],
  kreis: ['sonnenblume', 'notizblock'],
};

export const nOf = (s: DiscoverState): number => Math.max(1, Math.min(PATTERN_MAX[s.id], s.n));

export function discoverMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: DiscoverState): Message {
  const n = nOf(s);
  if (v.veiled) return { tone: 'info', text: v.say(`Figur Nr. ${n}: Zähle oder rechne selbst und finde eine Vorschrift.`, `Figure no. ${n}: count or calculate yourself and find a rule.`) };
  if (s.id === 'kreis')
    return n >= 6
      ? { tone: 'no', text: v.say('1, 2, 4, 8, 16 – und dann 31, nicht 32. Aus wenigen Gliedern folgt kein eindeutiges Gesetz.', '1, 2, 4, 8, 16 – and then 31, not 32. A few terms do not fix a unique rule.') }
      : { tone: 'info', text: v.say('Sieht nach Verdoppeln aus: 1, 2, 4, 8 … Gehe weiter bis zu 6 Punkten und prüfe.', 'It looks like doubling: 1, 2, 4, 8 … Go on to 6 points and check.') };
  if (s.id === 'fibonacci') return { tone: 'info', text: v.say('Jedes Glied ist die Summe der beiden davor. Ohne die zwei Startwerte liegt die Folge nicht fest.', 'Each term is the sum of the two before. Without the two starting values the sequence is not fixed.') };
  return { tone: 'ok', text: v.say(`Explizit: a${sub(n)} direkt aus n. Rekursiv: Schritt für Schritt aus dem Vorgänger – und mit Startwert.`, `Explicit: a${sub(n)} straight from n. Recursive: step by step from the previous term – with a starting value.`) };
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
const sub = (n: number): string => [...String(n)].map((c) => SUB[Number(c)]).join('');

export function discoverResult(v: Pick<View, 'say' | 'fmt'>, s: DiscoverState): string {
  const n = nOf(s);
  return `a${sub(n)} = ${v.fmt.num(patternTerm(s.id, n), 0)}`;
}

export function drawDiscover(v: View, r: Rect, s: DiscoverState): void {
  const n = nOf(s);
  titleRow(v, v.say(...PATTERN_NAMES[s.id]), r.w, `n = ${n}`);
  const bottom = footer(v, r, discoverMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.id]);

  const shown = v.compact ? Math.min(n, 5) : Math.min(n, 8);
  const [upper, table] = stack(main, tableHeight(2) + 4, 0.3);
  const lines = v.veiled ? [v.say('Vorschrift: finde sie selbst', 'Rule: find it yourself')] : [EXPLICIT[s.id][v.lang === 'en' ? 1 : 0], RECURSIVE[s.id][v.lang === 'en' ? 1 : 0]];
  const fh = formulaHeight(v, main.w, lines, 15);
  const fig: Rect = { x: upper.x, y: upper.y, w: upper.w, h: upper.h - fh - 6 };
  panel(v, fig, 0.025);
  figure(v, { x: fig.x + 10, y: fig.y + 10, w: fig.w - 20, h: fig.h - 20 }, s.id, n);
  formulaBox(v, upper.x, fig.y + fig.h + 6, upper.w, lines, 15);

  // Die letzten Glieder bis n
  const first = n - shown + 1;
  const terms = patternTerms(s.id, n);
  drawTable(v, table, {
    head: ['n', ...Array.from({ length: shown }, (_, i) => String(first + i))],
    rows: [['aₙ', ...Array.from({ length: shown }, (_, i) => (v.veiled ? '?' : v.fmt.num(terms[first + i - 1]!, 0)))]],
    widths: [1, ...Array.from({ length: shown }, () => 1)],
    cell: [0, shown],
  });
}

/* ---------------- Figuren ---------------- */

function disc(v: View, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.restore();
}

export function figure(v: View, r: Rect, id: PatternId, n: number): void {
  if (id === 'dreieck' || id === 'quadrat' || id === 'rechteck') dots(v, r, id, n);
  else if (id === 'doppel') doubling(v, r, n);
  else if (id === 'hoelzer') matches(v, r, n);
  else if (id === 'tische') tables(v, r, n);
  else if (id === 'fibonacci') squares(v, r, n);
  else circle(v, r, n);
}

/** Punktmuster; die zuletzt hinzugekommenen Punkte sind andersfarbig. */
function dots(v: View, r: Rect, id: 'dreieck' | 'quadrat' | 'rechteck', n: number): void {
  const cols = id === 'rechteck' ? n + 1 : n;
  const d = Math.min(r.w / cols, r.h / n, 44);
  const x0 = r.x + (r.w - cols * d) / 2;
  const y0 = r.y + (r.h - n * d) / 2;
  const old = v.th.series[0]!;
  const fresh = v.th.series[1]!;
  for (let row = 0; row < n; row++) {
    const len = id === 'dreieck' ? row + 1 : cols;
    for (let col = 0; col < len; col++) {
      const isNew = id === 'dreieck' ? row === n - 1 : id === 'quadrat' ? row === n - 1 || col === n - 1 : row === n - 1 || col === n;
      disc(v, x0 + (col + 0.5) * d, y0 + (row + 0.5) * d, Math.max(2.5, d * 0.34), isNew ? fresh : old);
    }
  }
}

/** 2ⁿ⁻¹ Punkte; die zweite Hälfte ist die Kopie der ersten. */
function doubling(v: View, r: Rect, n: number): void {
  const total = 2 ** (n - 1);
  const cols = 2 ** Math.ceil((n - 1) / 2);
  const rows = total / cols;
  const d = Math.min(r.w / cols, r.h / rows, 44);
  const x0 = r.x + (r.w - cols * d) / 2;
  const y0 = r.y + (r.h - rows * d) / 2;
  for (let i = 0; i < total; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const copy = n > 1 && i >= total / 2;
    disc(v, x0 + (col + 0.5) * d, y0 + (row + 0.5) * d, Math.max(2.5, d * 0.34), copy ? v.th.series[1]! : v.th.series[0]!);
  }
}

/** n Quadrate in einer Reihe aus 3n + 1 Hölzern. */
function matches(v: View, r: Rect, n: number): void {
  const d = Math.min((r.w - 8) / n, r.h * 0.7, 90);
  const x0 = r.x + (r.w - n * d) / 2;
  const y0 = r.y + (r.h - d) / 2;
  const g = v.g;
  const stick = (ax: number, ay: number, bx: number, by: number, fresh: boolean) => {
    const dx = (bx - ax) * 0.07;
    const dy = (by - ay) * 0.07;
    g.save();
    g.lineCap = 'round';
    g.lineWidth = Math.max(3, Math.min(7, d * 0.08));
    g.strokeStyle = fresh ? v.th.series[1]! : v.th.series[3]!;
    g.beginPath();
    g.moveTo(ax + dx, ay + dy);
    g.lineTo(bx - dx, by - dy);
    g.stroke();
    g.restore();
    disc(v, bx - dx, by - dy, Math.max(2.5, Math.min(5, d * 0.06)), v.th.series[0]!);
  };
  stick(x0, y0 + d, x0, y0, false);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * d;
    const fresh = i === n - 1 && n > 1;
    stick(x, y0, x + d, y0, fresh);
    stick(x, y0 + d, x + d, y0 + d, fresh);
    stick(x + d, y0 + d, x + d, y0, fresh);
  }
}

/** n Tische in einer Reihe: oben und unten je ein Platz, dazu die beiden Enden. */
function tables(v: View, r: Rect, n: number): void {
  const d = Math.min(r.w / (n + 1.2), r.h / 3, 70);
  const x0 = r.x + (r.w - n * d) / 2;
  const cy = r.y + r.h / 2;
  const g = v.g;
  const seat = (x: number, y: number, fresh: boolean) => disc(v, x, y, d * 0.23, fresh ? v.th.series[1]! : v.th.series[0]!);
  for (let i = 0; i < n; i++) {
    g.save();
    g.fillStyle = withAlpha(v.th.series[3]!, 0.5);
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = 1.5;
    g.fillRect(x0 + i * d + 1, cy - d * 0.36, d - 2, d * 0.72);
    g.strokeRect(x0 + i * d + 1, cy - d * 0.36, d - 2, d * 0.72);
    g.restore();
    const fresh = i === n - 1 && n > 1;
    seat(x0 + (i + 0.5) * d, cy - d * 0.66, fresh);
    seat(x0 + (i + 0.5) * d, cy + d * 0.66, fresh);
  }
  seat(x0 - d * 0.3, cy, false);
  seat(x0 + n * d + d * 0.3, cy, false);
}

/** Quadrate mit den Seitenlängen 1, 1, 2, 3, 5, … zur Spirale gelegt. */
function squares(v: View, r: Rect, n: number): void {
  const list: { x: number; y: number; s: number }[] = [];
  let x0 = 0;
  let y0 = 0;
  let x1 = 0;
  let y1 = 0;
  for (let i = 1; i <= n; i++) {
    const s = patternTerm('fibonacci', i);
    let x = 0;
    let y = 0;
    if (i > 1) {
      const side = (i - 2) % 4;
      if (side === 0) [x, y] = [x1, y0];
      else if (side === 1) [x, y] = [x1 - s, y1];
      else if (side === 2) [x, y] = [x0 - s, y1 - s];
      else [x, y] = [x0, y0 - s];
    }
    list.push({ x, y, s });
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x + s);
    y1 = Math.max(y1, y + s);
  }
  const k = Math.min(r.w / (x1 - x0), r.h / (y1 - y0), 56);
  const ox = r.x + (r.w - (x1 - x0) * k) / 2 - x0 * k;
  const oy = r.y + (r.h - (y1 - y0) * k) / 2 - y0 * k;
  const g = v.g;
  list.forEach((q, i) => {
    const col = i === list.length - 1 ? v.th.series[1]! : v.th.series[0]!;
    g.save();
    g.fillStyle = withAlpha(col, 0.14 + (i % 2) * 0.1);
    g.fillRect(ox + q.x * k, oy + q.y * k, q.s * k, q.s * k);
    g.strokeStyle = col;
    g.lineWidth = 1.4;
    g.strokeRect(ox + q.x * k, oy + q.y * k, q.s * k, q.s * k);
    g.restore();
    const label = String(q.s);
    if (q.s * k >= 18) text(v, label, ox + (q.x + q.s / 2) * k, oy + (q.y + q.s / 2) * k, { size: Math.min(18, Math.max(11, q.s * k * 0.34)), align: 'center', base: 'middle', weight: 700 });
  });
}

/** Punkte auf dem Kreis mit allen Sehnen; die Gebiete lassen sich abzählen. */
function circle(v: View, r: Rect, n: number): void {
  const R = Math.max(20, Math.min(r.w, r.h) / 2 - 8);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const g = v.g;
  const pts = CIRCLE_ANGLES.slice(0, n).map((a) => [cx + R * Math.cos((a * Math.PI) / 180), cy + R * Math.sin((a * Math.PI) / 180)] as const);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.1);
  g.fill();
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2;
  g.stroke();
  g.lineWidth = 1.3;
  g.strokeStyle = v.th.text;
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      g.beginPath();
      g.moveTo(pts[i]![0], pts[i]![1]);
      g.lineTo(pts[j]![0], pts[j]![1]);
      g.stroke();
    }
  g.restore();
  for (const [x, y] of pts) disc(v, x, y, 5, v.th.series[1]!);
}
