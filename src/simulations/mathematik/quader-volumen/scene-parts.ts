/** „Körper aus Quadern“: zerlegen und addieren oder ergänzen und abziehen. */
import type { Rect } from '../../../sim-core';
import type { Card, Row } from '../../../sim-core/math';
import { bodyVolume, makeBody, pieceVolume, type Body, type BodyKind, type Piece } from './model';
import { badge, cubes, dimMargins, dims, DX, DY, fitSolid, panel, project, solid, type Proj, type View } from './ui';

export const LETTERS = ['A', 'B', 'C', 'D'];

export interface PartsState {
  kind: BodyKind;
  variant: number;
  /** true: ergänzen und abziehen */
  complete: boolean;
  /** Auseinandergezogen, 0 … 1 */
  open: number;
}

const inside = (p: Piece, x: number, d: number, z: number) => x >= p.x && x < p.x + p.w && d >= p.d && d < p.d + p.t && z >= p.z && z < p.z + p.h;
/** Abstand beim Auseinanderziehen in Längeneinheiten. */
const spread = (b: Body) => 0.28 * Math.max(...b.full);

const moved = (p: Piece, k: number): [number, number, number] => [p.x + p.move[0] * k, p.d + p.move[1] * k, p.z + p.move[2] * k];

/** Maßstab, bei dem alle Teile auch ganz auseinandergezogen Platz haben. */
function fitParts(r: Rect, body: Body, list: Piece[], extra: Piece[]): Proj {
  const k = spread(body);
  let x0 = 0;
  let x1 = 0;
  let y0 = 0;
  let y1 = 0;
  for (const [pieces, f] of [[list, 1], [extra, 0]] as const) {
    for (const p of pieces) {
      for (const t of [0, k * f]) {
        const [x, d, z] = moved(p, t);
        x0 = Math.min(x0, x + DX * d);
        x1 = Math.max(x1, x + p.w + DX * (d + p.t));
        y0 = Math.min(y0, z + DY * d);
        y1 = Math.max(y1, z + p.h + DY * (d + p.t));
      }
    }
  }
  for (const p of extra) {
    x1 = Math.max(x1, p.x + p.w + DX * (p.d + p.t));
    y1 = Math.max(y1, p.z + p.h + DY * (p.d + p.t));
  }
  const s = Math.max(0, Math.min((r.w - 12) / (x1 - x0), (r.h - 12) / (y1 - y0), 48));
  return { s, ox: r.x + r.w / 2 - ((x0 + x1) / 2) * s, oy: r.y + r.h / 2 + ((y0 + y1) / 2) * s };
}

export function drawParts(v: View, r: Rect, st: PartsState): void {
  if (r.w < 80 || r.h < 80) return;
  const body = makeBody(st.kind, st.variant);
  const [W, T, H] = body.full;
  const wide = r.w > r.h * 1.15;
  const gap = 8;
  const left: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.46, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.46 };
  const right: Rect = wide ? { x: left.x + left.w + gap, y: r.y, w: r.w - left.w - gap, h: r.h } : { x: r.x, y: left.y + left.h + gap, w: r.w, h: r.h - left.h - gap };
  panel(v, left, v.say('Der Körper', 'The solid'));
  panel(v, right, st.complete ? v.say('Ergänzen', 'Fill the gap') : v.say('Zerlegen', 'Split it up'));
  const blue = v.th.series[0]!;
  const unit = { x: `${W} cm`, d: `${T} cm`, z: `${H} cm` };
  const m = dimMargins(v, unit);
  const p = fitSolid({ x: left.x + m.l + 6, y: left.y + 30, w: left.w - m.l - m.r - 12, h: left.h - 36 - m.b }, W, T, H, 48);
  cubes(v, p, body.full, (x, d, z) => body.pieces.some((q) => inside(q, x, d, z)), () => blue);
  dims(v, p, W, T, H, unit);

  const area = { x: right.x + 4, y: right.y + 26, w: right.w - 8, h: right.h - 30 };
  const colors = [v.th.series[0]!, v.th.series[3]!, v.th.series[2]!, v.th.series[5]!];
  const k = spread(body) * st.open;
  const list = st.complete ? body.gaps : body.pieces;
  const q = fitParts(area, body, list, st.complete ? body.pieces : []);
  const tag = (piece: Piece, i: number, color: string) => {
    const [x, d, z] = moved(piece, k);
    const at = piece.at ?? [0.5, 0.5];
    const [px, py] = project(q, x + piece.w * at[0], d, z + piece.h * at[1]);
    badge(v, LETTERS[i]!, px, py, color, Math.max(8, Math.min(11, q.s * 0.7)));
  };
  if (st.complete) {
    cubes(v, q, body.full, (x, d, z) => body.pieces.some((s) => inside(s, x, d, z)), () => blue);
    solid(v, q, v.th.muted, 0, 0, 0, W, T, H, { ghost: true });
    const red = v.th.series[1]!;
    body.gaps.forEach((piece) => {
      const [x, d, z] = moved(piece, k);
      solid(v, q, red, x, d, z, piece.w, piece.t, piece.h, { alpha: 0.62, grid: true });
    });
    body.gaps.forEach((piece, i) => tag(piece, i, red));
  } else {
    const order = body.pieces.map((piece, i) => ({ piece, i })).sort((a, b) => a.piece.z - b.piece.z || b.piece.d - a.piece.d || a.piece.x - b.piece.x);
    for (const { piece, i } of order) {
      const [x, d, z] = moved(piece, k);
      solid(v, q, colors[i]!, x, d, z, piece.w, piece.t, piece.h, { grid: true });
    }
    body.pieces.forEach((piece, i) => tag(piece, i, colors[i]!));
  }
}

export function partsCards(v: View, st: PartsState): Card[] {
  const th = v.th;
  const body = makeBody(st.kind, st.variant);
  const [W, T, H] = body.full;
  const V = bodyVolume(body);
  const cm3 = (x: number) => (v.veiled ? '?' : v.fmt.num(x));
  const size = (p: Piece) => `${p.w} · ${p.t} · ${p.h}`;
  const colors = [th.series[0]!, th.series[3]!, th.series[2]!, th.series[5]!];
  const rows: Row[] = [];
  if (st.complete) {
    rows.push({ text: v.say(`Ganzer Quader: ${W} · ${T} · ${H} = ${cm3(W * T * H)} cm³`, `Whole cuboid: ${W} · ${T} · ${H} = ${cm3(W * T * H)} cm³`) });
    body.gaps.forEach((p, i) => rows.push({ text: `${LETTERS[i]} ${v.say('fehlt', 'is missing')}: ${size(p)} = ${cm3(pieceVolume(p))} cm³`, dot: th.series[1]! }));
    rows.push({ text: `V = ${W * T * H} − ${body.gaps.map(pieceVolume).join(' − ')} = ${cm3(V)} cm³`, bold: true, gap: 4 });
  } else {
    body.pieces.forEach((p, i) => rows.push({ text: `${LETTERS[i]}: ${size(p)} = ${cm3(pieceVolume(p))} cm³`, dot: colors[i]! }));
    rows.push({ text: v.veiled ? `V = ? cm³` : `V = ${body.pieces.map(pieceVolume).join(' + ')} = ${v.fmt.num(V)} cm³`, bold: true, gap: 4 });
  }
  return [
    { title: st.complete ? v.say('Groß minus Lücke', 'Big minus gap') : v.say('Teile zusammenzählen', 'Add up the parts'), color: th.series[st.complete ? 1 : 0]!, rows },
    {
      title: v.say('Tipp', 'Tip'),
      color: th.series[5]!,
      optional: true,
      rows: [
        {
          text: st.complete
            ? v.say('Denk dir den Körper als vollen Quader. Dann zieh ab, was fehlt.', 'Imagine a full cuboid. Then take away what is missing.')
            : v.say('Schneide den Körper in Quader. Rechne jeden einzeln aus.', 'Cut the solid into cuboids. Work out each one.'),
        },
      ],
    },
  ];
}
