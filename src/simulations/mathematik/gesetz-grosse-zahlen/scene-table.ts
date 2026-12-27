/** Ansicht „Eine Versuchsreihe“: Gegenstände rollen auf den Tisch, große Zählkarte und Säulen. */
import { drawCard, drawImageFit, ease, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import type { ExperimentId } from './model';
import { box, card, drawDie, glue, label, para, PIPS, type View } from './ui';

/** Ein geworfener Gegenstand auf dem Tisch. */
export interface Piece {
  outcome: number;
  /** laufende Nummer des Wurfs ab 1 */
  nr: number;
  /** Beginn der Bewegung (ms, `performance.now`) */
  born: number;
}

export const PIECES = 12;
export const ROLL_MS = 700;

export function drawTableTop(v: View, r: Rect): Rect {
  const g = v.g;
  const b: Rect = { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 10 };
  g.save();
  roundRect(g, b.x, b.y, b.w, b.h, 16);
  g.clip();
  const table = v.image('table');
  if (table) {
    drawImageFit(g, table, b, 'cover');
    if (v.th.dark) {
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(b.x, b.y, b.w, b.h);
    }
  } else {
    const grad = g.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
    grad.addColorStop(0, v.th.dark ? '#1e4d3a' : '#3f8f6b');
    grad.addColorStop(1, v.th.dark ? '#123426' : '#2c6e50');
    g.fillStyle = grad;
    g.fillRect(b.x, b.y, b.w, b.h);
  }
  g.restore();
  return b;
}

export function drawCoinPiece(v: View, cx: number, cy: number, size: number, outcome: number, squash = 1): void {
  if (size <= 2) return;
  const g = v.g;
  const img = v.image(outcome === 0 ? 'coinHead' : 'coinTail');
  g.save();
  g.translate(cx, cy);
  g.scale(1, Math.max(0.08, squash));
  g.shadowColor = 'rgba(0,0,0,0.45)';
  g.shadowBlur = size * 0.12;
  g.shadowOffsetY = size * 0.07;
  g.beginPath();
  g.arc(0, 0, size / 2, 0, Math.PI * 2);
  g.fillStyle = '#c9a227';
  g.fill();
  g.shadowColor = 'transparent';
  if (img) {
    g.clip();
    drawImageFit(g, img, { x: -size / 2, y: -size / 2, w: size, h: size }, 'cover');
  } else {
    g.lineWidth = size * 0.05;
    g.strokeStyle = '#a07818';
    g.beginPath();
    g.arc(0, 0, size * 0.41, 0, Math.PI * 2);
    g.stroke();
    label(v, outcome === 0 ? '★' : '1', 0, size * 0.14, size, { size: size * 0.42, weight: 800, color: '#6b4d0c', align: 'center' });
  }
  g.restore();
}

export function drawTackPiece(v: View, cx: number, cy: number, size: number, outcome: number, rotation = 0): void {
  if (size <= 2) return;
  const g = v.g;
  const img = v.image(outcome === 0 ? 'tackUp' : 'tackSide');
  g.save();
  g.translate(cx, cy);
  g.rotate(rotation);
  if (img) drawImageFit(g, img, { x: -size / 2, y: -size / 2, w: size, h: size }, 'contain');
  else {
    g.lineCap = 'round';
    g.strokeStyle = '#e9ecef';
    g.lineWidth = size * 0.07;
    g.beginPath();
    if (outcome === 0) {
      g.moveTo(0, size * 0.18);
      g.lineTo(0, -size * 0.38);
    } else {
      g.moveTo(-size * 0.05, -size * 0.04);
      g.lineTo(size * 0.42, size * 0.16);
    }
    g.stroke();
    g.fillStyle = v.th.series[1]!;
    g.beginPath();
    if (outcome === 0) g.ellipse(0, size * 0.22, size * 0.34, size * 0.13, 0, 0, Math.PI * 2);
    else g.ellipse(-size * 0.14, -size * 0.08, size * 0.11, size * 0.3, -0.4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function drawPiece(v: View, exp: ExperimentId, x: number, y: number, size: number, outcome: number, rot = 0, squash = 1): void {
  if (exp === 'die') drawDie(v, x, y, size, outcome + 1, rot);
  else if (exp === 'coin') drawCoinPiece(v, x, y, size, outcome, squash);
  else drawTackPiece(v, x, y, size * 1.35, outcome, rot);
}

/**
 * wuerfel.webp (338 × 312): Würfel ohne Augen, schräg von vorn. Die beiden
 * Seitenflächen als Parallelogramme (Mitte, halbe Achsen u und v in Bildpixeln).
 */
const DIE_FACES = [
  { c: [100, 175], u: [84, 12], v: [-1, 113] },
  { c: [258, 171], u: [66, -13], v: [1.5, 114] },
] as const;
/** Benachbarte Augenzahl für die rechte Seitenfläche (nie die Gegenseite). */
const SIDE_FACE: Record<number, number> = { 1: 2, 2: 3, 3: 1, 4: 5, 5: 6, 6: 4 };

/** Rollender Würfel: Foto, die Augen perspektivisch auf beide Seitenflächen. */
function drawDiePhoto(v: View, img: HTMLImageElement, cx: number, cy: number, size: number, face: number, rotation: number): void {
  const g = v.g;
  const h = size * 1.12;
  const k = h / 312;
  g.save();
  g.translate(cx, cy);
  g.rotate(rotation);
  g.drawImage(img, -169 * k, -156 * k, 338 * k, h);
  g.translate(-169 * k, -156 * k);
  [face, SIDE_FACE[face]!].forEach((f, i) => {
    const { c, u, v: w } = DIE_FACES[i]!;
    g.save();
    g.transform(u[0] * k, u[1] * k, w[0] * k, w[1] * k, c[0] * k, c[1] * k);
    g.fillStyle = f === 1 ? '#c92a2a' : '#1f2733';
    for (const [x, y] of PIPS[f] ?? []) {
      g.beginPath();
      g.arc(x * 0.5, y * 0.5, f === 1 ? 0.24 : 0.17, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  });
  g.restore();
}

export interface TableState {
  exp: ExperimentId;
  pieces: readonly Piece[];
  /** Ergebnis, das als Treffer zählt */
  event: number;
  total: number;
  now: number;
  still: boolean;
  names: readonly string[];
}

/** Tisch mit den letzten Würfen; gibt zurück, ob noch etwas rollt. */
export function drawTable(v: View, r: Rect, s: TableState): boolean {
  const b = drawTableTop(v, r);
  const g = v.g;
  if (!s.pieces.length) {
    para(v, v.say('Wirf, um zu beginnen.', 'Throw to start.'), b.x + 10, b.y + b.h - 34, b.w - 20, { size: 14, weight: 700, color: '#ffffff', align: 'center' });
    const size = Math.min(b.w, b.h) * 0.36;
    drawPiece(v, s.exp, b.x + b.w * 0.5, b.y + b.h * 0.45, size, s.exp === 'die' ? s.event : 0, -0.2);
    return false;
  }
  const cols = b.w / Math.max(1, b.h) > 2.1 ? 6 : 4;
  const rows = PIECES / cols;
  const foot = 24;
  const cw = (b.w - 16) / cols;
  const ch = (b.h - foot - 8) / rows;
  const size = Math.max(4, Math.min(cw, ch) * 0.76);
  let moving = false;
  for (const piece of s.pieces) {
    const slot = (piece.nr - 1) % PIECES;
    const rnd = seededRandom(piece.nr * 613 + 11);
    rnd();
    const tx = b.x + 8 + (slot % cols) * cw + cw / 2 + (rnd() - 0.5) * cw * 0.18;
    const ty = b.y + 6 + Math.floor(slot / cols) * ch + ch / 2 + (rnd() - 0.5) * ch * 0.14;
    const rest = (rnd() - 0.5) * (s.exp === 'coin' ? 0.3 : 0.55);
    const t = s.still ? 1 : Math.max(0, Math.min(1, (s.now - piece.born) / ROLL_MS));
    if (t < 1) moving = true;
    if (s.now < piece.born && !s.still) continue;
    const e = ease.outCubic(t);
    const x = b.x + size / 2 + (tx - b.x - size / 2) * e;
    const y = b.y + b.h * 0.5 + (ty - b.y - b.h * 0.5) * e - Math.abs(Math.sin(t * Math.PI * 2.5)) * size * 0.45 * (1 - t);
    const shownOutcome = t < 0.75 && s.exp === 'die' ? (piece.outcome + Math.floor(t * 14)) % 6 : t < 0.75 && s.exp === 'coin' ? (piece.outcome + Math.floor(t * 9)) % 2 : piece.outcome;
    const hit = piece.outcome === s.event;
    if (t === 1 && hit) {
      g.save();
      g.beginPath();
      g.arc(tx, ty, size * 0.74, 0, Math.PI * 2);
      g.fillStyle = withAlpha('#ffd43b', 0.28);
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#ffd43b';
      g.stroke();
      g.restore();
    }
    const flying = s.exp === 'die' && t < 0.75 ? v.image('die') : null;
    if (flying) drawDiePhoto(v, flying, x, y, size, shownOutcome + 1, rest + (1 - e) * Math.PI * 4);
    else drawPiece(v, s.exp, x, y, size, shownOutcome, rest + (1 - e) * Math.PI * 4, s.exp === 'coin' && t < 1 ? Math.abs(Math.cos(t * Math.PI * 5)) : 1);
  }
  const last = s.pieces[s.pieces.length - 1]!;
  const count = s.total > s.pieces.length ? v.say(`die letzten ${s.pieces.length} Würfe`, `the last ${s.pieces.length} throws`) : v.say('alle Würfe', 'all throws');
  const latest = b.w < 330 ? '' : ` · ${v.say('zuletzt', 'latest')}: ${s.names[last.outcome]}`;
  const text = `${count}${latest} · ◯ = ${v.say('Treffer', 'hit')}`;
  box(v, { x: b.x + 8, y: b.y + b.h - foot - 2, w: b.w - 16, h: foot - 2 }, 9, 'rgba(0,0,0,0.6)');
  label(v, text, b.x + b.w / 2, b.y + b.h - 9, b.w - 24, { size: 12, weight: 600, color: '#ffffff', align: 'center' });
  return moving;
}

/** Große Zählkarte „Treffer : Würfe = …“. */
export function drawCounter(v: View, r: Rect, k: number, n: number, event: string): void {
  const th = v.th;
  const b: Rect = { x: r.x + 6, y: r.y + 2, w: r.w - 12, h: r.h - 6 };
  drawCard(v.g, b, th, th.series[2]!);
  label(v, `${v.say('Treffer', 'Hits')} („${event}“) : ${v.say('Würfe', 'throws')}`, b.x + b.w / 2, b.y + 20, b.w - 20, { size: 12.5, weight: 600, color: th.muted, align: 'center' });
  let text = v.say('noch keine Würfe', 'no throws yet');
  if (n) {
    const h = k / n;
    const exact = Math.abs(h * 1000 - Math.round(h * 1000)) < 1e-9;
    text = glue(`${v.fmt.num(k, 0)} ${v.say(':', '÷')} ${v.fmt.num(n, 0)} ${exact ? '=' : '≈'} ${v.fmt.num(h, 3)}`);
  }
  label(v, text, b.x + b.w / 2, b.y + b.h - 14, b.w - 18, { size: n ? Math.min(32, b.h * 0.42) : 17, weight: 800, color: n ? th.text : th.muted, align: 'center' });
}

export interface BarState {
  n: number;
  counts: readonly number[];
  probs: readonly number[];
  labels: readonly string[];
  event: number;
  showP: boolean;
}

export function drawBars(v: View, r: Rect, s: BarState): void {
  const g = v.g;
  const th = v.th;
  const b: Rect = { x: r.x + 6, y: r.y + 2, w: r.w - 12, h: r.h - 8 };
  card(v, b, v.say('Relative Häufigkeiten', 'Relative frequencies'));
  const preview = !s.n && s.showP;
  if (preview) label(v, v.say('blass: erwartet (Vorschau)', 'pale: expected (preview)'), b.x + 12, b.y + 38, b.w - 24, { size: 11.5, color: th.muted });
  const top = b.y + (preview ? 56 : 50);
  const bottom = b.y + b.h - 22;
  const span = Math.max(4, bottom - top);
  const rel = s.counts.map((c) => (s.n ? c / s.n : 0));
  const max = Math.min(1, Math.max(0.25, ...rel, ...(s.showP ? s.probs : [0])) * 1.08);
  const slot = (b.w - 16) / s.labels.length;
  const pctSize = Math.max(9.5, Math.min(12, slot / 3.3));
  s.labels.forEach((name, i) => {
    const x = b.x + 8 + slot * i + slot * 0.17;
    const w = slot * 0.66;
    const h = (span * (rel[i] ?? 0)) / max;
    const hit = i === s.event;
    box(v, { x, y: bottom - h, w, h: Math.max(h, 0.5) }, 4, hit ? th.series[0]! : withAlpha(th.muted, 0.45));
    if (s.showP) {
      const py = bottom - (span * s.probs[i]!) / max;
      if (preview) box(v, { x, y: py, w, h: bottom - py }, 4, withAlpha(th.series[2]!, 0.18));
      g.save();
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(x - 3, py);
      g.lineTo(x + w + 3, py);
      g.stroke();
      g.restore();
    }
    if (s.n) {
      const pct = `${v.fmt.num((rel[i] ?? 0) * 100, 0)} %`;
      g.save();
      g.font = `600 ${pctSize}px ${th.font}`;
      g.textAlign = 'center';
      g.lineWidth = 3;
      g.lineJoin = 'round';
      g.strokeStyle = th.bg;
      g.strokeText(pct, x + w / 2, bottom - h - 5);
      g.fillStyle = th.text;
      g.fillText(pct, x + w / 2, bottom - h - 5);
      g.restore();
    }
    label(v, name, x + w / 2, bottom + 15, slot - 2, { size: 12.5, weight: hit ? 800 : 500, color: hit ? th.series[0]! : th.muted, align: 'center' });
  });
  g.save();
  g.strokeStyle = th.axis;
  g.beginPath();
  g.moveTo(b.x + 8, bottom + 0.5);
  g.lineTo(b.x + b.w - 8, bottom + 0.5);
  g.stroke();
  g.restore();
}

/** Tisch mit einigen Münzen (oder einem Würfel) und einer Zeile darunter; füllt freie Flächen neben den Ergebnissen. */
export function drawStill(v: View, r: Rect, items: { exp: ExperimentId; outcomes: readonly number[] }, caption: string): void {
  if (r.h < 80 || r.w < 100) return;
  const b = drawTableTop(v, { x: r.x - 6, y: r.y - 4, w: r.w + 12, h: r.h + 10 });
  const n = items.outcomes.length;
  const cols = n > 4 ? Math.ceil(n / 2) : n;
  const rows = Math.ceil(n / cols);
  const foot = 24;
  const cw = (b.w - 12) / cols;
  const ch = (b.h - foot - 8) / rows;
  const size = Math.max(4, Math.min(cw * 0.82, ch * 0.82, 120));
  items.outcomes.forEach((outcome, i) => {
    const rnd = seededRandom(i * 97 + 5);
    rnd();
    drawPiece(v, items.exp, b.x + 6 + (i % cols) * cw + cw / 2, b.y + 4 + Math.floor(i / cols) * ch + ch / 2, size, outcome, (rnd() - 0.5) * (items.exp === 'coin' ? 0.5 : 0.7));
  });
  box(v, { x: b.x + 6, y: b.y + b.h - foot - 2, w: b.w - 12, h: foot - 2 }, 9, 'rgba(0,0,0,0.6)');
  label(v, caption, b.x + b.w / 2, b.y + b.h - 9, b.w - 20, { size: 12, weight: 600, color: '#ffffff', align: 'center' });
}
