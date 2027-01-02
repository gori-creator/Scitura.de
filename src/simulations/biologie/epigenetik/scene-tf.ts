/** Ansicht „Transkriptionsfaktoren“: Die DNA bildet eine Schleife, der Enhancer kommt zum Promotor. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, meter, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { COL, helix, mrna, protein, tag, type Pt } from './draw';
import { expression, loops } from './model';

/** Wegpunkte: Stelle auf der DNA, gestreckt und als Schleife (Anteile der Fläche) */
const KEYS: readonly (readonly [number, number, number, number, number])[] = [
  // u, x gestreckt, y gestreckt, x Schleife, y Schleife
  [0, 0.01, 0.66, 0.3, 0.96],
  [0.08, 0.09, 0.66, 0.46, 0.76],
  [0.18, 0.19, 0.66, 0.5, 0.42],
  [0.28, 0.28, 0.66, 0.36, 0.15],
  [0.4, 0.39, 0.66, 0.11, 0.24],
  [0.5, 0.48, 0.66, 0.13, 0.64],
  [0.57, 0.555, 0.66, 0.32, 0.72],
  [0.65, 0.63, 0.66, 0.53, 0.72],
  [0.78, 0.76, 0.66, 0.74, 0.72],
  [1, 0.99, 0.66, 0.99, 0.72],
];

/** Punkt bei Stelle `u`, `k` = 0 gestreckt … 1 Schleife (Catmull-Rom zwischen den Wegpunkten) */
function at(r: Rect, u: number, k: number): Pt {
  const n = KEYS.length;
  let i = 0;
  while (i < n - 2 && u > KEYS[i + 1]![0]) i++;
  const [p0, p1, p2, p3] = [KEYS[Math.max(0, i - 1)]!, KEYS[i]!, KEYS[i + 1]!, KEYS[Math.min(n - 1, i + 2)]!];
  const t = (u - p1[0]) / (p2[0] - p1[0]);
  const spline = (j: 3 | 4) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
  const sx = p1[1] + (p2[1] - p1[1]) * t;
  const x = sx * (1 - k) + spline(3) * k;
  const y = p1[2] * (1 - k) + spline(4) * k;
  return [r.x + x * r.w, r.y + y * r.h];
}

const path = (r: Rect, a: number, b: number, k: number): Pt[] => Array.from({ length: 61 }, (_, i) => at(r, a + ((b - a) * i) / 60, k));

function region(v: PanelView, pts: Pt[], color: string, width: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(color, 0.42);
  g.lineWidth = width;
  g.lineCap = 'butt';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();
}

/** Fortschritt der Schleife, läuft sanft zum Ziel */
let bend = 0;
let last = 0;

export function drawFactors(v: PanelView, r: Rect, akt: boolean, rep: boolean, enh: boolean): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.68, 0.6);
  const looped = !v.hide && loops(akt, enh);
  const dt = Math.max(0, Math.min(0.05, v.time - last));
  last = v.time;
  const target = looped ? 1 : 0;
  bend = v.still || dt === 0 ? target : bend + Math.max(-dt * 1.4, Math.min(dt * 1.4, target - bend));

  card(v, a, v.th.series[0]);
  const top = cardTitle(v, a, T(v, 'Ein Gen einer Zelle mit Zellkern', 'A gene in a cell with a nucleus'), v.th.series[0], T(v, 'Gen und Schalter', 'Gene and switches'));
  const area: Rect = { x: a.x + 10, y: top, w: a.w - 20, h: a.y + a.h - top - 30 };
  const m = Math.min(area.w, area.h * 1.7);
  const amp = Math.max(4, m / 75);
  const enhColor = v.th.series[4]!;
  const proColor = v.th.series[1]!;
  const geneColor = v.th.series[2]!;
  if (enh) region(v, path(area, 0.14, 0.23, bend), enhColor, amp * 4);
  region(v, path(area, 0.59, 0.68, bend), proColor, amp * 4);
  region(v, path(area, 0.7, 0.96, bend), geneColor, amp * 4);
  helix(v, path(area, 0, 1, bend), { amp, turn: amp * 5, color: COL.dna(v) });

  const [ex, ey] = at(area, 0.185, bend);
  const [px, py] = at(area, 0.635, bend);
  const [gx, gy] = at(area, 0.83, bend);
  const s = Math.max(11, m / 24);
  if (enh) tag(v, 'Enhancer', ex + bend * s * 2.6, ey - (1 - bend) * s * 2.6 - bend * s * 1.6, area, 12.5);
  else tag(v, T(v, 'Enhancer fehlt', 'no enhancer'), ex, ey - s * 2.2, area, 12.5);
  tag(v, T(v, 'Promotor', 'Promoter'), px, py + s * 2.3, area, 12.5);
  tag(v, T(v, 'Gen', 'Gene'), gx + s, gy + s * 2.3, area, 12.5);

  if (!v.hide) {
    // Polymerase mit allgemeinen Faktoren am Promotor
    const pol: Pt = [px + s * 0.9, py - s * 0.9];
    const rate = expression(akt, rep, enh);
    const moving = !v.still && rate > 0.5 ? ((v.time * 0.22) % 1) : 0.1;
    const [rx, ry] = rate > 0.5 ? at(area, 0.66 + moving * 0.28, bend) : pol;
    protein(v, px - s * 0.5, py - s * 0.6, s * 0.75, s * 0.75, v.th.series[5]!, '');
    protein(v, rate > 0.5 ? rx : pol[0], rate > 0.5 ? ry - s * 0.4 : pol[1], s * 1.35, s * 1.05, '#6f86a8', '');
    tag(v, T(v, 'Polymerase', 'polymerase'), (rate > 0.5 ? rx : pol[0] + s), Math.min(py - s * 2, py - s * 1.05 - 11), area, 12);
    if (akt) {
      // Aktivator: mit Enhancer dort gebunden, sonst frei
      const ax = enh ? ex : area.x + area.w * 0.16;
      const ay = enh ? ey - s * 0.9 * (1 - bend) + s * 0.75 * bend : area.y + area.h * 0.18;
      protein(v, ax, ay, s, s * 0.85, v.th.series[3]!, '');
      tag(v, T(v, 'Aktivator', 'activator'), ax - (enh ? bend * s * 3.4 : 0), ay - (1 - bend) * s * 1.6, area, 12);
      if (bend > 0.9) protein(v, (ex + px) / 2, (ey + py) / 2, s * 0.8, s * 0.65, v.th.series[4]!, '', 0.85);
    }
    if (rep) {
      const [qx, qy] = at(area, 0.575, bend);
      protein(v, qx, qy + s * 0.3, s * 1.05, s * 0.9, v.th.series[1]!, '');
      tag(v, 'Repressor', qx - s * 2.4, qy - s * 1.5, area, 12);
    }
    // mRNA sammelt sich über dem Gen
    const n = Math.round(rate * 5);
    const line = Math.min(s * 0.95, (py - s * 3.6 - area.y - 24) / 5);
    for (let i = 0; i < Math.max(n, rate > 0 ? 1 : 0); i++) mrna(v, gx - s * 1.6 + (i % 2) * s, py - s * 3.6 - i * line, s * 5, 3.5, n ? 1 : 0.35);
    tag(v, 'mRNA', gx + s, py - s * 3.6 - Math.max(1, n) * line - 8, area, 12);
    if (akt && bend > 0.9) tag(v, T(v, 'Vermittler', 'mediator'), (ex + px) / 2 + s * 3.4, (ey + py) / 2, area, 12);
  } else veil(v, { x: area.x + area.w * 0.22, y: area.y + area.h * 0.08, w: area.w * 0.56, h: area.h * 0.38 }, T(v, 'Was passiert?', 'What happens?'));
  const note = T(v, 'Modell: Größen und Abstände nicht maßstäblich', 'Model: sizes and distances not to scale');
  label(v, note, a.x + a.w - 10, a.y + a.h - 14, { size: fit(v, note, 11.5, a.w - 20), align: 'right', color: v.th.muted });

  card(v, b, v.th.series[3]);
  let y = cardTitle(v, b, T(v, 'Schalter', 'Switches'), v.th.series[3]);
  const x = b.x + 12;
  const w = b.w - 24;
  const h = f.narrow ? 30 : 38;
  const items = [
    ['akt', akt, T(v, 'Aktivator', 'Activator'), v.th.series[3]!],
    ['rep', rep, 'Repressor', v.th.series[1]!],
    ['enh', enh, 'Enhancer', v.th.series[4]!],
  ] as const;
  for (const [id, on, name, color] of items) {
    const box: Rect = { x, y, w, h };
    const state = id === 'enh' ? (on ? T(v, 'vorhanden', 'present') : T(v, 'fehlt', 'missing')) : on ? T(v, 'da', 'present') : T(v, 'nicht da', 'absent');
    chip(v, box, `${name}: ${state}`, on, color, 13);
    roundRect(v.g, x, y, w, h, 14);
    v.hit(`sw-${id}`, box, `${name}: ${state}`);
    y += h + 6;
  }
  y += 6;
  const rate = expression(akt, rep, enh);
  meter(v, x, y, w, T(v, 'mRNA-Menge (Modell)', 'amount of mRNA (model)'), `${v.fmt.num(rate * 100, 0)} %`, v.hide ? null : rate, COL.mrna(v));
  y += 38;
  const text = v.hide
    ? T(v, 'Überlege: Bildet die DNA eine Schleife?', 'Think: does the DNA form a loop?')
    : rep
      ? T(v, 'Der Repressor bremst das Ablesen.', 'The repressor slows down transcription.')
      : loops(akt, enh)
        ? T(v, 'Schleife: Der Aktivator am Enhancer erreicht den Promotor. Es wird viel abgelesen.', 'Loop: the activator on the enhancer reaches the promoter. Much is transcribed.')
        : akt
          ? T(v, 'Ohne Enhancer findet der Aktivator keine Bindestelle. Nur wenig mRNA.', 'Without an enhancer the activator has no binding site. Only little mRNA.')
          : T(v, 'Ohne Aktivator wird nur wenig abgelesen.', 'Without an activator only little is transcribed.');
  paragraph(v, text, x, y, w, { size: 12.5, color: v.th.muted, maxH: b.y + b.h - y - 6 });
}
