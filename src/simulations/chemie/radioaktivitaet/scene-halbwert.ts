/**
 * Ansicht „Halbwertszeit“: Würfelmodell (Würfe, aussortierte Würfel, Kurve
 * mit Theorie), Altersbestimmung mit Kohlenstoff-14 (Probe, Anteil, Alter)
 * und Medizin (Tracer, Kurve Anteil gegen Zeit).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, measure, paragraph, T, type View } from './common';
import { chartFrame, dot, drawDie, drawTiles, guide, polyline, type AxisSpec, type DieState } from './devices';
import { C14_HALF_LIFE, c14Age, DICE_HALF_LIFE, diceExpected, hlSeconds, measuredHalfLife, remaining, rollDice, SAMPLES, TRACERS, type Tracer, UNIT_SECONDS } from './model';

export type HalbPart = 'wuerfel' | 'alter' | 'medizin';

export interface HalbState {
  part: HalbPart;
  simple: boolean;
  dn: number;
  dk: number;
  seed: number;
  /** Würfeln läuft: Fortschritt 0…1 */
  roll: number | null;
  sample: string;
  pc: number;
  tracer: string;
  tt: number;
}

/** Schrittweite des Zeitreglers je Tracer in der Einheit der Halbwertszeit */
export const TT_STEP: Record<string, number> = { tc99m: 1, f18: 15, i131: 1 };
export const TT_MAX = 48;

export const ttTime = (tracer: Tracer, tt: number): number => tt * (TT_STEP[tracer.id] ?? 1);

export function unitName(v: View, u: string): string {
  const de = v.lang === 'de';
  const m: Record<string, [string, string]> = { h: ['Stunden', 'hours'], min: ['Minuten', 'minutes'], d: ['Tage', 'days'], a: ['Jahre', 'years'], s: ['Sekunden', 'seconds'], ms: ['ms', 'ms'] };
  return m[u]![de ? 0 : 1];
}

const SAMPLE_SHORT: Record<string, [string, string]> = {
  holzkohle: ['Holzkohle', 'Charcoal'],
  balken: ['Holz­balken', 'Wood beam'],
  leinen: ['Leinen', 'Linen'],
  mammut: ['Mammut', 'Mammoth'],
};

const hash = (n: number): number => {
  let h = (n * 2654435761) >>> 0;
  h ^= h >>> 15;
  return ((Math.imul(h, 2246822519) >>> 0) % 1000) / 1000;
};

/** Halbwertszeit mit bis zu zwei Nachkommastellen (8,02 Tage, 6,01 h), ohne Endnullen */
const hlNum = (v: View, hl: number): string => (hl % 1 ? v.fmt.fixed(hl, 2).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '') : v.fmt.num(hl, 0));

/* ------------------------------------------------------------------ */
/* Aufteilung                                                          */
/* ------------------------------------------------------------------ */

interface Layout {
  tiles: Rect;
  a: Rect;
  b: Rect;
  c: Rect;
}

function layout(r: Rect): Layout {
  const pad = 10;
  const narrow = r.w < 640;
  const th = narrow ? 56 : 62;
  const tiles: Rect = { x: pad, y: pad, w: r.w - 2 * pad, h: th };
  const y = 2 * pad + th;
  const H = r.h - y - pad;
  if (!narrow) {
    const w1 = Math.floor((r.w - 3 * pad) * 0.46);
    const w2 = r.w - 3 * pad - w1;
    const bh = Math.round((H - pad) * 0.55);
    return { tiles, a: { x: pad, y, w: w1, h: H }, b: { x: 2 * pad + w1, y, w: w2, h: bh }, c: { x: 2 * pad + w1, y: y + bh + pad, w: w2, h: H - bh - pad } };
  }
  const w = r.w - 2 * pad;
  const avail = H - 2 * pad;
  const ha = Math.round(avail * 0.4);
  const hb = Math.round(avail * 0.32);
  return { tiles, a: { x: pad, y, w, h: ha }, b: { x: pad, y: y + ha + pad, w, h: hb }, c: { x: pad, y: y + ha + hb + 2 * pad, w, h: avail - ha - hb } };
}

export function drawHalbView(v: View, r: Rect, s: HalbState): void {
  const L = layout(r);
  const accent = v.th.series[0]!;
  const g = v.g;
  drawTiles(
    v,
    L.tiles,
    [
      {
        id: 'ht:wuerfel',
        text: T(v, 'Würfelmodell', 'Dice model'),
        sel: s.part === 'wuerfel',
        icon: (b) => drawDie(v, b.x + b.w / 2 - Math.min(b.w, b.h) / 2, b.y, Math.min(b.w, b.h), 5, 'alive', false),
      },
      {
        id: 'ht:alter',
        text: T(v, 'Alters­bestimmung', 'Dating'),
        sel: s.part === 'alter',
        icon: (b) => {
          const pts: [number, number][] = [];
          for (let i = 0; i <= 20; i++) pts.push([b.x + b.w * 0.2 + (b.w * 0.6 * i) / 20, b.y + 2 + (b.h - 4) * (1 - Math.pow(0.5, i / 7))]);
          polyline(v, pts, accent, 2.2);
        },
      },
      {
        id: 'ht:medizin',
        text: T(v, 'Medizin', 'Medicine'),
        sel: s.part === 'medizin',
        icon: (b) => {
          const c = Math.min(b.w, b.h) / 2 - 2;
          const cx = b.x + b.w / 2;
          const cy = b.y + b.h / 2;
          g.save();
          g.fillStyle = v.th.series[1]!;
          roundRect(g, cx - c * 0.28, cy - c, c * 0.56, c * 2, 2);
          g.fill();
          roundRect(g, cx - c, cy - c * 0.28, c * 2, c * 0.56, 2);
          g.fill();
          g.restore();
        },
      },
    ],
    accent,
  );
  if (s.part === 'wuerfel') drawDiceView(v, L, s);
  else if (s.part === 'alter') drawDatingView(v, L, s);
  else drawMedView(v, L, s);
}

/* ------------------------------------------------------------------ */
/* Würfelmodell                                                        */
/* ------------------------------------------------------------------ */

function drawDiceView(v: View, L: Layout, s: HalbState): void {
  const accent = v.th.series[0]!;
  const n0 = s.dn;
  const run = rollDice(n0, s.dk, s.seed);
  const next = s.roll !== null ? rollDice(n0, s.dk + 1, s.seed) : null;
  const left = run.counts[s.dk]!;
  // Würfelkarte
  card(v, L.a, accent);
  const y0 = cardTitle(v, L.a, T(v, `${n0} Würfel · übrig: ${left}`, `${n0} dice · left: ${left}`), accent, T(v, `übrig: ${left}`, `left: ${left}`));
  const legH = L.a.w < 400 ? 34 : 20;
  const area: Rect = { x: L.a.x + 12, y: y0, w: L.a.w - 24, h: L.a.y + L.a.h - y0 - legH - 8 };
  let sz = Math.floor(Math.sqrt((area.w * area.h) / n0));
  let cols = Math.max(1, Math.floor(area.w / sz));
  while (Math.ceil(n0 / cols) * sz > area.h && sz > 6) {
    sz--;
    cols = Math.max(1, Math.floor(area.w / sz));
  }
  const gx = area.x + (area.w - cols * sz) / 2;
  for (let i = 0; i < n0; i++) {
    const x = gx + (i % cols) * sz;
    const y = area.y + Math.floor(i / cols) * sz;
    const out = run.removedAt[i]! > 0;
    let state: DieState = out ? 'out' : 'alive';
    let face = run.lastFaces[i]!;
    if (next && !out) {
      const p = s.roll!;
      if (p < 0.5) face = 1 + Math.floor(hash(i * 31 + Math.floor(p * 12)) * 6);
      else {
        face = next.lastFaces[i]!;
        if (next.removedAt[i] === s.dk + 1) state = 'six';
      }
    }
    drawDie(v, x, y, sz, face, state, i === 0);
  }
  paragraph(v, T(v, 'Grüner Rahmen: markierter Würfel. Sechs = aussortiert (×).', 'Green frame: marked die. A six = removed (×).'), L.a.x + 12, L.a.y + L.a.h - legH - 2, L.a.w - 24, { size: 12, color: v.th.muted, lineHeight: 15, maxH: legH });
  // Kurve
  card(v, L.b, v.th.series[2]);
  const t0 = cardTitle(v, L.b, T(v, 'Übrige Würfel', 'Dice left'), v.th.series[2]);
  const xMax = s.dk > 16 ? 30 : 16;
  const xa: AxisSpec = { min: 0, max: xMax, ticks: Array.from({ length: xMax / 4 + 1 }, (_, i) => ({ v: i * 4, text: String(i * 4) })), title: T(v, 'Würfe', 'throws') };
  const ya: AxisSpec = { min: 0, max: n0, ticks: [0, 0.5, 1].map((f) => ({ v: n0 * f, text: v.fmt.num(n0 * f, 0) })), title: '' };
  const f = chartFrame(v, { x: L.b.x + 6, y: t0 - 4, w: L.b.w - 12, h: L.b.y + L.b.h - t0 - 2 }, xa, ya);
  guide(v, f.plot.x, f.py(n0 / 2), f.px(xMax), f.py(n0 / 2), withAlpha(v.th.muted, 0.7));
  guide(v, f.px(DICE_HALF_LIFE), f.py(n0 / 2), f.px(DICE_HALF_LIFE), f.plot.y + f.plot.h, v.th.series[3]!);
  const th: [number, number][] = [];
  for (let k = 0; k <= xMax; k += 0.25) th.push([f.px(k), f.py(diceExpected(n0, k))]);
  polyline(v, th, v.th.series[2]!, 2.2);
  for (let k = 0; k <= s.dk; k++) dot(v, f.px(k), f.py(run.counts[k]!), 3.6, v.th.series[0]!);
  const lt = T(v, `Halbwertszeit ≈ ${v.fmt.num(DICE_HALF_LIFE, 1)} Würfe`, `half-life ≈ ${v.fmt.num(DICE_HALF_LIFE, 1)} throws`);
  const lx = f.px(DICE_HALF_LIFE) + 6;
  label(v, lt, Math.min(lx, f.plot.x + f.plot.w - measure(v, lt, 12)), f.py(n0 / 2) - 10, { size: 12, color: v.th.series[3], weight: 650, halo: true });
  // Text
  card(v, L.c, v.th.series[4]);
  let y = cardTitle(v, L.c, T(v, 'Was zeigt das?', 'What does it show?'), v.th.series[4]);
  const x0 = L.c.x + 14;
  const w = L.c.w - 28;
  const bottom = L.c.y + L.c.h - 8;
  const exp = diceExpected(n0, s.dk);
  y += paragraph(v, T(v, `Nach ${s.dk} Würfen: ${left} übrig, erwartet ${v.fmt.num(exp, 1)}.`, `After ${s.dk} throws: ${left} left, expected ${v.fmt.num(exp, 1)}.`), x0, y, w, { size: 14, weight: 650, maxH: 40 }) + 4;
  const mh = measuredHalfLife(run.counts);
  let body = s.simple
    ? T(v, 'Jeder Würfel mit einer Sechs „zerfällt“ und wird aussortiert. Nach etwa 4 Würfen ist nur noch die Hälfte übrig: Das ist die Halbwertszeit des Modells.', 'Each die showing a six “decays” and is removed. After about 4 throws only half is left: that is the half-life of the model.')
    : T(v, `Pro Wurf bleibt der Anteil 5/6. (5/6)^k = ½ ergibt k = ln 2 / ln(6/5) ≈ ${v.fmt.num(DICE_HALF_LIFE, 2)} Würfe.`, `Per throw the fraction 5/6 stays. (5/6)^k = ½ gives k = ln 2 / ln(6/5) ≈ ${v.fmt.num(DICE_HALF_LIFE, 2)} throws.`);
  if (mh !== null && !s.simple) body += T(v, ` Gemessen: ${v.fmt.num(mh, 1)} Würfe.`, ` Measured: ${v.fmt.num(mh, 1)} throws.`);
  y += paragraph(v, body, x0, y, w, { size: 13.5, maxH: Math.max(30, (bottom - y) * 0.6) }) + 4;
  const fall = run.removedAt[0]!;
  const mark = fall > 0 && fall <= s.dk ? T(v, `Der markierte Würfel ist im Wurf ${fall} herausgefallen. Mit „Neu“ fällt er vielleicht ganz anders heraus: Wann ein einzelner Kern zerfällt, ist Zufall.`, `The marked die dropped out in throw ${fall}. After “New” it may drop out quite differently: when a single nucleus decays is pure chance.`) : T(v, 'Der markierte Würfel ist noch dabei. Wann er herausfällt, kann niemand vorhersagen.', 'The marked die is still in. Nobody can predict when it drops out.');
  if (y < bottom - 14) paragraph(v, mark, x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y });
}

/* ------------------------------------------------------------------ */
/* Altersbestimmung                                                    */
/* ------------------------------------------------------------------ */

/** Foto-Schlüssel je Probe (Datei fehlt sie noch, zeichnet `sampleIcon` die Ersatzgrafik). */
const SAMPLE_IMAGE: Record<string, string> = { holzkohle: 'holzkohle', balken: 'holzbalken', leinen: 'leinenstoff', mammut: 'mammutknochen' };

/** Ersatzgrafik der Proben (Farben aus dem Theme). */
function sampleIcon(v: View, id: string): (b: Rect) => void {
  return (b) => {
    const g = v.g;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const w = Math.min(b.w, b.h * 1.5) * 0.85;
    const h = Math.min(b.h, w) * 0.8;
    const ink = withAlpha(v.th.text, 0.55);
    const wood = v.th.series[3]!;
    g.save();
    g.lineWidth = 1;
    g.strokeStyle = ink;
    if (id === 'holzkohle') {
      // drei kantige Kohlestücke mit einzelnen glimmenden Bruchkanten
      const coal = mixColor(v.th.text, v.th.bg, v.th.dark ? 0.55 : 0.12);
      const lumps: [number, number, number][] = [[-0.26, 0.12, 0.34], [0.22, 0.16, 0.3], [0, -0.2, 0.32]];
      for (const [dx, dy, q] of lumps) {
        const lx = cx + dx * w;
        const ly = cy + dy * h;
        const r = h * q;
        g.beginPath();
        g.moveTo(lx - r, ly + r * 0.2);
        g.lineTo(lx - r * 0.5, ly - r);
        g.lineTo(lx + r * 0.6, ly - r * 0.8);
        g.lineTo(lx + r, ly + r * 0.3);
        g.lineTo(lx + r * 0.2, ly + r);
        g.closePath();
        g.fillStyle = coal;
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(lx - r * 0.5, ly - r * 0.4);
        g.lineTo(lx + r * 0.1, ly - r * 0.1);
        g.strokeStyle = withAlpha(v.th.bg, 0.5);
        g.stroke();
        g.strokeStyle = ink;
      }
    } else if (id === 'balken') {
      // Balken mit Maserung und Jahresringen am Schnittende
      const bh = h * 0.62;
      const bx = cx - w / 2;
      const by = cy - bh / 2;
      const body = mixColor(wood, v.th.bg, 0.35);
      roundRect(g, bx, by, w * 0.86, bh, 2);
      g.fillStyle = body;
      g.fill();
      g.stroke();
      g.strokeStyle = withAlpha(v.th.text, 0.3);
      for (const f of [0.28, 0.5, 0.72]) {
        g.beginPath();
        g.moveTo(bx + 3, by + bh * f);
        g.lineTo(bx + w * 0.86 - 3, by + bh * f);
        g.stroke();
      }
      g.strokeStyle = ink;
      const ex = bx + w * 0.86;
      g.beginPath();
      g.ellipse(ex, cy, w * 0.07, bh / 2, 0, 0, Math.PI * 2);
      g.fillStyle = mixColor(wood, v.th.bg, 0.15);
      g.fill();
      g.stroke();
      g.beginPath();
      g.ellipse(ex, cy, w * 0.04, bh * 0.3, 0, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.ellipse(ex, cy, w * 0.018, bh * 0.12, 0, 0, Math.PI * 2);
      g.stroke();
    } else if (id === 'leinen') {
      // gefaltetes Tuch mit Gewebemuster
      const cloth = mixColor(wood, v.th.bg, v.th.dark ? 0.35 : 0.8);
      g.beginPath();
      g.moveTo(cx - w / 2, cy - h / 3);
      g.bezierCurveTo(cx - w / 4, cy - h / 2, cx, cy - h / 6, cx + w / 2, cy - h / 3);
      g.lineTo(cx + w / 2, cy + h / 3);
      g.bezierCurveTo(cx, cy + h / 6, cx - w / 4, cy + h / 2, cx - w / 2, cy + h / 3);
      g.closePath();
      g.fillStyle = cloth;
      g.fill();
      g.stroke();
      g.save();
      g.clip();
      g.strokeStyle = withAlpha(v.th.text, 0.22);
      for (let k = -w / 2 + 4; k < w / 2; k += 4) {
        g.beginPath();
        g.moveTo(cx + k, cy - h / 2);
        g.lineTo(cx + k, cy + h / 2);
        g.stroke();
      }
      for (let k = -h / 2 + 4; k < h / 2; k += 4) {
        g.beginPath();
        g.moveTo(cx - w / 2, cy + k);
        g.lineTo(cx + w / 2, cy + k);
        g.stroke();
      }
      g.restore();
      // Falte
      g.beginPath();
      g.moveTo(cx - w * 0.1, cy - h * 0.3);
      g.quadraticCurveTo(cx, cy, cx - w * 0.05, cy + h * 0.32);
      g.strokeStyle = withAlpha(v.th.text, 0.5);
      g.stroke();
    } else {
      // Knochen mit zwei Gelenkköpfen und Poren
      const bone = mixColor(wood, v.th.bg, v.th.dark ? 0.3 : 0.78);
      const sh = h * 0.2;
      const kx = w / 2 - h * 0.15;
      g.beginPath();
      roundRect(g, cx - kx, cy - sh / 2, kx * 2, sh, sh / 2);
      g.fillStyle = bone;
      g.fill();
      g.stroke();
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          g.beginPath();
          g.arc(cx + sx * kx, cy + sy * h * 0.16, h * 0.17, 0, Math.PI * 2);
          g.fillStyle = bone;
          g.fill();
          g.stroke();
        }
      }
      g.fillStyle = withAlpha(v.th.text, 0.35);
      for (const [dx, dy] of [[-0.15, 0], [0.05, -0.04], [0.2, 0.03]] as [number, number][]) {
        g.beginPath();
        g.arc(cx + dx * w, cy + dy * h, 1.2, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  };
}

function drawDatingView(v: View, L: Layout, s: HalbState): void {
  const accent = v.th.series[3]!;
  const frac = s.pc / 100;
  const age = c14Age(frac);
  card(v, L.a, accent);
  let y = cardTitle(v, L.a, T(v, 'Probe wählen', 'Choose a sample'), accent);
  const x0 = L.a.x + 12;
  const w = L.a.w - 24;
  const bottom = L.a.y + L.a.h - 8;
  const th = Math.max(54, Math.min(84, (bottom - y) * 0.42));
  drawTiles(
    v,
    { x: x0, y, w, h: th },
    SAMPLES.map((sm) => ({ id: `pr:${sm.id}`, text: SAMPLE_SHORT[sm.id]![v.lang === 'de' ? 0 : 1], sel: s.sample === sm.id, image: SAMPLE_IMAGE[sm.id], icon: sampleIcon(v, sm.id) })),
    accent,
  );
  y += th + 10;
  const nm = loc(v, SAMPLES.find((q) => q.id === s.sample)?.name ?? SAMPLES[0]!.name);
  y += paragraph(v, nm, x0, y, w, { size: 12.5, color: v.th.muted, maxH: 34 }) + 2;
  label(v, T(v, `C-14-Anteil: ${v.fmt.num(s.pc, 0)} % (lebendes Material = 100 %)`, `C-14 share: ${v.fmt.num(s.pc, 0)} % (living material = 100 %)`), x0, y + 8, { size: 13.5, weight: 600 });
  y += 24;
  if (y < bottom - 8) {
    const big = `${T(v, 'Alter', 'Age')}: ${v.fmt.num(Math.round(age / 10) * 10, 0)} ${T(v, 'Jahre', 'years')}`;
    let size = 20;
    while (size > 14 && measure(v, big, size, 750) > w) size--;
    label(v, big, x0, y + 12, { size, weight: 750, color: accent });
  }
  // Kurve
  card(v, L.b, v.th.series[2]);
  const t0 = cardTitle(v, L.b, T(v, 'Anteil C-14 über die Zeit', 'C-14 share over time'), v.th.series[2], T(v, 'Anteil C-14', 'C-14 share'));
  const xa: AxisSpec = { min: 0, max: 40000, ticks: [0, 10000, 20000, 30000, 40000].map((t) => ({ v: t, text: v.fmt.num(t, 0) })), title: T(v, 'Alter in Jahren', 'age in years') };
  const ya: AxisSpec = { min: 0, max: 100, ticks: [0, 25, 50, 75, 100].map((t) => ({ v: t, text: `${t} %` })), title: '' };
  const f = chartFrame(v, { x: L.b.x + 6, y: t0 - 4, w: L.b.w - 12, h: L.b.y + L.b.h - t0 - 2 }, xa, ya);
  const pts: [number, number][] = [];
  for (let t = 0; t <= 40000; t += 400) pts.push([f.px(t), f.py(100 * remaining(t, C14_HALF_LIFE))]);
  polyline(v, pts, v.th.series[2]!, 2.4);
  for (let k = 1; k <= 3; k++) {
    const t = C14_HALF_LIFE * k;
    const p = 100 * Math.pow(0.5, k);
    guide(v, f.px(t), f.py(p), f.px(t), f.plot.y + f.plot.h, withAlpha(v.th.muted, 0.8));
    dot(v, f.px(t), f.py(p), 3.8, v.th.series[2]!);
    label(v, `${v.fmt.num(p, p % 1 ? 1 : 0)} %`, f.px(t) + 6, f.py(p) - 9, { size: 12, color: v.th.text, halo: true });
  }
  guide(v, f.plot.x, f.py(s.pc), f.px(age), f.py(s.pc), v.th.series[3]!);
  guide(v, f.px(age), f.py(s.pc), f.px(age), f.plot.y + f.plot.h, v.th.series[3]!);
  dot(v, f.px(age), f.py(s.pc), 5.5, v.th.series[3]!);
  // Text
  card(v, L.c, v.th.series[4]);
  let y2 = cardTitle(v, L.c, T(v, 'Wie geht das?', 'How does it work?'), v.th.series[4]);
  const cx0 = L.c.x + 14;
  const cw = L.c.w - 28;
  const cb = L.c.y + L.c.h - 8;
  const body = s.simple
    ? T(v, 'Lebende Pflanzen nehmen C-14 auf. Nach dem Tod zerfällt es: Alle 5730 Jahre bleibt nur die Hälfte. Je weniger C-14, desto älter die Probe.', 'Living plants take up C-14. After death it decays: every 5730 years only half is left. The less C-14, the older the sample.')
    : T(v, `t = 5730 a · log₂(100 % / ${v.fmt.num(s.pc, 0)} %) ≈ ${v.fmt.num(Math.round(age / 10) * 10, 0)} a.`, `t = 5730 a · log₂(100 % / ${v.fmt.num(s.pc, 0)} %) ≈ ${v.fmt.num(Math.round(age / 10) * 10, 0)} a.`);
  y2 += paragraph(v, body, cx0, y2, cw, { size: 13.5, maxH: Math.max(32, (cb - y2) * 0.65) }) + 4;
  if (y2 < cb - 14) paragraph(v, T(v, 'Annahme: Der C-14-Anteil in der Luft war immer gleich (in Wirklichkeit wird kalibriert). Werte der Proben sind Beispiele.', 'Assumption: the C-14 share in air was always the same (in reality it is calibrated). Sample values are examples.'), cx0, y2, cw, { size: 12.5, color: v.th.muted, maxH: cb - y2 });
}

/* ------------------------------------------------------------------ */
/* Medizin                                                             */
/* ------------------------------------------------------------------ */

function drawMedView(v: View, L: Layout, s: HalbState): void {
  const accent = v.th.series[1]!;
  const tr = TRACERS.find((t) => t.id === s.tracer) ?? TRACERS[0]!;
  const hl = tr.hl.value;
  const time = ttTime(tr, s.tt);
  const left = 100 * remaining(time, hl);
  const unit = unitName(v, tr.hl.unit);
  card(v, L.a, accent);
  let y = cardTitle(v, L.a, T(v, 'Präparat wählen', 'Choose a tracer'), accent);
  const x0 = L.a.x + 12;
  const w = L.a.w - 24;
  const bottom = L.a.y + L.a.h - 8;
  const th = Math.max(44, Math.min(60, (bottom - y) * 0.3));
  drawTiles(
    v,
    { x: x0, y, w, h: th },
    TRACERS.map((t) => ({ id: `tr:${t.id}`, text: t.id === 'tc99m' ? 'Tc-99m' : t.id === 'f18' ? 'F-18' : 'I-131', sel: s.tracer === t.id })),
    accent,
  );
  y += th + 10;
  y += paragraph(v, loc(v, tr.use), x0, y, w, { size: 13.5, maxH: 46 }) + 4;
  label(v, T(v, `Halbwertszeit: ${hlNum(v, hl)} ${unit}`, `Half-life: ${hlNum(v, hl)} ${unit}`), x0, y + 8, { size: 13.5, weight: 650 });
  y += 26;
  if (y < bottom - 8) {
    const t = T(v, `Nach ${v.fmt.num(time, 0)} ${unit}: ${v.fmt.num(left, 1)} % übrig`, `After ${v.fmt.num(time, 0)} ${unit}: ${v.fmt.num(left, 1)} % left`);
    let size = 18;
    while (size > 13 && measure(v, t, size, 750) > w) size--;
    label(v, t, x0, y + 10, { size, weight: 750, color: accent });
  }
  // Kurve
  card(v, L.b, v.th.series[2]);
  const t0 = cardTitle(v, L.b, T(v, 'Anteil übrig', 'Share left'), v.th.series[2]);
  const max = tr.axisMax;
  const xa: AxisSpec = { min: 0, max, ticks: [0, 1, 2, 3, 4].map((i) => ({ v: (max * i) / 4, text: v.fmt.num((max * i) / 4, 0) })), title: T(v, `Zeit in ${unit}`, `time in ${unit}`) };
  const ya: AxisSpec = { min: 0, max: 100, ticks: [0, 25, 50, 75, 100].map((t) => ({ v: t, text: `${t} %` })), title: '' };
  const f = chartFrame(v, { x: L.b.x + 6, y: t0 - 4, w: L.b.w - 12, h: L.b.y + L.b.h - t0 - 2 }, xa, ya);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (max * i) / 120;
    pts.push([f.px(t), f.py(100 * remaining(t, hl))]);
  }
  polyline(v, pts, v.th.series[2]!, 2.4);
  for (let k = 1; k <= 3; k++) {
    const t = hl * k;
    if (t > max) break;
    const p = 100 * Math.pow(0.5, k);
    guide(v, f.px(t), f.py(p), f.px(t), f.plot.y + f.plot.h, withAlpha(v.th.muted, 0.8));
    dot(v, f.px(t), f.py(p), 3.8, v.th.series[2]!);
    label(v, `${v.fmt.num(p, p % 1 ? 1 : 0)} %`, f.px(t) + 6, f.py(p) - 9, { size: 12, halo: true });
  }
  guide(v, f.px(time), f.py(left), f.px(time), f.plot.y + f.plot.h, accent);
  guide(v, f.plot.x, f.py(left), f.px(time), f.py(left), accent);
  dot(v, f.px(time), f.py(left), 5.5, accent);
  // Text
  card(v, L.c, v.th.series[4]);
  let y2 = cardTitle(v, L.c, T(v, 'Warum kurz?', 'Why short?'), v.th.series[4]);
  const cx0 = L.c.x + 14;
  const cw = L.c.w - 28;
  const cb = L.c.y + L.c.h - 8;
  const hours = (hlSeconds(tr.hl) / UNIT_SECONDS.h) < 24;
  const body = hours
    ? T(v, 'Eine kurze Halbwertszeit ist für Untersuchungen günstig: Das Präparat strahlt nur so lange, wie man es braucht. Danach ist fast nichts mehr im Körper.', 'A short half-life suits examinations: the tracer radiates only as long as needed. Afterwards almost nothing is left in the body.')
    : T(v, 'Für eine Therapie darf die Halbwertszeit länger sein: Die Strahlung soll einige Tage lang auf kranke Zellen wirken. Dann klingt sie ab.', 'For a therapy the half-life may be longer: the radiation should act on diseased cells for some days. Then it fades.');
  y2 += paragraph(v, body, cx0, y2, cw, { size: 13.5, maxH: Math.max(32, (cb - y2) * 0.7) }) + 4;
  if (!s.simple && y2 < cb - 14) paragraph(v, T(v, `Anteil = 0,5^(t / T½) = 0,5^(${v.fmt.num(time, 0)} / ${hlNum(v, hl)}).`, `share = 0.5^(t / T½) = 0.5^(${v.fmt.num(time, 0)} / ${hlNum(v, hl)}).`), cx0, y2, cw, { size: 13, color: v.th.muted, maxH: cb - y2 });
}
