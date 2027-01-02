/** Ansicht „Antibiotikum“: Bakterien (oder Viren) über zehn Tage (Modell). */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, curve, fit, frame, handle, label, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { CAP, course, DAYS, share, virusLoad, type Day } from './model';
import { ball, drawVirus, inside, palette, rod, thumbPhoto, TAU } from './draw';

/** Plätze in der Schale (Sonnenblumenmuster), in zufälliger Reihenfolge */
function places(seed: number): [number, number, number][] {
  const r = seededRandom(seed * 31 + 5);
  const out = Array.from({ length: CAP }, (_, i): [number, number, number] => {
    const a = i * 2.399963;
    const d = Math.sqrt((i + 0.5) / CAP);
    return [Math.cos(a) * d, Math.sin(a) * d, r() * Math.PI];
  });
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function dish(v: PanelView, r: Rect, d: Day, day: number, virus: boolean, stop: number, seed: number): void {
  const g = v.g;
  const p = palette(v);
  const c = v.th.series[virus ? 3 : 0]!;
  card(v, r, c);
  const title = virus ? T(v, `Viren im Körper, Tag ${day}`, `Viruses in the body, day ${day}`) : T(v, `Bakterien im Körper, Tag ${day}`, `Bacteria in the body, day ${day}`);
  const top = cardTitle(v, r, title, c, T(v, `Tag ${day}`, `Day ${day}`));
  const legendH = 62;
  const R = Math.min((r.w - 24) / 2, (r.y + r.h - top - legendH - 8) / 2);
  const cx = r.x + r.w / 2;
  const cy = top + R + 2;
  g.save();
  g.fillStyle = v.th.dark ? '#0f1720' : '#f7f1ee';
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  const spots = places(seed);
  const len = Math.max(7, R * 0.1);
  const at = (i: number): [number, number, number] => {
    const [x, y, a] = spots[i]!;
    return [cx + x * (R - len * 0.7), cy + y * (R - len * 0.7), a];
  };
  const s = Math.round(d.s);
  const res = Math.round(d.r);
  const taking = day >= 1 && day <= stop;
  if (virus) {
    const n = virusLoad(day);
    for (let i = 0; i < n; i++) {
      const [x, y] = at(i);
      drawVirus(v, x, y, Math.max(2.4, R * 0.024), null, { spikes: R > 100, shadow: false });
    }
  } else {
    for (let i = 0; i < res; i++) {
      const [x, y, a] = at(i);
      rod(v, x, y, len, len * 0.46, a, p.resist, { ring: v.th.text });
    }
    for (let i = 0; i < s; i++) {
      const [x, y, a] = at(res + i);
      rod(v, x, y, len, len * 0.46, a, p.sens);
    }
  }
  // Legende und Zahlen, sie passen zu den gezeichneten Figuren
  let y = cy + R + 14;
  const row = (draw: () => void, text: string) => {
    draw();
    label(v, text, r.x + 34, y, { size: fit(v, text, 13, r.w - 42) });
    y += 18;
  };
  if (virus) row(() => drawVirus(v, r.x + 20, y, 5, null, { shadow: false }), v.hide ? T(v, 'Viren', 'viruses') : T(v, `Viren: ${virusLoad(day)}`, `Viruses: ${virusLoad(day)}`));
  else {
    row(() => rod(v, r.x + 20, y, 16, 8, 0, p.sens), T(v, `empfindlich: ${s}`, `sensitive: ${s}`));
    row(() => rod(v, r.x + 20, y, 16, 8, 0, p.resist, { ring: v.th.text }), T(v, `resistent: ${res}`, `resistant: ${res}`));
  }
  const state = stop === 0 || day === 0 ? T(v, 'Kein Antibiotikum', 'No antibiotic') : taking ? T(v, 'Antibiotikum wird genommen', 'Antibiotic being taken') : T(v, 'Antibiotikum abgesetzt', 'Antibiotic stopped');
  const line = virus ? `${state}: ${T(v, 'Viren sind nicht betroffen', 'viruses are not affected')}` : v.hide ? state : `${state} · ${T(v, 'resistent', 'resistant')} ${v.fmt.num(share(d) * 100, 0)} %`;
  paragraph(v, line, r.x + 12, y - 8, r.w - 24, { size: 12.5, weight: 650, maxH: r.y + r.h - y + 4 });
}

function graph(v: PanelView, r: Rect, data: readonly Day[], day: number, virus: boolean, setDay: (d: number) => void): void {
  const p = palette(v);
  const a = chart(v, r, {
    title: virus ? T(v, 'Mit und ohne gleich (Modell)', 'Same with and without (model)') : T(v, 'Verlauf (Modell)', 'Course (model)'),
    accent: v.th.series[4]!,
    x1: DAYS,
    y1: CAP,
    xTicks: [0, 2, 4, 6, 8, 10],
    yTicks: [0, 50, 100, 150, 200],
    xLabel: T(v, 'Tage', 'days'),
    yLabel: virus ? T(v, 'Viren', 'viruses') : T(v, 'Bakterien', 'bacteria'),
  });
  if (v.hide) veil(v, { x: a.left + 6, y: a.top, w: a.right - a.left - 12, h: a.bottom - a.top - 6 }, T(v, 'Was geschieht?', 'What happens?'));
  else {
    const lerp = (f: (i: number) => number) => (x: number) => {
      const i = Math.min(DAYS - 1, Math.floor(x));
      return f(i) + (f(i + 1) - f(i)) * (x - i);
    };
    if (virus) {
      curve(v, a, DAYS, lerp(virusLoad), v.th.series[3]!, { width: 3 });
    } else {
      curve(v, a, DAYS, lerp((i) => Math.round(data[i]!.s)), p.sens, { width: 2.8 });
      curve(v, a, DAYS, lerp((i) => Math.round(data[i]!.r)), p.resist, { width: 2.8, dash: [7, 4] });
    }
  }
  handle(v, a, day, v.hide ? null : virus ? virusLoad(day) : Math.round(data[day]!.r), virus ? v.th.series[3]! : p.resist);
  v.grab('tag', { x: a.left - 8, y: a.top - 6, w: a.right - a.left + 16, h: a.bottom - a.top + 24 }, (px) => setDay(Math.round(Math.min(DAYS, Math.max(0, a.invX(px))))));
}

function schedule(v: PanelView, r: Rect, day: number, stop: number): void {
  const g = v.g;
  const c = v.th.series[4]!;
  card(v, r);
  const tw = Math.min(66, r.w * 0.17);
  thumbPhoto(v, 'pills', { x: r.x + 8, y: r.y + 8, w: tw, h: r.h - 16 }, '', (q) => {
    for (let i = 0; i < 4; i++) ball(v, q.x + q.w * (0.3 + 0.4 * (i % 2)), q.y + q.h * (0.3 + 0.4 * Math.floor(i / 2)), Math.min(q.w, q.h) * 0.16, '#d6dbe4');
  }, 'contain');
  const x0 = r.x + tw + 16;
  const w = r.x + r.w - 8 - x0;
  const text = stop === 0 ? T(v, 'Kein Antibiotikum', 'No antibiotic') : stop >= DAYS ? T(v, 'Einnahme an allen 10 Tagen', 'Taken on all 10 days') : T(v, `Einnahme bis Tag ${stop}`, `Taken up to day ${stop}`);
  label(v, text, x0, r.y + 17, { size: fit(v, text, 13.5, w, 650), weight: 650 });
  const bw = w / DAYS;
  const bh = Math.max(22, Math.min(30, r.h - 38));
  for (let d = 1; d <= DAYS; d++) {
    const q: Rect = { x: x0 + (d - 1) * bw + 1, y: r.y + 28, w: bw - 2, h: bh };
    roundRect(g, q.x, q.y, q.w, q.h, 6);
    g.fillStyle = d <= stop ? withAlpha(c, v.th.dark ? 0.5 : 0.28) : withAlpha(v.th.text, 0.06);
    g.fill();
    g.strokeStyle = d === day ? v.th.text : withAlpha(c, d <= stop ? 0.8 : 0.25);
    g.lineWidth = d === day ? 2.2 : 1;
    g.stroke();
    label(v, `${d}`, q.x + q.w / 2, q.y + q.h / 2, { size: 11.5, align: 'center', weight: d <= stop ? 700 : 400 });
    v.hit(`bis-${d}`, q, T(v, `Einnahme bis Tag ${d}`, `Taken up to day ${d}`));
  }
}

function info(v: PanelView, r: Rect): void {
  card(v, r);
  const narrowPhoto = Math.min(86, (r.h - 30) * 1.1, r.w * 0.2);
  const ph = Math.min(r.h - 24, narrowPhoto);
  const q = (i: number): Rect => ({ x: r.x + 10 + i * (narrowPhoto + 8), y: r.y + 8, w: narrowPhoto, h: ph });
  thumbPhoto(v, 'hemm', q(0), T(v, 'Hemmhof-Test', 'zone test'), (b) => {
    ball(v, b.x + b.w / 2, b.y + b.h / 2, b.w * 0.44, '#c9c79a');
    ball(v, b.x + b.w / 2, b.y + b.h / 2, b.w * 0.2, '#8f9a72');
    ball(v, b.x + b.w / 2, b.y + b.h / 2, b.w * 0.07, '#f2f2ee');
  }, 'contain');
  thumbPhoto(v, 'mold', q(1), T(v, 'Penicillium', 'Penicillium'), (b) => {
    ball(v, b.x + b.w / 2, b.y + b.h / 2, b.w * 0.42, '#d5cfae');
    ball(v, b.x + b.w / 2, b.y + b.h / 2, b.w * 0.3, '#5f8f7c');
  }, 'contain');
  const x = q(2).x + 2;
  const advice = T(v, 'Antibiotika so nehmen, wie es die Ärztin oder der Arzt verordnet.', 'Take antibiotics as your doctor prescribes.');
  const more = T(v, 'Klare Zone im Test: Dort wachsen die Bakterien nicht. Der Schimmelpilz Penicillium lieferte Penicillin.', 'Clear zone in the test: the bacteria do not grow there. The mould Penicillium gave us penicillin.');
  const used = paragraph(v, advice, x, r.y + 8, r.x + r.w - x - 8, { size: 12.5, weight: 650, maxH: r.h - 16 });
  if (r.h - 16 - used > 28) paragraph(v, more, x, r.y + 12 + used, r.x + r.w - x - 8, { size: 12, color: v.th.muted, maxH: r.h - 20 - used });
}

export interface AntiOptions {
  day: number;
  virus: boolean;
  stop: number;
  seed: number;
  setDay: (d: number) => void;
}

export function drawAntibiotic(v: PanelView, r: Rect, o: AntiOptions): void {
  const f = frame(r);
  const data = course(o.seed, o.virus ? 0 : o.stop);
  const day = o.day;
  const [a, b] = split(r, f, 0.44, 0.38);
  // bei verdeckter Lösung zeigt die Schale nur den Start
  const shown = v.hide ? 0 : day;
  inside(v, a, () => dish(v, a, data[shown]!, shown, o.virus, o.stop, o.seed));
  const sh = f.narrow ? 70 : 72;
  const ih = f.narrow ? Math.max(100, b.h * 0.25) : 104;
  const gr: Rect = { x: b.x, y: b.y, w: b.w, h: b.h - sh - ih - 2 * f.gap };
  const sc: Rect = { x: b.x, y: gr.y + gr.h + f.gap, w: b.w, h: sh };
  const inf: Rect = { x: b.x, y: sc.y + sc.h + f.gap, w: b.w, h: ih };
  inside(v, gr, () => graph(v, gr, data, day, o.virus, o.setDay));
  inside(v, sc, () => schedule(v, sc, day, o.stop));
  inside(v, inf, () => info(v, inf));
}
