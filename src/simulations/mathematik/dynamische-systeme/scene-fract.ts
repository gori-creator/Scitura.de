/** Ansicht „Fraktale“: Koch-Schneeflocke, Sierpinski-Dreieck, Cantor-Menge und Chaos-Spiel. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, formulaBox, formulaHeight, panel, stack, text, titleRow, type Message, type View } from './common';
import { cantor, chaosGame, koch, kochAreaFactor, kochEdge, kochPerimeter, kochSegments, sierpinski, similarityDimension, type Pt } from './model';
import { drawTable, tableHeight } from '../../../sim-core/math-board';
import { drawTiles, type ImageKey } from './tiles';

export type FractId = 'koch' | 'sierpinski' | 'cantor' | 'spiel';
export interface FractState {
  id: FractId;
  n: number;
  /** Eine verkleinerte Kopie hervorheben */
  copy: boolean;
  /** Punkte im Chaos-Spiel */
  points: number;
}

export const FRACT_NAMES: Record<FractId, [string, string]> = {
  koch: ['Koch-Schneeflocke', 'Koch snowflake'],
  sierpinski: ['Sierpinski-Dreieck', 'Sierpinski triangle'],
  cantor: ['Cantor-Menge', 'Cantor set'],
  spiel: ['Chaos-Spiel', 'Chaos game'],
};
const TILES: Record<FractId, [ImageKey, ImageKey]> = {
  koch: ['schneeflocke', 'farn'],
  sierpinski: ['koralle', 'muschel'],
  cantor: ['winterbaum', 'blitz'],
  spiel: ['wuerfel', 'sonnenblume'],
};
const PARTS: Record<FractId, [number, number]> = { koch: [4, 3], sierpinski: [3, 2], cantor: [2, 3], spiel: [3, 2] };

export function fractMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: FractState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Zähle: Wie viele Teile entstehen je Stufe, und wie stark wird jedes Teil verkleinert?', 'Count: how many parts appear per stage, and how much is each part reduced?') };
  const t: Record<FractId, Message> = {
    koch: { tone: 'info', text: v.say('Je Stufe wird der Rand 4/3-mal so lang. Er wächst ohne Grenze, die Fläche bleibt unter dem 1,6-Fachen.', 'Each stage the border becomes 4/3 times as long. It grows without bound, the area stays below 1.6 times.') },
    sierpinski: { tone: 'info', text: v.say('Je Stufe bleiben 3/4 der Fläche. Die Fläche geht gegen 0, trotzdem bleiben unendlich viele Punkte.', 'Each stage 3/4 of the area remain. The area tends to 0, yet infinitely many points remain.') },
    cantor: { tone: 'info', text: v.say('Das mittlere Drittel fällt weg. Die Gesamtlänge (2/3)ⁿ geht gegen 0.', 'The middle third is removed. The total length (2/3)ⁿ tends to 0.') },
    spiel: { tone: 'ok', text: v.say('Jeder Punkt geht halb zu einer zufälligen Ecke – und doch entsteht immer dasselbe Fraktal.', 'Each point moves halfway to a random corner – and yet the same fractal always appears.') },
  };
  return t[s.id];
}

export function fractResult(v: Pick<View, 'say' | 'fmt'>, s: FractState): string {
  const n = s.n;
  const f = (x: number, d = 4) => v.fmt.num(x, d);
  const d = v.fmt.fixed(similarityDimension(...PARTS[s.id]), 4);
  if (s.id === 'koch') return v.say(`Stufe ${n}: ${f(kochSegments(n), 0)} Strecken, D ≈ ${d}`, `stage ${n}: ${f(kochSegments(n), 0)} segments, D ≈ ${d}`);
  if (s.id === 'sierpinski') return v.say(`Stufe ${n}: ${f(3 ** n, 0)} Dreiecke, D ≈ ${d}`, `stage ${n}: ${f(3 ** n, 0)} triangles, D ≈ ${d}`);
  if (s.id === 'cantor') return v.say(`Stufe ${n}: ${f(2 ** n, 0)} Strecken, D ≈ ${d}`, `stage ${n}: ${f(2 ** n, 0)} segments, D ≈ ${d}`);
  return v.say(`${f(s.points, 0)} Punkte, Grenzbild mit D ≈ ${d}`, `${f(s.points, 0)} points, limit shape with D ≈ ${d}`);
}

/** Punktwolke des Chaos-Spiels einmal rechnen. */
let gameMemo: Pt[] | null = null;
const game = (): Pt[] => (gameMemo ??= chaosGame(30000));

function polygon(v: View, pts: readonly Pt[], fill: string, stroke?: string): void {
  const g = v.g;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.4;
    g.stroke();
  }
}

function figure(v: View, r: Rect, s: FractState): void {
  const g = v.g;
  const c = v.th.series[0]!;
  const hi = v.th.series[1]!;
  g.save();
  if (s.id === 'koch') {
    // Breite 1, Höhe 2/√3
    const k = Math.min(r.w, r.h / 1.16);
    const x0 = r.x + (r.w - k) / 2;
    const y0 = r.y + (r.h - k * 1.155) / 2 + k * 0.866;
    const M = ([x, y]: Pt): Pt => [x0 + x * k, y0 - y * k];
    polygon(v, koch(s.n).map(M), withAlpha(c, 0.18), c);
    if (s.copy && s.n > 0) {
      // Eine Kante besteht aus 4 Kopien: die erste hervorheben
      const pts = kochEdge([0, 0], [0.5, Math.sqrt(3) / 2], s.n);
      const part = pts.slice(0, (pts.length - 1) / 4 + 1).map(M);
      g.strokeStyle = hi;
      g.lineWidth = 3.5;
      g.beginPath();
      part.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
  } else if (s.id === 'cantor') {
    const rows = s.n + 1;
    const step = Math.min(r.h / rows, 58);
    const top = r.y + (r.h - step * rows) / 2;
    const left = 46;
    for (let k = 0; k <= s.n; k++) {
      const y = top + k * step + step * 0.25;
      text(v, `n = ${k}`, r.x, y + step * 0.25, { size: 12, color: v.th.muted, base: 'middle' });
      const parts = cantor(k);
      parts.forEach(([a, b], i) => {
        g.fillStyle = s.copy && k > 0 && i < parts.length / 2 ? hi : c;
        g.fillRect(r.x + left + a * (r.w - left), y, Math.max(0.6, (b - a) * (r.w - left)), step * 0.5);
      });
    }
  } else {
    const k = Math.min(r.w, r.h / 0.866);
    const x0 = r.x + (r.w - k) / 2;
    const y0 = r.y + (r.h + k * 0.866) / 2;
    const M = ([x, y]: Pt): Pt => [x0 + x * k, y0 - y * k];
    const inCopy = ([x, y]: Pt) => s.copy && x < 0.5 + 1e-9 && y < Math.sqrt(3) / 4 + 1e-9 && y <= Math.sqrt(3) * (0.5 - x) + 1e-9;
    if (s.id === 'sierpinski') {
      for (const t of sierpinski(s.n)) polygon(v, t.map(M), s.n > 0 && inCopy([(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3]) ? hi : c);
    } else {
      polygon(v, [M([0, 0]), M([1, 0]), M([0.5, Math.sqrt(3) / 2])], 'transparent', v.th.muted);
      const size = s.points > 3000 ? 1.3 : 2.4;
      const list = game();
      for (let i = 0; i < s.points; i++) {
        const [x, y] = M(list[i]!);
        g.fillStyle = inCopy(list[i]!) ? hi : c;
        g.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
  }
  g.restore();
}

export function drawFract(v: View, r: Rect, s: FractState): void {
  titleRow(v, v.say(...FRACT_NAMES[s.id]), r.w, s.id === 'spiel' ? v.say(`${v.fmt.num(s.points, 0)} Punkte`, `${v.fmt.num(s.points, 0)} points`) : v.say(`Stufe n = ${s.n}`, `stage n = ${s.n}`));
  const bottom = footer(v, r, fractMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.id]);

  const [N, f] = PARTS[s.id];
  const dim = v.fmt.fixed(similarityDimension(N, f), 4);
  const lines = v.veiled
    ? [v.say(`Kopien N = ?,  Maßstab 1 : ?,  $D = \\f{ln N}{ln s}$`, `copies N = ?,  scale 1 : ?,  $D = \\f{ln N}{ln s}$`)]
    : [v.say(`${N} Kopien im Maßstab 1 : ${f}`, `${N} copies at scale 1 : ${f}`), `$D = \\f{ln ${N}}{ln ${f}}$ ≈ ${dim}`];
  const rows = s.id === 'spiel' ? 0 : Math.min(s.n + 1, v.compact ? 5 : 4);
  const fh = formulaHeight(v, main.w, lines, 14);
  const th = rows ? tableHeight(rows) + 2 : 0;
  const [upper, table] = rows ? stack(main, th, 0.34) : [main, main];
  const fig: Rect = { x: upper.x, y: upper.y, w: upper.w, h: upper.h - fh - 6 };
  panel(v, fig, 0.025);
  figure(v, { x: fig.x + 12, y: fig.y + 12, w: fig.w - 24, h: fig.h - 24 }, s);
  formulaBox(v, upper.x, fig.y + fig.h + 6, upper.w, lines, 14);
  if (!rows) return;

  const hide = (x: string) => (v.veiled ? '?' : x);
  const data = Array.from({ length: s.n + 1 }, (_, k) => {
    if (s.id === 'koch') return [String(k), hide(v.fmt.num(kochSegments(k), 0)), hide(v.fmt.fixed(kochPerimeter(k), 3)), hide(v.fmt.fixed(kochAreaFactor(k), 4))];
    if (s.id === 'sierpinski') return [String(k), hide(v.fmt.num(3 ** k, 0)), hide(v.fmt.fixed(0.75 ** k, 4))];
    return [String(k), hide(v.fmt.num(2 ** k, 0)), hide(v.fmt.fixed((2 / 3) ** k, 4))];
  });
  const head =
    s.id === 'koch'
      ? ['n', v.say('Strecken', 'segments'), v.say('Umfang', 'perimeter'), v.say('Fläche', 'area')]
      : s.id === 'sierpinski'
        ? ['n', v.say('Dreiecke', 'triangles'), v.say('Flächenanteil', 'area share')]
        : ['n', v.say('Strecken', 'segments'), v.say('Gesamtlänge', 'total length')];
  drawTable(v, table, { head, rows: data, active: s.n, widths: [0.5, ...head.slice(1).map(() => 1)] });
}
