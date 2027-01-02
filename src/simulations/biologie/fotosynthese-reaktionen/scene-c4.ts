/** Ansicht „C4-Pflanzen“: CO₂-Aufnahme und Wasserverbrauch im Vergleich, Blattbau mit zwei Zelltypen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, chart, chip, curve, fit, frame, handle, label, legend, lineIcon, meter, photo, split, T, type PanelView } from '../../../sim-core/bio';
import { arrow, ball, block, C } from './draw';
import { ATP_PER_CO2, T_MAX, T_MIN, uptake, waterPerGram, type Plant } from './model';

export interface C4Scene {
  plant: Plant;
  t: number;
  open: number;
}

/** Blattquerschnitt als Schema: C3 mit einem Zelltyp, C4 mit Mesophyll und Bündelscheide */
function leaf(v: PanelView, r: Rect, s: C4Scene): void {
  const g = v.g;
  const c = C(v);
  const col = bioColors(v.th);
  const c4 = s.plant === 'c4';
  const green = col.chloroplast;
  const pale = mixColor(green, v.th.dark ? '#10161f' : '#ffffff', 0.72);
  const cell = (x: number, y: number, w: number, h: number, fill: string) => {
    roundRect(g, x, y, w, h, Math.min(w, h) * 0.3);
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = mixColor(green, '#000000', 0.25);
    g.lineWidth = 2;
    g.stroke();
  };
  const h = Math.min(r.h, 170);
  const y = r.y + (r.h - h) / 2;
  const gap = Math.max(26, r.w * 0.09);
  const w = c4 ? (r.w - gap) / 2 : r.w * 0.8;
  const x = c4 ? r.x : r.x + r.w * 0.1;
  const names = c4 ? [T(v, 'Mesophyllzelle', 'Mesophyll cell'), T(v, 'Bündelscheidenzelle', 'Bundle sheath cell')] : [T(v, 'Mesophyllzelle', 'Mesophyll cell')];
  cell(x, y + 20, w, h - 20, pale);
  label(v, names[0]!, x + w / 2, y + 9, { size: fit(v, names[0]!, 13, w, 700), weight: 700, align: 'center' });
  const open = s.open > 0;
  const tag = (t: string, cx: number, cy: number, color: string, width: number) => {
    block(v, cx - width / 2, cy - 12, width, 24, color, 12);
    label(v, t, cx, cy + 0.5, { size: fit(v, t, 12.5, width - 8, 750), weight: 750, align: 'center', color: '#ffffff' });
  };
  const calvinWheel = (cx: number, cy: number, rad: number) => {
    g.save();
    g.strokeStyle = open ? c.green : withAlpha(v.th.muted, 0.6);
    g.lineWidth = 5;
    g.beginPath();
    g.arc(cx, cy, rad, -1.2, 4.4);
    g.stroke();
    g.restore();
    arrow(v, cx + Math.cos(4.4) * rad, cy + Math.sin(4.4) * rad, cx + Math.cos(4.75) * rad + 2, cy + Math.sin(4.75) * rad, open ? c.green : v.th.muted, 5);
    if (open && !v.still) ball(v, cx + Math.cos(v.time * 1.4) * rad, cy + Math.sin(v.time * 1.4) * rad, 5, c.carbon);
    label(v, 'Calvin', cx, cy, { size: fit(v, 'Calvin', 12.5, rad * 1.7, 700), weight: 700, align: 'center' });
  };
  const inner = h - 20;
  const mid = y + 20 + inner / 2;
  const co2 = (px: number, py: number) => label(v, 'CO₂', px, py, { size: 13.5, weight: 750, align: 'center', color: c.green, halo: true });
  if (!c4) {
    co2(x + 24, mid);
    arrow(v, x + 44, mid, x + w / 2 - 48, mid, open ? c.green : withAlpha(v.th.muted, 0.5), 3);
    calvinWheel(x + w / 2, mid, Math.min(34, inner * 0.28));
    arrow(v, x + w / 2 + 46, mid, x + w - 66, mid, open ? c.green : withAlpha(v.th.muted, 0.5), 3);
    tag(T(v, 'Zucker', 'sugar'), x + w - 36, mid, c.atp, 58);
  } else {
    const bx = x + w + gap;
    cell(bx, y + 20, w, inner, mixColor(green, v.th.dark ? '#10161f' : '#ffffff', 0.5));
    label(v, names[1]!, bx + w / 2, y + 9, { size: fit(v, names[1]!, 13, w, 700), weight: 700, align: 'center' });
    co2(x + w / 2, y + 20 + inner * 0.16);
    arrow(v, x + w / 2, y + 20 + inner * 0.25, x + w / 2, y + 20 + inner * 0.37, open ? c.green : withAlpha(v.th.muted, 0.5), 2.5);
    tag(T(v, 'PEP-Carboxylase', 'PEP carboxylase'), x + w / 2, y + 20 + inner * 0.49, col.protein, w - 14);
    arrow(v, x + w / 2, y + 20 + inner * 0.6, x + w / 2, y + 20 + inner * 0.7, v.th.muted, 2.5);
    tag(T(v, '4-C-Säure', '4-C acid'), x + w / 2, y + 20 + inner * 0.82, c.carbon, w * 0.76);
    arrow(v, x + w - 6, y + 20 + inner * 0.82, bx + 10, y + 20 + inner * 0.7, c.carbon, 3);
    co2(bx + w * 0.22, y + 20 + inner * 0.62);
    arrow(v, bx + w * 0.3, y + 20 + inner * 0.5, bx + w * 0.46, y + 20 + inner * 0.4, open ? c.green : withAlpha(v.th.muted, 0.5), 2.5);
    calvinWheel(bx + w * 0.65, y + 20 + inner * 0.36, Math.min(28, inner * 0.2, w * 0.24));
    arrow(v, bx + w * 0.65, y + 20 + inner * 0.62, bx + w * 0.68, y + 20 + inner * 0.72, v.th.muted, 2.5);
    tag(T(v, 'Zucker', 'sugar'), bx + w * 0.68, y + 20 + inner * 0.83, c.atp, Math.min(70, w * 0.6));
  }
}

function graph(v: PanelView, r: Rect, s: C4Scene, setT: (t: number) => void): void {
  const cols = { c3: v.th.series[0]!, c4: v.th.series[3]! };
  const items = (['c3', 'c4'] as const).map((p) => ({ text: p === 'c3' ? T(v, 'C3 (Weizen)', 'C3 (wheat)') : T(v, 'C4 (Mais)', 'C4 (maize)'), icon: lineIcon(v, cols[p]) }));
  const lh = legend(v, items, r.x + 14, 0, r.w - 28, false);
  const a = chart(v, r, {
    title: T(v, 'CO₂-Aufnahme bei viel Licht', 'CO₂ uptake in bright light'),
    short: T(v, 'CO₂-Aufnahme', 'CO₂ uptake'),
    accent: v.th.series[3]!,
    x0: T_MIN,
    x1: T_MAX,
    y1: 140,
    xTicks: [10, 20, 30, 40],
    yTicks: [0, 70, 140],
    xLabel: T(v, 'Temperatur in °C', 'temperature in °C'),
    yLabel: T(v, 'Modellwerte', 'model values'),
    extraTop: lh,
  });
  legend(v, items, r.x + 14, a.top - 24 - lh, r.w - 28);
  if (!v.hide) for (const p of ['c3', 'c4'] as const) curve(v, a, T_MAX, (t) => uptake(p, t, s.open), cols[p], { x0: T_MIN, width: p === s.plant ? 3.2 : 2 });
  handle(v, a, s.t, v.hide ? null : uptake(s.plant, s.t, s.open), cols[s.plant]);
  v.grab('T', { x: a.left - 10, y: a.top - 8, w: a.right - a.left + 20, h: a.bottom - a.top + 28 }, (px) => setT(Math.round(Math.min(T_MAX, Math.max(T_MIN, a.invX(px))))));
}

function values(v: PanelView, r: Rect, s: C4Scene): void {
  const c = C(v);
  card(v, r, c.water);
  const y0 = cardTitle(v, r, T(v, 'Im Vergleich', 'Comparison'), c.water);
  const x = r.x + 14;
  // Foto rechts: Mais oder Weizen
  const pw = Math.min(92, r.w * 0.3);
  const ph = r.y + r.h - y0 - 8;
  const pic: Rect = { x: r.x + r.w - pw - 8, y: y0, w: pw, h: ph };
  // bei fast geschlossenen Spalten: Kaktus als Beispiel für den dritten Weg (CAM)
  const dry = s.open <= 20;
  if (dry) {
    const t = T(v, 'Kaktus: CAM', 'Cactus: CAM');
    label(v, t, pic.x + pw / 2, pic.y + ph - 6, { size: fit(v, t, 11.5, pw), weight: 650, align: 'center' });
  }
  if (!photo(v, dry ? 'kaktus' : s.plant === 'c4' ? 'mais' : 'weizen', dry ? { ...pic, h: ph - 16 } : pic)) {
    const g = v.g;
    const px = pic.x + pw / 2;
    g.strokeStyle = v.th.series[2]!;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(px, pic.y + ph);
    g.lineTo(px, pic.y + ph * 0.2);
    for (let i = 0; i < 4; i++) {
      const y = pic.y + ph * (0.75 - i * 0.15);
      g.moveTo(px, y);
      g.quadraticCurveTo(px + (i % 2 ? 1 : -1) * pw * 0.3, y - ph * 0.12, px + (i % 2 ? 1 : -1) * pw * 0.42, y);
    }
    g.stroke();
    ball(v, px, pic.y + ph * 0.18, 7, v.th.series[3]!);
  }
  const w = r.w - pw - 30;
  const water = waterPerGram(s.plant, s.t, s.open);
  const rows = [
    [T(v, 'CO₂-Aufnahme', 'CO₂ uptake'), v.fmt.num(Math.round(uptake(s.plant, s.t, s.open)), 0), uptake(s.plant, s.t, s.open) / 130, c.green],
    [T(v, 'Wasser je g', 'Water per g'), water === null ? '–' : `${v.fmt.num(Math.round(water / 10) * 10, 0)} g`, (water ?? 0) / 900, c.water],
    [T(v, 'ATP je CO₂', 'ATP per CO₂'), `${ATP_PER_CO2[s.plant]}`, ATP_PER_CO2[s.plant] / 5, c.atp],
  ] as const;
  const rh = Math.min(38, (r.y + r.h - y0 - 20) / 3);
  rows.forEach(([name, value, share, col], i) => meter(v, x, y0 + i * rh, w, name, value, v.hide ? null : share, col));
  const note = T(v, 'Wasser: je g Trockenmasse, Richtwert', 'Water: per g dry mass, rough value');
  label(v, note, x, r.y + r.h - 10, { size: fit(v, note, 11, w), color: v.th.muted });
}

export function drawC4(v: PanelView, r: Rect, s: C4Scene, setT: (t: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.4);
  const lh = Math.round(a.h * (f.narrow ? 1 : 0.64));
  const top: Rect = { x: a.x, y: a.y, w: a.w, h: lh };
  card(v, top, v.th.series[2]);
  const cw = (a.w - 24 - 8) / 2;
  (['c3', 'c4'] as const).forEach((p, i) => {
    const q: Rect = { x: a.x + 12 + i * (cw + 8), y: a.y + 10, w: cw, h: 30 };
    const t = p === 'c3' ? T(v, 'C3-Pflanze', 'C3 plant') : T(v, 'C4-Pflanze', 'C4 plant');
    chip(v, q, t, s.plant === p, v.th.series[p === 'c3' ? 0 : 3]!);
    v.hit(`typ-${p}`, q, t);
  });
  const note =
    s.open <= 0
      ? T(v, 'Spalten zu: Es kommt kein CO₂ nach.', 'Stomata closed: no more CO₂ gets in.')
      : s.plant === 'c4'
        ? T(v, 'Erst binden, dann in die zweite Zelle bringen.', 'Bind first, then move it to the second cell.')
        : T(v, 'Rubisco bindet das CO₂ direkt.', 'Rubisco binds CO₂ directly.');
  leaf(v, { x: a.x + 10, y: a.y + 48, w: a.w - 20, h: lh - 76 }, s);
  label(v, v.hide ? '?' : note, a.x + a.w / 2, a.y + lh - 14, { size: fit(v, note, 12.5, a.w - 20), align: 'center', color: v.th.muted });
  if (f.narrow) {
    const gh = Math.round(b.h * 0.58);
    graph(v, { x: b.x, y: b.y, w: b.w, h: gh }, s, setT);
    values(v, { x: b.x, y: b.y + gh + f.gap, w: b.w, h: b.h - gh - f.gap }, s);
  } else {
    values(v, { x: a.x, y: a.y + lh + f.gap, w: a.w, h: a.h - lh - f.gap }, s);
    graph(v, b, s, setT);
  }
}
