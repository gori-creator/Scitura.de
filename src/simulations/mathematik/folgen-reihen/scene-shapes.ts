/**
 * Anwendungen mit Bild: springender Ball, periodische Dezimalzahl und
 * Koch-Schneeflocke – dreimal eine geometrische Reihe.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, formulaBox, formulaHeight, legend, panel, stack, text, titleRow, veilCard, type Message, type View } from './common';
import { drawChart, type Pt } from './chart';
import {
  bounceHeight, bouncePath, bouncePathTotal, bounceTime, bounceTimeTotal, DECIMALS, decimalDigits, decimalFraction, decimalGap, fallTime, G,
  kochArea, kochLength, kochPerimeter, kochPoints, kochSides, type DecId,
} from './model';
import { drawTable, tableHeight } from './table';
import { drawPicture, drawTiles } from './tiles';

export interface BallState {
  h: number;
  q: number;
  n: number;
}
export interface DecimalState {
  id: DecId;
  n: number;
}
export interface KochState {
  n: number;
}

/* ---------------- Ball ---------------- */

export function ballMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: BallState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Jede Sprunghöhe ist derselbe Bruchteil der vorigen. Addiere den Auf- und Abweg.', 'Each bounce height is the same fraction of the previous one. Add the way up and down.') };
  return { tone: 'ok', text: v.say(`Unendlich viele Sprünge, aber nur ${v.fmt.num(bouncePathTotal(s.h, s.q), 2)} m Weg in ${v.fmt.num(bounceTimeTotal(s.h, s.q), 2)} s. (Modell ohne Luft und mit unendlich kurzen Stößen.)`, `Infinitely many bounces, yet only ${v.fmt.num(bouncePathTotal(s.h, s.q), 2)} m in ${v.fmt.num(bounceTimeTotal(s.h, s.q), 2)} s. (Model without air and with instant impacts.)`) };
}

export function ballResult(v: Pick<View, 'say' | 'fmt'>, s: BallState): string {
  return v.say(
    `Weg bis zum ${s.n}. Aufprall: ${v.fmt.num(bouncePath(s.h, s.q, s.n), 3)} m; insgesamt ${v.fmt.num(bouncePathTotal(s.h, s.q), 3)} m in ${v.fmt.num(bounceTimeTotal(s.h, s.q), 3)} s`,
    `path up to impact ${s.n}: ${v.fmt.num(bouncePath(s.h, s.q, s.n), 3)} m; altogether ${v.fmt.num(bouncePathTotal(s.h, s.q), 3)} m in ${v.fmt.num(bounceTimeTotal(s.h, s.q), 3)} s`,
  );
}

export function drawBall(v: View, r: Rect, s: BallState): void {
  titleRow(v, v.say('Springender Ball', 'Bouncing ball'), r.w, `h = ${v.fmt.num(s.h, 1)} m · q = ${v.fmt.num(s.q, 2)}`);
  const bottom = footer(v, r, ballMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['fussball', 'flummi']);
  const take = v.compact ? 3 : 4;
  const [upper, table] = stack(main, tableHeight(take), 0.3);
  const lines = v.veiled ? [`$h_k = h·q^k$`] : ['$W = h + 2h·\\f{q}{1 − q} = h·\\f{1 + q}{1 − q}$'];
  const fh = formulaHeight(v, main.w, lines, 15);
  formulaBox(v, main.x, upper.y, main.w, lines, 15);
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const ly = upper.y + fh + 6;
  const lh = legend(v, main.x, ly, main.w, [
    { label: v.say(`Höhe bis zum ${s.n}. Aufprall`, `height up to impact ${s.n}`), color: c1 },
    ...(v.veiled ? [] : [{ label: v.say('hier endet alles Springen', 'all bouncing ends here'), color: c2, dash: true }]),
  ]);
  const box: Rect = { x: main.x, y: ly + lh, w: main.w, h: upper.y + upper.h - ly - lh };
  const t0 = fallTime(s.h);
  const sq = Math.sqrt(s.q);
  const pts: Pt[] = [];
  for (let i = 0; i <= 30; i++) {
    const t = (i / 30) * t0;
    pts.push([t, Math.max(0, s.h - 0.5 * G * t * t)]);
  }
  let start = t0;
  for (let k = 1; k < s.n; k++) {
    const T = 2 * t0 * sq ** k;
    for (let i = 1; i <= 30; i++) {
      const u = i / 30;
      pts.push([start + u * T, 4 * bounceHeight(s.h, s.q, k) * u * (1 - u)]);
    }
    start += T;
  }
  const total = bounceTimeTotal(s.h, s.q);
  const xMax = v.veiled ? bounceTime(s.h, s.q, s.n) * 1.06 : total * 1.04;
  const scale = drawChart(v, box, {
    x: [0, xMax],
    y: [0, s.h * 1.14],
    xLabel: v.say('Zeit t in s', 'time t in s'),
    yLabel: v.say('Höhe in m', 'height in m'),
    series: [{ pts, color: c1, width: 2.4 }],
    vlines: v.veiled ? [] : [{ x: total, color: c2 }],
  });
  // Ball am Anfang und am höchsten Punkt nach dem letzten Aufprall
  const size = Math.max(16, Math.min(30, box.h * 0.12));
  const ball = (x: number, y: number) => drawPicture(v, { x: x - size / 2, y: y - size / 2, w: size, h: size }, 'fussball');
  ball(scale.px(0) + size / 2 + 1, scale.py(s.h));
  if (v.veiled) return veilCard(v, table);
  const first = Math.max(1, s.n - take + 1);
  const ks = Array.from({ length: s.n - first + 1 }, (_, i) => first + i);
  drawTable(v, table, {
    head: [v.say('Aufprall n', 'impact n'), v.say('danach Höhe m', 'then height m'), v.say('Weg bis n m', 'path to n m'), v.say('Zeit bis n s', 'time to n s')],
    rows: ks.map((k) => [String(k), v.fmt.fixed(bounceHeight(s.h, s.q, k), 3), v.fmt.fixed(bouncePath(s.h, s.q, k), 3), v.fmt.fixed(bounceTime(s.h, s.q, k), 3)]),
    widths: [0.9, 1.2, 1.1, 1.1],
    active: ks.length - 1,
  });
}

/* ---------------- Periodische Dezimalzahlen ---------------- */

const comma = (v: Pick<View, 'lang'>): string => (v.lang === 'en' ? '.' : ',');

/** „0,(27)“ mit Überstrich als Text; der Überstrich wird gezeichnet. */
export function decimalName(lang: 'de' | 'en', id: DecId): string {
  const d = DECIMALS[id];
  const c = lang === 'en' ? '.' : ',';
  return `0${c}${d.prefix}${d.period.repeat(d.period.length === 1 ? 3 : 2)}…`;
}

export function decimalMessage(v: Pick<View, 'say' | 'veiled' | 'fmt' | 'lang'>, s: DecimalState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Schreibe die Zahl als geometrische Reihe und berechne deren Wert.', 'Write the number as a geometric series and compute its value.') };
  const d = DECIMALS[s.id];
  const f = decimalFraction(d);
  if (s.id === '9') return { tone: 'ok', text: v.say('0,999… ist keine Zahl „knapp unter 1“: Der Rest 1 − sₙ = 10⁻ⁿ wird kleiner als jede positive Zahl, also ist 0,999… = 1.', '0.999… is not a number “just below 1”: the gap 1 − sₙ = 10⁻ⁿ gets smaller than any positive number, so 0.999… = 1.') };
  return { tone: 'ok', text: v.say(`Die Teilsummen nähern sich ${f.num}/${f.den}. Die Zahl mit unendlich vielen Ziffern ist genau dieser Grenzwert.`, `The partial sums approach ${f.num}/${f.den}. The number with infinitely many digits is exactly this limit.`) };
}

export function decimalResult(v: Pick<View, 'fmt' | 'lang'>, s: DecimalState): string {
  const f = decimalFraction(DECIMALS[s.id]);
  return `${decimalName(v.lang, s.id)} = ${f.num === f.den ? '1' : `${f.num}/${f.den}`}`;
}

export function drawDecimal(v: View, r: Rect, s: DecimalState): void {
  const d = DECIMALS[s.id];
  titleRow(v, v.say(`Periodische Zahl ${decimalName('de', s.id)}`, `Recurring decimal ${decimalName('en', s.id)}`), r.w, `n = ${s.n}`);
  const bottom = footer(v, r, decimalMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['bandmass', 'rechner']);
  const take = v.compact ? 3 : 4;
  const [upper, table] = stack(main, tableHeight(take), 0.32);
  const f = decimalFraction(d);
  const P = Number(d.period);
  const shift = d.prefix ? `$\\f{${d.prefix}}{${10 ** d.prefix.length}}$ + ` : '';
  const places = d.prefix.length + d.period.length;
  const head = `$\\f{${P}}{${places === 1 ? '10' : `10^{${places}}`}}$`;
  const q = `$\\f{1}{${d.period.length === 1 ? '10' : `10^{${d.period.length}}`}}$`;
  const lines = [v.say(`${shift}geometrische Reihe: erstes Glied ${head}, q = ${q}`, `${shift}geometric series: first term ${head}, q = ${q}`), ...(v.veiled ? [] : [`${decimalName(v.lang, s.id)} = ${f.num === f.den ? '1' : `$\\f{${f.num}}{${f.den}}$`}`])];
  const fh = formulaHeight(v, main.w, lines, 14);
  formulaBox(v, main.x, upper.y + upper.h - fh, main.w, lines, 14);
  const fig: Rect = { x: main.x, y: upper.y, w: main.w, h: upper.h - fh - 6 };
  panel(v, fig, 0.025);
  zoomLines(v, { x: fig.x + 10, y: fig.y + 6, w: fig.w - 20, h: fig.h - 12 }, s);
  if (v.veiled) return veilCard(v, table);
  const first = Math.max(1, s.n - take + 1);
  const ks = Array.from({ length: s.n - first + 1 }, (_, i) => first + i);
  drawTable(v, table, {
    head: ['n', 'sₙ', v.say('Rest zum Grenzwert', 'gap to the limit')],
    rows: ks.map((k) => {
      const gap = decimalGap(d, k);
      // Faktor mit Schrägstrich, damit die Tabellenzeilen niedrig bleiben
      const factor = gap.factor.num === gap.factor.den ? '' : `${gap.factor.num}/${gap.factor.den} · `;
      return [String(k), `0${comma(v)}${decimalDigits(d, k).slice(0, 14)}${decimalDigits(d, k).length > 14 ? '…' : ''}`, `$${factor}10^{−${gap.places}}$`];
    }),
    widths: [0.5, 1.9, 1.3],
    active: ks.length - 1,
  });
}

/** Zahlengeraden mit zehnfacher Vergrößerung: Der Rest wird immer wieder in zehn Teile zerlegt. */
function zoomLines(v: View, r: Rect, s: DecimalState): void {
  const g = v.g;
  const d = DECIMALS[s.id];
  const all = d.prefix + d.period.repeat(6);
  const levels = Math.max(2, Math.min(v.compact ? 4 : 5, Math.floor(r.h / 46)));
  const rowH = r.h / levels;
  const left = r.x + 10;
  const w = r.w - 20;
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  let prefix = '';
  for (let i = 0; i < levels; i++) {
    const digit = Number(all[i] ?? '0');
    const y = r.y + rowH * i + rowH * 0.42;
    g.save();
    g.strokeStyle = v.th.axis;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(left, y);
    g.lineTo(left + w, y);
    for (let k = 0; k <= 10; k++) {
      const x = left + (w * k) / 10;
      g.moveTo(x, y - (k % 10 === 0 ? 8 : 4));
      g.lineTo(x, y + (k % 10 === 0 ? 8 : 4));
    }
    g.stroke();
    g.fillStyle = withAlpha(c1, 0.3);
    g.fillRect(left + (w * digit) / 10, y - 6, w / 10, 12);
    g.fillStyle = c2;
    g.beginPath();
    g.arc(left + (w * digit) / 10, y, 3.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Linkes und rechtes Ende dieser Geraden (rechts: die vorige Stelle um 1 erhöht)
    const lo = i === 0 ? '0' : `0${comma(v)}${prefix}`;
    const step = (k: number): string => `0${comma(v)}${prefix}${k}`;
    const hi = i === 0 ? '1' : ((Number(prefix) + 1) / 10 ** prefix.length).toFixed(prefix.length).replace('.', comma(v));
    text(v, lo, left, y + 21, { size: 11.5, color: v.th.muted });
    text(v, hi, left + w, y + 21, { size: 11.5, align: 'right', color: v.th.muted });
    const mid = `${step(digit)} …`;
    const x = Math.max(left + 70, Math.min(left + w - 70, left + (w * (digit + 0.5)) / 10));
    text(v, mid, x, y - 10, { size: fitSize(v, mid, 140, 12.5, 700), weight: 700, align: 'center' });
    prefix += String(digit);
  }
}

/* ---------------- Koch-Schneeflocke ---------------- */

export function kochMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: KochState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Zähle Seiten und Längen von Stufe zu Stufe und bilde die Folgen.', 'Count sides and lengths from stage to stage and form the sequences.') };
  if (s.n === 0) return { tone: 'info', text: v.say('Stufe 0 ist das Dreieck. Auf jede Seite wird im mittleren Drittel ein kleines Dreieck gesetzt.', 'Stage 0 is the triangle. A small triangle is put on the middle third of every side.') };
  return { tone: 'ok', text: v.say(`Der Umfang wächst mit (4/3)ⁿ ohne Grenze, die Fläche bleibt unter 8/5 der Dreiecksfläche.`, `The perimeter grows like (4/3)ⁿ without bound, the area stays below 8/5 of the triangle area.`) };
}

export function kochResult(v: Pick<View, 'say' | 'fmt'>, s: KochState): string {
  return v.say(
    `Stufe ${s.n}: Umfang ${v.fmt.num(kochPerimeter(1, s.n), 4)} Seitenlängen, Fläche ${v.fmt.num(kochArea(s.n), 4)} Dreiecksflächen (Grenzwert 1,6)`,
    `stage ${s.n}: perimeter ${v.fmt.num(kochPerimeter(1, s.n), 4)} side lengths, area ${v.fmt.num(kochArea(s.n), 4)} triangle areas (limit 1.6)`,
  );
}

export function drawKoch(v: View, r: Rect, s: KochState): void {
  titleRow(v, v.say('Koch-Schneeflocke', 'Koch snowflake'), r.w, v.say(`Stufe ${s.n}`, `stage ${s.n}`));
  const bottom = footer(v, r, kochMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['schneeflocke', 'romanesco']);
  const take = Math.min(s.n + 1, v.compact ? 3 : 4);
  const [upper, table] = stack(main, tableHeight(take), 0.3);
  const lines = v.veiled ? ['U₀ = 3'] : ['$U_n = 3·(\\f{4}{3})^{n}$,  $A_n = A_0·(\\f{8}{5} − \\f{3}{5}·(\\f{4}{9})^{n})$'];
  const fh = formulaHeight(v, main.w, lines, 14);
  formulaBox(v, main.x, upper.y + upper.h - fh, main.w, lines, 14);
  const fig: Rect = { x: main.x, y: upper.y, w: main.w, h: upper.h - fh - 6 };
  panel(v, fig, 0.025);
  const g = v.g;
  const R = Math.max(10, Math.min(fig.w / 2, fig.h / 2) - 10);
  const cx = fig.x + fig.w / 2;
  const cy = fig.y + fig.h / 2;
  const draw = (n: number, color: string, fill: number, width: number) => {
    g.save();
    g.beginPath();
    kochPoints(n).forEach(([x, y], i) => (i ? g.lineTo(cx + x * R, cy + y * R) : g.moveTo(cx + x * R, cy + y * R)));
    g.closePath();
    if (fill) {
      g.fillStyle = withAlpha(color, fill);
      g.fill();
    }
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
  };
  draw(s.n, v.th.series[0]!, 0.22, s.n > 4 ? 0.8 : 1.6);
  if (s.n > 0) draw(0, v.th.series[1]!, 0, 1);
  if (v.veiled) return veilCard(v, table);
  const ks = Array.from({ length: take }, (_, i) => s.n - take + 1 + i);
  drawTable(v, table, {
    head: [v.say('Stufe n', 'stage n'), v.say('Seiten', 'sides'), v.say('Seitenlänge', 'side length'), v.say('Umfang', 'perimeter'), v.say('Fläche : A₀', 'area : A₀')],
    rows: ks.map((k) => [String(k), v.fmt.num(kochSides(k), 0), v.fmt.fixed(kochLength(1, k), 4), v.fmt.fixed(kochPerimeter(1, k), 3), v.fmt.fixed(kochArea(k), 4)]),
    widths: [0.7, 0.9, 1.2, 1, 1.1],
    active: ks.length - 1,
    size: v.compact ? 12 : 12.5,
  });
}
