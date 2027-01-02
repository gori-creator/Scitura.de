/** Ansicht „Weitergabe bei der Teilung“: Verdopplung, Erhaltungsenzym und der Anteil über viele Teilungen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, curve, fit, frame, handle, label, lineIcon, legend, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { ball, COL, methyl, protein } from './draw';
import { kept, markedMolecules, molecules, N_MAX } from './model';

const SITES = 5;

/** kurzes Doppelstrang-Stück mit CG-Stellen; `marks` = welche Stränge Methylgruppen tragen */
function ladder(v: PanelView, x: number, y: number, w: number, marks: readonly [number, number], fresh: readonly [boolean, boolean]): void {
  const g = v.g;
  const gap = Math.min(18, w / 8);
  const rail = (yy: number, isNew: boolean) => {
    const c = isNew ? v.th.series[5]! : COL.dna(v);
    const gr = g.createLinearGradient(0, yy - 4, 0, yy + 4);
    gr.addColorStop(0, withAlpha(c, 0.75));
    gr.addColorStop(1, c);
    roundRect(g, x, yy - 3.5, w, 7, 3.5);
    g.fillStyle = gr;
    g.fill();
  };
  const n = Math.max(8, Math.floor(w / 9));
  g.strokeStyle = withAlpha(v.th.muted, 0.6);
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const xx = x + ((i + 0.5) * w) / n;
    g.moveTo(xx, y - gap / 2);
    g.lineTo(xx, y + gap / 2);
  }
  g.stroke();
  rail(y - gap / 2, fresh[0]);
  rail(y + gap / 2, fresh[1]);
  const mr = Math.max(3.5, Math.min(6, w / 30));
  for (let i = 0; i < SITES; i++) {
    const xx = x + ((i + 0.5) * w) / SITES;
    if (i < marks[0]) methyl(v, xx, y - gap / 2 - 3, mr, -1);
    if (i < marks[1]) methyl(v, xx, y + gap / 2 + 3, mr, 1);
  }
}

function arrow(v: PanelView, x: number, y0: number, y1: number, text: string, room: number): void {
  const g = v.g;
  g.strokeStyle = v.th.muted;
  g.fillStyle = v.th.muted;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y0);
  g.lineTo(x, y1 - 6);
  g.stroke();
  g.beginPath();
  g.moveTo(x, y1);
  g.lineTo(x - 5, y1 - 7);
  g.lineTo(x + 5, y1 - 7);
  g.closePath();
  g.fill();
  label(v, text, x + 10, (y0 + y1) / 2, { size: fit(v, text, 12.5, room), color: v.th.muted });
}

export function drawDivision(v: PanelView, r: Rect, n: number, enz: boolean, set: (n: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.54);
  card(v, a, v.th.series[1]);
  const top = cardTitle(v, a, T(v, 'Eine Teilung im Einzelnen', 'One division in detail'), v.th.series[1], T(v, 'Eine Teilung', 'One division'));
  const H = a.y + a.h - top - 8;
  const cx = a.x + a.w / 2;
  const lw = Math.min(190, a.w * 0.38);
  const y1 = top + H * 0.13;
  const y2 = top + H * 0.47;
  const y3 = top + H * 0.82;
  const off = Math.min(36, H * 0.1);
  ladder(v, cx - lw / 2, y1, lw, [SITES, SITES], [false, false]);
  arrow(v, cx, y1 + off - 4, y2 - off + 2, T(v, 'Verdopplung', 'replication'), a.w / 2 - 16);
  const xs = [a.x + a.w * 0.27 - lw / 2, a.x + a.w * 0.73 - lw / 2];
  ladder(v, xs[0]!, y2, lw, [SITES, 0], [false, true]);
  ladder(v, xs[1]!, y2, lw, [0, SITES], [true, false]);
  if (enz) {
    const t = v.still ? 0.5 : (v.time * 0.35) % 1;
    const rx = Math.min(15, lw / 11);
    protein(v, xs[0]! + lw * (0.1 + t * 0.8), y2 + 16, rx, rx * 0.8, v.th.series[4]!, '');
    protein(v, xs[1]! + lw * (0.1 + t * 0.8), y2 - 16, rx, rx * 0.8, v.th.series[4]!, '');
  }
  arrow(v, cx, y2 + off - 4, y3 - off + 2, enz ? T(v, 'Enzym ergänzt', 'enzyme copies') : T(v, 'Enzym fehlt', 'no enzyme'), a.w / 2 - 16);
  if (v.hide) veil(v, { x: a.x + 12, y: y3 - off, w: a.w - 24, h: off * 2 }, T(v, 'Was geschieht?', 'What happens?'));
  else {
    ladder(v, xs[0]!, y3, lw, [SITES, enz ? SITES : 0], [false, true]);
    ladder(v, xs[1]!, y3, lw, [enz ? SITES : 0, SITES], [true, false]);
  }
  const ly = a.y + a.h - 11;
  const key = [
    [COL.dna(v), T(v, 'alter Strang', 'old strand')],
    [v.th.series[5]!, T(v, 'neuer Strang', 'new strand')],
  ] as const;
  key.forEach(([c, t], i) => {
    const x = a.x + 14 + i * Math.min(130, a.w * 0.4);
    roundRect(v.g, x, ly - 3, 16, 6, 3);
    v.g.fillStyle = c;
    v.g.fill();
    label(v, t, x + 21, ly, { size: 11.5, color: v.th.muted });
  });

  const gridH = f.narrow ? 52 : 118;
  const ch: Rect = { x: b.x, y: b.y, w: b.w, h: b.h - gridH - f.gap };
  const color = v.th.series[1]!;
  const ax = chart(v, ch, {
    title: T(v, 'Anteil der Methylgruppen', 'Share of methyl groups'),
    short: T(v, 'Anteil Methyl', 'Methyl share'),
    accent: color,
    x1: N_MAX,
    y1: 100,
    xTicks: [0, 2, 4, 6, 8],
    yTicks: [0, 25, 50, 75, 100],
    xLabel: T(v, 'Teilungen n', 'divisions n'),
    yLabel: '%',
    extraTop: 20,
  });
  legend(
    v,
    [
      { text: T(v, 'mit Enzym', 'with enzyme'), icon: lineIcon(v, v.th.series[2]!) },
      { text: T(v, 'ohne Enzym', 'without enzyme'), icon: lineIcon(v, color, [6, 4]) },
    ],
    ch.x + 14,
    ch.y + 36,
    ch.w - 24,
  );
  if (!v.hide) {
    curve(v, ax, N_MAX, (x) => kept(x, true) * 100, v.th.series[2]!, { width: enz ? 3.4 : 1.8 });
    curve(v, ax, N_MAX, (x) => kept(x, false) * 100, color, { width: enz ? 1.8 : 3.4, dash: [7, 5] });
  }
  handle(v, ax, n, v.hide ? null : kept(n, enz) * 100, enz ? v.th.series[2]! : color);
  v.grab('n', { x: ax.left - 12, y: ax.top - 10, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 30 }, (x) => set(Math.max(0, Math.min(N_MAX, Math.round(ax.invX(x))))));

  const m: Rect = { x: b.x, y: ch.y + ch.h + f.gap, w: b.w, h: gridH };
  card(v, m);
  const total = molecules(n);
  const marked = markedMolecules(n, enz);
  const head = v.hide
    ? T(v, `Nach ${n} Teilungen: ${total} DNA-Moleküle`, `After ${n} divisions: ${total} DNA molecules`)
    : T(v, `${total} DNA-Moleküle, ${marked === total ? 'alle' : marked} mit Methyl`, `${total} DNA molecules, ${marked === total ? 'all' : marked} with methyl`);
  label(v, head, m.x + 10, m.y + 13, { size: fit(v, head, 12.5, m.w - 20, 650), weight: 650 });
  const cols = total <= 16 ? 8 : total <= 64 ? 16 : 32;
  const rows = Math.ceil(total / cols);
  const cw = Math.min((m.w - 20) / cols, 22);
  const chH = Math.min((m.h - 30) / rows, cw, 16);
  for (let i = 0; i < total; i++) {
    const x = m.x + 10 + (i % cols) * cw;
    const y = m.y + 25 + Math.floor(i / cols) * chH;
    const on = !v.hide && (i < marked);
    ball(v.g, x + cw / 2, y + chH / 2, Math.max(2, Math.min(cw, chH) * 0.4), on ? COL.methyl(v) : v.th.dark ? '#536076' : '#c5cedd');
  }
}
