/** Ansicht „Rote Bete“: Farbaustritt in Wasserbädern. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, curve, frame, handle, label, measure, paragraph, photo, T, veil, type PanelView } from '../../../sim-core/bio';
import { BETE_T, leak, PHOTO_T, points } from './model';

const RED = '#a30d45';

export interface BeteState {
  temp: number;
  model: boolean;
  text: string;
  setTemp: (t: number) => void;
}

export function drawBete(v: PanelView, r: Rect, s: BeteState): void {
  const f = frame(r);
  const x = r.x + f.pad;
  const y = r.y + f.pad;
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  let tube: Rect;
  let graph: Rect;
  let pics: Rect;
  if (f.narrow) {
    const h1 = Math.round(H * 0.28);
    const h2 = Math.round(H * 0.38);
    tube = { x, y, w: W, h: h1 };
    graph = { x, y: y + h1 + f.gap, w: W, h: h2 };
    pics = { x, y: y + h1 + h2 + 2 * f.gap, w: W, h: H - h1 - h2 - 2 * f.gap };
  } else {
    const w1 = Math.round(W * 0.34);
    const h2 = Math.round(H * 0.52);
    tube = { x, y, w: w1, h: H };
    graph = { x: x + w1 + f.gap, y, w: W - w1 - f.gap, h: h2 };
    pics = { x: graph.x, y: y + h2 + f.gap, w: graph.w, h: H - h2 - f.gap };
  }
  bath(v, tube, s.temp);
  diagram(v, graph, s);
  photos(v, pics);
}

function bath(v: PanelView, c: Rect, temp: number): void {
  const g = v.g;
  card(v, c, RED);
  const top = cardTitle(v, c, T(v, `Wasserbad ${temp} °C`, `Water bath ${temp} °C`), RED);
  const A = v.hide ? 0 : leak(temp);
  const beet = 54;
  const h = c.y + c.h - top - 14;
  const cx = c.x + c.w * 0.5;
  const bw = Math.min(c.w * 0.6, 150);
  const by = top + h * 0.3;
  const bh = c.y + c.h - 14 - by;
  // Becherglas mit Wasser
  g.save();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.17);
  roundRect(g, cx - bw / 2, by + bh * 0.22, bw, bh * 0.78, 10);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - bw / 2 - 5, by);
  g.lineTo(cx - bw / 2, by + 5);
  g.lineTo(cx - bw / 2, by + bh - 10);
  g.quadraticCurveTo(cx - bw / 2, by + bh, cx - bw / 2 + 10, by + bh);
  g.lineTo(cx + bw / 2 - 10, by + bh);
  g.quadraticCurveTo(cx + bw / 2, by + bh, cx + bw / 2, by + bh - 10);
  g.lineTo(cx + bw / 2, by + 5);
  g.lineTo(cx + bw / 2 + 5, by);
  g.stroke();
  g.restore();
  // Reagenzglas mit Würfel
  const tw = Math.min(46, bw * 0.34);
  const ttop = top + 2;
  const tbot = by + bh - 16;
  const tubePath = () => {
    g.beginPath();
    g.moveTo(cx - tw / 2, ttop);
    g.lineTo(cx - tw / 2, tbot - tw / 2);
    g.arc(cx, tbot - tw / 2, tw / 2, Math.PI, 0, true);
    g.lineTo(cx + tw / 2, ttop);
  };
  const level = ttop + (tbot - ttop) * 0.16;
  g.save();
  tubePath();
  g.clip();
  g.fillStyle = withAlpha(v.th.series[0]!, 0.14);
  g.fillRect(cx - tw, level, tw * 2, tbot - level);
  g.fillStyle = withAlpha(RED, 0.04 + 0.9 * A);
  g.fillRect(cx - tw, level, tw * 2, tbot - level);
  g.restore();
  // Würfel, dreiflächig
  const e = tw * 0.52;
  const kx = cx - e * 0.62;
  const ky = tbot - tw * 0.38 - e;
  const face = (pts: readonly (readonly [number, number])[], color: string) => {
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fillStyle = color;
    g.fill();
  };
  const d = e * 0.28;
  face([[kx, ky], [kx + d, ky - d], [kx + e + d, ky - d], [kx + e, ky]], mixColor(RED, '#ffffff', 0.25));
  face([[kx + e, ky], [kx + e + d, ky - d], [kx + e + d, ky + e - d], [kx + e, ky + e]], mixColor(RED, '#000000', 0.35));
  face([[kx, ky], [kx + e, ky], [kx + e, ky + e], [kx, ky + e]], mixColor(RED, '#000000', 0.1));
  g.save();
  tubePath();
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.1 : 0.5);
  g.fillRect(cx - tw / 2 + 5, level + 4, 4, tbot - level - tw * 0.6);
  g.restore();
  // Thermometer
  const tx = Math.min(c.x + c.w - 30, cx + bw / 2 + 22);
  const t0 = top + h * 0.12;
  const t1 = c.y + c.h - 30;
  g.save();
  roundRect(g, tx - 5, t0, 10, t1 - t0, 5);
  g.fillStyle = v.th.dark ? '#c9d1de' : '#ffffff';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.stroke();
  g.fillStyle = '#d9453d';
  const fill = (temp - 0) / 100;
  g.fillRect(tx - 2, t1 - (t1 - t0) * fill, 4, (t1 - t0) * fill);
  g.beginPath();
  g.arc(tx, t1 + 4, 9, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Rübe neben dem Becher, sonst darüber links vom Glas
  const beside = Math.min(beet, cx - bw / 2 - c.x - 14);
  const beetW = beside >= 40 ? beside : Math.min(beet, cx - tw / 2 - c.x - 16);
  const beetY = beside >= 40 ? c.y + c.h - 12 - beetW : by - beetW - 4;
  if (beetW >= 34 && beetY >= top - 4) photo(v, 'rote', { x: c.x + 8, y: beetY, w: beetW, h: beetW });
}

function diagram(v: PanelView, c: Rect, s: BeteState): void {
  const a = chart(v, c, {
    title: T(v, 'Farbe im Wasser (Modell)', 'Colour in the water (model)'),
    accent: RED,
    x0: BETE_T.min,
    x1: BETE_T.max,
    y1: 100,
    xTicks: [20, 30, 40, 50, 60, 70, 80],
    yTicks: [0, 25, 50, 75, 100],
    xLabel: T(v, 'Temperatur in °C', 'Temperature in °C'),
    yLabel: T(v, 'Farbaustritt in %', 'Colour released in %'),
  });
  if (v.hide) {
    veil(v, { x: a.left + 2, y: a.top, w: a.right - a.left - 2, h: a.bottom - a.top - 1 }, T(v, 'Erst vermuten', 'Guess first'));
    return;
  }
  const f = (t: number) => leak(t) * 100;
  if (s.model) curve(v, a, BETE_T.max, f, RED, { x0: BETE_T.min });
  const g = v.g;
  for (const t of points(s.text)) {
    g.beginPath();
    g.arc(a.X(t), a.Y(f(t)), 5, 0, Math.PI * 2);
    g.fillStyle = v.th.text;
    g.fill();
  }
  handle(v, a, s.temp, f(s.temp), RED);
  const txt = `${v.fmt.num(f(s.temp), f(s.temp) < 10 ? 1 : 0)} %`;
  const w = measure(v, txt, 13.5, 700);
  const right = a.X(s.temp) + 14 + w > a.right;
  // nahe 100 % läuft die Kurve waagerecht durch den Punkt: Zahl darunter
  const dy = f(s.temp) > 85 ? 20 : -10;
  label(v, txt, a.X(s.temp) + (right ? -14 : 14), Math.max(a.top + 8, Math.min(a.bottom - 10, a.Y(f(s.temp)) + dy)), { size: 13.5, weight: 700, align: right ? 'right' : 'left', halo: true });
  v.grab('temp', { x: a.left - 10, y: a.top - 8, w: a.right - a.left + 20, h: a.bottom - a.top + 20 }, (px) => s.setTemp(Math.round(Math.max(BETE_T.min, Math.min(BETE_T.max, a.invX(px))))));
}

function photos(v: PanelView, c: Rect): void {
  card(v, c);
  const caption = T(v, 'Foto zum Versuch, Temperaturen zugeordnet (Modell)', 'Photo of the experiment, temperatures assigned (model)');
  const capH = paragraph(v, caption, c.x + 12, c.y + 6, c.w - 24, { size: 11.5, color: v.th.muted, maxH: 32 });
  const top = c.y + 8 + capH;
  const h = c.y + c.h - top - 34;
  const w = Math.min(c.w - 16, (h * 4) / 3);
  const box: Rect = { x: c.x + (c.w - w) / 2, y: top, w, h: (w * 3) / 4 };
  if (v.hide) {
    veil(v, box, T(v, 'Lösung verdeckt', 'Answer hidden'));
    return;
  }
  const ok = photo(v, 'versuch', box);
  const g = v.g;
  PHOTO_T.forEach((t, i) => {
    const x = box.x + box.w * [0.228, 0.408, 0.587, 0.767][i]!;
    if (!ok) {
      g.save();
      roundRect(g, x - box.w * 0.06, box.y + 6, box.w * 0.12, box.h - 14, box.w * 0.06);
      g.fillStyle = withAlpha(RED, 0.06 + 0.9 * leak(t));
      g.fill();
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      g.stroke();
      g.restore();
    }
    // bei schmalem Foto abwechselnd höher und tiefer, damit sich nichts berührt
    const low = box.w < 260 && i % 2 === 1;
    label(v, `${t} °C`, x, box.y + box.h + (low ? 25 : 11), { size: 12, weight: 650, align: 'center' });
  });
}
